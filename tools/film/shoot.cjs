// Makes our videos from the real game: NODE_PATH=$(npm root -g) node tools/film/shoot.cjs [names of videos; none = all]
// Needs Playwright (Chromium) and ffmpeg, and `npm start` running in another window. Nothing of this is needed to play.
// Writes videos/NAME.mp4 and videos/NAME.jpg. TAKES=/some/folder keeps the big originals there.
const { spawn, execFileSync } = require('node:child_process');
const { mkdirSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { chromium } = require('playwright');

const OUT = join(__dirname, '../../videos');
const TAKES = process.env.TAKES ?? join(tmpdir(), 'splashcade-takes');
const PAGE = `http://localhost:${process.env.PORT ?? 8140}/tools/film/index.html`;
const SIZE = { width: 540, height: 960 };
const PIECES = 2;              // filmed side by side
const CLOCK = 60;              // the film moves in sixtieths of a second, whatever the video shows

const ffmpeg = (...options) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...options.map(String)]);

async function open(browser, name) {
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: 2 });
  page.setDefaultTimeout(0);
  page.on('pageerror', (error) => { throw error; });
  await page.goto(`${PAGE}?video=${name}`);
  await page.waitForFunction(() => document.title === 'ready');
  return page;
}

async function film(browser, name, piece, pictures, rate) {
  const page = await open(browser, name);
  const file = join(TAKES, `${name}-${piece}.mp4`);
  const encoder = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', rate, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', file].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve) => { encoder.on('close', resolve); });
  const [from, to] = [Math.floor((pictures * piece) / PIECES), Math.floor((pictures * (piece + 1)) / PIECES)];
  for (let number = from; number < to; number++) {
    await page.evaluate((frame) => window.shoot(frame), Math.round((number * CLOCK) / rate) + 1);
    if (!encoder.stdin.write(await page.screenshot({ type: 'jpeg', quality: 95 }))) await new Promise((resolve) => { encoder.stdin.once('drain', resolve); });
  }
  encoder.stdin.end();
  await done;
  await page.close();
  return file;
}

async function make(browser, name) {
  const started = Date.now();
  const page = await open(browser, name);
  const { rate, poster, seconds } = await page.evaluate((id) => ({ ...window.videos[id], seconds: window.frames / 60 }), name);
  const sound = join(TAKES, `${name}.raw`);
  writeFileSync(sound, Buffer.from(await page.evaluate(() => window.record()), 'base64'));
  await page.close();
  const pieces = await Promise.all(Array.from({ length: PIECES }, (_, piece) => film(browser, name, piece, Math.floor(seconds * rate), rate)));
  const list = join(TAKES, `${name}.txt`);
  writeFileSync(list, pieces.map((file) => `file '${file}'`).join('\n'));
  const video = join(OUT, `${name}.mp4`);
  const quality = rate > 30 ? ['-crf', 26, '-maxrate', '5M', '-bufsize', '10M'] : ['-crf', 27, '-maxrate', '3M', '-bufsize', '6M'];
  ffmpeg('-f', 'concat', '-safe', 0, '-i', list, '-f', 's16le', '-ar', 48000, '-ac', 2, '-i', sound, '-c:v', 'libx264', '-preset', 'medium', ...quality, '-pix_fmt', 'yuv420p', '-g', rate * 2,
    '-af', `afade=t=out:st=${seconds - 0.7}:d=0.7,loudnorm=I=-14:TP=-1.5:LRA=11`, '-c:a', 'aac', '-b:a', '160k', '-ar', 48000, '-shortest', '-movflags', '+faststart', video);
  ffmpeg('-ss', poster, '-i', video, '-frames:v', 1, '-vf', 'scale=540:-2', '-q:v', 4, join(OUT, `${name}.jpg`));
  console.log(`${name}: ${seconds.toFixed(1)} s, made in ${Math.round((Date.now() - started) / 60000)} min`);
}

(async () => {
  for (const folder of [OUT, TAKES]) mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await open(browser, 'trailer');
  const all = await page.evaluate(() => Object.keys(window.videos));
  await page.close();
  const wanted = process.argv.slice(2);
  for (const name of wanted) if (!all.includes(name)) throw new Error(`no video "${name}". There are: ${all.join(', ')}`);
  for (const name of wanted.length ? wanted : all) await make(browser, name);
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
