import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './cockpit-warp.css';

interface CockpitWarpProps {
  /** While true, renders the live deep-space galaxy behind LoadingScreen with cockpit zoomed out of frame */
  loadingActive: boolean;
  /** Fired right at peak whiteout so the real Homepage mounts cleanly at scrollY=0 behind it */
  onRevealHome: () => void;
  /** Fired once the whiteout dissolves completely into the Homepage */
  onComplete: () => void;
}

interface Star {
  x: number;
  y: number;
  z: number;
  c: number;
  b: number;
  t: number;
  d: number;
}

interface Spark {
  a: number;
  r: number;
  s: number;
}

interface HudGeo {
  W: number;
  dotX: number;
  dotY: number;
  elbowX: number;
  elbowY: number;
  endX: number;
  leverX: number;
  leverBaseY: number;
  leverScale: number;
  lvDotX: number;
  lvDotY: number;
  lvElbowX: number;
  lvElbowY: number;
  lvEndX: number;
}

const WARP_T = 4.6;
const STAR_COLORS: readonly [number, number, number][] = [
  [255, 244, 232],
  [255, 226, 190],
  [255, 200, 150],
  [200, 220, 255],
  [160, 190, 255],
  [255, 255, 255],
];
const RING_BANDS: readonly [number, number, number][] = [
  [1.55, 0.05, 0.16],
  [1.68, 0.12, 0.32],
  [1.82, 0.03, 0.18],
  [1.95, 0.07, 0.26],
  [2.06, 0.02, 0.12],
];
const CAPTIONS: readonly [number, string, string][] = [
  [0, 'Thrusters engaged', '#8fe0ff'],
  [0.22, 'Accelerating', '#8fe0ff'],
  [0.45, 'Atmosphere contact', '#ffc27a'],
  [0.66, 'Hull temp critical', '#ff8a5a'],
  [0.85, 'Brace for impact', '#ff4d5e'],
];

const GA = 176.6;
const GS = 186.8;
const JP: readonly [number, number][] = [
  [656, 1456],
  [817.5, 1456],
  [836, 1548],
  [671, 1548],
];
const AL: readonly [number, number][] = [
  [680, 1477.3],
  [678.5, 1483],
  [677, 1489],
  [676, 1494.5],
  [675.8, 1500],
  [676.4, 1506.4],
  [678, 1512],
  [679.5, 1517.4],
  [681.8, 1522.6],
];
const AR: readonly [number, number][] = [
  [817.5, 1477.5],
  [819.2, 1483.3],
  [821.3, 1489],
  [822.4, 1494.4],
  [823.2, 1499.6],
  [823.5, 1506],
  [823.4, 1512.2],
  [822.6, 1517.4],
  [821.1, 1522.9],
];

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function sm(a: number, b: number, v: number): number {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function hs(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function lp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function vn(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  let xf = x - xi;
  let yf = y - yi;
  let zf = z - zi;
  xf *= xf * (3 - 2 * xf);
  yf *= yf * (3 - 2 * yf);
  zf *= zf * (3 - 2 * zf);
  return lp(
    lp(
      lp(hs(xi, yi, zi), hs(xi + 1, yi, zi), xf),
      lp(hs(xi, yi + 1, zi), hs(xi + 1, yi + 1, zi), xf),
      yf,
    ),
    lp(
      lp(hs(xi, yi, zi + 1), hs(xi + 1, yi, zi + 1), xf),
      lp(hs(xi, yi + 1, zi + 1), hs(xi + 1, yi + 1, zi + 1), xf),
      yf,
    ),
    zf,
  );
}

function fb(x: number, y: number, z: number, octaves: number): number {
  let a = 0.5;
  let s = 0;
  let n = 0;
  let cx = x;
  let cy = y;
  let cz = z;
  for (let i = 0; i < octaves; i++) {
    s += a * vn(cx, cy, cz);
    n += a;
    cx *= 2.03;
    cy *= 2.03;
    cz *= 2.03;
    a *= 0.5;
  }
  return s / n;
}

function nz(t: number, sd: number): number {
  return (
    Math.sin(t * 37 + sd * 11.3) * 0.5 +
    Math.sin(t * 61.7 + sd * 3.9) * 0.3 +
    Math.sin(t * 113 + sd * 7.7) * 0.2
  );
}

function mixc(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function poly(c: CanvasRenderingContext2D, pts: readonly [number, number][]) {
  c.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i) c.lineTo(pts[i][0], pts[i][1]);
    else c.moveTo(pts[i][0], pts[i][1]);
  }
  c.closePath();
}

function setThemeColor(hex: string) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = hex;
}

function computeHudGeo(W: number, H: number): HudGeo {
  const cx = W / 2;
  const cy = H * 0.44;
  const Rmax = Math.min(W, H) * 0.105;

  // Planet callout geometry (dot on upper-right rim -> 45deg up-right -> horizontal underline)
  const dotX = cx + Rmax * 0.16;
  const dotY = cy - Rmax * 0.56;
  const dx = clamp(W * 0.125, 36, 66);
  const dy = clamp(H * 0.105, 72, 114);
  const elbowX = Math.min(dotX + dx, W - 168);
  const elbowY = Math.max(76, dotY - dy);
  const endX = W - 18;

  // Physical cockpit lever bolted directly onto the center console right above the radar bezel
  const s = Math.max(W / 941, H / 1672);
  const leverX = (W - 941 * s) / 2 + 470.5 * s;
  const leverBaseY = H - 1672 * s + 1402 * s;
  const leverScale = clamp(s / 0.52, 0.82, 1.18);

  // Lever callout geometry (dot on upper-right edge of lever -> diagonal up-right -> horizontal underline)
  const lvDotX = leverX + 26 * leverScale;
  const lvDotY = leverBaseY - 76 * leverScale;
  const lvElbowX = Math.min(lvDotX + clamp(W * 0.08, 22, 42), W - 144);
  const lvElbowY = lvDotY - clamp(H * 0.048, 34, 52);
  const lvEndX = W - 18;

  return {
    W,
    dotX,
    dotY,
    elbowX,
    elbowY,
    endX,
    leverX,
    leverBaseY,
    leverScale,
    lvDotX,
    lvDotY,
    lvElbowX,
    lvElbowY,
    lvEndX,
  };
}

export function CockpitWarp({ loadingActive, onRevealHome, onComplete }: CockpitWarpProps) {
  const [revealingHome, setRevealingHome] = useState(false);
  const [planetLocked, setPlanetLocked] = useState(false);
  const [leverArmed, setLeverArmed] = useState(false);
  const [leverDragging, setLeverDragging] = useState(false);
  const [leverProgress, setLeverProgress] = useState(0);
  const [geo, setGeo] = useState<HudGeo>(() =>
    typeof window !== 'undefined'
      ? computeHudGeo(window.innerWidth, window.innerHeight)
      : computeHudGeo(390, 844),
  );

  const backdropRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const heatRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  const loadingRef = useRef(loadingActive);
  const warpActiveRef = useRef(false);
  const cockpitDropStartRef = useRef<number>(-1);
  const leverArmedRef = useRef(false);
  const leverProgRef = useRef(0);
  const leverDragStartYRef = useRef<number | null>(null);
  const leverDragStartProgRef = useRef(0);
  const enterFnRef = useRef<(() => void) | null>(null);

  const onRevealHomeRef = useRef(onRevealHome);
  const onCompleteRef = useRef(onComplete);
  onRevealHomeRef.current = onRevealHome;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prev = loadingRef.current;
    loadingRef.current = loadingActive;
    if (prev && !loadingActive) {
      cockpitDropStartRef.current = performance.now();
    }
  }, [loadingActive]);

  // Step 4 staged reveal: arm the cockpit lever & draw its "PUSH TO ENTER" callout AFTER
  // Step 1 (callout 0ms) -> Step 2 (NOVA BLAZE 460ms) -> Step 3 (NEW PLANET DISCOVERED 940ms)
  useEffect(() => {
    if (!planetLocked) {
      if (warpActiveRef.current) return;
      leverArmedRef.current = false;
      setLeverArmed(false);
      setLeverDragging(false);
      leverProgRef.current = 0;
      setLeverProgress(0);
      return;
    }
    const timer = window.setTimeout(() => {
      leverArmedRef.current = true;
      setLeverArmed(true);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(20);
        } catch {
          // ignore
        }
      }
    }, 1420);
    return () => window.clearTimeout(timer);
  }, [planetLocked]);

  useEffect(() => {
    const backdrop = backdropRef.current;
    const cv = cvRef.current;
    const hud = hudRef.current;
    const stage = stageRef.current;
    const rig = rigRef.current;
    const fx = fxRef.current;
    const alertEl = alertRef.current;
    const heatEl = heatRef.current;
    const heroEl = heroRef.current;
    const capEl = capRef.current;
    const flashEl = flashRef.current;

    if (
      !backdrop ||
      !cv ||
      !hud ||
      !stage ||
      !rig ||
      !fx ||
      !alertEl ||
      !heatEl ||
      !heroEl ||
      !capEl ||
      !flashEl
    ) {
      return;
    }

    const ctx = cv.getContext('2d', { alpha: false });
    const hx = hud.getContext('2d');
    if (!ctx || !hx) return;

    // Lock document cleanly at scrollY=0 & set theme-color=#000000 to eliminate Android bottom blue strip
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.backgroundColor = '#000000';
    document.body.style.backgroundColor = '#000000';
    setThemeColor('#000000');
    window.scrollTo({ top: 0, behavior: 'auto' });

    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = window.innerWidth;
    let H = window.innerHeight;
    let cx = W / 2;
    let cy = H * 0.44;
    const isMobile = W < 768;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
    const STAR_COUNT = isMobile ? 240 : 400;

    const stars: Star[] = [];
    let targetSf = 0;
    let ps = 0;
    let warp = false;
    let wt = 0;
    let done = false;
    let pr = 0;
    let wk = 0;
    let spdF = 0;
    let alA = 0;
    let wasClose = false;
    let pps = 0;
    let bst = 0;
    let capI = -1;
    let imp = 0;
    let i1 = 0;
    let i2 = 0;
    let i3 = 0;
    let sparks: Spark[] = [];

    const spawnStar = (s: Star, fresh: boolean) => {
      s.x = (Math.random() * 2 - 1) * 1.5;
      s.y = (Math.random() * 2 - 1) * 1.5;
      s.z = fresh ? Math.random() * 0.97 + 0.03 : 1;
      const r = Math.random();
      s.c = r < 0.42 ? 5 : r < 0.6 ? 0 : r < 0.72 ? 1 : r < 0.8 ? 2 : r < 0.92 ? 3 : 4;
      s.b = 0.35 + Math.pow(Math.random(), 2.2) * 0.65;
      s.t = Math.random() * 6.28;
      s.d = Math.random() < 0.13 ? 1 : 0;
    };

    for (let i = 0; i < STAR_COUNT; i++) {
      const s: Star = { x: 0, y: 0, z: 1, c: 5, b: 1, t: 0, d: 0 };
      spawnStar(s, true);
      stars.push(s);
    }

    const resize = () => {
      const rect = backdrop.getBoundingClientRect();
      W = Math.max(window.innerWidth, Math.round(rect.width));
      H = Math.max(window.innerHeight, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.25 : 1.75);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hud.width = Math.round(W * dpr);
      hud.height = Math.round(H * dpr);
      cx = W / 2;
      cy = H * 0.44;
      setGeo(computeHudGeo(W, H));
    };
    resize();

    // Compact procedural planet texture (fast startup, identical visual fidelity)
    const TW = 256;
    const TH = 128;
    const TX = new Uint8Array(TW * TH * 3);
    const CL = new Uint8Array(TW * TH);
    const EM = new Uint8Array(TW * TH);
    const SE = new Uint8Array(TW * TH);

    for (let v = 0; v < TH; v++) {
      const lat = (0.5 - v / TH) * Math.PI;
      const cl = Math.cos(lat);
      const sl = Math.sin(lat);
      for (let u = 0; u < TW; u++) {
        const lon = (u / TW - 0.5) * 6.2832;
        const x = cl * Math.sin(lon);
        const z = cl * Math.cos(lon);
        const idx = v * TW + u;
        const h = fb(x * 2.1 + 5, sl * 2.1, z * 2.1, 4);
        const c = fb(x * 2.6 + 11, sl * 4.2 + 3, z * 2.6, 3);
        const r = Math.abs(fb(x * 3.3 + 20, sl * 3.3, z * 3.3, 3) * 2 - 1);
        if (h < 0.5) {
          const t = h / 0.5;
          TX[idx * 3] = 6 + t * 14;
          TX[idx * 3 + 1] = 24 + t * 90;
          TX[idx * 3 + 2] = 90 + t * 120;
          SE[idx] = 1;
        } else {
          const t = Math.min(1, (h - 0.5) / 0.22);
          TX[idx * 3] = 30 + t * 190;
          TX[idx * 3 + 1] = 150 + t * 85;
          TX[idx * 3 + 2] = 170 + t * 85;
          SE[idx] = 0;
        }
        CL[idx] = Math.max(0, Math.min(255, (c - 0.5) * 700));
        EM[idx] = Math.max(0, Math.min(255, (0.12 - r) * 2200)) * (h > 0.5 ? 1 : 0.5);
      }
    }

    // Cached offscreen planet sphere canvas (capped at 96px on mobile, throttled to ~20Hz, frozen during warp!)
    const pc = document.createElement('canvas');
    const px = pc.getContext('2d')!;
    let cachedId: ImageData | null = null;
    let lastSphereT = -99;
    const sphereSize = isMobile ? 96 : 144;
    pc.width = sphereSize;
    pc.height = sphereSize;
    cachedId = px.createImageData(sphereSize, sphereSize);

    const updateSphere = (t: number) => {
      if (!cachedId) return;
      const S = sphereSize;
      const d = cachedId.data;
      const hS = S / 2;
      const rot = t * 0.12;
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const ct = 0.929;
      const st = 0.371;
      const Lx = -0.62;
      const Ly = -0.4;
      const Lz = 0.67;

      for (let j = 0; j < S; j++) {
        const ny = (j + 0.5 - hS) / hS;
        for (let i = 0; i < S; i++) {
          const nx = (i + 0.5 - hS) / hS;
          const r2 = nx * nx + ny * ny;
          const o = (j * S + i) * 4;
          if (r2 > 1) {
            d[o + 3] = 0;
            continue;
          }
          const nzVal = Math.sqrt(1 - r2);
          const lam = nx * Lx + ny * Ly + nzVal * Lz;
          const tx = nx * ct - ny * st;
          const ty = nx * st + ny * ct;
          const xo = tx * cr + nzVal * sr;
          const zo = -tx * sr + nzVal * cr;
          let ui = ((Math.atan2(xo, zo) / 6.2832 + 0.5) * TW) | 0;
          let vi = ((0.5 - Math.asin(ty) / Math.PI) * TH) | 0;
          if (ui >= TW) ui = TW - 1;
          if (vi >= TH) vi = TH - 1;
          const k = vi * TW + ui;
          const cc = CL[vi * TW + ((ui + ((t * 4) | 0)) % TW)] / 255;
          const dl = Math.max(lam, 0);
          const ld = Math.min(1, dl * 1.15) + 0.05;
          let rr = TX[k * 3] * ld;
          let gg = TX[k * 3 + 1] * ld;
          let bb = TX[k * 3 + 2] * ld;
          if (SE[k]) {
            const spec = Math.pow(Math.max(0, nx * -0.34 + ny * -0.219 + nzVal * 0.915), 50) * 220;
            rr += spec;
            gg += spec;
            bb += spec;
          }
          const cw = cc * (dl * 0.9 + 0.06);
          rr += (236 - rr) * cw;
          gg += (244 - gg) * cw;
          bb += (255 - bb) * cw;
          const e =
            (EM[k] / 255) *
            (1 - Math.min(1, Math.max(0, (lam + 0.05) / 0.3))) *
            (1 - cc * 0.6);
          rr += 255 * e;
          gg += 140 * e;
          bb += 40 * e;
          const at = Math.pow(1 - nzVal, 3) * (0.25 + Math.max(lam + 0.25, 0) * 1.1);
          rr += 70 * at * 1.4;
          gg += 170 * at * 1.4;
          bb += 255 * at * 1.4;
          d[o] = rr;
          d[o + 1] = gg;
          d[o + 2] = bb;
          d[o + 3] = Math.min(1, (1 - Math.sqrt(r2)) * hS * 0.8) * 255;
        }
      }
      px.putImageData(cachedId, 0, 0);
      lastSphereT = t;
    };
    updateSphere(0);

    const drawRing = (R: number, k: number, a0: number, a1: number, w: number, al: number) => {
      ctx.save();
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, R * k, R * k * 0.24, 0, a0, a1);
      ctx.strokeStyle = `rgba(185,225,255,${al})`;
      ctx.lineWidth = R * w;
      ctx.stroke();
      ctx.restore();
    };

    const drawRings = (R: number, a0: number, a1: number) => {
      for (let i = 0; i < RING_BANDS.length; i++) {
        drawRing(R, RING_BANDS[i][0], a0, a1, RING_BANDS[i][1], RING_BANDS[i][2]);
      }
    };

    const drawPlanet = (R: number, a: number, t: number) => {
      // Only re-rasterize slowly rotating planet every 55ms while approaching, FREEZE during warp zoom!
      if (!warp && t - lastSphereT > 0.055) {
        updateSphere(t);
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 2.5);
      g.addColorStop(0, `rgba(60,150,255,${0.38 + leverProgRef.current * 0.18})`);
      g.addColorStop(1, 'rgba(60,150,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, R * 2.5, 0, 7);
      ctx.fill();
      drawRings(R, Math.PI, 2 * Math.PI);
      ctx.drawImage(pc, -R, -R, 2 * R, 2 * R);
      drawRings(R, 0, Math.PI);
      ctx.restore();
    };

    // Fast GPU-friendly HUD (zero heavy shadowBlur!)
    const drawHud = (t: number) => {
      const s = Math.max(W / 941, H / 1672);
      const f = spdF;
      hx.setTransform(1, 0, 0, 1, 0, 0);
      hx.clearRect(0, 0, hud.width, hud.height);
      hx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ((W - 941 * s) / 2), dpr * (H - 1672 * s));
      hx.lineCap = 'round';

      /* radar (fast 8-slice sweep, zero shadowBlur stall) */
      hx.save();
      poly(hx, [
        [388, 1407],
        [554, 1407],
        [560, 1546],
        [381, 1546],
      ]);
      hx.clip();
      hx.fillStyle = '#000';
      hx.fillRect(375, 1400, 190, 150);
      hx.translate(470.8, 1475);
      hx.scale(1, 0.908);
      hx.strokeStyle = 'rgba(79,216,255,.38)';
      hx.lineWidth = 1.1;
      [0.34, 0.67, 1].forEach((k) => {
        hx.beginPath();
        hx.arc(0, 0, 67.5 * k, 0, 7);
        hx.stroke();
      });
      hx.beginPath();
      hx.moveTo(-67.5, 0);
      hx.lineTo(67.5, 0);
      hx.moveTo(0, -67.5);
      hx.lineTo(0, 67.5);
      hx.stroke();
      const sw = (t * (warp ? 5 : 1.6 + leverProgRef.current * 3)) % 6.2832;
      for (let i = 0; i < 8; i++) {
        hx.beginPath();
        hx.moveTo(0, 0);
        hx.arc(0, 0, 67.5, sw - i * 0.11 - 0.11, sw - i * 0.11);
        hx.closePath();
        hx.fillStyle = `rgba(79,216,255,${0.48 * Math.pow(1 - i / 8, 1.8)})`;
        hx.fill();
      }
      if (ps > 0.04) {
        hx.globalAlpha = clamp((ps - 0.04) / 0.06, 0, 1);
        const bd = Math.max(14, 62 * (1 - ps / 0.6) + 10);
        const flv = 0.8 + 0.2 * Math.sin(t * 5);
        hx.fillStyle = `rgba(79,216,255,${0.32 * flv})`;
        hx.beginPath();
        hx.arc(0, -bd, 8, 0, 7);
        hx.fill();
        hx.fillStyle = `rgba(225,250,255,${flv})`;
        hx.beginPath();
        hx.arc(0, -bd, 3.4, 0, 7);
        hx.fill();
        hx.globalAlpha = 1;
      }
      hx.restore();

      /* speed gauge (uniform sleek tick sizes, zero shadowBlur) */
      hx.save();
      poly(hx, [
        [123.5, 1456],
        [285, 1456],
        [270, 1548],
        [105, 1548],
      ]);
      hx.clip();
      hx.fillStyle = '#000';
      hx.fillRect(100, 1450, 190, 100);
      const fv = Math.min(1, Math.max(0, f + Math.sin(t * 9) * 0.01 * (warp ? 3.5 : 1)));
      const tickLen = 9.5;
      hx.lineWidth = 2.6;
      for (let i = 0; i < 22; i++) {
        const ang = ((GA + (i * GS) / 21) * Math.PI) / 180;
        const on = i / 21 <= fv;
        const c = Math.cos(ang);
        const n = Math.sin(ang);
        hx.strokeStyle = on ? 'rgba(79,216,255,.98)' : 'rgba(79,216,255,.22)';
        hx.beginPath();
        hx.moveTo(192.5 + c * (52.5 - tickLen), 1523 + n * (52.5 - tickLen));
        hx.lineTo(192.5 + c * 52.5, 1523 + n * 52.5);
        hx.stroke();
      }
      const needleAng = ((GA + fv * GS) * Math.PI) / 180;
      hx.strokeStyle = '#bff0ff';
      hx.lineWidth = 2.2;
      hx.beginPath();
      hx.moveTo(192 + Math.cos(needleAng) * 6, 1522.5 + Math.sin(needleAng) * 6);
      hx.lineTo(192 + Math.cos(needleAng) * 45, 1522.5 + Math.sin(needleAng) * 45);
      hx.stroke();
      hx.lineWidth = 1.8;
      hx.beginPath();
      hx.arc(192, 1522.5, 5, 0, 7);
      hx.stroke();
      hx.fillStyle = '#bfefff';
      hx.font = '600 10px "Chakra Petch", sans-serif';
      hx.textAlign = 'center';
      hx.fillText(`${(fv * 0.99).toFixed(2)} c`, 192.5, 1544);
      hx.restore();

      /* jet screen & warning strips (fast additive fill, zero shadowBlur:38 lag!) */
      hx.save();
      hx.globalCompositeOperation = 'lighter';
      [
        [740.6, 1536],
        [764, 1535.7],
      ].forEach((e, n) => {
        const al = 0.35 + 0.22 * Math.sin(t * 22 + n * 2) + f * 0.25 + leverProgRef.current * 0.35;
        const rg = hx.createRadialGradient(e[0], e[1], 0, e[0], e[1], 22);
        rg.addColorStop(0, `rgba(120,220,255,${al})`);
        rg.addColorStop(1, 'rgba(79,216,255,0)');
        hx.fillStyle = rg;
        hx.fillRect(e[0] - 24, e[1] - 24, 48, 48);
      });
      hx.save();
      poly(hx, JP);
      hx.clip();
      const sy = 1456 + ((t * 0.45) % 1) * 92;
      const gScan = hx.createLinearGradient(0, sy - 16, 0, sy);
      gScan.addColorStop(0, 'rgba(79,216,255,0)');
      gScan.addColorStop(1, 'rgba(79,216,255,.28)');
      hx.fillStyle = gScan;
      hx.fillRect(650, sy - 16, 200, 16);
      hx.restore();

      const hl = (t * (0.9 + f * 3)) % 1;
      [AL, AR].forEach((A) => {
        A.forEach((q, n) => {
          const br = Math.max(0, 1 - Math.abs(n / 8 - hl) * 5) * 0.9;
          hx.fillStyle = `rgba(180,240,255,${br})`;
          hx.fillRect(q[0] - 5, q[1] - 1.2, 10, 2.4);
        });
      });

      const alr = warp && !done ? sm(0, 0.12, wk) : leverProgRef.current * 0.45;
      const fr = 2.8 + alr * 3 + wk * 3.5;
      const pa = Math.pow(Math.max(0, Math.sin(t * fr)), 1.6);
      const pb = Math.pow(Math.max(0, Math.sin(t * fr + 3.1416)), 1.6);
      const idl = 0.1 + 0.06 * Math.sin(t * 1.5);
      const amp = alr * (0.55 + 0.45 * wk);
      const la = Math.min(1, idl + amp * 1.05 * pa);
      const ra = Math.min(1, idl + amp * 1.05 * pb);
      const cl2 = Math.min(1, idl + amp * Math.max(pa, pb));
      alA = cl2 * amp;

      hx.fillStyle = `rgba(255,50,80,${la})`;
      hx.fillRect(133, 1431, 147, 7);
      hx.fillStyle = `rgba(255,50,80,${ra})`;
      hx.fillRect(662, 1431, 145, 7);
      hx.fillStyle = `rgba(255,50,80,${cl2})`;
      hx.fillRect(464, 10, 15, 82);
      hx.fillRect(337, 1398, 22, 22);

      if (alr > 0.02) {
        [
          [207, 1440, 280, la, 0.55],
          [735, 1440, 280, ra, 0.55],
          [471, 50, 320, cl2, 0.45],
        ].forEach((q) => {
          const rg = hx.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]);
          rg.addColorStop(0, `rgba(255,40,70,${q[4] * q[3]})`);
          rg.addColorStop(1, 'rgba(255,40,70,0)');
          hx.fillStyle = rg;
          hx.fillRect(q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2);
        });
      }
      hx.restore();
    };

    const drawBrackets = (R: number, lock: number) => {
      const r = R * (1.35 + 0.5 * (1 - lock));
      const l = R * 0.22;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(79,216,255,${lock * 0.9})`;
      ctx.lineWidth = 2;
      for (let sx = -1; sx <= 1; sx += 2) {
        for (let sy = -1; sy <= 1; sy += 2) {
          ctx.beginPath();
          ctx.moveTo(sx * r, sy * (r - l));
          ctx.lineTo(sx * r, sy * r);
          ctx.lineTo(sx * (r - l), sy * r);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    // Deep space Milky Way background canvas (clean star dust — zero fixed sparkles!)
    const bg = document.createElement('canvas');
    const bgx = bg.getContext('2d')!;
    let resizeTimer: number | undefined;

    const buildBg = () => {
      const w = Math.round(W * dpr);
      const h = Math.round(H * dpr);
      bg.width = w;
      bg.height = h;
      bgx.globalCompositeOperation = 'source-over';
      bgx.fillStyle = '#010208';
      bgx.fillRect(0, 0, w, h);

      const nw = 128;
      const nh = Math.max(48, Math.round((nw * H) / W));
      const nc = document.createElement('canvas');
      nc.width = nw;
      nc.height = nh;
      const nx = nc.getContext('2d')!;
      const id = nx.createImageData(nw, nh);
      const d = id.data;
      const BV = new Float32Array(nw * nh);
      const ang = -0.52;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const cool: [number, number, number] = [22, 44, 120];
      const vio: [number, number, number] = [78, 30, 112];
      const warm: [number, number, number] = [150, 88, 58];
      const teal: [number, number, number] = [14, 60, 92];

      for (let y = 0; y < nh; y++) {
        for (let x = 0; x < nw; x++) {
          const u = x / nw;
          const v = y / nw;
          const px2 = u - 0.5;
          const py2 = v - (0.5 * nh) / nw;
          const by = -px2 * sa + py2 * ca + (fb(u * 2.4 + 3, v * 2.4, 5.5, 3) - 0.5) * 0.34;
          const bx = px2 * ca + py2 * sa;
          const band = Math.exp(-(by * by) / 0.026) * (0.75 + 0.25 * Math.cos(bx * 3));
          const n1 = fb(u * 3.6 + 7, v * 3.6, 1.7, 4);
          const n2 = fb(u * 8 + 2, v * 8 + 9, 4.1, 3);
          const dust = sm(0.52, 0.74, fb(u * 5.5 + 30, v * 5.5, 9, 3)) * Math.min(1, band * 1.6);
          const wisp = Math.pow(Math.max(0, fb(u * 2.2 + 50, v * 2.2, 3, 3) - 0.5) * 2, 2) * 0.5;
          const val = (band * (0.18 + 0.95 * n1) + wisp * 0.55) * (1 - dust * 0.88);
          let col = mixc(cool, vio, clamp(n1 * 1.3 - 0.15, 0, 1));
          col = mixc(col, warm, clamp((band - 0.55) * 1.4, 0, 1) * clamp(n2 * 1.5 - 0.3, 0, 1) * 0.9);
          col = mixc(col, teal, clamp(wisp * 1.6, 0, 1) * 0.7);
          const o = (y * nw + x) * 4;
          const gVal = 0.62;
          d[o] = col[0] * val * gVal;
          d[o + 1] = col[1] * val * gVal;
          d[o + 2] = col[2] * val * gVal;
          d[o + 3] = 255;
          BV[y * nw + x] = band * (1 - dust * 0.7);
        }
      }
      nx.putImageData(id, 0, 0);
      bgx.imageSmoothingEnabled = true;
      bgx.drawImage(nc, 0, 0, w, h);

      /* Fine distant galaxy stars ONLY — zero fixed sparkles */
      bgx.globalCompositeOperation = 'lighter';
      const total = Math.min(2200, Math.round((W * H) / 480));
      let placed = 0;
      let tries = 0;
      while (placed < total && tries < total * 6) {
        tries++;
        const sx = Math.random();
        const sy = Math.random();
        const bv = BV[Math.min(nh - 1, (sy * nh) | 0) * nw + Math.min(nw - 1, (sx * nw) | 0)];
        if (Math.random() > 0.28 + 0.72 * Math.min(1, bv * 1.7)) continue;
        placed++;
        const mag = Math.pow(Math.random(), 3.8);
        const r = Math.random();
        const col = STAR_COLORS[r < 0.42 ? 5 : r < 0.6 ? 0 : r < 0.72 ? 1 : r < 0.8 ? 2 : r < 0.92 ? 3 : 4];
        const al = 0.14 + 0.65 * mag;
        const rad = (0.3 + mag * 0.65) * dpr;
        bgx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${al.toFixed(3)})`;
        bgx.beginPath();
        bgx.arc(sx * w, sy * h, rad, 0, 7);
        bgx.fill();
      }
      bgx.globalCompositeOperation = 'source-over';
    };

    buildBg();

    const drawFlare = (t: number) => {
      const a = sm(0.25, 0.6, ps) * (0.85 + 0.15 * Math.sin(t * 1.7));
      const L = W * 0.58 * (0.45 + pr * 0.55);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy);
      ctx.save();
      ctx.scale(1, 0.03);
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
      g.addColorStop(0, `rgba(170,225,255,${(0.72 * a).toFixed(3)})`);
      g.addColorStop(0.35, `rgba(80,160,255,${(0.28 * a).toFixed(3)})`);
      g.addColorStop(1, 'rgba(60,140,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, L, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.scale(1, 0.11);
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, L * 0.68);
      g.addColorStop(0, `rgba(90,170,255,${(0.2 * a).toFixed(3)})`);
      g.addColorStop(1, 'rgba(60,140,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, L * 0.68, 0, 7);
      ctx.fill();
      ctx.restore();
    };

    const drawReticle = (R: number, lk: number, t: number) => {
      const rr = Math.max(26, R * 1.14 + 10);
      const a0 = t * (0.55 + lk * 1.6);
      const al = 0.6 + 0.3 * lk;
      const col = lk > 0.5 ? '150,232,255' : '46,186,255';
      const ca = 1 - sm(0.05, 0.4, pr);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = `rgba(${col},${al})`;
      for (let i = 0; i < 3; i++) {
        const an = a0 + i * 2.0944;
        ctx.beginPath();
        ctx.arc(0, 0, rr, an, an + 0.85);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${col},${al * 0.55})`;
      for (let i = 0; i < 4; i++) {
        const an = -a0 * 1.35 + i * 1.5708;
        ctx.beginPath();
        ctx.arc(0, 0, rr * 0.86, an, an + 0.38);
        ctx.stroke();
      }
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(${col},${al})`;
      for (let i = 0; i < 4; i++) {
        const an = i * 1.5708;
        const cc = Math.cos(an);
        const ss = Math.sin(an);
        const o = rr + 5;
        const l = 6 + 2 * Math.sin(t * 3 + i * 1.3);
        ctx.beginPath();
        ctx.moveTo(cc * o, ss * o);
        ctx.lineTo(cc * (o + l), ss * (o + l));
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${col},${al * 0.5})`;
      for (let i = 0; i < 4; i++) {
        const an = 0.7854 + i * 1.5708;
        const cc = Math.cos(an);
        const ss = Math.sin(an);
        ctx.beginPath();
        ctx.moveTo(cc * (rr - 2), ss * (rr - 2));
        ctx.lineTo(cc * (rr - 6), ss * (rr - 6));
        ctx.stroke();
      }
      if (ca > 0.02) {
        ctx.strokeStyle = `rgba(${col},${al * ca})`;
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) {
          const an = i * 1.5708;
          const cc = Math.cos(an);
          const ss = Math.sin(an);
          ctx.beginPath();
          ctx.moveTo(cc * 5, ss * 5);
          ctx.lineTo(cc * 10, ss * 10);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${col},${ca})`;
        ctx.beginPath();
        ctx.arc(0, 0, 1.1, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    };

    const cloudTex = (() => {
      const S = 128;
      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      const x = c.getContext('2d')!;
      const id = x.createImageData(S, S);
      const d = id.data;
      for (let y = 0; y < S; y++) {
        for (let u = 0; u < S; u++) {
          const nx = u / S;
          const ny = y / S;
          const dd = Math.hypot(nx - 0.5, ny - 0.5);
          const a =
            clamp((fb(nx * 4.5 + 13, ny * 4.5 + 7, 2.2, 4) - 0.44) * 4.2, 0, 1) *
            (1 - sm(0.2, 0.5, dd));
          const o = (y * S + u) * 4;
          d[o] = 232 + a * 18;
          d[o + 1] = 242 + a * 10;
          d[o + 2] = 255;
          d[o + 3] = a * 255;
        }
      }
      x.putImageData(id, 0, 0);
      return c;
    })();

    const initSparks = () => {
      const count = isMobile ? 55 : 90;
      sparks = [];
      for (let i = 0; i < count; i++) {
        sparks.push({ a: Math.random() * 6.2832, r: Math.random(), s: 0.5 + Math.random() });
      }
    };

    const drawEntryFx = (k: number, dt: number) => {
      const A = sm(0.36, 0.56, k) * (1 - sm(0.9, 0.99, k) * 0.5);
      const M = Math.max(W, H);
      const D = Math.hypot(W, H) * 0.55;
      const n = isMobile ? 6 : 8;
      if (A > 0.01) {
        ctx.save();
        for (let i = 0; i < n; i++) {
          const q = wt * 0.62 + i / n;
          const ph = q - Math.floor(q);
          const cyc = Math.floor(q);
          const sc = 0.22 / (1.03 - ph * 0.97);
          const a = sm(0, 0.18, ph) * (1 - sm(0.72, 1, ph)) * A;
          if (a < 0.01) continue;
          const h1 = hs(cyc, i, 1.7) - 0.5;
          const h2 = hs(cyc, i, 5.3) - 0.5;
          const S = M * sc * 1.25;
          ctx.save();
          ctx.globalAlpha = Math.min(1, a * 1.15);
          ctx.translate(cx + h1 * M * sc * 1.9, cy + h2 * M * sc * 1.9);
          ctx.rotate(h1 * 3);
          ctx.drawImage(cloudTex, -S / 2, -S / 2, S, S);
          ctx.restore();
        }
        ctx.restore();
      }

      const ph2 = sm(0.3, 0.5, k);
      const hot = sm(0.45, 0.72, k);
      const cg = sm(0.74, 0.97, k);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      if (ph2 > 0.01) {
        const cr = (170 + hot * 85) | 0;
        const cg2 = (225 - hot * 85) | 0;
        const cb = (255 - hot * 195) | 0;
        const spd = 0.35 + k * 2.6 + hot * 1.8;
        for (let i = 0; i < sparks.length; i++) {
          const s = sparks[i];
          s.r += dt * s.s * spd;
          if (s.r > 1) {
            s.r = 0.02 + Math.random() * 0.08;
            s.a = Math.random() * 6.2832;
            s.s = 0.5 + Math.random();
          }
          const r1 = s.r;
          const r0 = Math.max(0, r1 - 0.03 - spd * 0.045 * s.s);
          const c = Math.cos(s.a);
          const sn = Math.sin(s.a);
          ctx.lineWidth = 0.6 + r1 * 2.4 * s.s;
          ctx.strokeStyle = `rgba(${cr},${cg2},${cb},${(ph2 * Math.min(1, r1 * 3) * (0.25 + 0.5 * s.s)).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(cx + c * D * r0 * r0, cy + sn * D * r0 * r0);
          ctx.lineTo(cx + c * D * r1 * r1, cy + sn * D * r1 * r1);
          ctx.stroke();
        }
      }
      if (cg > 0.01) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, D * 1.1);
        g.addColorStop(0, `rgba(255,248,235,${(cg * 0.95).toFixed(3)})`);
        g.addColorStop(0.35, `rgba(255,190,110,${(cg * 0.5).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    };

    const updateCaption = (k: number) => {
      let ci = 0;
      for (let q = 0; q < CAPTIONS.length; q++) {
        if (k >= CAPTIONS[q][0]) ci = q;
      }
      if (ci !== capI) {
        capI = ci;
        capEl.textContent = CAPTIONS[ci][1];
        capEl.style.color = CAPTIONS[ci][2];
        capEl.classList.remove('pop');
        void capEl.offsetWidth;
        capEl.classList.add('pop');
      }
    };

    // Vibration ONLY (zero audio)
    const buzz = () => {
      if (RM || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
      const p: number[] = [];
      let t = 0;
      const T = WARP_T * 1000;
      while (t < T - 400) {
        const u = t / T;
        const on = Math.round(18 + u * 68);
        const off = Math.round(68 - u * 48);
        p.push(on, off);
        t += on + off;
      }
      p.push(240);
      try {
        navigator.vibrate(p);
      } catch {
        // ignore
      }
    };

    const enter = () => {
      if (warp || done || loadingRef.current || !leverArmedRef.current) return;
      warp = true;
      warpActiveRef.current = true;
      wt = 0;
      i1 = 0;
      i2 = 0;
      i3 = 0;
      imp = 0.35;
      capI = -1;
      leverProgRef.current = 1;
      setLeverProgress(1);
      setLeverDragging(false);
      setPlanetLocked(false);
      initSparks();
      backdrop.classList.add('cine');
      buzz();
    };
    enterFnRef.current = enter;

    const camWarp = (k: number, tt: number, dt: number, roll: number) => {
      if (!i1 && k >= 0.08) {
        i1 = 1;
        imp = Math.max(imp, 0.55);
      }
      if (!i2 && k >= 0.42) {
        i2 = 1;
        imp = 0.95;
      }
      if (!i3 && k >= 0.8) {
        i3 = 1;
        imp = Math.max(imp, 0.8);
      }
      imp *= Math.exp(-dt * 4.5);
      const tq = 0.1 + 0.46 * sm(0.06, 0.5, k) + 0.4 * sm(0.42, 0.85, k) + 0.04 * sm(0.85, 0.95, k);
      const rawShk = Math.min(1, tq + imp);
      const shk = RM ? 0 : rawShk * rawShk;
      const m = Math.min(W, H) * 0.042;

      stage.style.transform =
        shk > 0.002
          ? `translate3d(${(shk * m * nz(tt, 1)).toFixed(1)}px,${(shk * m * nz(tt, 2.7)).toFixed(1)}px,0) rotate(${(shk * 1.4 * nz(tt, 5.1)).toFixed(2)}deg) scale(${(1.01 + shk * 0.1).toFixed(3)})`
          : '';

      const exitFade = 1 - sm(0.76, 0.95, k);
      const exitExpand = sm(0.74, 0.96, k) * 0.14;
      const rj = shk * 5;
      const rx = ((Math.random() - 0.5) * rj).toFixed(2);
      const ry = ((Math.random() - 0.5) * rj + shk * 2).toFixed(2);
      rig.style.transform = `translate3d(${rx}px,${ry}px,0) scale(${(1.025 + exitExpand).toFixed(4)})`;
      rig.style.opacity = exitFade.toFixed(3);

      const pulse = sm(0, 0.05, k) * (1 - sm(0.07, 0.16, k));
      const zs = 1 + 0.12 * sm(0.1, 0.55, k) + 0.2 * sm(0.5, 0.95, k) - 0.035 * pulse;
      cv.style.transform = `rotate(${roll.toFixed(4)}rad) scale(${zs.toFixed(4)})`;
      heatEl.style.opacity = (
        sm(0.45, 0.72, k) *
        (1 - sm(0.92, 1.0, k)) *
        clamp(0.82 + 0.18 * Math.sin(tt * 31), 0, 1)
      ).toFixed(3);
      fx.style.opacity = (sm(0.1, 0.45, k) * (1 - sm(0.5, 0.7, k))).toFixed(3);
    };

    let rafId = 0;
    let completeTimer: number | undefined;
    let revealTimer: number | undefined;
    let last = performance.now();

    const frame = (now: number) => {
      if (done) return;

      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const isLoading = loadingRef.current;

      // Cockpit entrance zoom-out: starts huge out of screen (scale 1.92, opacity 0) during loading,
      // pulls smoothly back into the cockpit seat (scale 1.025, opacity 1) over 1.3s when loading ends
      let cockpitEnterT = 0;
      if (!isLoading) {
        if (cockpitDropStartRef.current < 0) cockpitDropStartRef.current = now;
        const rawT = clamp((now - cockpitDropStartRef.current) / 1300, 0, 1);
        cockpitEnterT = easeOutExpo(rawT);
      }

      const p = isLoading ? 0 : (targetSf > 0.94 ? 1 : targetSf / 0.94) * 0.6;
      ps += (p - ps) * Math.min(1, dt * 7);
      const dv = Math.abs(ps - pps) / Math.max(dt, 0.001);
      pps = ps;
      const brake = 1 - sm(0.4, 0.6, ps) * 0.88;
      const tb = clamp(dv * 3.4, 0, 1.5);
      bst += (tb - bst) * Math.min(1, dt * (tb > bst ? 12 : 2.2));
      const eb = warp ? 0 : bst * brake;
      let v = isLoading ? 0.08 : 0.05 + ps * 0.3 + eb * 3.4 + leverProgRef.current * 1.1;
      let k = 0;
      if (warp) {
        wt += dt;
        k = clamp(wt / WARP_T, 0, 1);
        wk = k;
        const ee = clamp((k - 0.08) / 0.92, 0, 1);
        v = 0.2 + 15 * ee * ee * ee;
      }

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      const tt = now / 1000;
      const bs = warp ? 1 + Math.pow(k, 2) * 2.2 : 1 + ps * 0.12 + leverProgRef.current * 0.05;
      const ba = warp ? 1 - clamp(k * 1.4, 0, 1) * 0.85 : 1;
      ctx.save();
      ctx.globalAlpha = ba;
      ctx.translate(cx, cy);
      ctx.scale(bs, bs);
      ctx.drawImage(bg, -cx, -cy, W, H);
      ctx.restore();

      pr = sm(0.2, 0.6, ps);
      const Rmax = Math.min(W, H) * 0.105;
      let R = Rmax * Math.pow(pr, 1.25);
      if (warp) {
        const gq = sm(0.03, 0.9, k);
        R = Math.min(R * (1 + 110 * gq * gq * gq), Math.max(W, H) * 3);
      }
      if (!warp && !isLoading && pr > 0.25) drawFlare(tt);
      if (R > 1 && !isLoading) drawPlanet(R, Math.min(1, pr * 1.3), tt);

      const f = Math.min(W, H) * 0.25;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < STAR_COUNT; i++) {
        const s = stars[i];
        s.z -= v * dt * (s.d ? 1.8 : 1);
        if (s.z < 0.03) {
          spawnStar(s, false);
          continue;
        }
        const x1 = cx + (s.x * f) / s.z;
        const y1 = cy + (s.y * f) / s.z;
        if (x1 < -50 || x1 > W + 50 || y1 < -50 || y1 > H + 50) {
          spawnStar(s, false);
          continue;
        }
        const near = 1 - s.z;
        let al = s.b * Math.min(1, near * 7) * (0.22 + near * 0.95);
        if (s.d) al *= 0.55;
        if (warp) al *= 1.7 * (1 - sm(0.6, 0.86, k));
        else al *= 1 + eb * 0.5;
        if (al > 1) al = 1;
        const col = STAR_COLORS[s.c];
        const cs = `rgba(${col[0]},${col[1]},${col[2]},`;
        const sl = warp ? Math.min(v * 0.06, 1.2) : v * 0.02 + eb * 0.2 * (s.d ? 1.6 : 1);
        const z0 = s.z + sl;
        const x0 = cx + (s.x * f) / z0;
        const y0 = cy + (s.y * f) / z0;
        const len = Math.hypot(x1 - x0, y1 - y0);
        const rad = (0.35 + near * near * 1.5 * s.b) * (s.d ? 2.2 : 1);
        if (len < 1.2) {
          ctx.fillStyle = `${cs}${al.toFixed(3)})`;
          ctx.fillRect(x1 - rad, y1 - rad, rad * 2, rad * 2);
        } else {
          ctx.lineWidth = Math.max(0.7, rad * (warp ? 1.3 : 1.05));
          ctx.strokeStyle = `${cs}${al.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';

      const roll = warp ? Math.sin(tt * 1.3) * 0.03 * sm(0.25, 0.85, k) : 0;
      if (warp) drawEntryFx(k, dt);
      const close = !isLoading && ps > 0.56 && !warp;
      if (!isLoading && pr > 0.4 && !warp) drawBrackets(R, sm(0.35, 0.58, ps));
      if (!isLoading && !warp && cockpitEnterT > 0.35) {
        drawReticle(R, sm(0.4, 0.58, ps), tt);
      }

      const scrollPromptAlpha = isLoading
        ? 0
        : sm(0.55, 0.95, cockpitEnterT) * (1 - clamp(ps / 0.09, 0, 1));
      heroEl.style.opacity = scrollPromptAlpha.toFixed(3);

      if (close !== wasClose) {
        wasClose = close;
        setPlanetLocked(close);
        if (close && !RM && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(16);
          } catch {
            // ignore
          }
        }
      }

      const sv = warp ? 0.3 + k * 0.69 : 0.02 + ps * 0.5 + leverProgRef.current * 0.35;
      spdF = Math.min(1, sv / 0.99);
      if (!isLoading) drawHud(tt);
      alertEl.style.opacity = (alA * 0.9).toFixed(3);

      if (!warp) {
        if (isLoading) {
          rig.style.transform = 'scale(1.92)';
          rig.style.opacity = '0';
          cv.style.transform = 'scale(1)';
          fx.style.opacity = '0';
        } else {
          const sh = eb * eb + leverProgRef.current * leverProgRef.current * 0.55;
          const jx = RM ? 0 : (Math.random() - 0.5) * sh * 2.4 + Math.sin(tt * 0.6) * 0.45;
          const jy = RM ? 0 : (Math.random() - 0.5) * sh * 2.4 + Math.cos(tt * 0.8) * 0.35;
          const cockpitScale = lp(1.92, 1.025, cockpitEnterT) + alA * 0.007;
          const cockpitAlpha = sm(0, 0.42, cockpitEnterT);
          rig.style.transform = `translate3d(${jx.toFixed(2)}px,${jy.toFixed(2)}px,0) scale(${cockpitScale.toFixed(4)})`;
          rig.style.opacity = cockpitAlpha.toFixed(3);
          cv.style.transform = `scale(${(1 + eb * 0.032 + leverProgRef.current * 0.04).toFixed(4)})`;
          fx.style.opacity = Math.min(1, eb * 0.9 + leverProgRef.current * 0.3).toFixed(3);
        }
      } else {
        camWarp(k, tt, dt, roll);
      }

      if (warp) {
        const fa = clamp((k - 0.88) / 0.12, 0, 1);
        flashEl.style.transition = 'none';
        flashEl.style.opacity = (fa * fa).toFixed(3);
        updateCaption(k);

        if (wt >= WARP_T) {
          done = true;
          flashEl.style.transition = 'none';
          flashEl.style.opacity = '1';
          rig.style.opacity = '0';
          backdrop.classList.remove('cine');
          stage.classList.add('is-hidden');

          // Restore normal scrolling & site theme-color at exact scrollY = 0
          document.documentElement.style.overflow = prevHtmlOverflow;
          document.body.style.overflow = prevBodyOverflow;
          document.documentElement.style.backgroundColor = prevHtmlBg;
          document.body.style.backgroundColor = prevBodyBg;
          setThemeColor('#050a2a');
          window.scrollTo({ top: 0, behavior: 'auto' });

          setRevealingHome(true);
          onRevealHomeRef.current();

          revealTimer = window.setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'auto' });
            flashEl.style.transition = 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
            flashEl.style.opacity = '0';
          }, 40);

          completeTimer = window.setTimeout(() => {
            onCompleteRef.current();
          }, 980);
          return;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    // Smooth virtual scroll (wheel, touch drag, arrows) — fixed viewport, zero bottom jump
    const onWheel = (e: WheelEvent) => {
      if (loadingRef.current || warp || done) return;
      e.preventDefault();
      targetSf = clamp(targetSf + e.deltaY / 900, 0, 1);
    };

    let touchLastY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (loadingRef.current || warp || done) return;
      if ((e.target as HTMLElement | null)?.closest('.cw-lever-mount')) return;
      touchLastY = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (loadingRef.current || warp || done) return;
      if ((e.target as HTMLElement | null)?.closest('.cw-lever-mount')) return;
      const y = e.touches[0]?.clientY;
      if (y === undefined) return;
      e.preventDefault();
      if (touchLastY !== null) {
        const dy = touchLastY - y;
        targetSf = clamp(targetSf + dy / 420, 0, 1);
      }
      touchLastY = y;
    };

    const onTouchEnd = () => {
      touchLastY = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (loadingRef.current || warp || done) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        targetSf = clamp(targetSf + 0.16, 0, 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        targetSf = clamp(targetSf - 0.16, 0, 1);
      } else if ((e.key === 'Enter' || e.key === ' ') && leverArmedRef.current) {
        e.preventDefault();
        enter();
      }
    };

    const onResize = () => {
      resize();
      if (resizeTimer !== undefined) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(buildBg, 180);
    };

    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    backdrop.addEventListener('wheel', onWheel, { passive: false });
    backdrop.addEventListener('touchstart', onTouchStart, { passive: true });
    backdrop.addEventListener('touchmove', onTouchMove, { passive: false });
    backdrop.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    rafId = window.requestAnimationFrame(frame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer !== undefined) window.clearTimeout(resizeTimer);
      if (revealTimer !== undefined) window.clearTimeout(revealTimer);
      if (completeTimer !== undefined) window.clearTimeout(completeTimer);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      backdrop.removeEventListener('wheel', onWheel);
      backdrop.removeEventListener('touchstart', onTouchStart);
      backdrop.removeEventListener('touchmove', onTouchMove);
      backdrop.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
      setThemeColor('#050a2a');
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(0);
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Physical Lever Drag-UP Handlers (also launches if user firmly pushes/swipes up past 78%)
  const handleLeverPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!leverArmedRef.current) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    leverDragStartYRef.current = e.clientY;
    leverDragStartProgRef.current = leverProgRef.current;
    setLeverDragging(true);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(14);
      } catch {
        // ignore
      }
    }
  };

  const handleLeverPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (leverDragStartYRef.current === null || !leverArmedRef.current) return;
    e.stopPropagation();
    const dragDist = Math.max(56, 66 * geo.leverScale);
    const deltaUp = leverDragStartYRef.current - e.clientY;
    const next = clamp(leverDragStartProgRef.current + deltaUp / dragDist, 0, 1);
    leverProgRef.current = next;
    setLeverProgress(next);

    if (next >= 0.88) {
      leverDragStartYRef.current = null;
      enterFnRef.current?.();
    }
  };

  const handleLeverPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (leverDragStartYRef.current === null) return;
    e.stopPropagation();
    leverDragStartYRef.current = null;
    setLeverDragging(false);

    if (leverProgRef.current >= 0.72) {
      enterFnRef.current?.();
    } else {
      leverProgRef.current = 0;
      setLeverProgress(0);
    }
  };

  // Lever handle travel (0 -> -56px upward along track)
  const handleTravelY = -(leverProgress * 56);

  return createPortal(
    <div
      ref={backdropRef}
      className={`cw-backdrop${revealingHome ? ' is-revealing-home' : ''}`}
      data-cw-locked={planetLocked ? 'true' : 'false'}
      data-cw-armed={leverArmed ? 'true' : 'false'}
    >
      <div ref={stageRef} className="cw-stage">
        <canvas
          ref={cvRef}
          className="cw-canvas"
          aria-label="Deep space viewed from a ship cockpit"
        />
        <div className="cw-ov cw-glass" aria-hidden="true" />
        <div ref={fxRef} className="cw-ov cw-fx" aria-hidden="true" />

        {/* Unified cockpit frame + live HUD + bolted physical throttle lever */}
        <div ref={rigRef} className="cw-cockpit-rig">
          <img className="cw-cockpit-img" src="/cockpit.webp" alt="" decoding="async" />
          <canvas ref={hudRef} className="cw-hud-canvas" />

          {/* Physical Cockpit Warp Lever — present from start, arms ONLY at Step 4 */}
          <div
            className={`cw-lever-mount${leverArmed ? ' is-armed' : ''}${leverDragging ? ' is-dragging' : ''}`}
            style={{
              left: `${geo.leverX}px`,
              top: `${geo.leverBaseY}px`,
              transform: `translate(-50%, -100%) scale(${geo.leverScale.toFixed(3)})`,
            }}
            onPointerDown={handleLeverPointerDown}
            onPointerMove={handleLeverPointerMove}
            onPointerUp={handleLeverPointerEnd}
            onPointerCancel={handleLeverPointerEnd}
            role="slider"
            aria-label="Push warp lever forward to enter Nova Blaze"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(leverProgress * 100)}
            aria-disabled={!leverArmed}
          >
            <div className="cw-lever-chevron" aria-hidden="true" />
            <div className="cw-lever-housing">
              <div className="cw-lever-led-row">
                <span className="cw-lever-led" />
                <span className="cw-lever-tag">WARP</span>
                <span className="cw-lever-led" />
              </div>

              <div className="cw-lever-ticks cw-lever-ticks--l" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="cw-lever-ticks cw-lever-ticks--r" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="cw-lever-slot" aria-hidden="true">
                <div
                  className="cw-lever-thrust-fill"
                  style={{ transform: `scaleY(${leverProgress.toFixed(3)})` }}
                />
              </div>

              <div
                className="cw-lever-handle"
                style={{
                  transform: `translate3d(-50%, ${handleTravelY.toFixed(1)}px, 0)`,
                  transition: leverDragging ? 'none' : 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                aria-hidden="true"
              >
                <span className="cw-lever-grip" />
                <span className="cw-lever-bar" />
              </div>
            </div>
          </div>
        </div>

        <div ref={heroRef} className="cw-hero">
          <p>Scroll down</p>
          <i aria-hidden="true" />
        </div>

        {/* Staged Sci-Fi HUD Callouts:
            1. Planet Callout Line (0ms)
            2. NOVA BLAZE (460ms)
            3. NEW PLANET DISCOVERED (940ms)
            4. Lever Callout Line + PUSH TO ENTER (1420ms) */}
        <div
          className={`cw-hud-overlay${planetLocked ? ' on' : ''}${leverArmed ? ' is-lever-ready' : ''}`}
          aria-hidden={!planetLocked}
        >
          <svg className="cw-callout-svg" aria-hidden="true">
            {/* Planet Callout */}
            <circle className="cw-dot-ring cw-planet-dot-ring" cx={geo.dotX} cy={geo.dotY} r="7" />
            <circle className="cw-dot cw-planet-dot" cx={geo.dotX} cy={geo.dotY} r="3.4" />
            <path
              className="cw-line-main cw-planet-line"
              pathLength={1}
              d={`M ${geo.dotX} ${geo.dotY} L ${geo.elbowX} ${geo.elbowY} L ${geo.endX} ${geo.elbowY}`}
            />
            <path
              className="cw-line-sub cw-planet-sub"
              pathLength={1}
              d={`M ${geo.elbowX + 8} ${geo.elbowY + 6} L ${geo.endX - 24} ${geo.elbowY + 6}`}
            />
            <g className="cw-ticks cw-planet-ticks">
              <polygon
                points={`${geo.endX - 18},${geo.elbowY + 9} ${geo.endX - 14},${geo.elbowY + 9} ${geo.endX - 11},${geo.elbowY + 3} ${geo.endX - 15},${geo.elbowY + 3}`}
              />
              <polygon
                points={`${geo.endX - 12},${geo.elbowY + 9} ${geo.endX - 8},${geo.elbowY + 9} ${geo.endX - 5},${geo.elbowY + 3} ${geo.endX - 9},${geo.elbowY + 3}`}
              />
              <polygon
                points={`${geo.endX - 6},${geo.elbowY + 9} ${geo.endX - 2},${geo.elbowY + 9} ${geo.endX + 1},${geo.elbowY + 3} ${geo.endX - 3},${geo.elbowY + 3}`}
              />
            </g>

            {/* Lever Callout (draws at Step 4 pointing directly to the cockpit lever) */}
            <circle className="cw-dot-ring cw-lever-dot-ring" cx={geo.lvDotX} cy={geo.lvDotY} r="6.5" />
            <circle className="cw-dot cw-lever-dot" cx={geo.lvDotX} cy={geo.lvDotY} r="3" />
            <path
              className="cw-line-main cw-lever-line"
              pathLength={1}
              d={`M ${geo.lvDotX} ${geo.lvDotY} L ${geo.lvElbowX} ${geo.lvElbowY} L ${geo.lvEndX} ${geo.lvElbowY}`}
            />
            <g className="cw-ticks cw-lever-ticks">
              <polygon
                points={`${geo.lvEndX - 14},${geo.lvElbowY + 7} ${geo.lvEndX - 11},${geo.lvElbowY + 7} ${geo.lvEndX - 8},${geo.lvElbowY + 2} ${geo.lvEndX - 11},${geo.lvElbowY + 2}`}
              />
              <polygon
                points={`${geo.lvEndX - 8},${geo.lvElbowY + 7} ${geo.lvEndX - 5},${geo.lvElbowY + 7} ${geo.lvEndX - 2},${geo.lvElbowY + 2} ${geo.lvEndX - 5},${geo.lvElbowY + 2}`}
              />
            </g>
          </svg>

          {/* Planet Label (Step 2: NOVA BLAZE -> Step 3: NEW PLANET DISCOVERED) */}
          <div
            className="cw-planet-text"
            style={{
              top: `${geo.elbowY - 7}px`,
              right: `${Math.max(18, geo.W - geo.endX)}px`,
            }}
          >
            <div className="cw-planet-kicker">NEW PLANET DISCOVERED</div>
            <div className="cw-planet-name">NOVA BLAZE</div>
          </div>

          {/* Lever Label (Step 4: PUSH TO ENTER) */}
          <div
            className="cw-lever-callout-text"
            style={{
              top: `${geo.lvElbowY - 6}px`,
              right: `${Math.max(18, geo.W - geo.lvEndX)}px`,
            }}
          >
            <div className="cw-lever-callout-sub">WARP LEVER ARMED</div>
            <div className="cw-lever-callout-title">PUSH TO ENTER</div>
          </div>
        </div>

        <div ref={alertRef} className="cw-ov cw-alert" aria-hidden="true" />
        <div ref={heatRef} className="cw-ov cw-heat" aria-hidden="true" />
      </div>

      {/* Floating warp telemetry caption (no black letterbox bars) */}
      <div ref={capRef} className="cw-cap" aria-live="polite" />

      {/* Clean whiteout flash dissolve straight into Homepage */}
      <div ref={flashRef} className="cw-flash" aria-hidden="true" />
    </div>,
    document.body,
  );
}

export default CockpitWarp;
