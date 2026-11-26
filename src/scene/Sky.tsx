import { Layer } from './Layer';

export function Sky() {
  return (
    <Layer depth={0.04}>
      <div className="reveal reveal-sky">
        <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#10182D" />
              <stop offset="0.46" stopColor="#15263c" />
              <stop offset="0.74" stopColor="#1b334a" />
              <stop offset="1" stopColor="#24384f" />
            </linearGradient>
            <radialGradient id="horizonWash" cx="1136" cy="430" r="420" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#D5D7E4" stopOpacity="0.16" />
              <stop offset="1" stopColor="#D5D7E4" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#skyGrad)" />
          <path
            d="M0 210 C280 160 420 250 760 200 C1080 156 1240 230 1600 188 L1600 280 C1200 320 860 250 420 300 C220 322 80 280 0 268 Z"
            fill="#8A9EB2"
            opacity="0.045"
          />
          <ellipse cx="1136" cy="430" rx="460" ry="150" fill="url(#horizonWash)" />
        </svg>
      </div>
    </Layer>
  );
}
