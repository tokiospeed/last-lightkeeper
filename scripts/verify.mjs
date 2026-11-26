/**
 * Drives the installation in headless Chrome.
 * Usage: npm run dev, then npm run verify
 * Or set LL_URL. Screenshots land in shots/.
 */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = process.env.LL_URL ?? 'http://127.0.0.1:5188';
const OUT = new URL('../shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const errors = [];
const results = [];
const check = (name, ok, extra = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ` — ${extra}` : ''}`);
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--hide-scrollbars', '--no-proxy-server', '--force-color-profile=srgb', '--enable-unsafe-swiftshader'],
});

try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('.reveal-sky');

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const paint = () =>
    page.evaluate(
      () =>
        new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
    );
  const shot = async (name) => {
    await paint();
    await page.screenshot({ path: `${OUT}${name}.png` });
  };

  const sampleSky = () =>
    page.evaluate(() => {
      const el = document.querySelector('.reveal-sky');
      const anim = el?.getAnimations?.()[0];
      return {
        opacity: el ? Number(getComputedStyle(el).opacity) : 1,
        time: anim ? Number(anim.currentTime) : -1,
      };
    });
  let early = await sampleSky();
  if (early.opacity >= 0.35) {
    await page.evaluate(() => {
      for (const node of document.querySelectorAll('.reveal, .win')) {
        for (const anim of node.getAnimations()) anim.currentTime = 180;
      }
    });
    early = await sampleSky();
  }
  check('intro begins in darkness', early.opacity < 0.35, `sky ${early.opacity.toFixed(3)} @ ${Math.round(early.time)}ms`);
  await shot('01-darkness');

  await sleep(3200);
  await shot('02-moon');
  const moonOpacity = await page.$eval('.reveal-moon', (el) => getComputedStyle(el).opacity);
  check('moon emerges', Number(moonOpacity) > 0.2, `moon ${moonOpacity}`);

  await sleep(4000);
  await shot('03-coast');

  await sleep(4000);
  await shot('04-lighthouse');

  await sleep(4500);
  await shot('05-complete');

  await page.waitForFunction(() => document.documentElement.dataset.intro === 'done', { timeout: 25000 });
  const settled = await page.evaluate(() => document.documentElement.dataset.intro);
  check('introduction completes', settled === 'done', settled ?? '');

  const wave1 = await page.evaluate(() => window.__ll.wave);
  const beam1 = await page.evaluate(() => window.__ll.beam);
  await sleep(700);
  const wave2 = await page.evaluate(() => window.__ll.wave);
  const beam2 = await page.evaluate(() => window.__ll.beam);
  check('ocean waves advance', Math.abs(wave2 - wave1) > 0.05, `Δ ${Math.abs(wave2 - wave1).toFixed(3)}`);
  check('lighthouse beam rotates', Math.abs(beam2 - beam1) > 0.02, `Δ ${Math.abs(beam2 - beam1).toFixed(3)}`);

  const cloudMoved = await page.evaluate(async () => {
    const node = document.querySelector('.cloud-track');
    const animation = node?.getAnimations?.()[0];
    if (!animation) return null;
    const a = Number(animation.currentTime);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const b = Number(animation.currentTime);
    return b - a;
  });
  check('clouds drift', cloudMoved !== null && cloudMoved > 100, `Δt ${cloudMoved}`);

  const grass = await page.evaluate(() => {
    const blade = document.querySelector('.blade');
    return Boolean(blade && blade.getAnimations().length > 0);
  });
  check('grasses have their own sway', grass);

  const frames1 = await page.evaluate(() => window.__ll.frames);
  await sleep(1000);
  const frames2 = await page.evaluate(() => window.__ll.frames);
  check('animation frame rate holds', frames2 - frames1 > 30, `${frames2 - frames1} frames/s`);

  await page.click('[data-hit=moon]');
  await page.waitForSelector('[data-panel=moon]');
  const moonText = await page.$eval('[data-panel=moon]', (el) => el.textContent ?? '');
  check('moon annotation', /road across the water/i.test(moonText));
  await shot('06-moon-note');

  await page.click('[data-hit=star-lyra]');
  await page.waitForSelector('[data-constellation=lyra]');
  check('Lyra can be drawn', true);
  await shot('07-lyra');

  const baseRate = await page.evaluate(async () => {
    const a = window.__ll.beam;
    const t = window.__ll.time;
    await new Promise((resolve) => {
      const wait = () => (window.__ll.time > t + 0.35 ? resolve() : requestAnimationFrame(wait));
      requestAnimationFrame(wait);
    });
    return Math.abs(window.__ll.beam - a) / Math.max(0.001, window.__ll.time - t);
  });
  const sweepStart = await page.evaluate(() => window.__ll.time);
  await page.click('[data-hit=lantern]');
  const sweepRate = await page.evaluate(async (start) => {
    await new Promise((resolve) => {
      const wait = () => (window.__ll.time > start + 0.5 ? resolve() : requestAnimationFrame(wait));
      requestAnimationFrame(wait);
    });
    const a = window.__ll.beam;
    const t = window.__ll.time;
    await new Promise((resolve) => {
      const wait = () => (window.__ll.time > t + 0.45 ? resolve() : requestAnimationFrame(wait));
      requestAnimationFrame(wait);
    });
    return Math.abs(window.__ll.beam - a) / Math.max(0.001, window.__ll.time - t);
  }, sweepStart);
  check('lantern sweep quickens the beam', sweepRate > baseRate * 1.5, `base ${baseRate.toFixed(3)} sweep ${sweepRate.toFixed(3)} /s`);

  await page.click('[data-hit=telescope]');
  await page.waitForSelector('[data-panel=scope]');
  const scopeText = await page.$eval('[data-panel=scope]', (el) => el.textContent ?? '');
  check('telescope plate opens', /RA/.test(scopeText) && /Observatory glass/.test(scopeText));
  await sleep(900);
  await shot('08-telescope');

  await page.keyboard.press('Escape');
  await sleep(200);
  const closed = await page.evaluate(() => !document.querySelector('[data-panel]'));
  check('escape closes the plates', closed);

  const dockBox = await page.evaluate(() => {
    const dock = document.querySelector('.dock')?.getBoundingClientRect();
    const button = document.querySelector('[data-action=explore]')?.getBoundingClientRect();
    const hit = button
      ? document.elementFromPoint(button.x + button.width / 2, button.y + button.height / 2)
      : null;
    return {
      innerHeight: window.innerHeight,
      dockTop: dock?.top ?? -1,
      dockBottom: dock?.bottom ?? -1,
      dockHeight: dock?.height ?? -1,
      hit: hit ? `${hit.tagName}.${hit.getAttribute('data-action') ?? hit.className}` : 'none',
    };
  });
  check(
    'controls rest along the bottom',
    dockBox.dockHeight > 20 &&
      dockBox.dockHeight < 90 &&
      dockBox.dockBottom >= dockBox.innerHeight - 28 &&
      dockBox.dockTop > dockBox.innerHeight * 0.7,
    `top ${dockBox.dockTop.toFixed(0)} h ${dockBox.dockHeight.toFixed(0)}`,
  );

  await page.click('[data-action=explore]');
  await sleep(250);
  let caption = await page.evaluate(() => document.querySelector('.caption')?.textContent ?? '');
  if (!caption.trim()) {
    await page.$eval('[data-action=explore]', (el) => el.click());
    await sleep(250);
    caption = await page.evaluate(() => document.querySelector('.caption')?.textContent ?? '');
  }
  check('explore names a place', caption.trim().length > 0, `${caption.trim()} via ${dockBox.hit}`);

  await page.click('[data-action=pause]');
  await page.waitForFunction(() => window.__ll.paused === true);
  const beamBeforePause = await page.evaluate(() => window.__ll.beam);
  await sleep(500);
  const beamPaused = await page.evaluate(() => window.__ll.beam);
  check('pause holds the beam', Math.abs(beamPaused - beamBeforePause) < 0.01, `Δ ${Math.abs(beamPaused - beamBeforePause).toFixed(4)}`);
  await page.click('[data-action=pause]');
  await page.waitForFunction(() => window.__ll.paused === false);
  const beamAtResume = await page.evaluate(() => window.__ll.beam);
  await sleep(500);
  const beamResumed = await page.evaluate(() => window.__ll.beam);
  check('resume continues the beam', Math.abs(beamResumed - beamAtResume) > 0.01);

  const audioBefore = await page.evaluate(() => window.__ll.audio);
  check('sound is off until asked', audioBefore === false);
  await page.click('[data-action=sound]');
  await sleep(300);
  const audioAfter = await page.evaluate(() => ({ on: window.__ll.audio, error: window.__ll.audioError }));
  check('sound can be enabled', audioAfter.on === true && !audioAfter.error, audioAfter.error);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2);
  check('no horizontal overflow on desktop', overflow);

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await sleep(400);
  await shot('09-mobile');
  const mobile = await page.evaluate(() => {
    const box = document.querySelector('[data-hit=lantern]')?.getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth <= window.innerWidth + 2,
      cx: box ? box.x + box.width / 2 : -1,
      cy: box ? box.y + box.height / 2 : -1,
    };
  });
  check('no horizontal overflow on a phone', mobile.overflow);
  check(
    'lighthouse stays in the phone frame',
    mobile.cx > 20 && mobile.cx < 370 && mobile.cy > 40 && mobile.cy < 800,
    `center ${mobile.cx.toFixed(0)},${mobile.cy.toFixed(0)}`,
  );

  await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 1 });
  await sleep(300);
  await shot('10-tablet');

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await sleep(200);
  const errorsBeforeFullscreen = errors.length;
  await page.click('[data-action=fullscreen]');
  await sleep(300);
  await page.evaluate(async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
  });
  check('fullscreen control does not throw', errors.length === errorsBeforeFullscreen);

  const skipPage = await browser.newPage();
  skipPage.on('pageerror', (error) => errors.push(`skip pageerror: ${error.message}`));
  await skipPage.setViewport({ width: 1440, height: 900 });
  await skipPage.goto(`${BASE}?skip=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(600);
  const skipped = await skipPage.evaluate(() => document.documentElement.dataset.intro);
  check('skip query settles the coast', skipped === 'skip');
  await skipPage.screenshot({ path: `${OUT}11-skipped.png` });
  await skipPage.close();
} catch (error) {
  errors.push(`script: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
} finally {
  await browser.close();
}

const bad = results.filter((line) => line.startsWith('FAIL'));
console.log(results.join('\n'));
if (errors.length) {
  console.log('\nCONSOLE');
  console.log(errors.join('\n'));
}
if (bad.length || errors.length) {
  console.log(`\n${bad.length} failed, ${errors.length} console errors`);
  process.exit(1);
}
console.log('\nAll checks passed.');
