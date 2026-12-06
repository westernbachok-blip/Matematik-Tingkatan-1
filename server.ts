import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeTextbookStructure,
  askMathTutor,
  explainTextbookPage,
  generateFlashcards,
  generatePracticeQuiz,
  runMultiTurnChat,
  type ChatPersona,
} from './server/gemini.ts';
import { attachLiveVoiceServer, registerLiveHttpFallbackRoutes } from './server/live.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction =
  process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Akses Gemini API ditolak. Sila semak GEMINI_API_KEY anda di panel Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Had permintaan Gemini API dicapai buat sementara waktu. Sila tunggu sebentar dan cuba lagi.',
    };
  }
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  return {
    status: 500,
    message: raw || 'Ralat tidak dijangka berlaku semasa menghubungi perkhidmatan AI.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { persona, chapterTitle, chapterContext, history, message } = req.body ?? {};
      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Sila masukkan mesej untuk dihantar.' });
        return;
      }
      const safePersona: ChatPersona =
        persona === 'jurulatih-pantas' || persona === 'rakan-sokratik'
          ? persona
          : 'guru-kssm';
      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (item): item is { role: 'user' | 'model'; text: string } =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string'
            )
            .slice(-16)
        : [];

      const data = await runMultiTurnChat({
        persona: safePersona,
        chapterTitle: String(chapterTitle || 'Matematik Tingkatan 1 (KSSM)').slice(0, 200),
        chapterContext: typeof chapterContext === 'string' ? chapterContext : undefined,
        history: safeHistory,
        message: message.trim().slice(0, 2500),
      });
      res.json(data);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/textbook/analyze', async (req, res) => {
    try {
      const { fileName, totalPages, outlineText, samplePages } = req.body ?? {};
      if (!fileName || typeof totalPages !== 'number' || !Array.isArray(samplePages)) {
        res.status(400).json({ error: 'Invalid textbook analysis payload.' });
        return;
      }
      const data = await analyzeTextbookStructure({
        fileName: String(fileName).slice(0, 200),
        totalPages: Math.max(1, Math.min(totalPages, 2000)),
        outlineText: typeof outlineText === 'string' ? outlineText : '',
        samplePages: samplePages.slice(0, 25),
      });
      res.json(data);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/textbook/explain-page', async (req, res) => {
    try {
      const { bookTitle, pageNumber, pageText, imageBase64 } = req.body ?? {};
      if (!bookTitle || typeof pageNumber !== 'number') {
        res.status(400).json({ error: 'Missing textbook title or page number.' });
        return;
      }
      const data = await explainTextbookPage({
        bookTitle: String(bookTitle).slice(0, 200),
        pageNumber,
        pageText: typeof pageText === 'string' ? pageText : '',
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : undefined,
      });
      res.json(data);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/textbook/generate-quiz', async (req, res) => {
    try {
      const { bookTitle, chapterTitle, chapterId, contextText, imageBase64, difficulty, count } =
        req.body ?? {};
      if (!bookTitle || !chapterTitle || !chapterId) {
        res.status(400).json({ error: 'Missing required chapter details for quiz generation.' });
        return;
      }
      const validDifficulty =
        difficulty === 'foundational' || difficulty === 'challenge' ? difficulty : 'standard';
      const questions = await generatePracticeQuiz({
        bookTitle: String(bookTitle).slice(0, 200),
        chapterTitle: String(chapterTitle).slice(0, 200),
        chapterId: String(chapterId).slice(0, 100),
        contextText: typeof contextText === 'string' ? contextText : '',
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : undefined,
        difficulty: validDifficulty,
        count: typeof count === 'number' ? count : 4,
      });
      res.json({ questions });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/textbook/generate-flashcards', async (req, res) => {
    try {
      const { bookTitle, chapterTitle, chapterId, contextText, imageBase64, count } =
        req.body ?? {};
      if (!bookTitle || !chapterTitle || !chapterId) {
        res.status(400).json({ error: 'Missing required chapter details for flashcards.' });
        return;
      }
      const flashcards = await generateFlashcards({
        bookTitle: String(bookTitle).slice(0, 200),
        chapterTitle: String(chapterTitle).slice(0, 200),
        chapterId: String(chapterId).slice(0, 100),
        contextText: typeof contextText === 'string' ? contextText : '',
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : undefined,
        count: typeof count === 'number' ? count : 6,
      });
      res.json({ flashcards });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/textbook/tutor', async (req, res) => {
    try {
      const {
        bookTitle,
        chapterTitle,
        pageNumber,
        pageText,
        imageBase64,
        question,
        mode,
        history,
      } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Sila masukkan soalan untuk guru.' });
        return;
      }
      const data = await askMathTutor({
        bookTitle: String(bookTitle || 'Matematik Tingkatan 1 (KSSM)').slice(0, 200),
        chapterTitle: String(chapterTitle || 'Umum').slice(0, 200),
        pageNumber: typeof pageNumber === 'number' ? pageNumber : undefined,
        pageText: typeof pageText === 'string' ? pageText : undefined,
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : undefined,
        question: question.trim().slice(0, 2000),
        mode: mode === 'socratic' ? 'socratic' : 'full-solution',
        history: Array.isArray(history) ? history : [],
      });
      res.json(data);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  registerLiveHttpFallbackRoutes(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  attachLiveVoiceServer(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Matematik Tingkatan 1 server listening on http://localhost:${PORT} (network: http://0.0.0.0:${PORT})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
