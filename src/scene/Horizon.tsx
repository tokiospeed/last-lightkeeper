import { nodes } from '../systems/motion';
import { Layer } from './Layer';

export function Land() {
  return (
    <Layer depth={0.22}>
      <div className="reveal reveal-land">
        <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
          <path
            fill="#8AA3B8"
            opacity="0.32"
            d="M0 456 C90 438 140 418 210 436 C280 454 330 424 410 440 C490 456 540 428 630 444 C730 462 800 430 900 448 C1000 466 1080 434 1180 450 C1280 466 1360 440 1460 454 C1520 462 1568 450 1600 446 L1600 520 L0 520 Z"
          />
          <path
            fill="#3c5168"
            opacity="0.8"
            d="M0 470 C40 448 90 424 150 446 C190 458 220 474 270 460 C330 442 370 412 440 438 C490 456 530 474 590 462 L590 530 L0 530 Z"
          />
          <path
            fill="#2a3d52"
            d="M40 478 C70 450 120 432 168 454 C196 468 214 486 250 474 C300 456 330 438 380 460 C410 474 430 492 400 500 C300 516 140 510 40 492 Z"
          />
          <path
            fill="#243448"
            d="M980 472 C1040 450 1120 444 1200 462 C1280 478 1360 456 1460 468 C1520 476 1560 470 1600 466 L1600 524 L980 520 Z"
          />
          <g>
            <path
              fill="#1c3044"
              d="M188 492 C214 468 268 462 318 478 C352 490 372 506 348 514 C286 526 220 520 188 504 Z"
            />
            <path fill="#162838" d="M268 478 C258 450 262 428 270 408 C274 428 286 452 276 478 Z" />
            <path fill="#1a3040" d="M252 466 C236 448 244 432 258 424 C252 440 262 454 256 468 Z" />
            <path fill="#142430" d="M274 452 C286 436 292 424 286 412 C294 428 290 446 278 458 Z" />
            <path d="M248 470 C270 466 292 472 300 468" fill="none" stroke="#101820" strokeWidth="1.2" />
            <rect x="292" y="488" width="3.2" height="2.2" fill="#F1C98B" opacity="0.85" />
          </g>
          <g opacity="0.85">
            <path fill="#1a2c40" d="M690 480 C720 462 770 458 812 474 C836 484 820 498 760 502 C720 504 700 494 690 480 Z" />
            <path fill="#152636" d="M748 474 C744 460 750 450 754 444 C758 452 760 464 754 474 Z" />
          </g>
        </svg>
      </div>
    </Layer>
  );
}

function Sail({ x, y, node, scale = 1 }: { x: number; y: number; node: 'boat1' | 'boat2' | 'boat3'; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g
        ref={(el) => {
          nodes[node] = el;
        }}
      >
        <path d="M1 7 L36 7 L30 14 L6 14 Z" fill="#1c2838" />
        <path d="M3 7.4 L33 7.4" stroke="#8A9EB2" strokeWidth="0.7" opacity="0.65" />
        <path d="M14 7 L14 -12" stroke="#314052" strokeWidth="0.8" />
        <path d="M14 -10 L14 5 L25 5 Z" fill="#243246" opacity="0.95" />
        <path d="M14 -7 L14 4 L7 4 Z" fill="#1a2836" opacity="0.8" />
        <circle cx="30" cy="9" r="1.15" fill="#F1C98B" />
      </g>
    </g>
  );
}

export function Boats() {
  return (
    <Layer depth={0.44}>
      <div className="reveal reveal-boats">
        <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
          <Sail x={250} y={478} node="boat3" scale={0.62} />
          <Sail x={430} y={490} node="boat1" scale={0.9} />
          <g transform="translate(610 506)">
            <g
              ref={(el) => {
                nodes.boat2 = el;
              }}
            >
              <path d="M0 4 L22 4 L18 9 L4 9 Z" fill="#1a2434" />
              <circle cx="16" cy="6" r="0.9" fill="#F1C98B" />
            </g>
          </g>
        </svg>
      </div>
    </Layer>
  );
}
