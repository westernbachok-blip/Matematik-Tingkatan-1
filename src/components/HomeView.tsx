import React, { useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Laptop,
  Mic,
  Play,
  Target,
  TrendingUp,
} from 'lucide-react';

interface HomeViewProps {
  onStartLearning: () => void;
  onOpenContents: () => void;
  onOpenExploration: () => void;
  onOpenPractice: () => void;
  onOpenProgress: () => void;
  onOpenVoiceTutor: () => void;
  completedBabCount: number;
}

const CIKGU_IMAGE = '/src/assets/images/cikgu_matematik_hero_1796008795384.jpg';
const MASCOTS_IMAGE = '/src/assets/images/hero_math_mascots_1796008797183.jpg';

export const HomeView: React.FC<HomeViewProps> = ({
  onStartLearning,
  onOpenContents,
  onOpenExploration,
  onOpenPractice,
  onOpenProgress,
  onOpenVoiceTutor,
  completedBabCount,
}) => {
  const [cikguErr, setCikguErr] = useState(false);
  const [mascotsErr, setMascotsErr] = useState(false);

  return (
    <div className="bg-math-grid min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      {/* Main Hero Canvas */}
      <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Cikgu Matematik Digital */}
          <div className="lg:col-span-3 flex flex-col items-center">
            <div className="relative bg-white comic-panel-sm rounded-2xl px-4 py-2.5 mb-3 text-center max-w-[220px]">
              <p className="font-display text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                Jom teroka dunia Matematik!
              </p>
              <span
                aria-hidden="true"
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-r-2 border-b-2 border-slate-900 rotate-45"
              />
            </div>

            <div className="relative w-56 sm:w-64 aspect-[3/4] rounded-2xl overflow-hidden comic-panel bg-sky-100">
              {!cikguErr ? (
                <img
                  src={CIKGU_IMAGE}
                  alt="Guru Matematik Digital memegang tablet"
                  referrerPolicy="no-referrer"
                  onError={() => setCikguErr(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-4 text-center text-sm font-semibold text-blue-900">
                  Guru Matematik Digital
                </div>
              )}
              <button
                type="button"
                onClick={onOpenVoiceTutor}
                className="absolute bottom-3 left-3 right-3 bg-white/95 hover:bg-yellow-200 border-2 border-slate-900 rounded-lg px-2.5 py-1.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5 text-violet-700 shrink-0" />
                <span className="text-xs font-bold text-slate-900">
                  Berbual dengan Guru Digital
                </span>
              </button>
            </div>
          </div>

          {/* Center: Iconic Title & Primary MULA Button */}
          <div className="lg:col-span-5 flex flex-col items-center text-center space-y-5 py-2">
            {/* Floating math formula stickers */}
            <div className="flex items-center gap-4 text-xs font-mono font-bold text-slate-900">
              <span className="px-3 py-1 bg-sky-100 border-2 border-slate-900 rounded-lg -rotate-3">
                2x + y
              </span>
              <span className="px-3 py-1 bg-pink-100 border-2 border-slate-900 rounded-lg rotate-2">
                √36 = 6
              </span>
              <span className="px-3 py-1 bg-yellow-100 border-2 border-slate-900 rounded-lg -rotate-2">
                3² = 9
              </span>
            </div>

            {/* Bold Comic Purple Display Title Box */}
            <div className="bg-gradient-to-b from-violet-600 to-purple-700 comic-panel rounded-3xl px-7 sm:px-10 py-6 w-full max-w-lg">
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
                <span className="block text-white drop-shadow-[0_2px_0_#0f172a]">
                  Matematik
                </span>
                <span className="block text-yellow-300 drop-shadow-[0_2px_0_#0f172a]">
                  Tingkatan 1
                </span>
              </h1>
            </div>

            {/* KSSM Curriculum Subtitle Ribbon */}
            <div className="bg-white border-2 border-blue-700 rounded-full px-5 py-2 shadow-sm">
              <p className="text-xs sm:text-sm font-bold text-blue-900">
                Kurikulum Standard Sekolah Menengah (KSSM)
              </p>
            </div>

            {/* Big Vibrant MULA CTA */}
            <button
              type="button"
              onClick={onStartLearning}
              className="comic-button inline-flex items-center justify-center gap-3 px-12 py-4 rounded-full bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 text-white font-display text-2xl font-bold tracking-wide cursor-pointer"
            >
              <Play className="w-7 h-7 fill-white shrink-0" />
              <span>MULA</span>
            </button>

            <p className="text-xs text-slate-600 font-medium">
              13 Bab Lengkap · Simulasi Interaktif · Kemajuan {completedBabCount}/13 Bab
            </p>
          </div>

          {/* Right: Playful Math Mascots & Coordinate Visual */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden comic-panel bg-sky-100">
              {!mascotsErr ? (
                <img
                  src={MASCOTS_IMAGE}
                  alt="Watak geometri matematik kubus, piramid, sfera dan graf parabola"
                  referrerPolicy="no-referrer"
                  onError={() => setMascotsErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-sm font-semibold text-blue-900">
                  Ilustrasi Geometri &amp; Algebra
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom 4 Quick-Access Navigation Dock (Faithful to Image 1) */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={onOpenContents}
            className="comic-button bg-gradient-to-b from-sky-100 to-sky-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-900 flex items-center justify-center text-blue-700 shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-slate-950 leading-tight">
                  Senarai Kandungan
                </p>
                <p className="text-xs text-slate-700 mt-0.5">13 Bab KSSM</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-800 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenExploration}
            className="comic-button bg-gradient-to-b from-violet-100 to-purple-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-900 flex items-center justify-center text-violet-700 shrink-0">
                <Laptop className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-slate-950 leading-tight">
                  Aktiviti Interaktif
                </p>
                <p className="text-xs text-slate-700 mt-0.5">Simulasi &amp; Penerokaan</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-800 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenPractice}
            className="comic-button bg-gradient-to-b from-yellow-100 to-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-900 flex items-center justify-center text-rose-600 shrink-0">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-slate-950 leading-tight">
                  Latihan &amp; Penilaian
                </p>
                <p className="text-xs text-slate-700 mt-0.5">Asas hingga KBAT</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-800 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenProgress}
            className="comic-button bg-gradient-to-b from-emerald-100 to-teal-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-900 flex items-center justify-center text-emerald-700 shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-base font-bold text-slate-950 leading-tight">
                  Rekod Kemajuan
                </p>
                <p className="text-xs text-slate-700 mt-0.5">Skor &amp; Pencapaian</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-800 shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
};
