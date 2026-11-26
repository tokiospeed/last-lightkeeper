import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * Scales one 1600×900 artboard over the viewport.
 * Portrait phones crop toward the lighthouse instead of shrinking the whole coast.
 */
export function Frame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const apply = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const portrait = vh > vw * 1.05 && vw < 900;
      let viewX = 0;
      let viewW = 1600;
      let viewY = 0;
      let viewH = 900;
      if (portrait) {
        viewW = 780;
        viewX = 1000 - viewW / 2;
      } else if (vw < 1100) {
        viewW = 1240;
        viewX = 1000 - viewW / 2;
      }
      const scale = Math.max(vw / viewW, vh / viewH);
      const ox = -((viewW * scale - vw) / 2) - viewX * scale;
      const oy = -((viewH * scale - vh) / 2) - viewY * scale;
      el.style.width = `${1600 * scale}px`;
      el.style.height = `${900 * scale}px`;
      el.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
    };

    apply();
    window.addEventListener('resize', apply);
    return () => window.removeEventListener('resize', apply);
  }, []);

  return (
    <div className="stage" ref={ref}>
      <div className="focus">{children}</div>
    </div>
  );
}
