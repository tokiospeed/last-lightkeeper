import { useEffect, useState } from 'react';
import { CELESTIAL, diagramDots } from '../systems/landscape';

function IconSound({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 6.2h2.2L8 3.4v9.2L4.2 9.8H2z" fill="none" stroke="currentColor" strokeWidth="1.1" />
      {on ? (
        <path d="M10 6.2c.8.6 1.2 1.2 1.2 1.8S10.8 9.2 10 9.8M11.6 4.6c1.3 1 2 2.2 2 3.4s-.7 2.4-2 3.4" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      ) : (
        <path d="M10.2 6.4l3.6 3.6M13.8 6.4l-3.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      )}
    </svg>
  );
}

function IconPause({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      {paused ? (
        <path d="M6 4.2v7.6L12 8z" fill="currentColor" />
      ) : (
        <path d="M5 4h2.1v8H5zM8.9 4H11v8H8.9z" fill="currentColor" />
      )}
    </svg>
  );
}

function IconExplore() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="8" cy="8" r="1" fill="currentColor" />
      <path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function IconFull({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      {on ? (
        <path d="M6 2.8H3.2V5.6M10 2.8h2.8V5.6M6 13.2H3.2V10.4M10 13.2h2.8V10.4" fill="none" stroke="currentColor" strokeWidth="1.1" />
      ) : (
        <path d="M6 6H3.2V3.2M10 6h2.8V3.2M6 10H3.2v2.8M10 10h2.8v2.8" fill="none" stroke="currentColor" strokeWidth="1.1" />
      )}
    </svg>
  );
}

function StarDiagram({ seed }: { seed: number }) {
  const dots = diagramDots(seed);
  return (
    <svg className="diagram" viewBox="0 0 128 128" aria-hidden="true">
      <circle cx="64" cy="64" r="46" fill="none" stroke="#8A9EB2" strokeWidth="0.6" opacity="0.7" />
      <circle cx="64" cy="64" r="8" fill="none" stroke="#D8AC72" strokeWidth="0.6" />
      <path d="M64 18v8M64 102v8M18 64h8M102 64h8" stroke="#52617A" strokeWidth="0.6" />
      {dots.map((dot, index) => (
        <circle
          key={index}
          cx={dot.x}
          cy={dot.y}
          r={dot.r}
          fill={dot.gold ? '#F4D9A0' : '#D5D7E4'}
          opacity={dot.gold ? 1 : 0.8}
        />
      ))}
    </svg>
  );
}

export function Grain() {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 140;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const image = ctx.createImageData(140, 140);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = 210 + Math.random() * 45;
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = Math.random() * 50;
    }
    ctx.putImageData(image, 0, 0);
    setUrl(canvas.toDataURL());
  }, []);
  if (!url) return null;
  return <div className="grain" style={{ backgroundImage: `url(${url})` }} aria-hidden="true" />;
}

export function Chrome({
  intro,
  paused,
  sound,
  moonOpen,
  scopeOpen,
  objectIndex,
  caption,
  captionKey,
  fullscreen,
  onSkip,
  onSound,
  onPause,
  onExplore,
  onFullscreen,
  onCloseMoon,
  onCloseScope,
}: {
  intro: 'play' | 'skip' | 'done';
  paused: boolean;
  sound: boolean;
  moonOpen: boolean;
  scopeOpen: boolean;
  objectIndex: number;
  caption: string | null;
  captionKey: number;
  fullscreen: boolean;
  onSkip: () => void;
  onSound: () => void;
  onPause: () => void;
  onExplore: () => void;
  onFullscreen: () => void;
  onCloseMoon: () => void;
  onCloseScope: () => void;
}) {
  const object = CELESTIAL[objectIndex] ?? CELESTIAL[0];
  return (
    <>
      <p className="sr-only">
        An animated night coast with a lighthouse, an observatory, and a moving sea. Sound stays off until you turn it on.
      </p>
      {intro === 'play' && (
        <button type="button" className="skip" data-action="skip" onClick={onSkip}>
          Skip introduction
        </button>
      )}
      <header className="title reveal reveal-ui">
        <p className="coords">44°12′ N · 07°04′ W</p>
        <h1>
          The Last
          <br />
          Lightkeeper
        </h1>
        <p className="rule" aria-hidden="true" />
        <p className="subtitle">Somewhere between the sea and the stars.</p>
      </header>

      {moonOpen && (
        <aside className="panel moon-note" data-panel="moon">
          <p className="kicker">Luna · waxing gibbous</p>
          <h2>Night 4,217</h2>
          <p>The moon lays a road across the water and does not ask to be followed.</p>
          <p className="coords">Illum. 0.78 · age 11.4d</p>
          <button type="button" className="text-btn" onClick={onCloseMoon}>
            Close
          </button>
        </aside>
      )}

      {scopeOpen && (
        <aside className="panel scope-panel" data-panel="scope">
          <p className="kicker">Observatory glass · {object.code}</p>
          <h2>{object.name}</h2>
          <p className="coords">
            RA {object.ra}
            <span> · </span>
            DEC {object.dec}
          </p>
          <StarDiagram seed={object.seed} />
          <p>{object.text}</p>
          <button type="button" className="text-btn" onClick={onCloseScope}>
            Close
          </button>
        </aside>
      )}

      {caption && (
        <p className="caption" key={captionKey}>
          {caption}
        </p>
      )}

      <nav className="dock reveal reveal-ui" aria-label="Installation controls">
        <button type="button" data-action="sound" aria-pressed={sound} onClick={onSound}>
          <IconSound on={sound} />
          Sound
        </button>
        <button type="button" data-action="pause" aria-pressed={paused} onClick={onPause}>
          <IconPause paused={paused} />
          {paused ? 'Resume' : 'Pause'}
        </button>
        <button type="button" data-action="explore" onClick={onExplore}>
          <IconExplore />
          Explore
        </button>
        <button type="button" data-action="fullscreen" aria-pressed={fullscreen} onClick={onFullscreen}>
          <IconFull on={fullscreen} />
          Fullscreen
        </button>
      </nav>
    </>
  );
}
