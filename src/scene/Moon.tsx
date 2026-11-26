import { MOON } from '../systems/landscape';
import { nodes } from '../systems/motion';
import { Hit } from './Hit';
import { Layer } from './Layer';

export function Moon({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { x, y, r } = MOON;
  return (
    <Layer depth={0.12}>
      <div className="reveal reveal-moon">
        <svg className="art" viewBox="0 0 1600 900">
          <defs>
            <radialGradient id="moonHalo" cx={x} cy={y} r={r * 3.3} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#D5D7E4" stopOpacity="0.38" />
              <stop offset="0.45" stopColor="#D5D7E4" stopOpacity="0.08" />
              <stop offset="1" stopColor="#D5D7E4" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="moonFace" cx="42%" cy="40%" r="62%">
              <stop offset="0" stopColor="#F3F1EA" />
              <stop offset="0.55" stopColor="#D5D7E4" />
              <stop offset="1" stopColor="#B7BCCC" />
            </radialGradient>
            <clipPath id="moonClip">
              <circle cx={x} cy={y} r={r} />
            </clipPath>
          </defs>
          <g
            ref={(el) => {
              nodes.moon = el;
            }}
          >
            <circle className="moon-halo anim" cx={x} cy={y} r={r * 3.2} fill="url(#moonHalo)" />
            <circle cx={x} cy={y} r={r} fill="url(#moonFace)" />
            <g clipPath="url(#moonClip)">
              <circle cx={x - 16} cy={y - 8} r="11" fill="#8A9EB2" opacity="0.28" />
              <circle cx={x + 14} cy={y + 10} r="7" fill="#8A9EB2" opacity="0.22" />
              <circle cx={x - 4} cy={y + 16} r="4.5" fill="#52617A" opacity="0.25" />
              <circle cx={x + 18} cy={y - 14} r="3" fill="#9AA6B4" opacity="0.3" />
              <ellipse cx={x - 22} cy={y + 2} rx={r * 0.72} ry={r} fill="#1a2740" opacity="0.18" />
            </g>
            <circle cx={x} cy={y} r={r - 0.4} fill="none" stroke="#E7E9F1" strokeWidth="0.8" opacity="0.45" />
            {open && (
              <circle
                cx={x}
                cy={y}
                r={r + 8}
                fill="none"
                stroke="#D8AC72"
                strokeWidth="0.7"
                opacity="0.75"
              />
            )}
            <Hit id="moon" label="The moon" pressed={open} onClick={onToggle}>
              <circle cx={x} cy={y} r={r + 14} fill="transparent" />
            </Hit>
          </g>
        </svg>
      </div>
    </Layer>
  );
}
