import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  MessageCircle,
  Mic,
  MicOff,
  Minimize2,
  Minus,
  PhoneOff,
  RotateCcw,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import type { KssmChapter } from '../data/kssmCurriculum';
import type { WhiteboardDrawingSpec } from '../types/whiteboard';
import { MathText } from './MathText';
import {
  computeRmsLevel,
  downsampleTo16kHz,
  float32ToPcm16Base64,
  GaplessPcmPlayer,
} from '../lib/liveAudio';

export type GuruAiMode = 'chat' | 'voice';
type ChatPersona = 'guru-kssm' | 'jurulatih-pantas' | 'rakan-sokratik';

export type TeacherNavigationAction =
  | {
      kind: 'lesson';
      babNumber?: number;
      section?: 'kefahaman' | 'penerokaan' | 'contoh' | 'aplikasi' | 'rumusan' | 'latihan';
      label: string;
    }
  | {
      kind: 'page';
      page: 'utama' | 'kandungan' | 'kemajuan';
      label: string;
    }
  | {
      kind: 'draw-whiteboard';
      label: string;
      drawing: WhiteboardDrawingSpec;
    }
  | {
      kind: 'close-whiteboard';
      label: string;
    };

interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  persona?: ChatPersona;
  openedLabel?: string;
}

interface VoiceTranscriptItem {
  id: string;
  speaker: 'murid' | 'cikgu' | 'sistem';
  text: string;
}

interface GuruAiPanelProps {
  isOpen: boolean;
  isMinimized: boolean;
  initialMode: GuruAiMode;
  activeChapter: KssmChapter;
  onToggleMinimize: (minimized: boolean) => void;
  onNavigateAction: (action: TeacherNavigationAction) => void;
  onClose: () => void;
}

const CIKGU_AVATAR = '/src/assets/images/cikgu_matematik_hero_1796008795384.jpg';

const PERSONAS: Array<{ id: ChatPersona; label: string; desc: string }> = [
  {
    id: 'guru-kssm',
    label: 'Guru KSSM',
    desc: 'Penerangan lengkap langkah demi langkah',
  },
  {
    id: 'jurulatih-pantas',
    label: 'Jurulatih Pantas',
    desc: 'Jawapan ringkas, rumus & semakan segera',
  },
  {
    id: 'rakan-sokratik',
    label: 'Rakan Sokratik',
    desc: 'Bimbingan petunjuk supaya anda fikir sendiri',
  },
];

const VOICE_OPTIONS = [
  { id: 'Kore', label: 'Kore (Mesra)' },
  { id: 'Zephyr', label: 'Zephyr (Ceria)' },
  { id: 'Puck', label: 'Puck (Santai)' },
  { id: 'Charon', label: 'Charon (Tenang)' },
  { id: 'Fenrir', label: 'Fenrir (Tegas)' },
];

export const GuruAiPanel: React.FC<GuruAiPanelProps> = ({
  isOpen,
  isMinimized,
  initialMode,
  activeChapter,
  onToggleMinimize,
  onNavigateAction,
  onClose,
}) => {
  const [mode, setMode] = useState<GuruAiMode>(initialMode);
  const [miniCompact, setMiniCompact] = useState(false);
  const onNavigateActionRef = useRef(onNavigateAction);
  onNavigateActionRef.current = onNavigateAction;

  // ---- Multi-turn Gemini Chatbot state ----
  const [persona, setPersona] = useState<ChatPersona>('guru-kssm');
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Assalamualaikum & hello! Saya **Guru Matematik Digital** (Bahasa Melayu & English). Tanya apa sahaja tentang **Bab ${activeChapter.babNumber}: ${activeChapter.title}**, atau minta saya buka mana-mana bab dan bahagian (*Kefahaman, Penerokaan, Contoh, Aplikasi, Rumusan Visual, Latihan*).`,
      persona: 'guru-kssm',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // ---- Gemini Live API Voice state ----
  const [voiceName, setVoiceName] = useState('Kore');
  const [voiceStatus, setVoiceStatus] = useState<
    'idle' | 'connecting' | 'listening' | 'speaking' | 'error'
  >('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [transcripts, setTranscripts] = useState<VoiceTranscriptItem[]>([]);
  const [voiceTextPrompt, setVoiceTextPrompt] = useState('');

  // Refs used inside audio callbacks to prevent stale closures
  const wsRef = useRef<WebSocket | null>(null);
  const httpSessionIdRef = useRef<string | null>(null);
  const httpAbortRef = useRef<AbortController | null>(null);
  const sessionTokenRef = useRef(0);
  const isMutedRef = useRef(false);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const silentGainRef = useRef<GainNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const playerRef = useRef<GaplessPcmPlayer | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  const stopVoiceSession = () => {
    sessionTokenRef.current += 1;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      try {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'stop' }));
        }
        ws.close();
      } catch {
        // Ignore close errors
      }
    }

    if (httpAbortRef.current) {
      try {
        httpAbortRef.current.abort();
      } catch {
        // Ignore
      }
      httpAbortRef.current = null;
    }

    if (httpSessionIdRef.current) {
      const sid = httpSessionIdRef.current;
      httpSessionIdRef.current = null;
      fetch(`/api/live/sessions/${encodeURIComponent(sid)}`, { method: 'DELETE' }).catch(() => {});
    }

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (silentGainRef.current) {
      try {
        silentGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      silentGainRef.current = null;
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (playerRef.current) {
      playerRef.current.close();
      playerRef.current = null;
    }

    setMicLevel(0);
    setIsMuted(false);
    setVoiceStatus('idle');
  };

  // Clean up audio & WebSocket on unmount or full drawer close (NOT when minimized)
  useEffect(() => {
    if (!isOpen) {
      stopVoiceSession();
      setMiniCompact(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, []);

  const appendTranscript = (speaker: 'murid' | 'cikgu' | 'sistem', chunk: string) => {
    if (!chunk) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (speaker !== 'sistem' && last && last.speaker === speaker) {
        return [
          ...prev.slice(0, -1),
          { ...last, text: last.text + chunk },
        ];
      }
      return [
        ...prev,
        {
          id: `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          speaker,
          text: chunk,
        },
      ];
    });
  };

  const startMicStreaming = async (
    stream: MediaStream,
    token: number,
    sendAudioBase64: (base64: string) => void
  ) => {
    if (sessionTokenRef.current !== token) return;
    if (inputCtxRef.current) return;

    const inputCtx = new AudioContext({ sampleRate: 16000 });
    if (inputCtx.state === 'suspended') {
      await inputCtx.resume().catch(() => {});
    }
    inputCtxRef.current = inputCtx;

    const source = inputCtx.createMediaStreamSource(stream);
    const processor = inputCtx.createScriptProcessor(4096, 1, 1);
    const silentGain = inputCtx.createGain();
    silentGain.gain.value = 0;

    processorRef.current = processor;
    silentGainRef.current = silentGain;

    processor.onaudioprocess = (audioEvent) => {
      if (sessionTokenRef.current !== token) return;
      const rawChannel = audioEvent.inputBuffer.getChannelData(0);
      if (isMutedRef.current) {
        setMicLevel(0);
        return;
      }
      setMicLevel(computeRmsLevel(rawChannel));
      const pcm16k = downsampleTo16kHz(rawChannel, inputCtx.sampleRate);
      const base64 = float32ToPcm16Base64(pcm16k);
      sendAudioBase64(base64);
    };

    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(inputCtx.destination);
  };

  const handleLiveServerEvent = (
    msg: {
      type?: string;
      data?: string;
      text?: string;
      message?: string;
      action?: TeacherNavigationAction;
    },
    stream: MediaStream,
    token: number,
    sendAudioBase64: (base64: string) => void
  ) => {
    if (sessionTokenRef.current !== token) return;

    if (msg.type === 'ready') {
      setVoiceStatus('listening');
      startMicStreaming(stream, token, sendAudioBase64).catch(() => {});
      return;
    }

    if (msg.type === 'audio' && msg.data) {
      playerRef.current?.enqueueBase64Pcm24k(msg.data);
      return;
    }

    if (msg.type === 'interrupted') {
      playerRef.current?.interrupt();
      setVoiceStatus('listening');
      return;
    }

    if (msg.type === 'inputTranscript' && msg.text) {
      appendTranscript('murid', msg.text);
      return;
    }

    if (msg.type === 'outputTranscript' && msg.text) {
      appendTranscript('cikgu', msg.text);
      return;
    }

    if (msg.type === 'navigate' && msg.action) {
      onNavigateActionRef.current(msg.action);
      appendTranscript('sistem', `Dibuka: ${msg.action.label}`);
      return;
    }

    if (msg.type === 'error') {
      setVoiceError(msg.message || 'Ralat berlaku pada sesi suara.');
      setVoiceStatus('error');
      return;
    }

    if (msg.type === 'closed') {
      stopVoiceSession();
    }
  };

  const startHttpSseLiveSession = async (
    stream: MediaStream,
    token: number,
    initPayload: { chapterTitle: string; voiceName: string; pageContext: string }
  ) => {
    if (sessionTokenRef.current !== token) return;

    const createRes = await fetch('/api/live/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(initPayload),
    });
    const createData = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !createData.sessionId) {
      throw new Error(createData.error || 'Gagal memulakan sesi suara dengan pelayan.');
    }

    if (sessionTokenRef.current !== token) {
      fetch(`/api/live/sessions/${encodeURIComponent(createData.sessionId)}`, {
        method: 'DELETE',
      }).catch(() => {});
      return;
    }

    const sessionId = String(createData.sessionId);
    httpSessionIdRef.current = sessionId;

    const sendAudioViaHttp = (base64: string) => {
      if (sessionTokenRef.current !== token || httpSessionIdRef.current !== sessionId) return;
      fetch(`/api/live/sessions/${encodeURIComponent(sessionId)}/input`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'audio', data: base64 }),
      }).catch(() => {});
    };

    const controller = new AbortController();
    httpAbortRef.current = controller;

    const sseRes = await fetch(`/api/live/sessions/${encodeURIComponent(sessionId)}/events`, {
      method: 'GET',
      headers: { Accept: 'text/event-stream' },
      signal: controller.signal,
    });

    if (!sseRes.ok || !sseRes.body) {
      throw new Error('Gagal membuka strim suara masa nyata.');
    }

    const reader = sseRes.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    (async () => {
      try {
        while (sessionTokenRef.current === token) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let boundary = buffer.indexOf('\n\n');
          while (boundary !== -1) {
            const rawBlock = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            boundary = buffer.indexOf('\n\n');

            for (const line of rawBlock.split('\n')) {
              if (!line.startsWith('data:')) continue;
              const jsonStr = line.slice(5).trim();
              if (!jsonStr) continue;
              try {
                const parsed = JSON.parse(jsonStr);
                handleLiveServerEvent(parsed, stream, token, sendAudioViaHttp);
              } catch {
                // Ignore malformed SSE chunk
              }
            }
          }
        }
      } catch (err) {
        if (sessionTokenRef.current !== token) return;
        const aborted = err instanceof DOMException && err.name === 'AbortError';
        if (!aborted) {
          setVoiceError('Sambungan strim suara terputus. Sila cuba lagi.');
          setVoiceStatus('error');
        }
      } finally {
        if (sessionTokenRef.current === token) {
          setVoiceStatus((cur) => (cur === 'error' ? 'error' : 'idle'));
        }
      }
    })();
  };

  const startVoiceSession = async () => {
    stopVoiceSession();
    const token = sessionTokenRef.current;
    setVoiceError(null);
    setVoiceStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      if (sessionTokenRef.current !== token) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      streamRef.current = stream;

      const player = new GaplessPcmPlayer((speaking) => {
        setVoiceStatus((cur) => {
          if (cur === 'idle' || cur === 'error') return cur;
          return speaking ? 'speaking' : 'listening';
        });
      });
      await player.ensureRunning();
      playerRef.current = player;

      const subtopic = activeChapter.subtopics[0];
      const chapterContext = subtopic
        ? `${subtopic.code} ${subtopic.title}: ${subtopic.definitionText}`
        : activeChapter.shortDesc;

      const initPayload = {
        chapterTitle: `Bab ${activeChapter.babNumber}: ${activeChapter.title}`,
        voiceName,
        pageContext: chapterContext,
      };

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      let wsOpened = false;
      let fallbackStarted = false;

      const triggerHttpFallback = () => {
        if (fallbackStarted || sessionTokenRef.current !== token) return;
        fallbackStarted = true;
        clearTimeout(connectTimer);
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        try {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          ws.close();
        } catch {
          // Ignore
        }
        startHttpSseLiveSession(stream, token, initPayload).catch((err) => {
          if (sessionTokenRef.current !== token) return;
          setVoiceError(
            err instanceof Error ? err.message : 'Gagal menyambung ke sesi suara. Sila cuba lagi.'
          );
          setVoiceStatus('error');
        });
      };

      const connectTimer = window.setTimeout(() => {
        if (!wsOpened && sessionTokenRef.current === token) {
          triggerHttpFallback();
        }
      }, 3000);

      const sendAudioViaWs = (base64: string) => {
        const socket = wsRef.current;
        if (!socket || socket.readyState !== WebSocket.OPEN) return;
        socket.send(JSON.stringify({ type: 'audio', data: base64 }));
      };

      ws.onopen = () => {
        if (sessionTokenRef.current !== token || fallbackStarted) {
          ws.close();
          return;
        }
        wsOpened = true;
        clearTimeout(connectTimer);
        ws.send(JSON.stringify({ type: 'init', ...initPayload }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
            action?: TeacherNavigationAction;
          };
          handleLiveServerEvent(msg, stream, token, sendAudioViaWs);
        } catch {
          // Ignore malformed payloads
        }
      };

      ws.onerror = () => {
        if (!wsOpened) {
          // Automatically switch to authenticated HTTP/SSE live transport
          triggerHttpFallback();
          return;
        }
        setVoiceError('Sambungan suara terganggu. Sila cuba lagi.');
        setVoiceStatus('error');
      };

      ws.onclose = () => {
        clearTimeout(connectTimer);
        if (!wsOpened && !fallbackStarted && sessionTokenRef.current === token) {
          triggerHttpFallback();
          return;
        }
        if (sessionTokenRef.current === token && !fallbackStarted) {
          setVoiceStatus((cur) => (cur === 'error' ? 'error' : 'idle'));
        }
      };
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Akses mikrofon diperlukan untuk memulakan perbualan suara. Sila benarkan mikrofon pada pelayar anda.'
          : err instanceof Error
          ? err.message
          : 'Gagal memulakan perbualan suara.';
      setVoiceError(msg);
      setVoiceStatus('error');
    }
  };

  const handleSendVoiceText = (e: React.FormEvent) => {
    e.preventDefault();
    const text = voiceTextPrompt.trim();
    if (!text) return;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      appendTranscript('murid', text);
      wsRef.current.send(JSON.stringify({ type: 'text', text }));
      setVoiceTextPrompt('');
      return;
    }

    if (httpSessionIdRef.current) {
      const sid = httpSessionIdRef.current;
      appendTranscript('murid', text);
      fetch(`/api/live/sessions/${encodeURIComponent(sid)}/input`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'text', text }),
      }).catch(() => {});
      setVoiceTextPrompt('');
    }
  };

  // ---- Multi-turn Chat Submission ----
  const sendChatMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userTurn];
    setMessages(nextHistory);
    setChatInput('');
    setIsSending(true);
    setChatError(null);

    try {
      const subtopic = activeChapter.subtopics[0];
      const chapterContext = subtopic
        ? `${subtopic.code} ${subtopic.title}: ${subtopic.definitionText}`
        : activeChapter.shortDesc;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona,
          chapterTitle: `Bab ${activeChapter.babNumber}: ${activeChapter.title}`,
          chapterContext,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
          message: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mendapatkan balasan daripada Guru AI.');
      }

      const actionList: TeacherNavigationAction[] = Array.isArray(data.actions)
        ? data.actions
        : data.action
        ? [data.action as TeacherNavigationAction]
        : [];

      for (const act of actionList) {
        onNavigateActionRef.current(act);
      }

      const openedLabels = Array.from(
        new Set(actionList.map((a) => a.label).filter(Boolean))
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply || 'Maaf, saya tidak menerima jawapan. Sila cuba lagi.',
          persona,
          openedLabel: openedLabels.length > 0 ? openedLabels.join(' • ') : undefined,
        },
      ]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Ralat sambungan semasa menghantar mesej.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleResetChat = () => {
    setChatError(null);
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: `Sembang baharu dimulakan! Saya sedia membantu anda dalam **Bab ${activeChapter.babNumber}: ${activeChapter.title}** atau mana-mana bab Matematik Tingkatan 1.`,
        persona,
      },
    ]);
  };

  if (!isOpen) return null;

  const isLiveConnected = voiceStatus === 'listening' || voiceStatus === 'speaking';
  const isLiveActive = isLiveConnected || voiceStatus === 'connecting';

  // Minimized floating Teacher bar (keeps live voice call running while browsing lessons!)
  if (isMinimized) {
    if (miniCompact) {
      return (
        <div className="fixed bottom-5 right-0 z-50 flex items-center">
          <button
            type="button"
            onClick={() => setMiniCompact(false)}
            title="Paparkan kawalan suara Cikgu"
            aria-label="Paparkan kawalan suara Cikgu"
            className="inline-flex items-center gap-1.5 pl-2 pr-2.5 py-1.5 rounded-l-full bg-gradient-to-b from-violet-700 to-purple-800 text-white border-2 border-r-0 border-slate-950 shadow-[0_3px_0_#0f172a] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="relative inline-flex">
              {isLiveActive && (
                <span
                  aria-hidden="true"
                  className={`absolute -inset-1 rounded-full animate-ping ${
                    voiceStatus === 'speaking' ? 'bg-yellow-300/75' : 'bg-sky-300/75'
                  }`}
                />
              )}
              <img
                src={CIKGU_AVATAR}
                alt="Guru Matematik Digital"
                referrerPolicy="no-referrer"
                className="relative w-8 h-8 rounded-full object-cover object-top border-2 border-white bg-sky-100"
              />
            </span>
          </button>
        </div>
      );
    }

    return (
      <div
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 pl-2 pr-2.5 py-2 rounded-full bg-white/95 backdrop-blur border-2 border-slate-950 shadow-[0_4px_0_#0f172a]"
        role="region"
        aria-label="Sesi suara Guru Matematik Digital dikecilkan"
      >
        {/* Teacher Avatar with live speaking/listening ring — click to expand */}
        <button
          type="button"
          onClick={() => onToggleMinimize(false)}
          title="Besarkan panel Guru AI"
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <span className="relative flex items-center justify-center shrink-0">
            {isLiveActive && (
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full transition-transform duration-150 ${
                  voiceStatus === 'speaking' ? 'bg-violet-500/40' : 'bg-sky-400/45'
                }`}
                style={{
                  transform: `scale(${
                    voiceStatus === 'speaking' ? 1.28 : 1.12 + micLevel * 0.35
                  })`,
                }}
              />
            )}
            <img
              src={CIKGU_AVATAR}
              alt="Guru Matematik Digital"
              referrerPolicy="no-referrer"
              className="relative w-10 h-10 rounded-full object-cover object-top border-2 border-slate-950 bg-sky-100"
            />
          </span>

          <div className="pr-1">
            <p className="font-display text-xs font-extrabold text-slate-950 leading-tight group-hover:text-violet-700">
              Cikgu AI
            </p>
            <p className="text-[11px] font-bold text-slate-600 leading-tight whitespace-nowrap">
              {voiceStatus === 'speaking' && 'Cikgu bercakap...'}
              {voiceStatus === 'listening' && (isMuted ? 'Mikrofon bisu' : 'Sedang mendengar...')}
              {voiceStatus === 'connecting' && 'Menyambung...'}
              {!isLiveActive && (mode === 'chat' ? 'Sembang AI' : 'Sedia berbual')}
            </p>
          </div>
        </button>

        {/* Live Voice quick controls while minimized */}
        {isLiveActive && (
          <>
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              disabled={voiceStatus === 'connecting'}
              title={isMuted ? 'Aktifkan Mikrofon' : 'Bisu Mikrofon'}
              aria-label={isMuted ? 'Aktifkan Mikrofon' : 'Bisu Mikrofon'}
              className={`w-8 h-8 rounded-full border-2 border-slate-950 inline-flex items-center justify-center cursor-pointer transition-colors ${
                isMuted
                  ? 'bg-amber-300 text-slate-950'
                  : 'bg-sky-100 hover:bg-sky-200 text-slate-900'
              }`}
            >
              {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                stopVoiceSession();
                onClose();
              }}
              title="Tamatkan Perbualan Suara"
              aria-label="Tamatkan Perbualan Suara"
              className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-700 text-white border-2 border-slate-950 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <PhoneOff className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        {/* Expand full drawer */}
        <button
          type="button"
          onClick={() => onToggleMinimize(false)}
          title="Besarkan panel Guru AI"
          aria-label="Besarkan panel Guru AI"
          className="w-8 h-8 rounded-full bg-violet-100 hover:bg-violet-200 text-violet-900 border-2 border-slate-950 inline-flex items-center justify-center cursor-pointer transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        {/* Tuck tightly to edge */}
        <button
          type="button"
          onClick={() => setMiniCompact(true)}
          title="Sorok ke tepi skrin"
          aria-label="Sorok ke tepi skrin"
          className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-400 inline-flex items-center justify-center cursor-pointer transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Guru Matematik Digital — Sembang & Perbualan Suara"
    >
      <div className="w-full max-w-lg bg-white h-full border-l-2 border-slate-900 shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-800 via-indigo-700 to-violet-700 text-white border-b-2 border-slate-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={CIKGU_AVATAR}
              alt="Guru Matematik Digital"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl object-cover object-top border-2 border-white shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold leading-tight truncate">
                Guru Matematik Digital
              </h2>
              <p className="text-xs text-sky-100 truncate">
                Bab {activeChapter.babNumber}: {activeChapter.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleMinimize(true)}
              title="Kecilkan panel (kekalkan sesi aktif)"
              aria-label="Kecilkan panel sambil berbual"
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                stopVoiceSession();
                onClose();
              }}
              title="Tutup panel dan tamatkan sesi"
              aria-label="Tutup panel Guru AI"
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Switcher: Sembang AI vs Perbualan Suara */}
        <div className="px-4 py-3 bg-sky-50 border-b-2 border-slate-200 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopVoiceSession();
              setMode('chat');
            }}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'chat'
                ? 'bg-blue-700 text-white border-slate-900 shadow-[0_2px_0_#0f172a]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Sembang AI</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('voice')}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'voice'
                ? 'bg-violet-700 text-white border-slate-900 shadow-[0_2px_0_#0f172a]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Mic className="w-4 h-4 shrink-0" />
            <span>Perbualan Suara</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* MODE 1: MULTI-TURN GEMINI CHATBOT                              */}
        {/* ============================================================== */}
        {mode === 'chat' && (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Persona selector & reset */}
            <div className="px-4 py-3 bg-white border-b border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">Pilih Peranan Guru</span>
                <button
                  type="button"
                  onClick={handleResetChat}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sembang Baharu</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPersona(p.id)}
                    className={`px-2.5 py-2 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                      persona === p.id
                        ? 'bg-yellow-200 border-slate-900 text-slate-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    <p className="text-xs font-bold leading-tight">{p.label}</p>
                    <p className="text-[10px] text-slate-600 mt-0.5 line-clamp-2">{p.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable conversation thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-blue-700 text-white border-2 border-slate-900'
                        : 'bg-white text-slate-900 border-2 border-slate-200 shadow-xs'
                    }`}
                  >
                    {msg.openedLabel && (
                      <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-[11px] font-bold text-emerald-950">
                        <span>Dibuka: {msg.openedLabel}</span>
                      </div>
                    )}
                    <MathText text={msg.text} />
                  </div>
                </div>
              ))}

              {/* Quick starter prompts when only welcome message exists */}
              {messages.length === 1 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold text-slate-500">Cadangan soalan pantas:</p>
                  {[
                    `Papar objek 3D piramid yang boleh saya pusing kiri kanan atas bawah.`,
                    `Lukis piramid 3D langkah demi langkah di papan putih.`,
                    `Lukis graf y = 2x + 1 pada satah Cartes.`,
                  ].map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendChatMessage(prompt)}
                      className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-800 bg-white hover:bg-sky-50 border-2 border-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {isSending && (
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-800 px-1">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guru Matematik Digital sedang menaip...</span>
                </div>
              )}

              {chatError && (
                <div className="p-3 bg-rose-50 border-2 border-rose-300 rounded-xl flex items-start gap-2 text-xs text-rose-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{chatError}</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Chat input form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendChatMessage(chatInput);
              }}
              className="p-3.5 bg-white border-t-2 border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Taip soalan matematik anda di sini..."
                className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border-2 border-slate-300 rounded-xl focus:outline-none focus:border-blue-700 focus:bg-white"
              />
              <button
                type="submit"
                disabled={isSending || !chatInput.trim()}
                aria-label="Hantar mesej"
                className="comic-button p-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODE 2: REAL-TIME VOICE CONVERSATION (gemini-3.8-live)         */}
        {/* ============================================================== */}
        {mode === 'voice' && (
          <div className="flex-1 flex flex-col min-h-0 bg-math-grid">
            {/* Voice Avatar & Live Status Stage */}
            <div className="p-5 bg-white/95 border-b-2 border-slate-200 flex flex-col items-center text-center space-y-4">
              <div className="relative flex items-center justify-center">
                {/* Live reactive halo */}
                {isLiveConnected && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full transition-transform duration-150 ${
                      voiceStatus === 'speaking' ? 'bg-violet-400/35' : 'bg-sky-400/35'
                    }`}
                    style={{
                      transform: `scale(${
                        voiceStatus === 'speaking' ? 1.24 : 1.08 + micLevel * 0.35
                      })`,
                    }}
                  />
                )}
                <img
                  src={CIKGU_AVATAR}
                  alt="Guru Matematik Digital dalam mod suara"
                  referrerPolicy="no-referrer"
                  className="relative w-24 h-24 rounded-full object-cover object-top border-3 border-slate-900 bg-sky-100"
                />
              </div>

              <div className="space-y-1">
                <p className="font-display text-lg font-bold text-slate-950">
                  Berbual Secara Langsung dengan Cikgu
                </p>
                <p className="text-xs font-semibold text-slate-600">
                  {voiceStatus === 'idle' && 'Tekan butang di bawah dan bercakap menggunakan mikrofon anda.'}
                  {voiceStatus === 'connecting' && 'Menyambung ke sesi suara masa nyata...'}
                  {voiceStatus === 'listening' &&
                    (isMuted
                      ? 'Mikrofon dibisukan · Klik Aktifkan untuk bercakap'
                      : 'Cikgu sedang mendengar · Sila ajukan soalan anda')}
                  {voiceStatus === 'speaking' && 'Cikgu sedang menjawab secara lisan...'}
                  {voiceStatus === 'error' && 'Sambungan suara terganggu.'}
                </p>
              </div>

              {/* Voice selector (disabled while active) */}
              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="voice-select" className="font-bold text-slate-700">
                  Suara:
                </label>
                <select
                  id="voice-select"
                  value={voiceName}
                  disabled={isLiveConnected || voiceStatus === 'connecting'}
                  onChange={(e) => setVoiceName(e.target.value)}
                  className="px-3 py-1.5 bg-white border-2 border-slate-300 rounded-lg font-semibold text-slate-800 disabled:opacity-60"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Primary Voice Session Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {!isLiveConnected && voiceStatus !== 'connecting' ? (
                  <button
                    type="button"
                    onClick={startVoiceSession}
                    className="comic-button inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-b from-violet-600 to-purple-700 rounded-full cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Mula Perbualan Suara</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      disabled={voiceStatus === 'connecting'}
                      className={`comic-button inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full cursor-pointer ${
                        isMuted
                          ? 'bg-amber-200 text-slate-950'
                          : 'bg-white text-slate-900'
                      }`}
                    >
                      {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      <span>{isMuted ? 'Aktifkan Mikrofon' : 'Bisu Mikrofon'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMinimize(true)}
                      className="comic-button inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-300 hover:bg-yellow-200 rounded-full cursor-pointer"
                    >
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Kecilkan</span>
                    </button>

                    <button
                      type="button"
                      onClick={stopVoiceSession}
                      className="comic-button inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-full cursor-pointer"
                    >
                      <PhoneOff className="w-4 h-4" />
                      <span>Tamatkan Sesi</span>
                    </button>
                  </>
                )}
              </div>

              {voiceError && (
                <div className="w-full p-3 bg-rose-50 border-2 border-rose-300 rounded-xl flex items-start gap-2 text-left text-xs text-rose-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{voiceError}</span>
                </div>
              )}
            </div>

            {/* Live Two-Way Transcript */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-violet-700" />
                  <span>Transkrip Perbualan Masa Nyata</span>
                </span>
                {transcripts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTranscripts([])}
                    className="text-blue-700 hover:underline"
                  >
                    Kosongkan
                  </button>
                )}
              </div>

              {transcripts.length === 0 ? (
                <div className="bg-white/90 border-2 border-slate-200 rounded-2xl p-4 text-xs text-slate-600 leading-relaxed space-y-1.5">
                  <p className="font-bold text-slate-800">
                    Contoh yang boleh anda sebutkan (Bahasa Melayu / English):
                  </p>
                  <p>&ldquo;Papar piramid 3D supaya saya boleh pusing.&rdquo;</p>
                  <p>&ldquo;Lukis piramid langkah demi langkah.&rdquo;</p>
                  <p>&ldquo;Show a 3D cylinder I can rotate.&rdquo;</p>
                  <p>&ldquo;Cikgu, buka Bab 6 bahagian Penerokaan.&rdquo;</p>
                </div>
              ) : (
                transcripts.map((item) =>
                  item.speaker === 'sistem' ? (
                    <div key={item.id} className="flex justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-400 text-[11px] font-bold text-emerald-950">
                        {item.text}
                      </span>
                    </div>
                  ) : (
                    <div
                      key={item.id}
                      className={`flex ${item.speaker === 'murid' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                          item.speaker === 'murid'
                            ? 'bg-blue-700 text-white border-2 border-slate-900'
                            : 'bg-white text-slate-900 border-2 border-slate-300'
                        }`}
                      >
                        <p className="text-[10px] font-bold opacity-75 mb-0.5">
                          {item.speaker === 'murid' ? 'Anda' : 'Guru Matematik Digital'}
                        </p>
                        <p>{item.text}</p>
                      </div>
                    </div>
                  )
                )
              )}
              <div ref={transcriptEndRef} />
            </div>

            {/* Optional quick text nudge while voice session is live */}
            {isLiveConnected && (
              <form
                onSubmit={handleSendVoiceText}
                className="p-3 bg-white border-t-2 border-slate-200 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={voiceTextPrompt}
                  onChange={(e) => setVoiceTextPrompt(e.target.value)}
                  placeholder="Atau taip soalan supaya Cikgu jawab secara suara..."
                  className="flex-1 px-3 py-2 text-xs sm:text-sm bg-slate-50 border-2 border-slate-300 rounded-xl focus:outline-none focus:border-violet-700"
                />
                <button
                  type="submit"
                  disabled={!voiceTextPrompt.trim()}
                  aria-label="Hantar teks ke sesi suara"
                  className="p-2 bg-violet-700 text-white rounded-xl disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
