/**
 * Films the real game, picture by picture, with a clock of its own. Used twice with exactly the same moves:
 * once for the pictures (window.shoot), once for the sound (window.record). See README.md. ?video=bosses chooses the video.
 */
import { Band } from '../../src/audio/band.js';
import { GAME } from '../../src/content/names.js';
import { SONGS } from '../../src/content/songs/index.js';
import { toyOf } from '../../src/content/toys.js';
import { Dice } from '../../src/rules/dice.js';
import { h } from '../../src/ui/dom.js';
import { logo } from '../../src/ui/title-page.js';
import { Screen } from '../../src/view/screen.js';
import { FRAME, Take } from './set.js';
import { VIDEOS } from './videos.js';

const WASH = 1;
const GAME_WAVE = 0.75;        // seconds after a cut in which only the wave of the film counts
const TALK = 2.4;              // seconds a caption stays; meanwhile the game keeps its own big words to itself
const DROP = [{ transform: 'translateY(-46px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }];
const LIFT = [{ opacity: 1 }, { transform: 'translateY(-26px) scale(.9)', opacity: 0 }];

/** Stands in for the band while the pictures are taken: it only knows the beat. */
class SilentBand {
  intensity = 0; isWild = false; volumes = {}; #song = null; #start = 0;
  constructor(clock) { this.clock = clock; }
  play(name) { if (SONGS[name] === this.#song) return; this.#song = SONGS[name]; this.#start = this.clock(); }
  isLate = false;
  effect() {} submerge() {} tick() {} prepare() {}
  drop() { this.#start = this.clock(); }
  stop() { this.#song = null; }
  get pulse() { return this.#song ? (1 - (((this.clock() - this.#start) * this.#song.bpm) / 60) % 1) ** 2 : 0; }
}

/** Goes between the game and a band: nothing is heard while the film skips ahead, and the dice of the band never touch the dice of the game. */
function mixingDesk(band) {
  const dice = new Dice(5);
  const roll = () => dice.roll();
  const desk = { isMuted: false, song: null };
  return new Proxy(desk, {
    get(_, name) {
      if (name in desk) return desk[name];
      const value = band[name];
      if (typeof value !== 'function') return value;
      return (...input) => {
        if (name === 'play') [desk.song] = input;
        if (name === 'stop') desk.song = null;
        if (desk.isMuted) return undefined;
        const { random } = Math;
        Math.random = roll;
        try { return value.apply(band, input); } finally { Math.random = random; }
      };
    },
    set(_, name, value) { if (name in desk) desk[name] = value; else band[name] = value; return true; },
  });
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
screen.resize({ width: innerWidth, height: innerHeight, inset: { top: 0, bottom: 0 } });
const { unit, middleX, zeroY } = screen.layout;
for (const [name, value] of Object.entries({ '--unit': unit, '--middle': middleX, '--zero': zeroY })) root.style.setProperty(name, `${value}px`);
const paint = screen.draw.bind(screen);
let picture = null;
screen.draw = (...input) => { picture = input; }; // the game asks sixty times a second; only the film decides what is painted

let timers = [];
let now = 0;
window.setTimeout = (act, milliseconds = 0) => { timers.push({ at: now + milliseconds / 1000, act }); return 0; };

class Film {
  time = 0; #scenes; #band; #index = -1; #take; #words = h('div', { class: 'film-words' }); #clocks = new WeakMap(); #washed = false;

  constructor(scenes, band) {
    const dice = new Dice(77);
    Math.random = () => dice.roll(); // the same jokes and sparks in both passes
    timers = [];
    now = 0;
    this.#scenes = scenes;
    this.#band = mixingDesk(band);
    this.#cut();
  }

  get #scene() { return this.#scenes[this.#index]; }

  #cut() {
    const before = this.#index;
    const scene = this.#scenes[++this.#index];
    this.#washed = false;
    timers = [];
    this.#band.isMuted = true;
    this.#take = new Take(scene, { screen, band: this.#band });
    root.replaceChildren(this.#take.element, this.#words);
    this.#take.time = -(scene.from ?? 0.7);
    while (this.#take.time < -FRAME / 2) this.#tick();
    this.#take.time = 0;
    this.#band.isMuted = false;
    if (this.#band.song) this.#band.play(this.#band.song, { fade: 0.4 });
    this.#write(scene, before >= 0);
  }

  #tick() {
    now += FRAME;
    const due = timers.filter(({ at }) => at <= now);
    timers = timers.filter(({ at }) => at > now);
    for (const { act } of due) act();
    this.#take.step();
    stepAnimations(FRAME, this.#clocks);
  }

  #write({ caption, place = 'top', stays = false, end, isBare }, isLate) {
    root.className = `${caption && !stays ? 'is-talking' : ''} at-${place} ${end ? 'has-end' : ''} ${isBare ? 'is-bare' : ''}`;
    if (end) {
      const card = h('div', { class: 'film-end' }, logo(), h('p', {}, GAME.claim), typeof end === 'string' && h('strong', {}, end));
      this.#words.replaceChildren(card);
      card.animate([{ transform: 'scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2, 1.7, .4, 1)', fill: 'backwards' });
      return;
    }
    const wait = isLate ? 260 : 60;
    const lines = (caption ?? []).map((line, i) => h(i ? 'small' : 'span', { class: line.length > 20 ? 'is-longer' : line.length > 15 ? 'is-long' : '' }, line));
    const block = h('div', { class: 'film-caption' }, lines);
    this.#words.replaceChildren(block);
    lines.forEach((line, i) => line.animate(DROP, { duration: 440, delay: wait + i * 260, easing: 'cubic-bezier(.2, 1.6, .4, 1)', fill: 'backwards' }));
    if (!stays && lines.length) block.animate(LIFT, { duration: 300, delay: TALK * 1000, fill: 'forwards', easing: 'ease-in' });
  }

  step() {
    this.time += FRAME;
    this.#band.tick();
    this.#tick();
    const tilt = this.#scene.tilt ? Math.sin(this.#take.time * 2.6) * this.#scene.tilt : Math.sin(this.time * 0.8) * 0.12;
    this.#take.lean = tilt;
    document.body.classList.toggle('is-phone', Boolean(this.#scene.tilt));
    document.body.style.transform = this.#scene.tilt ? `rotate(${tilt * 17}deg) scale(.74)` : '';
    if (this.#take.time > TALK) root.classList.remove('is-talking');
    this.#wave();
  }

  /** The wave between two scenes: it starts before the cut and ends after it. Inside a scene the waves of the game itself roll. */
  #wave() {
    const { seconds } = this.#scene;
    const isLast = this.#index === this.#scenes.length - 1;
    const left = seconds - this.#take.time;
    let part = null;
    if (!isLast && left < WASH / 2) {
      if (!this.#washed) this.#band.effect('wash');
      this.#washed = true;
      part = 1 - Math.max(0, left) / (WASH / 2);
      if (left <= 0) this.#cut();
    } else if (this.#index && this.#take.time < WASH / 2) part = 1 + this.#take.time / (WASH / 2);
    if (part !== null || this.#take.time < GAME_WAVE) screen.wash = part === null ? null : { part, color: screen.tank.world.water };
    root.style.opacity = part === null ? 1 : Math.min(1, Math.abs(part - 1) * 2.2);
  }

  draw() {
    const [round, { camera, tilt }] = picture;
    paint(round, { camera, clock: { seconds: this.time, beat: this.#band.pulse }, tilt });
  }
}

const name = new URLSearchParams(location.search).get('video') ?? 'trailer';
const scenes = VIDEOS[name].scenes;
let film = null;
/** Goes to one frame and draws it. */
window.shoot = (frame) => {
  film ??= new Film(scenes, new SilentBand(() => film?.time ?? 0));
  while (Math.round(film.time / FRAME) < frame) film.step();
  film.draw();
};
window.videos = Object.fromEntries(Object.entries(VIDEOS).map(([id, { title, about, rate, poster }]) => [id, { title, about, rate, poster }]));
window.frames = Math.round(scenes.reduce((sum, { seconds }) => sum + seconds, 0) / FRAME);
window.cuts = scenes.map((_, i) => scenes.slice(0, i).reduce((sum, { seconds }) => sum + seconds, 0));

/** Plays the whole film without pictures and returns its sound as 16-bit stereo, in base64. */
window.record = async () => {
  const context = new OfflineAudioContext(2, Math.ceil((window.frames * FRAME + 0.6) * 48000), 48000);
  const band = new Band(SONGS, context);
  band.volumes = { music: 1, effects: 0.95 };
  await Promise.all(Object.keys(SONGS).map((name) => band.prepare(name))); // in a film nobody can wait for the instruments
  const sound = new Film(scenes, band);
  let trouble = null;
  for (let i = 1; i <= window.frames; i++) context.suspend(i * FRAME).then(() => { try { sound.step(); } catch (error) { trouble ??= error; } context.resume(); });
  const result = await context.startRendering();
  if (trouble) throw trouble;
  const channels = [result.getChannelData(0), result.getChannelData(1)];
  const samples = new Int16Array(channels[0].length * 2);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.max(-1, Math.min(1, channels[i % 2][i >> 1])) * 32767;
  const bytes = new Uint8Array(samples.buffer);
  let text = '';
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
};

/** Finds good moments: everything that happens in a scene, with its second. `from` in a script is such a second. */
window.scout = (scene, seconds) => {
  const dice = new Dice(77);
  Math.random = () => dice.roll();
  const log = [];
  const take = new Take(scene, { screen, band: mixingDesk(new SilentBand(() => 0)), onEvent: ({ name: event, ring, peg }) => log.push([Number(take.time.toFixed(2)), event, ring?.toss ?? '', peg?.takes ?? '']) });
  root.replaceChildren(take.element);
  while (take.time < seconds) { now += FRAME; take.step(); }
  return log;
};
document.title = 'ready';
