import { live } from './clock';
import { DOME, LX, LY } from './landscape';

export const nodes = {
  beam: null as SVGGElement | null,
  slit: null as SVGGElement | null,
  scope: null as SVGGElement | null,
  vane: null as SVGGElement | null,
  boat1: null as SVGGElement | null,
  boat2: null as SVGGElement | null,
  boat3: null as SVGGElement | null,
  moon: null as SVGGElement | null,
};

let sweeping = false;
let sweepT = 0;
let beamGrad: SVGLinearGradientElement | null = null;
let beamSoft: SVGLinearGradientElement | null = null;

export function triggerSweep() {
  if (live.reduced) return;
  sweeping = true;
  sweepT = 0;
}

function grad(id: string, cache: SVGLinearGradientElement | null) {
  if (cache && cache.isConnected) return cache;
  return document.getElementById(id) as SVGLinearGradientElement | null;
}

export function stepScene(t: number, dt: number) {
  let ang = live.reduced ? -0.42 : (t / 64) * Math.PI * 2;
  if (sweeping && !live.reduced) {
    sweepT += dt;
    const u = Math.min(1, sweepT / 9.2);
    const e = 0.5 - 0.5 * Math.cos(Math.PI * u);
    ang += e * Math.PI * 2;
    if (u >= 1) sweeping = false;
  }
  live.beam = ang;
  const deg = (ang * 180) / Math.PI;
  nodes.beam?.setAttribute('transform', `rotate(${deg.toFixed(3)} ${LX} ${LY})`);

  const x2 = LX - Math.cos(ang) * 1040;
  const y2 = LY + Math.sin(ang) * 1040;
  beamGrad = grad('beamGrad', beamGrad);
  beamSoft = grad('beamSoft', beamSoft);
  if (beamGrad) {
    beamGrad.setAttribute('x2', x2.toFixed(1));
    beamGrad.setAttribute('y2', y2.toFixed(1));
  }
  if (beamSoft) {
    beamSoft.setAttribute('x2', x2.toFixed(1));
    beamSoft.setAttribute('y2', y2.toFixed(1));
  }

  if (!live.reduced) {
    const dome = (t / 220) * 360;
    nodes.slit?.setAttribute('transform', `rotate(${dome.toFixed(3)} ${DOME.x} ${DOME.y})`);
    const poses = [-18, -32, -12, -26, -20];
    const period = 19;
    const i = Math.floor(t / period) % poses.length;
    const u = (t % period) / period;
    const k = Math.min(1, u / 0.18);
    const e = k * k * (3 - 2 * k);
    const a0 = poses[i] ?? -18;
    const a1 = poses[(i + 1) % poses.length] ?? -18;
    nodes.scope?.setAttribute(
      'transform',
      `rotate(${(a0 + (a1 - a0) * e).toFixed(2)} ${DOME.x} ${DOME.y})`,
    );
    const vane = Math.sin(t * 0.37) * 11 + Math.sin(t * 0.11) * 4;
    nodes.vane?.setAttribute('transform', `rotate(${vane.toFixed(2)} ${LX} 228)`);
  } else {
    nodes.slit?.setAttribute('transform', `rotate(-18 ${DOME.x} ${DOME.y})`);
    nodes.scope?.setAttribute('transform', `rotate(-22 ${DOME.x} ${DOME.y})`);
    nodes.vane?.setAttribute('transform', `rotate(-6 ${LX} 228)`);
  }

  const b1 = Math.sin(t * 0.55) * 2.4;
  const b2 = Math.sin(t * 0.42 + 1.4) * 2.1;
  const b3 = Math.sin(t * 0.33 + 0.6) * 1.4;
  nodes.boat1?.setAttribute(
    'transform',
    `translate(${(Math.sin(t * 0.07) * 18).toFixed(1)} ${b1.toFixed(2)})`,
  );
  nodes.boat2?.setAttribute(
    'transform',
    `translate(${(Math.sin(t * 0.05 + 2) * 12).toFixed(1)} ${b2.toFixed(2)})`,
  );
  nodes.boat3?.setAttribute(
    'transform',
    `translate(${(Math.sin(t * 0.04 + 1) * 22).toFixed(1)} ${b3.toFixed(2)})`,
  );

  if (live.reduced) {
    nodes.moon?.setAttribute('transform', 'translate(0 0)');
  } else {
    const mx = Math.sin(t * 0.075) * 9;
    const my = Math.sin(t * 0.046 + 0.8) * -5;
    nodes.moon?.setAttribute('transform', `translate(${mx.toFixed(2)} ${my.toFixed(2)})`);
  }
}
