import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Volume2 } from 'lucide-react';
import {
  base64Pcm16ToFloat32,
  computeAudioRms,
  float32ToPcm16Base64,
} from '../lib/audioUtils';

import type { LocalizedContent } from '../lib/translations';

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

interface TranscriptEntry {
  id: string;
  speaker: 'You' | 'Kik.AI';
  text: string;
}

interface LiveVoicePanelProps {
  onReturnToText: () => void;
  copy: LocalizedContent['voice'];
}

export const LiveVoicePanel: React.FC<LiveVoicePanelProps> = ({
  onReturnToText,
  copy,
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const speakingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stopQueuedPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const cleanupSession = useCallback(() => {
    if (speakingTimerRef.current !== null) {
      window.clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }
    stopQueuedPlayback();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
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

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => undefined);
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore close errors
      }
      wsRef.current = null;
    }

    if (isMountedRef.current) {
      setAudioLevel(0);
    }
  }, [stopQueuedPlayback]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cleanupSession();
    };
  }, [cleanupSession]);

  const appendTranscript = useCallback(
    (speaker: 'You' | 'Kik.AI', chunk: string) => {
      const cleaned = chunk.trim();
      if (!cleaned) return;
      setTranscripts((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.speaker === speaker) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            text: `${last.text} ${cleaned}`.trim(),
          };
          return updated;
        }
        return [
          ...prev,
          { id: `${Date.now()}-${Math.random()}`, speaker, text: cleaned },
        ];
      });
    },
    []
  );

  const playAudioChunk = useCallback((base64Audio: string) => {
    const outCtx = outputCtxRef.current;
    if (!outCtx) return;

    const float32 = base64Pcm16ToFloat32(base64Audio);
    if (float32.length === 0) return;

    const rms = computeAudioRms(float32);
    if (isMountedRef.current) {
      setAudioLevel(Math.min(1, rms * 4));
      setStatus('speaking');
    }

    const buffer = outCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const startTime = Math.max(outCtx.currentTime, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && isMountedRef.current) {
        if (speakingTimerRef.current !== null) {
          window.clearTimeout(speakingTimerRef.current);
        }
        speakingTimerRef.current = window.setTimeout(() => {
          if (isMountedRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
            setStatus('listening');
            setAudioLevel(0);
          }
        }, 250);
      }
    };
  }, []);

  const startVoiceSession = async () => {
    cleanupSession();
    setErrorMessage(null);
    setStatus('connecting');
    setTranscripts([]);

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setErrorMessage(
        'Microphone capture is not supported in this browser environment.'
      );
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setStatus('error');
      setErrorMessage(
        'Microphone access was denied or unavailable. Please allow microphone permissions to speak with Kik.AI.'
      );
      return;
    }

    streamRef.current = stream;

    try {
      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMountedRef.current) return;
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (
            wsRef.current?.readyState !== WebSocket.OPEN ||
            isMutedRef.current
          ) {
            return;
          }
          const channelData = event.inputBuffer.getChannelData(0);
          const rms = computeAudioRms(channelData);
          if (isMountedRef.current && activeSourcesRef.current.size === 0) {
            setAudioLevel(Math.min(1, rms * 5));
          }
          const base64 = float32ToPcm16Base64(channelData);
          wsRef.current.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        if (!isMountedRef.current) return;
        try {
          const msg = JSON.parse(event.data as string) as {
            ready?: boolean;
            audio?: string;
            interrupted?: boolean;
            inputTranscript?: string;
            outputTranscript?: string;
            error?: string;
            closed?: boolean;
          };

          if (msg.error) {
            setStatus('error');
            setErrorMessage(msg.error);
            cleanupSession();
            return;
          }

          if (msg.ready) {
            setStatus('listening');
            ws.send(
              JSON.stringify({
                text: 'Please greet the recruiter warmly with your bilingual opening line and invite them to ask anything about Chiara in English, French, or Spanish.',
              })
            );
          }

          if (msg.inputTranscript) {
            appendTranscript('You', msg.inputTranscript);
          }

          if (msg.outputTranscript) {
            appendTranscript('Kik.AI', msg.outputTranscript);
          }

          if (msg.interrupted) {
            stopQueuedPlayback();
            setStatus('listening');
          }

          if (msg.audio) {
            playAudioChunk(msg.audio);
          }

          if (msg.closed) {
            setStatus('idle');
            cleanupSession();
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onerror = () => {
        if (!isMountedRef.current) return;
        setStatus('error');
        setErrorMessage(
          'Unable to establish a live voice connection right now.'
        );
        cleanupSession();
      };

      ws.onclose = () => {
        if (!isMountedRef.current) return;
        setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
      };
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not initialize real-time voice audio.'
      );
      cleanupSession();
    }
  };

  const endVoiceSession = () => {
    cleanupSession();
    setStatus('idle');
  };

  const isActive =
    status === 'connecting' || status === 'listening' || status === 'speaking';

  const statusText: Record<VoiceStatus, string> = {
    idle: copy.statusIdle,
    connecting: copy.statusConnecting,
    listening: isMuted ? copy.statusMuted : copy.statusListening,
    speaking: copy.statusSpeaking,
    error: copy.statusError,
  };

  const ringScale = 1 + audioLevel * 0.28;

  return (
    <div className="flex flex-1 flex-col justify-between bg-[#FAF8F5]/75">
      <div className="flex flex-col items-center justify-center px-5 py-7 text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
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
            className={`relative flex h-16 w-16 items-center justify-center rounded-full border transition-colors ${
              status === 'speaking'
                ? 'border-[#234B7A] bg-[#234B7A] text-[#FAF8F5]'
                : status === 'listening'
                  ? 'border-[#8C6239] bg-[#2D1E17] text-[#FAF8F5]'
                  : 'border-[#D2C7B8] bg-[#F2EDE6] text-[#2D1E17]'
            }`}
          >
            {status === 'speaking' ? (
              <Volume2 className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Mic className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
        </div>

        <p
          aria-live="polite"
          className="mt-4 text-sm font-semibold text-[#2D1E17]"
        >
          {statusText[status]}
        </p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5C4D44]">
          {copy.helperText}
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 w-full rounded-lg border border-[#234B7A]/35 bg-[#234B7A]/8 px-3.5 py-2.5 text-left text-xs text-[#1A385C]"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {!isActive ? (
            <button
              type="button"
              onClick={startVoiceSession}
              className="inline-flex items-center gap-2 rounded-lg bg-[#234B7A] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>{copy.startButton}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D2C7B8] bg-[#F2EDE6] px-4 py-2.5 text-xs font-semibold text-[#2D1E17] whitespace-nowrap transition-colors hover:border-[#2D1E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
              >
                {isMuted ? (
                  <>
                    <MicOff className="h-4 w-4 text-[#234B7A]" aria-hidden="true" />
                    <span>{copy.unmuteButton}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.muteButton}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={endVoiceSession}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2D1E17] px-4 py-2.5 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
              >
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
                <span>{copy.endButton}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Live Transcript Feed */}
      <div className="flex-1 min-h-[150px] border-t border-[#E2D9CE] bg-[#FAF8F5] px-5 py-4 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E2D9CE] pb-2">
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

        <div className="editorial-scroll mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-48">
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
      </div>
    </div>
  );
};
