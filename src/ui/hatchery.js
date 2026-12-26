/**
 * The show around a capsule. It falls in, bounces, looks at you and talks back; every hit cracks it a little more;
 * and the light in the cracks tells how special it is. Rare ones hold out longer. Then somebody jumps out.
 */
import { drawCapsule, drawHalf, RARITY_LIGHT } from '../view/capsule.js';
import { glow, star } from '../view/paint.js';
import { drawProp } from '../view/props.js';
import { h } from './dom.js';
import { Puppet } from './puppet.js';
import { mirror, SKETCHES } from './sketches.js';

const NAMES = Object.keys(SKETCHES);
const VIEW = { left: -3.4, top: -4.1, width: 6.8, height: 5.45 };           // in heads
const PIXELS = 62;
const HITS = { common: 3, rare: 4, legendary: 5 };
const FALL = 0.55;
const REST_Y = -0.06;
const BORED = 3.2;             // seconds until it says something by itself
const CONFETTI = ['#ff3b4e', '#ffc91f', '#2f9bff', '#35d15f', '#ff62b8', '#ffffff'];
const between = (low, high) => low + Math.random() * (high - low);

export class Hatchery {
  element = h('canvas', { class: 'hatchery', width: VIEW.width * PIXELS, height: VIEW.height * PIXELS, 'aria-hidden': 'true' });
  puppets = [];
  #ctx = this.element.getContext('2d'); #prize; #tell; #age = 0; #hits = 0; #isOpen = false; #isPlaying = false; #x = 0; #y = -6; #speed = 0; #angle = 0; #spin = 0; #squash = 0; #bits = []; #flash = 0; #quiet = 0; #gap = 0; #blink = 1; #hasLanded = false;

  /** @param prize { friend, level, isLevelUp } `isNew`, and `quality` of the capsule @param tell { land(), hit(count, needed), bored(), open(), cue(sound), line(name), done() }: `done` when the comedy is over */
  constructor(prize, tell) {
    this.#prize = prize;
    this.#tell = tell;
  }

  get isOpen() { return this.#isOpen; }
  /** Its comedy is still going on: do not disturb. */
  get isPlaying() { return this.#isPlaying; }
  get needed() { return HITS[this.#prize.friend.rarity]; }

  /** Whoever is out already moves its mouth. */
  talk(seconds) { this.puppets[0]?.talk(seconds); }

  hit() {
    if (this.#isOpen || !this.#hasLanded) return;
    this.#hits++;
    this.#quiet = 0;
    this.#squash = 0.4;
    this.#speed = -7 - this.#hits;
    this.#spin = between(3, 6) * (Math.random() < 0.5 ? -1 : 1);
    this.#burst(10 + this.#hits * 3, 5 + this.#hits, 0.09);
    if (this.#hits >= this.needed) this.#open();
    else this.#tell.hit(this.#hits, this.needed);
  }

  /** A finger on the picture. @returns whether it touched somebody who is out already */
  poke(clientX, clientY) {
    const box = this.element.getBoundingClientRect();
    const x = VIEW.left + ((clientX - box.left) / box.width) * VIEW.width;
    const y = VIEW.top + ((clientY - box.top) / box.height) * VIEW.height;
    for (const puppet of this.puppets) puppet.watch((x - puppet.x) / 1.6, (y + 0.6) / 1.6);
    return this.puppets.find((puppet) => Math.abs(x - puppet.x) < 1.3 * puppet.size + 0.2 && y > -2.4) ?? null;
  }

  #open() {
    const { friend, isLevelUp, isNew, quality } = this.#prize;
    this.#isOpen = true;
    this.#flash = 1;
    for (const [side, vx] of [['top', -3.4], ['bottom', 3.2]]) this.#bits.push({ half: side, x: this.#x, y: this.#y, vx, vy: side === 'top' ? -10 : -5, angle: 0, spin: vx * 1.6, life: 1.6, age: 0 });
    this.#burst(friend.rarity === 'common' ? 46 : 84, 13, 0.13);
    const first = new Puppet(friend, { quality });
    first.dances = true;
    first.onCue = (sound) => this.#tell.cue(sound);
    first.onLine = (name) => this.#tell.line(name);
    this.#isPlaying = true;
    const done = () => { this.#isPlaying = false; for (const puppet of this.puppets) puppet.play('cheer'); this.#tell.done(); };
    this.puppets = [first];
    if (isLevelUp) {
      const twin = new Puppet(friend, { quality });
      Object.assign(first, { x: -1.15, size: 0.86 });
      Object.assign(twin, { x: 1.15, size: 0.86, dances: true });
      this.puppets.push(twin);
      twin.perform(mirror(true));
      first.perform(mirror(false), done);
    } else first.perform(SKETCHES[isNew ? friend.enters : NAMES[Math.floor(Math.random() * NAMES.length)]], done);
    this.#tell.open();
  }

  #burst(count, speed, size) {
    for (let i = 0; i < count; i++) {
      const at = between(0, Math.PI * 2);
      const fast = between(0.3, 1) * speed;
      this.#bits.push({ x: this.#x, y: this.#y, vx: Math.cos(at) * fast, vy: Math.sin(at) * fast - 2, size: size * between(0.7, 1.5), color: CONFETTI[i % CONFETTI.length], isStar: i % 4 === 0, angle: at, spin: between(-9, 9), life: between(0.7, 1.7), age: 0 });
    }
  }

  step(seconds, beat) {
    this.#age += seconds;
    this.#flash = Math.max(0, this.#flash - seconds * 2.6);
    for (const bit of this.#bits) { bit.age += seconds; bit.vy += 17 * seconds; bit.vx *= Math.exp(-seconds); bit.x += bit.vx * seconds; bit.y += bit.vy * seconds; bit.angle += bit.spin * seconds; }
    this.#bits = this.#bits.filter(({ age, life }) => age < life);
    for (const puppet of this.puppets) puppet.step(seconds, beat);
    if (!this.#isOpen) this.#moveCapsule(seconds);
    this.#draw();
  }

  #moveCapsule(seconds) {
    this.#speed += 26 * seconds;
    this.#y += this.#speed * seconds;
    if (this.#y > REST_Y) {
      this.#y = REST_Y;
      if (this.#speed > 3) this.#squash = Math.min(0.42, this.#speed * 0.035);
      this.#speed = this.#speed > 3 ? -this.#speed * 0.42 : 0;
      if (!this.#hasLanded && this.#age > FALL * 0.5) { this.#hasLanded = true; this.#tell.land(); }
      this.#spin *= 0.4;
    }
    this.#angle += this.#spin * seconds;
    this.#spin *= Math.exp(-2.4 * seconds);
    this.#angle *= Math.exp(-3.4 * seconds);
    this.#x = Math.sin(this.#age * 1.3) * 0.12 * this.#hits;
    this.#squash *= Math.exp(-6 * seconds);
    if ((this.#blink -= seconds) < -0.12) this.#blink = between(0.9, 3);
    this.#gap += ((this.#quiet > 1.1 && this.#quiet % 2.4 < 1.3 ? 1 : 0) - this.#gap) * Math.min(1, 9 * seconds);
    this.#quiet += seconds;
    if (this.#quiet > BORED && this.#hasLanded) { this.#quiet = 0.6; this.#speed = -4.5; this.#spin = between(-3, 3); this.#tell.bored(); }
  }

  #draw() {
    const ctx = this.#ctx;
    ctx.setTransform(PIXELS, 0, 0, PIXELS, -VIEW.left * PIXELS, -VIEW.top * PIXELS);
    ctx.clearRect(VIEW.left, VIEW.top, VIEW.width, VIEW.height);
    const { friend, quality } = this.#prize;
    if (this.#isOpen) {
      if (friend.rarity !== 'common') glow(ctx, 0, -1.05, 2.4, RARITY_LIGHT[friend.rarity], 0.5 + 0.12 * Math.sin(this.#age * 5));
      for (const puppet of this.puppets) puppet.draw(ctx);
    } else {
      const part = this.#hits / this.needed;
      const shiver = part * 0.05 * (this.#quiet < 1.2 ? 1 : 0.3);
      ctx.save();
      ctx.translate(this.#x + Math.sin(this.#age * 71) * shiver, this.#y + Math.sin(this.#age * 57) * shiver);
      ctx.translate(0, 1.2); ctx.rotate(this.#angle * 0.6); ctx.scale(1 + this.#squash, 1 - this.#squash); ctx.translate(0, -1.2);
      const isTold = this.#hits >= HITS.common || (this.#hits > 1 && friend.rarity !== 'common');
      drawCapsule(ctx, { kind: quality, cracks: this.#hits, light: RARITY_LIGHT[isTold ? friend.rarity : 'common'], strength: this.#hits ? 0.25 + part * 0.75 : 0, gap: this.#gap, glance: [Math.sin(this.#age * 1.7), Math.sin(this.#age * 1.1) * 0.6], isBlinking: this.#blink < 0, isScared: this.#quiet < 0.7 && this.#hits > 0 });
      ctx.restore();
    }
    for (const bit of this.#bits) this.#drawBit(ctx, bit);
    if (this.#flash) drawProp(ctx, { kind: 'flash', y: -1.05, size: 0.85, alpha: this.#flash });
  }

  #drawBit(ctx, { half, x, y, angle, size, color, isStar, age, life }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = Math.min(1, (1 - age / life) * 2.5);
    if (half) drawHalf(ctx, this.#prize.quality, half);
    else if (isStar) { ctx.fillStyle = color; ctx.fill(star(0, 0, size * 1.6)); }
    else { ctx.fillStyle = color; ctx.fillRect(-size, -size * 0.55, size * 2, size * 1.1); }
    ctx.restore();
  }
}
