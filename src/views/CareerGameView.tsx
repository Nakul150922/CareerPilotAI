import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw, LogOut } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';
type DifficultyMode = 'standard' | 'executive';

interface HudSnapshot {
  score: number;
  highScore: number;
  stability: number;
  maxStability: number;
  sector: number;
  sectorName: string;
  collectedInSector: number;
  sectorTarget: number;
  streak: number;
  peakStreak: number;
  totalCollected: number;
  focusCharge: number;
  dashReady: boolean;
  bannerText: string;
}

interface Vec2 {
  x: number;
  y: number;
}

interface EvidenceNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  label: string;
  pulsePhase: number;
}

interface ChargerHazard {
  kind: 'charger';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  state: 'patrol' | 'windup' | 'lunge' | 'recover';
  timer: number;
  aimAngle: number;
  flashTimer: number;
}

interface VolatilityZone {
  kind: 'volatility';
  x: number;
  y: number;
  radius: number;
  elapsed: number;
  windupDuration: number;
  detonated: boolean;
}

interface SweeperBeam {
  kind: 'sweeper';
  axis: 'x' | 'y';
  pos: number;
  thickness: number;
  elapsed: number;
  windupDuration: number;
  activeDuration: number;
}

type Hazard = ChargerHazard | VolatilityZone | SweeperBeam;

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const SECTOR_CONFIGS = [
  { name: 'Foundation', target: 6, maxChargers: 2, hazardInterval: 2.8, speedMul: 1.0 },
  { name: 'Specialization', target: 8, maxChargers: 3, hazardInterval: 2.35, speedMul: 1.14 },
  { name: 'Market Shift', target: 9, maxChargers: 3, hazardInterval: 2.0, speedMul: 1.28 },
  { name: 'Leadership', target: 10, maxChargers: 4, hazardInterval: 1.7, speedMul: 1.4 },
  { name: 'Mastery', target: 12, maxChargers: 5, hazardInterval: 1.45, speedMul: 1.54 },
] as const;

const NODE_COLORS = ['#55B8FF', '#65E6A5', '#B58CFF', '#FFD166'] as const;
const NODE_LABELS = ['Evidence', 'Skill', 'Audit', 'Signal'] as const;
const HIGH_SCORE_KEY = 'careerpilot_trajectory_highscore_v1';
const PARTICLE_POOL_SIZE = 140;

class SynthFx {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public pickup(streak: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [440, 493.88, 554.37, 659.25, 739.99, 880];
    const freq = scale[Math.min(streak, scale.length - 1)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public dash() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.12);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public focusPulse() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 495, 660].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.025);
      gain.gain.setValueAtTime(0.06, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.025);
      osc.stop(now + 0.3);
    });
  }

  public hit() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public shatter() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public sectorClear() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.08, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.26);
    });
  }

  public dispose() {
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function loadHighScore(): number {
  try {
    const val = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    return Number.isFinite(val) ? Math.max(0, Math.floor(val)) : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score: number) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(Math.floor(score)));
  } catch {
    // Ignore storage quota errors
  }
}

export function CareerGameView() {
  const { setActiveView } = useWorkspace();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sfxRef = useRef<SynthFx>(new SynthFx());

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('standard');
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    score: 0,
    highScore: loadHighScore(),
    stability: 100,
    maxStability: 100,
    sector: 1,
    sectorName: SECTOR_CONFIGS[0].name,
    collectedInSector: 0,
    sectorTarget: SECTOR_CONFIGS[0].target,
    streak: 0,
    peakStreak: 0,
    totalCollected: 0,
    focusCharge: 0,
    dashReady: true,
    bannerText: '',
  }));

  const simRef = useRef({
    state: 'TITLE_MENU' as GameState,
    difficulty: 'standard' as DifficultyMode,
    width: 1200,
    height: 760,
    cameraPan: 0,
    hitstopTimer: 0,
    shakeMag: 0,
    player: {
      x: 600,
      y: 380,
      vx: 0,
      vy: 0,
      radius: 14,
      facingAngle: -Math.PI / 2,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirY: -1,
      invulnTimer: 0,
      hitFlashTimer: 0,
      squashX: 1,
      squashY: 1,
    },
    score: 0,
    highScore: loadHighScore(),
    stability: 100,
    maxStability: 100,
    sectorIdx: 0,
    collectedInSector: 0,
    totalCollected: 0,
    streak: 0,
    peakStreak: 0,
    streakTimer: 0,
    focusCharge: 0,
    focusActiveTimer: 0,
    bannerText: '',
    bannerTimer: 0,
    hazardSpawnTimer: 1.5,
    nodes: [] as EvidenceNode[],
    hazards: [] as Hazard[],
    particles: Array.from({ length: PARTICLE_POOL_SIZE }, (): Particle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#C9ED72',
    })),
    particleCursor: 0,
    heldKeys: new Set<string>(),
    dashBufferTimer: 0,
    focusBufferTimer: 0,
    pointerSteer: null as Vec2 | null,
    lastHudPush: 0,
  });

  const spawnParticles = (x: number, y: number, color: string, count: number, speed = 170) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const p = s.particles[s.particleCursor];
      s.particleCursor = (s.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const mag = speed * (0.35 + Math.random() * 0.85);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * mag;
      p.vy = Math.sin(angle) * mag;
      p.maxLife = 0.28 + Math.random() * 0.28;
      p.life = p.maxLife;
      p.size = 2 + Math.random() * 2.8;
      p.color = color;
    }
  };

  const spawnNode = (w: number, h: number, avoidX: number, avoidY: number): EvidenceNode => {
    const margin = 74;
    let x = margin + Math.random() * Math.max(80, w - margin * 2);
    let y = margin + Math.random() * Math.max(80, h - margin * 2);
    if (Math.hypot(x - avoidX, y - avoidY) < 110) {
      x = clamp(w - x, margin, w - margin);
      y = clamp(h - y, margin, h - margin);
    }
    const idx = Math.floor(Math.random() * NODE_COLORS.length);
    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 26,
      vy: (Math.random() - 0.5) * 26,
      radius: 10,
      color: NODE_COLORS[idx],
      label: NODE_LABELS[idx],
      pulsePhase: Math.random() * Math.PI * 2,
    };
  };

  const syncHudNow = useCallback(() => {
    const s = simRef.current;
    const sec = SECTOR_CONFIGS[s.sectorIdx] ?? SECTOR_CONFIGS[0];
    setHud({
      score: Math.round(s.score),
      highScore: Math.round(s.highScore),
      stability: Math.max(0, Math.round(s.stability)),
      maxStability: s.maxStability,
      sector: s.sectorIdx + 1,
      sectorName: sec.name,
      collectedInSector: s.collectedInSector,
      sectorTarget: sec.target,
      streak: s.streak,
      peakStreak: s.peakStreak,
      totalCollected: s.totalCollected,
      focusCharge: Math.round(s.focusCharge),
      dashReady: s.player.dashCooldown <= 0,
      bannerText: s.bannerTimer > 0 ? s.bannerText : '',
    });
  }, []);

  const startNewRun = useCallback(
    (chosenDifficulty: DifficultyMode) => {
      sfxRef.current.unlock();
      const s = simRef.current;
      const w = s.width;
      const h = s.height;

      s.state = 'PLAYING';
      s.difficulty = chosenDifficulty;
      s.hitstopTimer = 0;
      s.shakeMag = 0;
      s.score = 0;
      s.stability = chosenDifficulty === 'executive' ? 80 : 100;
      s.maxStability = s.stability;
      s.sectorIdx = 0;
      s.collectedInSector = 0;
      s.totalCollected = 0;
      s.streak = 0;
      s.peakStreak = 0;
      s.streakTimer = 0;
      s.focusCharge = 0;
      s.focusActiveTimer = 0;
      s.bannerText = 'Sector 01 · Foundation';
      s.bannerTimer = 2.0;
      s.hazardSpawnTimer = 1.6;
      s.dashBufferTimer = 0;
      s.focusBufferTimer = 0;
      s.pointerSteer = null;

      s.player = {
        x: w * 0.5,
        y: h * 0.5,
        vx: 0,
        vy: 0,
        radius: 14,
        facingAngle: -Math.PI / 2,
        dashTimer: 0,
        dashCooldown: 0,
        dashDirX: 0,
        dashDirY: -1,
        invulnTimer: 0.9,
        hitFlashTimer: 0,
        squashX: 1,
        squashY: 1,
      };

      s.nodes = Array.from({ length: 4 }, () => spawnNode(w, h, s.player.x, s.player.y));
      s.hazards = [
        {
          kind: 'charger',
          x: w * 0.18,
          y: h * 0.22,
          vx: 45,
          vy: 28,
          radius: 15,
          state: 'patrol',
          timer: 1.8,
          aimAngle: 0,
          flashTimer: 0,
        },
      ];
      for (const p of s.particles) p.active = false;

      setGameState('PLAYING');
      syncHudNow();
    },
    [syncHudNow]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sfxRef.current.muted = next;
      return next;
    });
  }, []);

  const togglePause = useCallback(() => {
    const s = simRef.current;
    if (s.state === 'PLAYING') {
      s.state = 'PAUSED';
      s.heldKeys.clear();
      s.pointerSteer = null;
      setGameState('PAUSED');
    } else if (s.state === 'PAUSED') {
      s.state = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = simRef.current;

      if (e.code === 'KeyM') {
        toggleMute();
        return;
      }

      if (e.code === 'Escape') {
        if (s.state === 'PLAYING' || s.state === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (s.state === 'TITLE_MENU' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        startNewRun(s.difficulty);
        return;
      }

      if (s.state !== 'PLAYING') return;

      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)
      ) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (e.code === 'Space') {
          s.dashBufferTimer = 0.14;
        }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
          s.focusBufferTimer = 0.14;
        }
      }

      s.heldKeys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.heldKeys.delete(e.code);
    };

    const onBlur = () => {
      simRef.current.heldKeys.clear();
      simRef.current.pointerSteer = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [startNewRun, toggleMute, togglePause]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, rect.width);
      const h = Math.max(320, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      simRef.current.width = w;
      simRef.current.height = h;
      simRef.current.player.x = clamp(simRef.current.player.x, 28, w - 28);
      simRef.current.player.y = clamp(simRef.current.player.y, 28, h - 28);
    };

    handleResize();
    const ro = new ResizeObserver(() => requestAnimationFrame(handleResize));
    ro.observe(container);

    const stepSimulation = (dt: number, now: number) => {
      const s = simRef.current;
      const w = s.width;
      const h = s.height;
      s.cameraPan += dt * 16;

      if (s.state === 'TITLE_MENU') {
        return;
      }

      if (s.state !== 'PLAYING') {
        return;
      }

      if (s.hitstopTimer > 0) {
        s.hitstopTimer = Math.max(0, s.hitstopTimer - dt);
        s.shakeMag *= Math.exp(-10 * dt);
        return;
      }

      const sectorCfg = SECTOR_CONFIGS[s.sectorIdx] ?? SECTOR_CONFIGS[0];
      const diffMult = s.difficulty === 'executive' ? 1.2 : 1.0;

      // Update timers
      s.dashBufferTimer = Math.max(0, s.dashBufferTimer - dt);
      s.focusBufferTimer = Math.max(0, s.focusBufferTimer - dt);
      s.bannerTimer = Math.max(0, s.bannerTimer - dt);
      s.focusActiveTimer = Math.max(0, s.focusActiveTimer - dt);
      s.shakeMag *= Math.exp(-12 * dt);

      if (s.streakTimer > 0) {
        s.streakTimer -= dt;
        if (s.streakTimer <= 0) {
          s.streak = 0;
        }
      }

      const pl = s.player;
      pl.dashCooldown = Math.max(0, pl.dashCooldown - dt);
      pl.invulnTimer = Math.max(0, pl.invulnTimer - dt);
      pl.hitFlashTimer = Math.max(0, pl.hitFlashTimer - dt);
      pl.squashX += (1 - pl.squashX) * Math.min(1, dt * 14);
      pl.squashY += (1 - pl.squashY) * Math.min(1, dt * 14);

      // Input vector (held WASD / Arrows or touch steer)
      let ix = 0;
      let iy = 0;
      if (s.heldKeys.has('KeyA') || s.heldKeys.has('ArrowLeft')) ix -= 1;
      if (s.heldKeys.has('KeyD') || s.heldKeys.has('ArrowRight')) ix += 1;
      if (s.heldKeys.has('KeyW') || s.heldKeys.has('ArrowUp')) iy -= 1;
      if (s.heldKeys.has('KeyS') || s.heldKeys.has('ArrowDown')) iy += 1;

      if (ix === 0 && iy === 0 && s.pointerSteer) {
        const dx = s.pointerSteer.x - pl.x;
        const dy = s.pointerSteer.y - pl.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          ix = dx / dist;
          iy = dy / dist;
        }
      }

      const mag = Math.hypot(ix, iy);
      if (mag > 0) {
        ix /= mag;
        iy /= mag;
        pl.facingAngle = Math.atan2(iy, ix);
      }

      // Edge-triggered Dash with buffer
      if (s.dashBufferTimer > 0 && pl.dashCooldown <= 0 && pl.dashTimer <= 0) {
        s.dashBufferTimer = 0;
        pl.dashTimer = 0.16;
        pl.dashCooldown = 0.72;
        pl.invulnTimer = Math.max(pl.invulnTimer, 0.22);
        pl.dashDirX = mag > 0 ? ix : Math.cos(pl.facingAngle);
        pl.dashDirY = mag > 0 ? iy : Math.sin(pl.facingAngle);
        pl.squashX = 1.38;
        pl.squashY = 0.72;
        sfxRef.current.dash();
        spawnParticles(pl.x, pl.y, '#C9ED72', 12, 180);
      }

      // Edge-triggered Focus Pulse (magnetizes Evidence nodes when charged >= 100)
      if (s.focusBufferTimer > 0 && s.focusCharge >= 100) {
        s.focusBufferTimer = 0;
        s.focusCharge = 0;
        s.focusActiveTimer = 2.4;
        s.shakeMag = Math.max(s.shakeMag, 4);
        sfxRef.current.focusPulse();
        spawnParticles(pl.x, pl.y, '#55B8FF', 24, 240);
      }

      // Player Movement
      if (pl.dashTimer > 0) {
        pl.dashTimer = Math.max(0, pl.dashTimer - dt);
        const dashSpeed = 690;
        pl.vx = pl.dashDirX * dashSpeed;
        pl.vy = pl.dashDirY * dashSpeed;
        if (Math.random() < 0.75) {
          spawnParticles(pl.x, pl.y, '#C9ED72', 1, 45);
        }
      } else {
        const moveSpeed = 305;
        const accel = 1 - Math.exp(-15 * dt);
        pl.vx += (ix * moveSpeed - pl.vx) * accel;
        pl.vy += (iy * moveSpeed - pl.vy) * accel;
      }

      pl.x = clamp(pl.x + pl.vx * dt, pl.radius + 14, w - pl.radius - 14);
      pl.y = clamp(pl.y + pl.vy * dt, pl.radius + 14, h - pl.radius - 14);

      // Update Evidence Nodes
      for (let i = s.nodes.length - 1; i >= 0; i--) {
        const node = s.nodes[i];
        node.pulsePhase += dt * 3.2;

        if (s.focusActiveTimer > 0) {
          const dx = pl.x - node.x;
          const dy = pl.y - node.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          node.x += (dx / dist) * 340 * dt;
          node.y += (dy / dist) * 340 * dt;
        } else {
          node.x += node.vx * dt;
          node.y += node.vy * dt;
          if (node.x < 48 || node.x > w - 48) node.vx *= -1;
          if (node.y < 64 || node.y > h - 48) node.vy *= -1;
        }

        const pickupDist = pl.radius + node.radius + 6;
        if (Math.hypot(pl.x - node.x, pl.y - node.y) <= pickupDist) {
          s.streak += 1;
          s.peakStreak = Math.max(s.peakStreak, s.streak);
          s.streakTimer = 4.2;
          s.score += 100 * (1 + Math.min(5, s.streak - 1) * 0.25);
          if (s.score > s.highScore) {
            s.highScore = s.score;
            saveHighScore(s.highScore);
          }
          s.focusCharge = Math.min(100, s.focusCharge + 25);
          s.collectedInSector += 1;
          s.totalCollected += 1;
          pl.squashX = 1.24;
          pl.squashY = 0.82;
          sfxRef.current.pickup(s.streak);
          spawnParticles(node.x, node.y, node.color, 14, 190);
          s.nodes.splice(i, 1);
          s.nodes.push(spawnNode(w, h, pl.x, pl.y));

          // Check sector progression
          if (s.collectedInSector >= sectorCfg.target) {
            if (s.sectorIdx + 1 >= SECTOR_CONFIGS.length) {
              s.state = 'VICTORY';
              s.score += s.stability * 10;
              if (s.score > s.highScore) {
                s.highScore = s.score;
                saveHighScore(s.highScore);
              }
              sfxRef.current.sectorClear();
              setGameState('VICTORY');
              syncHudNow();
              return;
            } else {
              s.sectorIdx += 1;
              s.collectedInSector = 0;
              s.stability = Math.min(s.maxStability, s.stability + 15);
              const nextSec = SECTOR_CONFIGS[s.sectorIdx];
              s.bannerText = `Sector 0${s.sectorIdx + 1} · ${nextSec.name}`;
              s.bannerTimer = 2.4;
              sfxRef.current.sectorClear();
              spawnParticles(pl.x, pl.y, '#C9ED72', 26, 260);
            }
          }
        }
      }

      // Spawn Hazards cleanly
      s.hazardSpawnTimer -= dt;
      if (s.hazardSpawnTimer <= 0) {
        s.hazardSpawnTimer = sectorCfg.hazardInterval / diffMult;
        const chargerCount = s.hazards.filter((hz) => hz.kind === 'charger').length;
        const roll = Math.random();

        if (roll < 0.36 && chargerCount < sectorCfg.maxChargers) {
          const edge = Math.floor(Math.random() * 4);
          const sx = edge === 0 ? 32 : edge === 1 ? w - 32 : 60 + Math.random() * (w - 120);
          const sy = edge === 2 ? 32 : edge === 3 ? h - 32 : 60 + Math.random() * (h - 120);
          s.hazards.push({
            kind: 'charger',
            x: sx,
            y: sy,
            vx: (Math.random() - 0.5) * 90,
            vy: (Math.random() - 0.5) * 90,
            radius: 15,
            state: 'patrol',
            timer: 1.5 + Math.random() * 1.1,
            aimAngle: 0,
            flashTimer: 0,
          });
        } else if (roll < 0.72) {
          const tx = clamp(pl.x + (Math.random() - 0.5) * 140, 70, w - 70);
          const ty = clamp(pl.y + (Math.random() - 0.5) * 140, 70, h - 70);
          s.hazards.push({
            kind: 'volatility',
            x: tx,
            y: ty,
            radius: 62 + s.sectorIdx * 5,
            elapsed: 0,
            windupDuration: Math.max(0.65, 1.05 - s.sectorIdx * 0.06),
            detonated: false,
          });
        } else {
          const axis = Math.random() < 0.5 ? 'x' : 'y';
          const pos = axis === 'x' ? clamp(pl.x, 70, w - 70) : clamp(pl.y, 70, h - 70);
          s.hazards.push({
            kind: 'sweeper',
            axis,
            pos,
            thickness: 34,
            elapsed: 0,
            windupDuration: 0.9,
            activeDuration: 0.28,
          });
        }
      }

      const applyDamage = (amount: number) => {
        if (pl.invulnTimer > 0) return;
        s.stability = Math.max(0, s.stability - amount);
        s.streak = 0;
        pl.invulnTimer = 0.95;
        pl.hitFlashTimer = 0.22;
        pl.squashX = 0.75;
        pl.squashY = 1.3;
        s.hitstopTimer = 0.055;
        s.shakeMag = 11;
        sfxRef.current.hit();
        spawnParticles(pl.x, pl.y, '#FF5268', 18, 230);

        if (s.stability <= 0) {
          s.state = 'GAME_OVER';
          setGameState('GAME_OVER');
          syncHudNow();
        }
      };

      // Update Hazards
      for (let i = s.hazards.length - 1; i >= 0; i--) {
        const hz = s.hazards[i];
        if (hz.kind === 'charger') {
          hz.flashTimer = Math.max(0, hz.flashTimer - dt);
          hz.timer -= dt;
          if (hz.state === 'patrol') {
            hz.x += hz.vx * dt * sectorCfg.speedMul;
            hz.y += hz.vy * dt * sectorCfg.speedMul;
            if (hz.x < 36 || hz.x > w - 36) hz.vx *= -1;
            if (hz.y < 36 || hz.y > h - 36) hz.vy *= -1;
            if (hz.timer <= 0) {
              hz.state = 'windup';
              hz.timer = 0.72 / diffMult;
              hz.aimAngle = Math.atan2(pl.y - hz.y, pl.x - hz.x);
            }
          } else if (hz.state === 'windup') {
            // Track slightly during early windup before locking
            if (hz.timer > 0.25) {
              hz.aimAngle = Math.atan2(pl.y - hz.y, pl.x - hz.x);
            }
            if (hz.timer <= 0) {
              hz.state = 'lunge';
              hz.timer = 0.44;
              const lungeSpeed = 480 * sectorCfg.speedMul * diffMult;
              hz.vx = Math.cos(hz.aimAngle) * lungeSpeed;
              hz.vy = Math.sin(hz.aimAngle) * lungeSpeed;
            }
          } else if (hz.state === 'lunge') {
            hz.x += hz.vx * dt;
            hz.y += hz.vy * dt;
            if (hz.x < 24 || hz.x > w - 24) hz.vx *= -0.7;
            if (hz.y < 24 || hz.y > h - 24) hz.vy *= -0.7;
            if (hz.timer <= 0) {
              hz.state = 'recover';
              hz.timer = 0.85;
              hz.vx *= 0.2;
              hz.vy *= 0.2;
            }
          } else {
            hz.x += hz.vx * dt;
            hz.y += hz.vy * dt;
            if (hz.timer <= 0) {
              hz.state = 'patrol';
              hz.timer = 1.6;
              hz.vx = (Math.random() - 0.5) * 110;
              hz.vy = (Math.random() - 0.5) * 110;
            }
          }

          const dist = Math.hypot(pl.x - hz.x, pl.y - hz.y);
          if (dist < pl.radius + hz.radius) {
            if (pl.dashTimer > 0 && hz.state === 'recover') {
              // Counter-shatter stunned drone!
              s.score += 250;
              s.hitstopTimer = 0.048;
              s.shakeMag = Math.max(s.shakeMag, 7);
              sfxRef.current.shatter();
              spawnParticles(hz.x, hz.y, '#FFD166', 20, 260);
              s.hazards.splice(i, 1);
              continue;
            } else {
              applyDamage(20);
            }
          }
        } else if (hz.kind === 'volatility') {
          hz.elapsed += dt;
          if (!hz.detonated && hz.elapsed >= hz.windupDuration) {
            hz.detonated = true;
            s.shakeMag = Math.max(s.shakeMag, 5);
            spawnParticles(hz.x, hz.y, '#FF5268', 16, 210);
            if (Math.hypot(pl.x - hz.x, pl.y - hz.y) <= hz.radius + pl.radius * 0.6) {
              applyDamage(22);
            }
          }
          if (hz.elapsed >= hz.windupDuration + 0.25) {
            s.hazards.splice(i, 1);
          }
        } else if (hz.kind === 'sweeper') {
          hz.elapsed += dt;
          if (
            hz.elapsed >= hz.windupDuration &&
            hz.elapsed <= hz.windupDuration + hz.activeDuration
          ) {
            const delta = hz.axis === 'x' ? Math.abs(pl.x - hz.pos) : Math.abs(pl.y - hz.pos);
            if (delta <= hz.thickness * 0.5 + pl.radius * 0.65) {
              applyDamage(20);
            }
          }
          if (hz.elapsed >= hz.windupDuration + hz.activeDuration + 0.12) {
            s.hazards.splice(i, 1);
          }
        }
      }

      // Update Pooled Particles
      for (const p of s.particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }

      if (now - s.lastHudPush > 90) {
        s.lastHudPush = now;
        syncHudNow();
      }
    };

    const drawArena = () => {
      const s = simRef.current;
      const w = s.width;
      const h = s.height;

      const shakeX = s.shakeMag > 0.2 ? (Math.random() - 0.5) * s.shakeMag : 0;
      const shakeY = s.shakeMag > 0.2 ? (Math.random() - 0.5) * s.shakeMag : 0;

      ctx.save();
      ctx.fillStyle = '#10120F';
      ctx.fillRect(0, 0, w, h);

      ctx.translate(shakeX, shakeY);

      // Subtle drifting blueprint grid
      const gridSize = 56;
      const ox = (s.cameraPan * 0.5) % gridSize;
      const oy = (s.cameraPan * 0.3) % gridSize;
      ctx.strokeStyle = 'rgba(201, 237, 114, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = -ox; gx <= w; gx += gridSize) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = -oy; gy <= h; gy += gridSize) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Perimeter safety boundary
      ctx.strokeStyle = 'rgba(201, 209, 195, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(12, 12, w - 24, h - 24);

      if (s.state === 'TITLE_MENU') {
        // Atmospheric Title Screen world preview: drifting nodes & orbital cube vectors
        const cx = w * 0.68;
        const cy = h * 0.5;
        ctx.strokeStyle = 'rgba(201, 237, 114, 0.16)';
        ctx.lineWidth = 1.2;
        for (let r = 80; r <= 240; r += 80) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let i = 0; i < 6; i++) {
          const ang = s.cameraPan * 0.025 + (i * Math.PI) / 3;
          const nx = cx + Math.cos(ang) * 160;
          const ny = cy + Math.sin(ang) * 160;
          ctx.fillStyle = NODE_COLORS[i % NODE_COLORS.length];
          ctx.beginPath();
          ctx.arc(nx, ny, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      // Draw Sweeper Beams & Volatility Zones underneath entities
      for (const hz of s.hazards) {
        if (hz.kind === 'volatility') {
          const u = clamp(hz.elapsed / hz.windupDuration, 0, 1);
          ctx.save();
          ctx.beginPath();
          ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
          if (!hz.detonated) {
            ctx.fillStyle = `rgba(255, 82, 104, ${(0.06 + u * 0.14).toFixed(3)})`;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 82, 104, 0.72)';
            ctx.setLineDash([6, 5]);
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(hz.x, hz.y, hz.radius * u, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(255, 82, 104, 0.34)';
            ctx.fill();
          }
          ctx.restore();
        } else if (hz.kind === 'sweeper') {
          const isWarning = hz.elapsed < hz.windupDuration;
          const isActive =
            hz.elapsed >= hz.windupDuration &&
            hz.elapsed <= hz.windupDuration + hz.activeDuration;
          ctx.save();
          if (isWarning) {
            const alpha = 0.12 + 0.14 * Math.sin(hz.elapsed * 22);
            ctx.fillStyle = `rgba(255, 209, 102, ${alpha.toFixed(3)})`;
            if (hz.axis === 'x') ctx.fillRect(hz.pos - hz.thickness / 2, 12, hz.thickness, h - 24);
            else ctx.fillRect(12, hz.pos - hz.thickness / 2, w - 24, hz.thickness);
          } else if (isActive) {
            ctx.fillStyle = 'rgba(255, 82, 104, 0.78)';
            if (hz.axis === 'x') ctx.fillRect(hz.pos - hz.thickness / 2, 12, hz.thickness, h - 24);
            else ctx.fillRect(12, hz.pos - hz.thickness / 2, w - 24, hz.thickness);
          }
          ctx.restore();
        }
      }

      // Draw Evidence Nodes
      for (const node of s.nodes) {
        const pulse = 1 + Math.sin(node.pulsePhase) * 0.14;
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.scale(pulse, pulse);

        ctx.strokeStyle = node.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -node.radius);
        ctx.lineTo(node.radius, 0);
        ctx.lineTo(0, node.radius);
        ctx.lineTo(-node.radius, 0);
        ctx.closePath();
        ctx.fillStyle = '#171A16';
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Charger Drones
      for (const hz of s.hazards) {
        if (hz.kind !== 'charger') continue;
        ctx.save();
        if (hz.state === 'windup') {
          ctx.beginPath();
          ctx.setLineDash([6, 6]);
          ctx.moveTo(hz.x, hz.y);
          ctx.lineTo(hz.x + Math.cos(hz.aimAngle) * 240, hz.y + Math.sin(hz.aimAngle) * 240);
          ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.translate(hz.x, hz.y);
        ctx.fillStyle =
          hz.state === 'recover'
            ? '#647F2D'
            : hz.state === 'windup'
              ? '#FFD166'
              : '#FF5268';
        ctx.beginPath();
        ctx.moveTo(0, -hz.radius);
        ctx.lineTo(hz.radius, hz.radius * 0.8);
        ctx.lineTo(0, hz.radius * 0.4);
        ctx.lineTo(-hz.radius, hz.radius * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Draw Pooled Particles
      for (const p of s.particles) {
        if (!p.active) continue;
        const alpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Draw Player Craft
      const pl = s.player;
      ctx.save();
      ctx.translate(pl.x, pl.y);
      if (s.focusActiveTimer > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(85, 184, 255, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.rotate(pl.facingAngle + Math.PI / 2);
      ctx.scale(pl.squashX, pl.squashY);

      const blinkOff = pl.invulnTimer > 0 && Math.floor(pl.invulnTimer * 18) % 2 === 1;
      ctx.fillStyle = pl.hitFlashTimer > 0 ? '#FFFFFF' : blinkOff ? 'rgba(201, 237, 114, 0.45)' : '#C9ED72';
      ctx.beginPath();
      ctx.moveTo(0, -pl.radius - 2);
      ctx.lineTo(pl.radius * 0.9, pl.radius * 0.95);
      ctx.lineTo(0, pl.radius * 0.45);
      ctx.lineTo(-pl.radius * 0.9, pl.radius * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    };

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      stepSimulation(dt, now);
      drawArena();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      sfxRef.current.dispose();
    };
  }, [syncHudNow]);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.state !== 'PLAYING') return;
    if (e.buttons === 0 && e.pointerType !== 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    simRef.current.pointerSteer = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  return (
    <div
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-[#10120F] text-white select-none"
    >
      {/* Isolated Full-Viewport Game Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Trajectory interactive career signal navigation canvas"
        onPointerDown={handleCanvasPointer}
        onPointerMove={handleCanvasPointer}
        onPointerUp={() => {
          simRef.current.pointerSteer = null;
        }}
        onPointerCancel={() => {
          simRef.current.pointerSteer = null;
        }}
        className="absolute inset-0 block h-full w-full touch-none"
      />

      {/* Low-Occlusion Playing HUD (Zero backdrop-filter, >= 88% unobstructed playfield) */}
      {gameState !== 'TITLE_MENU' && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 sm:gap-4 p-3 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 sm:gap-5 bg-[#171A16]/90 border border-[#34382E] rounded-md px-3 py-1.5 sm:px-4 sm:py-2.5 max-w-[calc(100%-6rem)] sm:max-w-none">
            <div>
              <div className="font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#9AA592]">
                Score
              </div>
              <div className="font-mono-tabular text-sm sm:text-base font-bold text-white">
                {hud.score}
              </div>
            </div>

            <div>
              <div className="font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#9AA592]">
                Sector 0{hud.sector}/05 · {hud.sectorName}
              </div>
              <div className="font-mono-tabular text-sm sm:text-base font-bold text-[#C9ED72]">
                {hud.collectedInSector}/{hud.sectorTarget} Nodes
              </div>
            </div>

            <div>
              <div className="font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#9AA592]">
                Stability
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-14 sm:w-20 h-2 bg-[#25341B] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#65E6A5] transition-[width] duration-150"
                    style={{ width: `${(hud.stability / hud.maxStability) * 100}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-white">
                  {hud.stability}
                </span>
              </div>
            </div>

            <div>
              <div className="font-mono-tabular text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#9AA592]">
                Streak · Focus
              </div>
              <div className="font-mono-tabular text-xs font-semibold text-[#55B8FF]">
                x{hud.streak} · {hud.focusCharge}%
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="p-2.5 min-h-[40px] min-w-[40px] rounded-md bg-[#171A16]/90 border border-[#34382E] text-white hover:border-[#C9ED72] cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={togglePause}
              aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
              className="p-2.5 min-h-[40px] min-w-[40px] rounded-md bg-[#171A16]/90 border border-[#34382E] text-white hover:border-[#C9ED72] cursor-pointer"
            >
              {gameState === 'PAUSED' ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Brief Non-Blocking Sector Banner */}
      {gameState === 'PLAYING' && hud.bannerText && (
        <div className="pointer-events-none absolute inset-x-0 top-28 sm:top-24 z-10 flex justify-center px-3">
          <div className="font-mono-tabular text-xs uppercase tracking-[0.18em] px-4 py-1.5 rounded bg-[#171A16]/90 border border-[#34382E] text-[#C9ED72]">
            {hud.bannerText}
          </div>
        </div>
      )}

      {/* Touch Dash / Focus Quick Actions on Touch Devices */}
      {gameState === 'PLAYING' && (
        <div className="pointer-events-auto md:hidden absolute bottom-5 right-5 z-10 flex items-center gap-2.5">
          <button
            type="button"
            disabled={hud.focusCharge < 100}
            onClick={() => {
              simRef.current.focusBufferTimer = 0.14;
            }}
            className="px-4 py-3 text-xs font-semibold rounded-md bg-[#171A16]/90 border border-[#55B8FF] text-[#55B8FF] disabled:opacity-35"
          >
            Focus ({hud.focusCharge}%)
          </button>
          <button
            type="button"
            onClick={() => {
              simRef.current.dashBufferTimer = 0.14;
            }}
            className="px-5 py-3 text-xs font-semibold rounded-md bg-[#C9ED72] text-[#10120F]"
          >
            Dash
          </button>
        </div>
      )}

      {/* TITLE SCREEN */}
      {gameState === 'TITLE_MENU' && (
        <div className="absolute inset-0 z-20 flex items-center overflow-y-auto px-5 py-8 sm:px-14 bg-[#10120F]/75">
          <div className="max-w-xl w-full space-y-6 sm:space-y-7 my-auto">
            {/* Bespoke Inline SVG Title Lockup */}
            <div className="space-y-4">
              <svg
                viewBox="0 0 360 64"
                className="w-64 sm:w-80 max-w-full h-auto"
                aria-label="Trajectory: Career Signal Runner"
              >
                <polygon
                  points="24,8 42,26 24,54 6,26"
                  fill="none"
                  stroke="#C9ED72"
                  strokeWidth="2.5"
                />
                <circle cx="24" cy="26" r="4.5" fill="#55B8FF" />
                <text
                  x="60"
                  y="34"
                  fill="#FFFFFF"
                  fontFamily="DM Sans, sans-serif"
                  fontWeight="700"
                  fontSize="28"
                  letterSpacing="-0.02em"
                >
                  TRAJECTORY
                </text>
                <text
                  x="61"
                  y="52"
                  fill="#9AA592"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="10.5"
                  letterSpacing="0.16em"
                >
                  CAREER SIGNAL NAVIGATION
                </text>
              </svg>

              <p className="text-sm sm:text-base text-[#C9D1C3] leading-relaxed max-w-md">
                Navigate five market sectors collecting verified Evidence Nodes while evading
                telegraphed hype lunges and volatility shockwaves. Dash through recovering drones to
                shatter them.
              </p>
            </div>

            {/* Difficulty Selection */}
            <div className="inline-flex flex-wrap max-w-full items-center gap-1 p-1 rounded-md bg-[#171A16] border border-[#34382E]">
              <button
                type="button"
                onClick={() => {
                  setDifficulty('standard');
                  simRef.current.difficulty = 'standard';
                }}
                className={`px-3 sm:px-3.5 py-2 text-xs font-medium rounded cursor-pointer ${
                  difficulty === 'standard'
                    ? 'bg-[#C9ED72] text-[#10120F] font-semibold'
                    : 'text-[#C9D1C3] hover:text-white'
                }`}
              >
                Standard (100 Stability)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDifficulty('executive');
                  simRef.current.difficulty = 'executive';
                }}
                className={`px-3 sm:px-3.5 py-2 text-xs font-medium rounded cursor-pointer ${
                  difficulty === 'executive'
                    ? 'bg-[#C9ED72] text-[#10120F] font-semibold'
                    : 'text-[#C9D1C3] hover:text-white'
                }`}
              >
                Executive (80 Stability · Faster)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => startNewRun(difficulty)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-[#C9ED72] text-[#10120F] hover:bg-[#D9F59A] cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                <span>Start Game</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('overview')}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium rounded-md border border-[#34382E] bg-[#171A16] text-[#C9D1C3] hover:text-white cursor-pointer whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Exit to CareerPilot</span>
              </button>
            </div>

            <div className="font-mono-tabular text-xs text-[#9AA592]">
              WASD / Arrows Move · Space Dash · Shift Focus Pulse · M Mute · Esc Pause
              {hud.highScore > 0 ? ` · Best: ${hud.highScore}` : ''}
            </div>
          </div>
        </div>
      )}

      {/* PAUSE / VICTORY / GAME OVER MODAL */}
      {(gameState === 'PAUSED' || gameState === 'VICTORY' || gameState === 'GAME_OVER') && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-[#10120F]/85">
          <div className="w-full max-w-md border border-[#34382E] bg-[#171A16] rounded-lg p-5 sm:p-7 space-y-6 my-auto">
            <div className="space-y-1">
              <div className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#C9ED72]">
                {gameState === 'PAUSED'
                  ? 'Simulation Paused'
                  : gameState === 'VICTORY'
                    ? 'All 5 Sectors Cleared'
                    : 'Stability Depleted'}
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                {gameState === 'PAUSED'
                  ? 'Sector Hold'
                  : gameState === 'VICTORY'
                    ? 'Trajectory Mastered'
                    : 'Run Ended'}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 border-y border-[#34382E] py-4 text-xs">
              <div>
                <div className="text-[#9AA592]">Final Score</div>
                <div className="font-mono-tabular text-lg font-bold text-white mt-0.5">
                  {hud.score}
                </div>
              </div>
              <div>
                <div className="text-[#9AA592]">High Score</div>
                <div className="font-mono-tabular text-lg font-bold text-[#C9ED72] mt-0.5">
                  {hud.highScore}
                </div>
              </div>
              <div>
                <div className="text-[#9AA592]">Evidence Nodes</div>
                <div className="font-mono-tabular text-base font-semibold text-white mt-0.5">
                  {hud.totalCollected}
                </div>
              </div>
              <div>
                <div className="text-[#9AA592]">Peak Streak</div>
                <div className="font-mono-tabular text-base font-semibold text-[#55B8FF] mt-0.5">
                  x{hud.peakStreak}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {gameState === 'PAUSED' && (
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#C9ED72] text-[#10120F] hover:bg-[#D9F59A] cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  <span>Resume</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => startNewRun(difficulty)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#C9ED72] text-[#10120F] hover:bg-[#D9F59A] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{gameState === 'PAUSED' ? 'Restart' : 'Play Again'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('overview')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-md border border-[#34382E] text-[#C9D1C3] hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Exit Game</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
