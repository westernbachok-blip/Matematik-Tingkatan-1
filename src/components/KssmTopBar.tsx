import React from 'react';
import { BarChart3, BookOpen, Compass, HelpCircle, Home, MessageCircle } from 'lucide-react';

export type MainScreen = 'utama' | 'kandungan' | 'bab' | 'penerokaan' | 'kemajuan' | 'bantuan';

interface KssmTopBarProps {
  activeScreen: MainScreen;
  onNavigate: (screen: MainScreen) => void;
  onOpenGuruAi: () => void;
}

const NAV_LINKS: Array<{
  id: MainScreen;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'utama', label: 'Utama', icon: Home },
  { id: 'kandungan', label: 'Kandungan', icon: BookOpen },
  { id: 'penerokaan', label: 'Penerokaan', icon: Compass },
  { id: 'kemajuan', label: 'Kemajuan', icon: BarChart3 },
  { id: 'bantuan', label: 'Bantuan', icon: HelpCircle },
];

export const KssmTopBar: React.FC<KssmTopBarProps> = ({
  activeScreen,
  onNavigate,
  onOpenGuruAi,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600 text-white border-b-2 border-slate-900 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (single-line) */}
        <button
          type="button"
          onClick={() => onNavigate('utama')}
          className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 rounded cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-sky-400/25 border border-sky-200/50 inline-flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-yellow-300" />
          </span>
          <span>Matematik Tingkatan 1</span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-2 sm:gap-5 overflow-x-auto"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeScreen === item.id ||
              (item.id === 'kandungan' && activeScreen === 'bab');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${
                  isActive
                    ? 'bg-gradient-to-b from-yellow-200 to-yellow-400 text-slate-950 border-2 border-slate-950 shadow-[0_2px_0_#0f172a]'
                    : 'text-blue-50 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button (Guru AI Chat & Voice) */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenGuruAi}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-300 hover:bg-yellow-200 border-2 border-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Guru AI</span>
          </button>
        </div>
      </div>
    </header>
  );
};
