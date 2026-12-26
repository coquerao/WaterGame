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

async function visit(browser, { path = '', save = null, viewport = SMALL, isTool = false } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(PATIENCE);
  page.on('pageerror', (error) => errors.push(`${path}: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${path}: ${message.text()}`); });
  page.on('requestfailed', (request) => errors.push(`${path}: ${request.url()} did not load`));
  if (save) await context.addInitScript((text) => { if (!localStorage.getItem('splashcade')) localStorage.setItem('splashcade', text); }, JSON.stringify(save));
  await page.goto(HOME + path);
  if (!isTool) await page.waitForSelector('body.is-ready');
  return page;
}

const tap = (page, name) => page.getByRole('button', { name }).first().click({ force: true }); // some buttons never stand still
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('splashcade') ?? '{}'));
const turnTo = async (page, cabinet) => { for (let i = 0; i < 20 && !(await page.locator('.toy-name').last().innerText()).includes(cabinet); i++) { await tap(page, 'Next cabinet'); await page.waitForTimeout(700); } };
/** Hits it until somebody jumps out. */
const openCapsule = async (page) => {
  await page.waitForTimeout(1200);
  for (let i = 0; i < 9 && await page.getByRole('button', { name: 'Open it!' }).count(); i++) { await tap(page, 'Open it!'); await page.waitForTimeout(350); }
  await page.locator('.prize-words strong').waitFor();
};
const picture = async (page, name) => { if (OUT) await page.screenshot({ path: join(OUT, `${name}.png`) }); };
const wonUpTo = (count, ids) => ({ results: Object.fromEntries(ids.slice(0, count).map((id) => [id, { stars: { won: true, combo: true, quick: false }, points: 1000 }])), coached: ['pump', 'power'] });

const STEPS = {
  async 'a new player gets a lesson, is coached, can pause, change settings and leave'(browser) {
    const page = await visit(browser);
    await page.getByRole('heading', { name: 'Splashcade' }).waitFor();
    await tap(page, 'Play');
    for (const title of ['TAP!', 'DROP!', 'GO!']) {
      await page.locator('.film-card strong', { hasText: title }).waitFor();
      if (title === 'DROP!') await picture(page, '00-lesson');
      await page.keyboard.press('ArrowLeft');
    }
    await page.getByText('Tap a button').waitFor();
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
    await page.getByRole('heading', { name: 'Splashcade' }).waitFor();
    await page.context().close();
  },

  async 'winning gives stars, coins and a prize, then the next tank with its trailer, and all of it survives a reload'(browser) {
    const page = await visit(browser, { path: '?stage=bathtub-1&watch&seed=3' });
    await page.getByRole('heading', { name: 'Tank clear!' }).waitFor();
    await page.waitForTimeout(3500);
    await picture(page, '02-won');
    const { results, coins, streak } = await saved(page);
    assert.equal(results['bathtub-1'].stars.won, true);
    assert.ok(results['bathtub-1'].points > 1000 && coins > 0 && streak === 1);
    await tap(page, 'Get prize!');
    await openCapsule(page);
    await page.waitForTimeout(1500);
    await picture(page, '02-prize');
    const after = await saved(page);
    assert.ok(after.ducks.length === 2 || after.hearts?.bill === 2 || after.coins > coins, 'a new friend, a heart, or coins for a twin');
    await tap(page, 'Next tank');
    await page.locator('.film-card strong', { hasText: 'Duckling' }).first().waitFor();
    await picture(page, '02-trailer');
    await page.keyboard.press('ArrowRight');
    await page.locator('.lid').waitFor();
    await page.goto(HOME);
    await page.waitForSelector('body.is-ready');
    await page.getByRole('button', { name: 'Duckling Dive' }).waitFor();
    await page.context().close();
  },

  async 'a whole career: every tank can be won, one after the other, with every page between them'(browser) {
    for (const seed of [1, 2, 3]) {
      const page = await visit(browser, { path: 'tools/check/career.html', isTool: true });
      await page.waitForFunction(() => document.title === 'ready');
      const { problems, tries } = await page.evaluate((number) => window.career(number), seed);
      assert.deepEqual(problems, []);
      assert.equal(Object.keys(tries).length, 20);
      await page.context().close();
    }
  },

  async 'losing is friendly, and one more try works'(browser) {
    const page = await visit(browser, { path: '?stage=deep-3' });
    await page.getByRole('heading', { name: 'So close!' }).waitFor();
    await picture(page, '03-lost');
    await page.waitForTimeout(1500);
    await page.keyboard.press('ArrowLeft'); // any rubber button tries again
    await page.getByText(/\d+ s( behind the sofa)?$/).first().waitFor(); // somebody helps with more time
    await page.locator('.lid').waitFor();
    await page.context().close();
  },

  async 'cabinets can be tried on, taken, bought, and stay'(browser) {
    const ids = ['bathtub-1', 'bathtub-2', 'bathtub-3', 'bathtub-boss', 'disco-1'];
    const page = await visit(browser, { save: { ...wonUpTo(5, ids), coins: 260 } });
    await tap(page, 'Cabinets');
    await page.locator('.toy-name').last().waitFor();
    await page.waitForTimeout(700);
    await turnTo(page, 'Dragon Fury');
    await tap(page, 'Take it');
    await page.getByRole('heading', { name: 'Splashcade' }).waitFor();
    assert.equal((await saved(page)).toy, 'dragon');
    await tap(page, 'Cabinets');
    await page.locator('.toy-name').last().waitFor();
    await page.waitForTimeout(700);
    await turnTo(page, 'Jungle Fever');
    await tap(page, 'Locked');
    assert.equal((await saved(page)).toy, 'dragon', 'a locked cabinet stays on the shelf');
    await page.evaluate(() => { const save = JSON.parse(localStorage.getItem('splashcade')); localStorage.setItem('splashcade', JSON.stringify({ ...save, coins: 400 })); });
    await page.reload();
    await page.waitForSelector('body.is-ready');
    await tap(page, 'Cabinets');
    await page.locator('.toy-name').last().waitFor();
    await page.waitForTimeout(700);
    await turnTo(page, 'Jungle Fever');
    await tap(page, 'Buy it');
    await page.waitForTimeout(900);
    await tap(page, 'Take it');
    await page.waitForTimeout(500);
    const { toy, coins } = await saved(page);
    assert.deepEqual([toy, coins], ['jungle', 25]);
    await page.context().close();
  },

  async 'levels shows all worlds at once, and the rubber buttons only visit what is open'(browser) {
    const page = await visit(browser, { save: wonUpTo(1, ['bathtub-1']) });
    await tap(page, 'Levels');
    for (const name of ['Bathtub Rumble', 'Disco Reef', 'Sunken Arcade', 'Slime Factory', 'Volcano Trench']) await page.getByRole('heading', { name }).waitFor();
    assert.equal(await page.locator('.tile:enabled').count(), 6, 'one won, one next, and the first of four worlds');
    await page.waitForTimeout(1200);
    const picked = [];
    for (let i = 0; i < 6; i++) { picked.push(await page.locator('.picked').textContent()); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); }
    assert.deepEqual(picked, ['Duckling Dive', 'Slam Dunk Disco', 'Insert Coin', 'Leap of Faith', 'Snap!', 'First Splash']);
    await tap(page, 'Back');
    await page.getByRole('heading', { name: 'Splashcade' }).waitFor();
    await page.context().close();
  },

  async 'coins buy capsules, friends can be hired and poked, and somebody comes out alive'(browser) {
    const page = await visit(browser, { save: { ...wonUpTo(1, ['bathtub-1']), coins: 130, ducks: ['bill', 'chef'] } });
    await tap(page, 'Friends');
    await tap(page, 'Soup Chef');
    await page.getByRole('button', { name: 'Hire' }).click();
    assert.equal((await saved(page)).duck, 'chef');
    await page.getByRole('button', { name: 'Hired!' }).click(); // it still answers
    await page.locator('.gang-spot .says').waitFor();
    await page.locator('.gang-spot').click();
    await page.locator('.gang-spot .says').waitFor();
    await picture(page, '06-gang');
    await tap(page, 'Prize: ');
    await openCapsule(page);
    await picture(page, '06-friend');
    assert.ok((await saved(page)).coins < 130);
    await page.locator('.prize-stage').click();
    await page.context().close();
  },

  async 'DEV mode opens everything, its tools work, and the real progress stays as it was'(browser) {
    const page = await visit(browser, { save: { ...wonUpTo(1, ['bathtub-1']), coins: 7 } });
    const before = await page.evaluate(() => localStorage.getItem('splashcade'));
    await tap(page, 'DEV');
    await page.getByRole('heading', { name: 'DEV' }).waitFor();
    await page.waitForTimeout(900);
    assert.equal(await page.locator('.dev-list .tile:enabled').count(), 20);
    await picture(page, '05-dev');
    for (const name of await page.locator('.dev-list .chips').nth(2).locator('.chip').allTextContents()) await page.locator('.dev-list .chips').nth(2).getByText(name, { exact: true }).click(); // every sound
    await page.getByText('Endless time').click();
    await page.getByRole('button', { name: 'Eruption' }).click();
    await page.locator('.glass-hud .dev-button').waitFor();
    await page.waitForTimeout(4000);
    const tool = async (name) => { await page.locator('.glass-hud .dev-button').click(); await page.locator('.chip', { hasText: name }).first().click(); };
    const names = await (async () => { await page.locator('.glass-hud .dev-button').click(); const all = await page.locator('.dev-list section:nth-of-type(n+2) .chip').allTextContents(); await picture(page, '05-tools'); await tap(page, 'Keep going'); return all; })();
    const clock = await page.locator('.time').textContent();
    for (const name of names) { await page.waitForTimeout(400); await tool(name); }
    assert.equal(await page.locator('.time').textContent(), clock, 'time is endless');
    await page.waitForTimeout(500);
    await tool('Win');
    await page.getByRole('heading', { name: 'Tank clear!' }).waitFor();
    await tap(page, 'Levels');
    await page.waitForTimeout(900);
    assert.equal(await page.locator('.levels-page .tile:enabled').count(), 20);
    assert.equal(await page.evaluate(() => localStorage.getItem('splashcade')), before);
    await tap(page, 'Back');
    await page.waitForTimeout(900);
    await tap(page, 'DEV is on');
    await page.waitForTimeout(900);
    await tap(page, 'Leave DEV');
    await page.getByRole('heading', { name: 'Splashcade' }).waitFor();
    await page.waitForTimeout(900);
    assert.match(await page.locator('.purse').last().textContent(), /27/, 'two stars and seven coins, as before');
    await page.context().close();
  },

  async 'a page stays while you read it, however often the toy behind it starts again'(browser) {
    const page = await visit(browser, { save: { ...wonUpTo(1, ['bathtub-1']), coins: 130, ducks: ['bill', 'chef'] } });
    await tap(page, 'Friends');
    for (let i = 0; i < 24; i++) { await page.waitForTimeout(5000); assert.equal(await page.locator('.gang-page:not([inert])').count(), 1, `gone after ${i * 5} s`); }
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
    await tap(page, 'Arcade');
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
