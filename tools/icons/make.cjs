// Paints all icon ideas, or installs one: NODE_PATH=$(npm root -g) node tools/icons/make.cjs [name of the icon to use]
// Needs Playwright (Chromium) and `npm start` running in another window.
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const ICONS = join(__dirname, '../../assets/icons');
const FILES = { 'icon-192.png': 192, 'icon-512.png': 512, 'apple-180.png': 180 };

(async () => {
  const chosen = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (error) => { throw error; });
  await page.goto(`http://localhost:${process.env.PORT ?? 8140}/tools/icons/index.html`);
  await page.waitForFunction(() => document.title === 'ready');
  const paint = async (name, size, file) => writeFileSync(file, Buffer.from((await page.evaluate(([n, s]) => window.paint(n, s), [name, size])).split(',')[1], 'base64'));
  if (chosen) for (const [file, size] of Object.entries(FILES)) await paint(chosen, size, join(ICONS, file));
  else {
    mkdirSync(join(ICONS, 'ideas'), { recursive: true });
    for (const name of await page.evaluate(() => window.names)) await paint(name, 512, join(ICONS, 'ideas', `${name.toLowerCase().replaceAll(' ', '-')}.png`));
  }
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
