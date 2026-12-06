import React, { useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import type { KssmChapter } from '../data/kssmCurriculum';

interface ContentsGridViewProps {
  chapters: KssmChapter[];
  completedChapterIds: string[];
  onSelectChapter: (chapter: KssmChapter) => void;
}

const STUDENT_BOY_IMAGE = '/src/assets/images/pelajar_lelaki_guide_1796008796557.jpg';

const CHECKLIST_ITEMS = [
  'Memahami konsep',
  'Meneroka aktiviti interaktif',
  'Melihat contoh penyelesaian',
  'Mengaplikasi dalam kehidupan',
  'Menyelesaikan latihan berperingkat',
];

/** Exact comic poster color palettes matching the reference Senarai Kandungan layout */
const BAB_CARD_STYLES: Record<number, { bg: string; glow: string }> = {
  1: { bg: 'from-[#6cd8ff] via-[#b8eeff] to-[#69d2ff]', glow: 'rgba(14,165,233,0.18)' },
  2: { bg: 'from-[#8ef27b] via-[#d7ffd0] to-[#7ee86c]', glow: 'rgba(34,197,94,0.18)' },
  3: { bg: 'from-[#cf92ff] via-[#f1dcff] to-[#c582ff]', glow: 'rgba(168,85,247,0.18)' },
  4: { bg: 'from-[#ffac4d] via-[#ffe2b3] to-[#ffa43b]', glow: 'rgba(249,115,22,0.18)' },
  5: { bg: 'from-[#ff94c8] via-[#ffdaec] to-[#ff85bf]', glow: 'rgba(236,72,153,0.18)' },
  6: { bg: 'from-[#72d6ff] via-[#cdefff] to-[#63ccff]', glow: 'rgba(14,165,233,0.18)' },
  7: { bg: 'from-[#ff96c8] via-[#ffdceb] to-[#ff86be]', glow: 'rgba(236,72,153,0.18)' },
  8: { bg: 'from-[#8df27e] via-[#dbffd6] to-[#7de86d]', glow: 'rgba(34,197,94,0.18)' },
  9: { bg: 'from-[#d3a0ff] via-[#f4e5ff] to-[#c98eff]', glow: 'rgba(168,85,247,0.18)' },
  10: { bg: 'from-[#fff05c] via-[#fffac2] to-[#ffea47]', glow: 'rgba(234,179,8,0.2)' },
  11: { bg: 'from-[#d8b4ff] via-[#f6ecff] to-[#cfa4ff]', glow: 'rgba(168,85,247,0.18)' },
  12: { bg: 'from-[#77e7f5] via-[#d7faff] to-[#65dfef]', glow: 'rgba(6,182,212,0.18)' },
  13: { bg: 'from-[#d6b1ff] via-[#f5ebff] to-[#cca0ff]', glow: 'rgba(168,85,247,0.18)' },
};

/** Fluffy white comic cloud badge overlapping top-left of every Bab card */
const BabCloudBadge: React.FC<{ babNumber: number }> = ({ babNumber }) => {
  const isTwoDigits = babNumber >= 10;
  return (
    <div className="absolute -top-4 -left-2 z-20 pointer-events-none select-none">
      <svg
        viewBox={isTwoDigits ? '0 0 116 44' : '0 0 98 44'}
        className={isTwoDigits ? 'w-[104px] h-[40px] drop-shadow-[0_2px_0_#0f172a]' : 'w-[88px] h-[40px] drop-shadow-[0_2px_0_#0f172a]'}
        aria-hidden="true"
      >
        {isTwoDigits ? (
          <path
            d="M16 36 C7 36 4 29 7 22 C4 14 11 7 21 9 C26 3 39 2 46 8 C54 2 69 2 76 8 C86 5 98 7 104 14 C113 17 114 29 105 34 C99 39 87 38 78 36 C67 39 51 39 40 36 C30 39 22 39 16 36 Z"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M15 36 C6 36 3 29 7 22 C4 14 11 7 21 9 C27 3 41 2 49 8 C57 3 70 4 76 11 C88 12 94 23 87 32 C82 38 69 38 60 36 C48 39 32 39 15 36 Z"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        )}
        <text
          x={isTwoDigits ? '36' : '34'}
          y="28"
          textAnchor="middle"
          fontStyle="italic"
          className="fill-slate-950 font-display text-[15px] font-extrabold"
        >
          Bab
        </text>
        <text
          x={isTwoDigits ? '80' : '67'}
          y="30"
          textAnchor="middle"
          fontStyle="italic"
          fill="#facc15"
          stroke="#0f172a"
          strokeWidth="3.8"
          style={{ paintOrder: 'stroke fill' }}
          className="font-display text-[22px] font-black"
        >
          {babNumber}
        </text>
      </svg>
    </div>
  );
};

/** Spiked comic starburst banner for SENARAI KANDUNGAN */
const ComicTitleStarburst: React.FC = () => (
  <div className="relative flex flex-col items-center justify-center select-none">
    <svg
      viewBox="0 0 420 154"
      className="w-full max-w-[390px] sm:max-w-[430px] h-auto drop-shadow-[0_4px_0_rgba(15,23,42,0.18)]"
      role="img"
      aria-label="Senarai Kandungan Matematik Tingkatan 1 KSSM"
    >
      <defs>
        <linearGradient id="kandunganGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff36b" />
          <stop offset="55%" stopColor="#ffd426" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="burstFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
      </defs>

      {/* Outer comic speed lines */}
      <g stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round">
        <line x1="22" y1="44" x2="36" y2="52" />
        <line x1="14" y1="68" x2="30" y2="70" />
        <line x1="398" y1="32" x2="380" y2="48" />
        <line x1="406" y1="54" x2="386" y2="62" />
      </g>
      <polygon points="48,18 64,28 56,36 42,24" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
      <polygon points="364,14 374,20 362,36 354,30" fill="#fde047" stroke="#0f172a" strokeWidth="2" />

      {/* Main spiky comic burst */}
      <polygon
        points="210,10 245,26 296,8 308,34 366,24 352,58 402,68 360,92 388,120 336,118 328,140 278,124 238,144 205,126 164,144 134,122 80,136 92,106 34,108 68,80 28,60 80,50 66,22 122,34 144,10 182,28"
        fill="url(#burstFill)"
        stroke="#0f172a"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* SENARAI top comic letters */}
      <text
        x="212"
        y="62"
        textAnchor="middle"
        fontStyle="italic"
        transform="rotate(-4 212 62)"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="9"
        style={{ paintOrder: 'stroke fill', letterSpacing: '0.03em' }}
        className="font-display text-[40px] font-black"
      >
        SENARAI
      </text>

      {/* KANDUNGAN giant yellow comic letters with offset shadow */}
      <text
        x="214"
        y="108"
        textAnchor="middle"
        fontStyle="italic"
        transform="rotate(-4 214 108)"
        fill="#0f172a"
        stroke="#0f172a"
        strokeWidth="10"
        style={{ paintOrder: 'stroke fill', letterSpacing: '0.015em' }}
        className="font-display text-[44px] font-black"
      >
        KANDUNGAN
      </text>
      <text
        x="210"
        y="104"
        textAnchor="middle"
        fontStyle="italic"
        transform="rotate(-4 210 104)"
        fill="url(#kandunganGold)"
        stroke="#0f172a"
        strokeWidth="9"
        style={{ paintOrder: 'stroke fill', letterSpacing: '0.015em' }}
        className="font-display text-[44px] font-black"
      >
        KANDUNGAN
      </text>

      {/* Tilted white subtitle ribbon */}
      <g transform="rotate(-3.5 212 132)">
        <rect
          x="74"
          y="116"
          width="276"
          height="28"
          rx="10"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="2.8"
        />
        <text
          x="212"
          y="135"
          textAnchor="middle"
          className="fill-slate-950 font-sans text-[13px] font-extrabold tracking-wide"
        >
          MATEMATIK TINGKATAN 1 (KSSM)
        </text>
      </g>
    </svg>
  </div>
);

/** Decorative KSSM book stack + !! sparks beside the checklist */
const KssmBooksDecor: React.FC = () => (
  <svg viewBox="0 0 110 120" className="w-20 sm:w-24 h-auto shrink-0 select-none" aria-hidden="true">
    {/* Orange comic !! sparks */}
    <g transform="rotate(14 26 24)">
      <polygon points="16,4 27,4 24,28 17,28" fill="#fb923c" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="20" cy="36" r="4" fill="#fb923c" stroke="#0f172a" strokeWidth="2.2" />
      <polygon points="34,8 44,8 40,30 34,30" fill="#fb923c" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="36" cy="38" r="3.8" fill="#fb923c" stroke="#0f172a" strokeWidth="2.2" />
    </g>

    {/* Bottom orange textbook */}
    <g transform="translate(8, 66)">
      <polygon points="2,18 68,2 96,14 34,36" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="2,18 34,36 34,48 2,30" fill="#d97706" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="34,36 96,14 96,26 34,48" fill="#fef3c7" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="38" y1="42" x2="92" y2="21" stroke="#0f172a" strokeWidth="1.4" />
    </g>

    {/* Top blue KSSM textbook */}
    <g transform="translate(12, 40)">
      <polygon points="4,16 66,2 94,14 34,32" fill="#2563eb" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="4,16 34,32 34,44 4,28" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="34,32 94,14 94,26 34,44" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="38" y1="38" x2="90" y2="21" stroke="#0f172a" strokeWidth="1.4" />
      <text
        x="49"
        y="20"
        textAnchor="middle"
        transform="rotate(-12 49 20)"
        className="fill-white font-display text-[13px] font-extrabold tracking-wider"
      >
        KSSM
      </text>
    </g>
  </svg>
);

/** Bottom-left decorative stack of books + blue calculator */
const BottomLeftBooksCalculator: React.FC = () => (
  <svg viewBox="0 0 156 120" className="w-32 xl:w-40 h-auto select-none pointer-events-none" aria-hidden="true">
    {/* Bottom purple book */}
    <polygon points="4,76 76,60 112,78 40,98" fill="#8b5cf6" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
    <polygon points="4,76 40,98 40,114 4,92" fill="#6d28d9" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
    <polygon points="40,98 112,78 112,94 40,114" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />

    {/* Top golden yellow book */}
    <polygon points="6,46 80,30 114,48 40,66" fill="#facc15" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
    <polygon points="6,46 40,66 40,82 6,62" fill="#eab308" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
    <polygon points="40,66 114,48 114,64 40,82" fill="#fefce8" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />

    {/* Cute tilted blue calculator */}
    <g transform="translate(64, 44) rotate(-14)">
      <rect x="6" y="14" width="60" height="72" rx="10" fill="#60a5fa" stroke="#0f172a" strokeWidth="2.8" />
      <rect x="13" y="21" width="46" height="17" rx="4" fill="#dbeafe" stroke="#0f172a" strokeWidth="2.2" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={13 + col * 12}
            y={44 + row * 12}
            width="9"
            height="9"
            rx="2"
            fill={col === 3 ? '#1e40af' : '#eff6ff'}
            stroke="#0f172a"
            strokeWidth="1.6"
          />
        ))
      )}
    </g>
  </svg>
);

/** Bottom-right decorative yellow set-square ruler + blue compass */
const BottomRightGeometryTools: React.FC = () => (
  <svg viewBox="0 0 156 144" className="w-32 xl:w-40 h-auto select-none pointer-events-none" aria-hidden="true">
    {/* Yellow triangle set square */}
    <g transform="translate(4, 24)">
      <polygon points="4,112 96,12 106,112" fill="#fde047" stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
      <polygon points="34,94 84,42 89,94" fill="#d6eeff" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line
          key={i}
          x1={16 + i * 11}
          y1={100 - i * 12}
          x2={23 + i * 11}
          y2={106 - i * 12}
          stroke="#0f172a"
          strokeWidth="2"
        />
      ))}
    </g>

    {/* Blue drafting compass */}
    <g transform="translate(76, 4)">
      <rect x="29" y="2" width="12" height="20" rx="4" fill="#3b82f6" stroke="#0f172a" strokeWidth="2.6" />
      <polygon points="30,36 6,128 16,130 38,44" fill="#60a5fa" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
      <polygon points="40,36 64,126 54,129 33,44" fill="#3b82f6" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="35" cy="34" r="11" fill="#fb923c" stroke="#0f172a" strokeWidth="2.6" />
      <circle cx="35" cy="34" r="4" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
    </g>
  </svg>
);

/** Exact comic math diagrams for all 13 chapters matching the uploaded mockup */
const ChapterMiniDiagram: React.FC<{ bab: number }> = ({ bab }) => {
  switch (bab) {
    case 1:
      // Number line -3 to 3 with red dot at -3, blue dot at 0, and comic sparks
      return (
        <svg viewBox="0 0 190 64" className="w-full h-16" aria-hidden="true">
          {/* Yellow comic spark rays */}
          <polygon points="154,12 162,4 166,14" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="168,18 178,14 174,23" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="12" y1="30" x2="178" y2="30" stroke="#0f172a" strokeWidth="2.6" />
          <polygon points="6,30 16,24 16,36" fill="#0f172a" />
          <polygon points="184,30 174,24 174,36" fill="#0f172a" />
          {[-3, -2, -1, 0, 1, 2, 3].map((n, i) => {
            const x = 30 + i * 21.5;
            return (
              <g key={n}>
                <line x1={x} y1="24" x2={x} y2="36" stroke="#0f172a" strokeWidth="2.2" />
                {n === -3 && <circle cx={x} cy="30" r="5.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />}
                {n === 0 && <circle cx={x} cy="30" r="5.5" fill="#2563eb" stroke="#0f172a" strokeWidth="1.8" />}
                <text x={x} y="52" textAnchor="middle" className="fill-slate-950 text-[12px] font-sans font-extrabold">
                  {n}
                </text>
              </g>
            );
          })}
        </svg>
      );
    case 2:
      // Factor tree 12 -> 2, 2, 3 with comic spark bursts
      return (
        <svg viewBox="0 0 190 70" className="w-full h-16" aria-hidden="true">
          <polygon points="22,12 34,18 28,24" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="18,28 31,28 28,35" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="95" y1="22" x2="46" y2="48" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="95" y1="22" x2="95" y2="48" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="95" y1="22" x2="144" y2="48" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="74" y="4" width="42" height="24" rx="4" fill="#fde047" stroke="#0f172a" strokeWidth="2.3" />
          <text x="95" y="21" textAnchor="middle" className="fill-slate-950 text-[15px] font-sans font-black">
            12
          </text>
          {[
            { x: 46, v: '2' },
            { x: 95, v: '2' },
            { x: 144, v: '3' },
          ].map((node, idx) => (
            <g key={idx}>
              <circle cx={node.x} cy="52" r="14" fill="#fde047" stroke="#0f172a" strokeWidth="2.3" />
              <text x={node.x} y="57" textAnchor="middle" className="fill-slate-950 text-[14px] font-sans font-black">
                {node.v}
              </text>
            </g>
          ))}
        </svg>
      );
    case 3:
      // 5^2 = 25 wooden sign + 3x3 yellow cube + cube root 27 = 3
      return (
        <svg viewBox="0 0 196 74" className="w-full h-[68px]" aria-hidden="true">
          {/* Wooden sign post */}
          <rect x="44" y="42" width="8" height="26" fill="#d97706" stroke="#0f172a" strokeWidth="2" />
          <g transform="rotate(-6 48 26)">
            <rect x="8" y="10" width="82" height="32" rx="4" fill="#fefce8" stroke="#0f172a" strokeWidth="2.3" />
            <text x="49" y="31" textAnchor="middle" className="fill-slate-950 text-[15px] font-sans font-black">
              5² = 25
            </text>
          </g>
          {/* 3x3 Golden Rubik Cube */}
          <g transform="translate(114, 4)">
            <polygon points="0,12 18,2 48,6 30,16" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="0,12 30,16 30,44 0,40" fill="#facc15" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="30,16 48,6 48,34 30,44" fill="#eab308" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
            {/* Grid lines */}
            <line x1="10" y1="13" x2="10" y2="41" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="20" y1="15" x2="20" y2="43" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="0" y1="21" x2="30" y2="25" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="0" y1="30" x2="30" y2="34" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="39" y1="11" x2="39" y2="39" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="30" y1="25" x2="48" y2="15" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="30" y1="34" x2="48" y2="24" stroke="#0f172a" strokeWidth="1.2" />
          </g>
          {/* Cube root pill */}
          <g transform="rotate(3 136 58)">
            <rect x="88" y="45" width="98" height="24" rx="10" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <text x="137" y="62" textAnchor="middle" className="fill-slate-950 text-[14px] font-sans font-black">
              ∛27 = 3
            </text>
          </g>
        </svg>
      );
    case 4:
      // 2 : 3 -> (6/9)
      return (
        <svg viewBox="0 0 190 68" className="w-full h-16" aria-hidden="true">
          <rect x="8" y="16" width="74" height="36" rx="7" fill="#fefce8" stroke="#0f172a" strokeWidth="2.4" />
          <text x="45" y="40" textAnchor="middle" className="fill-slate-950 text-[18px] font-sans font-black">
            2 : 3
          </text>
          {/* Bold comic red arrow */}
          <polygon
            points="90,29 109,29 109,21 124,34 109,47 109,39 90,39"
            fill="#ef4444"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="132" y="8" width="48" height="52" rx="18" fill="#fefce8" stroke="#0f172a" strokeWidth="2.4" />
          <text x="156" y="29" textAnchor="middle" className="fill-slate-950 text-[16px] font-sans font-black">
            6
          </text>
          <line x1="143" y1="35" x2="169" y2="35" stroke="#0f172a" strokeWidth="2.6" />
          <text x="156" y="53" textAnchor="middle" className="fill-slate-950 text-[16px] font-sans font-black">
            9
          </text>
        </svg>
      );
    case 5:
      // Torn comic paper 2x + y + tilted blue pencil
      return (
        <svg viewBox="0 0 196 68" className="w-full h-16" aria-hidden="true">
          <polygon
            points="16,18 134,10 128,54 8,60"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <text
            x="70"
            y="42"
            textAnchor="middle"
            fontStyle="italic"
            className="fill-slate-950 text-[20px] font-sans font-black"
          >
            2x + y
          </text>
          {/* Cute comic pencil */}
          <g transform="translate(158, 8) rotate(24)">
            <rect x="4" y="8" width="14" height="38" fill="#60a5fa" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="4" y="2" width="14" height="7" rx="2" fill="#f472b6" stroke="#0f172a" strokeWidth="2.2" />
            <polygon points="4,46 18,46 11,60" fill="#fde68a" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="8,54 14,54 11,60" fill="#0f172a" />
          </g>
        </svg>
      );
    case 6:
      // Torn cream comic note x + 2 = 5 with yellow spark bursts
      return (
        <svg viewBox="0 0 196 66" className="w-full h-16" aria-hidden="true">
          <polygon points="12,12 24,18 19,24" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="8,30 22,29 19,36" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon
            points="36,16 174,10 166,54 28,58"
            fill="#fefce8"
            stroke="#0f172a"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <text
            x="101"
            y="41"
            textAnchor="middle"
            fontStyle="italic"
            className="fill-slate-950 text-[21px] font-sans font-black"
          >
            x + 2 = 5
          </text>
        </svg>
      );
    case 7:
      // Torn cream comic note x >= 3 with yellow spark bursts
      return (
        <svg viewBox="0 0 196 66" className="w-full h-16" aria-hidden="true">
          <polygon points="18,12 32,18 27,25" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="14,32 28,31 25,38" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon
            points="44,16 164,10 156,54 36,58"
            fill="#fefce8"
            stroke="#0f172a"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <text
            x="100"
            y="42"
            textAnchor="middle"
            fontStyle="italic"
            className="fill-slate-950 text-[22px] font-sans font-black"
          >
            x ≥ 3
          </text>
        </svg>
      );
    case 8:
      // Horizontal double-headed arrow + angled ray + purple shaded angle theta
      return (
        <svg viewBox="0 0 196 66" className="w-full h-16" aria-hidden="true">
          <polygon points="36,14 48,19 42,26" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="154,18 166,12 166,22" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
          {/* Purple angle wedge */}
          <path d="M84 50 L118 50 A34 34 0 0 0 110 30 Z" fill="#c084fc" stroke="#0f172a" strokeWidth="2" />
          {/* Base line with arrows */}
          <line x1="18" y1="50" x2="178" y2="50" stroke="#0f172a" strokeWidth="2.8" />
          <polygon points="10,50 22,44 22,56" fill="#0f172a" />
          <polygon points="186,50 174,44 174,56" fill="#0f172a" />
          {/* Angled ray */}
          <line x1="84" y1="50" x2="146" y2="12" stroke="#0f172a" strokeWidth="2.8" />
          <polygon points="152,8 139,10 146,20" fill="#0f172a" />
          <text x="128" y="42" fontStyle="italic" className="fill-slate-950 text-[18px] font-sans font-black">
            θ
          </text>
        </svg>
      );
    case 9:
      // Triangle, pentagon, parallelogram
      return (
        <svg viewBox="0 0 196 66" className="w-full h-16" aria-hidden="true">
          <polygon points="14,56 42,12 68,56" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="98,10 124,28 114,56 82,56 72,28" fill="#fb7185" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="128,56 140,18 184,18 172,56" fill="#bef264" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 10:
      // Blue gridded rectangle with l and w arrows
      return (
        <svg viewBox="0 0 196 68" className="w-full h-16" aria-hidden="true">
          <polygon points="8,14 20,18 16,25" fill="#fef08a" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="6,30 18,28 16,35" fill="#fef08a" stroke="#0f172a" strokeWidth="1.4" />
          <rect x="30" y="8" width="118" height="36" fill="#93c5fd" stroke="#0f172a" strokeWidth="2.4" />
          {[50, 70, 90, 110, 130].map((x) => (
            <line key={x} x1={x} y1="8" x2={x} y2="44" stroke="#1d4ed8" strokeWidth="1.1" opacity="0.55" />
          ))}
          <line x1="30" y1="20" x2="148" y2="20" stroke="#1d4ed8" strokeWidth="1.1" opacity="0.55" />
          <line x1="30" y1="32" x2="148" y2="32" stroke="#1d4ed8" strokeWidth="1.1" opacity="0.55" />
          {/* Width arrow w */}
          <line x1="160" y1="10" x2="160" y2="42" stroke="#0f172a" strokeWidth="2" />
          <polygon points="160,6 156,14 164,14" fill="#0f172a" />
          <polygon points="160,46 156,38 164,38" fill="#0f172a" />
          <text x="174" y="31" fontStyle="italic" className="fill-slate-950 text-[15px] font-sans font-black">
            w
          </text>
          {/* Length arrow l */}
          <line x1="34" y1="56" x2="76" y2="56" stroke="#0f172a" strokeWidth="2" />
          <line x1="102" y1="56" x2="144" y2="56" stroke="#0f172a" strokeWidth="2" />
          <polygon points="30,56 38,52 38,60" fill="#0f172a" />
          <polygon points="148,56 140,52 140,60" fill="#0f172a" />
          <text x="89" y="61" textAnchor="middle" fontStyle="italic" className="fill-slate-950 text-[15px] font-sans font-black">
            l
          </text>
        </svg>
      );
    case 11:
      // Venn diagram A & B
      return (
        <svg viewBox="0 0 220 74" className="w-full h-[68px]" aria-hidden="true">
          <polygon points="24,14 36,20 30,26" fill="#fde047" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="86" cy="38" r="29" fill="#7dd3fc" fillOpacity="0.72" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="134" cy="38" r="29" fill="#fbcfe8" fillOpacity="0.78" stroke="#0f172a" strokeWidth="2.4" />
          {/* Re-stroke left circle border over overlap */}
          <circle cx="86" cy="38" r="29" fill="none" stroke="#0f172a" strokeWidth="2.4" />
          <text x="72" y="34" textAnchor="middle" fontStyle="italic" className="fill-slate-950 text-[17px] font-sans font-black">
            A
          </text>
          <text x="148" y="34" textAnchor="middle" fontStyle="italic" className="fill-slate-950 text-[17px] font-sans font-black">
            B
          </text>
        </svg>
      );
    case 12:
      // Colorful rising bar chart with arrowed axes
      return (
        <svg viewBox="0 0 220 74" className="w-full h-[68px]" aria-hidden="true">
          <line x1="28" y1="62" x2="196" y2="62" stroke="#0f172a" strokeWidth="2.4" />
          <line x1="28" y1="10" x2="28" y2="62" stroke="#0f172a" strokeWidth="2.4" />
          <polygon points="28,4 23,14 33,14" fill="#0f172a" />
          <polygon points="202,62 192,57 192,67" fill="#0f172a" />
          <rect x="44" y="40" width="24" height="22" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="80" y="30" width="24" height="32" fill="#facc15" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="116" y="21" width="24" height="41" fill="#fb923c" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="152" y="12" width="24" height="50" fill="#f472b6" stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    default:
      // Bab 13: Right triangle + tilted yellow formula note c^2 = a^2 + b^2
      return (
        <svg viewBox="0 0 248 74" className="w-full h-[68px]" aria-hidden="true">
          <polygon points="30,58 30,10 104,58" fill="#8be9fd" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="30" y="47" width="11" height="11" fill="none" stroke="#0f172a" strokeWidth="2" />
          <text x="15" y="40" fontStyle="italic" className="fill-slate-950 text-[16px] font-sans font-black">
            a
          </text>
          <text x="66" y="72" textAnchor="middle" fontStyle="italic" className="fill-slate-950 text-[16px] font-sans font-black">
            b
          </text>
          <text x="76" y="29" fontStyle="italic" className="fill-slate-950 text-[16px] font-sans font-black">
            c
          </text>
          <g transform="rotate(-6 184 36)">
            <rect x="122" y="16" width="118" height="40" rx="5" fill="#fef08a" stroke="#0f172a" strokeWidth="2.4" />
            <text
              x="181"
              y="42"
              textAnchor="middle"
              fontStyle="italic"
              className="fill-slate-950 text-[17px] font-sans font-black"
            >
              c² = a² + b²
            </text>
          </g>
        </svg>
      );
  }
};

export const ContentsGridView: React.FC<ContentsGridViewProps> = ({
  chapters,
  completedChapterIds,
  onSelectChapter,
}) => {
  const [boyErr, setBoyErr] = useState(false);

  const row1 = chapters.slice(0, 5);
  const row2 = chapters.slice(5, 10);
  const row3 = chapters.slice(10, 13);

  const renderBabCard = (chapter: KssmChapter, isWideRow = false) => {
    const done = completedChapterIds.includes(chapter.id);
    const palette = BAB_CARD_STYLES[chapter.babNumber] ?? BAB_CARD_STYLES[1];

    return (
      <button
        key={chapter.id}
        type="button"
        onClick={() => onSelectChapter(chapter)}
        className={`comic-bab-card group relative rounded-[22px] bg-gradient-to-br ${palette.bg} text-left flex flex-col justify-between cursor-pointer overflow-visible ${
          isWideRow ? 'px-4 pt-6 pb-3.5 min-h-[164px]' : 'px-3 pt-6 pb-3 min-h-[168px]'
        }`}
      >
        {/* Subtle comic halftone dot texture inside card */}
        <span
          aria-hidden="true"
          className="comic-card-halftone pointer-events-none absolute inset-0 rounded-[20px] opacity-80"
        />

        {/* Fluffy comic cloud Bab badge overlapping top-left */}
        <BabCloudBadge babNumber={chapter.babNumber} />

        {/* Completed status check */}
        {done && (
          <span
            aria-label="Bab selesai"
            className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-900 bg-white/95 border-2 border-slate-950 rounded-full px-2 py-0.5 shadow-[0_2px_0_#0f172a]"
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Selesai</span>
          </span>
        )}

        {/* Chapter Title */}
        <h3 className="relative z-10 font-display italic text-[17px] sm:text-[18px] font-extrabold text-slate-950 leading-[1.12] text-center px-1 mt-1 drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
          {chapter.title}
        </h3>

        {/* Exact Math Visual Diagram */}
        <div className="relative z-10 mt-auto pt-1.5 w-full flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.03]">
          <ChapterMiniDiagram bab={chapter.babNumber} />
        </div>
      </button>
    );
  };

  return (
    <div className="bg-comic-contents min-h-[calc(100vh-4rem)] py-4 sm:py-6 overflow-x-clip">
      <section className="relative max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* TOP HEADER ROW: Speech Bubble | SENARAI KANDUNGAN Starburst | Checklist Notepad + KSSM Books */}
        <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Left: Speech Bubble (pairs with schoolboy mascot below/left on desktop) */}
          <div className="lg:col-span-3 flex items-center gap-3 lg:justify-end">
            {/* Compact boy avatar shown only on mobile/tablet (< lg) */}
            <div className="lg:hidden w-20 h-24 rounded-2xl overflow-hidden comic-panel-sm bg-sky-100 shrink-0">
              {!boyErr ? (
                <img
                  src={STUDENT_BOY_IMAGE}
                  alt="Murid lelaki menunjukkan senarai bab"
                  referrerPolicy="no-referrer"
                  onError={() => setBoyErr(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-blue-950 p-1 text-center">
                  Murid Tingkatan 1
                </div>
              )}
            </div>

            <div className="relative bg-white border-[2.5px] border-slate-950 shadow-[0_4px_0_#0f172a] rounded-[36px] px-5 py-3.5 text-center max-w-[260px]">
              <p className="font-sans text-[13px] sm:text-sm font-extrabold text-slate-950 leading-snug">
                Jom teroka
                <br />
                13 bab Matematik Tingkatan 1!
              </p>
              <p className="font-sans text-[12px] sm:text-[13px] font-bold text-slate-800 leading-snug mt-1">
                Pilih bab untuk mula belajar.
              </p>
              {/* Speech bubble comic tail pointing down-left toward the boy */}
              <svg
                viewBox="0 0 28 24"
                className="hidden lg:block absolute -bottom-[17px] left-5 w-7 h-6"
                aria-hidden="true"
              >
                <path
                  d="M4 0 L18 0 L0 22 Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <line x1="5" y1="0" x2="17" y2="0" stroke="#ffffff" strokeWidth="4" />
              </svg>
            </div>
          </div>

          {/* Center: SENARAI KANDUNGAN Starburst */}
          <div className="lg:col-span-5 flex justify-center">
            <ComicTitleStarburst />
          </div>

          {/* Right: Tilted Notebook Checklist + !! Sparks + Stacked KSSM Books */}
          <div className="lg:col-span-4 flex items-center justify-center lg:justify-end gap-1.5">
            <div className="relative bg-[#fffdf2] border-[2.5px] border-slate-950 shadow-[3px_4px_0_#0f172a] rounded-xl px-4 py-3 -rotate-1 comic-notebook-lines max-w-[290px] w-full">
              <p className="font-display italic text-[13px] sm:text-sm font-extrabold text-slate-950 mb-1.5 text-center">
                Dalam setiap bab, kamu akan:
              </p>
              <ul className="space-y-1">
                {CHECKLIST_ITEMS.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[12px] font-bold text-slate-900">
                    <span className="w-[18px] h-[18px] rounded-[4px] bg-[#84cc16] border-[1.8px] border-slate-950 text-white inline-flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3.5] text-slate-950" />
                    </span>
                    <span className="leading-tight">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="hidden sm:block -ml-1">
              <KssmBooksDecor />
            </div>
          </div>
        </div>

        {/* MAIN COMIC SPREAD: Tall Left Student Mascot + 3-Row 13-Bab Poster Grid */}
        <div className="relative mt-5 lg:mt-3">
          {/* Desktop Left Tall Schoolboy Mascot pointing toward Bab 1 */}
          {!boyErr && (
            <div className="hidden lg:block pointer-events-none select-none absolute -left-4 -top-12 w-[235px] xl:w-[270px] z-10">
              <div className="relative">
                <img
                  src={STUDENT_BOY_IMAGE}
                  alt="Murid lelaki menunjukkan senarai 13 bab"
                  referrerPolicy="no-referrer"
                  onError={() => setBoyErr(true)}
                  className="w-full h-auto object-contain rounded-3xl"
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 84% 88% at 46% 48%, black 66%, transparent 99%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 84% 88% at 46% 48%, black 66%, transparent 99%)',
                  }}
                />
              </div>
            </div>
          )}

          {/* ROW 1: Bab 1 - Bab 5 (indented on lg+ to make room for the pointing schoolboy) */}
          <div className="relative z-20 lg:pl-[205px] xl:pl-[232px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6">
              {row1.map((ch) => renderBabCard(ch))}
            </div>
          </div>

          {/* ROW 2: Bab 6 - Bab 10 (shifted slightly left beneath the schoolboy's arm like the reference image) */}
          <div className="relative z-20 mt-6 lg:pl-[100px] xl:pl-[116px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6">
              {row2.map((ch) => renderBabCard(ch))}
            </div>
          </div>

          {/* ROW 3: Bab 11 - Bab 13 flanked by Books+Calculator (left) & Ruler+Compass (right) */}
          <div className="relative z-20 mt-6 flex items-end justify-center gap-3 xl:gap-5 pb-2">
            <div className="hidden lg:flex items-end shrink-0 -ml-2">
              <BottomLeftBooksCalculator />
            </div>

            <div className="flex-1 max-w-[960px] grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-6">
              {row3.map((ch) => renderBabCard(ch, true))}
            </div>

            <div className="hidden lg:flex items-end shrink-0 -mr-2">
              <BottomRightGeometryTools />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
