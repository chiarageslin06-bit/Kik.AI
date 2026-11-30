import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Mic, RotateCcw, Send } from 'lucide-react';
import { OPENING_MESSAGE, type ChatTurn } from '../lib/chiaraProfile';
import type { LocalizedContent, SupportedLocale } from '../lib/translations';
import { ChatMessageContent } from './ChatMessageContent';
import { LiveVoicePanel } from './LiveVoicePanel';

interface UiMessage extends ChatTurn {
  id: string;
}

interface KikChatPanelProps {
  locale: SupportedLocale;
  queuedPrompt: { id: number; text: string } | null;
  copy: LocalizedContent['chat'];
  voiceCopy: LocalizedContent['voice'];
  quickPrompts: LocalizedContent['quickPrompts'];
}

function createInitialMessages(): UiMessage[] {
  return [
    {
      id: 'opening-greeting',
      role: 'model',
      text: OPENING_MESSAGE,
    },
  ];
}

export const KikChatPanel: React.FC<KikChatPanelProps> = ({
  locale,
  queuedPrompt,
  copy,
  voiceCopy,
  quickPrompts,
}) => {
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [messages, setMessages] = useState<UiMessage[]>(createInitialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastQueuedIdRef = useRef<number | null>(null);
  const messagesRef = useRef<UiMessage[]>(messages);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStreaming]);

  const isStreamingRef = useRef(false);

  useEffect(() => {
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  const sendMessage = useCallback(async (rawText: string, forceInterrupt = false) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    if (isStreamingRef.current) {
      if (!forceInterrupt) return;
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      isStreamingRef.current = false;
    }

    setErrorMsg(null);
    setInputValue('');

    const userMsg: UiMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const assistantId = `model-${Date.now() + 1}`;
    const placeholderAssistant: UiMessage = {
      id: assistantId,
      role: 'model',
      text: '',
    };

    const nextHistory = [...messagesRef.current, userMsg];
    setMessages([...nextHistory, placeholderAssistant]);
    isStreamingRef.current = true;
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let serverError = 'Unable to connect to Kik.AI right now.';
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson?.error) serverError = errJson.error;
        } catch {
          // Keep default error
        }
        throw new Error(serverError);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response body unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';

      const processEventBlock = (evt: string) => {
        const lines = evt.split(/\r?\n/);
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;

          const payload = JSON.parse(payloadStr) as {
            text?: string;
            error?: string;
            done?: boolean;
          };

          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text) {
            accumulatedText += payload.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: accumulatedText } : m
              )
            );
          }
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? '';

        for (const evt of events) {
          processEventBlock(evt);
        }
      }

      if (buffer.trim()) {
        processEventBlock(buffer);
      }

      if (!accumulatedText.trim()) {
        throw new Error('Kik.AI did not return a response. Please try again.');
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.text.trim().length > 0));
        return;
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Something went wrong while reaching Kik.AI.';
      setErrorMsg(msg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        isStreamingRef.current = false;
        setIsStreaming(false);
      }
    }
  }, []);

  useEffect(() => {
    if (queuedPrompt && queuedPrompt.id !== lastQueuedIdRef.current) {
      lastQueuedIdRef.current = queuedPrompt.id;
      setMode('text');
      void sendMessage(queuedPrompt.text, true);
    }
  }, [queuedPrompt, sendMessage]);

  const handleReset = () => {
    abortControllerRef.current?.abort();
    setIsStreaming(false);
    setErrorMsg(null);
    setMessages(createInitialMessages());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const showQuickStarters = messages.length === 1 && !isStreaming;

  return (
    <aside
      aria-label="Kik.AI Career Assistant"
      className="flex h-[calc(100dvh-11.5rem)] min-h-[460px] flex-col overflow-hidden rounded-2xl border border-[#E2D9CE] bg-[#F2EDE6] shadow-sm lg:sticky lg:top-22 lg:h-[calc(100dvh-9.5rem)] lg:min-h-[500px]"
    >
      {/* Assistant Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E2D9CE] bg-[#FAF8F5] px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#2D1E17] shrink-0">
              Kik.AI
            </h2>
            <span className="hidden sm:inline text-xs text-[#5C4D44] truncate">
              {copy.subtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Conversation mode"
            className="inline-flex items-center rounded-lg bg-[#EAE3D8] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'text'}
              onClick={() => setMode('text')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'text'
                  ? 'bg-[#FAF8F5] text-[#2D1E17] shadow-xs'
                  : 'text-[#5C4D44] hover:text-[#2D1E17]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.chatTab}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'voice'}
              onClick={() => setMode('voice')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'voice'
                  ? 'bg-[#FAF8F5] text-[#2D1E17] shadow-xs'
                  : 'text-[#5C4D44] hover:text-[#2D1E17]'
              }`}
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.voiceTab}</span>
            </button>
          </div>

          {mode === 'text' && messages.length > 1 && (
            <button
              type="button"
              onClick={handleReset}
              aria-label={copy.resetLabel}
              title={copy.resetLabel}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2D9CE] bg-[#FAF8F5] text-[#5C4D44] transition-colors hover:border-[#234B7A] hover:text-[#234B7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {mode === 'voice' ? (
        <LiveVoicePanel
          locale={locale}
          onReturnToText={() => setMode('text')}
          copy={voiceCopy}
          quickPrompts={quickPrompts}
        />
      ) : (
        <>
          {/* Messages Thread */}
          <div
            ref={scrollContainerRef}
            data-testid="chat-messages"
            className="editorial-scroll flex-1 overflow-y-auto px-5 py-5 space-y-4 bg-[#FAF8F5]/75"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                      isUser
                        ? 'bg-[#2D1E17] text-[#FAF8F5]'
                        : 'border border-[#E2D9CE] bg-[#FAF8F5] text-[#2D1E17]'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-[14.5px] leading-[1.55] whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    ) : msg.text ? (
                      <ChatMessageContent text={msg.text} />
                    ) : (
                      <p className="text-sm italic text-[#5C4D44]">
                        {copy.thinking}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {showQuickStarters && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-medium text-[#5C4D44]">
                  {copy.suggestedLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickPrompts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`${item.lang}: ${item.label}`}
                      onClick={() => void sendMessage(item.prompt)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2C7B8] bg-[#FAF8F5] px-3 py-2 text-left text-xs font-medium text-[#2D1E17] transition-colors hover:border-[#234B7A] hover:text-[#234B7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
                    >
                      <span className="font-mono text-[11px] text-[#234B7A]">
                        {item.lang}
                      </span>
                      <span aria-hidden="true" className="text-[#D2C7B8]">·</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#234B7A]/35 bg-[#234B7A]/8 px-4 py-3 text-xs text-[#1A385C]"
              >
                <p className="font-semibold">{copy.errorTitle}</p>
                <p className="mt-0.5">{errorMsg}</p>
                {messages[messages.length - 1]?.role === 'user' && (
                  <button
                    type="button"
                    onClick={() => {
                      const lastUserText = messages[messages.length - 1]?.text;
                      if (!lastUserText) return;
                      setMessages((prev) => prev.slice(0, -1));
                      void sendMessage(lastUserText);
                    }}
                    className="mt-2 font-semibold underline underline-offset-2 hover:text-[#2D1E17]"
                  >
                    {copy.tryAgain}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E2D9CE] bg-[#FAF8F5] p-3.5"
          >
            <label htmlFor="kik-chat-input" className="sr-only">
              {copy.inputLabel}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#D2C7B8] bg-[#FAF8F5] px-3 py-1.5 focus-within:border-[#234B7A]">
              <input
                id="kik-chat-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={copy.inputPlaceholder}
                disabled={isStreaming}
                className="w-full bg-transparent py-1.5 text-sm text-[#2D1E17] placeholder:text-[#7C6D63] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isStreaming || !inputValue.trim()}
                aria-label={copy.sendLabel}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#234B7A] text-[#FAF8F5] transition-colors hover:bg-[#1A385C] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-[#7C6D63]">
              {copy.disclaimer}
            </p>
          </form>
        </>
      )}
    </aside>
  );
};
