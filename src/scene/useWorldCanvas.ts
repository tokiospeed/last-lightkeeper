import { useEffect, useRef, useState } from 'react';
import { onFrame } from '../systems/clock';

export function useWorldCanvas(
  draw: (ctx: CanvasRenderingContext2D, t: number, dt: number) => void,
) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(1600 * dpr);
      const h = Math.round(900 * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const context = canvas.getContext('2d', { alpha: true });
      context?.setTransform(dpr, 0, 0, dpr, 0, 0);
      return context;
    };

    let ctx = fit();
    if (!ctx) {
      setFallback(true);
      return;
    }

    const unsub = onFrame((t, dt) => {
      if (!ctx) return;
      drawRef.current(ctx, t, dt);
    });
    const onResize = () => {
      ctx = fit();
    };
    window.addEventListener('resize', onResize);
    return () => {
      unsub();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return { ref, fallback };
}
