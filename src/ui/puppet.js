/**
 * Brings a friend to life. Somebody always has a wish: a dance, an act (acts.js) or a whole comedy (sketches.js). The puppet never jumps from
 * one wish to the next: it melts into it, its head and arms arrive a little later, and its hat later still. That is what makes it look alive.
 */
import { drawCritter } from '../view/critters.js';
import { drawProp } from '../view/props.js';
import { ACTS } from './acts.js';
import { DANCES } from './dances.js';
import { CHANNELS, cos, FLOOR, max, melt, min, PI, REST, sin, smooth, squash, whole } from './moves.js';

const POKES = ['giggle', 'boing', 'jump', 'twirl', 'giggle', 'love'];
const TOO_MANY = 9;
const LONGEST_STEP = 1 / 30;
const MELT = 0.24;                    // seconds from one act into the next, longer when it has to come from far away
const TEMPO = 2;                      // beats a second when there is no music
const HAT = { gravity: 11, lift: 0.62, bounce: 0.3 };
const SPRINGS = { armL: [230, 21], armR: [230, 21], tail: [120, 13], headAngle: [260, 24], flare: [120, 14] }; // stiffness, calm: a little too far, and back
const angleBetween = (a, b) => Math.atan2(sin(b - a), cos(b - a));

export class Puppet {
  x = 0;                              // where it stands, in heads
  size = 1; dances = false;
  /** What should be heard: (name). What it says: (name of a list in SKETCH_LINES). */
  onCue = () => {}; onLine = () => {};
  #time = Math.random() * 9; #beats = 0; #tempo = TEMPO; #act = null; #age = 0; #cue = 0; #line = 0; #queue = [];
  #from = whole({}); #share = 1; #melting = MELT; #pose = whole({}); #springs = {}; #swing = 0; #hat = { y: 0, vy: 0, angle: 0 };
  #blink = 1; #lids = 0; #eyes = 'open'; #gaze = [0.3, 0]; #goal = [0.3, 0]; #gazeLeft = 0; #talk = 0; #pokes = 0; #quality;

  /** @param quality of the capsule it came in, for the props */
  constructor(friend, { quality = 'plain' } = {}) {
    this.friend = friend;
    this.#quality = quality;
    for (const name of Object.keys(SPRINGS)) this.#springs[name] = { value: REST[name], speed: 0 };
  }

  get isBusy() { return Boolean(this.#act); }
  /** How it stands now: everything that is painted, for tests. */
  get pose() { return this.#pose; }

  /** @param name of an act, or 'trick' for what this species does best; several play one after the other */
  play(name, ...then) { this.perform(ACTS[name === 'trick' ? this.friend.species : name], ...then); }

  /** @param act a film like those in acts.js and sketches.js */
  perform(act, ...then) {
    this.#turnTo(act);
    this.#queue = then;
  }

  /** @returns how it takes it: 'fine' or 'enough' */
  poke() {
    this.#pokes++;
    if (this.#pokes >= TOO_MANY) { this.#pokes = 0; this.play('dizzy', 'sulk'); return 'enough'; }
    if (this.#pokes % 4 === 0) this.play('trick');
    else this.play(POKES[(this.#pokes + Math.floor(Math.random() * 2)) % POKES.length]);
    return 'fine';
  }

  talk(seconds) { this.#talk = seconds; }

  /** Follows a finger. @param x, y -1..1 from its own eyes */
  watch(x, y) {
    this.#goal = [max(-1, min(1, x)), max(-1, min(1, y))];
    this.#gazeLeft = 1.6;
  }

  /** @param pulse of the music: 1 on the beat, falling to 0 */
  step(seconds, pulse = 0) {
    for (let left = min(seconds, 0.2); left > 0; left -= LONGEST_STEP) this.#move(min(left, LONGEST_STEP), pulse);
  }

  #move(seconds, pulse) {
    this.#time += seconds;
    this.#talk = max(0, this.#talk - seconds);
    this.#follow(seconds, pulse);
    this.#playOn(seconds);
    this.#share = min(1, this.#share + seconds / this.#melting);
    const before = this.#pose;
    const wish = melt(this.#from, this.#wish(), smooth(this.#share));
    this.#pose = this.#loosen(wish, before, seconds);
    this.#look(wish, seconds);
  }

  /** Keeps its own count and lets the music pull it along, so the dance is a wave and never a jolt. */
  #follow(seconds, pulse) {
    this.#beats += this.#tempo * seconds;
    if (!pulse) return;
    const heard = 1 - Math.sqrt(pulse);
    const late = ((heard - this.#beats) % 1 + 1.5) % 1 - 0.5;
    this.#beats += late * (1 - Math.exp(-5 * seconds));
    this.#tempo = max(1.3, min(3.1, this.#tempo + late * seconds * 5));
  }

  #playOn(seconds) {
    if (!this.#act) return;
    this.#age += seconds;
    const { cues = [], lines = [], seconds: life } = this.#act;
    while (this.#cue < cues.length && this.#age >= cues[this.#cue][0]) this.onCue(cues[this.#cue++][1]);
    while (this.#line < lines.length && this.#age >= lines[this.#line][0]) this.onLine(lines[this.#line++][1]);
    if (this.#age < life) return;
    const [next, ...then] = this.#queue;
    if (typeof next === 'function') { this.#queue = []; this.#turnTo(null); next(); }
    else if (next) this.play(next, ...then);
    else this.#turnTo(null);
  }

  #turnTo(act) {
    this.#from = { ...this.#pose, angle: angleBetween(0, this.#pose.angle) };
    this.#share = 0;
    this.#act = act;
    this.#age = this.#cue = this.#line = 0;
    this.#queue = [];
    const { x, y } = this.#wish();
    this.#melting = MELT + min(0.5, Math.hypot(x - this.#from.x, y - this.#from.y) * 0.16);
  }

  #wish() {
    if (this.#act) return whole(this.#act.at(min(this.#age, this.#act.seconds)));
    const t = this.#time;
    if (this.dances) return whole(DANCES[this.friend.species](this.#beats));
    return whole({ ...squash(sin(t * 2.3) * 0.018), lean: sin(t * 0.9) * 0.02, headAngle: sin(t * 1.1) * 0.04, arms: [0.08 + sin(t * 1.7) * 0.05, 0.08 - sin(t * 1.7) * 0.05], tail: sin(t * 1.8) * 0.7, flare: 0.3 + sin(t * 2) * 0.3 });
  }

  /** Arms, tail and head hang on springs; the head is pulled back when the body starts, and the hat stays in the air a moment longer. */
  #loosen(wish, before, seconds) {
    const pose = { ...wish };
    const speed = [(wish.x - before.x) / seconds, (wish.y - before.y) / seconds];
    this.#swing += (max(-0.22, min(0.22, -speed[0] * 0.05)) - this.#swing) * (1 - Math.exp(-9 * seconds));
    for (const [name, [stiff, calm]] of Object.entries(SPRINGS)) {
      const spring = this.#springs[name];
      const goal = wish[name] + (name === 'headAngle' ? this.#swing + this.#gaze[0] * 0.06 : 0);
      spring.speed += ((goal - spring.value) * stiff - spring.speed * calm) * seconds;
      spring.value += spring.speed * seconds;
      pose[name] = spring.value;
    }
    pose.headX += this.#gaze[0] * 0.035;
    pose.headY += this.#gaze[1] * 0.025;
    const hat = this.#hat;                                  // y is how high above the head it floats
    const falling = max(0, min(14, speed[1])) * HAT.lift;
    hat.vy += (falling * 6 - HAT.gravity * (hat.y > 0 || falling ? 1 : 0)) * seconds;
    hat.y = min(0.42, hat.y + hat.vy * seconds);
    if (hat.y <= 0) { hat.y = 0; hat.vy = hat.vy < -0.6 ? -hat.vy * HAT.bounce : 0; }
    hat.angle += ((-this.#swing * 0.8 + sin(this.#time * 9) * hat.y * 0.35) - hat.angle) * (1 - Math.exp(-10 * seconds));
    return { ...pose, hatY: hat.y, hatAngle: hat.angle };
  }

  /** Eyes wander, blink, and only change their mood behind closed lids. */
  #look({ eyes = 'open', look }, seconds) {
    if (eyes !== this.#eyes && this.#lids <= 0) this.#lids = 0.12;
    if (this.#lids > 0 && (this.#lids -= seconds) < 0.06) this.#eyes = eyes;
    if ((this.#blink -= seconds) < -0.12) this.#blink = 1.2 + Math.random() * 3;
    if ((this.#gazeLeft -= seconds) < 0) { this.#gazeLeft = 0.8 + Math.random() * 2; this.#goal = [Math.random() * 1.6 - 0.8, Math.random() * 0.8 - 0.35]; }
    const goal = look ?? this.#goal;
    this.#gaze = this.#gaze.map((value, i) => value + (goal[i] - value) * (1 - Math.exp(-13 * seconds)));
  }

  /** @param ctx whose (0, 0) is where its neck would be if it stood still */
  draw(ctx) {
    const { x, y, angle, pivot, sx, sy, size, lean, shake, armL, armR, mouth, props = [], isHidden, ...pose } = this.#pose;
    const big = this.size * size;
    const show = (which) => { for (const prop of props) if (which(prop)) drawProp(ctx, prop, this.#quality); };
    ctx.save();
    ctx.translate(this.x, 0);
    show(({ isBehind }) => isBehind);
    if (!isHidden) {
      this.#shadow(ctx, x, y, big);
      ctx.save();
      ctx.translate(x + sin(this.#time * 90) * shake * 0.04, FLOOR + y * this.size);
      ctx.scale(big, big);
      ctx.translate(0, pivot - FLOOR);
      ctx.rotate(angle);
      ctx.scale(sx, sy);
      ctx.translate(0, FLOOR - pivot);
      ctx.transform(1, 0, -lean, 1, 0, 0);                 // bends from the feet
      ctx.translate(0, -FLOOR);
      const talking = this.#talk ? Math.abs(sin(this.#talk * 21)) * 0.75 * min(1, this.#talk * 8) : 0;
      drawCritter(ctx, this.friend, { ...pose, arms: [armL, armR], glance: this.#gaze, eyes: this.#eyes, isBlinking: this.#lids > 0 || this.#blink < 0, turn: this.#time, mouth: max(mouth, talking) });
      show(({ on }) => on === 'body');
      ctx.restore();
    }
    show(({ on, isBehind }) => !on && !isBehind);
    ctx.restore();
  }

  #shadow(ctx, x, y, big) {
    if (y > 0.5) return;
    const near = max(0.2, 1 + min(0, y) * 0.22) * big;
    ctx.fillStyle = `rgb(10 4 40 / ${0.3 * min(1, near)})`;
    ctx.beginPath();
    ctx.ellipse(x, FLOOR + 0.02, 0.8 * near, 0.13 * near, 0, 0, PI * 2);
    ctx.fill();
  }
}

export const ACT_NAMES = Object.keys(ACTS);
export { CHANNELS };
