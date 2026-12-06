import React, { useEffect, useState } from 'react';
import { ChevronLeft, MessageCircle, Minus } from 'lucide-react';
import {
  KSSM_CHAPTERS,
  KSSM_FLASHCARDS,
  KSSM_QUIZZES,
  type KssmChapter,
  type KssmFlashcard,
  type KssmQuizItem,
  type SimKind,
} from './data/kssmCurriculum';
import type { QuizDifficulty, TutorMessage } from './types';
import { KssmTopBar, type MainScreen } from './components/KssmTopBar';
import { HomeView } from './components/HomeView';
import { ContentsGridView } from './components/ContentsGridView';
import { ChapterLessonView, type LessonTab } from './components/ChapterLessonView';
import { PenerokaanLab } from './components/PenerokaanLab';
import { ProgressView } from './components/ProgressView';
import { HelpPdfView } from './components/HelpPdfView';
import {
  GuruAiPanel,
  type GuruAiMode,
  type TeacherNavigationAction,
} from './components/GuruAiPanel';
import { MathWhiteboardModal } from './components/MathWhiteboardModal';
import type { WhiteboardDrawingSpec } from './types/whiteboard';

const STORAGE_KEY = 'matematik_t1_kssm_progress_v1';
const CIKGU_ICON = '/src/assets/images/cikgu_matematik_hero_1796008795384.jpg';

interface SavedProgress {
  completedChapterIds: string[];
  answeredMap: Record<string, { selectedIndex: number; correct: boolean }>;
  cardStatus: Record<string, 'mastered' | 'review'>;
}

function loadSavedProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { completedChapterIds: [], answeredMap: {}, cardStatus: {} };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
      answeredMap: parsed.answeredMap ?? {},
      cardStatus: parsed.cardStatus ?? {},
    };
  } catch {
    return { completedChapterIds: [], answeredMap: {}, cardStatus: {} };
  }
}

export default function App() {
  const [screen, setScreen] = useState<MainScreen>('utama');
  const [activeChapter, setActiveChapter] = useState<KssmChapter>(KSSM_CHAPTERS[0]);
  const [chapterInitialTab, setChapterInitialTab] = useState<LessonTab>('kefahaman');
  const [navTick, setNavTick] = useState(0);
  const [standaloneSimKind, setStandaloneSimKind] = useState<SimKind>('integer-add');

  // Guru AI Drawer (Gemini Multi-Turn Chatbot + Gemini 3.8 Live Voice)
  const [guruAiOpen, setGuruAiOpen] = useState(false);
  const [guruAiMinimized, setGuruAiMinimized] = useState(false);
  const [guruAiMode, setGuruAiMode] = useState<GuruAiMode>('chat');
  const [launcherMinimized, setLauncherMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem('matematik_t1_launcher_minimized_v1') === '1';
    } catch {
      return false;
    }
  });

  // Cikgu AI Interactive Math Whiteboard Popup
  const [whiteboardDrawing, setWhiteboardDrawing] = useState<WhiteboardDrawingSpec | null>(null);
  const [whiteboardMinimized, setWhiteboardMinimized] = useState(false);

  // Persisted progress
  const [progress, setProgress] = useState<SavedProgress>(() => loadSavedProgress());

  // Quizzes & flashcards
  const [quizzes, setQuizzes] = useState<KssmQuizItem[]>(KSSM_QUIZZES);
  const [flashcards] = useState<KssmFlashcard[]>(KSSM_FLASHCARDS);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Inline Contoh tab tutor chat
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem('matematik_t1_launcher_minimized_v1', launcherMinimized ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [launcherMinimized]);

  const openGuruAi = (mode: GuruAiMode = 'chat') => {
    setGuruAiMode(mode);
    setGuruAiOpen(true);
    setGuruAiMinimized(false);
  };

  const handleOpenChapter = (chapter: KssmChapter, tab: LessonTab = 'kefahaman') => {
    setActiveChapter(chapter);
    setChapterInitialTab(tab);
    setNavTick((n) => n + 1);
    setScreen('bab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeacherNavigate = (action: TeacherNavigationAction) => {
    if (action.kind === 'draw-whiteboard') {
      setWhiteboardDrawing(action.drawing);
      setWhiteboardMinimized(false);
      return;
    }

    if (action.kind === 'close-whiteboard') {
      setWhiteboardDrawing(null);
      setWhiteboardMinimized(false);
      return;
    }

    if (action.kind === 'page') {
      setScreen(action.page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetChapter = action.babNumber
      ? KSSM_CHAPTERS.find((c) => c.babNumber === action.babNumber) ?? activeChapter
      : activeChapter;

    const targetTab: LessonTab =
      action.section ??
      (action.babNumber && action.babNumber !== activeChapter.babNumber
        ? 'kefahaman'
        : chapterInitialTab);

    setActiveChapter(targetChapter);
    setChapterInitialTab(targetTab);
    setNavTick((n) => n + 1);
    setScreen('bab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChapterComplete = (chapterId: string) => {
    setProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chapterId);
      return {
        ...prev,
        completedChapterIds: exists
          ? prev.completedChapterIds.filter((id) => id !== chapterId)
          : [...prev.completedChapterIds, chapterId],
      };
    });
  };

  const handleAnswerQuestion = (
    questionId: string,
    selectedIndex: number,
    correct: boolean
  ) => {
    setProgress((prev) => ({
      ...prev,
      answeredMap: {
        ...prev.answeredMap,
        [questionId]: { selectedIndex, correct },
      },
    }));
  };

  const handleSetCardStatus = (cardId: string, status: 'mastered' | 'review') => {
    setProgress((prev) => ({
      ...prev,
      cardStatus: {
        ...prev.cardStatus,
        [cardId]: status,
      },
    }));
  };

  const handleGenerateQuiz = async (chapter: KssmChapter, difficulty: QuizDifficulty) => {
    setIsGeneratingQuiz(true);
    setQuizError(null);
    try {
      const contextText =
        `Bab ${chapter.babNumber}: ${chapter.title}. ${chapter.shortDesc}\n` +
        chapter.subtopics.map((s) => `${s.code} ${s.title}: ${s.definitionText}`).join('\n');

      const res = await fetch('/api/textbook/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: 'Matematik Tingkatan 1 (KSSM)',
          chapterTitle: `Bab ${chapter.babNumber}: ${chapter.title}`,
          chapterId: chapter.id,
          contextText,
          difficulty,
          count: 3,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menjana soalan latihan baharu.');
      }
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        setQuizzes((prev) => [...data.questions, ...prev]);
      }
    } catch (err) {
      setQuizError(
        err instanceof Error ? err.message : 'Ralat semasa menjana soalan latihan.'
      );
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleAskTutor = async (question: string, mode: 'socratic' | 'full-solution') => {
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: question,
      mode,
    };
    setTutorMessages((prev) => [...prev, userMsg]);
    setIsTutorLoading(true);
    setTutorError(null);

    try {
      const res = await fetch('/api/textbook/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle: 'Matematik Tingkatan 1 (KSSM)',
          chapterTitle: `Bab ${activeChapter.babNumber}: ${activeChapter.title}`,
          question,
          mode,
          history: tutorMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghubungi Guru Matematik Digital.');
      }
      setTutorMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.answer || 'Sila cuba ajukan soalan dengan maklumat tambahan.',
          mode,
        },
      ]);
    } catch (err) {
      setTutorError(
        err instanceof Error ? err.message : 'Ralat semasa menghubungi Guru Matematik Digital.'
      );
    } finally {
      setIsTutorLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-900">
      <KssmTopBar
        activeScreen={screen}
        onNavigate={(next) => {
          setScreen(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenGuruAi={() => openGuruAi('chat')}
      />

      <main className="flex-1">
        {screen === 'utama' && (
          <HomeView
            onStartLearning={() => setScreen('kandungan')}
            onOpenContents={() => setScreen('kandungan')}
            onOpenExploration={() => {
              setStandaloneSimKind('integer-add');
              setScreen('penerokaan');
            }}
            onOpenPractice={() => handleOpenChapter(activeChapter, 'latihan')}
            onOpenProgress={() => setScreen('kemajuan')}
            onOpenVoiceTutor={() => openGuruAi('voice')}
            completedBabCount={progress.completedChapterIds.length}
          />
        )}

        {screen === 'kandungan' && (
          <ContentsGridView
            chapters={KSSM_CHAPTERS}
            completedChapterIds={progress.completedChapterIds}
            onSelectChapter={(ch) => handleOpenChapter(ch, 'kefahaman')}
          />
        )}

        {screen === 'bab' && (
          <ChapterLessonView
            key={activeChapter.id}
            chapter={activeChapter}
            initialTab={chapterInitialTab}
            navigationTick={navTick}
            isCompleted={progress.completedChapterIds.includes(activeChapter.id)}
            onToggleComplete={handleToggleChapterComplete}
            onBackToContents={() => setScreen('kandungan')}
            quizzes={quizzes}
            answeredMap={progress.answeredMap}
            onAnswerQuestion={handleAnswerQuestion}
            onGenerateMoreQuiz={handleGenerateQuiz}
            isGeneratingQuiz={isGeneratingQuiz}
            quizError={quizError}
            flashcards={flashcards}
            cardStatus={progress.cardStatus}
            onSetCardStatus={handleSetCardStatus}
            tutorMessages={tutorMessages}
            isTutorLoading={isTutorLoading}
            tutorError={tutorError}
            onAskTutor={handleAskTutor}
          />
        )}

        {screen === 'penerokaan' && (
          <div className="bg-math-grid min-h-[calc(100vh-4rem)] py-6">
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
              <div className="bg-white comic-panel rounded-3xl p-5 sm:p-6">
                <PenerokaanLab
                  simKind={standaloneSimKind}
                  chapterTitle="Makmal Penerokaan Matematik Tingkatan 1"
                  onSelectSimKind={setStandaloneSimKind}
                  showSimSwitcher
                />
              </div>
            </section>
          </div>
        )}

        {screen === 'kemajuan' && (
          <ProgressView
            chapters={KSSM_CHAPTERS}
            completedChapterIds={progress.completedChapterIds}
            quizzes={quizzes}
            answeredMap={progress.answeredMap}
            onSelectChapter={(ch) => handleOpenChapter(ch, 'kefahaman')}
          />
        )}

        {screen === 'bantuan' && (
          <HelpPdfView
            onOpenChat={() => openGuruAi('chat')}
            onOpenVoice={() => openGuruAi('voice')}
            onOpenContents={() => setScreen('kandungan')}
          />
        )}
      </main>

      {/* Floating Quick Launchers for Sembang AI & Perbualan Suara (with Minimize option) */}
      {!guruAiOpen &&
        (launcherMinimized ? (
          <button
            type="button"
            onClick={() => setLauncherMinimized(false)}
            title="Paparkan pintasan Cikgu AI"
            aria-label="Paparkan pintasan Cikgu AI"
            className="fixed bottom-5 right-0 z-40 inline-flex items-center gap-1.5 pl-2 pr-2 py-1.5 rounded-l-full bg-gradient-to-b from-violet-700 to-purple-800 hover:from-violet-600 hover:to-purple-700 text-white border-2 border-r-0 border-slate-950 shadow-[0_3px_0_#0f172a] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            <img
              src={CIKGU_ICON}
              alt="Cikgu AI"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover object-top border-2 border-white bg-sky-100 shrink-0"
            />
          </button>
        ) : (
          <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
            <button
              type="button"
              onClick={() => openGuruAi('voice')}
              className="comic-button inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full bg-gradient-to-b from-violet-600 to-purple-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <img
                src={CIKGU_ICON}
                alt="Ikon Guru Matematik"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover object-top border-2 border-white bg-sky-100 shrink-0"
              />
              <span>Suara AI</span>
            </button>

            <button
              type="button"
              onClick={() => openGuruAi('chat')}
              className="comic-button inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Sembang</span>
            </button>

            <button
              type="button"
              onClick={() => setLauncherMinimized(true)}
              title="Kecilkan ikon supaya tidak menghalang pelajaran"
              aria-label="Kecilkan ikon Guru AI"
              className="comic-button inline-flex items-center justify-center w-9 h-9 rounded-full bg-white hover:bg-slate-100 text-slate-800 cursor-pointer shrink-0"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        ))}

      {/* Multi-Turn Chatbot + Gemini 3.8 Live Voice Slide-Over Panel */}
      <GuruAiPanel
        isOpen={guruAiOpen}
        isMinimized={guruAiMinimized}
        initialMode={guruAiMode}
        activeChapter={activeChapter}
        onToggleMinimize={setGuruAiMinimized}
        onNavigateAction={handleTeacherNavigate}
        onClose={() => {
          setGuruAiOpen(false);
          setGuruAiMinimized(false);
        }}
      />

      {/* Interactive Teacher Math Whiteboard Popup */}
      <MathWhiteboardModal
        drawing={whiteboardDrawing}
        isMinimized={whiteboardMinimized}
        hasChatDrawerOpen={guruAiOpen && !guruAiMinimized}
        onToggleMinimize={setWhiteboardMinimized}
        onClose={() => {
          setWhiteboardDrawing(null);
          setWhiteboardMinimized(false);
        }}
      />
    </div>
  );
}
