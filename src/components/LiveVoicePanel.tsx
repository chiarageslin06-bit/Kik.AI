import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Send, Volume2 } from 'lucide-react';
import {
  base64ToArrayBuffer,
  computeAudioRms,
  encodeWavBase64,
  resampleFloat32,
} from '../lib/audioUtils';
import type { ChatTurn } from '../lib/chiaraProfile';
import type { LocalizedContent } from '../lib/translations';

type VoiceStatus =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'error';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'model';
  speaker: string;
  text: string;
}

interface LiveVoicePanelProps {
  onReturnToText: () => void;
  copy: LocalizedContent['voice'];
  quickPrompts: LocalizedContent['quickPrompts'];
}

const TARGET_SAMPLE_RATE = 16000;
const SPEECH_RMS_THRESHOLD = 0.022;
const SILENCE_HANGOVER_MS = 1350;
const MAX_RECORDED_SECONDS = 18;
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function mergeFloat32Chunks(chunks: Float32Array[]): Float32Array<ArrayBuffer> {
  const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
  const merged = new Float32Array(new ArrayBuffer(totalLength * 4));
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

export const LiveVoicePanel: React.FC<LiveVoicePanelProps> = ({
  onReturnToText,
  copy,
  quickPrompts,
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [micAvailable, setMicAvailable] = useState<boolean>(true);
  const [hasActiveCall, setHasActiveCall] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const isMountedRef = useRef(true);
  const isCallActiveRef = useRef(false);
  const isMutedRef = useRef(false);
  const isProcessingRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const recordedChunksRef = useRef<Float32Array[]>([]);
  const speechDetectedRef = useRef(false);
  const lastSpeechAtRef = useRef(0);
  const transcriptsRef = useRef<TranscriptEntry[]>([]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (isMuted) {
      recordedChunksRef.current = [];
      speechDetectedRef.current = false;
      setAudioLevel(0);
    }
  }, [isMuted]);

  useEffect(() => {
    transcriptsRef.current = transcripts;
  }, [transcripts]);

  const unlockAudio = useCallback(() => {
    const AudioCtx = getAudioContextConstructor();
    if (AudioCtx) {
      if (!outputCtxRef.current || outputCtxRef.current.state === 'closed') {
        outputCtxRef.current = new AudioCtx();
      }
      if (outputCtxRef.current.state === 'suspended') {
        void outputCtxRef.current.resume().catch(() => undefined);
      }
    }

    const el = audioElRef.current;
    if (el) {
      try {
        el.src = SILENT_WAV_DATA_URI;
        el.muted = true;
        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          void playPromise
            .then(() => {
              el.pause();
              el.muted = false;
            })
            .catch(() => {
              el.muted = false;
            });
        }
      } catch {
        el.muted = false;
      }
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null;
        activeSourceRef.current.stop();
      } catch {
        // Ignore already stopped source
      }
      activeSourceRef.current = null;
    }

    const el = audioElRef.current;
    if (el) {
      try {
        el.onended = null;
        el.onerror = null;
        el.pause();
        el.removeAttribute('src');
      } catch {
        // Ignore audio element reset errors
      }
    }

    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }

    isSpeakingRef.current = false;
  }, []);

  const cleanupSession = useCallback(() => {
    isCallActiveRef.current = false;
    isProcessingRef.current = false;
    recordedChunksRef.current = [];
    speechDetectedRef.current = false;

    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    stopPlayback();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      processorRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => undefined);
      inputCtxRef.current = null;
    }

    if (isMountedRef.current) {
      setHasActiveCall(false);
      setAudioLevel(0);
    }
  }, [stopPlayback]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cleanupSession();
      if (outputCtxRef.current) {
        outputCtxRef.current.close().catch(() => undefined);
        outputCtxRef.current = null;
      }
    };
  }, [cleanupSession]);

  const appendTranscript = useCallback(
    (role: 'user' | 'model', text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      const speaker = role === 'user' ? copy.youSpeaker : 'Kik.AI';
      setTranscripts((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          speaker,
          text: cleaned,
        },
      ]);
    },
    [copy.youSpeaker]
  );

  const playWavAudio = useCallback(
    async (base64Wav: string): Promise<void> => {
      stopPlayback();
      isSpeakingRef.current = true;
      if (isMountedRef.current) {
        setStatus('speaking');
        setAudioLevel(0.45);
      }

      const wavBuffer = base64ToArrayBuffer(base64Wav);
      const outCtx = outputCtxRef.current;

      if (outCtx && outCtx.state !== 'closed') {
        try {
          if (outCtx.state === 'suspended') {
            await outCtx.resume();
          }
          const decoded = await outCtx.decodeAudioData(wavBuffer.slice(0));
          await new Promise<void>((resolve) => {
            const source = outCtx.createBufferSource();
            source.buffer = decoded;
            source.connect(outCtx.destination);
            activeSourceRef.current = source;
            source.onended = () => {
              if (activeSourceRef.current === source) {
                activeSourceRef.current = null;
              }
              resolve();
            };
            source.start(0);
          });
          isSpeakingRef.current = false;
          return;
        } catch {
          // Fall through to HTMLAudioElement playback
        }
      }

      const el = audioElRef.current;
      if (el) {
        const blob = new Blob([wavBuffer], { type: 'audio/wav' });
        const blobUrl = URL.createObjectURL(blob);
        activeBlobUrlRef.current = blobUrl;

        await new Promise<void>((resolve) => {
          el.onended = () => resolve();
          el.onerror = () => resolve();
          el.muted = false;
          el.src = blobUrl;
          void el.play().catch(() => resolve());
        });

        if (activeBlobUrlRef.current === blobUrl) {
          URL.revokeObjectURL(blobUrl);
          activeBlobUrlRef.current = null;
        }
      }

      isSpeakingRef.current = false;
    },
    [stopPlayback]
  );

  const buildHistory = useCallback((): ChatTurn[] => {
    return transcriptsRef.current.slice(-10).map((t) => ({
      role: t.role,
      text: t.text,
    }));
  }, []);

  const resumeAfterReply = useCallback(() => {
    if (!isMountedRef.current) return;
    setAudioLevel(0);
    if (isCallActiveRef.current && streamRef.current) {
      recordedChunksRef.current = [];
      speechDetectedRef.current = false;
      setStatus('listening');
    } else {
      setStatus('idle');
    }
  }, []);

  const submitVoiceTurn = useCallback(
    async (payload: { audioBase64?: string; text?: string }) => {
      if (isProcessingRef.current) return;
      isProcessingRef.current = true;
      setErrorMessage(null);
      setStatus('processing');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch('/api/voice/turn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            mimeType: 'audio/wav',
            history: buildHistory(),
          }),
          signal: controller.signal,
        });

        const data = (await response.json()) as {
          empty?: boolean;
          userTranscript?: string;
          assistantText?: string;
          audioBase64?: string;
          error?: string;
        };

        if (!response.ok || data.error) {
          throw new Error(
            data.error || 'Unable to process voice turn right now.'
          );
        }

        if (data.empty) {
          isProcessingRef.current = false;
          resumeAfterReply();
          return;
        }

        if (data.userTranscript) {
          appendTranscript('user', data.userTranscript);
        }
        if (data.assistantText) {
          appendTranscript('model', data.assistantText);
        }

        if (data.audioBase64) {
          await playWavAudio(data.audioBase64);
        }

        isProcessingRef.current = false;
        resumeAfterReply();
      } catch (err) {
        isProcessingRef.current = false;
        if ((err as Error)?.name === 'AbortError') return;
        if (!isMountedRef.current) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to complete the voice reply.'
        );
        resumeAfterReply();
      } finally {
        abortControllerRef.current = null;
      }
    },
    [appendTranscript, buildHistory, playWavAudio, resumeAfterReply]
  );

  const flushRecordedTurn = useCallback(() => {
    if (isProcessingRef.current || isSpeakingRef.current) return;
    const chunks = recordedChunksRef.current;
    recordedChunksRef.current = [];
    speechDetectedRef.current = false;

    if (chunks.length === 0) return;

    const merged = mergeFloat32Chunks(chunks);
    // Require at least ~0.25s of audio
    if (merged.length < TARGET_SAMPLE_RATE * 0.25) {
      return;
    }

    const wavBase64 = encodeWavBase64(merged, TARGET_SAMPLE_RATE);
    void submitVoiceTurn({ audioBase64: wavBase64 });
  }, [submitVoiceTurn]);

  const startVoiceSession = async () => {
    cleanupSession();
    unlockAudio();
    setErrorMessage(null);
    setStatus('connecting');
    setTranscripts([]);
    setIsMuted(false);
    isMutedRef.current = false;

    const AudioCtx = getAudioContextConstructor();
    let stream: MediaStream | null = null;

    if (navigator.mediaDevices?.getUserMedia && AudioCtx) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
          stream = null;
        }
      }
    }

    if (!isMountedRef.current) {
      stream?.getTracks().forEach((t) => t.stop());
      return;
    }

    if (stream && AudioCtx) {
      try {
        const inputCtx = new AudioCtx();
        if (inputCtx.state === 'suspended') {
          await inputCtx.resume().catch(() => undefined);
        }
        inputCtxRef.current = inputCtx;
        streamRef.current = stream;

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        const silentGain = inputCtx.createGain();
        silentGain.gain.value = 0;

        processorRef.current = processor;
        const maxBufferedSamples = TARGET_SAMPLE_RATE * MAX_RECORDED_SECONDS;

        processor.onaudioprocess = (event) => {
          if (
            !isCallActiveRef.current ||
            isMutedRef.current ||
            isProcessingRef.current ||
            isSpeakingRef.current
          ) {
            return;
          }

          const rawChannel = event.inputBuffer.getChannelData(0);
          const rms = computeAudioRms(rawChannel);
          if (isMountedRef.current) {
            setAudioLevel(Math.min(1, rms * 5.5));
          }

          const resampled = resampleFloat32(
            rawChannel,
            inputCtx.sampleRate,
            TARGET_SAMPLE_RATE
          );
          recordedChunksRef.current.push(resampled);

          const bufferedSamples = recordedChunksRef.current.reduce(
            (sum, arr) => sum + arr.length,
            0
          );

          const now = performance.now();
          if (rms >= SPEECH_RMS_THRESHOLD) {
            speechDetectedRef.current = true;
            lastSpeechAtRef.current = now;
          } else if (
            speechDetectedRef.current &&
            bufferedSamples >= TARGET_SAMPLE_RATE * 0.7 &&
            now - lastSpeechAtRef.current >= SILENCE_HANGOVER_MS
          ) {
            flushRecordedTurn();
            return;
          }

          if (bufferedSamples >= maxBufferedSamples) {
            if (speechDetectedRef.current) {
              flushRecordedTurn();
            } else {
              // Keep rolling ~1.5s pre-speech window
              while (
                recordedChunksRef.current.length > 6 &&
                recordedChunksRef.current.reduce((s, c) => s + c.length, 0) >
                  TARGET_SAMPLE_RATE * 2
              ) {
                recordedChunksRef.current.shift();
              }
            }
          }
        };

        source.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(inputCtx.destination);

        isCallActiveRef.current = true;
        setMicAvailable(true);
        setHasActiveCall(true);
      } catch {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setMicAvailable(false);
      }
    } else {
      setMicAvailable(false);
    }

    // Speak warm bilingual opening greeting immediately
    try {
      const greetingText =
        "Hello! Bonjour! I’m Kik.AI, Chiara’s personal assistant. What would you like to know about Chiara? Feel free to ask in English, French, or Spanish!";
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const res = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: greetingText }),
        signal: controller.signal,
      });

      const data = (await res.json()) as {
        text?: string;
        audioBase64?: string;
        error?: string;
      };

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Unable to start Kik.AI voice.');
      }

      if (data.text) {
        appendTranscript('model', data.text);
      }
      if (data.audioBase64) {
        await playWavAudio(data.audioBase64);
      }
      resumeAfterReply();
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      if (!isMountedRef.current) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to start voice conversation right now.'
      );
      resumeAfterReply();
    } finally {
      abortControllerRef.current = null;
    }
  };

  const endVoiceSession = () => {
    cleanupSession();
    setStatus('idle');
  };

  const handleTextVoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed || isProcessingRef.current) return;
    unlockAudio();
    stopPlayback();
    setTextInput('');
    void submitVoiceTurn({ text: trimmed });
  };

  const handleQuickSpeak = (prompt: string) => {
    if (isProcessingRef.current) return;
    unlockAudio();
    stopPlayback();
    void submitVoiceTurn({ text: prompt });
  };

  const statusText: Record<VoiceStatus, string> = {
    idle: copy.statusIdle,
    connecting: copy.statusConnecting,
    listening: isMuted ? copy.statusMuted : copy.statusListening,
    processing: copy.statusProcessing,
    speaking: copy.statusSpeaking,
    error: copy.statusError,
  };

  const ringScale = 1 + audioLevel * 0.28;

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#FAF8F5]/75">
      {/* Hidden inline audio element for iOS/mobile fallback playback */}
      <audio ref={audioElRef} playsInline className="hidden" />

      <div className="shrink-0 flex flex-col items-center justify-center px-5 pt-4 pb-3.5 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div
            aria-hidden="true"
            style={{
              transform: `scale(${ringScale.toFixed(3)})`,
            }}
            className={`absolute inset-0 rounded-full transition-transform duration-150 ${
              status === 'speaking'
                ? 'bg-[#234B7A]/20'
                : status === 'listening'
                  ? 'bg-[#8C6239]/20'
                  : 'bg-[#E2D9CE]/70'
            }`}
          />
          <div
            className={`relative flex h-14 w-14 items-center justify-center rounded-full border transition-colors ${
              status === 'speaking'
                ? 'border-[#234B7A] bg-[#234B7A] text-[#FAF8F5]'
                : status === 'listening'
                  ? 'border-[#8C6239] bg-[#2D1E17] text-[#FAF8F5]'
                  : 'border-[#D2C7B8] bg-[#F2EDE6] text-[#2D1E17]'
            }`}
          >
            {status === 'speaking' ? (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Mic className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
        </div>

        <p
          aria-live="polite"
          className="mt-2.5 text-sm font-semibold text-[#2D1E17]"
        >
          {statusText[status]}
        </p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5C4D44]">
          {micAvailable ? copy.helperText : copy.noMicFallback}
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-2.5 w-full rounded-lg border border-[#234B7A]/35 bg-[#234B7A]/8 px-3.5 py-2 text-left text-xs text-[#1A385C]"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          {!hasActiveCall && status === 'idle' ? (
            <button
              type="button"
              onClick={startVoiceSession}
              className="inline-flex items-center gap-2 rounded-lg bg-[#234B7A] px-5 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>{copy.startButton}</span>
            </button>
          ) : !hasActiveCall &&
            (status === 'connecting' ||
              status === 'processing' ||
              status === 'speaking') ? (
            <button
              type="button"
              onClick={endVoiceSession}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2D1E17] px-4 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <PhoneOff className="h-4 w-4" aria-hidden="true" />
              <span>{copy.endButton}</span>
            </button>
          ) : (
            <>
              {status === 'listening' && !isMuted && (
                <button
                  type="button"
                  onClick={flushRecordedTurn}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#234B7A] px-3.5 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.sendTurnButton}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2C7B8] bg-[#F2EDE6] px-3.5 py-2 text-xs font-semibold text-[#2D1E17] whitespace-nowrap transition-colors hover:border-[#2D1E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
              >
                {isMuted ? (
                  <>
                    <MicOff className="h-3.5 w-3.5 text-[#234B7A]" aria-hidden="true" />
                    <span>{copy.unmuteButton}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.muteButton}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={endVoiceSession}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2D1E17] px-3.5 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
              >
                <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.endButton}</span>
              </button>
            </>
          )}
        </div>

        {/* Quick tap-to-hear prompts (works on every device with or without mic) */}
        {transcripts.length === 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {quickPrompts.slice(0, 2).map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={status === 'processing'}
                onClick={() => handleQuickSpeak(item.prompt)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2C7B8] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-medium text-[#2D1E17] transition-colors hover:border-[#234B7A] hover:text-[#234B7A] disabled:opacity-50"
              >
                <Volume2 className="h-3 w-3 text-[#234B7A]" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Transcript + Universal Type-to-Voice Bar */}
      <div className="flex flex-1 min-h-0 flex-col border-t border-[#E2D9CE] bg-[#FAF8F5]">
        <div className="shrink-0 flex items-center justify-between border-b border-[#E2D9CE] px-5 py-2.5">
          <span className="text-xs font-semibold text-[#2D1E17]">
            {copy.transcriptTitle}
          </span>
          <button
            type="button"
            onClick={() => {
              endVoiceSession();
              onReturnToText();
            }}
            className="text-xs font-medium text-[#234B7A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
          >
            {copy.switchToText}
          </button>
        </div>

        <div className="editorial-scroll flex-1 min-h-0 overflow-y-auto px-5 py-3 space-y-2.5">
          {transcripts.length === 0 ? (
            <p className="text-xs italic text-[#5C4D44]">
              {copy.transcriptPlaceholder}
            </p>
          ) : (
            transcripts.map((entry) => (
              <div key={entry.id} className="text-xs leading-relaxed">
                <span className="font-semibold text-[#2D1E17]">
                  {entry.speaker}:{' '}
                </span>
                <span className="text-[#5C4D44]">{entry.text}</span>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleTextVoiceSubmit}
          className="shrink-0 border-t border-[#E2D9CE] bg-[#FAF8F5] p-3"
        >
          <div className="flex items-center gap-2 rounded-xl border border-[#D2C7B8] bg-[#FAF8F5] px-3 py-1 focus-within:border-[#234B7A]">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={copy.typePlaceholder}
              aria-label={copy.typePlaceholder}
              disabled={status === 'processing'}
              className="w-full bg-transparent py-1.5 text-xs text-[#2D1E17] placeholder:text-[#7C6D63] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={status === 'processing' || !textInput.trim()}
              aria-label={copy.speakLabel}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#234B7A] text-[#FAF8F5] transition-colors hover:bg-[#1A385C] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
