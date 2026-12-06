import React from 'react';
import { Award, CheckCircle2, ChevronRight, Target, Trophy } from 'lucide-react';
import type { KssmChapter, KssmQuizItem } from '../data/kssmCurriculum';

interface ProgressViewProps {
  chapters: KssmChapter[];
  completedChapterIds: string[];
  quizzes: KssmQuizItem[];
  answeredMap: Record<string, { selectedIndex: number; correct: boolean }>;
  onSelectChapter: (chapter: KssmChapter) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  chapters,
  completedChapterIds,
  quizzes,
  answeredMap,
  onSelectChapter,
}) => {
  const answeredCount = Object.keys(answeredMap).length;
  const correctCount = Object.values(answeredMap).filter((a) => a.correct).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const achievements = [
    {
      title: 'Peneroka Integer',
      desc: 'Lengkapkan Bab 1: Nombor Nisbah',
      unlocked: completedChapterIds.includes('bab-1'),
    },
    {
      title: 'Juara Algebra',
      desc: 'Lengkapkan Bab 5 atau Bab 6',
      unlocked:
        completedChapterIds.includes('bab-5') || completedChapterIds.includes('bab-6'),
    },
    {
      title: 'Penjawab Cemerlang',
      desc: 'Jawab sekurang-kurangnya 5 soalan latihan dengan tepat',
      unlocked: correctCount >= 5,
    },
    {
      title: 'Wira Pythagoras',
      desc: 'Lengkapkan Bab 13: Teorem Pythagoras',
      unlocked: completedChapterIds.includes('bab-13'),
    },
  ];

  return (
    <div className="bg-math-grid min-h-[calc(100vh-4rem)] py-8">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white comic-panel rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-blue-700">Rekod Pembelajaran Matematik Tingkatan 1</p>
            <h1 className="font-display text-3xl font-bold text-slate-950 mt-0.5">
              Kemajuan &amp; Pencapaian
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="px-4 py-3 bg-sky-100 border-2 border-slate-900 rounded-2xl text-center">
              <p className="font-mono tabular-nums text-2xl font-bold text-blue-900">
                {completedChapterIds.length}/{chapters.length}
              </p>
              <p className="text-[11px] font-bold text-slate-700">Bab Selesai</p>
            </div>
            <div className="px-4 py-3 bg-yellow-100 border-2 border-slate-900 rounded-2xl text-center">
              <p className="font-mono tabular-nums text-2xl font-bold text-amber-900">
                {correctCount}/{quizzes.length}
              </p>
              <p className="text-[11px] font-bold text-slate-700">Soalan Betul</p>
            </div>
            <div className="px-4 py-3 bg-emerald-100 border-2 border-slate-900 rounded-2xl text-center">
              <p className="font-mono tabular-nums text-2xl font-bold text-emerald-900">
                {accuracy}%
              </p>
              <p className="text-[11px] font-bold text-slate-700">Ketepatan</p>
            </div>
          </div>
        </div>

        {/* Lencana Pencapaian */}
        <div className="bg-white comic-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600" />
            <h2 className="font-display text-xl font-bold text-slate-950">Lencana Pencapaian</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {achievements.map((ach) => (
              <div
                key={ach.title}
                className={`p-4 rounded-2xl border-2 space-y-1.5 ${
                  ach.unlocked
                    ? 'bg-amber-50 border-slate-900'
                    : 'bg-slate-50 border-slate-200 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`w-6 h-6 ${ach.unlocked ? 'text-amber-600' : 'text-slate-400'}`}
                  />
                  <span className="text-[11px] font-bold text-slate-700">
                    {ach.unlocked ? 'Dibuka ✓' : 'Terkunci'}
                  </span>
                </div>
                <p className="font-display text-base font-bold text-slate-950">{ach.title}</p>
                <p className="text-xs text-slate-600">{ach.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Status 13 Bab */}
        <div className="bg-white comic-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-xl font-bold text-slate-950">
              Senarai Status 13 Bab
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chapters.map((ch) => {
              const done = completedChapterIds.includes(ch.id);
              const chQs = quizzes.filter((q) => q.chapterId === ch.id);
              const chCorrect = chQs.filter((q) => answeredMap[q.id]?.correct).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch)}
                  className="p-4 rounded-2xl border-2 border-slate-200 hover:border-blue-600 hover:bg-sky-50/50 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-yellow-200 border-2 border-slate-900 font-mono text-sm font-bold flex items-center justify-center shrink-0">
                      {ch.babNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-slate-950 truncate">
                        {ch.title}
                      </p>
                      <p className="text-xs text-slate-600 font-mono tabular-nums">
                        Latihan: {chCorrect}/{chQs.length} betul · {done ? 'Selesai' : 'Sedang belajar'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {done && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
