export const SKIP_INTRO = new URLSearchParams(window.location.search).has('skip');

export const live = {
  time: 0,
  frames: 0,
  beam: 0,
  wave: 0,
  fly: 0,
  reflection: SKIP_INTRO,
  reflect: SKIP_INTRO ? 1 : 0,
  reduced: false,
  paused: false,
  audio: false,
  audioError: '' as string,
};

export const water = {
  x: 780,
  y: 640,
  tx: 780,
  ty: 640,
  active: false,
};

const look = { x: 0, y: 0, tx: 0, ty: 0 };

type Draw = (t: number, dt: number) => void;
const drawers = new Set<Draw>();

let started = false;
let introOn = false;
let introMs = 0;
let introCap = 16800;
let introCb: (() => void) | null = null;

export function setLook(x: number, y: number) {
  look.tx = Math.max(-0.5, Math.min(0.5, x));
  look.ty = Math.max(-0.5, Math.min(0.5, y));
}

export function setWater(x: number, y: number) {
  water.tx = x;
  water.ty = y;
  water.active = true;
}

export function onFrame(fn: Draw) {
  drawers.add(fn);
  return () => {
    drawers.delete(fn);
  };
}

export function watchIntro(cap: number, cb: () => void) {
  introCap = cap;
  introMs = 0;
  introOn = true;
  introCb = cb;
  return () => {
    if (introCb === cb) {
      introCb = null;
      introOn = false;
    }
  };
}

export function skipIntro() {
  introOn = false;
  introCb = null;
  live.reflection = true;
  live.reflect = 1;
}

export function startClock() {
  if (started) return;
  started = true;
  window.__ll = live;
  let last = performance.now();

  const loop = (now: number) => {
    requestAnimationFrame(loop);
    const raw = Math.min(50, now - last);
    last = now;
    const dt = raw / 1000;
    const hidden = document.hidden;
    const frozen = live.paused || hidden;

    if (!hidden) {
      look.x += (look.tx - look.x) * Math.min(1, dt * 2.5);
      look.y += (look.ty - look.y) * Math.min(1, dt * 2.5);
      const root = document.documentElement;
      root.style.setProperty('--px', look.x.toFixed(4));
      root.style.setProperty('--py', look.y.toFixed(4));
    }

    if (introOn && !frozen) {
      introMs += raw;
      if (!live.reflection && introMs >= (live.reduced ? 900 : 11400)) {
        live.reflection = true;
      }
      if (introMs >= introCap) {
        introOn = false;
        const cb = introCb;
        introCb = null;
        cb?.();
      }
    }

    if (frozen) return;
    live.time += dt;
    live.frames += 1;
    for (const draw of drawers) draw(live.time, dt);
  };

  requestAnimationFrame(loop);
}

declare global {
  interface Window {
    __ll: typeof live;
  }
}
