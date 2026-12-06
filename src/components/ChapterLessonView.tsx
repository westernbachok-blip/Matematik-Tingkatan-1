import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Eye,
  Globe,
  HelpCircle,
  Loader2,
  MessageSquare,
  Network,
  RefreshCw,
  RotateCw,
  Send,
  ClipboardCheck,
  XCircle,
} from 'lucide-react';
import type { KssmChapter, KssmFlashcard, KssmQuizItem } from '../data/kssmCurriculum';
import type { QuizDifficulty, TutorMessage } from '../types';
import { MathFormula, MathText } from './MathText';
import { PenerokaanLab } from './PenerokaanLab';

export type LessonTab =
  | 'kefahaman'
  | 'penerokaan'
  | 'contoh'
  | 'aplikasi'
  | 'rumusan'
  | 'latihan';

interface ChapterLessonViewProps {
  chapter: KssmChapter;
  initialTab?: LessonTab;
  navigationTick?: number;
  isCompleted: boolean;
  onToggleComplete: (chapterId: string) => void;
  onBackToContents: () => void;
  quizzes: KssmQuizItem[];
  answeredMap: Record<string, { selectedIndex: number; correct: boolean }>;
  onAnswerQuestion: (questionId: string, selectedIndex: number, correct: boolean) => void;
  onGenerateMoreQuiz: (chapter: KssmChapter, difficulty: QuizDifficulty) => void;
  isGeneratingQuiz: boolean;
  quizError: string | null;
  flashcards: KssmFlashcard[];
  cardStatus: Record<string, 'mastered' | 'review'>;
  onSetCardStatus: (cardId: string, status: 'mastered' | 'review') => void;
  tutorMessages: TutorMessage[];
  isTutorLoading: boolean;
  tutorError: string | null;
  onAskTutor: (question: string, mode: 'socratic' | 'full-solution') => void;
}

const CIKGU_IMAGE = '/src/assets/images/cikgu_matematik_hero_1796008795384.jpg';
const BOY_IMAGE = '/src/assets/images/pelajar_lelaki_guide_1796008796557.jpg';
const GIRL_IMAGE = '/src/assets/images/pelajar_perempuan_guide_1796008798052.jpg';
const COMIC_SCENES_IMAGE = '/src/assets/images/comic_integer_scenes_1796008799203.jpg';

const LESSON_TABS: Array<{
  id: LessonTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'kefahaman', label: 'Kefahaman', icon: BookOpen },
  { id: 'penerokaan', label: 'Penerokaan', icon: Compass },
  { id: 'contoh', label: 'Contoh', icon: Calculator },
  { id: 'aplikasi', label: 'Aplikasi', icon: Globe },
  { id: 'rumusan', label: 'Rumusan Visual', icon: Network },
  { id: 'latihan', label: 'Latihan', icon: ClipboardCheck },
];

const BOX_TONE_CLASSES: Record<string, string> = {
  pink: 'bg-pink-100 border-pink-400 text-rose-950',
  purple: 'bg-violet-100 border-violet-400 text-violet-950',
  blue: 'bg-sky-100 border-blue-400 text-blue-950',
  emerald: 'bg-emerald-100 border-emerald-400 text-emerald-950',
  amber: 'bg-amber-100 border-amber-400 text-amber-950',
};

export const ChapterLessonView: React.FC<ChapterLessonViewProps> = ({
  chapter,
  initialTab = 'kefahaman',
  navigationTick = 0,
  isCompleted,
  onToggleComplete,
  onBackToContents,
  quizzes,
  answeredMap,
  onAnswerQuestion,
  onGenerateMoreQuiz,
  isGeneratingQuiz,
  quizError,
  flashcards,
  cardStatus,
  onSetCardStatus,
  tutorMessages,
  isTutorLoading,
  tutorError,
  onAskTutor,
}) => {
  const [activeTab, setActiveTab] = useState<LessonTab>(initialTab);
  const [subtopicIdx, setSubtopicIdx] = useState(0);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, navigationTick]);
  const [selectedNumberLineVal, setSelectedNumberLineVal] = useState<number>(-2);
  const [revealedSteps, setRevealedSteps] = useState(1);
  const [revealedApps, setRevealedApps] = useState<Record<number, boolean>>({});
  const [flippedCardIds, setFlippedCardIds] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficulty>('standard');
  const [tutorInput, setTutorInput] = useState('');
  const [tutorMode, setTutorMode] = useState<'socratic' | 'full-solution'>('full-solution');

  const subtopic = chapter.subtopics[subtopicIdx] ?? chapter.subtopics[0];
  const chapterQuizzes = useMemo(
    () => quizzes.filter((q) => q.chapterId === chapter.id),
    [quizzes, chapter.id]
  );
  const chapterCards = useMemo(
    () => flashcards.filter((c) => c.chapterId === chapter.id),
    [flashcards, chapter.id]
  );

  const isBab1Integer = chapter.id === 'bab-1' && subtopic.code === '1.1';

  const handleTutorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorInput.trim() || isTutorLoading) return;
    onAskTutor(tutorInput.trim(), tutorMode);
    setTutorInput('');
  };

  return (
    <div className="bg-math-grid min-h-[calc(100vh-4rem)] pb-12">
      {/* Chapter Ribbon Banner matching Image 3 */}
      <div className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 border-b-2 border-slate-900">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToContents}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-900/70 hover:bg-blue-900 border border-white/40 rounded-full transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Senarai Kandungan</span>
            </button>

            <div className="bg-gradient-to-r from-indigo-700 to-violet-700 border-2 border-white/80 rounded-xl px-4 py-1.5 text-white font-display text-sm sm:text-base font-bold">
              Bab {chapter.babNumber} · {chapter.title}
            </div>

            <div className="bg-white border-2 border-slate-900 rounded-full px-5 py-1.5 shadow-sm">
              <h1 className="font-display text-lg sm:text-2xl font-bold text-blue-950 leading-none">
                {subtopic.code} {subtopic.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {chapter.subtopics.length > 1 && (
              <div className="flex items-center gap-1 bg-white/90 p-1 rounded-lg border-2 border-slate-900">
                {chapter.subtopics.map((st, idx) => (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => {
                      setSubtopicIdx(idx);
                      setRevealedSteps(1);
                    }}
                    className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${
                      subtopicIdx === idx
                        ? 'bg-blue-700 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {st.code}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border-2 border-slate-900 transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'bg-emerald-300 text-emerald-950'
                  : 'bg-white text-slate-900 hover:bg-yellow-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'Bab Selesai' : 'Tanda Selesai'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6 Lesson Sub-Tabs matching Image 3 word-for-word */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        <div
          role="tablist"
          aria-label="Bahagian pembelajaran bab"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          {LESSON_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full border-2 font-display text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white border-slate-900 shadow-[0_3px_0_#0f172a]'
                    : 'bg-white text-blue-950 border-blue-200 hover:border-blue-500 hover:bg-sky-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Stage */}
        <div className="mt-6">
          {/* ============================================================== */}
          {/* TAB 1: KEFAHAMAN (Faithful Comic Strip + Definition + Garis Nombor from Image 3) */}
          {/* ============================================================== */}
          {activeTab === 'kefahaman' && (
            <div className="space-y-6">
              {/* Top Comic Story Strip Panel */}
              <div className="bg-white comic-panel rounded-3xl p-4 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Left: Cikgu Matematik Digital asking guiding question */}
                  <div className="lg:col-span-3 flex flex-col justify-between bg-sky-50 border-2 border-slate-900 rounded-2xl p-4 gap-3">
                    <div className="bg-white border-2 border-slate-900 rounded-2xl p-3 text-center">
                      <p className="text-sm font-bold text-slate-900 leading-snug">
                        <MathText text={subtopic.teacherPrompt} />
                      </p>
                    </div>
                    <div className="w-36 mx-auto aspect-[3/4] rounded-xl overflow-hidden border-2 border-slate-900 bg-sky-100">
                      <img
                        src={CIKGU_IMAGE}
                        alt="Cikgu Matematik menyoal murid"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>

                  {/* Right: 3-Panel Comic Strip */}
                  <div className="lg:col-span-9 flex flex-col justify-between space-y-3">
                    <div className="inline-block self-start bg-yellow-300 border-2 border-slate-900 rounded-xl px-4 py-1.5">
                      <p className="text-xs sm:text-sm font-bold text-slate-950">
                        {isBab1Integer
                          ? 'Integer digunakan dalam pelbagai situasi kehidupan seharian, contohnya:'
                          : `${subtopic.title} digunakan dalam pelbagai situasi kehidupan seharian:`}
                      </p>
                    </div>

                    {isBab1Integer ? (
                      /* Exact 3-panel illustrated comic strip for Bab 1.1 Integer matching Image 3 */
                      <div className="relative rounded-2xl overflow-hidden border-2 border-slate-900 bg-slate-900">
                        <img
                          src={COMIC_SCENES_IMAGE}
                          alt="Komik situasi integer: lif bangunan, suhu padang pasir +45 darjah, dan kawasan berais -10 darjah"
                          referrerPolicy="no-referrer"
                          className="w-full h-56 sm:h-64 object-cover"
                        />
                        {/* Overlaid comic captions on the 3 panels */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 bg-white border-t-2 border-slate-900 divide-y sm:divide-y-0 sm:divide-x-2 divide-slate-900">
                          {subtopic.realLifeScenarios.map((sc, idx) => (
                            <div key={idx} className="p-3.5 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-xs font-bold text-blue-900">
                                  {sc.title}
                                </span>
                                <span className="px-2 py-0.5 text-xs font-mono font-bold rounded bg-yellow-200 border border-slate-900 text-slate-950 shrink-0">
                                  {sc.mathTag}
                                </span>
                              </div>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                <MathText text={sc.caption} />
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      /* Structured 3-panel scenario comic strip for Bab 2–13 */
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                        {subtopic.realLifeScenarios.map((sc, idx) => (
                          <div
                            key={idx}
                            className="bg-sky-50/70 border-2 border-slate-900 rounded-2xl p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-blue-900">{sc.badge}</span>
                              <span className="px-2 py-0.5 text-xs font-mono font-bold bg-yellow-200 border border-slate-900 rounded">
                                {sc.mathTag}
                              </span>
                            </div>
                            <div className="space-y-1">
                              <h3 className="font-display text-base font-bold text-slate-950">
                                {sc.title}
                              </h3>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                <MathText text={sc.caption} />
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Concept Definition + Interactive Garis Nombor matching Image 3 */}
              <div className="bg-white comic-panel rounded-3xl p-4 sm:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  {/* Left: Student Boy Summary */}
                  <div className="lg:col-span-3 flex flex-col items-center gap-3">
                    <div className="bg-sky-50 border-2 border-slate-900 rounded-2xl p-3 text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed text-center">
                      <MathText text={subtopic.studentSummary} />
                    </div>
                    <div className="w-28 aspect-[3/4] rounded-xl overflow-hidden border-2 border-slate-900 bg-sky-100">
                      <img
                        src={BOY_IMAGE}
                        alt="Pelajar membuat rumusan konsep"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>

                  {/* Center: Definition Card + 3 Pastel Classification Boxes */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-indigo-50 border-2 border-indigo-300 rounded-2xl p-4 space-y-2">
                      <div className="inline-block px-4 py-1 bg-violet-700 text-white font-display text-sm font-bold rounded-full">
                        {subtopic.definitionTitle}
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed font-medium">
                        <MathText text={subtopic.definitionText} />
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {subtopic.definitionBoxes.map((box, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border-2 text-center space-y-1 ${
                            BOX_TONE_CLASSES[box.tone] ?? BOX_TONE_CLASSES.blue
                          }`}
                        >
                          <p className="text-xs font-bold">{box.label}</p>
                          <p className="text-[11px] font-mono font-semibold">{box.example}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Interactive Garis Nombor (for Bab 1) or Core Formula Box + Girl Mascot */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <div className="bg-slate-50 border-2 border-slate-900 rounded-2xl p-4 space-y-3">
                      <div className="inline-block px-4 py-1 bg-indigo-700 text-white font-display text-sm font-bold rounded-full">
                        {isBab1Integer ? 'Garis nombor integer (Klik nombor!)' : 'Rumus Utama'}
                      </div>

                      {isBab1Integer ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-1 pt-2 overflow-x-auto">
                            {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((val) => {
                              const selected = selectedNumberLineVal === val;
                              const colorClass =
                                val < 0
                                  ? 'bg-rose-500 text-white'
                                  : val === 0
                                  ? 'bg-violet-600 text-white'
                                  : 'bg-blue-600 text-white';
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => setSelectedNumberLineVal(val)}
                                  className={`flex flex-col items-center gap-1 px-1.5 py-1.5 rounded-lg transition-transform cursor-pointer ${
                                    selected ? 'scale-110 bg-yellow-200 ring-2 ring-slate-900' : 'hover:bg-slate-200/70'
                                  }`}
                                >
                                  <span className={`w-6 h-6 rounded-full border-2 border-slate-900 ${colorClass}`} />
                                  <span className="font-mono text-xs font-bold text-slate-900">
                                    {val}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-center text-[11px] font-bold">
                            <div className="p-2 rounded-lg bg-pink-100 text-rose-900">
                              Nombor negatif (kurang daripada 0)
                            </div>
                            <div className="p-2 rounded-lg bg-sky-100 text-blue-900">
                              Nombor positif (lebih daripada 0)
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 text-center font-medium">
                            Dipilih: <strong className="font-mono">{selectedNumberLineVal}</strong> —{' '}
                            {selectedNumberLineVal < 0
                              ? `Integer negatif (${Math.abs(selectedNumberLineVal)} unit di sebelah kiri 0).`
                              : selectedNumberLineVal === 0
                              ? 'Sifar ialah titik tengah (bukan positif dan bukan negatif).'
                              : `Integer positif (${selectedNumberLineVal} unit di sebelah kanan 0).`}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {subtopic.concepts.map((c, idx) => (
                            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
                              <p className="text-xs font-bold text-slate-900">{c.title}</p>
                              <p className="text-xs text-slate-600">
                                <MathText text={c.explanation} />
                              </p>
                              <MathFormula latex={c.formula} displayMode />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Girl Guide Speech Strip */}
                    <div className="flex items-center gap-3 bg-sky-50 border-2 border-slate-900 rounded-2xl p-3">
                      <img
                        src={GIRL_IMAGE}
                        alt="Pelajar perempuan memberi galakan"
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover border-2 border-slate-900 bg-white shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 leading-snug">
                          {isBab1Integer
                            ? 'Kita boleh mewakili integer pada garis nombor seperti di atas. Jom cuba simulasi di tab Penerokaan!'
                            : 'Sudah faham konsep asas? Klik tab Penerokaan untuk mencuba simulasi interaktif!'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('penerokaan')}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-violet-700 hover:bg-violet-800 rounded-lg shrink-0 whitespace-nowrap"
                      >
                        Cuba Simulasi
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: PENEROKAAN (Interactive Simulation Lab — Image 4!)      */}
          {/* ============================================================== */}
          {activeTab === 'penerokaan' && (
            <div className="bg-white/95 comic-panel rounded-3xl p-4 sm:p-6">
              <PenerokaanLab simKind={chapter.simKind} chapterTitle={chapter.title} />
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: CONTOH (Progressive Worked Example + AI Guru Digital)   */}
          {/* ============================================================== */}
          {activeTab === 'contoh' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Worked Example */}
              <div className="lg:col-span-7 bg-white comic-panel rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-blue-700">Contoh Penyelesaian Berperingkat</p>
                    <h2 className="font-display text-2xl font-bold text-slate-950">
                      {subtopic.workedExample.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSteps((prev) =>
                        prev < subtopic.workedExample.steps.length
                          ? subtopic.workedExample.steps.length
                          : 1
                      )
                    }
                    className="px-3 py-1.5 text-xs font-bold text-blue-800 bg-sky-100 hover:bg-sky-200 border border-slate-900 rounded-lg"
                  >
                    {revealedSteps < subtopic.workedExample.steps.length
                      ? 'Tunjuk Semua Langkah'
                      : 'Tutup Langkah'}
                  </button>
                </div>

                <div className="p-4 bg-yellow-100 border-2 border-slate-900 rounded-2xl text-sm font-semibold text-slate-950">
                  <MathText text={subtopic.workedExample.problem} />
                </div>

                <div className="space-y-3">
                  {subtopic.workedExample.steps.slice(0, revealedSteps).map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-sky-50/70 border-2 border-slate-900 rounded-2xl space-y-2"
                    >
                      <p className="text-xs font-bold text-blue-900">{step.label}</p>
                      <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 overflow-x-auto">
                        <MathFormula latex={step.math} displayMode />
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <MathText text={step.explanation} />
                      </p>
                    </div>
                  ))}
                </div>

                {revealedSteps < subtopic.workedExample.steps.length ? (
                  <button
                    type="button"
                    onClick={() => setRevealedSteps((s) => s + 1)}
                    className="comic-button inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-full cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>
                      Dedahkan Langkah {revealedSteps + 1} daripada {subtopic.workedExample.steps.length}
                    </span>
                  </button>
                ) : (
                  <div className="p-4 bg-emerald-100 border-2 border-slate-900 rounded-2xl flex items-center justify-between gap-4">
                    <span className="font-display text-sm font-bold text-emerald-950">
                      Jawapan Akhir
                    </span>
                    <div className="text-emerald-950 font-bold">
                      <MathFormula latex={subtopic.workedExample.finalAnswer} />
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Tanya Guru Matematik Digital */}
              <div className="lg:col-span-5 bg-white comic-panel rounded-3xl overflow-hidden flex flex-col h-[580px]">
                <div className="px-4 py-3 bg-gradient-to-r from-violet-700 to-indigo-700 text-white flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-display text-sm font-bold">Tanya Guru Matematik Digital</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white/15 p-0.5 rounded-lg text-[11px]">
                    <button
                      type="button"
                      onClick={() => setTutorMode('socratic')}
                      className={`px-2 py-0.5 rounded font-bold ${
                        tutorMode === 'socratic' ? 'bg-yellow-300 text-slate-950' : 'text-white'
                      }`}
                    >
                      Petunjuk
                    </button>
                    <button
                      type="button"
                      onClick={() => setTutorMode('full-solution')}
                      className={`px-2 py-0.5 rounded font-bold ${
                        tutorMode === 'full-solution' ? 'bg-yellow-300 text-slate-950' : 'text-white'
                      }`}
                    >
                      Langkah Penuh
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                  {tutorMessages.length === 0 ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Ada soalan tentang <strong>{chapter.title}</strong>? Taip soalan anda atau cuba contoh di bawah:
                      </p>
                      {[
                        `Terangkan ${subtopic.title} dengan contoh yang sangat mudah.`,
                        `Beri satu lagi contoh soalan langkah demi langkah untuk Bab ${chapter.babNumber}.`,
                      ].map((q, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onAskTutor(q, tutorMode)}
                          className="w-full text-left p-3 text-xs font-semibold bg-white hover:bg-sky-50 border-2 border-slate-200 rounded-xl transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  ) : (
                    tutorMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-2xl text-xs sm:text-sm ${
                          m.role === 'user'
                            ? 'bg-blue-700 text-white ml-8'
                            : 'bg-white border-2 border-slate-200 text-slate-800 mr-4'
                        }`}
                      >
                        <MathText text={m.content} />
                      </div>
                    ))
                  )}
                  {isTutorLoading && (
                    <div className="flex items-center gap-2 text-xs text-blue-800 font-semibold">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Cikgu sedang menulis langkah penyelesaian...</span>
                    </div>
                  )}
                  {tutorError && (
                    <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-xs text-red-800">
                      {tutorError}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleTutorSubmit}
                  className="p-3 bg-white border-t-2 border-slate-200 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={tutorInput}
                    onChange={(e) => setTutorInput(e.target.value)}
                    placeholder="Tanya cikgu atau tampal soalan..."
                    className="flex-1 px-3 py-2 text-sm bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="submit"
                    disabled={isTutorLoading || !tutorInput.trim()}
                    aria-label="Hantar soalan"
                    className="p-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 4: APLIKASI DALAM KEHIDUPAN SEHARIAN                       */}
          {/* ============================================================== */}
          {activeTab === 'aplikasi' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subtopic.applications.map((app, idx) => {
                const shown = !!revealedApps[idx];
                return (
                  <article key={idx} className="bg-white comic-panel rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 bg-emerald-100 border-2 border-slate-900 rounded-full text-xs font-bold text-emerald-950">
                        Aplikasi {idx + 1}: {app.context}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      <MathText text={app.scenario} />
                    </p>
                    <p className="text-sm font-bold text-blue-950">
                      <MathText text={app.question} />
                    </p>
                    {!shown ? (
                      <button
                        type="button"
                        onClick={() => setRevealedApps((p) => ({ ...p, [idx]: true }))}
                        className="comic-button px-4 py-2 text-xs font-bold bg-yellow-300 text-slate-950 rounded-full cursor-pointer"
                      >
                        Semak Jawapan &amp; Penyelesaian
                      </button>
                    ) : (
                      <div className="p-4 bg-emerald-50 border-2 border-emerald-500 rounded-2xl space-y-1.5 text-sm">
                        <p className="font-bold text-emerald-950">
                          Jawapan: <MathText text={app.answer} />
                        </p>
                        <p className="text-xs text-emerald-900">
                          <MathText text={app.explanation} />
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 5: RUMUSAN VISUAL & KAD IMBASAN                            */}
          {/* ============================================================== */}
          {activeTab === 'rumusan' && (
            <div className="space-y-6">
              <div className="bg-white comic-panel rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Peta Konsep &amp; Rumusan Pantas — Bab {chapter.babNumber}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {subtopic.visualTakeaways.map((tip, i) => (
                    <div
                      key={i}
                      className="p-4 bg-sky-50 border-2 border-slate-900 rounded-2xl space-y-2"
                    >
                      <span className="inline-flex w-7 h-7 rounded-full bg-yellow-300 border-2 border-slate-900 font-mono text-xs font-bold items-center justify-center">
                        {i + 1}
                      </span>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        <MathText text={tip} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {chapterCards.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    Kad Imbasan Rumus (Klik kad untuk pusingkan)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {chapterCards.map((card) => {
                      const flipped = !!flippedCardIds[card.id];
                      const mastered = cardStatus[card.id] === 'mastered';
                      return (
                        <div
                          key={card.id}
                          className="bg-white comic-panel-sm rounded-2xl p-5 flex flex-col justify-between gap-4"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setFlippedCardIds((p) => ({ ...p, [card.id]: !p[card.id] }))
                            }
                            className="text-left space-y-3 cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                              <span>{card.topic}</span>
                              <span className="inline-flex items-center gap-1 text-blue-700">
                                <RotateCw className="w-3.5 h-3.5" />
                                {flipped ? 'Jawapan' : 'Soalan'}
                              </span>
                            </div>
                            {!flipped ? (
                              <div className="space-y-2 py-2">
                                <p className="font-display text-base font-bold text-slate-950">
                                  <MathText text={card.front} />
                                </p>
                                {card.frontFormula && <MathFormula latex={card.frontFormula} displayMode />}
                              </div>
                            ) : (
                              <div className="space-y-2 py-2 bg-violet-50 p-3 rounded-xl border border-violet-200">
                                <p className="text-sm text-slate-800">
                                  <MathText text={card.back} />
                                </p>
                                {card.backFormula && <MathFormula latex={card.backFormula} displayMode />}
                              </div>
                            )}
                          </button>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() =>
                                onSetCardStatus(card.id, mastered ? 'review' : 'mastered')
                              }
                              className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                                mastered
                                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-emerald-50'
                              }`}
                            >
                              {mastered ? 'Dikuasai ✓' : 'Tanda Dikuasai'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 6: LATIHAN BERPERINGKAT                                    */}
          {/* ============================================================== */}
          {activeTab === 'latihan' && (
            <div className="space-y-5">
              <div className="bg-white comic-panel-sm rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    Latihan Berperingkat — Bab {chapter.babNumber}
                  </h2>
                  <p className="text-xs text-slate-600">
                    Pilih aras kesukaran untuk menjana soalan tambahan KSSM.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-300 rounded-lg">
                    {(
                      [
                        { id: 'foundational', label: 'Asas' },
                        { id: 'standard', label: 'Sederhana' },
                        { id: 'challenge', label: 'KBAT' },
                      ] as const
                    ).map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setQuizDifficulty(lvl.id)}
                        className={`px-3 py-1 text-xs font-bold rounded-md ${
                          quizDifficulty === lvl.id
                            ? 'bg-white text-slate-950 shadow-sm'
                            : 'text-slate-600'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={isGeneratingQuiz}
                    onClick={() => onGenerateMoreQuiz(chapter, quizDifficulty)}
                    className="comic-button inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-60 rounded-full cursor-pointer"
                  >
                    {isGeneratingQuiz ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>{isGeneratingQuiz ? 'Menjana Soalan...' : 'Jana Soalan Baharu'}</span>
                  </button>
                </div>
              </div>

              {quizError && (
                <div className="p-4 bg-red-50 border-2 border-red-300 rounded-2xl text-sm text-red-800">
                  {quizError}
                </div>
              )}

              <div className="space-y-4">
                {chapterQuizzes.map((q, idx) => {
                  const ans = answeredMap[q.id];
                  const showHint = !!revealedHints[q.id];
                  const levelLabel =
                    q.difficulty === 'foundational'
                      ? 'Aras Asas'
                      : q.difficulty === 'challenge'
                      ? 'Aras KBAT'
                      : 'Aras Sederhana';

                  return (
                    <article key={q.id} className="bg-white comic-panel rounded-3xl p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                        <span className="font-mono">
                          Soalan {idx + 1} · {q.topic} · {levelLabel}
                        </span>
                        {!ans && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((p) => ({ ...p, [q.id]: !p[q.id] }))
                            }
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline font-bold"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>{showHint ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                          </button>
                        )}
                      </div>

                      <div className="text-base font-bold text-slate-950 leading-relaxed">
                        <MathText text={q.prompt} />
                      </div>

                      {showHint && !ans && (
                        <div className="p-3 bg-sky-50 border border-blue-300 rounded-xl text-xs text-blue-950">
                          <strong>Petunjuk: </strong>
                          <MathText text={q.hint} />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.options.map((opt, oIdx) => {
                          const selected = ans?.selectedIndex === oIdx;
                          const isCorrect = oIdx === q.correctIndex;
                          let cls =
                            'bg-white border-slate-300 hover:border-blue-600 hover:bg-sky-50 text-slate-900';
                          if (ans) {
                            if (isCorrect) cls = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                            else if (selected) cls = 'bg-rose-50 border-rose-500 text-rose-950';
                            else cls = 'bg-slate-50 border-slate-200 text-slate-500';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => onAnswerQuestion(q.id, oIdx, isCorrect)}
                              className={`text-left p-3.5 rounded-xl border-2 transition-colors flex items-center justify-between gap-3 cursor-pointer ${cls}`}
                            >
                              <div className="flex items-baseline gap-2 text-sm font-medium">
                                <span className="font-mono font-bold text-xs text-slate-500">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                <MathText text={opt} />
                              </div>
                              {ans && isCorrect && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Betul</span>
                                </span>
                              )}
                              {ans && selected && !isCorrect && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 shrink-0">
                                  <XCircle className="w-4 h-4" />
                                  <span>Salah</span>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {ans && (
                        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl space-y-1">
                          <p className="text-xs font-bold text-slate-900">Langkah Penyelesaian</p>
                          <div className="text-sm text-slate-800 leading-relaxed">
                            <MathText text={q.solution} />
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
