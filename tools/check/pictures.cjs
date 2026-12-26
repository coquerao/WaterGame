// Takes the pictures of the README and the website from the real game: NODE_PATH=$(npm root -g) node tools/check/pictures.cjs
// Needs Playwright (Chromium) and `npm start` running in another window. Everything lands in docs/pictures.
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const OUT = join(__dirname, '../../docs/pictures');
const HOME = `http://localhost:${process.env.PORT ?? 8140}/`;
const PHONE = { width: 390, height: 780 };
const GANG = ['bill', 'chef', 'nana', 'punk', 'plumber', 'waiter', 'manager', 'builder', 'unicorn', 'auntie', 'dj', 'handbag', 'polar', 'baby', 'party', 'monday', 'uncle', 'opera', 'drummer', 'amp', 'disco', 'cowboy', 'viking', 'commander'];
const SAVE = { results: { 'bathtub-1': { stars: { won: true, combo: true, quick: true }, points: 41200 }, 'bathtub-2': { stars: { won: true, combo: true, quick: false }, points: 38900 }, 'bathtub-3': { stars: { won: true, combo: false, quick: false }, points: 52100 } }, coins: 340, ducks: GANG, hearts: { plumber: 3, dj: 2 }, duck: 'plumber', coached: ['lesson', 'pump', 'power'] };

const pause = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

(async () => {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (path = '') => {
    const context = await browser.newContext({ viewport: PHONE, hasTouch: true });
    const page = await context.newPage();
    await context.addInitScript((text) => localStorage.setItem('splashcade', text), JSON.stringify(SAVE));
    await page.goto(HOME + path);
    await page.waitForSelector('body.is-ready');
    await page.addStyleTag({ content: '.dev-button { display: none !important; }' });
    return page;
  };
  const shoot = async (page, name) => { await page.screenshot({ path: join(OUT, `${name}.jpg`), type: 'jpeg', quality: 84 }); console.log(name); };
  const tap = (page, name) => page.getByRole('button', { name }).first().click({ force: true });

  const title = await open();
  await pause(2);
  await shoot(title, 'title');
  await tap(title, 'Levels'); await pause(1.2); await shoot(title, 'levels'); await tap(title, 'Back'); await pause(0.8);
  await tap(title, 'Cabinets'); await pause(1); for (let i = 0; i < 2; i++) { await tap(title, 'Next cabinet'); await pause(0.6); } await shoot(title, 'cabinets'); await tap(title, 'Back'); await pause(0.8);
  await tap(title, 'Friends'); await pause(1); await title.locator('.gang-spot').click(); await pause(0.4); await shoot(title, 'bath-gang');
  await tap(title, 'Prize: '); await pause(1.4); await tap(title, 'Open it!'); await pause(0.5); await shoot(title, 'capsule');
  for (let i = 0; i < 9 && await title.getByRole('button', { name: 'Open it!' }).count(); i++) { await tap(title, 'Open it!'); await pause(0.4); }
  await pause(3); await shoot(title, 'new-friend');
  await title.context().close();

  for (const [name, stage, wait] of [['bathtub', 'bathtub-2', 9], ['disco', 'disco-2', 10], ['arcade', 'arcade-2', 11], ['slime', 'drain-2', 10], ['volcano', 'deep-1', 10], ['boss-duck', 'bathtub-boss', 9], ['boss-octopus', 'disco-boss', 11], ['boss-crab', 'arcade-boss', 9], ['boss-gurgle', 'drain-boss', 10], ['boss-lantern', 'deep-boss', 10]]) {
    const page = await open(`?stage=${stage}&watch&seed=4`);
    await pause(wait);
    await shoot(page, name);
    await page.context().close();
  }

  const jackpot = await open(); // the DEV page lights it at once
  await jackpot.evaluate(() => document.querySelector('.title-page .dev-button').click());
  await pause(1); await jackpot.getByText('The robot plays').click(); await jackpot.locator('.dev-list .tile').nth(4).click(); await pause(7);
  await jackpot.evaluate(() => document.querySelector('.glass-hud .dev-button').click());
  await pause(0.8); await jackpot.getByRole('button', { name: 'Jackpot', exact: true }).click(); await pause(1);
  await shoot(jackpot, 'jackpot');
  await browser.close();
})();
