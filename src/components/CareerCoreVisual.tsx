import { useEffect, useRef, useState } from 'react';
import {
  CONNECTION_PALETTE,
  CUBE_CORNERS,
  CUBE_FACES,
  CUBE_HALF_SIZE,
  IO_PATHWAYS,
  MAX_PITCH,
  MAX_YAW,
  MIN_PITCH,
  MIN_YAW,
  REST_PITCH,
  REST_YAW,
  buildOrthogonalConnectorPath,
  buildRoundedFacePoints,
  buildVerticalOrthogonalConnectorPath,
  computeConvexHull2D,
  faceLocalTo3D,
  projectVec3,
  rotateVec3,
  type ConnectionColorId,
  type CubeFaceSpec,
  type IOPathwaySpec,
  type Point2D,
} from '../lib/cubeGeometry.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';

const FACE_PERIMETERS = CUBE_FACES.map((face) => ({
  face,
  points: buildRoundedFacePoints(face),
}));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

function bellPulse(t: number, start: number, end: number): number {
  if (t <= start || t >= end) return 0;
  const u = (t - start) / (end - start);
  return Math.sin(Math.PI * u);
}

function interpolateConnectionColor(colorId: ConnectionColorId, themeMix: number) {
  const entry = CONNECTION_PALETTE[colorId];
  const r = Math.round(lerp(entry.lightRgb[0], entry.darkRgb[0], themeMix));
  const g = Math.round(lerp(entry.lightRgb[1], entry.darkRgb[1], themeMix));
  const b = Math.round(lerp(entry.lightRgb[2], entry.darkRgb[2], themeMix));
  return {
    r,
    g,
    b,
    hex: `rgb(${r}, ${g}, ${b})`,
    rgba: (alpha: number) =>
      `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`,
  };
}

interface PathwayMetadata {
  inputSub: string;
  outputSub: string;
  stepShort: string;
  inferenceNote: string;
  forkNote: string;
}

const PATHWAY_META: Record<string, PathwayMetadata> = {
  'challenge-gap-year': {
    inputSub: '· timeline & milestones',
    outputSub: '· phased plan',
    stepShort: '1 gap',
    inferenceNote: 'Gap Year → build a 12-month milestone roadmap',
    forkNote: 'structured checkpoints · zero lost momentum',
  },
  'challenge-career-confusion': {
    inputSub: '· role exploration',
    outputSub: '· suitability fit',
    stepShort: '2 clarity',
    inferenceNote: 'Career Confusion → rank paths by real daily work',
    forkNote: 'day-to-day conditions · stressors surfaced',
  },
  'challenge-skill-gap': {
    inputSub: '· competency audit',
    outputSub: '· missing skills',
    stepShort: '3 skills',
    inferenceNote: 'Skill Gap → isolate verified prerequisites first',
    forkNote: 'prioritized gaps · realistic transition window',
  },
  'challenge-salary-growth': {
    inputSub: '· 5-yr comp model',
    outputSub: '· base + equity',
    stepShort: '4 pay',
    inferenceNote: 'Salary Growth → separate guaranteed base vs. equity',
    forkNote: 'source-tiered bands · 5-year cliff projection',
  },
  'challenge-career-switch': {
    inputSub: '· transition risk',
    outputSub: '· trade-offs',
    stepShort: '5 switch',
    inferenceNote: 'Career Switch → weigh downsides before committing',
    forkNote: 'side-by-side matrix · friction points exposed',
  },
};

const INPUT_ELBOW_RATIOS = [0.76, 0.67, 0.58, 0.49, 0.40];
const OUTPUT_ELBOW_RATIOS = [0.30, 0.42, 0.54, 0.66, 0.18];

function IsometricDiamondTile({
  colorId,
  active,
  size = 'sm',
  showCircuit = false,
}: {
  colorId: ConnectionColorId;
  active?: boolean;
  size?: 'sm' | 'md';
  showCircuit?: boolean;
}) {
  const darkColor = CONNECTION_PALETTE[colorId].darkHex;
  const lightColor = CONNECTION_PALETTE[colorId].lightHex;
  const sizeClass =
    size === 'md'
      ? 'w-[38px] h-[23px] sm:w-[46px] sm:h-[27px] lg:w-[54px] lg:h-[32px]'
      : 'w-[28px] h-[17px] sm:w-[36px] sm:h-[22px] xl:w-[42px] xl:h-[25px]';

  return (
    <svg
      viewBox="0 0 44 26"
      fill="none"
      aria-hidden="true"
      className={`${sizeClass} shrink-0 overflow-visible`}
    >
      {/* Left front bevel */}
      <polygon
        points="2,11 22,20 22,24 2,15"
        className="fill-[#e4ebd6] dark:fill-[#121312]"
      />
      {/* Right front bevel */}
      <polygon
        points="42,11 22,20 22,24 42,15"
        className="fill-[#d7e0c6] dark:fill-[#0c0d0c]"
      />
      {/* Colored isometric outline */}
      <polygon
        points="2,11 22,2 42,11 22,20"
        className="fill-[#f3f6ea] dark:fill-[#192014] dark:hidden"
        stroke={lightColor}
        strokeWidth={active ? 1.55 : 1.15}
      />
      <polygon
        points="2,11 22,2 42,11 22,20"
        className="hidden dark:block fill-[#141514]"
        stroke={darkColor}
        strokeWidth={active ? 1.55 : 1.15}
      />
      {/* Bevel edges in theme color */}
      <polyline
        points="2,11 2,15 22,24 42,15 42,11"
        fill="none"
        className="dark:hidden"
        stroke={lightColor}
        strokeWidth={active ? 1.25 : 0.95}
        strokeOpacity={active ? 0.95 : 0.72}
      />
      <polyline
        points="2,11 2,15 22,24 42,15 42,11"
        fill="none"
        className="hidden dark:block"
        stroke={darkColor}
        strokeWidth={active ? 1.25 : 0.95}
        strokeOpacity={active ? 0.95 : 0.75}
      />
      <line
        x1="22"
        y1="20"
        x2="22"
        y2="24"
        className="dark:hidden"
        stroke={lightColor}
        strokeWidth="1"
        strokeOpacity="0.8"
      />
      <line
        x1="22"
        y1="20"
        x2="22"
        y2="24"
        className="hidden dark:block"
        stroke={darkColor}
        strokeWidth="1"
        strokeOpacity="0.8"
      />
      {showCircuit && (
        <g className="dark:stroke-[#c9ed72] stroke-[#647f2d]" strokeWidth="1.2">
          <polygon
            points="22,6.2 24.4,9.7 30.2,11 24.4,12.3 22,15.8 19.6,12.3 13.8,11 19.6,9.7"
            fill="none"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="11" r="1.4" className="fill-current" />
        </g>
      )}
    </svg>
  );
}

interface StageGeometry {
  isDesktop: boolean;
  cubeOffsetX: number;
  cubeOffsetY: number;
  cubeWidth: number;
  cubeHeight: number;
  inStarts: Point2D[];
  outEnds: Point2D[];
}

export function CareerCoreVisual() {
  const { theme, setActiveView, openIntelligenceWithCareer } = useWorkspace();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cubeContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftListRef = useRef<HTMLDivElement | null>(null);
  const rightListRef = useRef<HTMLDivElement | null>(null);
  const inTileRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const outTileRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Continuous orthogonal dashed paths + wide transparent hover hit targets
  const inPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const outPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const inHitPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const outHitPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const redCrossNodeRef = useRef<SVGGElement | null>(null);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const animRef = useRef({
    yaw: REST_YAW,
    pitch: REST_PITCH,
    userOffsetYaw: 0,
    userOffsetPitch: 0,
    hoverOffsetYaw: 0,
    hoverOffsetPitch: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragBaseYaw: 0,
    dragBasePitch: 0,
    lastInteractionTime: 0,
    inViewport: true,
    reducedMotion: false,
    theme: theme as 'light' | 'dark',
    themeMix: theme === 'dark' ? 1 : 0,
    activeIndex: 0,
    idlePhase: 0,
    trigger: {
      index: 0,
      startedAt: -10000,
    },
    hoveredLine: null as { side: 'in' | 'out'; index: number } | null,
    inHoverMix: IO_PATHWAYS.map(() => 0),
    outHoverMix: IO_PATHWAYS.map(() => 0),
    stageGeom: {
      isDesktop: true,
      cubeOffsetX: 380,
      cubeOffsetY: 20,
      cubeWidth: 384,
      cubeHeight: 384,
      inStarts: IO_PATHWAYS.map((_, i) => ({ x: 240, y: 70 + i * 48 })),
      outEnds: IO_PATHWAYS.map((_, i) => ({ x: 760, y: 70 + i * 48 })),
    } as StageGeometry,
  });

  useEffect(() => {
    animRef.current.theme = theme;
  }, [theme]);

  useEffect(() => {
    animRef.current.activeIndex = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    animRef.current.reducedMotion = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      animRef.current.reducedMotion = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleSelectChallenge = (idx: number) => {
    setSelectedIndex(idx);
    animRef.current.activeIndex = idx;
    animRef.current.trigger = {
      index: idx,
      startedAt: performance.now(),
    };
  };

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const cubeBox = cubeContainerRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !cubeBox || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let resizeRafId = 0;
    let lastTime = performance.now();

    const measureAndResize = () => {
      const stageRect = stage.getBoundingClientRect();
      const cubeRect = cubeBox.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetW = Math.max(1, Math.floor(cubeRect.width * dpr));
      const targetH = Math.max(1, Math.floor(cubeRect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDesktop = window.innerWidth >= 1024;
      const cubeOffsetX = cubeRect.left - stageRect.left;
      const cubeOffsetY = cubeRect.top - stageRect.top;

      let inStarts: Point2D[];
      let outEnds: Point2D[];

      if (isDesktop) {
        inStarts = IO_PATHWAYS.map((_, i) => {
          const tile = inTileRefs.current[i];
          if (tile) {
            const r = tile.getBoundingClientRect();
            return {
              x: r.right - stageRect.left + 4,
              y: r.top - stageRect.top + r.height * 0.44,
            };
          }
          return {
            x: cubeOffsetX - 110,
            y: cubeOffsetY + cubeRect.height * (0.2 + i * 0.14),
          };
        });

        outEnds = IO_PATHWAYS.map((_, i) => {
          const tile = outTileRefs.current[i];
          if (tile) {
            const r = tile.getBoundingClientRect();
            return {
              x: r.left - stageRect.left - 4,
              y: r.top - stageRect.top + r.height * 0.44,
            };
          }
          return {
            x: cubeOffsetX + cubeRect.width + 110,
            y: cubeOffsetY + cubeRect.height * (0.2 + i * 0.14),
          };
        });
      } else {
        const leftBox = leftListRef.current?.getBoundingClientRect();
        const rightBox = rightListRef.current?.getBoundingClientRect();
        const inY = leftBox ? leftBox.bottom - stageRect.top + 8 : cubeOffsetY - 36;
        const leftCenter = cubeOffsetX + cubeRect.width * 0.34;
        inStarts = IO_PATHWAYS.map((_, i) => ({
          x: leftCenter + (i - 2) * 18,
          y: inY,
        }));

        const outY = rightBox
          ? rightBox.top - stageRect.top - 8
          : cubeOffsetY + cubeRect.height + 36;
        const rightCenter = cubeOffsetX + cubeRect.width * 0.66;
        outEnds = IO_PATHWAYS.map((_, i) => ({
          x: rightCenter + (i - 2) * 18,
          y: outY,
        }));
      }

      animRef.current.stageGeom = {
        isDesktop,
        cubeOffsetX,
        cubeOffsetY,
        cubeWidth: cubeRect.width,
        cubeHeight: cubeRect.height,
        inStarts,
        outEnds,
      };
    };

    measureAndResize();
    const onResize = () => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(measureAndResize);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);
    resizeObserver.observe(cubeBox);
    if (leftListRef.current) resizeObserver.observe(leftListRef.current);
    if (rightListRef.current) resizeObserver.observe(rightListRef.current);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        animRef.current.inViewport = visible;
        if (visible && rafId === 0) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(section);

    // Draw the 3D-projected glowing 4-point compass core emblem on each visible cube face
    const drawFaceCompassGlyph = (
      face: CubeFaceSpec,
      pitch: number,
      yaw: number,
      cx: number,
      cy: number,
      scale: number,
      mix: number
    ) => {
      const rOuter = 0.24;
      const rWaist = 0.068;

      const starCoords: Array<[number, number]> = [
        [0, -rOuter],
        [rWaist, -rWaist],
        [rOuter, 0],
        [rWaist, rWaist],
        [0, rOuter],
        [-rWaist, rWaist],
        [-rOuter, 0],
        [-rWaist, -rWaist],
      ];

      const tipCoords: Array<[number, number]> = [
        [0, -rOuter],
        [rOuter, 0],
        [0, rOuter],
        [-rOuter, 0],
      ];

      const projectFacePt = ([u, v]: [number, number]) =>
        projectVec3(rotateVec3(faceLocalTo3D(face, u, v), pitch, yaw), cx, cy, scale);

      const starPts = starCoords.map(projectFacePt);
      const tipPts = tipCoords.map(projectFacePt);
      const centerPt = projectFacePt([0, 0]);

      const coreStroke = `rgba(${Math.round(lerp(92, 206, mix))}, ${Math.round(lerp(122, 244, mix))}, ${Math.round(lerp(42, 126, mix))}, ${lerp(0.86, 0.96, mix).toFixed(3)})`;
      const coreFillTint = `rgba(${Math.round(lerp(100, 201, mix))}, ${Math.round(lerp(127, 237, mix))}, ${Math.round(lerp(45, 114, mix))}, ${lerp(0.10, 0.14, mix).toFixed(3)})`;
      const glowColor = `rgba(${Math.round(lerp(100, 185, mix))}, ${Math.round(lerp(132, 240, mix))}, ${Math.round(lerp(45, 95, mix))}, ${lerp(0.24, 0.72, mix).toFixed(3)})`;
      const nodeFill = `rgb(${Math.round(lerp(240, 14, mix))}, ${Math.round(lerp(245, 20, mix))}, ${Math.round(lerp(228, 12, mix))})`;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = lerp(3, 14, mix);

      // 4-point compass star perimeter
      ctx.beginPath();
      starPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = coreFillTint;
      ctx.fill();
      ctx.strokeStyle = coreStroke;
      ctx.lineWidth = lerp(2.0, 2.35, mix);
      ctx.stroke();

      // Circular endpoint rings at the 4 cardinal compass tips
      for (const p of tipPts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, lerp(2.5, 2.9, mix), 0, Math.PI * 2);
        ctx.fillStyle = nodeFill;
        ctx.fill();
        ctx.lineWidth = lerp(1.7, 2.0, mix);
        ctx.strokeStyle = coreStroke;
        ctx.stroke();
      }

      // Central core ring
      ctx.beginPath();
      ctx.arc(centerPt.x, centerPt.y, lerp(3.8, 4.3, mix), 0, Math.PI * 2);
      ctx.fillStyle = nodeFill;
      ctx.fill();
      ctx.lineWidth = lerp(1.9, 2.2, mix);
      ctx.strokeStyle = coreStroke;
      ctx.stroke();

      ctx.restore();
    };

    const render = (now: number) => {
      if (!animRef.current.inViewport) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = animRef.current;
      const targetMix = s.theme === 'dark' ? 1 : 0;
      const mixStep = s.reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
      s.themeMix += (targetMix - s.themeMix) * mixStep;
      if (Math.abs(targetMix - s.themeMix) < 0.002) {
        s.themeMix = targetMix;
      }
      const mix = s.themeMix;

      if (!s.reducedMotion && !s.isDragging) {
        s.idlePhase += dt * 0.32;
      }

      const idleElapsed = (now - s.lastInteractionTime) / 1000;
      if (!s.isDragging && idleElapsed > 2.0) {
        const returnFactor = s.reducedMotion ? 0 : 1 - Math.exp(-1.5 * dt);
        s.userOffsetYaw += (0 - s.userOffsetYaw) * returnFactor;
        s.userOffsetPitch += (0 - s.userOffsetPitch) * returnFactor;
      }

      const ambientYaw = s.reducedMotion ? 0 : Math.sin(s.idlePhase) * 0.025;
      const ambientPitch = s.reducedMotion ? 0 : Math.cos(s.idlePhase * 0.72) * 0.015;

      const targetYaw = clamp(
        REST_YAW + ambientYaw + s.userOffsetYaw + s.hoverOffsetYaw,
        MIN_YAW,
        MAX_YAW
      );
      const targetPitch = clamp(
        REST_PITCH + ambientPitch + s.userOffsetPitch + s.hoverOffsetPitch,
        MIN_PITCH,
        MAX_PITCH
      );

      const damp = s.reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
      s.yaw += (targetYaw - s.yaw) * damp;
      s.pitch += (targetPitch - s.pitch) * damp;

      const { isDesktop, cubeOffsetX, cubeOffsetY, cubeWidth, cubeHeight, inStarts, outEnds } =
        s.stageGeom;
      const cx = cubeWidth * 0.5;
      const cy = cubeHeight * 0.5;
      const scale = Math.max(54, Math.min(cubeWidth, cubeHeight) * 0.34);

      ctx.clearRect(0, 0, cubeWidth, cubeHeight);

      // Greenish backlight radiating from behind the opaque 3D cube
      const haloR = Math.min(cx, cy) * 0.96;
      const bgGrad = ctx.createRadialGradient(cx, cy, scale * 0.22, cx, cy, haloR);
      bgGrad.addColorStop(
        0,
        `rgba(${Math.round(lerp(185, 166, mix))}, ${Math.round(lerp(215, 232, mix))}, ${Math.round(lerp(122, 86, mix))}, ${lerp(0.28, 0.34, mix).toFixed(3)})`
      );
      bgGrad.addColorStop(
        0.55,
        `rgba(${Math.round(lerp(150, 114, mix))}, ${Math.round(lerp(188, 192, mix))}, ${Math.round(lerp(95, 58, mix))}, ${lerp(0.14, 0.16, mix).toFixed(3)})`
      );
      bgGrad.addColorStop(1, 'rgba(9, 10, 9, 0)');
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // =========================================================================
      // 1. SOLID OPAQUE 3D CUBE WITH 3-FACE GLOWING COMPASS CORE EMBLEM
      // =========================================================================
      const projectedCorners = CUBE_CORNERS.map((c) =>
        projectVec3(rotateVec3(c, s.pitch, s.yaw), cx, cy, scale)
      );
      const hull = computeConvexHull2D(projectedCorners);
      if (hull.length >= 3) {
        ctx.save();
        ctx.beginPath();
        hull.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.shadowColor = `rgba(${Math.round(lerp(120, 168, mix))}, ${Math.round(lerp(158, 234, mix))}, ${Math.round(lerp(64, 88, mix))}, ${lerp(0.22, 0.42, mix).toFixed(3)})`;
        ctx.shadowBlur = lerp(6, 18, mix);
        ctx.fillStyle = `rgb(${Math.round(lerp(214, 10, mix))}, ${Math.round(lerp(222, 12, mix))}, ${Math.round(lerp(200, 10, mix))})`;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(${Math.round(lerp(136, 150, mix))}, ${Math.round(lerp(154, 192, mix))}, ${Math.round(lerp(106, 94, mix))}, ${lerp(0.55, 0.46, mix).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      const visibleFaces = FACE_PERIMETERS.map(({ face, points }) => {
        const rotNormal = rotateVec3(face.normal, s.pitch, s.yaw);
        if (rotNormal.z <= 0) return null;
        const rotPts = points.map((p) => rotateVec3(p, s.pitch, s.yaw));
        const projPts = rotPts.map((p) => projectVec3(p, cx, cy, scale));
        const avgZ = rotPts.reduce((acc, p) => acc + p.z, 0) / rotPts.length;
        return { face, rotNormal, projPts, avgZ };
      })
        .filter((f): f is NonNullable<typeof f> => Boolean(f))
        .sort((a, b) => a.avgZ - b.avgZ);

      for (const item of visibleFaces) {
        const { face, projPts } = item;
        ctx.save();
        ctx.beginPath();
        projPts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        const minX = Math.min(...projPts.map((p) => p.x));
        const maxX = Math.max(...projPts.map((p) => p.x));
        const minY = Math.min(...projPts.map((p) => p.y));
        const maxY = Math.max(...projPts.map((p) => p.y));
        const grad = ctx.createLinearGradient(minX, minY, maxX, maxY);

        if (face.role === 'top') {
          grad.addColorStop(
            0,
            `rgb(${Math.round(lerp(247, 20, mix))}, ${Math.round(lerp(250, 22, mix))}, ${Math.round(lerp(238, 19, mix))})`
          );
          grad.addColorStop(
            1,
            `rgb(${Math.round(lerp(233, 14, mix))}, ${Math.round(lerp(239, 16, mix))}, ${Math.round(lerp(220, 14, mix))})`
          );
        } else if (face.role === 'output') {
          grad.addColorStop(
            0,
            `rgb(${Math.round(lerp(236, 14, mix))}, ${Math.round(lerp(241, 16, mix))}, ${Math.round(lerp(225, 14, mix))})`
          );
          grad.addColorStop(
            1,
            `rgb(${Math.round(lerp(221, 10, mix))}, ${Math.round(lerp(229, 11, mix))}, ${Math.round(lerp(208, 10, mix))})`
          );
        } else {
          grad.addColorStop(
            0,
            `rgb(${Math.round(lerp(225, 11, mix))}, ${Math.round(lerp(233, 12, mix))}, ${Math.round(lerp(213, 11, mix))})`
          );
          grad.addColorStop(
            1,
            `rgb(${Math.round(lerp(211, 8, mix))}, ${Math.round(lerp(220, 9, mix))}, ${Math.round(lerp(198, 8, mix))})`
          );
        }

        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle =
          face.role === 'top'
            ? `rgba(${Math.round(lerp(116, 175, mix))}, ${Math.round(lerp(136, 220, mix))}, ${Math.round(lerp(82, 102, mix))}, ${lerp(0.65, 0.52, mix).toFixed(3)})`
            : `rgba(${Math.round(lerp(134, 148, mix))}, ${Math.round(lerp(150, 184, mix))}, ${Math.round(lerp(106, 92, mix))}, ${lerp(0.58, 0.44, mix).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        drawFaceCompassGlyph(face, s.pitch, s.yaw, cx, cy, scale, mix);
        ctx.restore();
      }

      // =========================================================================
      // 2. CONTINUOUSLY MOVING ORTHOGONAL DASHED CONNECTOR LINES
      // =========================================================================
      const trigElapsed = (now - s.trigger.startedAt) / 1000;
      const isTriggerActive = !s.reducedMotion && trigElapsed >= 0 && trigElapsed <= 0.85;

      let activeEdgeGlow = 0;
      let activeEdgeY = IO_PATHWAYS[s.activeIndex].entryPort.y;
      let activeEdgeColor = IO_PATHWAYS[s.activeIndex].colorGroup;

      const hoverStepIn = s.reducedMotion ? 1 : 1 - Math.exp(-15 * dt);
      const hoverStepOut = s.reducedMotion ? 1 : 1 - Math.exp(-10 * dt);

      for (let i = 0; i < IO_PATHWAYS.length; i++) {
        const pathway = IO_PATHWAYS[i];
        const col = interpolateConnectionColor(pathway.colorGroup, mix);
        const isSelected = i === s.activeIndex;

        const targetInHover =
          s.hoveredLine?.side === 'in' && s.hoveredLine.index === i ? 1 : 0;
        const targetOutHover =
          s.hoveredLine?.side === 'out' && s.hoveredLine.index === i ? 1 : 0;

        s.inHoverMix[i] +=
          (targetInHover - s.inHoverMix[i]) *
          (targetInHover > s.inHoverMix[i] ? hoverStepIn : hoverStepOut);
        s.outHoverMix[i] +=
          (targetOutHover - s.outHoverMix[i]) *
          (targetOutHover > s.outHoverMix[i] ? hoverStepIn : hoverStepOut);

        const inHover = s.inHoverMix[i] < 0.004 ? 0 : s.inHoverMix[i];
        const outHover = s.outHoverMix[i] < 0.004 ? 0 : s.outHoverMix[i];

        const entryCanvasPt = projectVec3(
          rotateVec3(pathway.entryPort, s.pitch, s.yaw),
          cx,
          cy,
          scale
        );
        const exitCanvasPt = projectVec3(
          rotateVec3(pathway.exitPort, s.pitch, s.yaw),
          cx,
          cy,
          scale
        );

        const entryStagePt: Point2D = {
          x: cubeOffsetX + entryCanvasPt.x,
          y: cubeOffsetY + entryCanvasPt.y,
        };
        const exitStagePt: Point2D = {
          x: cubeOffsetX + exitCanvasPt.x,
          y: cubeOffsetY + exitCanvasPt.y,
        };

        const inStart = inStarts[i] ?? { x: cubeOffsetX - 100, y: entryStagePt.y };
        const outEnd = outEnds[i] ?? { x: cubeOffsetX + cubeWidth + 100, y: exitStagePt.y };

        const inGeom = isDesktop
          ? buildOrthogonalConnectorPath(inStart, entryStagePt, INPUT_ELBOW_RATIOS[i] ?? 0.55)
          : buildVerticalOrthogonalConnectorPath(inStart, entryStagePt, 0.35 + i * 0.08);

        const outGeom = isDesktop
          ? buildOrthogonalConnectorPath(exitStagePt, outEnd, OUTPUT_ELBOW_RATIOS[i] ?? 0.45)
          : buildVerticalOrthogonalConnectorPath(exitStagePt, outEnd, 0.35 + i * 0.08);

        if (i === 4 && redCrossNodeRef.current) {
          const crossX = isDesktop ? outEnd.x - 30 : outEnd.x;
          const crossY = isDesktop ? outEnd.y : outEnd.y - 20;
          redCrossNodeRef.current.setAttribute(
            'transform',
            `translate(${crossX.toFixed(1)}, ${crossY.toFixed(1)})`
          );
        }

        let inBoost = 0;
        let outBoost = 0;

        if (isTriggerActive && s.trigger.index === i) {
          inBoost = bellPulse(trigElapsed, 0.0, 0.34);
          const edgePulse = bellPulse(trigElapsed, 0.18, 0.52);
          outBoost = bellPulse(trigElapsed, 0.32, 0.72);
          if (edgePulse > activeEdgeGlow) {
            activeEdgeGlow = edgePulse;
            activeEdgeY = pathway.entryPort.y;
            activeEdgeColor = pathway.colorGroup;
          }
        }

        const baseSelectedOpacity = lerp(0.92, 0.98, mix);
        const baseVisibleOpacity = lerp(0.62, 0.72, mix);

        const baseWidth = isSelected ? 1.75 : 1.35;
        const inOpacity = Math.min(
          1,
          lerp(isSelected ? baseSelectedOpacity : baseVisibleOpacity, 1, inHover) + inBoost * 0.22
        );
        const outOpacity = Math.min(
          1,
          lerp(isSelected ? baseSelectedOpacity : baseVisibleOpacity, 1, outHover) + outBoost * 0.22
        );

        const brightStroke = (hoverAmount: number) => {
          if (hoverAmount <= 0.01) return col.hex;
          const lift = lerp(0.14, 0.32, mix) * hoverAmount;
          const targetR = mix > 0.5 ? 255 : Math.max(0, col.r - 20);
          const targetG = mix > 0.5 ? 255 : Math.max(0, col.g - 20);
          const targetB = mix > 0.5 ? 255 : Math.max(0, col.b - 20);
          const r = Math.round(lerp(col.r, targetR, lift));
          const g = Math.round(lerp(col.g, targetG, lift));
          const b = Math.round(lerp(col.b, targetB, lift));
          return `rgb(${r}, ${g}, ${b})`;
        };

        const inGlowStrength = Math.max(inHover, isSelected && mix > 0.5 ? 0.42 : 0);
        const outGlowStrength = Math.max(outHover, isSelected && mix > 0.5 ? 0.42 : 0);

        const formatDirectGlow = (strength: number) => {
          if (strength <= 0.02) return 'none';
          const radius = (lerp(1.6, 2.8, mix) * strength).toFixed(2);
          const alpha = lerp(0.45, 0.75, mix) * strength;
          return `drop-shadow(0 0 ${radius}px ${col.rgba(alpha)})`;
        };

        const inPathEl = inPathRefs.current[i];
        if (inPathEl) {
          inPathEl.setAttribute('d', inGeom.d);
          inPathEl.setAttribute('stroke', brightStroke(inHover));
          inPathEl.setAttribute('stroke-width', (baseWidth + inHover * 0.22).toFixed(2));
          inPathEl.setAttribute('opacity', inOpacity.toFixed(3));
          inPathEl.style.filter = formatDirectGlow(inGlowStrength);
        }

        const outPathEl = outPathRefs.current[i];
        if (outPathEl) {
          outPathEl.setAttribute('d', outGeom.d);
          outPathEl.setAttribute('stroke', brightStroke(outHover));
          outPathEl.setAttribute('stroke-width', (baseWidth + outHover * 0.22).toFixed(2));
          outPathEl.setAttribute('opacity', outOpacity.toFixed(3));
          outPathEl.style.filter = formatDirectGlow(outGlowStrength);
        }

        const inHitEl = inHitPathRefs.current[i];
        if (inHitEl) {
          inHitEl.setAttribute('d', inGeom.d);
        }

        const outHitEl = outHitPathRefs.current[i];
        if (outHitEl) {
          outHitEl.setAttribute('d', outGeom.d);
        }
      }

      if (activeEdgeGlow > 0.03) {
        const edgeCol = interpolateConnectionColor(activeEdgeColor, mix);
        const yMin = Math.max(-CUBE_HALF_SIZE + 0.1, activeEdgeY - 0.14);
        const yMax = Math.min(CUBE_HALF_SIZE - 0.1, activeEdgeY + 0.14);

        const leftTop = projectVec3(
          rotateVec3({ x: -CUBE_HALF_SIZE, y: yMin, z: -CUBE_HALF_SIZE + 0.02 }, s.pitch, s.yaw),
          cx,
          cy,
          scale
        );
        const leftBot = projectVec3(
          rotateVec3({ x: -CUBE_HALF_SIZE, y: yMax, z: -CUBE_HALF_SIZE + 0.02 }, s.pitch, s.yaw),
          cx,
          cy,
          scale
        );
        const rightTop = projectVec3(
          rotateVec3({ x: CUBE_HALF_SIZE - 0.02, y: yMin, z: CUBE_HALF_SIZE }, s.pitch, s.yaw),
          cx,
          cy,
          scale
        );
        const rightBot = projectVec3(
          rotateVec3({ x: CUBE_HALF_SIZE - 0.02, y: yMax, z: CUBE_HALF_SIZE }, s.pitch, s.yaw),
          cx,
          cy,
          scale
        );

        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = edgeCol.rgba(activeEdgeGlow * lerp(0.55, 0.85, mix));
        ctx.lineWidth = lerp(1.5, 2.1, mix);

        ctx.beginPath();
        ctx.moveTo(leftTop.x, leftTop.y);
        ctx.lineTo(leftBot.x, leftBot.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(rightTop.x, rightTop.y);
        ctx.lineTo(rightBot.x, rightBot.y);
        ctx.stroke();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      window.removeEventListener('resize', onResize);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current;
    if (s.isDragging || s.reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    s.hoverOffsetYaw = nx * 0.22;
    s.hoverOffsetPitch = -ny * 0.14;
  };

  const handleStagePointerLeave = () => {
    const s = animRef.current;
    s.hoverOffsetYaw = 0;
    s.hoverOffsetPitch = 0;
  };

  const handleCubePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current;
    if (!s.isDragging) return;
    s.lastInteractionTime = performance.now();
    const dx = e.clientX - s.dragStartX;
    const dy = e.clientY - s.dragStartY;
    s.userOffsetYaw = clamp(s.dragBaseYaw + dx * 0.0045, MIN_YAW - REST_YAW, MAX_YAW - REST_YAW);
    s.userOffsetPitch = clamp(
      s.dragBasePitch - dy * 0.0035,
      MIN_PITCH - REST_PITCH,
      MAX_PITCH - REST_PITCH
    );
  };

  const handleCubePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = animRef.current;
    s.isDragging = true;
    s.dragStartX = e.clientX;
    s.dragStartY = e.clientY;
    s.dragBaseYaw = s.userOffsetYaw;
    s.dragBasePitch = s.userOffsetPitch;
    s.lastInteractionTime = performance.now();
    setIsDragging(true);
  };

  const handleCubePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    animRef.current.isDragging = false;
    animRef.current.lastInteractionTime = performance.now();
    setIsDragging(false);
  };

  const handleCubeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const s = animRef.current;
    const step = 0.08;
    s.lastInteractionTime = performance.now();

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      s.userOffsetYaw = clamp(s.userOffsetYaw - step, MIN_YAW - REST_YAW, MAX_YAW - REST_YAW);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      s.userOffsetYaw = clamp(s.userOffsetYaw + step, MIN_YAW - REST_YAW, MAX_YAW - REST_YAW);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      s.userOffsetPitch = clamp(
        s.userOffsetPitch + step * 0.75,
        MIN_PITCH - REST_PITCH,
        MAX_PITCH - REST_PITCH
      );
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      s.userOffsetPitch = clamp(
        s.userOffsetPitch - step * 0.75,
        MIN_PITCH - REST_PITCH,
        MAX_PITCH - REST_PITCH
      );
    } else if (e.key === 'Home') {
      e.preventDefault();
      s.userOffsetYaw = 0;
      s.userOffsetPitch = 0;
    }
  };

  const handleSolutionAction = (pathway: IOPathwaySpec) => {
    if (pathway.target.kind === 'view') {
      setActiveView(pathway.target.view);
    } else {
      openIntelligenceWithCareer(pathway.target.tab);
    }
  };

  const handleLineEnter = (side: 'in' | 'out', index: number) => {
    animRef.current.hoveredLine = { side, index };
  };

  const handleLineLeave = (side: 'in' | 'out', index: number) => {
    const cur = animRef.current.hoveredLine;
    if (cur && cur.side === side && cur.index === index) {
      animRef.current.hoveredLine = null;
    }
  };

  const selectedChallenge = IO_PATHWAYS[selectedIndex] ?? IO_PATHWAYS[0];
  const selectedMeta = PATHWAY_META[selectedChallenge.id];

  return (
    <section
      ref={sectionRef}
      id="career-intelligence-flow"
      aria-labelledby="career-intelligence-heading"
      className="w-full border-t border-[var(--cp-border-hairline)]"
    >
      <div className="cp-shell-container py-10 sm:py-14 lg:py-24">
        {/* Centered Section Header */}
        <div className="mx-auto max-w-2xl text-center space-y-2 sm:space-y-3 mb-6 sm:mb-10 lg:mb-12">
          <p className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[var(--cp-text-muted)]">
            Evidence Processing Engine
          </p>
          <h2
            id="career-intelligence-heading"
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[var(--cp-text-primary)]"
          >
            From career uncertainty to clarity.
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-[var(--cp-text-secondary)] leading-relaxed">
            Explore how CareerPilot transforms career challenges into actionable direction.
          </p>
        </div>

        {/* Top Meta Strip + Top-Right Inference Box (matching Sandbox Boundary header) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 sm:gap-4 mb-2.5 sm:mb-3">
          <div className="flex flex-wrap items-center justify-between gap-4 w-full lg:w-auto pb-0.5 sm:pb-1">
            <span className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[var(--cp-text-muted)]">
              Structured Career Intelligence · Live Pathways
            </span>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-1.5 sm:gap-2.5 lg:ml-auto w-full lg:w-auto">
            <div className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[var(--cp-text-muted)]">
              Observed by CareerPilot · One Session
            </div>

            <div className="relative z-20 w-full lg:w-auto rounded-lg sm:rounded-xl border border-[var(--cp-border-strong)] dark:border-[#4b5a34] bg-[var(--cp-bg-surface)] dark:bg-[#141712] px-3 py-2 sm:px-4 sm:py-3 lg:max-w-md shadow-sm">
              <div className="flex items-center justify-between gap-4 sm:gap-6 font-mono-tabular text-[9.5px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.14em] mb-0.5 sm:mb-1">
                <span className="text-[var(--cp-text-muted)]">Inferred From Selection</span>
                <span className="text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
                  Active Pathway
                </span>
              </div>
              <p className="text-[11px] sm:text-xs lg:text-[13px] text-[var(--cp-text-primary)] font-mono-tabular">
                <span className="text-[var(--cp-text-secondary)]">Signal: </span>
                <span>{selectedMeta.inferenceNote}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Dashed Outer Sandbox Boundary Frame */}
        <div className="relative rounded-xl sm:rounded-2xl border border-dashed border-[#96aa74]/65 dark:border-[#3c4536]/85 bg-[var(--cp-bg-surface)]/65 dark:bg-[#090a09] px-3 py-5 sm:px-6 sm:py-8 lg:px-8 xl:px-10 lg:py-11">
          {/* Top-Left Border Inline Label */}
          <div className="absolute -top-2 sm:-top-2.5 left-3 sm:left-5 px-1.5 sm:px-2 bg-[var(--cp-bg-canvas)] font-mono-tabular text-[9.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
            Sandbox Boundary · scope: decision-core
          </div>

          {/* Three-Column Orthogonal Stage on lg, Compact Cube + 2-Col IO on smaller screens */}
          <div
            ref={stageRef}
            onPointerMove={handleStagePointerMove}
            onPointerLeave={() => {
              handleStagePointerLeave();
              animRef.current.hoveredLine = null;
            }}
            className="relative grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-12 items-start lg:items-center gap-6 sm:gap-8 lg:gap-4"
          >
            {/* Continuously Flowing Orthogonal Dashed SVG Pathways (desktop horizontal stage) */}
            <svg
              className="pointer-events-none hidden lg:block absolute inset-0 z-[5] h-full w-full overflow-visible"
              aria-hidden="true"
            >
              {IO_PATHWAYS.map((pathway, i) => {
                const isSelected = i === selectedIndex;
                const delayClass = `cp-dash-delay-${i}`;
                return (
                  <g key={pathway.id}>
                    <path
                      ref={(el) => {
                        inPathRefs.current[i] = el;
                      }}
                      fill="none"
                      strokeDasharray="4 4"
                      strokeLinecap="butt"
                      strokeLinejoin="miter"
                      strokeWidth={isSelected ? 1.75 : 1.35}
                      className={`cp-dash-input ${delayClass} pointer-events-none`}
                    />
                    <path
                      ref={(el) => {
                        outPathRefs.current[i] = el;
                      }}
                      fill="none"
                      strokeDasharray="4 4"
                      strokeLinecap="butt"
                      strokeLinejoin="miter"
                      strokeWidth={isSelected ? 1.75 : 1.35}
                      className={`cp-dash-output ${delayClass} pointer-events-none`}
                    />

                    {/* Wide transparent pointer hit targets along entire orthogonal lines */}
                    <path
                      ref={(el) => {
                        inHitPathRefs.current[i] = el;
                      }}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                      pointerEvents="stroke"
                      className="cursor-pointer"
                      onPointerEnter={() => handleLineEnter('in', i)}
                      onPointerLeave={() => handleLineLeave('in', i)}
                      onClick={() => handleSelectChallenge(i)}
                    />
                    <path
                      ref={(el) => {
                        outHitPathRefs.current[i] = el;
                      }}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                      pointerEvents="stroke"
                      className="cursor-pointer"
                      onPointerEnter={() => handleLineEnter('out', i)}
                      onPointerLeave={() => handleLineLeave('out', i)}
                      onClick={() => handleSelectChallenge(i)}
                    />
                  </g>
                );
              })}

              {/* Circular (x) junction marker on output #5 crimson comparison path */}
              <g ref={redCrossNodeRef} className="pointer-events-none">
                <circle
                  r="9"
                  className="fill-[var(--cp-bg-canvas)] dark:fill-[#090a09] stroke-[#B83D4E] dark:stroke-[#FF5268]"
                  strokeWidth="1.25"
                />
                <path
                  d="M -3.2 -3.2 L 3.2 3.2 M 3.2 -3.2 L -3.2 3.2"
                  className="stroke-[#B83D4E] dark:stroke-[#FF5268]"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </g>
            </svg>

            {/* LEFT COLUMN: 5 Challenge Inputs + Isometric Colored Diamond Tiles */}
            <div
              ref={leftListRef}
              role="radiogroup"
              aria-label="Select a career challenge"
              className="relative z-10 order-2 lg:order-1 min-w-0 min-[420px]:col-span-1 lg:col-span-4 pointer-events-none flex flex-col gap-2.5 sm:gap-3.5 lg:gap-4 items-start lg:items-end lg:pr-3 xl:pr-4"
            >
              <div className="lg:hidden font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--cp-text-muted)] pb-0.5">
                Inputs
              </div>
              {IO_PATHWAYS.map((pathway, idx) => {
                const selected = idx === selectedIndex;
                const meta = PATHWAY_META[pathway.id];
                return (
                  <button
                    key={pathway.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectChallenge(idx)}
                    onPointerEnter={() => handleLineEnter('in', idx)}
                    onPointerLeave={() => handleLineLeave('in', idx)}
                    className={`pointer-events-auto group flex flex-row-reverse lg:flex-row items-center gap-2.5 sm:gap-3 lg:gap-3.5 text-left lg:text-right cursor-pointer transition-opacity ${
                      selected ? 'opacity-100' : 'opacity-82 hover:opacity-100'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div
                        className={`font-display text-xs sm:text-sm lg:text-[15px] leading-tight transition-colors ${
                          selected
                            ? 'text-[var(--cp-text-primary)] font-semibold'
                            : 'text-[var(--cp-text-secondary)] group-hover:text-[var(--cp-text-primary)] font-medium'
                        }`}
                      >
                        {pathway.inputLabel}
                      </div>
                      <div className="font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-muted)]">
                        {meta.inputSub}
                      </div>
                    </div>
                    <span
                      ref={(el) => {
                        inTileRefs.current[idx] = el;
                      }}
                      className="inline-flex items-center"
                    >
                      <IsometricDiamondTile colorId={pathway.colorGroup} active={selected} />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* CENTRE COLUMN: Solid Opaque 3D Cube + 3-Face Compass Core Emblem + 5-Step Fork Track */}
            <div className="relative z-10 order-1 lg:order-2 min-[420px]:col-span-2 lg:col-span-4 pointer-events-none flex flex-col items-center justify-center">
              <div
                ref={cubeContainerRef}
                tabIndex={0}
                role="region"
                aria-roledescription="interactive opaque 3D CareerPilot intelligence cube"
                aria-label="Solid opaque 3D CareerPilot intelligence cube. Move cursor, drag, or use arrow keys to rotate."
                onPointerMove={handleCubePointerMove}
                onPointerDown={handleCubePointerDown}
                onPointerUp={handleCubePointerUp}
                onPointerCancel={handleCubePointerUp}
                onKeyDown={handleCubeKeyDown}
                className={`pointer-events-auto touch-none relative h-[185px] w-[185px] min-[400px]:h-[210px] min-[400px]:w-[210px] sm:h-[255px] sm:w-[255px] lg:h-[288px] lg:w-[288px] xl:h-[360px] xl:w-[360px] select-none rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--cp-accent)] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[205px] w-[205px] sm:h-[285px] sm:w-[285px] lg:h-[325px] lg:w-[325px] xl:h-[410px] xl:w-[410px] rounded-full bg-[radial-gradient(circle,rgba(100,127,45,0.18)_0%,rgba(100,127,45,0.07)_44%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(176,238,94,0.24)_0%,rgba(116,188,52,0.11)_42%,rgba(74,128,32,0.03)_62%,transparent_76%)] blur-xl"
                />
                <canvas
                  ref={canvasRef}
                  className="relative z-10 block h-full w-full"
                  aria-hidden="true"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-1.5 sm:bottom-2.5 z-20 text-center font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[var(--cp-text-muted)]">
                  Rotate The Sandbox
                </div>
              </div>

              {/* Bottom 5-Step Interactive Track + Fork Summary */}
              <div className="pointer-events-auto mt-1.5 sm:mt-2 w-full max-w-[300px] sm:max-w-[340px] flex flex-col items-center">
                <div className="relative w-full flex items-center justify-between px-1.5 sm:px-2 pt-1 pb-2">
                  <div
                    aria-hidden="true"
                    className="absolute left-5 right-5 sm:left-6 sm:right-6 bottom-[14px] sm:bottom-[15px] h-[1px] bg-[var(--cp-border-strong)]"
                  />
                  {IO_PATHWAYS.map((pathway, idx) => {
                    const active = idx === selectedIndex;
                    const meta = PATHWAY_META[pathway.id];
                    const isLastCrimson = idx === 4;
                    return (
                      <button
                        key={pathway.id}
                        type="button"
                        onClick={() => handleSelectChallenge(idx)}
                        className="relative z-10 flex flex-col items-center gap-1 sm:gap-1.5 min-h-[36px] px-1 justify-end cursor-pointer group"
                      >
                        <span
                          className={`font-mono-tabular text-[9px] sm:text-[10px] whitespace-nowrap ${
                            isLastCrimson
                              ? 'text-[#B83D4E] dark:text-[#FF5268]'
                              : active
                              ? 'text-[var(--cp-text-primary)] font-medium'
                              : 'text-[var(--cp-text-muted)] group-hover:text-[var(--cp-text-primary)]'
                          }`}
                        >
                          {meta.stepShort}
                        </span>
                        <span
                          className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border transition-all ${
                            active
                              ? isLastCrimson
                                ? 'bg-[#B83D4E] border-[#B83D4E] dark:bg-[#FF5268] dark:border-[#FF5268] scale-110'
                                : 'bg-[var(--cp-accent)] border-[var(--cp-accent)] scale-110'
                              : isLastCrimson
                              ? 'bg-[var(--cp-bg-canvas)] dark:bg-[#090a09] border-[#B83D4E] dark:border-[#FF5268]'
                              : 'bg-[var(--cp-bg-canvas)] dark:bg-[#090a09] border-[var(--cp-accent-hover)] dark:border-[var(--cp-accent)]/75'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Fork / Selected Pathway Details */}
                <div className="mt-2 sm:mt-3 flex items-center gap-2.5 sm:gap-3.5 self-center">
                  <IsometricDiamondTile
                    colorId={selectedChallenge.colorGroup}
                    active
                    size="md"
                    showCircuit
                  />
                  <div className="space-y-0.5 text-left">
                    <div className="font-mono-tabular text-[11px] sm:text-xs font-medium text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
                      step {selectedChallenge.index + 1} · {selectedChallenge.inputLabel}{' '}
                      <span className="text-[var(--cp-text-primary)]">
                        → {selectedChallenge.solutionLabel}
                      </span>
                    </div>
                    <div className="font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-muted)]">
                      {selectedMeta.forkNote}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: 5 Solution Outputs with Isometric Diamond Tiles + Lower-Right Trade-Off Alert Box */}
            <div
              ref={rightListRef}
              className="relative z-10 order-3 lg:order-3 min-w-0 min-[420px]:col-span-1 lg:col-span-4 pointer-events-none flex flex-col gap-2.5 sm:gap-3.5 lg:gap-4 items-start lg:pl-4 xl:pl-6"
            >
              <div className="lg:hidden font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--cp-text-muted)] pb-0.5">
                Outputs
              </div>
              {IO_PATHWAYS.map((pathway, idx) => {
                const selected = idx === selectedIndex;
                const meta = PATHWAY_META[pathway.id];
                const isCrimsonBranch = idx === 4;
                return (
                  <div
                    key={pathway.id}
                    className={`flex flex-col items-start ${isCrimsonBranch ? 'mt-2 sm:mt-3 lg:mt-4 pt-1 sm:pt-2' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectChallenge(idx);
                        handleSolutionAction(pathway);
                      }}
                      onPointerEnter={() => handleLineEnter('out', idx)}
                      onPointerLeave={() => handleLineLeave('out', idx)}
                      className={`pointer-events-auto group flex items-center gap-2.5 sm:gap-3 lg:gap-3.5 text-left cursor-pointer transition-opacity ${
                        selected ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      <span
                        ref={(el) => {
                          outTileRefs.current[idx] = el;
                        }}
                        className="inline-flex items-center"
                      >
                        <IsometricDiamondTile colorId={pathway.colorGroup} active={selected} />
                      </span>
                      <div className="space-y-0.5">
                        <div
                          className={`font-mono-tabular text-[11px] sm:text-xs lg:text-[13px] leading-tight transition-colors ${
                            isCrimsonBranch
                              ? 'text-[#B83D4E] dark:text-[#FF5268] font-medium'
                              : selected
                              ? 'text-[var(--cp-text-primary)] font-semibold'
                              : 'text-[var(--cp-text-primary)]/90 group-hover:text-[var(--cp-accent)]'
                          }`}
                        >
                          {pathway.solutionLabel}
                        </div>
                        <div className="font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-muted)]">
                          {meta.outputSub}
                        </div>
                      </div>
                    </button>

                    {isCrimsonBranch && (
                      <button
                        type="button"
                        onClick={() => handleSolutionAction(pathway)}
                        className="pointer-events-auto mt-2 sm:mt-3 ml-9 sm:ml-11 lg:ml-14 rounded-lg border border-[#B83D4E]/45 dark:border-[#FF5268]/45 bg-[#B83D4E]/[0.06] dark:bg-[#2a1216]/75 px-3 py-1.5 sm:px-3.5 sm:py-2 text-left hover:border-[#B83D4E] dark:hover:border-[#FF5268] transition-colors cursor-pointer"
                      >
                        <div className="font-mono-tabular text-[10px] sm:text-[11px] font-medium text-[#B83D4E] dark:text-[#FF5268]">
                          Trade-offs surfaced
                        </div>
                        <div className="font-mono-tabular text-[9.5px] sm:text-[10px] text-[#9a3544] dark:text-[#f29aa6] mt-0.5">
                          downsides paired · compare roles →
                        </div>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Legend Row */}
        <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-muted)]">
          <span>Hover to rotate · drag on touch · arrow keys when focused</span>
          <span className="hidden sm:inline">Connected lines flow continuously and stay attached as the sandbox turns.</span>
        </div>
      </div>
    </section>
  );
}
