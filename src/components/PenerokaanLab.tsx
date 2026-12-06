import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pin,
  Play,
  RotateCcw,
  SkipForward,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { SimKind } from '../data/kssmCurriculum';
import { MathFormula } from './MathText';

interface PenerokaanLabProps {
  simKind: SimKind;
  chapterTitle: string;
  onSelectSimKind?: (kind: SimKind) => void;
  showSimSwitcher?: boolean;
}

const STUDENT_BOY_IMAGE = '/src/assets/images/pelajar_lelaki_guide_1796008796557.jpg';

const SIM_OPTIONS: Array<{ kind: SimKind; label: string }> = [
  { kind: 'integer-add', label: 'Bab 1: Penambahan Integer' },
  { kind: 'factor-tree', label: 'Bab 2: Pokok Faktor' },
  { kind: 'powers', label: 'Bab 3: Kuasa & Punca' },
  { kind: 'ratio', label: 'Bab 4: Nisbah & Kadaran' },
  { kind: 'algebra-linear', label: 'Bab 5–6: Persamaan Linear' },
  { kind: 'inequality', label: 'Bab 7: Ketaksamaan Linear' },
  { kind: 'angles', label: 'Bab 8–9: Garis & Sudut' },
  { kind: 'area-perimeter', label: 'Bab 10: Perimeter & Luas' },
  { kind: 'venn', label: 'Bab 11: Gambar Rajah Venn' },
  { kind: 'data-bar', label: 'Bab 12: Carta Palang' },
  { kind: 'pythagoras', label: 'Bab 13: Teorem Pythagoras' },
];

function formatSigned(n: number): string {
  return n < 0 ? `(${n})` : String(n);
}

/* ============================================================================
 * BAB 1: SIMULASI PENAMBAHAN INTEGER (Faithful to Uploaded Design Image 4)
 * ========================================================================== */
const IntegerAdditionSim: React.FC = () => {
  const [firstInt, setFirstInt] = useState(2);
  const [secondInt, setSecondInt] = useState(-3);
  const [stepStage, setStepStage] = useState<0 | 1 | 2>(2); // 0: start at 0, 1: first move, 2: second move + result
  const [isPlaying, setIsPlaying] = useState(false);
  const [boyErr, setBoyErr] = useState(false);

  const sum = firstInt + secondInt;

  // Dynamic number line bounds: show -5..5 by default, expand if sum goes beyond
  const minTick = Math.min(-5, firstInt - 1, sum - 1);
  const maxTick = Math.max(5, firstInt + 1, sum + 1);
  const ticks: number[] = [];
  for (let i = minTick; i <= maxTick; i++) ticks.push(i);

  useEffect(() => {
    if (!isPlaying) return;
    const t1 = window.setTimeout(() => setStepStage(1), 650);
    const t2 = window.setTimeout(() => {
      setStepStage(2);
      setIsPlaying(false);
    }, 1550);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isPlaying]);

  const handlePlayAnimation = () => {
    setStepStage(0);
    setIsPlaying(true);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepStage((s) => (s >= 2 ? 0 : ((s + 1) as 0 | 1 | 2)));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setFirstInt(2);
    setSecondInt(-3);
    setStepStage(2);
  };

  // Chip cancellation pairs
  const totalPos = (firstInt > 0 ? firstInt : 0) + (secondInt > 0 ? secondInt : 0);
  const totalNeg = (firstInt < 0 ? Math.abs(firstInt) : 0) + (secondInt < 0 ? Math.abs(secondInt) : 0);
  const cancelPairs = Math.min(totalPos, totalNeg);

  const svgW = 720;
  const padX = 52;
  const lineY = 128;
  const span = Math.max(1, maxTick - minTick);
  const mapX = (val: number) => padX + ((val - minTick) / span) * (svgW - padX * 2);

  const x0 = mapX(0);
  const xFirst = mapX(firstInt);
  const xSum = mapX(sum);
  const midArcX = (xFirst + xSum) / 2;
  const arcHeight = Math.min(62, Math.max(34, Math.abs(xSum - xFirst) * 0.25));

  const dirSecondText =
    secondInt === 0
      ? 'kekal di tempat sama'
      : secondInt > 0
      ? `bergerak ${secondInt} unit ke kanan`
      : `bergerak ${Math.abs(secondInt)} unit ke kiri`;

  return (
    <div className="space-y-5">
      {/* Banner Title matching Image 4 */}
      <div className="flex justify-center">
        <div className="bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-700 comic-panel rounded-full px-8 py-2.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-yellow-300 tracking-wide text-center">
            Simulasi Penambahan Integer
          </h2>
        </div>
      </div>

      {/* Main Split: Mascot Guide + Controls & Number Line */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Student Mascot + Dynamic Speech Bubble + Cip Integer */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white comic-panel-sm rounded-2xl p-4 text-sm text-slate-900 leading-relaxed">
            <p>
              Mari teroka penambahan integer menggunakan garis nombor! Mulakan di{' '}
              <strong className="font-mono text-blue-700">{firstInt}</strong>, kemudian tambah{' '}
              <strong className="font-mono text-rose-600">{formatSigned(secondInt)}</strong>{' '}
              bermaksud {dirSecondText}. Hasilnya ialah{' '}
              <span className="inline-block px-1.5 py-0.5 bg-yellow-300 font-mono font-bold rounded">
                {sum}
              </span>
              .
            </p>
          </div>

          <div className="w-40 mx-auto aspect-[3/4] rounded-2xl overflow-hidden comic-panel-sm bg-sky-100">
            {!boyErr ? (
              <img
                src={STUDENT_BOY_IMAGE}
                alt="Pelajar menerangkan penambahan integer"
                referrerPolicy="no-referrer"
                onError={() => setBoyErr(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-3 text-xs font-bold text-blue-900">
                Peneroka Matematik
              </div>
            )}
          </div>

          {/* Cip Integer Box matching Image 4 bottom-left */}
          <div className="bg-emerald-50 comic-panel-sm rounded-2xl p-4 space-y-3">
            <div className="bg-purple-700 text-white font-display text-sm font-bold px-3 py-1 rounded-full text-center">
              Cip Integer
            </div>

            <div className="flex items-center justify-around text-xs font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-rose-500 border-2 border-slate-900 text-white inline-flex items-center justify-center font-mono">
                  −
                </span>
                <span>Cip negatif (−1)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-blue-600 border-2 border-slate-900 text-white inline-flex items-center justify-center font-mono">
                  +
                </span>
                <span>Cip positif (+1)</span>
              </div>
            </div>

            {/* Live chips showing cancellation */}
            <div className="pt-2 border-t border-emerald-200 space-y-2">
              <div className="flex flex-wrap gap-1.5 justify-center min-h-[32px]">
                {Array.from({ length: totalPos }).map((_, idx) => (
                  <span
                    key={`p-${idx}`}
                    title={idx < cancelPairs ? 'Pasangan sifar (+1 & −1 = 0)' : 'Baki positif'}
                    className={`w-7 h-7 rounded-full border-2 border-slate-900 text-white text-xs font-mono font-bold inline-flex items-center justify-center ${
                      idx < cancelPairs ? 'bg-blue-400 opacity-45 line-through' : 'bg-blue-600'
                    }`}
                  >
                    +1
                  </span>
                ))}
                {Array.from({ length: totalNeg }).map((_, idx) => (
                  <span
                    key={`n-${idx}`}
                    title={idx < cancelPairs ? 'Pasangan sifar (+1 & −1 = 0)' : 'Baki negatif'}
                    className={`w-7 h-7 rounded-full border-2 border-slate-900 text-white text-xs font-mono font-bold inline-flex items-center justify-center ${
                      idx < cancelPairs ? 'bg-rose-400 opacity-45 line-through' : 'bg-rose-500'
                    }`}
                  >
                    −1
                  </span>
                ))}
                {totalPos === 0 && totalNeg === 0 && (
                  <span className="text-xs text-slate-600 font-mono">0 cip (Sifar)</span>
                )}
              </div>
              <p className="text-[11px] text-center text-slate-700 font-medium">
                {cancelPairs > 0
                  ? `${cancelPairs} pasangan sifar saling membatalkan → Baki = ${sum}`
                  : `Jumlah cip = ${sum}`}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Parameter Steppers + Interactive Number Line + Equation + Playback */}
        <div className="lg:col-span-9 space-y-5">
          {/* Two Integer Selector Cards (Sky Blue + Pink) matching Image 4 */}
          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
            {/* Integer Pertama */}
            <div className="md:col-span-5 bg-sky-100 border-2 border-blue-700 rounded-2xl p-4 space-y-3">
              <p className="font-display text-center text-base font-bold text-slate-900">
                Integer pertama
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label="Kurangkan integer pertama"
                  onClick={() => {
                    setFirstInt((v) => Math.max(-5, v - 1));
                    setStepStage(2);
                  }}
                  className="w-9 h-9 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center hover:bg-sky-200 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-20 py-1.5 text-center bg-white border-2 border-slate-900 rounded-xl font-mono tabular-nums text-2xl font-bold text-blue-700">
                  {firstInt}
                </span>
                <button
                  type="button"
                  aria-label="Tambahkan integer pertama"
                  onClick={() => {
                    setFirstInt((v) => Math.min(5, v + 1));
                    setStepStage(2);
                  }}
                  className="w-9 h-9 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center hover:bg-sky-200 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                <input
                  type="range"
                  aria-label="Gelangsar integer pertama"
                  min={-5}
                  max={5}
                  step={1}
                  value={firstInt}
                  onChange={(e) => {
                    setFirstInt(parseInt(e.target.value, 10));
                    setStepStage(2);
                  }}
                  className="w-full math-slider math-slider-blue"
                />
                <div className="flex justify-between text-xs font-mono font-bold text-slate-700">
                  <span>−5</span>
                  <span>0</span>
                  <span>5</span>
                </div>
              </div>
            </div>

            {/* Plus operator */}
            <div className="md:col-span-1 flex justify-center">
              <span className="font-display text-4xl font-bold text-slate-900">+</span>
            </div>

            {/* Integer Kedua */}
            <div className="md:col-span-5 bg-pink-100 border-2 border-pink-600 rounded-2xl p-4 space-y-3">
              <p className="font-display text-center text-base font-bold text-slate-900">
                Integer kedua
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label="Kurangkan integer kedua"
                  onClick={() => {
                    setSecondInt((v) => Math.max(-5, v - 1));
                    setStepStage(2);
                  }}
                  className="w-9 h-9 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center hover:bg-pink-200 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-20 py-1.5 text-center bg-white border-2 border-slate-900 rounded-xl font-mono tabular-nums text-2xl font-bold text-rose-600">
                  {secondInt}
                </span>
                <button
                  type="button"
                  aria-label="Tambahkan integer kedua"
                  onClick={() => {
                    setSecondInt((v) => Math.min(5, v + 1));
                    setStepStage(2);
                  }}
                  className="w-9 h-9 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center hover:bg-pink-200 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                <input
                  type="range"
                  aria-label="Gelangsar integer kedua"
                  min={-5}
                  max={5}
                  step={1}
                  value={secondInt}
                  onChange={(e) => {
                    setSecondInt(parseInt(e.target.value, 10));
                    setStepStage(2);
                  }}
                  className="w-full math-slider math-slider-pink"
                />
                <div className="flex justify-between text-xs font-mono font-bold text-slate-700">
                  <span>−5</span>
                  <span>0</span>
                  <span>5</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Animated Garis Nombor Stage */}
          <div className="bg-gradient-to-b from-sky-50 to-white comic-panel rounded-3xl p-4 sm:p-5 overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} 215`}
              className="w-full min-w-[540px] h-auto"
              role="img"
              aria-label={`Garis nombor menunjukkan ${firstInt} tambah ${secondInt} sama dengan ${sum}`}
            >
              {/* Soft negative / positive zone highlights */}
              <rect
                x={padX - 18}
                y={lineY - 12}
                width={Math.max(0, x0 - (padX - 18))}
                height={24}
                rx={12}
                fill="#fce7f3"
              />
              <rect
                x={x0}
                y={lineY - 12}
                width={Math.max(0, svgW - padX + 18 - x0)}
                height={24}
                rx={12}
                fill="#dbeafe"
              />

              {/* Main Number Line Axis */}
              <line x1={26} y1={lineY} x2={svgW - 26} y2={lineY} stroke="#0f172a" strokeWidth={3.5} />
              <polygon points={`18,${lineY} 32,${lineY - 8} 32,${lineY + 8}`} fill="#0f172a" />
              <polygon points={`${svgW - 18},${lineY} ${svgW - 32},${lineY - 8} ${svgW - 32},${lineY + 8}`} fill="#0f172a" />

              {/* Ticks & Labels */}
              {ticks.map((t) => {
                const x = mapX(t);
                const isFinal = stepStage >= 2 && t === sum;
                return (
                  <g key={t}>
                    <line
                      x1={x}
                      y1={lineY - 9}
                      x2={x}
                      y2={lineY + 9}
                      stroke="#0f172a"
                      strokeWidth={t === 0 ? 3 : 2}
                    />
                    {isFinal && (
                      <rect
                        x={x - 16}
                        y={lineY + 14}
                        width={32}
                        height={22}
                        rx={6}
                        fill="#fde047"
                        stroke="#0f172a"
                        strokeWidth={1.8}
                      />
                    )}
                    <text
                      x={x}
                      y={lineY + 30}
                      textAnchor="middle"
                      className={`font-mono text-sm font-bold ${
                        isFinal ? 'fill-slate-950' : 'fill-slate-800'
                      }`}
                    >
                      {t}
                    </text>
                  </g>
                );
              })}

              {/* Stage 0 marker at origin 0 */}
              {stepStage === 0 && (
                <g>
                  <circle cx={x0} cy={lineY} r={8.5} fill="#2563eb" stroke="#0f172a" strokeWidth={2.2} />
                  <rect x={x0 - 52} y={56} width={104} height={32} rx={10} fill="#1d4ed8" />
                  <text x={x0} y={77} textAnchor="middle" className="fill-white text-xs font-bold">
                    Mula di 0
                  </text>
                </g>
              )}

              {/* Stage 1+: Pergerakan pertama (0 -> firstInt) */}
              {stepStage >= 1 && (
                <g>
                  {firstInt !== 0 && (
                    <line
                      x1={x0}
                      y1={lineY}
                      x2={xFirst}
                      y2={lineY}
                      stroke="#2563eb"
                      strokeWidth={5}
                      strokeLinecap="round"
                    />
                  )}
                  <circle cx={xFirst} cy={lineY} r={8.5} fill="#2563eb" stroke="#0f172a" strokeWidth={2.2} />
                  <rect
                    x={Math.min(svgW - 156, Math.max(12, xFirst - 72))}
                    y={60}
                    width={144}
                    height={44}
                    rx={10}
                    fill="#1d4ed8"
                    stroke="#0f172a"
                    strokeWidth={1.8}
                  />
                  <text
                    x={Math.min(svgW - 84, Math.max(84, xFirst))}
                    y={78}
                    textAnchor="middle"
                    className="fill-white text-[11px] font-bold"
                  >
                    Pergerakan pertama: {firstInt}
                  </text>
                  <text
                    x={Math.min(svgW - 84, Math.max(84, xFirst))}
                    y={94}
                    textAnchor="middle"
                    className="fill-sky-100 text-[10px] font-medium"
                  >
                    ({Math.abs(firstInt)} unit {firstInt >= 0 ? 'ke kanan' : 'ke kiri'})
                  </text>
                </g>
              )}

              {/* Stage 2: Pergerakan kedua curved jump arrow (firstInt -> sum) */}
              {stepStage >= 2 && (
                <g>
                  {secondInt !== 0 && (
                    <>
                      <path
                        d={`M ${xFirst} ${lineY - 9} Q ${midArcX} ${lineY - arcHeight - 36} ${xSum} ${lineY - 12}`}
                        fill="none"
                        stroke={secondInt < 0 ? '#dc2626' : '#059669'}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                      {/* Arrowhead at xSum */}
                      <polygon
                        points={
                          secondInt < 0
                            ? `${xSum},${lineY - 10} ${xSum + 10},${lineY - 22} ${xSum + 14},${lineY - 8}`
                            : `${xSum},${lineY - 10} ${xSum - 10},${lineY - 22} ${xSum - 14},${lineY - 8}`
                        }
                        fill={secondInt < 0 ? '#dc2626' : '#059669'}
                      />
                    </>
                  )}
                  <rect
                    x={Math.min(svgW - 166, Math.max(12, midArcX - 78))}
                    y={8}
                    width={156}
                    height={44}
                    rx={10}
                    fill={secondInt < 0 ? '#dc2626' : '#059669'}
                    stroke="#0f172a"
                    strokeWidth={1.8}
                  />
                  <text
                    x={Math.min(svgW - 88, Math.max(90, midArcX))}
                    y={26}
                    textAnchor="middle"
                    className="fill-white text-[11px] font-bold"
                  >
                    Pergerakan kedua: {formatSigned(secondInt)}
                  </text>
                  <text
                    x={Math.min(svgW - 88, Math.max(90, midArcX))}
                    y={42}
                    textAnchor="middle"
                    className="fill-white/90 text-[10px] font-medium"
                  >
                    ({Math.abs(secondInt)} unit {secondInt >= 0 ? 'ke kanan' : 'ke kiri'})
                  </text>

                  {/* Final landing emerald dot */}
                  <circle cx={xSum} cy={lineY} r={9.5} fill="#22c55e" stroke="#0f172a" strokeWidth={2.4} />
                </g>
              )}

              {/* Bottom directional legend matching Image 4 */}
              <g transform={`translate(0, 174)`}>
                <rect x={68} y={0} width={215} height={30} rx={15} fill="#ec4899" />
                <text x={175} y={19} textAnchor="middle" className="fill-white text-[11px] font-bold">
                  ← Integer negatif (kurang daripada 0)
                </text>

                <rect x={435} y={0} width={215} height={30} rx={15} fill="#2563eb" />
                <text x={542} y={19} textAnchor="middle" className="fill-white text-[11px] font-bold">
                  Integer positif (lebih daripada 0) →
                </text>
              </g>
            </svg>
          </div>

          {/* Bottom Row: Big Equation Pill + Playback Buttons + Pinned Kesimpulan Note */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 space-y-4">
              {/* Sunny Yellow Equation Banner */}
              <div className="bg-yellow-200 comic-panel-sm rounded-full px-6 py-3 text-center">
                <p className="font-display text-2xl sm:text-3xl font-bold tracking-wide">
                  <span className="text-blue-700">{firstInt}</span>{' '}
                  <span className="text-slate-900">+</span>{' '}
                  <span className="text-rose-600">{formatSigned(secondInt)}</span>{' '}
                  <span className="text-slate-900">=</span>{' '}
                  <span className="text-violet-700">{stepStage >= 2 ? sum : '?'}</span>
                </p>
              </div>

              {/* Playback Controls matching Image 4 */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="comic-button inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold bg-white text-slate-900 rounded-full cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Set Semula</span>
                </button>

                <button
                  type="button"
                  onClick={handlePlayAnimation}
                  className="comic-button inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-bold bg-gradient-to-b from-violet-600 to-purple-700 text-white rounded-full cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Main Animasi</span>
                </button>

                <button
                  type="button"
                  onClick={handleStepForward}
                  className="comic-button inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold bg-white text-slate-900 rounded-full cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>Langkah demi Langkah</span>
                </button>
              </div>
            </div>

            {/* Pinned Kesimpulan Sticky Note */}
            <div className="md:col-span-4 relative bg-amber-100 comic-panel-sm rounded-2xl p-4">
              <Pin className="w-4 h-4 text-rose-600 absolute top-3 right-3 rotate-45" />
              <p className="font-display text-sm font-bold text-slate-950 underline decoration-2 mb-1.5">
                Kesimpulan
              </p>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                Menambah <strong>{formatSigned(secondInt)}</strong> kepada{' '}
                <strong>{firstInt}</strong> memberikan hasil{' '}
                <span className="inline-block px-1.5 py-0.5 bg-yellow-300 font-mono font-bold rounded">
                  {sum}
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 2: POKOK FAKTOR PERDANA INTERAKTIF
 * ========================================================================== */
const FactorTreeSim: React.FC = () => {
  const [num, setNum] = useState(36);
  const factors = useMemo(() => {
    const res: number[] = [];
    let n = num;
    let d = 2;
    while (n > 1) {
      while (n % d === 0) {
        res.push(d);
        n = n / d;
      }
      d++;
    }
    return res;
  }, [num]);

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const f of factors) map.set(f, (map.get(f) ?? 0) + 1);
    return Array.from(map.entries());
  }, [factors]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 space-y-5">
        <h3 className="font-display text-xl font-bold text-slate-950">
          Pemfaktoran Perdana bagi <span className="text-emerald-700 font-mono">{num}</span>
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-3 py-6 bg-emerald-50 border-2 border-slate-900 rounded-xl">
          <div className="px-4 py-2 bg-yellow-300 border-2 border-slate-900 rounded-xl font-mono text-2xl font-bold">
            {num}
          </div>
          <span className="font-mono text-2xl font-bold">=</span>
          {factors.map((f, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="font-mono text-xl font-bold">×</span>}
              <span className="w-11 h-11 rounded-full bg-emerald-400 border-2 border-slate-900 font-mono text-lg font-bold inline-flex items-center justify-center">
                {f}
              </span>
            </React.Fragment>
          ))}
        </div>
        <div className="text-center">
          <MathFormula
            latex={`${num} = ${counts.map(([p, e]) => (e > 1 ? `${p}^{${e}}` : `${p}`)).join(' \\times ')}`}
            displayMode
          />
        </div>
      </div>

      <div className="lg:col-span-5 bg-emerald-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="flex justify-between text-sm font-bold">
          <label>Pilih Nombor Bulat (N)</label>
          <span className="font-mono text-emerald-800">{num}</span>
        </div>
        <input
          type="range"
          min={4}
          max={120}
          value={num}
          onChange={(e) => setNum(parseInt(e.target.value, 10))}
          className="w-full math-slider"
        />
        <div className="flex flex-wrap gap-2">
          {[12, 24, 36, 48, 60, 72, 96].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setNum(preset)}
              className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg border-2 border-slate-900 ${
                num === preset ? 'bg-yellow-300' : 'bg-white hover:bg-slate-50'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          {factors.length === 1
            ? `${num} ialah NOMBOR PERDANA kerana hanya boleh dibahagi dengan 1 dan dirinya sendiri.`
            : `${num} ialah nombor komposit dengan ${factors.length} faktor perdana.`}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 3: KUASA DUA & KUASA TIGA
 * ========================================================================== */
const PowersSim: React.FC = () => {
  const [n, setN] = useState(5);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 flex flex-col items-center gap-4">
        <h3 className="font-display text-lg font-bold text-slate-950">
          Grid Kuasa Dua ({n} × {n} = {n * n} unit persegi)
        </h3>
        <div
          className="grid gap-1 p-3 bg-violet-50 border-2 border-slate-900 rounded-xl"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: n * n }).map((_, idx) => (
            <div
              key={idx}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded bg-violet-400 border border-slate-900"
            />
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 bg-violet-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="flex justify-between text-sm font-bold">
          <label>Panjang Sisi (n)</label>
          <span className="font-mono">{n} unit</span>
        </div>
        <input
          type="range"
          min={1}
          max={8}
          value={n}
          onChange={(e) => setN(parseInt(e.target.value, 10))}
          className="w-full math-slider"
        />
        <div className="space-y-2 bg-white border-2 border-slate-900 rounded-xl p-4">
          <MathFormula latex={`${n}^2 = ${n * n} \\iff \\sqrt{${n * n}} = ${n}`} displayMode />
          <MathFormula latex={`${n}^3 = ${n * n * n} \\iff \\sqrt[3]{${n * n * n}} = ${n}`} displayMode />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 4: NISBAH & KADARAN
 * ========================================================================== */
const RatioSim: React.FC = () => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [k, setK] = useState(3);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 space-y-5">
        <h3 className="font-display text-xl font-bold text-slate-950">
          Visualisasi Nisbah Setara ({a} : {b} = {a * k} : {b * k})
        </h3>
        <div className="space-y-3">
          <div>
            <p className="text-xs font-bold text-slate-700 mb-1">Kuantiti A ({a * k} bahagian)</p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: a * k }).map((_, i) => (
                <div key={i} className="w-7 h-7 rounded-md bg-amber-400 border-2 border-slate-900" />
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-700 mb-1">Kuantiti B ({b * k} bahagian)</p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: b * k }).map((_, i) => (
                <div key={i} className="w-7 h-7 rounded-md bg-sky-400 border-2 border-slate-900" />
              ))}
            </div>
          </div>
        </div>
        <div className="p-3 bg-amber-50 border-2 border-slate-900 rounded-xl text-center">
          <MathFormula latex={`${a} : ${b} = ${a * k} : ${b * k} \\quad \\left(\\frac{${a}}{${b}} = \\frac{${a * k}}{${b * k}}\\right)`} />
        </div>
      </div>

      <div className="lg:col-span-5 bg-amber-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Bahagian A</span><span className="font-mono">{a}</span></div>
          <input type="range" min={1} max={5} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Bahagian B</span><span className="font-mono">{b}</span></div>
          <input type="range" min={1} max={5} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Faktor Skala (×k)</span><span className="font-mono">×{k}</span></div>
          <input type="range" min={1} max={4} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full math-slider" />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 5–6: PERSAMAAN LINEAR (NERACA & PENYELESAIAN ax + b = c)
 * ========================================================================== */
const AlgebraLinearSim: React.FC = () => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(11);
  const xSol = (c - b) / a;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-slate-950">
          Penyelesai Persamaan Linear ax + b = c
        </h3>
        <div className="p-4 bg-sky-50 border-2 border-slate-900 rounded-xl text-center">
          <MathFormula latex={`${a}x ${b >= 0 ? '+' : ''} ${b} = ${c}`} displayMode />
        </div>
        <div className="space-y-2 text-sm">
          <div className="p-3 bg-white border-2 border-slate-200 rounded-lg">
            <span className="font-bold text-slate-700">Langkah 1: </span>
            <MathFormula latex={`${a}x = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${c - b}`} />
          </div>
          <div className="p-3 bg-emerald-50 border-2 border-emerald-500 rounded-lg">
            <span className="font-bold text-emerald-900">Penyelesaian: </span>
            <MathFormula latex={`x = \\frac{${c - b}}{${a}} = ${Number.isInteger(xSol) ? xSol : xSol.toFixed(2)}`} />
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-sky-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Pekali (a)</span><span className="font-mono">{a}</span></div>
          <input type="range" min={1} max={6} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full math-slider math-slider-blue" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Pemalar kiri (b)</span><span className="font-mono">{b}</span></div>
          <input type="range" min={-8} max={8} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Nilai kanan (c)</span><span className="font-mono">{c}</span></div>
          <input type="range" min={-10} max={20} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full math-slider" />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 7: KETAKSAMAAN LINEAR PADA GARIS NOMBOR
 * ========================================================================== */
const InequalitySim: React.FC = () => {
  const [bound, setBound] = useState(3);
  const [op, setOp] = useState<'>=' | '>' | '<=' | '<'>('>=');
  const inclusive = op === '>=' || op === '<=';
  const goRight = op === '>=' || op === '>';
  const ticks = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
  const mapX = (v: number) => 45 + ((v + 5) / 10) * 510;

  return (
    <div className="bg-white comic-panel rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-xl font-bold text-slate-950">
          Garis Nombor Ketaksamaan: <span className="text-rose-600 font-mono">x {op === '>=' ? '≥' : op === '<=' ? '≤' : op} {bound}</span>
        </h3>
        <div className="flex items-center gap-1.5">
          {(['>=', '>', '<=', '<'] as const).map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => setOp(sym)}
              className={`px-3 py-1.5 text-sm font-mono font-bold rounded-lg border-2 border-slate-900 ${
                op === sym ? 'bg-yellow-300' : 'bg-white'
              }`}
            >
              {sym === '>=' ? '≥' : sym === '<=' ? '≤' : sym}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 600 120" className="w-full h-auto bg-rose-50/50 rounded-xl border-2 border-slate-900">
        <line x1="24" y1="74" x2="576" y2="74" stroke="#0f172a" strokeWidth="3" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={mapX(t)} y1="66" x2={mapX(t)} y2="82" stroke="#0f172a" strokeWidth="2" />
            <text x={mapX(t)} y="102" textAnchor="middle" className="fill-slate-800 text-xs font-mono font-bold">
              {t}
            </text>
          </g>
        ))}
        {/* Ray */}
        <line
          x1={mapX(bound)}
          y1="40"
          x2={goRight ? 568 : 32}
          y2="40"
          stroke="#e11d48"
          strokeWidth="5"
        />
        <line x1={mapX(bound)} y1="40" x2={mapX(bound)} y2="74" stroke="#e11d48" strokeWidth="2" strokeDasharray="4 3" />
        <circle
          cx={mapX(bound)}
          cy="40"
          r="9"
          fill={inclusive ? '#e11d48' : '#ffffff'}
          stroke="#0f172a"
          strokeWidth="2.5"
        />
      </svg>

      <div className="flex items-center gap-4">
        <label className="text-xs font-bold shrink-0">Nilai Sempadan ({bound})</label>
        <input
          type="range"
          min={-4}
          max={4}
          value={bound}
          onChange={(e) => setBound(Number(e.target.value))}
          className="flex-1 math-slider math-slider-pink"
        />
        <span className="text-xs font-semibold text-slate-700">
          {inclusive ? 'Bulatan penuh ● (termasuk sempadan)' : 'Bulatan kosong ○ (tidak termasuk)'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 8–9: SUDUT & GARIS LURUS
 * ========================================================================== */
const AnglesSim: React.FC = () => {
  const [theta, setTheta] = useState(55);
  const rad = (theta * Math.PI) / 180;
  const cx = 180;
  const cy = 170;
  const r = 120;
  const x2 = cx + r * Math.cos(rad);
  const y2 = cy - r * Math.sin(rad);
  const supplement = 180 - theta;
  const typeLabel =
    theta < 90 ? 'Sudut Tirus (< 90°)' : theta === 90 ? 'Sudut Tegak (90°)' : 'Sudut Cakah (> 90°)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-5 flex justify-center">
        <svg viewBox="0 0 360 210" className="w-full max-w-md bg-emerald-50/40 rounded-xl border-2 border-slate-900">
          <line x1="30" y1={cy} x2="330" y2={cy} stroke="#0f172a" strokeWidth="3.5" />
          <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#7c3aed" strokeWidth="3.5" />
          <path
            d={`M ${cx + 42} ${cy} A 42 42 0 0 0 ${cx + 42 * Math.cos(rad)} ${cy - 42 * Math.sin(rad)} L ${cx} ${cy} Z`}
            fill="#a855f7"
            fillOpacity="0.45"
            stroke="#7c3aed"
            strokeWidth="2"
          />
          <text x={cx + 55} y={cy - 18} className="fill-purple-900 text-sm font-mono font-bold">
            θ = {theta}°
          </text>
          <text x={cx - 108} y={cy - 18} className="fill-emerald-800 text-xs font-mono font-bold">
            Penggenap = {supplement}°
          </text>
        </svg>
      </div>
      <div className="lg:col-span-5 bg-emerald-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="flex justify-between text-sm font-bold">
          <label>Sudut θ</label>
          <span className="font-mono">{theta}°</span>
        </div>
        <input type="range" min={10} max={170} step={5} value={theta} onChange={(e) => setTheta(Number(e.target.value))} className="w-full math-slider" />
        <div className="p-3.5 bg-white border-2 border-slate-900 rounded-xl space-y-1 text-sm">
          <p className="font-bold text-slate-900">{typeLabel}</p>
          <p className="text-xs text-slate-700 font-mono">
            Sudut penggenap: 180° − {theta}° = {supplement}°
          </p>
          {theta < 90 && (
            <p className="text-xs text-slate-700 font-mono">
              Sudut pelengkap: 90° − {theta}° = {90 - theta}°
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 10: PERIMETER & LUAS
 * ========================================================================== */
const AreaPerimeterSim: React.FC = () => {
  const [length, setLength] = useState(7);
  const [width, setWidth] = useState(4);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 flex flex-col items-center gap-3">
        <div
          className="grid gap-0.5 p-2 bg-amber-50 border-2 border-slate-900 rounded-lg"
          style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: length * width }).map((_, i) => (
            <div key={i} className="w-7 h-7 sm:w-8 sm:h-8 bg-sky-300 border border-blue-900/40" />
          ))}
        </div>
        <p className="text-xs font-mono font-bold text-slate-700">
          Panjang l = {length} cm · Lebar w = {width} cm
        </p>
      </div>
      <div className="lg:col-span-5 bg-amber-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Panjang (l)</span><span className="font-mono">{length} cm</span></div>
          <input type="range" min={2} max={10} value={length} onChange={(e) => setLength(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Lebar (w)</span><span className="font-mono">{width} cm</span></div>
          <input type="range" min={2} max={8} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="p-3.5 bg-white border-2 border-slate-900 rounded-xl space-y-1 font-mono text-sm">
          <p><strong>Perimeter:</strong> 2({length} + {width}) = {2 * (length + width)} cm</p>
          <p><strong>Luas:</strong> {length} × {width} = {length * width} cm²</p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 11: GAMBAR RAJAH VENN
 * ========================================================================== */
const VennSim: React.FC = () => {
  const [region, setRegion] = useState<'A' | 'B' | 'inter' | 'comp'>('inter');
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 flex justify-center">
        <svg viewBox="0 0 360 220" className="w-full max-w-md rounded-xl border-2 border-slate-900" style={{ background: region === 'comp' ? '#fde68a' : '#f8fafc' }}>
          <text x="16" y="26" className="fill-slate-900 text-sm font-mono font-bold">ξ</text>
          <circle cx="140" cy="115" r="68" fill={region === 'A' ? '#38bdf8' : '#e0f2fe'} fillOpacity="0.75" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="220" cy="115" r="68" fill={region === 'B' ? '#f472b6' : '#fce7f3'} fillOpacity="0.75" stroke="#0f172a" strokeWidth="2.5" />
          {region === 'inter' && (
            <path d="M 180 60 A 68 68 0 0 1 180 170 A 68 68 0 0 1 180 60 Z" fill="#8b5cf6" fillOpacity="0.75" stroke="#0f172a" strokeWidth="2" />
          )}
          <text x="108" y="118" className="fill-slate-950 text-sm font-mono font-bold">1, 3</text>
          <text x="172" y="118" className="fill-slate-950 text-sm font-mono font-bold">2, 4</text>
          <text x="235" y="118" className="fill-slate-950 text-sm font-mono font-bold">6, 8</text>
          <text x="305" y="196" className="fill-slate-900 text-sm font-mono font-bold">5, 7</text>
          <text x="86" y="54" className="fill-blue-900 text-sm font-bold">Set A</text>
          <text x="242" y="54" className="fill-pink-900 text-sm font-bold">Set B</text>
        </svg>
      </div>
      <div className="lg:col-span-5 bg-violet-50 comic-panel-sm rounded-2xl p-5 space-y-3">
        <p className="font-display text-base font-bold text-slate-950">Pilih Kawasan Set</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'A' as const, label: 'Set A' },
            { id: 'B' as const, label: 'Set B' },
            { id: 'inter' as const, label: 'Persilangan A ∩ B' },
            { id: 'comp' as const, label: 'Luar (A ∪ B)′' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setRegion(b.id)}
              className={`px-3 py-2 text-xs font-bold rounded-lg border-2 border-slate-900 ${
                region === b.id ? 'bg-yellow-300' : 'bg-white'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
        <div className="p-3.5 bg-white border-2 border-slate-900 rounded-xl text-xs font-mono text-slate-800">
          {region === 'A' && 'A = {1, 2, 3, 4} · n(A) = 4'}
          {region === 'B' && 'B = {2, 4, 6, 8} · n(B) = 4'}
          {region === 'inter' && 'A ∩ B = {2, 4} · n(A ∩ B) = 2'}
          {region === 'comp' && '(A ∪ B)′ = {5, 7} · n = 2'}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 12: CARTA PALANG & SUDUT CARTA PAI
 * ========================================================================== */
const DataBarSim: React.FC = () => {
  const [vals, setVals] = useState([8, 12, 6, 14]);
  const labels = ['Bola Sepak', 'Badminton', 'Catur', 'Renang'];
  const colors = ['#38bdf8', '#facc15', '#fb923c', '#f472b6'];
  const total = vals.reduce((a, b) => a + b, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-950">
          Carta Palang Sukan Kegemaran (Jumlah N = {total})
        </h3>
        <div className="h-52 flex items-end justify-around gap-4 border-b-2 border-l-2 border-slate-900 px-4 pt-4">
          {vals.map((v, i) => (
            <div key={labels[i]} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="font-mono text-xs font-bold">{v}</span>
              <div
                className="w-full max-w-[56px] border-2 border-slate-900 rounded-t-lg transition-all"
                style={{ height: `${Math.max(16, (v / 20) * 145)}px`, backgroundColor: colors[i] }}
              />
              <span className="text-[11px] font-semibold text-slate-700 text-center">{labels[i]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-5 bg-cyan-50 comic-panel-sm rounded-2xl p-5 space-y-3">
        {vals.map((v, i) => (
          <div key={labels[i]} className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>{labels[i]}</span>
              <span className="font-mono">
                {v} ({total > 0 ? Math.round((v / total) * 360) : 0}°)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              value={v}
              onChange={(e) => {
                const copy = [...vals];
                copy[i] = Number(e.target.value);
                setVals(copy);
              }}
              className="w-full math-slider"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * BAB 13: TEOREM PYTHAGORAS c^2 = a^2 + b^2
 * ========================================================================== */
const PythagorasSim: React.FC = () => {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const c = Math.sqrt(a * a + b * b);
  const isTriple = Number.isInteger(c);
  const scale = 26;
  const x0 = 54;
  const y0 = 215;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-7 bg-white comic-panel rounded-2xl p-6 flex justify-center">
        <svg viewBox="0 0 360 250" className="w-full max-w-md bg-fuchsia-50/40 rounded-xl border-2 border-slate-900">
          <polygon
            points={`${x0},${y0} ${x0},${y0 - a * scale} ${x0 + b * scale},${y0}`}
            fill="#67e8f9"
            stroke="#0f172a"
            strokeWidth="3"
          />
          <rect x={x0} y={y0 - 14} width={14} height={14} fill="none" stroke="#0f172a" strokeWidth="2" />
          <text x={x0 - 24} y={y0 - (a * scale) / 2} className="fill-slate-950 text-sm font-mono font-bold">
            a={a}
          </text>
          <text x={x0 + (b * scale) / 2} y={y0 + 22} textAnchor="middle" className="fill-slate-950 text-sm font-mono font-bold">
            b={b}
          </text>
          <text
            x={x0 + (b * scale) / 2 + 18}
            y={y0 - (a * scale) / 2 - 8}
            className="fill-purple-900 text-sm font-mono font-bold"
          >
            c={isTriple ? c : c.toFixed(2)}
          </text>
        </svg>
      </div>
      <div className="lg:col-span-5 bg-fuchsia-50 comic-panel-sm rounded-2xl p-5 space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Sisi tegak a</span><span className="font-mono">{a} cm</span></div>
          <input type="range" min={1} max={7} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Sisi tapak b</span><span className="font-mono">{b} cm</span></div>
          <input type="range" min={1} max={10} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full math-slider" />
        </div>
        <div className="p-3.5 bg-white border-2 border-slate-900 rounded-xl">
          <MathFormula latex={`c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} ${isTriple ? `= ${c}` : `\\approx ${c.toFixed(2)}`}`} displayMode />
        </div>
        <div className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-bold ${isTriple ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-900'}`}>
          {isTriple ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{isTriple ? `Tigaan Pythagoras tepat: (${a}, ${b}, ${c})` : 'Hipotenus bukan nombor bulat'}</span>
        </div>
      </div>
    </div>
  );
};

export const PenerokaanLab: React.FC<PenerokaanLabProps> = ({
  simKind,
  onSelectSimKind,
  showSimSwitcher = false,
}) => {
  return (
    <div className="space-y-5">
      {showSimSwitcher && onSelectSimKind && (
        <div className="flex flex-wrap items-center gap-2">
          {SIM_OPTIONS.map((opt) => (
            <button
              key={opt.kind}
              type="button"
              onClick={() => onSelectSimKind(opt.kind)}
              className={`px-3 py-1.5 text-xs font-bold rounded-full border-2 border-slate-900 transition-colors whitespace-nowrap ${
                simKind === opt.kind
                  ? 'bg-yellow-300 text-slate-950'
                  : 'bg-white text-slate-700 hover:bg-sky-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {simKind === 'integer-add' && <IntegerAdditionSim />}
      {simKind === 'factor-tree' && <FactorTreeSim />}
      {simKind === 'powers' && <PowersSim />}
      {simKind === 'ratio' && <RatioSim />}
      {simKind === 'algebra-linear' && <AlgebraLinearSim />}
      {simKind === 'inequality' && <InequalitySim />}
      {simKind === 'angles' && <AnglesSim />}
      {simKind === 'area-perimeter' && <AreaPerimeterSim />}
      {simKind === 'venn' && <VennSim />}
      {simKind === 'data-bar' && <DataBarSim />}
      {simKind === 'pythagoras' && <PythagorasSim />}
    </div>
  );
};
