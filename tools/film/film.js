/**
 * Films the real game, picture by picture, with a clock of its own. Used twice with exactly the same moves:
 * once for the pictures (window.shoot), once for the sound (window.record). See README.md.
 */
import { Band } from '../../src/audio/band.js';
import { Director } from '../../src/app/director.js';
import { Show } from '../../src/app/show.js';
import { GAME } from '../../src/content/names.js';
import { duckOf } from '../../src/content/ducks.js';
import { SONGS } from '../../src/content/songs/index.js';
import { stageOf } from '../../src/content/stages.js';
import { toyOf } from '../../src/content/toys.js';
import { worldOf } from '../../src/content/worlds.js';
import { Dice } from '../../src/rules/dice.js';
import { Callouts } from '../../src/ui/callouts.js';
import { h } from '../../src/ui/dom.js';
import { Hud } from '../../src/ui/hud.js';
import { prizePage } from '../../src/ui/prize-page.js';
import { Sidekick } from '../../src/ui/sidekick.js';
import { logo } from '../../src/ui/title-page.js';
import { Camera } from '../../src/view/camera.js';
import { Screen } from '../../src/view/screen.js';
import { SCRIPT } from './script.js';

const FRAME = 1 / 60;
const WASH = 1;
const TOP = 128;               // room for the captions
const LEARNED = { wasCoached: () => true, coach() {} };

/** Stands in for the band while the pictures are taken: it only knows the beat. */
class SilentBand {
  #song = null; #start = 0;
  constructor(clock) { this.clock = clock; }
  play(name) { this.#song = SONGS[name]; this.#start = this.clock(); }
  effect() {} submerge() {} stop() {} tick() {}
  get pulse() { return this.#song ? (1 - (((this.clock() - this.#start) * this.#song.bpm) / 60) % 1) ** 2 : 0; }
}

/** Moves the animations of the page along with the film. */
function stepAnimations(seconds, clocks) {
  for (const animation of document.getAnimations()) {
    if (!clocks.has(animation)) { animation.pause(); clocks.set(animation, 0); }
    const time = clocks.get(animation) + seconds * 1000;
    clocks.set(animation, time);
    if (time >= animation.effect.getComputedTiming().endTime) animation.finish();
    else animation.currentTime = time;
  }
}

await Promise.all(['20px "Titan One"', '600 20px "Baloo 2"', '800 20px "Baloo 2"', '20px DSEG7'].map((font) => document.fonts.load(font)));
const canvas = document.querySelector('canvas');
canvas.style.opacity = 1;
const root = document.querySelector('#ui');
const screen = new Screen(canvas, { name: GAME.name, toy: toyOf('classic') });
screen.resize({ width: innerWidth, height: innerHeight, inset: { top: TOP, bottom: 8 } });
const { unit, middleX, zeroY } = screen.layout;
for (const [name, value] of Object.entries({ '--unit': unit, '--middle': middleX, '--zero': zeroY })) root.style.setProperty(name, `${value}px`);

class Film {
  time = 0; #band; #camera = new Camera(); #callouts = new Callouts(() => screen.layout); #hud = new Hud({ onPause() {} }); #director; #show; #index = -1; #sceneTime = 0; #caption = h('div', { class: 'film-caption' }); #end = null; #clocks = new WeakMap(); #cues = []; #washed = false; #sidekick = new Sidekick(); #pages = h('div', { class: 'pages' }); #prize = null;

  constructor(band) {
    const dice = new Dice(77);
    Math.random = () => dice.roll(); // the same sparks and sounds in both passes
    this.#band = band;
    this.#director = new Director({ band, screen, camera: this.#camera, callouts: this.#callouts, buzz() {} });
    root.replaceChildren(this.#hud.element, this.#hud.glass, this.#callouts.element, this.#pages, this.#sidekick.element, this.#caption);
    this.#cut();
  }

  get isOver() { return this.#index === SCRIPT.length - 1 && this.#sceneTime >= SCRIPT[this.#index].seconds; }

  #cut() {
    const scene = SCRIPT[++this.#index];
    const stage = stageOf(scene.stage);
    this.#sceneTime = 0;
    this.#washed = false;
    screen.tank.fill(worldOf(stage.world));
    screen.toy.wear(toyOf(scene.toy), screen.layout);
    screen.toy.resize(screen.layout); // no beam of light: the wave hides it
    const quiet = new Director({ band: new SilentBand(() => 0), screen, camera: new Camera(), callouts: this.#callouts, buzz() {} });
    this.#show = new Show(stage, { director: quiet, hud: this.#hud, callouts: this.#callouts, coach: LEARNED }, { seed: scene.seed, isBot: true, isQuiet: true, skill: scene.skill ?? 1 });
    for (let t = 0; t < scene.from; t += FRAME) { screen.tank.step(FRAME, this.#show.round); this.#show.frame(FRAME, { tilt: 0, camera: new Camera() }); }
    scene.setup?.(this.#show.round);
    this.#show.direct(this.#director);
    this.#callouts.clear();
    this.#sidekick.hide();
    this.#pages.replaceChildren();
    if (scene.end || scene.isBare) this.#hud.hide(); else this.#hud.show(this.#show.round);
    this.#cues = Object.entries(scene.at ?? {}).map(([time, act]) => ({ time: Number(time), act })).sort((a, b) => a.time - b.time);
    const [song, intensity] = scene.music;
    this.#band.play(song, { fade: 0.5 });
    this.#band.intensity = intensity;
    root.classList.toggle('is-bare', Boolean(scene.isBare));
    this.#write(scene);
  }

  #write({ caption, end }) {
    this.#end?.remove();
    root.classList.toggle('has-end', Boolean(end));
    this.#end = end ? h('div', { class: 'film-end' }, logo(), h('p', {}, GAME.claim), typeof end === 'string' && h('strong', {}, end)) : null;
    if (this.#end) {
      root.append(this.#end);
      this.#end.animate([{ transform: 'scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2, 1.7, .4, 1)', fill: 'backwards' });
    }
    const words = caption?.join() ?? '';
    if (this.#caption.dataset.words === words) return;
    this.#caption.dataset.words = words;
    this.#caption.replaceChildren(...(caption ? [h('span', {}, caption[0]), caption[1] && h('small', {}, caption[1])].filter(Boolean) : []));
    [...this.#caption.children].forEach((line, i) => line.animate([{ transform: 'translateY(-60px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 120 + i * 420, easing: 'cubic-bezier(.2, 1.6, .4, 1)', fill: 'backwards' }));
  }

  step() {
    this.time += FRAME;
    this.#sceneTime += FRAME;
    this.#band.tick();
    while (this.#cues[0]?.time <= this.#sceneTime) this.#cues.shift().act(this.#show, this);
    screen.toy.step(FRAME, {}, this.#show.round.water.bellows);
    screen.tank.step(FRAME, this.#show.round);
    this.#show.frame(FRAME, { tilt: 0, camera: this.#camera });
    this.#sidekick.frame(FRAME);
    this.#wave();
    stepAnimations(FRAME, this.#clocks);
  }

  wear(id) {
    screen.toy.wear(toyOf(id), screen.layout);
    this.#band.effect('powerGot');
  }

  says(text, duck) {
    this.#sidekick.look = duckOf(duck);
    this.#band.effect('babble', { syllables: this.#sidekick.say(text), voice: duckOf(duck).voice });
  }

  prize(duck) {
    this.#band.effect('rattle');
    this.#prize = prizePage({ prize: { duck: duckOf(duck), isNew: true, coins: 0 }, nextLabel: 'Next tank', onNext() {}, onHire() {}, onCrack: () => { this.#band.effect('crack'); this.#band.effect('honk'); for (const x of [-2.5, 0, 2.5]) screen.tank.party(x, 7); } });
    this.#pages.replaceChildren(this.#prize.element);
    this.#prize.element.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2, 1.5, .4, 1)', fill: 'backwards' });
  }

  crack() { this.#prize.ok(); }

  /** The wave between two scenes: it starts before the cut and ends after it. */
  #wave() {
    const { seconds } = SCRIPT[this.#index];
    const isLast = this.#index === SCRIPT.length - 1;
    const left = seconds - this.#sceneTime;
    if (!isLast && left < WASH / 2) {
      if (!this.#washed) this.#band.effect('wash');
      this.#washed = true;
      this.washPart = 1 - Math.max(0, left) / (WASH / 2);
      if (left <= 0) this.#cut();
    } else this.washPart = this.#index && this.#sceneTime < WASH / 2 ? 1 + this.#sceneTime / (WASH / 2) : null;
    screen.wash = this.washPart === null ? null : { part: this.washPart, color: screen.tank.world.water };
    root.style.opacity = this.washPart === null ? 1 : Math.min(1, Math.abs(this.washPart - 1) * 2.2);
  }

  draw() { screen.draw(this.#show.round, { camera: this.#camera, clock: { seconds: this.time, beat: this.#band.pulse }, tilt: [Math.sin(this.time * 0.8) * 0.3, 0] }); }
}

let film = null;
/** Goes to one frame and draws it. @returns false when the film is over */
window.shoot = (frame) => {
  film ??= new Film(new SilentBand(() => film?.time ?? 0));
  while (Math.round(film.time / FRAME) < frame) film.step();
  film.draw();
  return !film.isOver;
};
window.frames = Math.round(SCRIPT.reduce((sum, { seconds }) => sum + seconds, 0) / FRAME);

/** Plays the whole film without pictures and returns its sound as 16-bit stereo, in base64. */
window.record = async () => {
  const context = new OfflineAudioContext(2, Math.ceil((window.frames * FRAME + 0.6) * 48000), 48000);
  const band = new Band(SONGS, context);
  band.volumes = { music: 1, effects: 0.95 };
  const sound = new Film(band);
  for (let i = 1; i <= window.frames; i++) context.suspend(i * FRAME).then(() => { sound.step(); context.resume(); });
  const result = await context.startRendering();
  const [left, right] = [result.getChannelData(0), result.getChannelData(1)];
  const samples = new Int16Array(left.length * 2);
  for (let i = 0; i < left.length; i++) { samples[i * 2] = Math.max(-1, Math.min(1, left[i])) * 32767; samples[i * 2 + 1] = Math.max(-1, Math.min(1, right[i])) * 32767; }
  const bytes = new Uint8Array(samples.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
};
/** Finds good moments: what happens in a stage, second by second. */
window.scout = (id, { seeds = 12, seconds = 30, skill = 1 } = {}) => Array.from({ length: seeds }, (_, i) => {
  const callouts = new Callouts(() => screen.layout);
  const director = new Director({ band: new SilentBand(() => 0), screen, camera: new Camera(), callouts, buzz() {} });
  const show = new Show(stageOf(id), { director, hud: new Hud({ onPause() {} }), callouts, coach: LEARNED }, { seed: i + 1, isBot: true, isQuiet: true, skill });
  const log = [];
  const { round } = show;
  const tell = round.tell.bind(round);
  round.tell = (name, data) => { log.push([round.seconds.toFixed(1), name]); tell(name, data); };
  for (let t = 0; t < seconds && !round.isOver; t += FRAME) show.frame(FRAME, { tilt: 0, camera: new Camera() });
  return { seed: i + 1, log: log.filter(([, name]) => ['hook', 'boom', 'boss-down', 'boss-attack', 'fever', 'peg-full', 'power-got', 'won', 'trapped', 'swallow', 'bite', 'boss-angry', 'honk'].includes(name)).map((entry) => entry.join(' ')) };
});
document.title = 'ready';
