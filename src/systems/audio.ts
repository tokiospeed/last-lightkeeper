import { live } from './clock';

type Voice = { stop: () => void };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let voices: Voice[] = [];

function makeNoise(context: AudioContext, seconds: number) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + 0.029 * white;
    b1 = 0.986 * b1 + 0.018 * white;
    data[i] = (b0 * 0.65 + b1 * 0.35) * 0.85;
  }
  return buffer;
}

function loop(
  context: AudioContext,
  buffer: AudioBuffer,
  out: GainNode,
  freq: number,
  type: BiquadFilterType,
  gain: number,
  lfoHz: number,
  lfoAmt: number,
) {
  const src = context.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = 0.65;
  const g = context.createGain();
  g.gain.value = gain;
  const lfo = context.createOscillator();
  lfo.frequency.value = lfoHz;
  const depth = context.createGain();
  depth.gain.value = lfoAmt;
  lfo.connect(depth);
  depth.connect(g.gain);
  src.connect(filter);
  filter.connect(g);
  g.connect(out);
  src.start();
  lfo.start();
  voices.push({
    stop() {
      try {
        src.stop();
        lfo.stop();
      } catch {
        /* already stopped */
      }
    },
  });
}

export function setSound(on: boolean) {
  const Ctor = window.AudioContext;
  if (!ctx) {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const buffer = makeNoise(ctx, 3);
    loop(ctx, buffer, master, 260, 'lowpass', 0.2, 0.07, 0.045);
    loop(ctx, buffer, master, 120, 'lowpass', 0.14, 0.045, 0.04);
    loop(ctx, buffer, master, 780, 'bandpass', 0.035, 0.05, 0.012);
    loop(ctx, buffer, master, 1600, 'highpass', 0.012, 0.03, 0.004);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  if (!master) return;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(Math.max(0, master.gain.value), now);
  master.gain.linearRampToValueAtTime(on ? 0.16 : 0, now + (on ? 1.1 : 0.6));
  live.audio = on;
  live.audioError = '';
  if (!on) {
    window.setTimeout(() => {
      if (master && master.gain.value < 0.01) void ctx?.suspend();
    }, 800);
  }
}
