import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import type { Server as HttpServer } from 'http';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import {
  parseNavigationToolCall,
  TEACHER_LANGUAGE_AND_NAV_PROMPT,
  TEACHER_NAVIGATION_TOOLS,
  type TeacherNavigationAction,
} from './navigationTools.ts';

const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || 'gemini-3.8-live';
const ALLOWED_VOICES = new Set(['Zephyr', 'Kore', 'Puck', 'Charon', 'Fenrir']);
const SESSION_IDLE_TIMEOUT_MS = 5 * 60 * 1000;

export interface LiveBridgeEvent {
  type:
    | 'ready'
    | 'audio'
    | 'inputTranscript'
    | 'outputTranscript'
    | 'interrupted'
    | 'turnComplete'
    | 'navigate'
    | 'error'
    | 'closed';
  data?: string;
  text?: string;
  message?: string;
  voiceName?: string;
  action?: TeacherNavigationAction;
}

interface LiveSessionOptions {
  chapterTitle?: string;
  voiceName?: string;
  pageContext?: string;
}

function createAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY tidak ditemui. Sila tetapkan GEMINI_API_KEY dalam fail .env (tempatan) atau Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(opts: LiveSessionOptions): string {
  const chapterContext = opts.chapterTitle
    ? `Current active lesson: "${opts.chapterTitle}" in Form 1 Mathematics (Matematik Tingkatan 1 KSSM).`
    : 'The student is browsing Matematik Tingkatan 1 (KSSM).';

  return [
    'You are Guru Matematik Digital, a warm, patient, encouraging Form 1 Mathematics (KSSM Malaysia) teacher for 13-year-old students.',
    TEACHER_LANGUAGE_AND_NAV_PROMPT,
    chapterContext,
    opts.pageContext ? `Brief context of active topic: ${opts.pageContext.slice(0, 1200)}` : '',
    'Keep each spoken turn natural, concise, and interactive (2 to 4 sentences) so the voice conversation feels lively, and invite the student to try the next step.',
  ]
    .filter(Boolean)
    .join(' ');
}

interface LiveBridgeHandle {
  sendAudio: (base64Pcm16k: string) => void;
  sendText: (text: string) => void;
  close: () => void;
}

function createGeminiLiveBridge(
  opts: LiveSessionOptions,
  onEvent: (event: LiveBridgeEvent) => void
): LiveBridgeHandle {
  let closed = false;
  let activeSession: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
  let sessionPromise: ReturnType<GoogleGenAI['live']['connect']> | null = null;

  const close = () => {
    if (closed) return;
    closed = true;
    if (activeSession) {
      try {
        activeSession.close();
      } catch {
        // Ignore close errors
      }
      activeSession = null;
    }
    sessionPromise = null;
  };

  let ai: GoogleGenAI;
  try {
    ai = createAiClient();
  } catch (err) {
    onEvent({
      type: 'error',
      message: err instanceof Error ? err.message : 'Gagal memulakan sesi suara.',
    });
    return { sendAudio: () => {}, sendText: () => {}, close };
  }

  const voiceName =
    opts.voiceName && ALLOWED_VOICES.has(opts.voiceName) ? opts.voiceName : 'Kore';

  sessionPromise = ai.live
    .connect({
      model: LIVE_MODEL,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        tools: [{ functionDeclarations: TEACHER_NAVIGATION_TOOLS }],
        systemInstruction: buildSystemInstruction(opts),
      },
      callbacks: {
        onopen: () => {
          if (!closed) {
            onEvent({ type: 'ready', voiceName });
          }
        },
        onmessage: (message: LiveServerMessage) => {
          if (closed) return;
          const content = message.serverContent;

          if (content?.inputTranscription?.text) {
            onEvent({
              type: 'inputTranscript',
              text: content.inputTranscription.text,
            });
          }

          if (content?.outputTranscription?.text) {
            onEvent({
              type: 'outputTranscript',
              text: content.outputTranscription.text,
            });
          }

          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              onEvent({
                type: 'audio',
                data: part.inlineData.data,
              });
            }
          }

          const functionCalls = message.toolCall?.functionCalls ?? [];
          if (functionCalls.length > 0) {
            const functionResponses = functionCalls.map((call) => {
              const parsed = parseNavigationToolCall(
                call.name,
                call.args as Record<string, unknown> | undefined
              );
              if (parsed) {
                onEvent({ type: 'navigate', action: parsed.action });
                return {
                  id: call.id,
                  name: call.name,
                  response: parsed.toolResponse,
                };
              }
              return {
                id: call.id,
                name: call.name,
                response: {
                  ok: false,
                  error: 'Invalid chapter number or section name. Valid chapters are 1-13 and sections are kefahaman, penerokaan, contoh, aplikasi, rumusan, latihan.',
                },
              };
            });

            if (sessionPromise) {
              sessionPromise
                .then((session) => {
                  if (!closed) {
                    session.sendToolResponse({ functionResponses });
                  }
                })
                .catch(() => {});
            }
          }

          if (content?.interrupted) {
            onEvent({ type: 'interrupted' });
          }

          if (content?.turnComplete) {
            onEvent({ type: 'turnComplete' });
          }
        },
        onerror: (err: unknown) => {
          if (closed) return;
          const msg =
            err instanceof Error
              ? err.message
              : typeof err === 'object' && err !== null && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Sambungan suara Gemini Live terganggu.';
          onEvent({ type: 'error', message: msg });
        },
        onclose: (ev?: { code?: number; reason?: string }) => {
          if (!closed) {
            if (ev && ev.code && ev.code !== 1000 && ev.reason) {
              onEvent({
                type: 'error',
                message: `Sesi suara ditamatkan oleh pelayan (${ev.code}): ${ev.reason}`,
              });
            }
            onEvent({ type: 'closed' });
          }
        },
      },
    })
    .then((session) => {
      if (closed) {
        try {
          session.close();
        } catch {
          // Ignore
        }
        return session;
      }
      activeSession = session;
      return session;
    })
    .catch((err) => {
      const msg =
        err instanceof Error ? err.message : 'Gagal menyambung ke Gemini Live API.';
      if (!closed) {
        onEvent({ type: 'error', message: msg });
      }
      throw err;
    });

  return {
    sendAudio: (base64Pcm16k: string) => {
      if (closed || !sessionPromise) return;
      sessionPromise
        .then((session) => {
          if (!closed) {
            session.sendRealtimeInput({
              audio: {
                data: base64Pcm16k,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          }
        })
        .catch(() => {});
    },
    sendText: (text: string) => {
      if (closed || !sessionPromise) return;
      sessionPromise
        .then((session) => {
          if (!closed) {
            session.sendRealtimeInput({ text });
          }
        })
        .catch(() => {});
    },
    close,
  };
}

function safeSendWs(ws: WebSocket, payload: LiveBridgeEvent) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

/**
 * Primary real-time transport: WebSocket endpoint at `/api/live`.
 * Uses `noServer: true` + `perMessageDeflate: false` for reliable upgrades behind reverse proxies.
 */
export function attachLiveVoiceServer(server: HttpServer) {
  const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false });

  server.on('upgrade', (request, socket, head) => {
    let pathname = '';
    try {
      pathname = new URL(request.url || '/', 'http://localhost').pathname;
    } catch {
      pathname = request.url || '';
    }

    if (pathname === '/api/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (clientWs: WebSocket) => {
    let bridge: LiveBridgeHandle | null = null;

    const keepAliveTimer = setInterval(() => {
      if (clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.ping();
        } catch {
          // Ignore ping failures
        }
      }
    }, 20_000);

    const cleanup = () => {
      clearInterval(keepAliveTimer);
      if (bridge) {
        bridge.close();
        bridge = null;
      }
    };

    clientWs.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
          chapterTitle?: string;
          voiceName?: string;
          pageContext?: string;
        };

        if (msg.type === 'init') {
          if (bridge) {
            bridge.close();
          }
          bridge = createGeminiLiveBridge(
            {
              chapterTitle: msg.chapterTitle,
              voiceName: msg.voiceName,
              pageContext: msg.pageContext,
            },
            (event) => safeSendWs(clientWs, event)
          );
          return;
        }

        if (msg.type === 'audio' && msg.data && bridge) {
          bridge.sendAudio(msg.data);
          return;
        }

        if (msg.type === 'text' && msg.text && bridge) {
          bridge.sendText(msg.text);
          return;
        }

        if (msg.type === 'stop') {
          cleanup();
        }
      } catch {
        // Ignore malformed frames
      }
    });

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);
  });

  return wss;
}

/**
 * Automatic HTTP/SSE fallback routes for environments where iframe proxies block
 * WebSocket upgrades (`wss://`). Uses the exact same server-side `gemini-3.8-live` session.
 */
interface HttpLiveSessionEntry {
  bridge: LiveBridgeHandle;
  queue: LiveBridgeEvent[];
  sseRes: Response | null;
  lastActivity: number;
  closed: boolean;
}

export function registerLiveHttpFallbackRoutes(app: Express) {
  const sessions = new Map<string, HttpLiveSessionEntry>();

  const destroySession = (sessionId: string) => {
    const entry = sessions.get(sessionId);
    if (!entry) return;
    entry.closed = true;
    entry.bridge.close();
    if (entry.sseRes && !entry.sseRes.writableEnded) {
      try {
        entry.sseRes.end();
      } catch {
        // Ignore
      }
    }
    sessions.delete(sessionId);
  };

  // Sweep idle sessions once per minute
  const gcTimer = setInterval(() => {
    const now = Date.now();
    for (const [id, entry] of sessions.entries()) {
      if (now - entry.lastActivity > SESSION_IDLE_TIMEOUT_MS) {
        destroySession(id);
      }
    }
  }, 60_000);
  gcTimer.unref?.();

  app.post('/api/live/sessions', (req: Request, res: Response) => {
    const { chapterTitle, voiceName, pageContext } = req.body ?? {};
    const sessionId = crypto.randomBytes(16).toString('hex');

    const entry: HttpLiveSessionEntry = {
      bridge: { sendAudio: () => {}, sendText: () => {}, close: () => {} },
      queue: [],
      sseRes: null,
      lastActivity: Date.now(),
      closed: false,
    };

    const emitEvent = (event: LiveBridgeEvent) => {
      entry.lastActivity = Date.now();
      if (entry.sseRes && !entry.sseRes.writableEnded) {
        entry.sseRes.write(`data: ${JSON.stringify(event)}\n\n`);
      } else if (!entry.closed) {
        entry.queue.push(event);
        if (entry.queue.length > 200) {
          entry.queue.shift();
        }
      }
      if (event.type === 'closed') {
        destroySession(sessionId);
      }
    };

    entry.bridge = createGeminiLiveBridge(
      {
        chapterTitle: typeof chapterTitle === 'string' ? chapterTitle : undefined,
        voiceName: typeof voiceName === 'string' ? voiceName : undefined,
        pageContext: typeof pageContext === 'string' ? pageContext : undefined,
      },
      emitEvent
    );

    sessions.set(sessionId, entry);
    res.json({ sessionId });
  });

  app.get('/api/live/sessions/:sessionId/events', (req: Request, res: Response) => {
    const sessionId = String(req.params.sessionId || '');
    const entry = sessions.get(sessionId);
    if (!entry) {
      res.status(404).json({ error: 'Sesi suara tidak ditemui.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    entry.sseRes = res;
    entry.lastActivity = Date.now();

    // Flush any queued events (including 'ready' or early 'error')
    while (entry.queue.length > 0) {
      const ev = entry.queue.shift();
      if (ev) {
        res.write(`data: ${JSON.stringify(ev)}\n\n`);
      }
    }

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 15_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      if (entry.sseRes === res) {
        entry.sseRes = null;
      }
      destroySession(sessionId);
    });
  });

  app.post('/api/live/sessions/:sessionId/input', (req: Request, res: Response) => {
    const sessionId = String(req.params.sessionId || '');
    const entry = sessions.get(sessionId);
    if (!entry || entry.closed) {
      res.status(404).json({ error: 'Sesi suara telah tamat.' });
      return;
    }

    entry.lastActivity = Date.now();
    const { type, data, text } = req.body ?? {};
    if (type === 'audio' && typeof data === 'string' && data.length > 0) {
      entry.bridge.sendAudio(data);
    } else if (type === 'text' && typeof text === 'string' && text.trim()) {
      entry.bridge.sendText(text.trim());
    }
    res.json({ ok: true });
  });

  app.delete('/api/live/sessions/:sessionId', (req: Request, res: Response) => {
    const sessionId = String(req.params.sessionId || '');
    destroySession(sessionId);
    res.json({ ok: true });
  });
}
