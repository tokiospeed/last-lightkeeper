import {
  BLADES,
  CLIFF_PATH,
  FLOWERS,
  RIDGE_PATH,
  STONES,
  groundY,
} from '../systems/landscape';
import { Layer } from './Layer';

const SHOULDERS = [
  { x: 268, w: 86 },
  { x: 462, w: 58 },
  { x: 640, w: 42 },
  { x: 1330, w: 92 },
  { x: 1492, w: 50 },
];

function Shoulder({ x, w }: { x: number; w: number }) {
  const y = groundY(x);
  const h = w * 0.42;
  return (
    <g>
      <path
        fill="#101820"
        d={`M ${x - w * 0.62} ${y + h * 0.85}
            L ${x - w * 0.28} ${y + 4}
            L ${x - w * 0.04} ${y - 1}
            L ${x + w * 0.22} ${y + 6}
            L ${x + w * 0.55} ${y + h}
            Z`}
      />
      <path
        fill="#243246"
        opacity="0.9"
        d={`M ${x - w * 0.22} ${y + 3}
            L ${x - w * 0.02} ${y - 1}
            L ${x + w * 0.16} ${y + 7}
            L ${x - w * 0.08} ${y + h * 0.45}
            Z`}
      />
    </g>
  );
}

const ROCKS = [
  { x: 90, y: 18, s: 1.15 },
  { x: 210, y: 8, s: 0.8 },
  { x: 360, y: 22, s: 1.35 },
  { x: 520, y: 6, s: 0.7 },
  { x: 1240, y: 16, s: 1.2 },
  { x: 1380, y: 8, s: 0.85 },
  { x: 1500, y: 20, s: 1.3 },
];

function Rock({ x, y, s }: { x: number; y: number; s: number }) {
  const gy = groundY(x) + y;
  return (
    <g>
      <path
        fill="#182230"
        d={`M ${x} ${gy}
            C ${x + 20 * s} ${gy - 18 * s}, ${x + 48 * s} ${gy - 8 * s}, ${x + 58 * s} ${gy + 10 * s}
            C ${x + 42 * s} ${gy + 26 * s}, ${x + 10 * s} ${gy + 18 * s}, ${x - 6 * s} ${gy + 6 * s} Z`}
      />
      <path
        fill="#243246"
        opacity="0.85"
        d={`M ${x + 6 * s} ${gy - 2}
            C ${x + 22 * s} ${gy - 16 * s}, ${x + 40 * s} ${gy - 10 * s}, ${x + 36 * s} ${gy + 2 * s}
            C ${x + 22 * s} ${gy + 8 * s}, ${x + 8 * s} ${gy + 4 * s}, ${x + 6 * s} ${gy - 2} Z`}
      />
    </g>
  );
}

function Flower({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="flower anim" style={{ ['--delay' as string]: `${delay}s`, ['--dur' as string]: `${6.5 + s}s` }}>
        <path d="M0 2 C -1 10, 1 16, 0 24" stroke="#304D48" strokeWidth="1.1" fill="none" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-7" rx="2.3" ry="4.4" fill="#A0B5A3" transform={`rotate(${angle})`} />
        ))}
        <circle r="1.7" fill="#D8AC72" />
      </g>
    </g>
  );
}

function Shrub({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="18" ry="7" fill="#243830" />
      <ellipse cx="-8" cy="-3" rx="11" ry="6" fill="#304D48" />
      <ellipse cx="8" cy="-2" rx="12" ry="6.5" fill="#3d5c50" />
      <ellipse cx="0" cy="-7" rx="8" ry="5" fill="#788D78" opacity="0.9" />
    </g>
  );
}

export function Foreground() {
  const signY = groundY(748);
  return (
    <Layer depth={0.66}>
      <div className="reveal reveal-coast">
        <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
          <path d={CLIFF_PATH} fill="#141c2c" />
          <path d={CLIFF_PATH} fill="#101820" transform="translate(0 22)" />
          {SHOULDERS.map((rock) => (
            <Shoulder key={rock.x} {...rock} />
          ))}
          {ROCKS.map((rock) => (
            <Rock key={rock.x} x={rock.x} y={rock.y} s={rock.s} />
          ))}
          <path d={RIDGE_PATH} fill="none" stroke="#2c3c50" strokeWidth="8" opacity="0.55" />
          <path d={RIDGE_PATH} fill="none" stroke="#52617A" strokeWidth="1.15" opacity="0.55" />

          {[180, 260, 430, 600, 1288, 1460, 1540].map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy={groundY(x) + 18}
              rx={5 + (x % 7)}
              ry={2.4}
              fill="#243044"
              opacity="0.8"
            />
          ))}

          {STONES.map((stone, index) => (
            <g key={index} transform={`translate(${stone.x} ${stone.y}) rotate(${stone.rot})`}>
              <rect x={-stone.w / 2} y={-stone.h / 2} width={stone.w} height={stone.h} rx="1.5" fill="#243044" />
              <rect
                x={-stone.w / 2}
                y={-stone.h / 2}
                width={stone.w}
                height="1.3"
                fill="#8A9EB2"
                opacity="0.28"
              />
            </g>
          ))}

          {BLADES.map((blade, index) => (
            <path
              key={index}
              className="blade anim"
              d={blade.d}
              stroke={blade.color}
              strokeWidth={blade.w}
              style={{
                ['--dur' as string]: `${blade.dur}s`,
                ['--delay' as string]: `${blade.delay}s`,
                ['--from' as string]: `${blade.from}deg`,
                ['--to' as string]: `${blade.to}deg`,
              }}
            />
          ))}

          <Shrub x={560} y={groundY(560) - 2} s={1} />
          <Shrub x={690} y={groundY(690) - 4} s={0.8} />
          <Shrub x={1210} y={groundY(1210) - 2} s={1.05} />

          {FLOWERS.map((flower) => (
            <Flower key={flower.x} x={flower.x} y={flower.y} s={flower.s} delay={flower.delay} />
          ))}

          <g transform={`translate(724 ${signY - 54})`}>
            <rect x="8" y="20" width="2.4" height="46" fill="#2a3038" />
            <rect x="42" y="20" width="2.4" height="46" fill="#2a3038" />
            <rect x="0" y="0" width="52" height="24" rx="1.2" fill="#1c2430" />
            <rect x="2" y="2" width="48" height="9" fill="#52617A" opacity="0.25" />
            <path d="M0 0 L52 0 L50 3 L2 3 Z" fill="#D8AC72" opacity="0.35" />
            <text x="26" y="10" textAnchor="middle" className="sign-kicker">
              NORTH CLIFF
            </text>
            <text x="26" y="19" textAnchor="middle" className="sign-year">
              1894
            </text>
          </g>
        </svg>
      </div>
    </Layer>
  );
}
