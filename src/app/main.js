/** Builds everything, connects it, and starts the clock. */
import { Band } from '../audio/band.js';
import { GAME } from '../content/names.js';
import { SONGS } from '../content/songs/index.js';
import { stageOf } from '../content/stages.js';
import { toyOf } from '../content/toys.js';
import { duckOf } from '../content/ducks.js';
import { Callouts } from '../ui/callouts.js';
import { FilmCard } from '../ui/film-card.js';
import { Hud } from '../ui/hud.js';
import { Pages } from '../ui/pages.js';
import { Sidekick } from '../ui/sidekick.js';
import { Camera } from '../view/camera.js';
import { Screen } from '../view/screen.js';
import { Commentator } from './commentator.js';
import { Director } from './director.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { Motion } from './motion.js';
import { Pace } from './pace.js';
import { Purse } from './purse.js';
import { Save } from './save.js';

const LONGEST_FRAME = 0.05; // seconds; after a hiccup the picture does not try to catch up

await Promise.all(['20px "Titan One"', '600 20px "Baloo 2"', '800 20px "Baloo 2"', '20px DSEG7'].map((font) => document.fonts.load(font)));

const root = document.querySelector('#ui');
const canvas = document.querySelector('canvas');
let storage = { getItem: () => null, setItem() {} };
try { storage = localStorage; } catch { /* some pages may not remember anything */ }

const save = new Save(storage);
const band = new Band(SONGS);
const screen = new Screen(canvas, { name: GAME.name, toy: toyOf(save.get('toy')) });
const camera = new Camera();
const pages = new Pages();
const callouts = new Callouts(() => screen.layout);
const hud = new Hud({ onPause: () => game.pause(), onDev: () => game.openTools() });
const buzz = (pattern) => { if (save.get('settings').buzz) navigator.vibrate?.(pattern); };
const sidekick = new Sidekick();
const say = (text) => {
  sidekick.look = duckOf(save.get('duck'));
  band.effect('babble', { syllables: sidekick.say(text), voice: duckOf(save.get('duck')).voice });
};
const director = new Director({ band, screen, camera, callouts, buzz, commentator: new Commentator(say) });
const card = new FilmCard();
const motion = new Motion({ onShake: (side) => game.slap(side) });
root.append(hud.element, hud.glass, card.element, callouts.element, pages.element, sidekick.element);

function inset(side) { return parseFloat(getComputedStyle(root).getPropertyValue(`padding-${side}`)) || 0; }

function resize() {
  screen.resize({ width: innerWidth, height: innerHeight, inset: { top: inset('top'), bottom: inset('bottom') }, quality: pace.quality });
  const { unit, middleX, zeroY } = screen.layout;
  for (const [name, value] of Object.entries({ '--unit': unit, '--middle': middleX, '--zero': zeroY })) root.style.setProperty(name, `${value}px`);
}
const pace = new Pace({ onChange: resize });
resize();
addEventListener('resize', resize);

const game = new Game({ save, purse: new Purse(save), band, screen, camera, director, pages, hud, callouts, motion, sidekick, card, say });
game.input = new Input(canvas, { press: (name, how) => game.press(name, how), release: (name) => game.release(name), slap: (side) => game.slap(side), pause: () => game.pause() }, () => screen.layout);

const query = new URLSearchParams(location.search);
const rehearsed = stageOf(query.get('stage'));
if (rehearsed) game.rehearse({ stage: rehearsed, isBot: query.has('watch'), seed: Number(query.get('seed')) || undefined, hasTrailer: query.has('film') });
else game.open();

// Browsers disagree about which of these counts as permission to make sound, so ask on all of them.
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, () => band.wake(), { capture: true });
document.addEventListener('click', ({ target }) => { const { sound } = target.closest('[data-sound]')?.dataset ?? {}; if (sound) band.effect(sound); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return band.wake();
  game.hide();
  band.sleep();
});

let last = performance.now();
function loop(time) {
  requestAnimationFrame(loop); // first, so an error in one frame does not stop the game
  const seconds = Math.max(0, time - last) / 1000;
  last = time;
  pace.feel(seconds);
  game.frame(Math.min(LONGEST_FRAME, seconds));
}
requestAnimationFrame(loop);
document.body.classList.add('is-ready');
