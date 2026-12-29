"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a 16:9 aerial cinematography scroll film frame (1600x900 virtual coordinates)
 * faithful to Ravel's 5-act tactile rhythm adapted to MiDron.top:
 * 0-3.5s: Cream hills & launch pad with crimson telemetry flight trail and ascending quadcopter
 * 3.5-6.2s: Deep cobalt coastal waves (#0a2a9c) with 3-axis gimbal horizon lock ("Cobalto.")
 * 6.2-9.2s: Warm ochre golden-hour dunes (#7a4a00) in 4K D-Log M framing ("Ocre.")
 * 9.2-12.2s: Rapid pullback revealing foldable <249g drone arms, camera gimbal & telemetry ring ("249 g.")
 * 12.2-15.0s: Wide warm horizon reveal with three pilots framed below "Un solo / vuelo."
 */
function renderDroneSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // Subtle topographic altitude contours in the sky
  ctx.save();
  ctx.strokeStyle = "rgba(16, 13, 12, 0.055)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    const cy = 220 + i * 95;
    for (let x = 0; x <= W; x += 40) {
      const y = cy + Math.sin(x * 0.003 + t * 0.4 + i) * 26;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // 1. Cream sculptural hills & launch ridge (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 150;

    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 505 + Math.sin((x - shiftX * 0.35) * 0.0044) * 68 + Math.cos(x * 0.008) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4eae2";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 620 + Math.sin((x - shiftX * 0.68) * 0.0052 + 1.0) * 76;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Minimalist H-pad launch circle on foreground hill
    const padX = 1120 - t * 90;
    const padY = 675 + Math.sin(t * 0.8) * 14;
    if (padX > -120 && padX < W + 120) {
      ctx.save();
      ctx.translate(padX, padY);
      ctx.scale(1, 0.36);
      ctx.strokeStyle = "rgba(16, 13, 12, 0.22)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#c8101a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // 2. Cobalt Coastal Wave Beat (#0a2a9c)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveX = (t - 4.75) * 215;

    ctx.fillStyle = "#1238ba";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y =
        470 +
        Math.sin((x + waveX * 0.5) * 0.0068) * 92 +
        Math.sin((x - waveX * 0.3) * 0.018) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) {
      const y =
        580 +
        Math.cos((x + waveX * 0.85) * 0.0062) * 84 +
        Math.sin((x + waveX) * 0.015) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Horizon stabilization crosshair indicator
    ctx.strokeStyle = "rgba(236, 224, 216, 0.32)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(220, 445);
    ctx.lineTo(420, 445);
    ctx.moveTo(1180, 445);
    ctx.lineTo(1380, 445);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Ochre Golden-Hour Dunes Beat (#7a4a00)
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneShift = (t - 7.3) * 185;

    ctx.fillStyle = "#c9963a";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 495 + Math.sin((x + duneShift * 0.45) * 0.0046) * 86;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y = 635 + Math.cos((x + duneShift * 0.72) * 0.0054) * 70;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Golden-hour sun halo
    ctx.fillStyle = "rgba(255, 232, 184, 0.34)";
    ctx.beginPath();
    ctx.arc(1180, 290, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Rapid Pullback: Stacked Landscape Band + Foldable <249g Drone Close-up (8.2..12.2s)
  if (pPullback > 0.02 && pReveal < 0.92) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.92);
    const scale = 1.35 - pPullback * 0.45;
    ctx.translate(W * 0.5, H * 0.52);
    ctx.scale(scale, scale);

    // Layered earth bands (cream, cobalt, ochre) like an aerial framing card
    ctx.fillStyle = "#f4eae2";
    ctx.fillRect(-520, -250, 1040, 150);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-520, -100, 1040, 175);
    ctx.fillStyle = "#c9963a";
    ctx.fillRect(-520, 75, 1040, 165);

    // Drone top-down chassis silhouette centered over the bands
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-210, -145);
    ctx.lineTo(210, 145);
    ctx.moveTo(210, -145);
    ctx.lineTo(-210, 145);
    ctx.stroke();

    // Four spinning propeller discs
    const rotors: [number, number][] = [
      [-215, -145],
      [215, -145],
      [-215, 145],
      [215, 145],
    ];
    for (const [rx, ry] of rotors) {
      ctx.strokeStyle = "rgba(200, 16, 26, 0.85)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(rx, ry, 72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#100d0c";
      ctx.beginPath();
      ctx.arc(rx, ry, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central fuselage & gimbal lens
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(-64, -98, 128, 196, 36);
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, -68, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.arc(0, -68, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 5. Final Open Reveal (11.1..15s): Three Aerial Creators + Landscape Framed Centerpiece
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    // Warm studio backdrop card
    ctx.fillStyle = "#ece0d8";
    ctx.fillRect(0, 0, W, H);

    // Three stylized aerial creator silhouettes centered between "Un solo" and "vuelo."
    const figures = [
      { cx: 560, fill: "#0a2a9c", yOff: 38, rHead: 56 },
      { cx: 800, fill: "#100d0c", yOff: 0, rHead: 62 },
      { cx: 1040, fill: "#c9963a", yOff: 42, rHead: 56 },
    ];

    for (const f of figures) {
      // Torso
      ctx.fillStyle = f.fill;
      ctx.beginPath();
      ctx.roundRect(f.cx - 105, 455 + f.yOff, 210, 460, 88);
      ctx.fill();

      // Head silhouette
      ctx.fillStyle = "#2b221e";
      ctx.beginPath();
      ctx.arc(f.cx, 372 + f.yOff, f.rHead, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center telemetry monitor badge / stitched landscape band on middle jacket
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(712, 535, 176, 170, 26);
    ctx.clip();
    ctx.fillStyle = "#f4eae2";
    ctx.fillRect(712, 535, 176, 56);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(712, 591, 176, 58);
    ctx.fillStyle = "#c9963a";
    ctx.fillRect(712, 649, 176, 56);
    ctx.restore();

    // Hovering crimson drone beacon right above the center creator
    const hoverY = 232 + Math.sin(t * 2.2) * 8;
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(735, hoverY);
    ctx.lineTo(865, hoverY);
    ctx.stroke();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(800, hoverY, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(800, hoverY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Continuous Crimson Flight Telemetry Thread sweeping across the canvas (0..11.5s)
  const droneAlpha = 1 - seg(t, 10.6, 12.8);
  if (droneAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = droneAlpha;

    const progress = clamp(t / 11.2, 0, 1);
    const droneX = 170 + progress * 1240;
    const droneY =
      520 -
      Math.sin(progress * Math.PI * 2.1) * 140 -
      progress * 110 +
      Math.cos(progress * Math.PI * 4) * 28;

    // Crimson flight path trail
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const k = (i / steps) * progress;
      const tx = 170 + k * 1240;
      const ty =
        520 -
        Math.sin(k * Math.PI * 2.1) * 140 -
        k * 110 +
        Math.cos(k * Math.PI * 4) * 28;
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    // Active flying quadcopter silhouette at the tip of the crimson trajectory
    ctx.translate(droneX, droneY);
    ctx.rotate(Math.sin(t * 1.4) * 0.14);

    // Arms
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-48, -14);
    ctx.lineTo(48, -14);
    ctx.moveTo(-36, 12);
    ctx.lineTo(36, 12);
    ctx.stroke();

    // Rotor blur discs
    ctx.fillStyle = "rgba(16, 13, 12, 0.25)";
    ctx.beginPath();
    ctx.ellipse(-48, -20, 26, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(48, -20, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crimson telemetry core orb
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Inner camera gimbal ring
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.arc(6, -3, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export default function RavelDroneScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);

  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const vCanvas = document.createElement("canvas");
    vCanvas.width = 1600;
    vCanvas.height = 900;
    const vCtx = vCanvas.getContext("2d");
    if (!vCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let stageH = window.innerHeight || 900;
    let cssW = window.innerWidth || 1280;
    let cssH = window.innerHeight || 900;
    let isMobile = cssW <= 760 || cssH > cssW;
    let railH = Math.max(120, (railRef.current?.clientHeight || stageH * 0.34) - 22);

    let sCurrent = 0;
    let lastRenderedS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      cssW = window.innerWidth || 1280;
      cssH = window.innerHeight || 900;
      stageH = cssH;
      isMobile = cssW <= 760 || (cssH > cssW && cssW <= 900);

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (railRef.current) {
        railH = Math.max(80, railRef.current.clientHeight - 22);
      }
      lastRenderedS = -999;
    }

    function applyOverlay(
      el: HTMLDivElement | null,
      s: number,
      timings: [number, number, number, number]
    ) {
      if (!el) return;
      const [inFrom, inTo, outFrom, outTo] = timings;
      const visible = s >= inFrom - 0.05 && s <= outTo + 0.05;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;

      const lines = el.querySelectorAll<HTMLElement>(".ln > span");
      lines.forEach((span, idx) => {
        const gap = (inTo - inFrom) * 0.18 * idx;
        const a = easeOutCubic(seg(s, inFrom + gap, inTo + gap));
        const b = seg(s, outFrom, outTo);
        const yPct = (1 - a - b * b) * 112;
        span.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      });

      const fadeBtns = el.querySelectorAll<HTMLElement>("[data-fade-btn]");
      fadeBtns.forEach((btn) => {
        const a = easeOutCubic(seg(s, inFrom, inTo));
        const b = seg(s, outFrom, outTo);
        btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
      });
    }

    function drawFrame(s: number) {
      if (!ctx || !vCtx) return;

      let t = evalFilmTime(clamp(s, 0, 6));
      if (reducedMotion) {
        if (s < 0.9) t = 0;
        else if (s < 2.5) t = 5.04;
        else if (s < 4.0) t = 7.62;
        else if (s < 5.0) t = 11.0;
        else t = 15.0;
      }

      const frameIdx = clamp(Math.round(t * 24), 0, 360);
      renderDroneSceneToVirtual(vCtx, t);

      if (isMobile) {
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cssW, cssH);

        const zoom = evalZoom(t);
        const pan = evalPan(t);
        const drawW = cssW / zoom;
        const drawH = (drawW * 9) / 16;
        const dx = clamp(cssW / 2 - pan * drawW, cssW - drawW, 0);
        const dy = cssH - drawH;

        ctx.drawImage(vCanvas, dx, dy, drawW, drawH);

        // Seamless 13% top fade gradient into frame sky color
        const gradH = drawH * 0.13;
        const grad = ctx.createLinearGradient(0, dy, 0, dy + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, dy - 1, cssW, gradH + 2);
      } else {
        // Cover-fitted and centered on desktop
        const scale = Math.max(cssW / 1600, cssH / 900);
        const drawW = 1600 * scale;
        const drawH = 900 * scale;
        const dx = (cssW - drawW) * 0.5;
        const dy = (cssH - drawH) * 0.5;
        ctx.drawImage(vCanvas, dx, dy, drawW, drawH);
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const goal = Math.max(0, window.scrollY / Math.max(1, stageH));
      if (reducedMotion) {
        sCurrent = goal;
      } else {
        const diff = goal - sCurrent;
        if (Math.abs(diff) < 0.0003) {
          sCurrent = goal;
        } else {
          sCurrent += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(sCurrent - lastRenderedS) > 0.0001) {
        lastRenderedS = sCurrent;

        if (sCurrent <= 7.1) {
          drawFrame(sCurrent);
          applyOverlay(s0Ref.current, sCurrent, [-1, -0.5, 0.3, 0.55]);
          applyOverlay(s1Ref.current, sCurrent, [1.4, 1.65, 2.05, 2.25]);
          applyOverlay(s2Ref.current, sCurrent, [2.85, 3.1, 3.55, 3.75]);
          applyOverlay(s3Ref.current, sCurrent, [4.2, 4.32, 4.55, 4.68]);
          applyOverlay(s4Ref.current, sCurrent, [5.15, 5.5, 9, 10]);
        }

        // Fixed right-edge rail rotor progress
        if (railRef.current && ballRef.current) {
          const p = clamp(sCurrent / 6, 0, 1);
          ballRef.current.style.transform = `translate3d(0, ${(p * railH).toFixed(
            1
          )}px, 0) rotate(${(p * 900).toFixed(1)}deg)`;
          railRef.current.style.opacity = sCurrent > 6.3 ? "0" : "1";
        }

        window.dispatchEvent(
          new CustomEvent("midron-film-scroll", { detail: { s: sCurrent } })
        );
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Crimson Flight Progress Rail + Rotating Rotor Icon */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={ballRef} className="ravel-rail-ball">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M5 8.5 Q12 4 19 8.5 M4.5 12 Q12 8.5 19.5 12 M5 15.5 Q12 12.5 19 15.5 M8.5 4.8 Q13.5 12 8.5 19.2 M15.5 4.8 Q10.5 12 15.5 19.2"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll-Scrubbed Aerial Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Secuencia cinematográfica interactiva de un dron ultraligero despegando sobre colinas crema, olas cobalto y dunas doradas con una estela roja de telemetría"
          />

          {/* s0: Opening Headline (already in place at top) */}
          <div ref={s0Ref} id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>en un despegue.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Guía maestra de drones y fotografía aérea en español.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt Coastal Stability Beat */}
          <div ref={s1Ref} id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Estable frente al viento costero.</span>
                </span>
              </p>
              <div data-fade-btn="">
                <a href="#comparador" className="more">
                  Abrir comparador de drones
                </a>
              </div>
            </div>
          </div>

          {/* s2: Ochre Golden-Hour Cinema Beat */}
          <div ref={s2Ref} id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Ocre.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Rango dinámico 4K en cada fotograma.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Sub-249g Reveal Beat */}
          <div ref={s3Ref} id="s3" className="ravel-say">
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>249 g.</span>
              </span>
            </div>
          </div>

          {/* s4: Final Open Reveal */}
          <div ref={s4Ref} id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-center justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Un solo</span>
              </span>
              <span className="ln">
                <span>vuelo.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "14em" }}
            >
              <span className="ln">
                <span>Todo el cielo, en la palma de tu mano.</span>
              </span>
            </p>

            <div
              data-fade-btn=""
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#comparador" className="btn">
                Comparar drones
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
