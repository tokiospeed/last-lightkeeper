import { live } from './clock';
import { FIELD_STARS, FLIES, H, W } from './landscape';

type Shot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  age: number;
};

let shot: Shot | null = null;
let nextShot = 6.5;
let sprite: HTMLCanvasElement | null = null;

function glowSprite() {
  if (sprite) return sprite;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const gtx = c.getContext('2d');
  if (!gtx) return c;
  const g = gtx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(241,201,139,0.95)');
  g.addColorStop(0.22, 'rgba(241,201,139,0.38)');
  g.addColorStop(1, 'rgba(241,201,139,0)');
  gtx.fillStyle = g;
  gtx.fillRect(0, 0, 32, 32);
  sprite = c;
  return c;
}

export function drawStars(ctx: CanvasRenderingContext2D, t: number, dt: number) {
  const tt = live.reduced ? 0 : t;
  ctx.clearRect(0, 0, W, H);
  for (const star of FIELD_STARS) {
    const twinkle = live.reduced ? 0 : Math.sin(tt * star.tw + star.ph) * 0.065;
    ctx.globalAlpha = Math.max(0.02, Math.min(1, star.a + twinkle));
    ctx.fillStyle = star.warm ? '#F4D9A0' : star.lilac ? '#C8C3D2' : '#D5D7E4';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!live.reduced) {
    if (!shot && t > nextShot) {
      shot = {
        x: 180 + Math.random() * 760,
        y: 16 + Math.random() * 90,
        vx: 210 + Math.random() * 80,
        vy: 48 + Math.random() * 36,
        life: 0.78 + Math.random() * 0.28,
        age: 0,
      };
      nextShot = t + 11 + Math.random() * 9;
    }
    if (shot) {
      shot.age += dt;
      const u = shot.age / shot.life;
      if (u >= 1) shot = null;
      else {
        const x = shot.x + shot.vx * shot.age;
        const y = shot.y + shot.vy * shot.age;
        const tx = x - shot.vx * 0.09;
        const ty = y - shot.vy * 0.09;
        const grad = ctx.createLinearGradient(tx, ty, x, y);
        grad.addColorStop(0, 'rgba(213,215,228,0)');
        grad.addColorStop(1, `rgba(232,234,242,${0.75 * (1 - u)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
}

export function drawFireflies(ctx: CanvasRenderingContext2D, t: number) {
  const tt = live.reduced ? 0 : t;
  ctx.clearRect(0, 0, W, H);
  const img = glowSprite();
  const count = window.innerWidth < 760 ? 6 : FLIES.length;
  for (let i = 0; i < count; i += 1) {
    const fly = FLIES[i];
    if (!fly) continue;
    const x = fly.hx + Math.sin(tt * fly.s + fly.p) * fly.rx + Math.sin(tt * 0.21 + fly.p * 2) * 7;
    const y = fly.hy + Math.cos(tt * fly.s * 0.72 + fly.p) * fly.ry;
    const pulse = live.reduced ? 0.7 : 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(tt * fly.blink + fly.p));
    ctx.globalAlpha = pulse;
    const size = 16 * fly.scale;
    ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    if (i === 0) live.fly = x;
  }
  ctx.globalAlpha = 1;
}
