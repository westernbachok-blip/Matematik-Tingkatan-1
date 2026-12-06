import { Type, type FunctionDeclaration } from '@google/genai';
import type {
  AnimatedStep,
  ChartSpec,
  CustomDrawingElement,
  GeometryPreset,
  GeometrySpec,
  GraphSpec,
  NumberLineSpec,
  Object3DSpec,
  Shape3DKind,
  VennSpec,
  WhiteboardDrawingSpec,
  WhiteboardMode,
} from '../src/types/whiteboard.ts';

export type LessonSection =
  | 'kefahaman'
  | 'penerokaan'
  | 'contoh'
  | 'aplikasi'
  | 'rumusan'
  | 'latihan';

export type MainPageTarget = 'utama' | 'kandungan' | 'kemajuan';

export type TeacherNavigationAction =
  | {
      kind: 'lesson';
      babNumber?: number;
      section?: LessonSection;
      label: string;
    }
  | {
      kind: 'page';
      page: MainPageTarget;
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

export const KSSM_CHAPTER_INDEX: Array<{
  bab: number;
  titleMs: string;
  titleEn: string;
}> = [
  { bab: 1, titleMs: 'Nombor Nisbah', titleEn: 'Rational Numbers & Integers' },
  { bab: 2, titleMs: 'Faktor dan Gandaan', titleEn: 'Factors and Multiples (HCF & LCM)' },
  {
    bab: 3,
    titleMs: 'Kuasa Dua, Punca Kuasa Dua, Kuasa Tiga dan Punca Kuasa Tiga',
    titleEn: 'Squares, Square Roots, Cubes and Cube Roots',
  },
  { bab: 4, titleMs: 'Nisbah, Kadar dan Kadaran', titleEn: 'Ratios, Rates and Proportions' },
  { bab: 5, titleMs: 'Ungkapan Algebra', titleEn: 'Algebraic Expressions' },
  { bab: 6, titleMs: 'Persamaan Linear', titleEn: 'Linear Equations' },
  { bab: 7, titleMs: 'Ketaksamaan Linear', titleEn: 'Linear Inequalities' },
  { bab: 8, titleMs: 'Garis dan Sudut', titleEn: 'Lines and Angles' },
  { bab: 9, titleMs: 'Poligon Asas', titleEn: 'Basic Polygons' },
  { bab: 10, titleMs: 'Perimeter dan Luas', titleEn: 'Perimeter and Area' },
  { bab: 11, titleMs: 'Pengenalan Set', titleEn: 'Introduction to Sets' },
  { bab: 12, titleMs: 'Pengendalian Data', titleEn: 'Data Handling' },
  { bab: 13, titleMs: 'Teorem Pythagoras', titleEn: "Pythagoras' Theorem" },
];

export const SECTION_LABELS: Record<LessonSection, string> = {
  kefahaman: 'Kefahaman',
  penerokaan: 'Penerokaan',
  contoh: 'Contoh',
  aplikasi: 'Aplikasi',
  rumusan: 'Rumusan Visual',
  latihan: 'Latihan',
};

const PAGE_LABELS: Record<MainPageTarget, string> = {
  utama: 'Utama',
  kandungan: 'Senarai Kandungan',
  kemajuan: 'Kemajuan',
};

export function normalizeSection(raw?: unknown): LessonSection | undefined {
  if (typeof raw !== 'string') return undefined;
  const s = raw.trim().toLowerCase();
  if (!s) return undefined;

  if (
    s.includes('kefahaman') ||
    s.includes('faham') ||
    s.includes('understand') ||
    s.includes('concept') ||
    s.includes('konsep') ||
    s.includes('komik') ||
    s.includes('comic')
  ) {
    return 'kefahaman';
  }
  if (
    s.includes('penerokaan') ||
    s.includes('teroka') ||
    s.includes('explor') ||
    s.includes('simulasi') ||
    s.includes('simul') ||
    s.includes('aktiviti') ||
    s.includes('lab')
  ) {
    return 'penerokaan';
  }
  if (s.includes('contoh') || s.includes('example') || s.includes('worked')) {
    return 'contoh';
  }
  if (s.includes('aplikasi') || s.includes('applikasi') || s.includes('applicat') || s.includes('real')) {
    return 'aplikasi';
  }
  if (
    s.includes('rumusan') ||
    s.includes('visual') ||
    s.includes('summary') ||
    s.includes('nota') ||
    s.includes('flashcard') ||
    s.includes('kad imbas')
  ) {
    return 'rumusan';
  }
  if (
    s.includes('latihan') ||
    s.includes('latih') ||
    s.includes('practice') ||
    s.includes('exercise') ||
    s.includes('quiz') ||
    s.includes('kuiz') ||
    s.includes('soalan')
  ) {
    return 'latihan';
  }
  return undefined;
}

export function normalizeBabNumber(raw?: unknown): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const n = Math.round(raw);
    return n >= 1 && n <= 13 ? n : undefined;
  }
  if (typeof raw === 'string') {
    const numMatch = raw.match(/\d+/);
    if (numMatch) {
      const n = Number(numMatch[0]);
      if (n >= 1 && n <= 13) return n;
    }
    const lower = raw.toLowerCase();
    const matched = KSSM_CHAPTER_INDEX.find(
      (c) =>
        lower.includes(c.titleMs.toLowerCase()) ||
        lower.includes(c.titleEn.toLowerCase())
    );
    if (matched) return matched.bab;
  }
  return undefined;
}

export const OPEN_LESSON_SECTION_TOOL: FunctionDeclaration = {
  name: 'open_lesson_section',
  description:
    'Open a KSSM Form 1 Mathematics lesson (Bab 1 to 13) and/or switch to a specific section tab (bahagian): kefahaman, penerokaan, contoh, aplikasi, rumusan (Rumusan Visual), or latihan. Call this immediately whenever the student asks to open, show, go to, or switch to a chapter/lesson or a bahagian/tab.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      babNumber: {
        type: Type.INTEGER,
        description:
          'Chapter number from 1 to 13 (Bab 1 to Bab 13). Omit this if the student only asks to switch bahagian/section inside the current lesson.',
      },
      section: {
        type: Type.STRING,
        description:
          'Section tab (bahagian) to open: "kefahaman", "penerokaan", "contoh", "aplikasi", "rumusan" (for Rumusan Visual), or "latihan".',
        enum: ['kefahaman', 'penerokaan', 'contoh', 'aplikasi', 'rumusan', 'latihan'],
      },
    },
  },
};

export const OPEN_MAIN_PAGE_TOOL: FunctionDeclaration = {
  name: 'open_main_page',
  description:
    'Navigate to a top-level page when the student asks to open the home page (utama), table of contents (senarai kandungan), or progress page (kemajuan).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      page: {
        type: Type.STRING,
        description: 'Top-level page ID: "utama", "kandungan", or "kemajuan".',
        enum: ['utama', 'kandungan', 'kemajuan'],
      },
    },
    required: ['page'],
  },
};

export const DRAW_WHITEBOARD_TOOL: FunctionDeclaration = {
  name: 'draw_whiteboard',
  description:
    'Open a Math Whiteboard popup on the student screen and draw an animated math diagram, geometry proof (such as a triangle inside a rectangle with height & width), number line, Cartesian coordinate graph, bar/line/pie chart, or Venn diagram. Call this whenever explaining visual math concepts or when the student asks you to draw, sketch, plot, or show a diagram, graph, number line, or chart.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      mode: {
        type: Type.STRING,
        description:
          'Which visual board to draw: "geometry", "number-line", "graph", "chart", "venn", "animated-steps" (step-by-step 2D stroke animation), or "3d" (interactive rotatable 3D object: rotate left/right/up/down).',
        enum: ['geometry', 'number-line', 'graph', 'chart', 'venn', 'animated-steps', '3d'],
      },
      title: {
        type: Type.STRING,
        description: 'Short header title for the popup drawing, e.g., "Cara Melukis Piramid Tegak".',
      },
      subtitle: {
        type: Type.STRING,
        description: 'Optional concise 1-line explanation under the title.',
      },
      formula: {
        type: Type.STRING,
        description: 'Optional LaTeX formula (without $ signs), e.g., "L = \\\\frac{1}{2} \\\\times b \\\\times h" or "y = 2x + 1".',
      },
      steps: {
        type: Type.ARRAY,
        description: 'Optional 2 to 5 short step-by-step captions explaining the drawing.',
        items: { type: Type.STRING },
      },
      geometry: {
        type: Type.OBJECT,
        description: 'Required when mode="geometry". Draws labeled geometric shapes (including animated 5-step 3D "pyramid" and "triangle-in-rectangle") or custom vector elements.',
        properties: {
          preset: {
            type: Type.STRING,
            description:
              'Shape preset: "pyramid" (animated 5-step human-teacher 3D pyramid), "triangle-in-rectangle" (rectangle width & height cut into triangle), "rectangle", "right-triangle", "triangle", "parallelogram", "trapezium", "circle", "angle", or "custom".',
            enum: [
              'pyramid',
              'triangle-in-rectangle',
              'rectangle',
              'right-triangle',
              'triangle',
              'parallelogram',
              'trapezium',
              'circle',
              'angle',
              'custom',
            ],
          },
          width: { type: Type.NUMBER, description: 'Numeric base/width value (e.g., 8).' },
          depth: { type: Type.NUMBER, description: 'Numeric base depth/length value for 3D pyramid (e.g., 6).' },
          height: { type: Type.NUMBER, description: 'Numeric height value (e.g., 5).' },
          topBase: { type: Type.NUMBER, description: 'Top parallel side for trapezium.' },
          radius: { type: Type.NUMBER, description: 'Radius for circle preset.' },
          angleDeg: { type: Type.NUMBER, description: 'Angle in degrees for angle preset (10 to 170).' },
          unit: { type: Type.STRING, description: 'Unit label, e.g., "cm" or "m".' },
          widthLabel: { type: Type.STRING, description: 'Custom label for width/base, e.g., "tapak (b) = 8 cm".' },
          depthLabel: { type: Type.STRING, description: 'Custom label for 3D pyramid depth, e.g., "lebar = 6 cm".' },
          heightLabel: { type: Type.STRING, description: 'Custom label for height, e.g., "tinggi (h) = 5 cm".' },
          hypotenuseLabel: { type: Type.STRING, description: 'Custom label for hypotenuse (c) on right triangle.' },
          showGrid: { type: Type.BOOLEAN, description: 'Show unit square grid inside rectangle/triangle.' },
          highlightTriangle: {
            type: Type.BOOLEAN,
            description: 'Highlight the split triangle inside triangle-in-rectangle.',
          },
          elements: {
            type: Type.ARRAY,
            description: 'Optional custom shapes on a 480x280 canvas when preset="custom".',
            items: {
              type: Type.OBJECT,
              properties: {
                kind: {
                  type: Type.STRING,
                  enum: ['rect', 'circle', 'line', 'triangle', 'text', 'arrow', 'point'],
                },
                x1: { type: Type.NUMBER },
                y1: { type: Type.NUMBER },
                x2: { type: Type.NUMBER },
                y2: { type: Type.NUMBER },
                x3: { type: Type.NUMBER },
                y3: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
                r: { type: Type.NUMBER },
                label: { type: Type.STRING },
                color: { type: Type.STRING },
                fill: { type: Type.STRING },
                dashed: { type: Type.BOOLEAN },
              },
              required: ['kind'],
            },
          },
        },
        required: ['preset'],
      },
      numberLine: {
        type: Type.OBJECT,
        description: 'Required when mode="number-line".',
        properties: {
          min: { type: Type.NUMBER, description: 'Minimum tick value (e.g., -6).' },
          max: { type: Type.NUMBER, description: 'Maximum tick value (e.g., 6).' },
          step: { type: Type.NUMBER, description: 'Tick interval (default 1).' },
          points: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                value: { type: Type.NUMBER },
                label: { type: Type.STRING },
                color: { type: Type.STRING },
              },
              required: ['value'],
            },
          },
          jumps: {
            type: Type.ARRAY,
            description: 'Curved jump arrows showing addition/subtraction movement.',
            items: {
              type: Type.OBJECT,
              properties: {
                from: { type: Type.NUMBER },
                to: { type: Type.NUMBER },
                label: { type: Type.STRING },
                color: { type: Type.STRING },
              },
              required: ['from', 'to'],
            },
          },
          inequality: {
            type: Type.OBJECT,
            description: 'Highlight an inequality ray on the number line.',
            properties: {
              value: { type: Type.NUMBER },
              operator: { type: Type.STRING, enum: ['<', '<=', '>', '>='] },
            },
            required: ['value', 'operator'],
          },
        },
        required: ['min', 'max'],
      },
      graph: {
        type: Type.OBJECT,
        description: 'Required when mode="graph". Plots lines (y = mx + c) and points on a Cartesian plane.',
        properties: {
          xMin: { type: Type.NUMBER },
          xMax: { type: Type.NUMBER },
          yMin: { type: Type.NUMBER },
          yMax: { type: Type.NUMBER },
          lines: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                slope: { type: Type.NUMBER, description: 'Gradient m in y = mx + c.' },
                intercept: { type: Type.NUMBER, description: 'y-intercept c in y = mx + c.' },
                label: { type: Type.STRING, description: 'Equation label, e.g., "y = 2x + 1".' },
                color: { type: Type.STRING },
              },
              required: ['slope', 'intercept'],
            },
          },
          points: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                label: { type: Type.STRING },
                connect: { type: Type.BOOLEAN },
                color: { type: Type.STRING },
              },
              required: ['x', 'y'],
            },
          },
        },
      },
      chart: {
        type: Type.OBJECT,
        description: 'Required when mode="chart". Draws bar, line, or pie charts.',
        properties: {
          chartType: { type: Type.STRING, enum: ['bar', 'line', 'pie'] },
          xLabel: { type: Type.STRING },
          yLabel: { type: Type.STRING },
          data: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.NUMBER },
                color: { type: Type.STRING },
              },
              required: ['label', 'value'],
            },
          },
        },
        required: ['chartType', 'data'],
      },
      venn: {
        type: Type.OBJECT,
        description: 'Required when mode="venn". Draws a 2-set Venn diagram with optional shaded region.',
        properties: {
          setALabel: { type: Type.STRING },
          setBLabel: { type: Type.STRING },
          onlyA: { type: Type.ARRAY, items: { type: Type.STRING } },
          both: { type: Type.ARRAY, items: { type: Type.STRING } },
          onlyB: { type: Type.ARRAY, items: { type: Type.STRING } },
          outside: { type: Type.ARRAY, items: { type: Type.STRING } },
          shade: {
            type: Type.STRING,
            enum: ['intersection', 'union', 'onlyA', 'onlyB', 'none'],
          },
        },
      },
      timelineSteps: {
        type: Type.ARRAY,
        description:
          'Required when mode="animated-steps". Ordered sequence of strokes (on a 480x280 canvas) that animate step by step like a human teacher drawing on a whiteboard.',
        items: {
          type: Type.OBJECT,
          properties: {
            caption: {
              type: Type.STRING,
              description: 'Short teacher explanation shown while this step is being drawn.',
            },
            durationMs: {
              type: Type.NUMBER,
              description: 'Optional animation duration in milliseconds (default 1200).',
            },
            elements: {
              type: Type.ARRAY,
              description: 'Vector strokes to animate during this step on a 480x280 SVG canvas (x: 20..460, y: 20..260).',
              items: {
                type: Type.OBJECT,
                properties: {
                  kind: {
                    type: Type.STRING,
                    enum: ['rect', 'circle', 'line', 'triangle', 'text', 'arrow', 'point'],
                  },
                  x1: { type: Type.NUMBER },
                  y1: { type: Type.NUMBER },
                  x2: { type: Type.NUMBER },
                  y2: { type: Type.NUMBER },
                  x3: { type: Type.NUMBER },
                  y3: { type: Type.NUMBER },
                  width: { type: Type.NUMBER },
                  height: { type: Type.NUMBER },
                  r: { type: Type.NUMBER },
                  label: { type: Type.STRING },
                  color: { type: Type.STRING },
                  fill: { type: Type.STRING },
                  dashed: { type: Type.BOOLEAN },
                },
                required: ['kind'],
              },
            },
          },
          required: ['caption', 'elements'],
        },
      },
      object3d: {
        type: Type.OBJECT,
        description:
          'Required when mode="3d". Renders an interactive 3D solid on the whiteboard that the student can freely rotate left/right/up/down and zoom.',
        properties: {
          shape: {
            type: Type.STRING,
            description:
              '3D solid shape: "pyramid" (square/rectangular base), "triangular-pyramid" (tetrahedron), "cube", "cuboid", "prism" (triangular prism), "cylinder", "cone", or "sphere".',
            enum: [
              'pyramid',
              'triangular-pyramid',
              'cube',
              'cuboid',
              'prism',
              'cylinder',
              'cone',
              'sphere',
            ],
          },
          width: { type: Type.NUMBER, description: 'Base width (e.g., 6).' },
          depth: { type: Type.NUMBER, description: 'Base depth/length (e.g., 6).' },
          height: { type: Type.NUMBER, description: 'Height (e.g., 8).' },
          radius: { type: Type.NUMBER, description: 'Radius for cylinder, cone, or sphere (e.g., 4).' },
          unit: { type: Type.STRING, description: 'Unit label, e.g., "cm" or "m".' },
          transparentFaces: {
            type: Type.BOOLEAN,
            description: 'If true, render semi-transparent faces so internal height and back edges are clearly visible.',
          },
          showHeightLine: {
            type: Type.BOOLEAN,
            description: 'Show internal vertical height/radius indicator inside the 3D object.',
          },
          autoRotate: {
            type: Type.BOOLEAN,
            description: 'Gently spin the 3D object until the student drags it.',
          },
          color: {
            type: Type.STRING,
            description: 'Primary hex color for the 3D solid (e.g., "#3b82f6" or "#f59e0b").',
          },
        },
        required: ['shape'],
      },
    },
    required: ['mode', 'title'],
  },
};

export const CLOSE_WHITEBOARD_TOOL: FunctionDeclaration = {
  name: 'close_whiteboard',
  description: 'Close the Math Whiteboard popup when the student asks to close or hide the drawing.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: { type: Type.STRING, description: 'Brief confirmation note.' },
    },
  },
};

export const TEACHER_NAVIGATION_TOOLS: FunctionDeclaration[] = [
  OPEN_LESSON_SECTION_TOOL,
  OPEN_MAIN_PAGE_TOOL,
  DRAW_WHITEBOARD_TOOL,
  CLOSE_WHITEBOARD_TOOL,
];

const CHAPTER_LIST_TEXT = KSSM_CHAPTER_INDEX.map(
  (c) => `Bab ${c.bab}: ${c.titleMs} (${c.titleEn})`
).join('; ');

export const TEACHER_LANGUAGE_AND_NAV_PROMPT = [
  'STRICT LANGUAGE RULE: You may ONLY speak and respond in Bahasa Melayu (Malay) or English. Match whichever of those two languages the student uses (Malay, English, or natural Malay-English bilingual tutoring). NEVER speak, write, or switch into any other language (such as Chinese, Tamil, Arabic, Spanish, French, etc.). If the student addresses you in another language, politely tell them in Bahasa Melayu or English that you can only teach in Bahasa Melayu and English.',
  `APP NAVIGATION ABILITY: You can directly open any Form 1 KSSM lesson and any section tab (bahagian) for the student using "open_lesson_section" (or "open_main_page" for Utama, Senarai Kandungan, or Kemajuan).`,
  `Available 13 lessons: ${CHAPTER_LIST_TEXT}.`,
  'Available 6 bahagian (sections) inside every lesson: "kefahaman", "penerokaan", "contoh", "aplikasi", "rumusan" (Rumusan Visual), and "latihan".',
  'Whenever the student asks to open a lesson and/or a bahagian, immediately call "open_lesson_section" and briefly confirm what you opened.',
  'MATH WHITEBOARD DRAWING ABILITY: You can open a popup whiteboard and draw step-by-step animated visual math explanations OR interactive 3D rotatable objects using "draw_whiteboard" (and close it with "close_whiteboard").',
  'Use "draw_whiteboard" proactively whenever a visual helps—or whenever the student asks you to draw/sketch/plot/animate a geometry diagram, 3D object, pyramid, cube, cuboid, prism, cylinder, cone, sphere, triangle, rectangle, graph, number line, Venn diagram, or chart.',
  'INTERACTIVE 3D ROTATABLE OBJECTS: Whenever the student asks for a 3D object they can rotate left/right/up/down ("pusing kiri kanan atas bawah", "objek 3D", "lihat 3D", "3D pyramid/cube/cuboid/prism/cylinder/cone/sphere"), call "draw_whiteboard" with mode="3d" and object3d={ shape: "pyramid" | "triangular-pyramid" | "cube" | "cuboid" | "prism" | "cylinder" | "cone" | "sphere", width, depth, height, radius, unit, transparentFaces: true, showHeightLine: true }.',
  'STEP-BY-STEP TEACHER ANIMATIONS: Whenever the student asks how a human teacher draws a shape step-by-step (2D stroke animation):',
  '- For a step-by-step drawn pyramid, call "draw_whiteboard" with mode="geometry" and geometry={ preset: "pyramid", width: 6, depth: 6, height: 8, unit: "cm" }.',
  '- For a triangle-in-rectangle area proof, call "draw_whiteboard" with mode="geometry" and geometry={ preset: "triangle-in-rectangle", width: 8, height: 5, unit: "cm", showGrid: true, highlightTriangle: true }.',
  '- For any other custom step-by-step 2D construction, call "draw_whiteboard" with mode="animated-steps" and provide 3 to 6 ordered "timelineSteps", each with a short "caption" and vector "elements" inside a 480x280 canvas (x from 40 to 440, y from 30 to 250).',
  'Always supply real numeric coordinates/data/labels inside "draw_whiteboard" so the drawing or 3D model is crisp and complete.',
].join(' ');

function safeNumber(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function sanitizeDrawingElements(rawList: unknown): CustomDrawingElement[] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  return rawList
    .filter((el): el is Record<string, unknown> => Boolean(el && typeof el === 'object'))
    .slice(0, 30)
    .map((el) => ({
      kind:
        el.kind === 'rect' ||
        el.kind === 'circle' ||
        el.kind === 'line' ||
        el.kind === 'triangle' ||
        el.kind === 'text' ||
        el.kind === 'arrow' ||
        el.kind === 'point'
          ? el.kind
          : 'line',
      x1: el.x1 !== undefined ? safeNumber(el.x1, 0) : undefined,
      y1: el.y1 !== undefined ? safeNumber(el.y1, 0) : undefined,
      x2: el.x2 !== undefined ? safeNumber(el.x2, 0) : undefined,
      y2: el.y2 !== undefined ? safeNumber(el.y2, 0) : undefined,
      x3: el.x3 !== undefined ? safeNumber(el.x3, 0) : undefined,
      y3: el.y3 !== undefined ? safeNumber(el.y3, 0) : undefined,
      width: el.width !== undefined ? safeNumber(el.width, 80) : undefined,
      height: el.height !== undefined ? safeNumber(el.height, 60) : undefined,
      r: el.r !== undefined ? safeNumber(el.r, 30) : undefined,
      label: typeof el.label === 'string' ? el.label.slice(0, 60) : undefined,
      color: typeof el.color === 'string' ? el.color.slice(0, 30) : undefined,
      fill: typeof el.fill === 'string' ? el.fill.slice(0, 30) : undefined,
      dashed: Boolean(el.dashed),
    }));
}

function sanitizeWhiteboardArgs(args: Record<string, unknown> | undefined): WhiteboardDrawingSpec | null {
  if (!args) return null;
  const rawMode = typeof args.mode === 'string' ? args.mode.trim().toLowerCase() : '';
  const validModes: WhiteboardMode[] = [
    'geometry',
    'number-line',
    'graph',
    'chart',
    'venn',
    'animated-steps',
    '3d',
  ];
  const mode: WhiteboardMode = validModes.includes(rawMode as WhiteboardMode)
    ? (rawMode as WhiteboardMode)
    : args.object3d
    ? '3d'
    : Array.isArray(args.timelineSteps) && args.timelineSteps.length > 0
    ? 'animated-steps'
    : args.numberLine
    ? 'number-line'
    : args.graph
    ? 'graph'
    : args.chart
    ? 'chart'
    : args.venn
    ? 'venn'
    : 'geometry';

  const title =
    typeof args.title === 'string' && args.title.trim()
      ? args.title.trim().slice(0, 120)
      : 'Papan Putih Matematik';

  const subtitle =
    typeof args.subtitle === 'string' && args.subtitle.trim()
      ? args.subtitle.trim().slice(0, 220)
      : undefined;

  const formula =
    typeof args.formula === 'string' && args.formula.trim()
      ? args.formula.replace(/^\$+|\$+$/g, '').trim().slice(0, 180)
      : undefined;

  const timelineSteps: AnimatedStep[] | undefined = Array.isArray(args.timelineSteps)
    ? args.timelineSteps
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 10)
        .map((s, idx) => ({
          caption:
            typeof s.caption === 'string' && s.caption.trim()
              ? s.caption.trim().slice(0, 200)
              : `Langkah ${idx + 1}`,
          durationMs:
            s.durationMs !== undefined
              ? Math.min(4000, Math.max(500, safeNumber(s.durationMs, 1200)))
              : 1200,
          elements: sanitizeDrawingElements(s.elements) ?? [],
        }))
        .filter((s) => s.elements.length > 0)
    : undefined;

  const rawSteps = Array.isArray(args.steps)
    ? args.steps
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim().slice(0, 180))
        .slice(0, 6)
    : undefined;

  const steps =
    rawSteps && rawSteps.length > 0
      ? rawSteps
      : timelineSteps && timelineSteps.length > 0
      ? timelineSteps.map((s) => s.caption)
      : undefined;

  const spec: WhiteboardDrawingSpec = {
    id: `wb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mode,
    title,
    subtitle,
    formula,
    steps,
    timelineSteps,
  };

  if (mode === 'geometry') {
    const rawGeo = (args.geometry as Record<string, unknown> | undefined) ?? {};
    const validPresets: GeometryPreset[] = [
      'pyramid',
      'triangle-in-rectangle',
      'rectangle',
      'right-triangle',
      'triangle',
      'parallelogram',
      'trapezium',
      'circle',
      'angle',
      'custom',
    ];
    const presetRaw = typeof rawGeo.preset === 'string' ? rawGeo.preset : 'triangle-in-rectangle';
    const preset: GeometryPreset = validPresets.includes(presetRaw as GeometryPreset)
      ? (presetRaw as GeometryPreset)
      : 'triangle-in-rectangle';

    const elements = sanitizeDrawingElements(rawGeo.elements);

    const geometry: GeometrySpec = {
      preset,
      width: Math.max(1, safeNumber(rawGeo.width, 8)),
      depth: rawGeo.depth !== undefined ? Math.max(1, safeNumber(rawGeo.depth, 6)) : undefined,
      height: Math.max(1, safeNumber(rawGeo.height, 5)),
      topBase: rawGeo.topBase !== undefined ? Math.max(1, safeNumber(rawGeo.topBase, 5)) : undefined,
      radius: rawGeo.radius !== undefined ? Math.max(1, safeNumber(rawGeo.radius, 7)) : undefined,
      angleDeg:
        rawGeo.angleDeg !== undefined
          ? Math.min(175, Math.max(5, safeNumber(rawGeo.angleDeg, 45)))
          : undefined,
      unit: typeof rawGeo.unit === 'string' && rawGeo.unit.trim() ? rawGeo.unit.trim().slice(0, 12) : 'cm',
      widthLabel: typeof rawGeo.widthLabel === 'string' ? rawGeo.widthLabel.slice(0, 60) : undefined,
      depthLabel: typeof rawGeo.depthLabel === 'string' ? rawGeo.depthLabel.slice(0, 60) : undefined,
      heightLabel: typeof rawGeo.heightLabel === 'string' ? rawGeo.heightLabel.slice(0, 60) : undefined,
      hypotenuseLabel:
        typeof rawGeo.hypotenuseLabel === 'string' ? rawGeo.hypotenuseLabel.slice(0, 60) : undefined,
      showGrid: rawGeo.showGrid !== undefined ? Boolean(rawGeo.showGrid) : true,
      highlightTriangle:
        rawGeo.highlightTriangle !== undefined ? Boolean(rawGeo.highlightTriangle) : true,
      elements,
    };
    spec.geometry = geometry;
  } else if (mode === 'number-line') {
    const rawNl = (args.numberLine as Record<string, unknown> | undefined) ?? {};
    let min = safeNumber(rawNl.min, -5);
    let max = safeNumber(rawNl.max, 5);
    if (min >= max) {
      min = -5;
      max = 5;
    }
    const numberLine: NumberLineSpec = {
      min,
      max,
      step: Math.max(0.5, safeNumber(rawNl.step, 1)),
      points: Array.isArray(rawNl.points)
        ? rawNl.points
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
            .slice(0, 12)
            .map((p) => ({
              value: safeNumber(p.value, 0),
              label: typeof p.label === 'string' ? p.label.slice(0, 30) : undefined,
              color: typeof p.color === 'string' ? p.color.slice(0, 30) : undefined,
            }))
        : undefined,
      jumps: Array.isArray(rawNl.jumps)
        ? rawNl.jumps
            .filter((j): j is Record<string, unknown> => Boolean(j && typeof j === 'object'))
            .slice(0, 8)
            .map((j) => ({
              from: safeNumber(j.from, 0),
              to: safeNumber(j.to, 2),
              label: typeof j.label === 'string' ? j.label.slice(0, 30) : undefined,
              color: typeof j.color === 'string' ? j.color.slice(0, 30) : undefined,
            }))
        : undefined,
      inequality:
        rawNl.inequality && typeof rawNl.inequality === 'object'
          ? {
              value: safeNumber((rawNl.inequality as Record<string, unknown>).value, 0),
              operator: (() => {
                const op = String((rawNl.inequality as Record<string, unknown>).operator || '>=');
                return op === '<' || op === '<=' || op === '>' || op === '>=' ? op : '>=';
              })(),
            }
          : undefined,
    };
    spec.numberLine = numberLine;
  } else if (mode === 'graph') {
    const rawGraph = (args.graph as Record<string, unknown> | undefined) ?? {};
    const graph: GraphSpec = {
      xMin: safeNumber(rawGraph.xMin, -6),
      xMax: safeNumber(rawGraph.xMax, 6),
      yMin: safeNumber(rawGraph.yMin, -6),
      yMax: safeNumber(rawGraph.yMax, 6),
      lines: Array.isArray(rawGraph.lines)
        ? rawGraph.lines
            .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
            .slice(0, 5)
            .map((l) => ({
              slope: safeNumber(l.slope, 1),
              intercept: safeNumber(l.intercept, 0),
              label: typeof l.label === 'string' ? l.label.slice(0, 40) : undefined,
              color: typeof l.color === 'string' ? l.color.slice(0, 30) : undefined,
            }))
        : undefined,
      points: Array.isArray(rawGraph.points)
        ? rawGraph.points
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
            .slice(0, 20)
            .map((p) => ({
              x: safeNumber(p.x, 0),
              y: safeNumber(p.y, 0),
              label: typeof p.label === 'string' ? p.label.slice(0, 30) : undefined,
              connect: Boolean(p.connect),
              color: typeof p.color === 'string' ? p.color.slice(0, 30) : undefined,
            }))
        : undefined,
    };
    spec.graph = graph;
  } else if (mode === 'chart') {
    const rawChart = (args.chart as Record<string, unknown> | undefined) ?? {};
    const ct = rawChart.chartType;
    const chart: ChartSpec = {
      chartType: ct === 'line' || ct === 'pie' ? ct : 'bar',
      xLabel: typeof rawChart.xLabel === 'string' ? rawChart.xLabel.slice(0, 40) : undefined,
      yLabel: typeof rawChart.yLabel === 'string' ? rawChart.yLabel.slice(0, 40) : undefined,
      data: Array.isArray(rawChart.data)
        ? rawChart.data
            .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
            .slice(0, 12)
            .map((d, idx) => ({
              label: typeof d.label === 'string' && d.label.trim() ? d.label.slice(0, 24) : `Item ${idx + 1}`,
              value: Math.max(0, safeNumber(d.value, 0)),
              color: typeof d.color === 'string' ? d.color.slice(0, 30) : undefined,
            }))
        : [
            { label: 'A', value: 4 },
            { label: 'B', value: 7 },
            { label: 'C', value: 5 },
          ],
    };
    spec.chart = chart;
  } else if (mode === 'venn') {
    const rawVenn = (args.venn as Record<string, unknown> | undefined) ?? {};
    const toStrArr = (v: unknown) =>
      Array.isArray(v)
        ? v.filter((x): x is string => typeof x === 'string' || typeof x === 'number').map((x) => String(x).slice(0, 18)).slice(0, 10)
        : undefined;
    const rawShade = String(rawVenn.shade || 'none');
    const venn: VennSpec = {
      setALabel: typeof rawVenn.setALabel === 'string' ? rawVenn.setALabel.slice(0, 16) : 'A',
      setBLabel: typeof rawVenn.setBLabel === 'string' ? rawVenn.setBLabel.slice(0, 16) : 'B',
      onlyA: toStrArr(rawVenn.onlyA),
      both: toStrArr(rawVenn.both),
      onlyB: toStrArr(rawVenn.onlyB),
      outside: toStrArr(rawVenn.outside),
      shade:
        rawShade === 'intersection' ||
        rawShade === 'union' ||
        rawShade === 'onlyA' ||
        rawShade === 'onlyB'
          ? rawShade
          : 'none',
    };
    spec.venn = venn;
  } else if (mode === '3d') {
    const raw3d = (args.object3d as Record<string, unknown> | undefined) ?? {};
    const validShapes: Shape3DKind[] = [
      'pyramid',
      'triangular-pyramid',
      'cube',
      'cuboid',
      'prism',
      'cylinder',
      'cone',
      'sphere',
    ];
    const shapeRaw = typeof raw3d.shape === 'string' ? raw3d.shape.trim().toLowerCase() : 'pyramid';
    const shape: Shape3DKind = validShapes.includes(shapeRaw as Shape3DKind)
      ? (shapeRaw as Shape3DKind)
      : 'pyramid';

    const width = Math.max(1, safeNumber(raw3d.width, 6));
    const object3d: Object3DSpec = {
      shape,
      width,
      depth: Math.max(1, safeNumber(raw3d.depth, width)),
      height: Math.max(1, safeNumber(raw3d.height, 8)),
      radius: raw3d.radius !== undefined ? Math.max(1, safeNumber(raw3d.radius, 4)) : undefined,
      unit: typeof raw3d.unit === 'string' && raw3d.unit.trim() ? raw3d.unit.trim().slice(0, 12) : 'cm',
      transparentFaces: raw3d.transparentFaces !== undefined ? Boolean(raw3d.transparentFaces) : true,
      showHeightLine: raw3d.showHeightLine !== undefined ? Boolean(raw3d.showHeightLine) : true,
      autoRotate: raw3d.autoRotate !== undefined ? Boolean(raw3d.autoRotate) : false,
      color: typeof raw3d.color === 'string' ? raw3d.color.slice(0, 30) : undefined,
    };
    spec.object3d = object3d;
  }

  return spec;
}

export function parseNavigationToolCall(
  name: string | undefined,
  args: Record<string, unknown> | undefined
): { action: TeacherNavigationAction; toolResponse: Record<string, unknown> } | null {
  if (name === 'open_lesson_section') {
    const babNumber = normalizeBabNumber(args?.babNumber);
    const section = normalizeSection(args?.section);

    if (!babNumber && !section) {
      return null;
    }

    const chapterInfo = babNumber
      ? KSSM_CHAPTER_INDEX.find((c) => c.bab === babNumber)
      : undefined;
    const sectionLabel = section ? SECTION_LABELS[section] : undefined;

    const labelParts: string[] = [];
    if (chapterInfo) {
      labelParts.push(`Bab ${chapterInfo.bab}: ${chapterInfo.titleMs}`);
    }
    if (sectionLabel) {
      labelParts.push(sectionLabel);
    }

    const label = labelParts.join(' · ');
    return {
      action: {
        kind: 'lesson',
        babNumber,
        section,
        label,
      },
      toolResponse: {
        ok: true,
        opened: label,
        babNumber: babNumber ?? null,
        section: section ?? null,
      },
    };
  }

  if (name === 'open_main_page') {
    const rawPage = typeof args?.page === 'string' ? args.page.trim().toLowerCase() : '';
    const page: MainPageTarget | null =
      rawPage === 'utama' || rawPage === 'home'
        ? 'utama'
        : rawPage === 'kandungan' || rawPage === 'contents'
        ? 'kandungan'
        : rawPage === 'kemajuan' || rawPage === 'progress'
        ? 'kemajuan'
        : null;

    if (!page) return null;
    const label = PAGE_LABELS[page];
    return {
      action: {
        kind: 'page',
        page,
        label,
      },
      toolResponse: {
        ok: true,
        opened: label,
        page,
      },
    };
  }

  if (name === 'draw_whiteboard') {
    const drawing = sanitizeWhiteboardArgs(args);
    if (!drawing) return null;
    return {
      action: {
        kind: 'draw-whiteboard',
        label: `Papan Putih: ${drawing.title}`,
        drawing,
      },
      toolResponse: {
        ok: true,
        drawnOnWhiteboard: drawing.title,
        mode: drawing.mode,
      },
    };
  }

  if (name === 'close_whiteboard') {
    return {
      action: {
        kind: 'close-whiteboard',
        label: 'Papan Putih ditutup',
      },
      toolResponse: {
        ok: true,
        closedWhiteboard: true,
      },
    };
  }

  return null;
}
