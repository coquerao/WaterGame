// Makes the demo video from the real game: NODE_PATH=$(npm root -g) node tools/film/shoot.cjs [out folder]
// Needs Playwright (Chromium) and ffmpeg, and `npm start` running in another window. Nothing of this is needed to play.
const { spawn, execFileSync } = require('node:child_process');
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const OUT = process.argv[2] ?? join(__dirname, 'out');
const PAGE = `http://localhost:${process.env.PORT ?? 8140}/tools/film/index.html`;
const SIZE = { width: 540, height: 960 };
const PIECES = 2;

async function open(browser) {
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: 2 });
  page.setDefaultTimeout(0);
  page.on('pageerror', (error) => { throw error; });
  await page.goto(PAGE);
  await page.waitForFunction(() => document.title === 'ready');
  return page;
}

async function film(browser, piece, frames) {
  const page = await open(browser);
  const file = join(OUT, `piece-${piece}.mp4`);
  const encoder = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '60', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve) => { encoder.on('close', resolve); });
  const [from, to] = [Math.floor((frames * piece) / PIECES), Math.floor((frames * (piece + 1)) / PIECES)];
  for (let frame = from; frame < to; frame++) {
    await page.evaluate((number) => window.shoot(number), frame + 1);
    const picture = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!encoder.stdin.write(picture)) await new Promise((resolve) => { encoder.stdin.once('drain', resolve); });
    if (frame % 120 === 0) console.log(`piece ${piece}: ${frame - from} of ${to - from}`);
  }
  encoder.stdin.end();
  await done;
  return file;
}

(async () => {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await open(browser);
  const frames = await page.evaluate(() => window.frames);
  const only = process.env.ONLY; // 'sound' or 'picture'
  if (only !== 'picture') {
    writeFileSync(join(OUT, 'sound.raw'), Buffer.from(await page.evaluate(() => window.record()), 'base64'));
    console.log('sound done');
  }
  if (only !== 'sound') {
    const pieces = await Promise.all(Array.from({ length: PIECES }, (_, piece) => film(browser, piece, frames)));
    writeFileSync(join(OUT, 'pieces.txt'), pieces.map((file) => `file '${file}'`).join('\n'));
  }
  await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(OUT, 'pieces.txt'), '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', join(OUT, 'sound.raw'),
    '-c:v', 'copy', '-af', `afade=t=out:st=${frames / 60 - 0.7}:d=0.7`, '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', join(OUT, 'demo.mp4')]);
  console.log('demo.mp4 done');
})();
