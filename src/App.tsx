import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { setSound } from './systems/audio';
import {
  SKIP_INTRO,
  live,
  onFrame,
  setLook,
  setWater,
  skipIntro,
  startClock,
  watchIntro,
} from './systems/clock';
import { stepScene, triggerSweep } from './systems/motion';
import { CloudLayer } from './scene/Clouds';
import { Fireflies } from './scene/Fireflies';
import { Foreground } from './scene/Foreground';
import { Frame } from './scene/Frame';
import { Boats, Land } from './scene/Horizon';
import { Beam, Tower } from './scene/Lighthouse';
import { Moon } from './scene/Moon';
import { Ocean } from './scene/Ocean';
import { Sky } from './scene/Sky';
import { StarField } from './scene/StarField';
import { Chrome, Grain } from './ui/Chrome';

const FOCI = [
  { id: 'coast', name: 'The whole coast', ox: '62.5%', oy: '62%', s: 1 },
  { id: 'lantern', name: 'Lantern room', ox: '62.5%', oy: '36%', s: 1.22 },
  { id: 'observatory', name: 'Observatory', ox: '54%', oy: '66%', s: 1.28 },
  { id: 'moon', name: 'The moon', ox: '71%', oy: '18%', s: 1.16 },
  { id: 'water', name: 'Open water', ox: '36%', oy: '58%', s: 1.12 },
] as const;

const FOCI_NARROW = [
  { id: 'coast', name: 'The whole coast', ox: '62.5%', oy: '64%', s: 1 },
  { id: 'lantern', name: 'Lantern room', ox: '62.5%', oy: '42%', s: 1.12 },
  { id: 'observatory', name: 'Observatory', ox: '58%', oy: '68%', s: 1.12 },
  { id: 'moon', name: 'The moon', ox: '68%', oy: '22%', s: 1.08 },
  { id: 'water', name: 'Open water', ox: '52%', oy: '72%', s: 1.08 },
] as const;

export function App() {
  const [intro, setIntro] = useState<'play' | 'skip' | 'done'>(SKIP_INTRO ? 'skip' : 'play');
  const [paused, setPaused] = useState(false);
  const [sound, setSoundOn] = useState(false);
  const [focus, setFocus] = useState(0);
  const [narrow, setNarrow] = useState(() => window.innerWidth < 760);
  const [moonOpen, setMoonOpen] = useState(false);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [objectIndex, setObjectIndex] = useState(0);
  const [constellation, setConstellation] = useState<string | null>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const [captionKey, setCaptionKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const foci = narrow ? FOCI_NARROW : FOCI;

  useEffect(() => {
    live.reduced = document.documentElement.dataset.reduce === '1';
    if (SKIP_INTRO) {
      live.reflection = true;
      live.reflect = 1;
    }
    startClock();
    const stopScene = onFrame(stepScene);
    const stopIntro = SKIP_INTRO
      ? () => undefined
      : watchIntro(live.reduced ? 1800 : 16800, () => {
          document.documentElement.dataset.intro = 'done';
          setIntro('done');
        });
    const onVis = () => {
      document.documentElement.dataset.hidden = document.hidden ? '1' : '0';
    };
    const onResize = () => setNarrow(window.innerWidth < 760);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMoonOpen(false);
      setScopeOpen(false);
      setConstellation(null);
      setFocus(0);
      setCaption(null);
    };
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      stopScene();
      stopIntro();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, []);

  useEffect(() => {
    const point = foci[focus] ?? foci[0];
    const root = document.documentElement;
    root.style.setProperty('--ox', point.ox);
    root.style.setProperty('--oy', point.oy);
    root.style.setProperty('--fs', String(point.s));
  }, [focus, foci]);

  function settle() {
    if (document.documentElement.dataset.intro !== 'play') return;
    skipIntro();
    document.documentElement.dataset.intro = 'skip';
    setIntro('skip');
  }

  function showCaption(name: string) {
    setCaption(name);
    setCaptionKey((key) => key + 1);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (document.documentElement.dataset.reduce !== '1') {
      setLook(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    }
    const ocean = document.querySelector('canvas.ocean');
    if (!ocean) return;
    const rect = ocean.getBoundingClientRect();
    if (rect.width < 1) return;
    setWater(
      ((event.clientX - rect.left) / rect.width) * 1600,
      ((event.clientY - rect.top) / rect.height) * 900,
    );
  }

  return (
    <main className="viewport" onPointerMove={onPointerMove} onPointerLeave={() => setLook(0, 0)}>
      <Frame>
        <Sky />
        <StarField
          active={constellation}
          onPick={(id) => setConstellation((current) => (current === id ? null : id))}
        />
        <CloudLayer variant="back" depth={0.16} duration="188s" />
        <Moon
          open={moonOpen}
          onToggle={() => {
            settle();
            setMoonOpen((open) => !open);
            setScopeOpen(false);
          }}
        />
        <CloudLayer variant="mid" depth={0.26} duration="126s" />
        <Land />
        <Beam />
        <Ocean />
        <Boats />
        <Tower
          onLantern={() => {
            settle();
            triggerSweep();
          }}
          onScope={() => {
            if (scopeOpen) {
              setScopeOpen(false);
              return;
            }
            settle();
            setObjectIndex(Math.floor(live.time / 24) % 3);
            setMoonOpen(false);
            setScopeOpen(true);
            const index = foci.findIndex((item) => item.id === 'observatory');
            setFocus(index < 0 ? 0 : index);
            showCaption('Observatory');
          }}
        />
        <Foreground />
        <Fireflies />
      </Frame>
      <div className="vignette" aria-hidden="true" />
      <Grain />
      <Chrome
        intro={intro}
        paused={paused}
        sound={sound}
        moonOpen={moonOpen}
        scopeOpen={scopeOpen}
        objectIndex={objectIndex}
        caption={caption}
        captionKey={captionKey}
        fullscreen={fullscreen}
        onSkip={() => {
          skipIntro();
          document.documentElement.dataset.intro = 'skip';
          setIntro('skip');
        }}
        onSound={() => {
          const next = !sound;
          try {
            setSound(next);
            setSoundOn(next);
          } catch (error) {
            live.audio = false;
            live.audioError = error instanceof Error ? error.message : 'audio failed';
          }
        }}
        onPause={() => {
          setPaused((value) => {
            const next = !value;
            live.paused = next;
            document.documentElement.dataset.paused = next ? '1' : '0';
            return next;
          });
        }}
        onExplore={() => {
          settle();
          const next = (focus + 1) % foci.length;
          setFocus(next);
          showCaption(foci[next]?.name ?? 'The whole coast');
        }}
        onFullscreen={() => {
          const run = async () => {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
          };
          void run().catch(() => undefined);
        }}
        onCloseMoon={() => setMoonOpen(false)}
        onCloseScope={() => setScopeOpen(false)}
      />
    </main>
  );
}
