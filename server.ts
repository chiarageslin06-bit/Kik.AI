import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express, { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  ThinkingLevel,
  Type,
} from '@google/genai';
import {
  KIK_AI_SYSTEM_INSTRUCTION,
  buildChatHistoryContents,
  type ChatTurn,
} from './src/lib/chiaraProfile';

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

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.toLowerCase().includes('high demand')
  );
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
  return withRetry(() =>
    ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: KIK_AI_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );
}

async function synthesizeSpeechWav(
  ai: GoogleGenAI,
  text: string
): Promise<string> {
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
    {
      client: v1alphaClient,
      config: {
        responseModalities: ['AUDIO'],
      },
    },
  ];

  let lastErr: unknown;
  for (const attempt of attempts) {
    try {
      const speechResponse = await withRetry(() =>
        attempt.client.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [{ role: 'user', parts: [{ text }] }],
          config: attempt.config,
        })
      );

      const audioData =
        speechResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioData) {
        return audioData;
      }
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error
    ? lastErr
    : new Error('Speech synthesis returned no audio.');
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
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { text?: unknown; prompt?: unknown };
    const textInput =
      typeof body?.text === 'string' ? body.text.trim() : '';
    const promptInput =
      typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!textInput && !promptInput) {
      res.status(400).json({ error: 'Text or prompt is required.' });
      return;
    }

    try {
      let spokenText = textInput;
      if (!spokenText && promptInput) {
        const reply = await withRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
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
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
        );
        spokenText = stripMarkdownForSpeech(reply.text ?? '');
      }

      if (!spokenText) {
        res.status(500).json({ error: 'Unable to generate spoken response.' });
        return;
      }

      const audioBase64 = await synthesizeSpeechWav(ai, spokenText);
      res.json({ text: spokenText, audioBase64, mimeType: 'audio/wav' });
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

      if (!userTranscript && audioBase64) {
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
                text: 'Listen carefully to the user audio. First transcribe what the user said verbatim in userTranscript (empty string if silent or unintelligible noise). Second, if there is speech, reply as Kik.AI in assistantReply using 2-4 crisp spoken sentences in the exact same language as the user (English, French, or Spanish), plain text with zero markdown symbols.',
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
                  },
                  required: ['userTranscript', 'assistantReply'],
                },
              },
            })
          );

        let audioResponse;
        try {
          audioResponse = await runAudioTurn('gemini-4-hydrogen');
        } catch (primaryErr) {
          if (!isTransientError(primaryErr)) throw primaryErr;
          audioResponse = await runAudioTurn('gemini-3.1-flash-lite');
        }

        const parsed = JSON.parse((audioResponse.text ?? '{}').trim()) as {
          userTranscript?: string;
          assistantReply?: string;
        };
        userTranscript = (parsed.userTranscript ?? '').trim();
        assistantText = stripMarkdownForSpeech(parsed.assistantReply ?? '');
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
        try {
          reply = await runTextTurn('gemini-4-hydrogen');
        } catch (primaryErr) {
          if (!isTransientError(primaryErr)) throw primaryErr;
          reply = await runTextTurn('gemini-3.1-flash-lite');
        }
        assistantText = stripMarkdownForSpeech(reply.text ?? '');
      }

      if (!userTranscript) {
        res.json({ empty: true });
        return;
      }

      if (!assistantText) {
        throw new Error('Kik.AI could not generate a voice response.');
      }

      const replyAudioBase64 = await synthesizeSpeechWav(ai, assistantText);
      res.json({
        userTranscript,
        assistantText,
        audioBase64: replyAudioBase64,
        mimeType: 'audio/wav',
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
