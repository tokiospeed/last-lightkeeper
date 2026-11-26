import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/300.css';
import '@fontsource/ibm-plex-mono/400.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { SKIP_INTRO, live } from './systems/clock';
import './styles.css';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.dataset.reduce = reduce ? '1' : '0';
document.documentElement.dataset.intro = SKIP_INTRO ? 'skip' : 'play';
document.documentElement.dataset.paused = '0';
document.documentElement.dataset.hidden = document.hidden ? '1' : '0';
live.reduced = reduce;

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
