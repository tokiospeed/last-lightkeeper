import { DOME, LX, LY } from '../systems/landscape';
import { nodes } from '../systems/motion';
import { Hit } from './Hit';
import { Layer } from './Layer';

export function Beam() {
  return (
    <Layer depth={0.48}>
      <div className="reveal reveal-beam">
        <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
          <defs>
            <linearGradient id="beamGrad" gradientUnits="userSpaceOnUse" x1={LX} y1={LY} x2={LX - 1040} y2={LY}>
              <stop offset="0" stopColor="#F4D9A0" stopOpacity="0.5" />
              <stop offset="0.14" stopColor="#F1C98B" stopOpacity="0.14" />
              <stop offset="0.48" stopColor="#F4D9A0" stopOpacity="0.045" />
              <stop offset="1" stopColor="#F4D9A0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="beamSoft" gradientUnits="userSpaceOnUse" x1={LX} y1={LY} x2={LX - 1040} y2={LY}>
              <stop offset="0" stopColor="#F4D9A0" stopOpacity="0.18" />
              <stop offset="0.4" stopColor="#D8AC72" stopOpacity="0.04" />
              <stop offset="1" stopColor="#F4D9A0" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="lanternHalo" gradientUnits="userSpaceOnUse" cx={LX} cy={LY} r="92">
              <stop offset="0" stopColor="#F4D9A0" stopOpacity="0.42" />
              <stop offset="0.42" stopColor="#D8AC72" stopOpacity="0.1" />
              <stop offset="1" stopColor="#F4D9A0" stopOpacity="0" />
            </radialGradient>
            <filter id="beamHaze" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <filter id="beamCore" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
          </defs>
          <circle cx={LX} cy={LY} r="88" fill="url(#lanternHalo)" />
          <g
            ref={(el) => {
              nodes.beam = el;
            }}
          >
            <polygon points={`${LX},${LY} 80,40 -20,${LY} 80,610`} fill="url(#beamSoft)" filter="url(#beamHaze)" />
            <polygon points={`${LX},${LY} 280,230 90,${LY} 280,420`} fill="url(#beamGrad)" filter="url(#beamCore)" />
          </g>
        </svg>
      </div>
    </Layer>
  );
}

function Courses() {
  const lines = [];
  for (let y = 406; y <= 636; y += 16) {
    const t = (y - 390) / (648 - 390);
    const half = 40 + t * 16;
    lines.push(
      <line
        key={y}
        x1={LX - half}
        x2={LX + half}
        y1={y}
        y2={y}
        stroke="#8A9EB2"
        strokeWidth={y % 42 === 0 ? 1.15 : 0.7}
        opacity={0.2 + (y % 3) * 0.05}
      />,
    );
  }
  return (
    <g>
      {lines}
      <path d="M978 424 C980 470 974 520 980 600" fill="none" stroke="#101820" strokeWidth="1.15" opacity="0.4" />
      <path d="M1020 448 C1016 500 1022 560 1016 620" fill="none" stroke="#D5D7E4" strokeWidth="0.55" opacity="0.22" />
    </g>
  );
}

export function Tower({ onLantern, onScope }: { onLantern: () => void; onScope: () => void }) {
  const dx = DOME.x;
  const dy = DOME.y;
  return (
    <Layer depth={0.48}>
      <div className="reveal reveal-arch">
        <svg className="art" viewBox="0 0 1600 900">
          <defs>
            <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F1C98B" />
              <stop offset="0.45" stopColor="#D8AC72" />
              <stop offset="1" stopColor="#8A6840" />
            </linearGradient>
            <linearGradient id="domeMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C5D0DA" />
              <stop offset="0.28" stopColor="#7E92A6" />
              <stop offset="0.7" stopColor="#3C4E62" />
              <stop offset="1" stopColor="#1A2836" />
            </linearGradient>
            <radialGradient id="winGlow" cx="50%" cy="40%" r="70%">
              <stop offset="0" stopColor="#F8E7C4" />
              <stop offset="0.55" stopColor="#F1C98B" />
              <stop offset="1" stopColor="#C48A48" />
            </radialGradient>
            <clipPath id="domeClip">
              <path d={`M${dx - DOME.rx} ${dy} A ${DOME.rx} ${DOME.ry} 0 0 1 ${dx + DOME.rx} ${dy} Z`} />
            </clipPath>
            <clipPath id="shaftClip">
              <path d={`M944 648 L960 390 L1040 390 L1056 648 Z`} />
            </clipPath>
          </defs>

          <path d="M802 770 L802 662 L824 662 L824 640 L912 640 L912 662 L948 662 L948 770 Z" fill="#1a2636" />
          <path d="M802 662 L826 662 L826 770 L802 770 Z" fill="#243246" opacity="0.7" />
          <path d="M796 664 L956 660 L952 650 L800 654 Z" fill="#2a3c50" />
          {[688, 714, 740, 762].map((y) => (
            <line key={y} x1="814" x2="934" y1={y} y2={y + 0.4} stroke="#8A9EB2" strokeWidth="0.65" opacity="0.24" />
          ))}
          <path d="M828 662 L828 632 L908 632 L908 662 Z" fill="#1c2a3a" />
          <path d="M822 634 L914 630 L910 622 L826 626 Z" fill="#314456" />
          <path
            d={`M${dx - DOME.rx} ${dy} A ${DOME.rx} ${DOME.ry} 0 0 1 ${dx + DOME.rx} ${dy} Z`}
            fill="url(#domeMetal)"
          />
          <path
            d={`M${dx - 24} ${dy - 8} A 28 20 0 0 1 ${dx + 16} ${dy - 22}`}
            fill="none"
            stroke="#E4E8EE"
            strokeWidth="1.15"
            opacity="0.4"
          />
          <g clipPath="url(#domeClip)">
            <g
              ref={(el) => {
                nodes.slit = el;
              }}
            >
              <rect x={dx - 6} y={dy - 72} width="12" height="74" fill="#101820" />
              <rect x={dx - 2} y={dy - 58} width="4" height="28" fill="#F4D9A0" opacity="0.72" />
            </g>
          </g>
          <path
            d={`M${dx - 40} ${dy + 1} Q ${dx} ${dy + 9} ${dx + 40} ${dy + 1}`}
            fill="none"
            stroke="#D8AC72"
            strokeWidth="1.15"
            opacity="0.75"
          />

          <g
            ref={(el) => {
              nodes.scope = el;
            }}
          >
            <rect x={dx - 3.2} y={dy - 16} width="6.4" height="16" rx="1" fill="url(#brass)" />
            <polygon
              points={`${dx - 3},${dy - 14} ${dx - 6},${dy - 56} ${dx + 6},${dy - 56} ${dx + 3},${dy - 14}`}
              fill="url(#brass)"
            />
            <circle cx={dx} cy={dy - 56} r="3.6" fill="#141820" stroke="#D8AC72" strokeWidth="1.15" />
            <circle cx={dx} cy={dy - 6} r="2.5" fill="#241c14" stroke="#D8AC72" strokeWidth="0.8" />
          </g>

          <rect className="win" style={{ animationDelay: '10.15s' }} x="828" y="688" width="16" height="20" rx="8" fill="url(#winGlow)" />
          <circle cx="836" cy="698" r="7" fill="none" stroke="#8A9EB2" strokeWidth="1" opacity="0.45" />
          <rect x="878" y="708" width="14" height="26" rx="1.5" fill="#14110e" />

          <path
            d="M930 770 L930 648 L944 648 L960 390 L940 390 L940 356 L1060 356 L1060 390 L1040 390 L1056 648 L1070 648 L1070 770 Z"
            fill="#1c2838"
          />
          <path d="M940 390 L1060 390 L1054 378 L946 378 Z" fill="#243246" />
          <g clipPath="url(#shaftClip)">
            <Courses />
          </g>
          <polyline
            points="1034,292 1034,352 1060,356 1060,390 1040,390 1056,648 1070,648 1070,770"
            fill="none"
            stroke="#C9D0DA"
            strokeWidth="1.15"
            opacity="0.32"
          />

          <path d="M986 766 L986 708 Q1000 690 1014 708 L1014 766 Z" fill="#16120e" />
          <rect className="win" style={{ animationDelay: '11.05s' }} x="997" y="724" width="5" height="14" rx="1" fill="#F1C98B" />
          <circle cx="1008" cy="732" r="1.4" fill="#D8AC72" />
          <rect x="972" y="766" width="56" height="5" fill="#243044" />
          <rect x="962" y="773" width="76" height="5" fill="#1c2838" />
          <rect x="952" y="780" width="96" height="6" fill="#182230" />

          {[
            [988, 418, '9.45s', false],
            [988, 470, '9.95s', true],
            [988, 528, '10.45s', false],
            [988, 586, '10.95s', false],
          ].map(([x, y, delay, person]) => (
            <g key={String(y)}>
              <rect x={Number(x)} y={Number(y)} width="12" height="20" rx="6" fill="#10151f" />
              <rect
                className={person ? 'win win-keeper' : 'win'}
                style={{ animationDelay: String(delay) }}
                x={Number(x) + 1.4}
                y={Number(y) + 1.4}
                width="9.2"
                height="17"
                rx="4.6"
                fill="url(#winGlow)"
              />
              {person && (
                <path
                  d={`M${Number(x) + 3} ${Number(y) + 16} h6 v-4 q-1.2 -5 -3 -5 q-1.8 0 -3 5 z`}
                  fill="#1a140e"
                  opacity="0.62"
                />
              )}
            </g>
          ))}

          {Array.from({ length: 18 }, (_, i) => {
            const x = 946 + i * 6.5;
            return <line key={i} x1={x} y1="354" x2={x} y2="368" stroke="#6A7C90" strokeWidth="1" />;
          })}
          <line x1="944" y1="353" x2="1056" y2="353" stroke="#D8AC72" strokeWidth="1.15" />
          <line x1="946" y1="368" x2="1054" y2="368" stroke="#52617A" strokeWidth="0.8" />

          <path d={`M966 300 L966 352 L1034 352 L1034 300 Q1000 248 966 300 Z`} fill="#241c14" />
          <path
            className="win win-lantern"
            style={{ animationDelay: '11.35s' }}
            d="M972 306 L972 346 L1028 346 L1028 306 Q1000 258 972 306 Z"
            fill="url(#winGlow)"
          />
          <path d="M974 308 Q1000 268 1026 308" fill="none" stroke="#F4D9A0" strokeWidth="0.7" opacity="0.45" />
          <path d="M980 318 Q1000 300 1020 318" fill="none" stroke="#F8E7C4" strokeWidth="0.6" opacity="0.35" />
          {[984, 1000, 1016].map((x) => (
            <line key={x} x1={x} y1="292" x2={x} y2="350" stroke="#3a2c18" strokeWidth="1.15" opacity="0.65" />
          ))}
          <line x1="970" y1="318" x2="1030" y2="318" stroke="#3a2c18" strokeWidth="1" opacity="0.55" />
          <line x1="972" y1="336" x2="1028" y2="336" stroke="#3a2c18" strokeWidth="1" opacity="0.55" />
          <path d="M966 292 Q1000 246 1034 292" fill="none" stroke="url(#brass)" strokeWidth="2.2" />
          <circle cx="1000" cy="248" r="2.2" fill="#D8AC72" />
          <line x1="1000" y1="246" x2="1000" y2="228" stroke="#D8AC72" strokeWidth="1.2" />
          <circle cx="1000" cy="224" r="3.2" fill="#E7C98A" stroke="#8A6840" strokeWidth="0.6" />
          <g
            ref={(el) => {
              nodes.vane = el;
            }}
          >
            <polygon points="1000,226 1022,231 1000,236" fill="#D8AC72" />
            <polygon points="1000,228 990,232 1000,236" fill="#8A9EB2" />
          </g>

          <ellipse cx="934" cy="752" rx="18" ry="7" fill="#304D48" />
          <ellipse cx="948" cy="746" rx="11" ry="5" fill="#788D78" opacity="0.85" />

          <Hit id="lantern" label="Lantern room, sweep the light" onClick={onLantern}>
            <rect x="958" y="246" width="84" height="112" fill="transparent" />
          </Hit>
          <Hit id="telescope" label="Observatory telescope" onClick={onScope}>
            <ellipse cx={dx} cy={dy - 18} rx="52" ry="34" fill="transparent" />
          </Hit>
        </svg>
      </div>
    </Layer>
  );
}
