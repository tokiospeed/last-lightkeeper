export const W = 1600;
export const H = 900;
export const HORIZON = 468;
export const LX = 1000;
export const LY = 320;
export const MOON = { x: 1136, y: 126, r: 50 };
/** Dome pivot: center of the observatory hemisphere, on the drum. */
export const DOME = { x: 868, y: 628, rx: 44, ry: 40 };

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoother(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Rock lip where the cliff meets the water. Y grows downward. */
export function groundY(x: number): number {
  const shelf = smoother(860, 940, x) * (1 - smoother(1100, 1180, x));
  const n =
    Math.sin(x * 0.0065 + 0.3) * 16 +
    Math.sin(x * 0.014 + 1.2) * 9 +
    Math.sin(x * 0.027 + 0.4) * 5;
  const teeth =
    Math.sin(x * 0.043 + 0.6) * 5.5 +
    Math.sin(x * 0.071 + 1.7) * 3.4 +
    Math.sin(x * 0.118 + 0.2) * 2.1;
  const shoulder =
    Math.exp(-((x - 268) * (x - 268)) / (2 * 34 * 34)) * -26 +
    Math.exp(-((x - 462) * (x - 462)) / (2 * 26 * 26)) * -16 +
    Math.exp(-((x - 1330) * (x - 1330)) / (2 * 38 * 38)) * -22 +
    Math.exp(-((x - 1492) * (x - 1492)) / (2 * 20 * 20)) * -14;
  const wild = 734 + n + teeth + shoulder;
  const blended = wild * (1 - shelf) + 748 * shelf;
  const scoop = Math.exp(-((x - LX) * (x - LX)) / (2 * 48 * 48));
  return blended + scoop * 26;
}

function ridgePath() {
  let d = `M 0 ${groundY(0).toFixed(1)}`;
  for (let x = 16; x <= W; x += 16) d += ` L ${x} ${groundY(x).toFixed(1)}`;
  return d;
}

function cliffPath() {
  return `${ridgePath()} L ${W} 900 L 0 900 Z`;
}

export const RIDGE_PATH = ridgePath();
export const CLIFF_PATH = cliffPath();

export type FieldStar = {
  x: number;
  y: number;
  r: number;
  a: number;
  tw: number;
  ph: number;
  warm: boolean;
  lilac: boolean;
};

function buildField(count: number): FieldStar[] {
  const rand = mulberry32(0x51a7c0de);
  const stars: FieldStar[] = [];
  let guard = 0;
  while (stars.length < count && guard < count * 8) {
    guard += 1;
    const x = rand() * W;
    const y = rand() * (HORIZON - 24);
    const dx = x - MOON.x;
    const dy = y - MOON.y;
    if (dx * dx + dy * dy < (MOON.r + 28) * (MOON.r + 28)) continue;
    const z = rand();
    const horizonFade = 1 - smoother(HORIZON - 110, HORIZON - 10, y) * 0.65;
    stars.push({
      x,
      y,
      r: z > 0.94 ? 1.75 : z > 0.72 ? 1.15 : 0.65,
      a: (0.28 + z * 0.62) * horizonFade,
      tw: 0.35 + rand() * 1.4,
      ph: rand() * Math.PI * 2,
      warm: rand() > 0.93,
      lilac: rand() > 0.97,
    });
  }
  return stars;
}

export const FIELD_STARS = buildField(170);

export type Constellation = {
  id: string;
  name: string;
  note: string;
  stars: ReadonlyArray<readonly [number, number]>;
  lines: ReadonlyArray<readonly [number, number]>;
  label: readonly [number, number];
  bright: number;
};

export const CONSTELLATIONS: readonly Constellation[] = [
  {
    id: 'cygnus',
    name: 'Cygnus',
    note: 'The swan',
    stars: [
      [824, 74],
      [872, 116],
      [918, 168],
      [858, 154],
      [808, 146],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
    label: [892, 58],
    bright: 0,
  },
  {
    id: 'lyra',
    name: 'Lyra',
    note: 'The small harp',
    stars: [
      [688, 148],
      [732, 184],
      [664, 196],
      [744, 214],
      [674, 120],
    ],
    lines: [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
      [0, 4],
    ],
    label: [756, 108],
    bright: 0,
  },
  {
    id: 'lantern',
    name: 'The Lantern',
    note: 'Named for the light he keeps',
    stars: [
      [978, 88],
      [1016, 114],
      [1050, 92],
      [1034, 142],
      [988, 148],
      [956, 120],
      [1002, 170],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [3, 6],
    ],
    label: [1064, 70],
    bright: 2,
  },
];

export type Blade = {
  d: string;
  color: string;
  w: number;
  dur: number;
  delay: number;
  from: number;
  to: number;
};

function bladePath(x: number, y: number, h: number, lean: number, bend: number) {
  const x2 = x + lean;
  const y2 = y - h;
  const cx = x + lean * 0.4 + bend;
  const cy = y - h * 0.5;
  return `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function buildBlades(): Blade[] {
  const rand = mulberry32(0x6a11ee);
  const colors = ['#304D48', '#3a5648', '#788D78', '#2c4942', '#4e6a58', '#A0B5A3'];
  const blades: Blade[] = [];
  let guard = 0;
  while (blades.length < 46 && guard < 500) {
    guard += 1;
    const x = 24 + rand() * 1550;
    const onPad = x > 940 && x < 1070;
    if (onPad && rand() > 0.15) continue;
    const h = 14 + rand() * 30;
    const lean = (rand() - 0.42) * 14;
    const y = groundY(x) - 1 + rand() * 8;
    blades.push({
      d: bladePath(x, y, h, lean, (rand() - 0.5) * 7),
      color: colors[Math.floor(rand() * colors.length)] ?? colors[0],
      w: 0.75 + rand() * 0.85,
      dur: 4.4 + rand() * 3.6,
      delay: -rand() * 7,
      from: -3.2 + rand() * 1.6,
      to: 2.2 + rand() * 2.4,
    });
  }
  for (let i = 0; i < 16; i += 1) {
    const x = i < 8 ? 20 + i * 42 + rand() * 10 : 1300 + (i - 8) * 36 + rand() * 8;
    const y = 830 + rand() * 62;
    const h = 26 + rand() * 40;
    blades.push({
      d: bladePath(x, y, h, (rand() - 0.4) * 16, (rand() - 0.5) * 8),
      color: colors[i % colors.length] ?? colors[0],
      w: 0.9 + rand() * 0.7,
      dur: 3.8 + rand() * 2.8,
      delay: -rand() * 5,
      from: -4 + rand() * 2,
      to: 3 + rand() * 2,
    });
  }
  return blades;
}

export const BLADES = buildBlades();

export const FLOWERS = [250, 470, 640, 710, 1184, 1268, 1390].map((x, i) => ({
  x,
  y: groundY(x) - 4,
  s: 0.75 + ((i * 17) % 5) * 0.06,
  delay: -i * 0.65,
}));

function quad(a: number, b: number, c: number, t: number) {
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}

export const STONES = Array.from({ length: 15 }, (_, i) => {
  const t = i / 14;
  return {
    x: quad(820, 930, LX, t),
    y: quad(898, 840, 768, t),
    w: 15 + (i % 3) * 5,
    h: 7 + (i % 2) * 3,
    rot: ((i % 5) - 2) * 3.2,
  };
});

export type Fly = {
  hx: number;
  hy: number;
  rx: number;
  ry: number;
  p: number;
  s: number;
  blink: number;
  scale: number;
};

function buildFlies(): Fly[] {
  const rand = mulberry32(0xf17e);
  const flies: Fly[] = [];
  for (let i = 0; i < 14; i += 1) {
    const left = i < 8;
    flies.push({
      hx: left ? 80 + rand() * 620 : 1120 + rand() * 400,
      hy: 700 + rand() * 150,
      rx: 10 + rand() * 22,
      ry: 6 + rand() * 14,
      p: rand() * Math.PI * 2,
      s: 0.22 + rand() * 0.28,
      blink: 0.6 + rand() * 1.3,
      scale: 0.75 + rand() * 0.7,
    });
  }
  return flies;
}

export const FLIES = buildFlies();

export const CELESTIAL = [
  {
    code: 'NGC-4417',
    name: 'Veil of Nyra',
    ra: '18h 32m',
    dec: '+36° 14′',
    text: 'A torn curtain of an old star, still bright where no one is counting.',
    seed: 4417,
  },
  {
    code: 'CL-188',
    name: 'Halcyon Drift',
    ra: '02h 11m',
    dec: '−14° 02′',
    text: 'A quiet cluster, mapped by hand in the winter when no ships came.',
    seed: 188,
  },
  {
    code: 'IR-7',
    name: 'Isle of Ash',
    ra: '21h 04m',
    dec: '+09° 48′',
    text: 'The ember of a vanished sun, low enough to touch the sea.',
    seed: 7,
  },
] as const;

export function diagramDots(seed: number) {
  const rand = mulberry32(seed);
  return Array.from({ length: 16 }, (_, i) => ({
    x: 14 + rand() * 100,
    y: 14 + rand() * 100,
    r: rand() > 0.86 ? 2.15 : 0.9 + rand() * 0.5,
    gold: i === 3,
  }));
}
