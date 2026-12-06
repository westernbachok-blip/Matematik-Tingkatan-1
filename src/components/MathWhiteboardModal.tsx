import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  StepForward,
  X,
} from 'lucide-react';
import type {
  AnimatedStep,
  ChartSpec,
  CustomDrawingElement,
  GeometrySpec,
  GraphSpec,
  NumberLineSpec,
  Object3DSpec,
  VennSpec,
  WhiteboardDrawingSpec,
} from '../types/whiteboard';
import { MathFormula, MathText } from './MathText';
import { ThreeDWhiteboardCanvas } from './ThreeDWhiteboardCanvas';

interface MathWhiteboardModalProps {
  drawing: WhiteboardDrawingSpec | null;
  isMinimized: boolean;
  hasChatDrawerOpen: boolean;
  onToggleMinimize: (minimized: boolean) => void;
  onClose: () => void;
}

const CIKGU_AVATAR = '/src/assets/images/cikgu_matematik_hero_1796008795384.jpg';

const MODE_LABELS: Record<WhiteboardDrawingSpec['mode'], string> = {
  geometry: 'Rajah Geometri',
  'number-line': 'Garis Nombor',
  graph: 'Graf Kartes',
  chart: 'Carta Data',
  venn: 'Gambarajah Venn',
  'animated-steps': 'Lukisan Langkah Demi Langkah',
  '3d': 'Objek 3D Interaktif',
};

const PALETTE = ['#3b82f6', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6', '#06b6d4', '#ef4444'];

/* ============================================================================
 * 0. HUMAN-TEACHER STROKE-BY-STROKE ANIMATION ENGINE
 * ============================================================================ */
function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function buildPyramidTimelineSteps(spec: GeometrySpec): AnimatedStep[] {
  const unit = spec.unit || 'cm';
  const w = spec.width ?? 6;
  const d = spec.depth ?? w;
  const h = spec.height ?? 8;

  const widthLabel = spec.widthLabel || `${w} ${unit}`;
  const depthLabel = spec.depthLabel || `${d} ${unit}`;
  const heightLabel = spec.heightLabel || `t = ${h} ${unit}`;

  // 3D oblique/perspective base coordinates inside 480x280 canvas
  const baseScaleX = Math.max(125, Math.min(195, 140 + (w / Math.max(1, w + d)) * 60));
  const skewX = Math.max(46, Math.min(76, 38 + (d / Math.max(1, w + d)) * 45));
  const skewY = 44;

  const ax = 212 - baseScaleX * 0.55;
  const ay = 226;
  const bx = ax + baseScaleX;
  const by = ay;
  const cx = bx + skewX;
  const cy = by - skewY;
  const dx = ax + skewX;
  const dy = ay - skewY;

  const ox = (ax + cx) / 2;
  const oy = (ay + cy) / 2;

  const heightPx = Math.max(105, Math.min(162, 115 + (h / Math.max(w, h, 6)) * 44));
  const vx = ox;
  const vy = Math.max(36, oy - heightPx);

  return [
    {
      caption: 'Langkah 1: Lukis garisan tapak hadapan & sisi kanan piramid (perspektif 3D).',
      durationMs: 1350,
      elements: [
        { kind: 'line', x1: ax, y1: ay, x2: bx, y2: by, color: '#0f172a' },
        { kind: 'line', x1: bx, y1: by, x2: cx, y2: cy, color: '#0f172a' },
      ],
    },
    {
      caption: 'Langkah 2: Lukis dua garisan tapak belakang yang terlindung dengan garis putus-putus.',
      durationMs: 1250,
      elements: [
        { kind: 'line', x1: cx, y1: cy, x2: dx, y2: dy, color: '#64748b', dashed: true },
        { kind: 'line', x1: dx, y1: dy, x2: ax, y2: ay, color: '#64748b', dashed: true },
      ],
    },
    {
      caption: 'Langkah 3: Tandakan pusat tapak O dan lukis tinggi tegak (t) ke puncak V.',
      durationMs: 1550,
      elements: [
        { kind: 'line', x1: ax, y1: ay, x2: cx, y2: cy, color: '#cbd5e1', dashed: true },
        { kind: 'line', x1: bx, y1: by, x2: dx, y2: dy, color: '#cbd5e1', dashed: true },
        { kind: 'point', x1: ox, y1: oy, color: '#dc2626', label: 'O' },
        { kind: 'line', x1: ox, y1: oy, x2: vx, y2: vy, color: '#dc2626', dashed: true },
        { kind: 'point', x1: vx, y1: vy, color: '#2563eb', label: 'V (Puncak)' },
      ],
    },
    {
      caption: 'Langkah 4: Sambungkan keempat-empat bucu tapak ke puncak V untuk membentuk sisi segi tiga.',
      durationMs: 1850,
      elements: [
        { kind: 'line', x1: dx, y1: dy, x2: vx, y2: vy, color: '#64748b', dashed: true },
        { kind: 'line', x1: ax, y1: ay, x2: vx, y2: vy, color: '#1d4ed8' },
        { kind: 'line', x1: bx, y1: by, x2: vx, y2: vy, color: '#1d4ed8' },
        { kind: 'line', x1: cx, y1: cy, x2: vx, y2: vy, color: '#1d4ed8' },
      ],
    },
    {
      caption: 'Langkah 5: Serlahkan muka segi tiga & labelkan ukuran tapak, lebar dan tinggi tegak.',
      durationMs: 1200,
      elements: [
        {
          kind: 'triangle',
          x1: ax,
          y1: ay,
          x2: bx,
          y2: by,
          x3: vx,
          y3: vy,
          color: '#1d4ed8',
          fill: 'rgba(250, 204, 21, 0.24)',
        },
        { kind: 'text', x1: (ax + bx) / 2, y1: ay + 24, color: '#0f172a', label: widthLabel },
        { kind: 'text', x1: cx + 30, y1: (by + cy) / 2 + 12, color: '#0f172a', label: depthLabel },
        { kind: 'text', x1: vx + 46, y1: (oy + vy) / 2, color: '#dc2626', label: heightLabel },
      ],
    },
  ];
}

function getPolylinePointAt(
  pts: Array<{ x: number; y: number }>,
  progress: number
): { segments: Array<{ x1: number; y1: number; x2: number; y2: number }>; tip: { x: number; y: number } } {
  const segCount = pts.length - 1;
  const scaled = clamp01(progress) * segCount;
  const activeIdx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - activeIdx;
  const segments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

  for (let i = 0; i < segCount; i += 1) {
    const pA = pts[i];
    const pB = pts[i + 1];
    if (i < activeIdx) {
      segments.push({ x1: pA.x, y1: pA.y, x2: pB.x, y2: pB.y });
    } else if (i === activeIdx && localT > 0) {
      segments.push({
        x1: pA.x,
        y1: pA.y,
        x2: pA.x + (pB.x - pA.x) * localT,
        y2: pA.y + (pB.y - pA.y) * localT,
      });
    }
  }

  const curA = pts[activeIdx];
  const curB = pts[activeIdx + 1];
  return {
    segments,
    tip: {
      x: curA.x + (curB.x - curA.x) * localT,
      y: curA.y + (curB.y - curA.y) * localT,
    },
  };
}

const AnimatedElementsBoardSvg: React.FC<{
  steps: AnimatedStep[];
  activeStepIndex: number;
  stepProgress: number;
}> = ({ steps, activeStepIndex, stepProgress }) => {
  const penHolder: { current: { x: number; y: number; color: string } | null } = {
    current: null,
  };

  const renderElement = (el: CustomDrawingElement, key: string, t: number, isCurrentStep: boolean) => {
    if (t <= 0.001) return null;
    const stroke = el.color || '#0f172a';
    const dash = el.dashed ? '6 4' : undefined;

    if (el.kind === 'line' || el.kind === 'arrow') {
      const x1 = el.x1 ?? 80;
      const y1 = el.y1 ?? 140;
      const x2 = el.x2 ?? 380;
      const y2 = el.y2 ?? 140;
      const curX = x1 + (x2 - x1) * t;
      const curY = y1 + (y2 - y1) * t;
      if (isCurrentStep && t < 0.995) {
        penHolder.current = { x: curX, y: curY, color: stroke };
      }
      return (
        <g key={key}>
          <line
            x1={x1}
            y1={y1}
            x2={curX}
            y2={curY}
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray={dash}
            markerEnd={el.kind === 'arrow' && t > 0.15 ? 'url(#wbAnimArrow)' : undefined}
          />
          {el.label && t > 0.65 && (
            <text
              x={(x1 + x2) / 2}
              y={(y1 + y2) / 2 - 8}
              textAnchor="middle"
              fill={stroke}
              opacity={clamp01((t - 0.65) / 0.35)}
              className="font-sans text-xs font-bold"
            >
              {el.label}
            </text>
          )}
        </g>
      );
    }

    if (el.kind === 'triangle') {
      const p1 = { x: el.x1 ?? 120, y: el.y1 ?? 210 };
      const p2 = { x: el.x2 ?? 340, y: el.y2 ?? 210 };
      const p3 = { x: el.x3 ?? 230, y: el.y3 ?? 60 };
      const outlineT = clamp01(t / 0.8);
      const fillT = clamp01((t - 0.8) / 0.2);
      const poly = getPolylinePointAt([p1, p2, p3, p1], outlineT);
      if (isCurrentStep && outlineT < 0.995) {
        penHolder.current = { x: poly.tip.x, y: poly.tip.y, color: stroke };
      }
      return (
        <g key={key}>
          {fillT > 0 && (
            <polygon
              points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
              fill={el.fill || 'rgba(103, 232, 249, 0.35)'}
              opacity={fillT}
            />
          )}
          {poly.segments.map((seg, idx) => (
            <line
              key={idx}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={dash}
            />
          ))}
          {el.label && t > 0.8 && (
            <text
              x={(p1.x + p2.x + p3.x) / 3}
              y={(p1.y + p2.y + p3.y) / 3}
              textAnchor="middle"
              opacity={fillT}
              className="fill-slate-950 font-sans text-xs font-extrabold"
            >
              {el.label}
            </text>
          )}
        </g>
      );
    }

    if (el.kind === 'rect') {
      const x = el.x1 ?? 100;
      const y = el.y1 ?? 50;
      const w = el.width ?? 220;
      const h = el.height ?? 140;
      const outlineT = clamp01(t / 0.8);
      const fillT = clamp01((t - 0.8) / 0.2);
      const poly = getPolylinePointAt(
        [
          { x, y },
          { x: x + w, y },
          { x: x + w, y: y + h },
          { x, y: y + h },
          { x, y },
        ],
        outlineT
      );
      if (isCurrentStep && outlineT < 0.995) {
        penHolder.current = { x: poly.tip.x, y: poly.tip.y, color: stroke };
      }
      return (
        <g key={key}>
          {fillT > 0 && (
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill={el.fill || 'rgba(147, 197, 253, 0.3)'}
              opacity={fillT}
              rx="3"
            />
          )}
          {poly.segments.map((seg, idx) => (
            <line
              key={idx}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={dash}
            />
          ))}
          {el.label && t > 0.8 && (
            <text
              x={x + w / 2}
              y={y + h / 2 + 4}
              textAnchor="middle"
              opacity={fillT}
              className="fill-slate-950 font-sans text-xs font-extrabold"
            >
              {el.label}
            </text>
          )}
        </g>
      );
    }

    if (el.kind === 'circle') {
      const cx = el.x1 ?? 240;
      const cy = el.y1 ?? 140;
      const r = el.r ?? 60;
      const circ = 2 * Math.PI * r;
      const outlineT = clamp01(t / 0.82);
      const fillT = clamp01((t - 0.82) / 0.18);
      const angle = -Math.PI / 2 + Math.PI * 2 * outlineT;
      if (isCurrentStep && outlineT < 0.995) {
        penHolder.current = {
          x: cx + r * Math.cos(angle),
          y: cy + r * Math.sin(angle),
          color: stroke,
        };
      }
      return (
        <g key={key}>
          {fillT > 0 && (
            <circle cx={cx} cy={cy} r={r} fill={el.fill || 'rgba(196, 181, 253, 0.3)'} opacity={fillT} />
          )}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={stroke}
            strokeWidth="2.6"
            strokeDasharray={`${circ}`}
            strokeDashoffset={circ * (1 - outlineT)}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
          {el.label && t > 0.8 && (
            <text x={cx} y={cy + 4} textAnchor="middle" opacity={fillT} className="fill-slate-950 font-sans text-xs font-bold">
              {el.label}
            </text>
          )}
        </g>
      );
    }

    if (el.kind === 'point') {
      const px = el.x1 ?? 240;
      const py = el.y1 ?? 140;
      const popT = clamp01(t * 1.5);
      if (isCurrentStep && t < 0.9) {
        penHolder.current = { x: px, y: py, color: stroke };
      }
      return (
        <g key={key} opacity={popT}>
          <circle cx={px} cy={py} r={4.5 * popT} fill={stroke} stroke="#ffffff" strokeWidth="1.5" />
          {el.label && (
            <g>
              <rect
                x={px + 8}
                y={py - 12}
                width={Math.max(24, el.label.length * 7 + 12)}
                height="18"
                rx="6"
                fill="#ffffff"
                stroke={stroke}
                strokeWidth="1.5"
              />
              <text
                x={px + 14}
                y={py + 1}
                fill={stroke}
                className="font-sans text-[11px] font-extrabold"
              >
                {el.label}
              </text>
            </g>
          )}
        </g>
      );
    }

    // text
    const tx = el.x1 ?? 240;
    const ty = el.y1 ?? 40;
    const labelText = el.label || '';
    const boxW = Math.max(46, labelText.length * 7.2 + 16);
    const fadeT = clamp01(t * 1.6);
    if (isCurrentStep && t < 0.85) {
      penHolder.current = { x: tx, y: ty, color: stroke };
    }
    return (
      <g key={key} opacity={fadeT}>
        <rect
          x={tx - boxW / 2}
          y={ty - 14}
          width={boxW}
          height="22"
          rx="8"
          fill="#ffffff"
          stroke={stroke}
          strokeWidth="1.6"
        />
        <text
          x={tx}
          y={ty + 1}
          textAnchor="middle"
          fill={stroke}
          className="font-sans text-xs font-extrabold"
        >
          {labelText}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[305px]">
      <defs>
        <marker
          id="wbAnimArrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
        </marker>
      </defs>

      {steps.map((step, sIdx) => {
        if (sIdx > activeStepIndex) return null;
        const elements = step.elements;
        const count = Math.max(1, elements.length);
        const isCurrent = sIdx === activeStepIndex;

        return (
          <g key={`step-${sIdx}`}>
            {elements.map((el, eIdx) => {
              const t = isCurrent ? clamp01(stepProgress * count - eIdx) : 1;
              return renderElement(el, `s${sIdx}-e${eIdx}`, t, isCurrent);
            })}
          </g>
        );
      })}

      {/* Live Teacher Pen Tip indicator while actively drawing */}
      {penHolder.current && (
        <g pointerEvents="none">
          <circle cx={penHolder.current.x} cy={penHolder.current.y} r="10" fill="#facc15" opacity="0.45" />
          <circle
            cx={penHolder.current.x}
            cy={penHolder.current.y}
            r="4.5"
            fill={penHolder.current.color}
            stroke="#ffffff"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 1. GEOMETRY DIAGRAM RENDERER (with animated Triangle-in-Rectangle proof)
 * ============================================================================ */
const GeometryBoardSvg: React.FC<{ spec: GeometrySpec; animStage: number }> = ({
  spec,
  animStage,
}) => {
  const unit = spec.unit || 'cm';
  const rawW = spec.width ?? 8;
  const rawH = spec.height ?? 5;
  const widthLabel = spec.widthLabel || `${rawW} ${unit}`;
  const heightLabel = spec.heightLabel || `${rawH} ${unit}`;

  if (spec.preset === 'custom' && spec.elements && spec.elements.length > 0) {
    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        <defs>
          <marker id="wbArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
          </marker>
        </defs>
        {spec.elements.map((el, idx) => {
          const stroke = el.color || '#0f172a';
          const dash = el.dashed ? '6 4' : undefined;
          const visible = animStage >= 2 || idx % 2 === 0;
          const opacity = visible ? 1 : 0.2;

          if (el.kind === 'rect') {
            return (
              <g key={idx} style={{ opacity, transition: 'opacity 320ms ease' }}>
                <rect
                  x={el.x1 ?? 100}
                  y={el.y1 ?? 50}
                  width={el.width ?? 220}
                  height={el.height ?? 140}
                  fill={el.fill || 'rgba(147, 197, 253, 0.35)'}
                  stroke={stroke}
                  strokeWidth="2.5"
                  strokeDasharray={dash}
                  rx="4"
                />
                {el.label && (
                  <text
                    x={(el.x1 ?? 100) + (el.width ?? 220) / 2}
                    y={(el.y1 ?? 50) + (el.height ?? 140) / 2}
                    textAnchor="middle"
                    className="fill-slate-950 font-sans text-xs font-bold"
                  >
                    {el.label}
                  </text>
                )}
              </g>
            );
          }

          if (el.kind === 'circle') {
            return (
              <g key={idx} style={{ opacity, transition: 'opacity 320ms ease' }}>
                <circle
                  cx={el.x1 ?? 240}
                  cy={el.y1 ?? 140}
                  r={el.r ?? 60}
                  fill={el.fill || 'rgba(196, 181, 253, 0.35)'}
                  stroke={stroke}
                  strokeWidth="2.5"
                  strokeDasharray={dash}
                />
                {el.label && (
                  <text
                    x={el.x1 ?? 240}
                    y={(el.y1 ?? 140) + 4}
                    textAnchor="middle"
                    className="fill-slate-950 font-sans text-xs font-bold"
                  >
                    {el.label}
                  </text>
                )}
              </g>
            );
          }

          if (el.kind === 'triangle') {
            const p1 = `${el.x1 ?? 120},${el.y1 ?? 210}`;
            const p2 = `${el.x2 ?? 340},${el.y2 ?? 210}`;
            const p3 = `${el.x3 ?? 230},${el.y3 ?? 60}`;
            return (
              <g key={idx} style={{ opacity, transition: 'opacity 320ms ease' }}>
                <polygon
                  points={`${p1} ${p2} ${p3}`}
                  fill={el.fill || 'rgba(103, 232, 249, 0.45)'}
                  stroke={stroke}
                  strokeWidth="2.5"
                  strokeDasharray={dash}
                  strokeLinejoin="round"
                />
                {el.label && (
                  <text
                    x={((el.x1 ?? 120) + (el.x2 ?? 340) + (el.x3 ?? 230)) / 3}
                    y={((el.y1 ?? 210) + (el.y2 ?? 210) + (el.y3 ?? 60)) / 3}
                    textAnchor="middle"
                    className="fill-slate-950 font-sans text-xs font-bold"
                  >
                    {el.label}
                  </text>
                )}
              </g>
            );
          }

          if (el.kind === 'text') {
            return (
              <text
                key={idx}
                x={el.x1 ?? 240}
                y={el.y1 ?? 40}
                textAnchor="middle"
                fill={stroke}
                className="font-sans text-xs font-extrabold"
              >
                {el.label || ''}
              </text>
            );
          }

          // line or arrow
          return (
            <g key={idx} style={{ opacity, transition: 'opacity 320ms ease' }}>
              <line
                x1={el.x1 ?? 80}
                y1={el.y1 ?? 140}
                x2={el.x2 ?? 380}
                y2={el.y2 ?? 140}
                stroke={stroke}
                strokeWidth="2.5"
                strokeDasharray={dash}
                markerEnd={el.kind === 'arrow' ? 'url(#wbArrow)' : undefined}
              />
              {el.label && (
                <text
                  x={((el.x1 ?? 80) + (el.x2 ?? 380)) / 2}
                  y={((el.y1 ?? 140) + (el.y2 ?? 140)) / 2 - 8}
                  textAnchor="middle"
                  fill={stroke}
                  className="font-sans text-xs font-bold"
                >
                  {el.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // Fit aspect ratio neatly into a 480x280 canvas
  const aspect = Math.max(0.45, Math.min(2.3, rawW / Math.max(1, rawH)));
  let boxH = 152;
  let boxW = boxH * aspect;
  if (boxW > 290) {
    boxW = 290;
    boxH = boxW / aspect;
  }
  if (boxH < 92) {
    boxH = 92;
  }
  const left = (480 - boxW) / 2 - 12;
  const top = (275 - boxH) / 2 - 6;
  const right = left + boxW;
  const bottom = top + boxH;

  if (spec.preset === 'triangle-in-rectangle' || spec.preset === 'rectangle') {
    const isTriangleProof = spec.preset === 'triangle-in-rectangle';
    const cols = Math.min(12, Math.max(2, Math.round(rawW)));
    const rows = Math.min(8, Math.max(2, Math.round(rawH)));
    const apexX = left + boxW * 0.62;

    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        {/* Stage 1: Full Rectangle with Width & Height */}
        <rect
          x={left}
          y={top}
          width={boxW}
          height={boxH}
          fill={isTriangleProof ? '#eff6ff' : '#bae6fd'}
          stroke="#1d4ed8"
          strokeWidth="3"
          strokeDasharray={isTriangleProof ? '7 4' : undefined}
          rx="2"
        />

        {/* Unit Grid inside Rectangle */}
        {spec.showGrid !== false && (
          <g opacity="0.32" stroke="#2563eb" strokeWidth="1">
            {Array.from({ length: cols - 1 }).map((_, i) => {
              const x = left + ((i + 1) * boxW) / cols;
              return <line key={`c-${i}`} x1={x} y1={top} x2={x} y2={bottom} />;
            })}
            {Array.from({ length: rows - 1 }).map((_, i) => {
              const y = top + ((i + 1) * boxH) / rows;
              return <line key={`r-${i}`} x1={left} y1={y} x2={right} y2={y} />;
            })}
          </g>
        )}

        {/* Right-angle marker at rectangle corner */}
        <rect
          x={left}
          y={bottom - 12}
          width="12"
          height="12"
          fill="none"
          stroke="#1d4ed8"
          strokeWidth="2"
        />

        {/* Stage 2 (if triangle-in-rectangle): Highlighted Triangle inside the Rectangle */}
        {isTriangleProof && animStage >= 2 && (
          <g style={{ transition: 'opacity 400ms ease' }}>
            <polygon
              points={`${left},${bottom} ${right},${bottom} ${apexX},${top}`}
              fill={spec.highlightTriangle !== false ? 'rgba(250, 204, 21, 0.58)' : 'rgba(56, 189, 248, 0.45)'}
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Dashed perpendicular height inside triangle */}
            <line
              x1={apexX}
              y1={top}
              x2={apexX}
              y2={bottom}
              stroke="#dc2626"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
            <rect
              x={apexX - 11}
              y={bottom - 11}
              width="11"
              height="11"
              fill="none"
              stroke="#dc2626"
              strokeWidth="2"
            />
            <text
              x={apexX + 8}
              y={top + boxH / 2 + 4}
              className="fill-rose-700 font-sans text-xs font-extrabold"
            >
              t
            </text>
          </g>
        )}

        {/* Width dimension arrow at bottom */}
        <g>
          <line x1={left} y1={bottom + 20} x2={right} y2={bottom + 20} stroke="#0f172a" strokeWidth="2" />
          <polygon points={`${left},${bottom + 20} ${left + 8},${bottom + 16} ${left + 8},${bottom + 24}`} fill="#0f172a" />
          <polygon points={`${right},${bottom + 20} ${right - 8},${bottom + 16} ${right - 8},${bottom + 24}`} fill="#0f172a" />
          <rect
            x={(left + right) / 2 - 58}
            y={bottom + 10}
            width="116"
            height="22"
            rx="11"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="1.8"
          />
          <text
            x={(left + right) / 2}
            y={bottom + 25}
            textAnchor="middle"
            className="fill-slate-950 font-sans text-xs font-extrabold"
          >
            {widthLabel}
          </text>
        </g>

        {/* Height dimension arrow on right */}
        <g>
          <line x1={right + 20} y1={top} x2={right + 20} y2={bottom} stroke="#dc2626" strokeWidth="2" />
          <polygon points={`${right + 20},${top} ${right + 16},${top + 8} ${right + 24},${top + 8}`} fill="#dc2626" />
          <polygon points={`${right + 20},${bottom} ${right + 16},${bottom - 8} ${right + 24},${bottom - 8}`} fill="#dc2626" />
          <rect
            x={right + 30}
            y={(top + bottom) / 2 - 12}
            width="86"
            height="24"
            rx="8"
            fill="#fef2f2"
            stroke="#dc2626"
            strokeWidth="1.8"
          />
          <text
            x={right + 73}
            y={(top + bottom) / 2 + 4}
            textAnchor="middle"
            className="fill-rose-800 font-sans text-xs font-extrabold"
          >
            {heightLabel}
          </text>
        </g>

        {/* Stage 3: Half-Rectangle area callout */}
        {isTriangleProof && animStage >= 3 && (
          <g>
            <rect
              x={left}
              y={top - 32}
              width={boxW}
              height="24"
              rx="8"
              fill="#dcfce7"
              stroke="#15803d"
              strokeWidth="1.8"
            />
            <text
              x={(left + right) / 2}
              y={top - 16}
              textAnchor="middle"
              className="fill-emerald-950 font-sans text-[11px] font-extrabold"
            >
              Segi Tiga = ½ × Segi Empat Tepat ({rawW * rawH} ÷ 2 = {(rawW * rawH) / 2} {unit}²)
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (spec.preset === 'right-triangle' || spec.preset === 'triangle') {
    const isRight = spec.preset === 'right-triangle';
    const apexX = isRight ? left : left + boxW * 0.42;
    const hypLabel = spec.hypotenuseLabel || 'c';

    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        <polygon
          points={`${left},${bottom} ${right},${bottom} ${apexX},${top}`}
          fill="#bae6fd"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {isRight ? (
          <rect x={left} y={bottom - 14} width="14" height="14" fill="none" stroke="#0f172a" strokeWidth="2.2" />
        ) : (
          animStage >= 2 && (
            <>
              <line x1={apexX} y1={top} x2={apexX} y2={bottom} stroke="#dc2626" strokeWidth="2.4" strokeDasharray="5 4" />
              <rect x={apexX} y={bottom - 12} width="12" height="12" fill="none" stroke="#dc2626" strokeWidth="2" />
            </>
          )
        )}

        {/* Base label */}
        <rect x={(left + right) / 2 - 48} y={bottom + 10} width="96" height="24" rx="10" fill="#fff" stroke="#0f172a" strokeWidth="1.8" />
        <text x={(left + right) / 2} y={bottom + 26} textAnchor="middle" className="fill-slate-950 font-sans text-xs font-extrabold">
          {widthLabel}
        </text>

        {/* Height label */}
        <rect
          x={isRight ? left - 88 : apexX + 8}
          y={(top + bottom) / 2 - 12}
          width="78"
          height="24"
          rx="8"
          fill="#fef2f2"
          stroke="#dc2626"
          strokeWidth="1.8"
        />
        <text
          x={isRight ? left - 49 : apexX + 47}
          y={(top + bottom) / 2 + 4}
          textAnchor="middle"
          className="fill-rose-800 font-sans text-xs font-extrabold"
        >
          {heightLabel}
        </text>

        {isRight && animStage >= 2 && (
          <g>
            <rect x={(left + right) / 2 + 18} y={(top + bottom) / 2 - 22} width="74" height="24" rx="8" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
            <text x={(left + right) / 2 + 55} y={(top + bottom) / 2 - 6} textAnchor="middle" className="fill-slate-950 font-sans text-xs font-extrabold">
              {hypLabel}
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (spec.preset === 'parallelogram') {
    const slant = 48;
    const pLeft = left - slant / 2;
    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        <polygon
          points={`${pLeft},${bottom} ${pLeft + boxW},${bottom} ${pLeft + boxW + slant},${top} ${pLeft + slant},${top}`}
          fill="#d9f99d"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {animStage >= 2 && (
          <>
            <line x1={pLeft + slant} y1={top} x2={pLeft + slant} y2={bottom} stroke="#dc2626" strokeWidth="2.5" strokeDasharray="5 4" />
            <rect x={pLeft + slant} y={bottom - 12} width="12" height="12" fill="none" stroke="#dc2626" strokeWidth="2" />
            <text x={pLeft + slant + 16} y={(top + bottom) / 2 + 4} className="fill-rose-800 font-sans text-xs font-extrabold">
              {heightLabel}
            </text>
          </>
        )}
        <rect x={pLeft + boxW / 2 - 48} y={bottom + 10} width="96" height="24" rx="10" fill="#fff" stroke="#0f172a" strokeWidth="1.8" />
        <text x={pLeft + boxW / 2} y={bottom + 26} textAnchor="middle" className="fill-slate-950 font-sans text-xs font-extrabold">
          {widthLabel}
        </text>
      </svg>
    );
  }

  if (spec.preset === 'trapezium') {
    const topW = boxW * Math.max(0.35, Math.min(0.85, (spec.topBase ?? rawW * 0.6) / Math.max(1, rawW)));
    const topLeft = left + (boxW - topW) / 2;
    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        <polygon
          points={`${left},${bottom} ${right},${bottom} ${topLeft + topW},${top} ${topLeft},${top}`}
          fill="#fde68a"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text x={(left + right) / 2} y={top - 10} textAnchor="middle" className="fill-slate-950 font-sans text-xs font-extrabold">
          a = {spec.topBase ?? Math.round(rawW * 0.6)} {unit}
        </text>
        <text x={(left + right) / 2} y={bottom + 22} textAnchor="middle" className="fill-slate-950 font-sans text-xs font-extrabold">
          {widthLabel}
        </text>
        {animStage >= 2 && (
          <>
            <line x1={topLeft} y1={top} x2={topLeft} y2={bottom} stroke="#dc2626" strokeWidth="2.4" strokeDasharray="5 4" />
            <rect x={topLeft} y={bottom - 12} width="12" height="12" fill="none" stroke="#dc2626" strokeWidth="2" />
            <text x={topLeft + 14} y={(top + bottom) / 2 + 4} className="fill-rose-800 font-sans text-xs font-extrabold">
              {heightLabel}
            </text>
          </>
        )}
      </svg>
    );
  }

  if (spec.preset === 'circle') {
    const rPx = 86;
    const radVal = spec.radius ?? rawW;
    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        <circle cx="240" cy="140" r={rPx} fill="#e0e7ff" stroke="#1d4ed8" strokeWidth="3.2" />
        <circle cx="240" cy="140" r="4" fill="#0f172a" />
        {animStage >= 2 && (
          <>
            <line x1="240" y1="140" x2={240 + rPx} y2="140" stroke="#dc2626" strokeWidth="2.8" />
            <circle cx={240 + rPx} cy="140" r="4" fill="#dc2626" />
            <rect x="258" y="112" width="76" height="22" rx="8" fill="#fff" stroke="#dc2626" strokeWidth="1.8" />
            <text x="296" y="127" textAnchor="middle" className="fill-rose-800 font-sans text-xs font-extrabold">
              j = {radVal} {unit}
            </text>
          </>
        )}
      </svg>
    );
  }

  // Angle preset
  const deg = Math.min(175, Math.max(5, spec.angleDeg ?? 55));
  const rad = (deg * Math.PI) / 180;
  const vx = 160;
  const vy = 205;
  const rayLen = 180;
  const ex = vx + Math.cos(rad) * rayLen;
  const ey = vy - Math.sin(rad) * rayLen;
  const arcR = 52;
  const ax = vx + Math.cos(rad) * arcR;
  const ay = vy - Math.sin(rad) * arcR;

  return (
    <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
      {animStage >= 2 && (
        <path
          d={`M ${vx + arcR} ${vy} A ${arcR} ${arcR} 0 ${deg > 180 ? 1 : 0} 0 ${ax} ${ay} L ${vx} ${vy} Z`}
          fill="rgba(192, 132, 252, 0.55)"
          stroke="#7c3aed"
          strokeWidth="2.2"
        />
      )}
      <line x1={vx} y1={vy} x2={vx + rayLen} y2={vy} stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
      <line x1={vx} y1={vy} x2={ex} y2={ey} stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx={vx} cy={vy} r="5" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
      {animStage >= 2 && (
        <text
          x={vx + Math.cos(rad / 2) * (arcR + 28)}
          y={vy - Math.sin(rad / 2) * (arcR + 28) + 4}
          textAnchor="middle"
          className="fill-violet-950 font-sans text-sm font-black"
        >
          {deg}°
        </text>
      )}
    </svg>
  );
};

/* ============================================================================
 * 2. NUMBER LINE RENDERER
 * ============================================================================ */
const NumberLineBoardSvg: React.FC<{ spec: NumberLineSpec; animStage: number }> = ({
  spec,
  animStage,
}) => {
  const min = spec.min;
  const max = spec.max;
  const span = Math.max(1, max - min);
  const rawStep = spec.step && spec.step > 0 ? spec.step : span > 16 ? 2 : 1;
  const ticks: number[] = [];
  for (let v = min; v <= max + 0.0001; v += rawStep) {
    ticks.push(Number(v.toFixed(2)));
  }

  const xLeft = 48;
  const xRight = 432;
  const yBase = 165;
  const toX = (val: number) => {
    const clamped = Math.max(min - 0.3, Math.min(max + 0.3, val));
    return xLeft + ((clamped - min) / span) * (xRight - xLeft);
  };

  return (
    <svg viewBox="0 0 480 250" className="w-full h-auto max-h-[280px]">
      {/* Inequality ray if provided */}
      {spec.inequality && animStage >= 2 && (() => {
        const { value, operator } = spec.inequality;
        const px = toX(value);
        const goRight = operator === '>' || operator === '>=';
        const solid = operator === '>=' || operator === '<=';
        const endX = goRight ? xRight + 16 : xLeft - 16;
        return (
          <g>
            <line x1={px} y1={yBase} x2={endX} y2={yBase} stroke="#ec4899" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
            <circle
              cx={px}
              cy={yBase}
              r="7.5"
              fill={solid ? '#db2777' : '#ffffff'}
              stroke="#9d174d"
              strokeWidth="3"
            />
            <rect x={px - 36} y={yBase - 42} width="72" height="24" rx="8" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.8" />
            <text x={px} y={yBase - 26} textAnchor="middle" className="fill-pink-900 font-mono text-xs font-bold">
              x {operator.replace('<=', '≤').replace('>=', '≥')} {value}
            </text>
          </g>
        );
      })()}

      {/* Main axis */}
      <line x1={xLeft - 18} y1={yBase} x2={xRight + 18} y2={yBase} stroke="#0f172a" strokeWidth="3" />
      <polygon points={`${xLeft - 26},${yBase} ${xLeft - 14},${yBase - 6} ${xLeft - 14},${yBase + 6}`} fill="#0f172a" />
      <polygon points={`${xRight + 26},${yBase} ${xRight + 14},${yBase - 6} ${xRight + 14},${yBase + 6}`} fill="#0f172a" />

      {/* Ticks */}
      {ticks.map((t) => {
        const x = toX(t);
        const isZero = Math.abs(t) < 0.0001;
        return (
          <g key={t}>
            <line
              x1={x}
              y1={isZero ? yBase - 12 : yBase - 8}
              x2={x}
              y2={isZero ? yBase + 12 : yBase + 8}
              stroke={isZero ? '#2563eb' : '#0f172a'}
              strokeWidth={isZero ? 2.8 : 2}
            />
            <text
              x={x}
              y={yBase + 28}
              textAnchor="middle"
              className={`font-mono text-xs font-bold ${isZero ? 'fill-blue-700' : 'fill-slate-900'}`}
            >
              {t}
            </text>
          </g>
        );
      })}

      {/* Jumps */}
      {animStage >= 2 &&
        (spec.jumps ?? []).map((j, idx) => {
          const sx = toX(j.from);
          const ex = toX(j.to);
          const midX = (sx + ex) / 2;
          const arcH = Math.min(82, 34 + Math.abs(ex - sx) * 0.25) + idx * 14;
          const color = j.color || (j.to >= j.from ? '#2563eb' : '#dc2626');
          return (
            <g key={idx}>
              <path
                d={`M ${sx} ${yBase - 8} Q ${midX} ${yBase - arcH} ${ex} ${yBase - 10}`}
                fill="none"
                stroke={color}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx={ex} cy={yBase - 8} r="4" fill={color} />
              {j.label && (
                <>
                  <rect
                    x={midX - 28}
                    y={yBase - arcH / 2 - 22}
                    width="56"
                    height="20"
                    rx="10"
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <text
                    x={midX}
                    y={yBase - arcH / 2 - 9}
                    textAnchor="middle"
                    className="fill-white font-mono text-[11px] font-bold"
                  >
                    {j.label}
                  </text>
                </>
              )}
            </g>
          );
        })}

      {/* Highlighted points */}
      {(spec.points ?? []).map((p, idx) => {
        const px = toX(p.value);
        const col = p.color || PALETTE[idx % PALETTE.length];
        return (
          <g key={idx}>
            <circle cx={px} cy={yBase} r="7" fill={col} stroke="#0f172a" strokeWidth="2.2" />
            {p.label && (
              <text x={px} y={yBase + 46} textAnchor="middle" fill={col} className="font-sans text-xs font-extrabold">
                {p.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

/* ============================================================================
 * 3. CARTESIAN COORDINATE GRAPH RENDERER
 * ============================================================================ */
const GraphBoardSvg: React.FC<{ spec: GraphSpec; animStage: number }> = ({ spec, animStage }) => {
  const xMin = spec.xMin ?? -6;
  const xMax = spec.xMax ?? 6;
  const yMin = spec.yMin ?? -6;
  const yMax = spec.yMax ?? 6;

  const padL = 48;
  const padR = 32;
  const padT = 22;
  const padB = 34;
  const plotW = 480 - padL - padR;
  const plotH = 290 - padT - padB;

  const toPxX = (x: number) => padL + ((x - xMin) / Math.max(0.001, xMax - xMin)) * plotW;
  const toPxY = (y: number) => padT + ((yMax - y) / Math.max(0.001, yMax - yMin)) * plotH;

  const zeroX = toPxX(0);
  const zeroY = toPxY(0);

  const xStep = xMax - xMin > 14 ? 2 : 1;
  const yStep = yMax - yMin > 14 ? 2 : 1;

  const xTicks: number[] = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += xStep) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += yStep) yTicks.push(y);

  const pts = spec.points ?? [];
  const connectedPts = pts.filter((p) => p.connect !== false);

  return (
    <svg viewBox="0 0 480 290" className="w-full h-auto max-h-[300px]">
      <defs>
        <clipPath id="graphPlotClip">
          <rect x={padL} y={padT} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {/* Grid lines */}
      {xTicks.map((x) => (
        <line key={`gx-${x}`} x1={toPxX(x)} y1={padT} x2={toPxX(x)} y2={padT + plotH} stroke="#cbd5e1" strokeWidth="1" />
      ))}
      {yTicks.map((y) => (
        <line key={`gy-${y}`} x1={padL} y1={toPxY(y)} x2={padL + plotW} y2={toPxY(y)} stroke="#cbd5e1" strokeWidth="1" />
      ))}

      {/* X & Y Axes */}
      {yMin <= 0 && yMax >= 0 && (
        <>
          <line x1={padL} y1={zeroY} x2={padL + plotW} y2={zeroY} stroke="#0f172a" strokeWidth="2.2" />
          <text x={padL + plotW + 10} y={zeroY + 4} className="fill-slate-950 font-sans text-xs font-extrabold italic">
            x
          </text>
        </>
      )}
      {xMin <= 0 && xMax >= 0 && (
        <>
          <line x1={zeroX} y1={padT} x2={zeroX} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.2" />
          <text x={zeroX - 10} y={padT - 6} className="fill-slate-950 font-sans text-xs font-extrabold italic">
            y
          </text>
        </>
      )}

      {/* Axis labels */}
      {xTicks
        .filter((x) => x !== 0)
        .map((x) => (
          <text
            key={`tx-${x}`}
            x={toPxX(x)}
            y={yMin <= 0 && yMax >= 0 ? zeroY + 14 : padT + plotH + 14}
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[10px] font-semibold"
          >
            {x}
          </text>
        ))}
      {yTicks
        .filter((y) => y !== 0)
        .map((y) => (
          <text
            key={`ty-${y}`}
            x={xMin <= 0 && xMax >= 0 ? zeroX - 8 : padL - 8}
            y={toPxY(y) + 3}
            textAnchor="end"
            className="fill-slate-600 font-mono text-[10px] font-semibold"
          >
            {y}
          </text>
        ))}

      {/* Linear lines y = mx + c */}
      {animStage >= 2 && (
        <g clipPath="url(#graphPlotClip)">
          {(spec.lines ?? []).map((ln, idx) => {
            const color = ln.color || PALETTE[idx % PALETTE.length];
            const y1 = ln.slope * xMin + ln.intercept;
            const y2 = ln.slope * xMax + ln.intercept;
            return (
              <line
                key={idx}
                x1={toPxX(xMin)}
                y1={toPxY(y1)}
                x2={toPxX(xMax)}
                y2={toPxY(y2)}
                stroke={color}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            );
          })}

          {connectedPts.length >= 2 && (
            <polyline
              fill="none"
              stroke="#7c3aed"
              strokeWidth="2.8"
              points={connectedPts.map((p) => `${toPxX(p.x)},${toPxY(p.y)}`).join(' ')}
            />
          )}
        </g>
      )}

      {/* Line equation pills */}
      {animStage >= 2 &&
        (spec.lines ?? []).map((ln, idx) => {
          const color = ln.color || PALETTE[idx % PALETTE.length];
          const text = ln.label || `y = ${ln.slope}x + ${ln.intercept}`;
          return (
            <g key={`lbl-${idx}`}>
              <rect x={padL + 8} y={padT + 8 + idx * 24} width="120" height="20" rx="6" fill="#ffffff" stroke={color} strokeWidth="1.8" />
              <text x={padL + 16} y={padT + 22 + idx * 24} fill={color} className="font-mono text-[11px] font-bold">
                {text}
              </text>
            </g>
          );
        })}

      {/* Plotted points */}
      {animStage >= 2 &&
        pts.map((pt, idx) => {
          const cx = toPxX(pt.x);
          const cy = toPxY(pt.y);
          const color = pt.color || '#ef4444';
          return (
            <g key={`pt-${idx}`}>
              <circle cx={cx} cy={cy} r="5.5" fill={color} stroke="#0f172a" strokeWidth="1.8" />
              <text x={cx + 8} y={cy - 6} className="fill-slate-950 font-mono text-[10px] font-bold">
                {pt.label || `(${pt.x}, ${pt.y})`}
              </text>
            </g>
          );
        })}
    </svg>
  );
};

/* ============================================================================
 * 4. CHART RENDERER (Bar, Line, Pie)
 * ============================================================================ */
const ChartBoardSvg: React.FC<{ spec: ChartSpec; animStage: number }> = ({ spec, animStage }) => {
  const data = spec.data.length > 0 ? spec.data : [{ label: 'Data', value: 1 }];

  if (spec.chartType === 'pie') {
    const total = Math.max(
      1,
      data.reduce((sum, d) => sum + Math.max(0, d.value), 0)
    );
    const cx = 155;
    const cy = 140;
    const r = 98;
    let currentAngle = -Math.PI / 2;

    return (
      <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
        {data.map((d, idx) => {
          const sliceAngle = (Math.max(0, d.value) / total) * Math.PI * 2;
          const endAngle = currentAngle + sliceAngle;
          const x1 = cx + r * Math.cos(currentAngle);
          const y1 = cy + r * Math.sin(currentAngle);
          const x2 = cx + r * Math.cos(endAngle);
          const y2 = cy + r * Math.sin(endAngle);
          const largeArc = sliceAngle > Math.PI ? 1 : 0;
          const path =
            data.length === 1
              ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
              : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          const midAngle = currentAngle + sliceAngle / 2;
          const pct = Math.round((d.value / total) * 100);
          currentAngle = endAngle;
          const color = d.color || PALETTE[idx % PALETTE.length];

          return (
            <g key={idx}>
              <path
                d={path}
                fill={color}
                stroke="#0f172a"
                strokeWidth="2.2"
                style={{
                  opacity: animStage >= 2 || idx === 0 ? 1 : 0.25,
                  transition: 'opacity 300ms ease',
                }}
              />
              {pct >= 7 && (
                <text
                  x={cx + r * 0.62 * Math.cos(midAngle)}
                  y={cy + r * 0.62 * Math.sin(midAngle) + 4}
                  textAnchor="middle"
                  className="fill-white font-sans text-xs font-black"
                >
                  {pct}%
                </text>
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g transform="translate(288, 42)">
          {data.map((d, idx) => {
            const color = d.color || PALETTE[idx % PALETTE.length];
            const pct = Math.round((d.value / total) * 100);
            return (
              <g key={idx} transform={`translate(0, ${idx * 28})`}>
                <rect x="0" y="0" width="16" height="16" rx="4" fill={color} stroke="#0f172a" strokeWidth="1.6" />
                <text x="24" y="13" className="fill-slate-900 font-sans text-xs font-bold">
                  {d.label}: {d.value} ({pct}%)
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

  const padL = 56;
  const padR = 26;
  const padT = 26;
  const padB = 52;
  const plotW = 480 - padL - padR;
  const plotH = 280 - padT - padB;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <svg viewBox="0 0 480 280" className="w-full h-auto max-h-[300px]">
      {/* Horizontal grid */}
      {[0.25, 0.5, 0.75, 1].map((f) => {
        const y = padT + plotH * (1 - f);
        return (
          <g key={f}>
            <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
            <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-600 font-mono text-[10px] font-semibold">
              {Math.round(maxVal * f)}
            </text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.4" />
      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#0f172a" strokeWidth="2.4" />

      {spec.chartType === 'bar' ? (
        data.map((d, idx) => {
          const slotW = plotW / data.length;
          const barW = Math.min(48, slotW * 0.62);
          const x = padL + idx * slotW + (slotW - barW) / 2;
          const fullH = (d.value / maxVal) * plotH;
          const curH = animStage >= 2 ? fullH : fullH * 0.15;
          const y = padT + plotH - curH;
          const color = d.color || PALETTE[idx % PALETTE.length];
          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={curH}
                rx="4"
                fill={color}
                stroke="#0f172a"
                strokeWidth="2"
                style={{ transition: 'all 350ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
              <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="fill-slate-950 font-mono text-xs font-bold">
                {d.value}
              </text>
              <text x={x + barW / 2} y={padT + plotH + 18} textAnchor="middle" className="fill-slate-800 font-sans text-[11px] font-bold">
                {d.label}
              </text>
            </g>
          );
        })
      ) : (
        <>
          {animStage >= 2 && (
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={data
                .map((d, idx) => {
                  const x = padL + ((idx + 0.5) / data.length) * plotW;
                  const y = padT + plotH - (d.value / maxVal) * plotH;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          )}
          {data.map((d, idx) => {
            const x = padL + ((idx + 0.5) / data.length) * plotW;
            const y = padT + plotH - (d.value / maxVal) * plotH;
            return (
              <g key={idx}>
                <circle cx={x} cy={y} r="6" fill={d.color || '#f59e0b'} stroke="#0f172a" strokeWidth="2" />
                <text x={x} y={y - 10} textAnchor="middle" className="fill-slate-950 font-mono text-xs font-bold">
                  {d.value}
                </text>
                <text x={x} y={padT + plotH + 18} textAnchor="middle" className="fill-slate-800 font-sans text-[11px] font-bold">
                  {d.label}
                </text>
              </g>
            );
          })}
        </>
      )}

      {spec.xLabel && (
        <text x={padL + plotW / 2} y={272} textAnchor="middle" className="fill-slate-700 font-sans text-xs font-bold">
          {spec.xLabel}
        </text>
      )}
      {spec.yLabel && (
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
          className="fill-slate-700 font-sans text-xs font-bold"
        >
          {spec.yLabel}
        </text>
      )}
    </svg>
  );
};

/* ============================================================================
 * 5. VENN DIAGRAM RENDERER
 * ============================================================================ */
const VennBoardSvg: React.FC<{ spec: VennSpec }> = ({ spec }) => {
  const shade = spec.shade || 'none';
  return (
    <svg viewBox="0 0 480 270" className="w-full h-auto max-h-[290px]">
      <defs>
        <clipPath id="vennClipA">
          <circle cx="195" cy="142" r="88" />
        </clipPath>
      </defs>

      {/* Universal set box */}
      <rect x="34" y="18" width="412" height="236" rx="12" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" />
      <text x="48" y="42" className="fill-slate-900 font-sans text-sm font-black italic">
        ξ
      </text>

      {/* Set A & B fills */}
      <circle
        cx="195"
        cy="142"
        r="88"
        fill={shade === 'union' || shade === 'onlyA' ? 'rgba(56, 189, 248, 0.45)' : 'rgba(186, 230, 253, 0.35)'}
        stroke="#0f172a"
        strokeWidth="2.5"
      />
      <circle
        cx="285"
        cy="142"
        r="88"
        fill={shade === 'union' || shade === 'onlyB' ? 'rgba(244, 114, 182, 0.45)' : 'rgba(251, 207, 232, 0.35)'}
        stroke="#0f172a"
        strokeWidth="2.5"
      />

      {shade === 'intersection' && (
        <circle cx="285" cy="142" r="88" clipPath="url(#vennClipA)" fill="rgba(168, 85, 247, 0.55)" />
      )}

      {/* Re-stroke circles for crisp outlines */}
      <circle cx="195" cy="142" r="88" fill="none" stroke="#0f172a" strokeWidth="2.5" />
      <circle cx="285" cy="142" r="88" fill="none" stroke="#0f172a" strokeWidth="2.5" />

      {/* Labels */}
      <text x="128" y="64" textAnchor="middle" className="fill-blue-900 font-display text-base font-extrabold">
        {spec.setALabel || 'A'}
      </text>
      <text x="352" y="64" textAnchor="middle" className="fill-pink-900 font-display text-base font-extrabold">
        {spec.setBLabel || 'B'}
      </text>

      {/* Elements */}
      <text x="148" y="138" textAnchor="middle" className="fill-slate-950 font-mono text-xs font-bold">
        {(spec.onlyA ?? []).join(', ')}
      </text>
      <text x="240" y="142" textAnchor="middle" className="fill-slate-950 font-mono text-xs font-bold">
        {(spec.both ?? []).join(', ')}
      </text>
      <text x="332" y="138" textAnchor="middle" className="fill-slate-950 font-mono text-xs font-bold">
        {(spec.onlyB ?? []).join(', ')}
      </text>
      {(spec.outside ?? []).length > 0 && (
        <text x="412" y="238" textAnchor="end" className="fill-slate-700 font-mono text-xs font-bold">
          {(spec.outside ?? []).join(', ')}
        </text>
      )}
    </svg>
  );
};

/* ============================================================================
 * POPUP MODAL CONTAINER (with Human-Teacher Step-by-Step Playback Controls)
 * ============================================================================ */
function resolveTimelineSteps(drawing: WhiteboardDrawingSpec): AnimatedStep[] | null {
  if (drawing.mode === 'animated-steps' && drawing.timelineSteps && drawing.timelineSteps.length > 0) {
    return drawing.timelineSteps;
  }
  if (drawing.mode === 'geometry' && drawing.geometry?.preset === 'pyramid') {
    return buildPyramidTimelineSteps(drawing.geometry);
  }
  if (drawing.mode === '3d' && drawing.object3d?.shape === 'pyramid') {
    return buildPyramidTimelineSteps({
      preset: 'pyramid',
      width: drawing.object3d.width ?? 6,
      depth: drawing.object3d.depth ?? drawing.object3d.width ?? 6,
      height: drawing.object3d.height ?? 8,
      unit: drawing.object3d.unit || 'cm',
    });
  }
  if (
    drawing.mode === 'geometry' &&
    drawing.geometry?.preset === 'custom' &&
    drawing.geometry.elements &&
    drawing.geometry.elements.length > 0
  ) {
    if (drawing.timelineSteps && drawing.timelineSteps.length > 0) {
      return drawing.timelineSteps;
    }
    const els = drawing.geometry.elements;
    const chunkSize = Math.max(1, Math.ceil(els.length / Math.min(4, els.length)));
    const chunks: AnimatedStep[] = [];
    for (let i = 0; i < els.length; i += chunkSize) {
      const idx = chunks.length;
      chunks.push({
        caption: drawing.steps?.[idx] || `Langkah ${idx + 1}: Lukis bahagian rajah`,
        durationMs: 1200,
        elements: els.slice(i, i + chunkSize),
      });
    }
    return chunks;
  }
  return null;
}

export const MathWhiteboardModal: React.FC<MathWhiteboardModalProps> = ({
  drawing,
  isMinimized,
  hasChatDrawerOpen,
  onToggleMinimize,
  onClose,
}) => {
  const timelineSteps = useMemo(() => (drawing ? resolveTimelineSteps(drawing) : null), [drawing]);
  const totalSteps = timelineSteps ? timelineSteps.length : 3;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<0.75 | 1 | 1.5>(1);
  const [force3DView, setForce3DView] = useState<boolean | null>(null);
  const rafRef = useRef<number | null>(null);

  const canSwitchPyramid3D =
    (drawing?.mode === 'geometry' && drawing.geometry?.preset === 'pyramid') ||
    (drawing?.mode === '3d' && drawing.object3d?.shape === 'pyramid');

  const effective3DSpec: Object3DSpec | null = useMemo(() => {
    if (!drawing) return null;
    if (drawing.mode === '3d' && drawing.object3d) {
      return drawing.object3d;
    }
    if (canSwitchPyramid3D && drawing.geometry) {
      return {
        shape: 'pyramid',
        width: drawing.geometry.width ?? 6,
        depth: drawing.geometry.depth ?? drawing.geometry.width ?? 6,
        height: drawing.geometry.height ?? 8,
        unit: drawing.geometry.unit || 'cm',
        transparentFaces: true,
        showHeightLine: true,
        autoRotate: false,
      };
    }
    return null;
  }, [drawing, canSwitchPyramid3D]);

  const is3DActive =
    drawing?.mode === '3d'
      ? force3DView !== false
      : Boolean(canSwitchPyramid3D && force3DView === true);

  // Reset playback whenever a new drawing arrives
  useEffect(() => {
    if (!drawing) return;
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPlaying(true);
    setForce3DView(null);
  }, [drawing]);

  // Smooth 60fps stroke animation for step-by-step teacher drawings & preset stages
  useEffect(() => {
    if (!drawing || !isPlaying || is3DActive) return;

    const currentDuration =
      timelineSteps && timelineSteps[currentStepIndex]
        ? (timelineSteps[currentStepIndex].durationMs ?? 1250) / speedMultiplier
        : 650 / speedMultiplier;

    const startTime = performance.now() - stepProgress * currentDuration;
    let pauseTimer: number | null = null;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const nextProgress = Math.min(1, elapsed / currentDuration);
      setStepProgress(nextProgress);

      if (nextProgress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else if (currentStepIndex < totalSteps - 1) {
        pauseTimer = window.setTimeout(() => {
          if (cancelled) return;
          setCurrentStepIndex((idx) => Math.min(totalSteps - 1, idx + 1));
          setStepProgress(0);
        }, Math.round(360 / speedMultiplier));
      } else {
        setIsPlaying(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (pauseTimer !== null) clearTimeout(pauseTimer);
    };
  }, [drawing, isPlaying, is3DActive, currentStepIndex, totalSteps, speedMultiplier, timelineSteps]);

  if (!drawing) return null;

  const replayAnimation = () => {
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPlaying(true);
  };

  const jumpToFullDrawing = () => {
    setIsPlaying(false);
    setCurrentStepIndex(totalSteps - 1);
    setStepProgress(1);
  };

  const goToStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(totalSteps - 1, idx));
    setCurrentStepIndex(clamped);
    setStepProgress(0);
    setIsPlaying(true);
  };

  const togglePlayPause = () => {
    if (!isPlaying && currentStepIndex === totalSteps - 1 && stepProgress >= 0.99) {
      replayAnimation();
      return;
    }
    setIsPlaying((p) => !p);
  };

  const cycleSpeed = () => {
    setSpeedMultiplier((s) => (s === 1 ? 1.5 : s === 1.5 ? 0.75 : 1));
  };

  const legacyAnimStage = timelineSteps ? 3 : currentStepIndex + 1;
  const activeStepCaption = timelineSteps
    ? timelineSteps[currentStepIndex]?.caption
    : drawing.steps?.[currentStepIndex] ||
      drawing.subtitle ||
      'Lukisan visual langkah demi langkah oleh Guru Matematik Digital';

  if (isMinimized) {
    return (
      <div className="fixed bottom-5 left-5 z-[60]">
        <button
          type="button"
          onClick={() => onToggleMinimize(false)}
          className="comic-button inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-white hover:bg-yellow-50 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-amber-300 border-2 border-slate-950 inline-flex items-center justify-center shrink-0">
            <PenTool className="w-3.5 h-3.5 text-slate-950" />
          </span>
          <span className="max-w-[200px] truncate">{drawing.title}</span>
          <Maximize2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[60] pointer-events-none flex items-center justify-center p-4 ${
        hasChatDrawerOpen ? 'lg:pr-[34rem]' : ''
      }`}
    >
      <div
        role="dialog"
        aria-modal="false"
        aria-label={`Papan Putih Matematik: ${drawing.title}`}
        className="pointer-events-auto w-full max-w-2xl bg-white comic-panel rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Top Bar */}
        <div className="px-4 sm:px-5 py-3 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-300 border-b-2 border-slate-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={CIKGU_AVATAR}
              alt="Cikgu Matematik Digital"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover object-top border-2 border-slate-950 bg-sky-100 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide bg-slate-950 text-yellow-300 rounded-md">
                  {MODE_LABELS[drawing.mode]}
                </span>
                <span className="text-[11px] font-bold text-slate-800 hidden sm:inline">
                  Papan Putih Cikgu
                </span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-950 truncate leading-tight">
                {drawing.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canSwitchPyramid3D && (
              <button
                type="button"
                onClick={() => setForce3DView((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 border-slate-950 text-xs font-bold cursor-pointer ${
                  is3DActive
                    ? 'bg-violet-600 text-white hover:bg-violet-700'
                    : 'bg-sky-100 text-slate-950 hover:bg-sky-200'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>{is3DActive ? 'Animasi 2D' : 'Pusing 3D'}</span>
              </button>
            )}

            {!is3DActive && (
              <button
                type="button"
                onClick={replayAnimation}
                title="Lukis Semula dari Langkah 1"
                aria-label="Lukis Semula"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border-2 border-slate-950 text-xs font-bold text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ulang</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleMinimize(true)}
              title="Kecilkan Papan Putih"
              aria-label="Kecilkan Papan Putih"
              className="p-1.5 rounded-lg bg-white hover:bg-slate-50 border-2 border-slate-950 text-slate-900 cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Tutup Papan Putih"
              aria-label="Tutup Papan Putih"
              className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 border-2 border-slate-950 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Step Caption & Interactive Playback Toolbar (hidden in 3D view) */}
        {is3DActive ? (
          <div className="px-4 sm:px-5 py-2 bg-sky-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
            <p className="font-semibold text-slate-700">
              {drawing.subtitle || 'Seret dengan tetikus atau jari untuk pusing kiri, kanan, atas & bawah.'}
            </p>
          </div>
        ) : (
          <div className="px-4 sm:px-5 py-2.5 bg-sky-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="px-2 py-0.5 rounded-md bg-blue-700 text-white font-mono text-[11px] font-bold shrink-0">
                Langkah {currentStepIndex + 1}/{totalSteps}
              </span>
              <p className="font-semibold text-slate-800 truncate sm:whitespace-normal">
                {activeStepCaption}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => goToStep(currentStepIndex - 1)}
                disabled={currentStepIndex === 0}
                title="Langkah Sebelumnya"
                aria-label="Langkah Sebelumnya"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                title={isPlaying ? 'Jeda Animasi' : 'Mainkan Animasi'}
                aria-label={isPlaying ? 'Jeda Animasi' : 'Mainkan Animasi'}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Jeda' : 'Main'}</span>
              </button>

              <button
                type="button"
                onClick={() => goToStep(currentStepIndex + 1)}
                disabled={currentStepIndex >= totalSteps - 1}
                title="Langkah Seterusnya"
                aria-label="Langkah Seterusnya"
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={cycleSpeed}
                title="Tukar Kelajuan Lukisan"
                className="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 font-mono text-[11px] font-bold text-slate-800 cursor-pointer"
              >
                {speedMultiplier}×
              </button>

              {(currentStepIndex < totalSteps - 1 || stepProgress < 1) && (
                <button
                  type="button"
                  onClick={jumpToFullDrawing}
                  className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline pl-1 cursor-pointer"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>Papar Penuh</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Drawing Canvas Area */}
        <div className="p-4 sm:p-5 bg-math-grid overflow-y-auto space-y-4">
          {is3DActive && effective3DSpec ? (
            <ThreeDWhiteboardCanvas spec={effective3DSpec} />
          ) : (
            <div className="bg-white rounded-2xl border-2 border-slate-950 p-3 sm:p-4 flex flex-col items-center justify-center shadow-[0_3px_0_#0f172a]">
              {timelineSteps ? (
                <AnimatedElementsBoardSvg
                  steps={timelineSteps}
                  activeStepIndex={currentStepIndex}
                  stepProgress={stepProgress}
                />
              ) : (
                <>
                  {drawing.mode === 'geometry' && drawing.geometry && (
                    <GeometryBoardSvg spec={drawing.geometry} animStage={legacyAnimStage} />
                  )}
                  {drawing.mode === 'number-line' && drawing.numberLine && (
                    <NumberLineBoardSvg spec={drawing.numberLine} animStage={legacyAnimStage} />
                  )}
                  {drawing.mode === 'graph' && drawing.graph && (
                    <GraphBoardSvg spec={drawing.graph} animStage={legacyAnimStage} />
                  )}
                  {drawing.mode === 'chart' && drawing.chart && (
                    <ChartBoardSvg spec={drawing.chart} animStage={legacyAnimStage} />
                  )}
                  {drawing.mode === 'venn' && drawing.venn && (
                    <VennBoardSvg spec={drawing.venn} />
                  )}
                </>
              )}

              {/* Step progress dots */}
              <div className="mt-2 flex items-center gap-1.5">
                {Array.from({ length: totalSteps }).map((_, idx) => {
                  const isDone = idx < currentStepIndex || (idx === currentStepIndex && stepProgress >= 0.99);
                  const isActive = idx === currentStepIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => goToStep(idx)}
                      aria-label={`Pergi ke langkah ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        isActive
                          ? 'w-7 bg-blue-700'
                          : isDone
                          ? 'w-3 bg-emerald-500'
                          : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Formula Pill */}
          {drawing.formula && (
            <div className="bg-yellow-100 border-2 border-slate-950 rounded-2xl px-4 py-2.5 text-center">
              <MathFormula latex={drawing.formula} displayMode />
            </div>
          )}

          {/* Interactive Step-by-Step Teacher Notes (or static notes in 3D mode) */}
          {(timelineSteps || (drawing.steps && drawing.steps.length > 0)) && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-slate-900">
                {is3DActive
                  ? 'Nota Penerangan Cikgu:'
                  : 'Langkah Lukisan Cikgu (Klik mana-mana langkah untuk lihat semula):'}
              </p>
              <ol className="space-y-1.5">
                {(is3DActive && drawing.steps && drawing.steps.length > 0
                  ? drawing.steps
                  : timelineSteps
                  ? timelineSteps.map((s) => s.caption)
                  : drawing.steps ?? []
                ).map((step, i) => {
                  if (is3DActive) {
                    return (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 p-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 leading-relaxed"
                      >
                        <span className="w-5 h-5 rounded-full bg-blue-700 text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="flex-1">
                          <MathText text={step} />
                        </div>
                      </li>
                    );
                  }
                  const isActive = i === currentStepIndex;
                  const isDone = i < currentStepIndex || (i === currentStepIndex && stepProgress >= 0.99);
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => goToStep(i)}
                        className={`w-full text-left flex items-start gap-2.5 p-2 rounded-xl border text-xs leading-relaxed transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-sky-50 border-blue-600 text-slate-950 font-semibold'
                            : isDone
                            ? 'bg-emerald-50/60 border-emerald-200 text-slate-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {isDone && !isActive ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <span
                            className={`w-5 h-5 rounded-full text-[10px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5 ${
                              isActive ? 'bg-blue-700 text-white' : 'bg-slate-300 text-slate-800'
                            }`}
                          >
                            {i + 1}
                          </span>
                        )}
                        <div className="flex-1">
                          <MathText text={step} />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
