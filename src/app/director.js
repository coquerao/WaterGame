/**
 * Listens to a round and turns every event into sound, light, words and shaking.
 * One entry per event; an event without an entry simply goes unnoticed.
 */
import { BLAST_WORDS, BOSS_WORDS, CHAIN_WORDS, CHALLENGE_WORDS, COMBO_WORDS, KNOCKS, NEAR_MISS, POWER_WORDS } from '../content/words.js';
import { TAUNTS } from '../content/jokes.js';
import { digits } from '../ui/dom.js';
import { ringColor, rgb } from '../view/colors.js';
import { powerColor } from '../view/power-look.js';
import { SIDES } from '../rules/water.js';
import { TANK } from '../rules/tuning.js';
import { pick } from './pick.js';

const WHITE = [1, 1, 1];
const GOLD = [1, 0.78, 0.2];
const RED = [1, 0.3, 0.25];
const PARTY = ['#ff3b4e', '#ffc91f', '#2f9bff', '#35d15f', '#ff62b8'].map(rgb);
const PARTY_AT = 3;             // combo
const BOSS_VOICE = { duck: 'duckWarn', octopus: 'octopusWarn', crab: 'crabWarn', drain: 'drainWarn', angler: 'anglerWarn' };

export class Director {
  freeze = 0;                    // seconds the world stands still after a big hit
  #band; #screen; #camera; #callouts; #buzz; #round = null; #isQuiet = false; #seconds = 0; #bubbleDue = 0; #commentator; #tauntRest = 0; #listener = () => {};

  /** @param commentator see commentator.js; the film studio has none */
  constructor({ band, screen, camera, callouts, buzz, commentator = null }) {
    this.#commentator = commentator;
    this.#band = band;
    this.#screen = screen;
    this.#camera = camera;
    this.#callouts = callouts;
    this.#buzz = buzz;
  }

  /** @param listener (event): somebody who only counts */
  set listener(listener) { this.#listener = listener; }

  /** @param isQuiet the toy plays by itself behind the menu: no sounds, no words */
  begin(round, { isQuiet = false } = {}) {
    this.#round = round;
    this.#isQuiet = isQuiet;
    this.freeze = 0;
    this.#screen.tank.begin();
    if (!isQuiet) { this.#band.intensity = 2; this.#band.isLate = false; this.#commentator?.begin(); }
  }

  take(round) { this.#round = round; }

  /** Call it every frame, after the round moved. */
  frame(seconds) {
    for (const event of this.#round.takeEvents()) {
      this.#listener(event);
      EVENTS[event.name]?.(this, event);
      if (!this.#isQuiet && !this.#callouts.isCoaching) this.#commentator?.hear(event, this.#round);
    }
    if (!this.#isQuiet) this.#commentator?.frame(seconds, this.#round);
    this.#tauntRest -= seconds;
    this.#seconds += seconds;
    this.freeze = Math.max(0, this.freeze - seconds);
    this.#breathe(seconds);
  }

  get sparks() { return this.#screen.tank.sparks; }
  get round() { return this.#round; }
  sound(name, options) { if (!this.#isQuiet) this.#band.effect(name, options); }
  /** The old toy never shouts. */
  say(text, options) { if (!this.#isQuiet && !this.#round.isZen) this.#callouts.big(text, options); }
  note(text, x, y, kind) { if (!this.#isQuiet) this.#callouts.small(text, x, y, kind); }
  buzz(pattern) { if (!this.#isQuiet) this.#buzz(pattern); }
  light(peg, strength) { this.#screen.tank.light(peg, strength); }
  stop(seconds) { if (!this.#isQuiet) this.freeze = Math.max(this.freeze, seconds); }
  wave(x, y, strength) { this.#camera.wave(x, y, strength); }
  /** The whole picture jumps, as if the toy had a recoil. */
  kick(x, y) { if (!this.#isQuiet) this.#camera.kick(x, y); }
  jolt(strength) { if (!this.#isQuiet) this.#camera.jolt(strength); }
  blink(strength) { if (!this.#isQuiet) this.#camera.blink(strength); }
  music(change) { if (!this.#isQuiet) Object.assign(this.#band, change); }

  drop() { if (!this.#isQuiet) this.#band.drop(); }

  /** A boss shouts, now and then. */
  taunt({ id, x, y }) {
    if (this.#tauntRest > 0) return;
    this.#tauntRest = 7;
    this.note(pick(TAUNTS[id]), x, y + 3, 'speech');
  }

  /** A splash of light and rings of water: small for a bump, big for a boss. */
  splash(x, y, color, size = 1) {
    this.sparks.burst({ x, y, count: Math.round(12 * size), color: [color, WHITE], speed: 6 + 3 * size, size: 0.16 + 0.07 * size, life: 0.5 + 0.12 * size });
    this.sparks.wave({ x, y, color, size: 0.3, grow: 6 + 5 * size, life: 0.42 + 0.08 * size });
  }

  confetti(x, y, count = 40) { this.sparks.burst({ x, y, count, color: PARTY, kind: 'confetti', speed: 13, size: 0.13, life: 2.2, fall: 5, stretch: 0.6, drag: 2.4 }); }

  /** Bubbles from the nozzles, a few from everywhere, trails behind golden rings. */
  #breathe(seconds) {
    this.#bubbleDue -= seconds;
    if (this.#bubbleDue <= 0) {
      this.#bubbleDue = 0.14;
      this.sparks.bubble(TANK.left + Math.random() * 10, 0.4, { size: 0.03 + Math.random() * 0.06, life: 7 });
      for (const ring of this.#round.freeRings) if (ring.kind === 'gold') this.sparks.add({ kind: 'star', x: ring.x + Math.random() - 0.5, y: ring.y + Math.random() * 0.6 - 0.3, size: 0.24, color: GOLD, life: 0.5, spin: 4 });
      if (this.#round.score.inFever) this.confetti(Math.random() * 9 - 4.5, 15, 3);
    }
    for (const { x, lean, power, age, width, isBlast } of this.#round.water.puffs) {
      if (age > (isBlast ? 0.3 : 0.12)) continue;
      for (let i = 0; i < (isBlast ? 4 : 2); i++) this.sparks.bubble(x + lean + (Math.random() - 0.5) * 0.9 * width, 0.5 + Math.random() * 1.2, { vy: 14 * power, size: 0.05 + Math.random() * 0.13 });
      this.sparks.add({ kind: 'foam', x: x + (Math.random() - 0.5) * 0.6, y: 0.8, vx: lean * 20, vy: 17 * power, size: 0.5, grow: 2.4, color: WHITE, alpha: 0.4 * power, life: 0.42, drag: 2 });
    }
  }
}

const EVENTS = {
  pump(d, { side, power }) {
    d.sound('squeak', { power });
    d.buzz(12);
    d.jolt(0.16 * power);
    d.kick(-SIDES[side] * 0.25, 0.5 * power);
    d.sparks.burst({ x: SIDES[side] * TANK.nozzleX, y: 0.5, count: 6, color: WHITE, kind: 'foam', speed: 5, size: 0.4, life: 0.35, spread: 1.6 });
  },
  charging(d) { d.sound('charge'); },
  charged(d, { side }) { d.sound('charged'); d.buzz(18); d.sparks.wave({ x: SIDES[side] * TANK.nozzleX, y: 1, color: GOLD, size: 0.4, grow: 9, life: 0.35 }); },
  blast(d, { side, charge }) {
    const x = SIDES[side] * TANK.nozzleX;
    d.sound('blast', { charge });
    d.buzz([35, 20, 60]);
    d.jolt(0.35 + 0.3 * charge);
    d.kick(-SIDES[side] * 0.8, 1.2 + charge);
    d.wave(x, 0.5, 0.7 + 0.7 * charge);
    d.sparks.burst({ x, y: 0.8, count: 22, color: [WHITE, [0.5, 0.95, 1], GOLD], speed: 19, size: 0.2, life: 0.55, spread: 1.1 });
    d.sparks.burst({ x: x * 0.5, y: 14.8, count: 9, color: WHITE, kind: 'foam', speed: 12, size: 0.5, life: 0.5, aim: -Math.PI / 2, spread: 2.8 });
    if (charge === 1 && Math.random() < 0.35) d.note(pick(BLAST_WORDS), x * 0.7, 5, 'gold');
  },

  // the shooting gallery
  shot(d, { thing, chain, points }) {
    const color = pick(PARTY);
    d.sound('shot', { chain });
    d.buzz(8);
    d.jolt(0.1);
    d.sparks.burst({ x: thing.x, y: thing.y, count: 10, color: [color, WHITE], speed: 11, size: 0.2, life: 0.45 });
    d.sparks.wave({ x: thing.x, y: thing.y, color, size: 0.3, grow: 11, life: 0.3, alpha: 0.9 });
    d.note(chain > 2 ? `${chain}x! +${digits(points)}` : `+${digits(points)}`, thing.x, thing.y, chain > 4 ? 'pink' : 'blue');
    if (chain === 5 || chain === 10) d.say(CHAIN_WORDS[chain], { kind: 'pink', seconds: 0.8, isAside: true, line: `${chain} hits in a row` });
  },
  crack(d, { thing }) { d.sound('crackle'); d.jolt(0.2); d.splash(thing.x, thing.y, GOLD, 0.6); },
  burst(d, { thing, points }) {
    d.sound('boom');
    d.stop(0.05);
    d.buzz([50, 20, 50]);
    d.jolt(0.65);
    d.wave(thing.x, thing.y, 1.4);
    d.splash(thing.x, thing.y, [1, 0.5, 0.1], 3);
    d.sparks.burst({ x: thing.x, y: thing.y, count: 26, color: [[1, 0.85, 0.3], [1, 0.4, 0.1]], kind: 'star', speed: 17, size: 0.4, life: 0.8 });
    d.note(`BOOM! +${digits(points)}`, thing.x, thing.y + 0.8, 'red');
  },
  treasure(d, { thing, points }) {
    d.sound('treasure');
    d.jolt(0.4);
    d.wave(thing.x, thing.y, 1);
    d.sparks.burst({ x: thing.x, y: thing.y, count: 40, color: [GOLD, [1, 0.95, 0.6]], kind: 'star', speed: 14, size: 0.34, life: 1.1, fall: 9 });
    d.confetti(thing.x, thing.y, 30);
    d.note(`Treasure! +${digits(points)}`, thing.x, thing.y + 0.8, 'gold');
  },
  nudge(d, { side }) { d.sound('nudge'); d.jolt(0.55); d.buzz(35); d.note('Slap!', side * 3, 8, 'blue'); },
  'ring-in': (d) => d.sound('ringIn'),
  wall: (d) => d.sound('wall'),
  floor: (d) => d.sound('floor'),
  tip(d, { ring, peg }) { d.sound('tip'); d.sparks.burst({ x: ring.x, y: peg.tip, count: 4, color: WHITE, speed: 3, size: 0.1, life: 0.3 }); },
  'near-miss'(d, { peg }) { if (Math.random() < 0.55) { d.sound('nearMiss'); d.note(pick(NEAR_MISS), peg.x, peg.tip + 0.4, 'soft'); } },
  bump(d, { bumper, ring, points }) {
    d.sound('bump');
    d.jolt(0.16);
    d.buzz(10);
    d.splash(bumper.x, bumper.y, [1, 0.5, 0.75], 0.7);
    d.wave(bumper.x, bumper.y, 0.35);
    if (points && ring) d.note(digits(points), bumper.x, bumper.y + 0.6, 'pink');
  },
  scored(d, { ring, peg, points, combo, isMatch }) {
    const color = ringColor(ring.color);
    d.sound('hook', { combo, isMatch });
    d.buzz(isMatch ? [15, 30, 25] : 22);
    d.light(peg, isMatch ? 1.2 : 0.7);
    if (peg.cup) d.sparks.burst({ x: peg.x, y: peg.tip + 0.3, count: 9, color: [GOLD, WHITE], speed: 7, size: 0.13, life: 0.5, spread: 2 }); // upwards: nobody may miss the face of a gorilla
    else d.splash(peg.x, peg.tip - 0.3, color, isMatch ? 1.3 : 0.9);
    d.sparks.burst({ x: peg.x, y: peg.tip, count: isMatch ? 9 : 4, color: [GOLD, color], kind: 'star', speed: 5, size: 0.3, life: 0.7 });
    d.wave(peg.x, peg.tip, 0.4 + combo * 0.06);
    d.jolt(0.12 + combo * 0.03);
    d.note(`+${digits(points)}`, peg.x, peg.tip + 0.5, isMatch ? 'gold' : '');
    if (combo === PARTY_AT) d.music({ intensity: 3 }); // the whole band joins in
    if (combo > 2) d.say(COMBO_WORDS[combo], { kind: combo > 5 ? 'pink' : 'gold', seconds: 0.95, isAside: true, line: `combo x${combo}` });
  },
  'peg-full'(d, { peg, points }) {
    d.sound('pegFull');
    d.light(peg, 2);
    d.confetti(peg.x, peg.tip, 24);
    d.note(`Full! +${digits(points)}`, peg.x, peg.tip + 1.4, 'gold');
  },
  extra(d, { peg, points }) { d.sound('coin'); d.note(`Bonus! +${digits(points)}`, peg.x, peg.tip + 0.6, 'blue'); },
  knock(d, { ring, peg }) { d.sound('wall'); d.light(peg, 0.5); if (Math.random() < 0.4) d.note(pick(KNOCKS), peg.x, peg.tip + 0.8, 'soft'); d.sparks.burst({ x: ring.x, y: peg.tip, count: 4, color: WHITE, speed: 3, size: 0.1, life: 0.3 }); },
  'extra-gone'(d, { ring }) { d.sound('star'); d.sparks.burst({ x: ring.x, y: ring.y, count: 12, color: [GOLD, WHITE], kind: 'star', speed: 5, size: 0.26, life: 0.6 }); },
  change(d, { ring }) { d.sound('bubble'); d.sparks.burst({ x: ring.x, y: ring.y, count: 8, color: WHITE, kind: 'foam', speed: 4, size: 0.4, life: 0.4 }); },
  'combo-lost': (d) => { d.sound('comboLost'); d.music({ intensity: d.round.boss?.isAngry ? 3 : 2 }); },
  hiccup(d, { x }) { d.sound('hiccup'); d.note('hic!', x, 3, 'pink'); d.jolt(0.14); d.sparks.burst({ x, y: 0.7, count: 6, color: WHITE, kind: 'foam', speed: 5, size: 0.4, life: 0.35, spread: 1.6 }); },
  honk(d, { thing }) { d.sound('honk'); d.jolt(0.12); d.splash(thing.x, thing.y, GOLD, 0.7); d.note(pick(['HONK!', 'Rude!', 'Quack!', 'Mum!', 'Ow!']), thing.x, thing.y + 0.5, 'gold'); },
  pop(d, { ring }) { d.sound('pop'); d.jolt(0.3); d.buzz(45); d.splash(ring.x, ring.y, ringColor(ring.color), 1.2); d.note('-3 s', ring.x, ring.y, 'red'); },
  mine(d, { thing }) { d.splash(thing.x, thing.y, [0.75, 0.35, 1], 1.4); d.wave(thing.x, thing.y, 0.7); },
  'mine-burst'(d, { thing, points }) { d.sound('shot', { chain: 1 }); d.sound('crackle'); d.splash(thing.x, thing.y, [0.75, 0.35, 1], 1.3); if (points) d.note(`Got him! +${digits(points)}`, thing.x, thing.y + 0.4, 'pink'); },
  trapped: (d) => d.sound('twins'),
  fish(d, { thing, points }) { d.sound('fish'); d.splash(thing.x, thing.y, [0.4, 0.95, 1], 0.7); d.note(`+${digits(points)}`, thing.x, thing.y, 'blue'); },

  'power-got'(d, { thing, power }) { d.sound('powerGot'); d.splash(thing.x, thing.y, rgb(powerColor(power)), 1.2); d.note(`${POWER_WORDS[power].name}!`, thing.x, thing.y + 0.6, 'gold'); },
  power(d, { power }) {
    d.sound(power);
    d.buzz([20, 30, 60]);
    d.jolt(power === 'thunder' ? 0.9 : 0.4);
    d.wave(0, 1, 1);
    d.say(`${POWER_WORDS[power].name}!`, { kind: 'blue', seconds: 1.2, isAside: true, line: POWER_WORDS[power].line });
    if (power === 'thunder') {
      d.blink(0.5);
      for (const x of [-3, 0, 3]) d.sparks.add({ kind: 'bolt', x, y: 8, size: 0.55, stretch: 15, color: [1, 0.95, 0.5], life: 0.38, drag: 0 });
    }
    if (power === 'slow') d.music({ intensity: 1 });
  },
  'power-end': (d, { power }) => { d.sound('powerEnd'); if (power === 'slow') d.music({ intensity: 2 }); },
  challenge(d, { id }) { d.sound('challenge'); d.say(CHALLENGE_WORDS[id].name, { kind: 'pink', line: CHALLENGE_WORDS[id].ask }); d.music({ intensity: 3 }); },
  'challenge-won'(d, { points }) { d.sound('challengeWon'); d.confetti(0, 9, 60); d.jolt(0.35); d.say('Brilliant!', { line: `+${digits(points)} and 5 seconds` }); },
  'challenge-lost': (d) => { d.sound('challengeLost'); d.note('Too late!', 0, 11, 'soft'); },
  fever(d) {
    d.sound('fever');
    d.buzz([30, 40, 30, 40, 120]);
    d.jolt(0.6);
    d.blink(0.35);
    d.wave(0, 7.5, 1.3);
    d.confetti(0, 8, 80);
    d.say('Multi-ring!', { kind: 'pink', seconds: 2, line: 'Time stops. Points double. GO!' });
    d.music({ isWild: true });
  },
  'fever-end': (d) => d.music({ isWild: false, intensity: 2 }),

  'boss-warn'(d, { boss }) { d.sound(BOSS_VOICE[boss.id]); d.note('!', boss.x, boss.y + 3.4, 'red alarm'); d.taunt(boss); },
  'boss-attack'(d, { boss, attack }) {
    if (attack === 'burp') { d.sound('burp'); d.note('Buuurp', boss.x, boss.y + 2.5, 'gold'); return; }
    d.sound('bossAttack');
    d.jolt(0.32);
    d.wave(boss.x, boss.y, 0.7);
  },
  'boss-hit'(d, { boss, amount, x, y }) {
    d.sound('bossHit');
    d.jolt(amount > 5 ? 0.5 : 0.18);
    d.splash(x, y, RED, amount > 5 ? 2 : 0.8);
    d.note(`-${Math.round(amount)}`, x, y + 0.7, amount > 5 ? 'red' : '');
    if (amount > 5) d.wave(boss.x, boss.y, 0.9);
  },
  boom(d, { peg }) {
    d.sound('boom');
    d.stop(0.09);
    d.blink(0.3);
    d.buzz(70);
    d.jolt(0.7);
    d.splash(peg.x, peg.tip, GOLD, 2.6);
    d.wave(peg.x, peg.tip, 1.2);
  },
  'boss-angry'(d, { boss }) { d.sound('bossAngry'); d.say('Uh-oh', { kind: 'red', seconds: 1.7, line: BOSS_WORDS[boss.id].angry }); d.jolt(0.7); d.music({ intensity: 3 }); },
  'boss-down'(d, { boss }) {
    d.sound('bossDown');
    d.stop(0.14);
    d.blink(0.55);
    d.buzz([60, 40, 60, 40, 200]);
    d.jolt(1);
    for (let i = 0; i < 6; i++) d.splash(boss.x + (Math.random() - 0.5) * 3.5, boss.y + (Math.random() - 0.5) * 3.5, pick(PARTY), 2.2);
    d.wave(boss.x, boss.y, 1.6);
    d.confetti(boss.x, boss.y, 110);
  },
  swallow: (d) => d.sound('swallow'),
  bite: (d) => d.sound('swallow'),

  go(d) {
    d.drop();
    d.sound('go');
    d.say('GO!', { kind: 'blue', seconds: 0.8 });
    d.jolt(0.5);
    d.wave(0, 7.5, 1.3);
    d.music({ intensity: 2 });
  },
  tick(d, { left }) { d.sound('tick', { left }); d.music({ isLate: true }); },
  buzzer(d) { d.sound('buzzer'); d.say('Last chance!', { kind: 'red', line: 'Hook one now!' }); d.jolt(0.3); },
  saved(d) { d.music({ isLate: false }); d.sound('saved'); d.say('Saved!', { kind: 'gold', seconds: 1.1 }); },
  drama: (d) => d.sound('drama'),
  won(d) { d.stop(0.1); d.confetti(-3, 3, 70); d.confetti(3, 3, 70); d.wave(0, 7.5, 1.6); d.buzz([40, 40, 40, 40, 140]); },
};
