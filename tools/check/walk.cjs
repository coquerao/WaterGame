// Plays the real game in a real browser, from the first tap to the last star: NODE_PATH=$(npm root -g) node tools/check/walk.cjs [folder for pictures]
// Needs Playwright (Chromium) and `npm start` running in another window.
const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const OUT = process.argv[2];
const HOME = `http://localhost:${process.env.PORT ?? 8140}/`;
const SMALL = { width: 220, height: 430 }; // few pixels, so computers without a graphics card can follow
const PATIENCE = 900000;  // milliseconds: slow computers play in slow motion

const errors = [];

async function visit(browser, { path = '', save = null, viewport = SMALL } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(PATIENCE);
  page.on('pageerror', (error) => errors.push(`${path}: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${path}: ${message.text()}`); });
  page.on('requestfailed', (request) => errors.push(`${path}: ${request.url()} did not load`));
  if (save) await context.addInitScript((text) => { if (!localStorage.getItem('ringtide')) localStorage.setItem('ringtide', text); }, JSON.stringify(save));
  await page.goto(HOME + path);
  await page.waitForSelector('body.is-ready');
  return page;
}

const tap = (page, name) => page.getByRole('button', { name }).first().click();
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('ringtide') ?? '{}'));
const picture = async (page, name) => { if (OUT) await page.screenshot({ path: join(OUT, `${name}.png`) }); };
const wonUpTo = (count, ids) => ({ results: Object.fromEntries(ids.slice(0, count).map((id) => [id, { stars: { won: true, combo: true, quick: false }, points: 1000 }])), coached: ['pump', 'power'] });

const STEPS = {
  async 'a new player is taught, can pause, change settings and leave'(browser) {
    const page = await visit(browser);
    await page.getByRole('heading', { name: 'Ringtide' }).waitFor();
    await tap(page, 'Play');
    await page.getByText('Tap a rubber button').waitFor();
    await picture(page, '01-coach');
    const box = SMALL;
    await page.touchscreen.tap(box.width * 0.2, box.height * 0.88);
    await page.getByText('Now the other one').waitFor();
    await page.touchscreen.tap(box.width * 0.8, box.height * 0.88);
    await page.getByText('land a ring').waitFor();
    await tap(page, 'Pause');
    await page.getByRole('heading', { name: 'Paused' }).waitFor();
    const before = await page.locator('.time').textContent();
    await page.getByLabel('Music').fill('0.3');
    await page.getByText('Calm picture').click();
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('.time').textContent(), before, 'time stands still in a pause');
    const { settings } = await saved(page);
    assert.deepEqual([settings.music, settings.calm], [0.3, true]);
    await tap(page, 'Keep going');
    await page.getByRole('heading', { name: 'Paused' }).waitFor({ state: 'detached' });
    await page.keyboard.press('p');
    await tap(page, 'Leave');
    await page.getByRole('heading', { name: 'Bathtub Bay' }).waitFor();
    await page.context().close();
  },

  async 'winning gives stars, opens the next tank and survives a reload'(browser) {
    const page = await visit(browser, { path: '?stage=bathtub-1&watch&seed=3' });
    await page.getByRole('heading', { name: 'Tank clear!' }).waitFor();
    await page.waitForTimeout(2500);
    await picture(page, '02-won');
    const { results } = await saved(page);
    assert.equal(results['bathtub-1'].stars.won, true);
    assert.ok(results['bathtub-1'].points > 1000);
    await page.goto(HOME);
    await page.waitForSelector('body.is-ready');
    await tap(page, 'Continue');
    await page.getByRole('button', { name: 'Double Trouble' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Double Trouble' }).isEnabled(), true);
    assert.equal(await page.getByRole('button', { name: 'Soap Opera' }).isEnabled(), false);
    await page.context().close();
  },

  async 'losing is friendly, and one more try works'(browser) {
    const page = await visit(browser, { path: '?stage=deep-3' });
    await page.getByRole('heading', { name: 'So close!' }).waitFor();
    await picture(page, '03-lost');
    await tap(page, 'One more try');
    await page.locator('.lid').waitFor();
    await page.context().close();
  },

  async 'toys can be tried on, taken, and stay'(browser) {
    const ids = ['bathtub-1', 'bathtub-2', 'bathtub-3', 'bathtub-boss', 'disco-1'];
    const page = await visit(browser, { save: wonUpTo(5, ids) });
    await tap(page, 'Cabinets');
    await tap(page, 'Next cabinet');
    await page.getByText('Dragon Fury').waitFor();
    await tap(page, 'Take it');
    await page.getByRole('heading', { name: 'Ringtide' }).waitFor();
    assert.equal((await saved(page)).toy, 'dragon');
    await tap(page, 'Cabinets');
    for (let i = 0; i < 7; i++) { await tap(page, 'Next cabinet'); await page.waitForTimeout(400); }
    await tap(page, 'Locked');
    assert.equal((await saved(page)).toy, 'dragon', 'a locked toy stays on the shelf');
    await page.context().close();
  },

  async 'the rubber buttons turn the pages of the map, and the keyboard works too'(browser) {
    const page = await visit(browser, { save: wonUpTo(1, ['bathtub-1']) });
    await tap(page, 'Continue');
    await page.getByRole('heading', { name: 'Bathtub Bay' }).waitFor();
    await page.waitForTimeout(600);
    await page.keyboard.press('ArrowRight');
    await page.getByRole('heading', { name: 'Disco Reef' }).waitFor();
    await page.getByText('Beat the last boss').waitFor();
    await page.context().close();
  },

  async 'the old toy has no clock'(browser) {
    const page = await visit(browser, { path: '?stage=classic&watch&seed=4' });
    await page.getByRole('heading', { name: 'All ten!' }).waitFor();
    await picture(page, '04-classic');
    await page.context().close();
  },

  async 'an arcade run ends with a record'(browser) {
    const page = await visit(browser, { save: wonUpTo(1, ['bathtub-1']) });
    await tap(page, 'Arcade run');
    await page.locator('.lid').waitFor();
    await page.getByRole('heading', { name: 'Out of time!' }).waitFor();
    await page.context().close();
  },

  async 'every boss can be watched to the end'(browser) {
    for (const id of ['bathtub-boss', 'disco-boss', 'arcade-boss', 'drain-boss', 'deep-boss']) {
      const page = await visit(browser, { path: `?stage=${id}&watch&seed=2` });
      await page.waitForTimeout(9000);
      await picture(page, `boss-${id}`);
      await page.getByRole('heading', { name: /Boss beaten!|So close!/ }).waitFor();
      await page.context().close();
    }
  },
};

(async () => {
  if (OUT) mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const only = process.env.ONLY;
  for (const [name, step] of Object.entries(STEPS)) {
    if (only && !name.includes(only)) continue;
    const start = Date.now();
    await step(browser);
    assert.deepEqual(errors, [], name);
    console.log(`ok  ${name} (${Math.round((Date.now() - start) / 1000)} s)`);
  }
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
