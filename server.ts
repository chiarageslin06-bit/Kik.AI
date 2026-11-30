import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express, { type Request, type Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  type LiveServerMessage,
  Modality,
  ThinkingLevel,
  Type,
} from '@google/genai';
import {
  KIK_AI_SYSTEM_INSTRUCTION,
  buildChatHistoryContents,
  detectPreferredLanguage,
  type ChatTurn,
} from './src/lib/chiaraProfile.ts';
import { computeWavStatsBase64 } from './src/lib/audioUtils.ts';

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(apiVersion?: string): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  if (isDailyQuotaError(err)) {
    return 'Gemini API daily free-tier quota has been reached. You can switch to a billing-enabled API key in Settings > Secrets or retry after quota resets.';
  }
  try {
    const outer = JSON.parse(raw) as { error?: { message?: string } };
    if (outer?.error?.message) {
      try {
        const inner = JSON.parse(outer.error.message) as {
          error?: { message?: string };
        };
        if (inner?.error?.message) {
          return inner.error.message;
        }
      } catch {
        return outer.error.message;
      }
    }
  } catch {
    // Not JSON, fall back to raw message
  }
  return raw || 'Unable to reach Kik.AI right now. Please try again.';
}

let ttsCooldownUntil = 0;
let hydrogenQuotaUntil = 0;
const greetingAudioCache = new Map<string, string>();

function isDailyQuotaError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  return (
    msg.includes('resource_exhausted') ||
    msg.includes('exceeded your current quota') ||
    msg.includes('per day') ||
    msg.includes('free_tier_requests') ||
    msg.includes('rate-limit')
  );
}

function isTransientError(err: unknown): boolean {
  if (isDailyQuotaError(err)) {
    return false;
  }
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.toLowerCase().includes('high demand')
  );
}

function shouldFallbackModel(err: unknown): boolean {
  return isTransientError(err) || isDailyQuotaError(err);
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!isTransientError(err) || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
    }
  }
  throw lastError;
}

async function createStreamWithRetry(
  ai: GoogleGenAI,
  contents: ReturnType<typeof buildChatHistoryContents>
) {
  const runStream = (modelName: string) =>
    withRetry(() =>
      ai.models.generateContentStream({
        model: modelName,
        contents,
        config: {
          systemInstruction: KIK_AI_SYSTEM_INSTRUCTION,
          ...(modelName === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      })
    );

  if (Date.now() < hydrogenQuotaUntil) {
    return runStream('gemini-3.1-flash-lite');
  }

  try {
    return await runStream('gemini-4-hydrogen');
  } catch (err) {
    if (!shouldFallbackModel(err)) throw err;
    if (isDailyQuotaError(err)) {
      hydrogenQuotaUntil = Date.now() + 15 * 60 * 1000;
    }
    return runStream('gemini-3.1-flash-lite');
  }
}

async function trySynthesizeSpeechWav(
  ai: GoogleGenAI,
  text: string
): Promise<string | null> {
  if (Date.now() < ttsCooldownUntil) {
    return null;
  }

  const v1alphaClient = getGeminiClient('v1alpha') ?? ai;
  const v1betaClient = getGeminiClient('v1beta') ?? ai;

  const attempts: Array<{
    client: GoogleGenAI;
    config: Record<string, unknown>;
  }> = [
    {
      client: v1alphaClient,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Zephyr' },
          },
        },
      },
    },
    {
      client: v1betaClient,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Zephyr' },
          },
        },
      },
    },
  ];

  for (const attempt of attempts) {
    try {
      const speechResponse = await withRetry(
        () =>
          attempt.client.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [{ role: 'user', parts: [{ text }] }],
            config: attempt.config,
          }),
        2
      );

      const audioData =
        speechResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioData) {
        return audioData;
      }
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err ?? '');
      if (isDailyQuotaError(err) || rawMsg.includes('429')) {
        ttsCooldownUntil = Date.now() + 15 * 60 * 1000;
        console.warn(
          '[api/voice] Gemini TTS quota reached; using browser speech synthesis fallback for 15m.'
        );
        return null;
      }
      // Otherwise try next API version or gracefully fall back to browser speech
    }
  }

  return null;
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[-*•]\s+/gm, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/voice/speak', async (req: Request, res: Response) => {
    const body = req.body as {
      text?: unknown;
      prompt?: unknown;
      lang?: unknown;
    };
    const textInput =
      typeof body?.text === 'string' ? body.text.trim() : '';
    const promptInput =
      typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const explicitLang =
      body?.lang === 'en' || body?.lang === 'fr' || body?.lang === 'es'
        ? body.lang
        : null;

    if (!textInput && !promptInput) {
      res.status(400).json({ error: 'Text or prompt is required.' });
      return;
    }

    const ai = getGeminiClient();

    try {
      let spokenText = textInput;
      if (!spokenText && promptInput) {
        if (!ai) {
          res.status(503).json({
            error:
              'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
          });
          return;
        }
        const runSpeakPrompt = (modelName: string) =>
          withRetry(() =>
            ai.models.generateContent({
              model: modelName,
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `${promptInput}\n\nRespond naturally as Kik.AI for spoken audio (2-4 crisp sentences, no markdown).`,
                    },
                  ],
                },
              ],
              config: {
                systemInstruction: KIK_AI_SYSTEM_INSTRUCTION,
                ...(modelName === 'gemini-4-hydrogen'
                  ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                  : {}),
              },
            })
          );

        let reply;
        if (Date.now() < hydrogenQuotaUntil) {
          reply = await runSpeakPrompt('gemini-3.1-flash-lite');
        } else {
          try {
            reply = await runSpeakPrompt('gemini-4-hydrogen');
          } catch (primaryErr) {
            if (!shouldFallbackModel(primaryErr)) throw primaryErr;
            if (isDailyQuotaError(primaryErr)) {
              hydrogenQuotaUntil = Date.now() + 15 * 60 * 1000;
            }
            reply = await runSpeakPrompt('gemini-3.1-flash-lite');
          }
        }
        spokenText = stripMarkdownForSpeech(reply.text ?? '');
      }

      if (!spokenText) {
        res.status(500).json({ error: 'Unable to generate spoken response.' });
        return;
      }

      const speechLang =
        explicitLang ?? detectPreferredLanguage(spokenText || promptInput);

      let audioBase64: string | null =
        greetingAudioCache.get(spokenText) ?? null;

      if (!audioBase64 && ai) {
        audioBase64 = await trySynthesizeSpeechWav(ai, spokenText);
        if (audioBase64 && spokenText.length <= 280) {
          if (greetingAudioCache.size >= 12) {
            const oldestKey = greetingAudioCache.keys().next().value;
            if (oldestKey) greetingAudioCache.delete(oldestKey);
          }
          greetingAudioCache.set(spokenText, audioBase64);
        }
      }

      res.json({
        text: spokenText,
        audioBase64,
        mimeType: audioBase64 ? 'audio/wav' : null,
        speechLang,
        ttsMode: audioBase64 ? 'gemini' : 'browser',
      });
    } catch (err) {
      res.status(500).json({ error: formatGeminiError(err) });
    }
  });

  app.post('/api/voice/turn', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      audioBase64?: unknown;
      mimeType?: unknown;
      text?: unknown;
      history?: unknown;
    };

    const audioBase64 =
      typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType =
      typeof body?.mimeType === 'string' && body.mimeType.trim()
        ? body.mimeType.trim().split(';')[0]
        : 'audio/webm';
    const directText =
      typeof body?.text === 'string' ? body.text.trim() : '';

    if (!audioBase64 && !directText) {
      res.status(400).json({ error: 'Audio or text input is required.' });
      return;
    }

    const historyTurns: ChatTurn[] = Array.isArray(body?.history)
      ? body.history
          .slice(-12)
          .filter(
            (m): m is ChatTurn =>
              typeof m === 'object' &&
              m !== null &&
              ((m as { role?: unknown }).role === 'user' ||
                (m as { role?: unknown }).role === 'model') &&
              typeof (m as { text?: unknown }).text === 'string' &&
              (m as { text: string }).text.trim().length > 0
          )
      : [];

    try {
      let userTranscript = directText;
      let assistantText = '';
      let speechLang: 'en' | 'fr' | 'es' = 'en';

      if (!userTranscript && audioBase64) {
        if (mimeType.includes('wav')) {
          const stats = computeWavStatsBase64(audioBase64);
          if (stats.sampleCount < 2000 || stats.peak < 0.012 || stats.rms < 0.0025) {
            res.json({ empty: true });
            return;
          }
        }

        const audioContents = [
          ...buildChatHistoryContents(historyTurns),
          {
            role: 'user' as const,
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: audioBase64,
                },
              },
              {
                text: "Listen strictly to the attached user audio. CRITICAL RULE: If the audio contains only silence, static, clicks, or background noise with no clear human speech, you MUST return userTranscript: '' and assistantReply: '' and NEVER invent or guess a question. Only if clear human speech is heard: (1) transcribe it verbatim in userTranscript, (2) reply as Kik.AI in assistantReply using 2-4 crisp spoken sentences in the exact same language ('en', 'fr', or 'es') without markdown symbols, and (3) set language to 'en', 'fr', or 'es'.",
              },
            ],
          },
        ];

        const runAudioTurn = async (modelName: string) =>
          withRetry(() =>
            ai.models.generateContent({
              model: modelName,
              contents: audioContents,
              config: {
                systemInstruction: KIK_AI_SYSTEM_INSTRUCTION,
                ...(modelName === 'gemini-4-hydrogen'
                  ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                  : {}),
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    userTranscript: { type: Type.STRING },
                    assistantReply: { type: Type.STRING },
                    language: { type: Type.STRING },
                  },
                  required: ['userTranscript', 'assistantReply', 'language'],
                },
              },
            })
          );

        let audioResponse;
        if (Date.now() < hydrogenQuotaUntil) {
          audioResponse = await runAudioTurn('gemini-3.1-flash-lite');
        } else {
          try {
            audioResponse = await runAudioTurn('gemini-4-hydrogen');
          } catch (primaryErr) {
            if (!shouldFallbackModel(primaryErr)) throw primaryErr;
            if (isDailyQuotaError(primaryErr)) {
              hydrogenQuotaUntil = Date.now() + 15 * 60 * 1000;
            }
            audioResponse = await runAudioTurn('gemini-3.1-flash-lite');
          }
        }

        const parsed = JSON.parse((audioResponse.text ?? '{}').trim()) as {
          userTranscript?: string;
          assistantReply?: string;
          language?: string;
        };
        userTranscript = (parsed.userTranscript ?? '').trim();
        assistantText = stripMarkdownForSpeech(parsed.assistantReply ?? '');
        const parsedLang = parsed.language?.toLowerCase();
        speechLang =
          parsedLang === 'fr' || parsedLang === 'es' || parsedLang === 'en'
            ? parsedLang
            : detectPreferredLanguage(assistantText || userTranscript);
      } else {
        const turns: ChatTurn[] = [
          ...historyTurns,
          {
            role: 'user',
            text: `${userTranscript}\n\n(Voice mode: reply in 2-4 crisp spoken sentences in the exact same language as the user, plain text with no markdown symbols.)`,
          },
        ];

        const runTextTurn = async (modelName: string) =>
          withRetry(() =>
            ai.models.generateContent({
              model: modelName,
              contents: buildChatHistoryContents(turns),
              config: {
                systemInstruction: KIK_AI_SYSTEM_INSTRUCTION,
                ...(modelName === 'gemini-4-hydrogen'
                  ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                  : {}),
              },
            })
          );

        let reply;
        if (Date.now() < hydrogenQuotaUntil) {
          reply = await runTextTurn('gemini-3.1-flash-lite');
        } else {
          try {
            reply = await runTextTurn('gemini-4-hydrogen');
          } catch (primaryErr) {
            if (!shouldFallbackModel(primaryErr)) throw primaryErr;
            if (isDailyQuotaError(primaryErr)) {
              hydrogenQuotaUntil = Date.now() + 15 * 60 * 1000;
            }
            reply = await runTextTurn('gemini-3.1-flash-lite');
          }
        }
        assistantText = stripMarkdownForSpeech(reply.text ?? '');
        speechLang = detectPreferredLanguage(userTranscript || assistantText);
      }

      if (!userTranscript) {
        res.json({ empty: true });
        return;
      }

      if (!assistantText) {
        throw new Error('Kik.AI could not generate a voice response.');
      }

      const replyAudioBase64 = await trySynthesizeSpeechWav(ai, assistantText);
      res.json({
        userTranscript,
        assistantText,
        audioBase64: replyAudioBase64,
        mimeType: replyAudioBase64 ? 'audio/wav' : null,
        speechLang,
        ttsMode: replyAudioBase64 ? 'gemini' : 'browser',
      });
    } catch (err) {
      res.status(500).json({ error: formatGeminiError(err) });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { messages?: unknown };
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'A non-empty messages array is required.' });
      return;
    }

    const sanitizedTurns: ChatTurn[] = body.messages
      .slice(-24)
      .filter(
        (m): m is { role: 'user' | 'model'; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          ((m as { role?: unknown }).role === 'user' ||
            (m as { role?: unknown }).role === 'model') &&
          typeof (m as { text?: unknown }).text === 'string' &&
          (m as { text: string }).text.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        text: m.text.slice(0, 4000),
      }));

    if (
      sanitizedTurns.length === 0 ||
      sanitizedTurns[sanitizedTurns.length - 1].role !== 'user'
    ) {
      res
        .status(400)
        .json({ error: 'The latest message must be a non-empty user turn.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      const contents = buildChatHistoryContents(sanitizedTurns);
      const stream = await createStreamWithRetry(ai, contents);

      for await (const chunk of stream) {
        if (chunk.text) {
          sendEvent({ text: chunk.text });
        }
      }

      sendEvent({ done: true });
      res.end();
    } catch (err) {
      sendEvent({ error: formatGeminiError(err) });
      res.end();
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const urlPath = request.url?.split('?')[0];
    if (urlPath === '/api/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket) => {
    const ai = getGeminiClient();
    if (!ai) {
      clientWs.send(
        JSON.stringify({
          error:
            'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
        })
      );
      clientWs.close();
      return;
    }

    let closed = false;
    let session: Awaited<ReturnType<typeof ai.live.connect>> | null = null;

    const sendToClient = (payload: Record<string, unknown>) => {
      if (!closed && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const extractErrorText = (err: unknown): string => {
      if (err instanceof Error) return formatGeminiError(err);
      if (typeof err === 'object' && err !== null) {
        const evt = err as { message?: unknown; error?: unknown; reason?: unknown };
        if (typeof evt.message === 'string' && evt.message.trim()) {
          return formatGeminiError(new Error(evt.message));
        }
        if (evt.error) {
          return formatGeminiError(evt.error);
        }
        if (typeof evt.reason === 'string' && evt.reason.trim()) {
          return formatGeminiError(new Error(evt.reason));
        }
      }
      return 'Live voice session encountered an error.';
    };

    try {
      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: KIK_AI_SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onopen: () => {
            sendToClient({ ready: true });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendToClient({ inputTranscript: content.inputTranscription.text });
            }
            if (content?.outputTranscription?.text) {
              sendToClient({
                outputTranscript: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendToClient({ audio: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              sendToClient({ interrupted: true });
            }
            if (content?.turnComplete) {
              sendToClient({ turnComplete: true });
            }
          },
          onerror: (err: unknown) => {
            const msg = extractErrorText(err);
            console.error('[api/live] Gemini Live onerror:', msg);
            sendToClient({ error: msg });
          },
          onclose: (evt: { code?: number; reason?: string }) => {
            console.warn('[api/live] Gemini Live onclose:', evt?.code, evt?.reason);
            if (evt?.reason && evt.code && evt.code !== 1000) {
              sendToClient({ error: formatGeminiError(new Error(evt.reason)) });
            }
            sendToClient({ closed: true });
            if (!closed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    } catch (err) {
      const msg = extractErrorText(err);
      console.error('[api/live] Gemini Live connect failed:', msg);
      sendToClient({ error: msg });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session || closed) return;
      try {
        const parsed = JSON.parse(raw.toString()) as {
          audio?: string;
          text?: string;
        };
        if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
          session.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (typeof parsed.text === 'string' && parsed.text.trim().length > 0) {
          session.sendClientContent({
            turns: [{ role: 'user', parts: [{ text: parsed.text.trim() }] }],
            turnComplete: true,
          });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on('close', () => {
      closed = true;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Kik.AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
