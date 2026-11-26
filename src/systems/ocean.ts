import { live, water } from './clock';
import { H, HORIZON, LX, MOON, W, groundY } from './landscape';

type Layer = {
  base: number;
  amp: number;
  amp2: number;
  swell: number;
  f: number;
  f2: number;
  s: number;
  s2: number;
  ph: number;
  ph2: number;
  color: string;
  alpha: number;
};

const LAYERS: Layer[] = [
  { base: 492, amp: 7, amp2: 3.4, swell: 8, f: 0.0036, f2: 0.0084, s: 0.15, s2: 0.22, ph: 0.4, ph2: 1.7, color: '#6d849b', alpha: 0.55 },
  { base: 552, amp: 14, amp2: 6.5, swell: 13, f: 0.0056, f2: 0.0126, s: 0.23, s2: -0.17, ph: 1.2, ph2: 0.4, color: '#2a4764', alpha: 0.92 },
  { base: 628, amp: 20, amp2: 9, swell: 16, f: 0.0082, f2: 0.0174, s: 0.34, s2: 0.2, ph: 2.2, ph2: 1.1, color: '#1c3b56', alpha: 0.96 },
  { base: 708, amp: 16, amp2: 8, swell: 11, f: 0.0124, f2: 0.0235, s: 0.48, s2: -0.29, ph: 0.6, ph2: 2.3, color: '#12283c', alpha: 1 },
];

function yAt(layer: Layer, x: number, t: number) {
  return (
    layer.base +
    Math.sin(x * layer.f + t * layer.s + layer.ph) * layer.amp +
    Math.sin(x * layer.f2 + t * layer.s2 + layer.ph2) * layer.amp2 +
    Math.sin(x * 0.00165 + t * 0.048 + layer.ph) * layer.swell +
    Math.sin(x * layer.f * 2.65 + t * layer.s * 1.35 + layer.ph2) * layer.amp2 * 0.38
  );
}

let gradW = -1;
let baseGrad: CanvasGradient | null = null;
let moonWash: CanvasGradient | null = null;

function ensure(ctx: CanvasRenderingContext2D) {
  if (gradW === ctx.canvas.width && baseGrad && moonWash) return;
  gradW = ctx.canvas.width;
  baseGrad = ctx.createLinearGradient(0, HORIZON, 0, H);
  baseGrad.addColorStop(0, '#4d647c');
  baseGrad.addColorStop(0.16, '#1e3c56');
  baseGrad.addColorStop(0.48, '#173248');
  baseGrad.addColorStop(1, '#101c2e');
  moonWash = ctx.createRadialGradient(MOON.x, HORIZON + 8, 10, MOON.x, HORIZON + 40, 520);
  moonWash.addColorStop(0, 'rgba(213,215,228,0.22)');
  moonWash.addColorStop(1, 'rgba(213,215,228,0)');
}

export function drawOcean(ctx: CanvasRenderingContext2D, t: number, dt: number) {
  const tt = live.reduced ? t * 0.25 : t;
  water.x += (water.tx - water.x) * Math.min(1, dt * 1.5);
  water.y += (water.ty - water.y) * Math.min(1, dt * 1.5);
  if (live.reflection && live.reflect < 1) {
    live.reflect = Math.min(1, live.reflect + dt * (live.reduced ? 2 : 0.42));
  }

  ensure(ctx);
  ctx.clearRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  ctx.fillStyle = baseGrad ?? '#173248';
  ctx.fillRect(0, HORIZON - 2, W, H - HORIZON + 2);
  if (moonWash) {
    ctx.fillStyle = moonWash;
    ctx.fillRect(MOON.x - 520, HORIZON, 1040, 240);
  }

  const step = live.reduced ? 14 : 8;
  for (const layer of LAYERS) {
    ctx.beginPath();
    let y0 = yAt(layer, 0, tt);
    ctx.moveTo(0, H);
    ctx.lineTo(0, y0);
    for (let x = step; x <= W; x += step) {
      const y = yAt(layer, x, tt);
      const dx = Math.cos(x * layer.f + tt * layer.s + layer.ph) * layer.amp * 0.25;
      ctx.lineTo(x + dx, y);
      y0 = y;
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = layer.color;
    ctx.globalAlpha = layer.alpha;
    ctx.fill();
  }

  live.wave = yAt(LAYERS[2]!, 480, tt);

  ctx.lineWidth = 1.35;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#D5D7E4';
  for (const layer of [LAYERS[0], LAYERS[1], LAYERS[2]]) {
    if (!layer) continue;
    ctx.beginPath();
    let drawing = false;
    for (let x = 0; x <= W; x += step) {
      const y = yAt(layer, x, tt);
      const crest = y < layer.base - layer.amp * 0.22;
      if (crest) {
        if (!drawing) {
          ctx.moveTo(x, y - 0.6);
          drawing = true;
        } else ctx.lineTo(x, y - 0.6);
      } else if (drawing) {
        drawing = false;
      }
    }
    ctx.globalAlpha = layer === LAYERS[0] ? 0.28 : 0.4;
    ctx.stroke();
  }

  const reflect = live.reflect;
  if (reflect > 0.015) {
    const column = (y: number) => 7 + ((y - HORIZON) / 280) * 48;
    ctx.fillStyle = '#D5D7E4';
    ctx.beginPath();
    ctx.moveTo(MOON.x - 5, HORIZON + 2);
    for (let y = HORIZON + 8; y <= HORIZON + 300; y += 16) {
      const sway = Math.sin(tt * 0.7 + y * 0.02) * (2 + (y - HORIZON) * 0.03);
      ctx.lineTo(MOON.x + sway + column(y), y);
    }
    for (let y = HORIZON + 300; y >= HORIZON + 8; y -= 16) {
      const sway = Math.sin(tt * 0.7 + y * 0.02) * (2 + (y - HORIZON) * 0.03);
      ctx.lineTo(MOON.x + sway - column(y), y);
    }
    ctx.closePath();
    ctx.globalAlpha = 0.075 * reflect;
    ctx.fill();

    ctx.fillStyle = '#D5D7E4';
    for (let i = 0; i < 20; i += 1) {
      const p = i / 20;
      const y = HORIZON + 14 + p * 286;
      const flick = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tt * 1.45 + i * 0.85));
      const w = (7 + p * 38) * (0.7 + 0.3 * Math.sin(tt * 0.8 + i * 0.45));
      const h = 2.4 + p * 5.2;
      const xoff = Math.sin(tt * 0.68 + i * 0.62) * (2 + p * 12);
      ctx.globalAlpha = (1 - p * 0.82) * 0.42 * flick * reflect;
      ctx.beginPath();
      ctx.ellipse(MOON.x + xoff, y, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const across = Math.max(0, Math.cos(live.beam));
    if (across > 0.08) {
      const influence = water.active ? (water.x - LX) * 0.035 : 0;
      const gx = LX - Math.cos(live.beam) * 300 + influence;
      ctx.fillStyle = '#F4D9A0';
      for (let i = 0; i < 14; i += 1) {
        const p = i / 14;
        const y = HORIZON + 28 + p * 190;
        const w = (6 + p * 40) * across;
        const xoff = Math.sin(tt * 1.05 + i * 0.8) * 7;
        ctx.globalAlpha = (1 - p) * 0.15 * across * reflect;
        ctx.fillRect(gx + xoff - w / 2, y, w, 1.35);
      }
    }
  }

  if (water.active && !live.reduced) {
    const near = LAYERS[3];
    if (near) {
      ctx.fillStyle = '#E4E7F0';
      for (let i = -7; i <= 7; i += 1) {
        const x = water.x + i * 13;
        if (x < 0 || x > W) continue;
        const y = yAt(near, x, tt);
        ctx.globalAlpha = (1 - Math.abs(i) / 8) * 0.26;
        ctx.fillRect(x - 7, y - 1.2, 14, 1.5);
      }
    }
  }

  ctx.fillStyle = '#D5D7E4';
  for (let x = 6; x < W; x += 18) {
    const gy = groundY(x);
    const wob = Math.sin(tt * 1.1 + x * 0.047) * 2.2;
    const rw = 8 + Math.sin(x * 0.08 + tt * 0.35) * 3.5;
    const rh = 2 + Math.sin(tt * 0.75 + x * 0.09) * 0.9;
    ctx.globalAlpha = 0.08 + 0.07 * (0.5 + 0.5 * Math.sin(tt * 0.55 + x * 0.03));
    ctx.beginPath();
    ctx.ellipse(x, gy - 4 + wob, Math.max(3, rw), Math.max(0.7, rh), 0, Math.PI, 0, true);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}
