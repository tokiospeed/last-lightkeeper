import { drawOcean } from '../systems/ocean';
import { Layer } from './Layer';
import { useWorldCanvas } from './useWorldCanvas';

function StaticSea() {
  return (
    <svg className="art" viewBox="0 0 1600 900" aria-hidden="true">
      <path d="M0 500 C200 490 400 508 600 496 C900 480 1200 506 1600 492 L1600 900 L0 900 Z" fill="#1c3b56" />
      <path d="M0 560 C240 548 520 572 800 556 C1100 540 1360 568 1600 552 L1600 900 L0 900 Z" fill="#163248" />
      <path d="M0 640 C300 628 700 656 1100 634 C1300 624 1460 648 1600 638 L1600 900 L0 900 Z" fill="#12283c" />
    </svg>
  );
}

export function Ocean() {
  const { ref, fallback } = useWorldCanvas(drawOcean);
  return (
    <Layer depth={0.4}>
      <div className="reveal reveal-ocean">
        {fallback ? <StaticSea /> : <canvas ref={ref} className="field ocean" aria-hidden="true" />}
      </div>
    </Layer>
  );
}
