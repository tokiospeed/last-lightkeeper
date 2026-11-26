import { drawFireflies } from '../systems/particles';
import { Layer } from './Layer';
import { useWorldCanvas } from './useWorldCanvas';

export function Fireflies() {
  const { ref } = useWorldCanvas(drawFireflies);
  return (
    <Layer depth={0.78}>
      <div className="reveal reveal-bugs">
        <canvas ref={ref} className="field" aria-hidden="true" />
      </div>
    </Layer>
  );
}
