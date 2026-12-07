export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export type FaceId =
  | 'left-input'
  | 'right-output'
  | 'top-chassis'
  | 'hidden-right'
  | 'hidden-back'
  | 'hidden-bottom';

export interface CubeFaceSpec {
  id: FaceId;
  role: 'input' | 'output' | 'top' | 'back';
  normal: Vec3;
  uAxis: Vec3;
  vAxis: Vec3;
}

export type ConnectionColorId = 'red' | 'yellow' | 'blue' | 'green' | 'violet';

export interface ConnectionColorSpec {
  id: ConnectionColorId;
  label: string;
  darkHex: string;
  darkRgb: readonly [number, number, number];
  lightHex: string;
  lightRgb: readonly [number, number, number];
}

export const CONNECTION_PALETTE: Record<ConnectionColorId, ConnectionColorSpec> = {
  red: {
    id: 'red',
    label: 'Crimson',
    darkHex: '#FF5268',
    darkRgb: [255, 82, 104],
    lightHex: '#B83D4E',
    lightRgb: [184, 61, 78],
  },
  yellow: {
    id: 'yellow',
    label: 'Amber',
    darkHex: '#FFD166',
    darkRgb: [255, 209, 102],
    lightHex: '#AD7B1A',
    lightRgb: [173, 123, 26],
  },
  blue: {
    id: 'blue',
    label: 'Azure',
    darkHex: '#55B8FF',
    darkRgb: [85, 184, 255],
    lightHex: '#2B72AC',
    lightRgb: [43, 114, 172],
  },
  green: {
    id: 'green',
    label: 'Emerald',
    darkHex: '#65E6A5',
    darkRgb: [101, 230, 165],
    lightHex: '#2B8559',
    lightRgb: [43, 133, 89],
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    darkHex: '#B58CFF',
    darkRgb: [181, 140, 255],
    lightHex: '#7353B5',
    lightRgb: [115, 83, 181],
  },
};

export interface IOPathwaySpec {
  id: string;
  index: number;
  indexLabel: string;
  colorGroup: ConnectionColorId;
  inputLabel: string;
  solutionLabel: string;
  target:
    | { kind: 'view'; view: 'discover' | 'compare' }
    | { kind: 'intelligence'; tab: 'skills' | 'salary' | 'roadmap' };
  /** External entry port flush on the left exterior face (-X) */
  entryPort: Vec3;
  /** External exit port flush on the right exterior face (+Z) */
  exitPort: Vec3;
  /** Staggered dash animation delay in seconds */
  dashDelaySeconds: number;
}

export const CUBE_HALF_SIZE = 0.72;
export const REST_YAW = 0.72;
export const REST_PITCH = -0.44;
export const MIN_YAW = 0.38;
export const MAX_YAW = 1.08;
export const MIN_PITCH = -0.68;
export const MAX_PITCH = -0.22;

export const CUBE_FACES: CubeFaceSpec[] = [
  {
    id: 'left-input',
    role: 'input',
    normal: { x: -1, y: 0, z: 0 },
    uAxis: { x: 0, y: 0, z: 1 },
    vAxis: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'right-output',
    role: 'output',
    normal: { x: 0, y: 0, z: 1 },
    uAxis: { x: 1, y: 0, z: 0 },
    vAxis: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'top-chassis',
    role: 'top',
    normal: { x: 0, y: -1, z: 0 },
    uAxis: { x: 1, y: 0, z: 0 },
    vAxis: { x: 0, y: 0, z: 1 },
  },
  {
    id: 'hidden-right',
    role: 'back',
    normal: { x: 1, y: 0, z: 0 },
    uAxis: { x: 0, y: 0, z: -1 },
    vAxis: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'hidden-back',
    role: 'back',
    normal: { x: 0, y: 0, z: -1 },
    uAxis: { x: -1, y: 0, z: 0 },
    vAxis: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'hidden-bottom',
    role: 'back',
    normal: { x: 0, y: 1, z: 0 },
    uAxis: { x: 1, y: 0, z: 0 },
    vAxis: { x: 0, y: 0, z: -1 },
  },
];

export const CUBE_CORNERS: Vec3[] = [
  { x: -CUBE_HALF_SIZE, y: -CUBE_HALF_SIZE, z: -CUBE_HALF_SIZE },
  { x: CUBE_HALF_SIZE, y: -CUBE_HALF_SIZE, z: -CUBE_HALF_SIZE },
  { x: CUBE_HALF_SIZE, y: CUBE_HALF_SIZE, z: -CUBE_HALF_SIZE },
  { x: -CUBE_HALF_SIZE, y: CUBE_HALF_SIZE, z: -CUBE_HALF_SIZE },
  { x: -CUBE_HALF_SIZE, y: -CUBE_HALF_SIZE, z: CUBE_HALF_SIZE },
  { x: CUBE_HALF_SIZE, y: -CUBE_HALF_SIZE, z: CUBE_HALF_SIZE },
  { x: CUBE_HALF_SIZE, y: CUBE_HALF_SIZE, z: CUBE_HALF_SIZE },
  { x: -CUBE_HALF_SIZE, y: CUBE_HALF_SIZE, z: CUBE_HALF_SIZE },
];

const S = CUBE_HALF_SIZE;

// Five short input-to-output pathways mapped to the five required colours
// and terminating flush at the cube's external left entry and right exit boundaries.
export const IO_PATHWAYS: IOPathwaySpec[] = [
  {
    id: 'challenge-gap-year',
    index: 0,
    indexLabel: '01',
    colorGroup: 'blue',
    inputLabel: 'Gap Year',
    solutionLabel: 'Career Roadmap',
    target: { kind: 'intelligence', tab: 'roadmap' },
    entryPort: { x: -S, y: -0.36, z: -S + 0.02 },
    exitPort: { x: S - 0.02, y: -0.36, z: S },
    dashDelaySeconds: 0,
  },
  {
    id: 'challenge-career-confusion',
    index: 1,
    indexLabel: '02',
    colorGroup: 'green',
    inputLabel: 'Career Confusion',
    solutionLabel: 'Career Discovery',
    target: { kind: 'view', view: 'discover' },
    entryPort: { x: -S, y: -0.18, z: -S + 0.02 },
    exitPort: { x: S - 0.02, y: -0.18, z: S },
    dashDelaySeconds: -0.42,
  },
  {
    id: 'challenge-skill-gap',
    index: 2,
    indexLabel: '03',
    colorGroup: 'violet',
    inputLabel: 'Skill Gap',
    solutionLabel: 'Skill Analysis',
    target: { kind: 'intelligence', tab: 'skills' },
    entryPort: { x: -S, y: 0, z: -S + 0.02 },
    exitPort: { x: S - 0.02, y: 0, z: S },
    dashDelaySeconds: -0.84,
  },
  {
    id: 'challenge-salary-growth',
    index: 3,
    indexLabel: '04',
    colorGroup: 'yellow',
    inputLabel: 'Salary Growth',
    solutionLabel: 'Salary Intelligence',
    target: { kind: 'intelligence', tab: 'salary' },
    entryPort: { x: -S, y: 0.18, z: -S + 0.02 },
    exitPort: { x: S - 0.02, y: 0.18, z: S },
    dashDelaySeconds: -1.26,
  },
  {
    id: 'challenge-career-switch',
    index: 4,
    indexLabel: '05',
    colorGroup: 'red',
    inputLabel: 'Career Switch',
    solutionLabel: 'Career Comparison',
    target: { kind: 'view', view: 'compare' },
    entryPort: { x: -S, y: 0.36, z: -S + 0.02 },
    exitPort: { x: S - 0.02, y: 0.36, z: S },
    dashDelaySeconds: -1.68,
  },
];

export function evaluateCubicBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number
): Point2D {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  const inv2 = inv * inv;
  const u2 = u * u;
  return {
    x: inv2 * inv * p0.x + 3 * inv2 * u * p1.x + 3 * inv * u2 * p2.x + u2 * u * p3.x,
    y: inv2 * inv * p0.y + 3 * inv2 * u * p1.y + 3 * inv * u2 * p2.y + u2 * u * p3.y,
  };
}

export function buildHorizontalConnectorPath(start: Point2D, end: Point2D): {
  d: string;
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
} {
  const dx = Math.max(24, Math.abs(end.x - start.x) * 0.48);
  const dir = end.x >= start.x ? 1 : -1;
  const p0 = start;
  const p1 = { x: start.x + dir * dx, y: start.y };
  const p2 = { x: end.x - dir * dx, y: end.y };
  const p3 = end;
  return {
    d: `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    p0,
    p1,
    p2,
    p3,
  };
}

export function buildVerticalConnectorPath(
  start: Point2D,
  end: Point2D,
  direction: 'down-to-port' | 'port-to-down'
): {
  d: string;
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
} {
  const dy = Math.max(18, Math.abs(end.y - start.y) * 0.55);
  const p0 = start;
  const p1 =
    direction === 'down-to-port'
      ? { x: start.x, y: start.y + dy }
      : { x: start.x + 28, y: start.y };
  const p2 =
    direction === 'down-to-port'
      ? { x: end.x - 28, y: end.y }
      : { x: end.x, y: end.y - dy };
  const p3 = end;
  return {
    d: `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    p0,
    p1,
    p2,
    p3,
  };
}

export function buildOrthogonalConnectorPath(
  start: Point2D,
  end: Point2D,
  elbowRatio = 0.5
): {
  d: string;
  elbowX: number;
  points: Point2D[];
} {
  const ratio = Math.max(0.15, Math.min(0.85, elbowRatio));
  const elbowX = start.x + (end.x - start.x) * ratio;
  const points: Point2D[] = [
    start,
    { x: elbowX, y: start.y },
    { x: elbowX, y: end.y },
    end,
  ];
  const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${elbowX.toFixed(1)} ${start.y.toFixed(1)} L ${elbowX.toFixed(1)} ${end.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  return { d, elbowX, points };
}

export function buildVerticalOrthogonalConnectorPath(
  start: Point2D,
  end: Point2D,
  elbowRatio = 0.5
): {
  d: string;
  elbowY: number;
  points: Point2D[];
} {
  const ratio = Math.max(0.2, Math.min(0.8, elbowRatio));
  const elbowY = start.y + (end.y - start.y) * ratio;
  const points: Point2D[] = [
    start,
    { x: start.x, y: elbowY },
    { x: end.x, y: elbowY },
    end,
  ];
  const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${start.x.toFixed(1)} ${elbowY.toFixed(1)} L ${end.x.toFixed(1)} ${elbowY.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  return { d, elbowY, points };
}

export function faceLocalTo3D(face: CubeFaceSpec, u: number, v: number, depthOffset = 0): Vec3 {
  const d = CUBE_HALF_SIZE + depthOffset;
  return {
    x: face.normal.x * d + face.uAxis.x * u + face.vAxis.x * v,
    y: face.normal.y * d + face.uAxis.y * u + face.vAxis.y * v,
    z: face.normal.z * d + face.uAxis.z * u + face.vAxis.z * v,
  };
}

/**
 * Generates a 3D rounded-square perimeter on a cube face with subtle bevel corners.
 */
export function buildRoundedFacePoints(
  face: CubeFaceSpec,
  halfExtent = CUBE_HALF_SIZE - 0.02,
  cornerRadius = 0.09,
  arcSegments = 5
): Vec3[] {
  const r = Math.min(cornerRadius, halfExtent * 0.4);
  const inner = halfExtent - r;
  const corners = [
    { cu: inner, cv: inner, start: 0 },
    { cu: -inner, cv: inner, start: Math.PI / 2 },
    { cu: -inner, cv: -inner, start: Math.PI },
    { cu: inner, cv: -inner, start: (3 * Math.PI) / 2 },
  ];

  const points: Vec3[] = [];
  for (const c of corners) {
    for (let i = 0; i <= arcSegments; i++) {
      const angle = c.start + (i / arcSegments) * (Math.PI / 2);
      const u = c.cu + r * Math.cos(angle);
      const v = c.cv + r * Math.sin(angle);
      points.push(faceLocalTo3D(face, u, v));
    }
  }
  return points;
}

export function rotateVec3(p: Vec3, pitch: number, yaw: number): Vec3 {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function projectVec3(p: Vec3, cx: number, cy: number, scale: number) {
  const focal = 7.8;
  const perspective = focal / (focal - p.z);
  return {
    x: cx + p.x * scale * perspective,
    y: cy + p.y * scale * perspective,
    z: p.z,
    perspective,
  };
}

export function computeConvexHull2D(points: Point2D[]): Point2D[] {
  if (points.length <= 3) return points;
  const sorted = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o: Point2D, a: Point2D, b: Point2D) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower: Point2D[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

export function isPointStrictlyOutsideBox(p: Vec3, halfSize = CUBE_HALF_SIZE, eps = 1e-6): boolean {
  return (
    Math.abs(p.x) > halfSize + eps ||
    Math.abs(p.y) > halfSize + eps ||
    Math.abs(p.z) > halfSize + eps
  );
}

export function isPointOnCubeExteriorSurface(
  p: Vec3,
  halfSize = CUBE_HALF_SIZE,
  eps = 1e-6
): boolean {
  const maxCoord = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z));
  return Math.abs(maxCoord - halfSize) <= eps;
}
