export type WhiteboardMode =
  | 'geometry'
  | 'number-line'
  | 'graph'
  | 'chart'
  | 'venn'
  | 'animated-steps'
  | '3d';

export type Shape3DKind =
  | 'pyramid'
  | 'triangular-pyramid'
  | 'cube'
  | 'cuboid'
  | 'prism'
  | 'cylinder'
  | 'cone'
  | 'sphere';

export interface Object3DSpec {
  shape: Shape3DKind;
  width?: number;
  depth?: number;
  height?: number;
  radius?: number;
  unit?: string;
  transparentFaces?: boolean;
  showHeightLine?: boolean;
  autoRotate?: boolean;
  color?: string;
}

export type GeometryPreset =
  | 'triangle-in-rectangle'
  | 'rectangle'
  | 'right-triangle'
  | 'triangle'
  | 'parallelogram'
  | 'trapezium'
  | 'circle'
  | 'angle'
  | 'pyramid'
  | 'custom';

export interface CustomDrawingElement {
  kind: 'rect' | 'circle' | 'line' | 'triangle' | 'text' | 'arrow' | 'point';
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  x3?: number;
  y3?: number;
  width?: number;
  height?: number;
  r?: number;
  label?: string;
  color?: string;
  fill?: string;
  dashed?: boolean;
}

export interface AnimatedStep {
  caption: string;
  durationMs?: number;
  elements: CustomDrawingElement[];
}

export interface GeometrySpec {
  preset: GeometryPreset;
  width?: number;
  depth?: number;
  height?: number;
  topBase?: number;
  radius?: number;
  angleDeg?: number;
  unit?: string;
  widthLabel?: string;
  depthLabel?: string;
  heightLabel?: string;
  hypotenuseLabel?: string;
  showGrid?: boolean;
  highlightTriangle?: boolean;
  elements?: CustomDrawingElement[];
}

export interface NumberLinePoint {
  value: number;
  label?: string;
  color?: string;
}

export interface NumberLineJump {
  from: number;
  to: number;
  label?: string;
  color?: string;
}

export interface NumberLineSpec {
  min: number;
  max: number;
  step?: number;
  points?: NumberLinePoint[];
  jumps?: NumberLineJump[];
  inequality?: {
    value: number;
    operator: '<' | '<=' | '>' | '>=';
  };
}

export interface GraphLine {
  slope: number;
  intercept: number;
  label?: string;
  color?: string;
}

export interface GraphPoint {
  x: number;
  y: number;
  label?: string;
  connect?: boolean;
  color?: string;
}

export interface GraphSpec {
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  lines?: GraphLine[];
  points?: GraphPoint[];
}

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface ChartSpec {
  chartType: 'bar' | 'line' | 'pie';
  xLabel?: string;
  yLabel?: string;
  data: ChartDatum[];
}

export interface VennSpec {
  setALabel?: string;
  setBLabel?: string;
  onlyA?: string[];
  both?: string[];
  onlyB?: string[];
  outside?: string[];
  shade?: 'intersection' | 'union' | 'onlyA' | 'onlyB' | 'none';
}

export interface WhiteboardDrawingSpec {
  id: string;
  mode: WhiteboardMode;
  title: string;
  subtitle?: string;
  formula?: string;
  steps?: string[];
  geometry?: GeometrySpec;
  numberLine?: NumberLineSpec;
  graph?: GraphSpec;
  chart?: ChartSpec;
  venn?: VennSpec;
  timelineSteps?: AnimatedStep[];
  object3d?: Object3DSpec;
}
