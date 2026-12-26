/**
 * One round in one tank, from the first splash to the last ring. It knows nothing about pictures or sound:
 * whatever happens is told as an event, and the rest of the game listens (`takeEvents`).
 */
import { makeBoss } from './bosses/index.js';
import { Dice } from './dice.js';
import { Ball } from './balls.js';
import { POWERS } from './powers.js';
import { Ring } from './rings.js';
import { Score } from './score.js';
import { Surprises } from './surprises.js';
import { keepApart } from './swimmer.js';
import { Table } from './table.js';
import { PERKS, perkOf } from './perks.js';
import { makeThing, stepThing } from './things.js';
import { CLOCK, DAMAGE, MERCY, NUDGE, SCORE, STEP, TANK } from './tuning.js';
import { Water } from './water.js';
import { Waves } from './waves.js';
import { clamp } from './maths.js';

const RESPAWN = 0.7;
const EXTRA_STAYS = 0.6;       // seconds something sits on top of a full target
const CHUTE = 4.28;
const QUIET = 4;               // seconds without a challenge when new targets come
const NEXT_WAVE = 0.8;         // seconds to enjoy a full wave
const DRAMA_HEIGHT = 1.3;

export class Round {
  water = new Water();
  score = new Score();
  rings = []; pegs = []; bumpers = []; things = [];
  phase = 'ready';             // ready, play, buzzer, won, lost
  seconds = 0;
  pace = 1; isRainbow = false; // changed by powers
  isEndless = false;           // the clock stands still; only for testing
  isSwapped = false;           // changed by a challenge: left is right
  power = null; active = null; // the power in the middle button, and the one at work { id, left, seconds }
  bite = 1; thickSkin = 0; patience = 0; // friends change these, see perks.js
  drama = 0;                   // 0..1: how close the ring is that decides everything
  #events = []; #everyStep = new Set(); #time = 0; #phaseLeft = CLOCK.ready;
  #ringsDue = []; #surprises = new Surprises(this); #nudgeRest = 0; #isTurning = false;

  /** @param stage see content/stages.js @param seconds on the clock @param most what bonuses may fill it up to @param help how often this tank was lost before
   * @param friend { species, level } who helps, see perks.js */
  constructor(stage, { seed = 1, seconds = stage.seconds, most = seconds, help = 0, friend = null } = {}) {
    const mercy = Math.min(MERCY.most, help);
    this.stage = stage;
    this.dice = new Dice(seed);
    this.waves = new Waves(stage);
    this.pegs = [...this.waves.now]; // the targets of this wave, or what the boss carries
    this.bumpers = (stage.bumpers ?? []).map((bumper) => ({ ...bumper }));
    this.table = new Table(stage.table);
    this.assist = (stage.assist ?? 1) + mercy * MERCY.assist;
    this.gift = Math.round(seconds * mercy * MERCY.time); // extra seconds
    this.boss = stage.boss ? makeBoss({ ...stage.boss, health: Math.round(stage.boss.health * (1 - mercy * MERCY.health)) }) : null;
    if (this.boss) this.pegs.push(...this.boss.pegs);
    this.goal = this.waves.total;
    this.clock = seconds + this.gift;
    this.fullClock = most + this.gift;
    for (let i = 0; i < stage.rings; i++) this.#ringsDue.push(0.15 + i * 0.16);
    if (friend) PERKS[friend.species].help?.(this, perkOf(friend));
  }

  /** Everything that must be drawn: also what is sinking away. */
  get targets() { return [...this.waves.leaving, ...this.pegs]; }
  get challenge() { return this.#surprises.challenge; }
  startChallenge(id) { this.#surprises.start(id); }
  get isZen() { return Boolean(this.stage.isZen); }
  get isPlaying() { return this.phase === 'play' || this.phase === 'buzzer'; }
  get isOver() { return this.phase === 'won' || this.phase === 'lost'; }
  get freeRings() { return this.rings.filter((ring) => ring.isFree); }
  /** How many rings still have to be hooked in this wave, and in the whole tank. */
  get leftNow() { return this.pegs.reduce((sum, peg) => sum + (peg.isBoss ? 0 : peg.holds - peg.rings.length), 0); }
  get left() { return this.leftNow + this.waves.later; }

  // --- what the player does

  pump(pressed) {
    const side = this.sideOf(pressed);
    const power = this.water.pump(side);
    this.tell('pump', { side, power });
  }

  /** Which jet a button really moves. */
  sideOf(button) { return this.isSwapped ? { left: 'right', right: 'left' }[button] : button; }

  usePower() {
    if (!this.power || !this.isPlaying) return false;
    const id = this.power;
    this.power = null;
    this.#endPower();
    const { seconds, begin } = POWERS[id];
    if (seconds) this.active = { id, left: seconds, seconds };
    begin?.(this);
    this.tell('power', { power: id });
    return true;
  }

  /** A slap on the side of the toy. */
  nudge(side) {
    if (this.#nudgeRest > 0) return false;
    this.#nudgeRest = NUDGE.rest;
    for (const ring of this.freeRings) ring.push(side * NUDGE.push, NUDGE.lift);
    this.tell('nudge', { side });
    return true;
  }

  // --- time

  /** @param seconds since the last picture; the rules cut it into equal steps */
  advance(seconds) {
    this.#time += seconds;
    while (this.#time >= STEP) {
      this.#time -= STEP;
      this.#step(STEP);
    }
  }

  takeEvents() { return this.#events.splice(0); }

  tell(name, data = {}) {
    const event = { name, ...data };
    this.#events.push(event);
    if (name === 'hook') this.#hook(data);
    if (name === 'bump' && data.ring) data.bumper.hitAt = this.seconds;
    this.table.hear(name, event, this);
    this.challenge?.hear(name, data);
  }

  #step(realSeconds) {
    const seconds = realSeconds * this.pace;
    this.seconds += seconds;
    this.#nudgeRest -= realSeconds;
    this.water.step(realSeconds);
    for (const act of this.#everyStep) act(this.seconds, seconds);
    this.#keepTime(realSeconds);
    this.#dropRings(seconds);
    for (const peg of this.pegs) if (!peg.isBoss) peg.step(seconds);
    this.waves.step(seconds);
    this.boss?.step(seconds, this);
    this.table.step(seconds, this);
    this.#moveRings(seconds);
    this.things = this.things.filter((thing) => stepThing(thing, seconds, this));
    this.rings = this.rings.filter(({ state }) => state !== 'gone');
    if (this.phase === 'play' && !this.isZen) this.#surprises.step(seconds, this.#isTurning);
    this.#runPower(realSeconds);
    const change = this.score.step(seconds);
    if (change) this.tell(change);
    if (this.isPlaying) this.#judge();
    this.#feelDrama(realSeconds);
  }

  #keepTime(seconds) {
    this.#phaseLeft -= seconds;
    if (this.phase === 'ready' && this.#phaseLeft <= 0) {
      this.phase = 'play';
      this.tell('go');
    } else if (this.phase === 'play' && !this.isZen && !this.isEndless && !this.score.inFever) {
      const before = this.clock;
      this.clock = Math.max(0, this.clock - seconds);
      if (this.clock < 10 && Math.ceil(before) !== Math.ceil(this.clock)) this.tell('tick', { left: Math.ceil(this.clock) });
      if (!this.clock) {
        this.phase = 'buzzer';
        this.#phaseLeft = CLOCK.buzzer;
        this.tell('buzzer');
      }
    }
  }

  #judge() {
    if (this.boss ? this.boss.isBeaten : this.left <= 0) this.#finish('won');
    else if (!this.boss && !this.leftNow && !this.#isTurning) this.#turnWave();
    else if (this.phase === 'buzzer' && this.clock > 0) { // a hook in the last moment buys time
      this.phase = 'play';
      this.tell('saved');
    } else if (this.phase === 'buzzer' && this.#phaseLeft <= 0) this.#finish('lost');
  }

  /** This wave is full: the next one rises, and whatever still swims turns into what it needs. */
  #turnWave() {
    this.#isTurning = true;
    this.addTime(CLOCK.waveBonus);
    this.tell('wave-full');
    this.after(NEXT_WAVE, () => {
      const before = new Set(this.pegs.map(({ takes }) => takes));
      this.pegs = [...this.waves.next()];
      this.#isTurning = false;
      this.tell('wave', { number: this.waves.index + 1, count: this.waves.count, isLast: this.waves.isLast, news: this.pegs.find(({ takes }) => !before.has(takes)) ?? null });
      this.#changeUseless();
      this.#surprises.wait(QUIET);
    });
  }

  #finish(phase) {
    this.phase = phase;
    this.#surprises.stop();
    this.#endPower();
    if (phase === 'won' && !this.isZen) this.tell('time-bonus', { points: this.score.add((Math.floor(this.clock) * 200) / this.score.multiplier) });
    this.tell(phase);
  }

  addTime(seconds) { this.clock = Math.min(this.fullClock, this.clock + seconds); }

  /** Ends the round at once: 'won' or 'lost'. */
  end(phase) { if (!this.isOver) this.#finish(phase); }

  // --- rings

  /** Adds a ring, or whatever else is missing in this tank. */
  addRing({ x, y, color, kind, toss, ...rest }) {
    const wanted = this.#wanted();
    const place = { x: clamp(x, TANK.left + 0.8, TANK.right - 0.8), y, kind, color: color ?? wanted.color, toss: toss ?? wanted.toss, twist: this.dice.chance(0.5) ? 1 : -1 };
    const ring = place.toss === 'ring' ? new Ring(place) : new Ball(place);
    Object.assign(ring, rest);
    this.rings.push(ring);
    this.tell('ring-in', { ring });
    return ring;
  }

  popRing(ring) {
    ring.state = 'gone';
    this.score.breakCombo();
    this.clock = Math.max(0, this.clock - (this.isPlaying && !this.isEndless && !this.score.inFever ? Math.max(0, CLOCK.minePenalty - this.thickSkin) : 0));
    this.tell('pop', { ring });
    this.#replaceRing();
  }

  #replaceRing() {
    const needed = this.#needed();
    const coming = this.freeRings.filter(({ toss }) => needed.has(toss)).length + this.#ringsDue.length;
    if (coming < this.stage.rings && !this.isOver) this.#ringsDue.push(RESPAWN);
  }

  #dropRings(seconds) {
    if (this.#isTurning) return;
    this.#ringsDue = this.#ringsDue.map((due) => due - seconds);
    const now = this.#ringsDue.filter((due) => due <= 0).length;
    this.#ringsDue = this.#ringsDue.filter((due) => due > 0);
    for (let i = 0; i < now; i++) { // through a chute in the corner, so no ring falls on a peg by itself
      const side = this.dice.chance(0.5) ? 1 : -1;
      this.addRing({ x: side * CHUTE, y: TANK.top - 0.7 }).push(0, -4);
    }
  }

  /** What the targets that are not done yet take. */
  #needed() { return new Set(this.pegs.filter(({ isDone, isBoss }) => isBoss || !isDone).map(({ takes }) => takes)); }

  /** Nobody waits for ducklings any more? Then the ones that are left turn into something useful, right where they swim. */
  #changeUseless() {
    const needed = this.#needed();
    if (!needed.size) return;
    for (const old of this.freeRings) {
      if (needed.has(old.toss)) continue;
      old.state = 'gone';
      const ring = this.addRing({ x: old.x, y: old.y, ...(old.kind === 'gold' && { kind: 'gold', color: 'gold' }) });
      ring.push(old.vx, old.vy);
      this.tell('change', { ring, old });
    }
  }

  /** What some open target is waiting for, mostly in its colour. The kind that swims least comes first. */
  #wanted() {
    const open = this.pegs.filter(({ isDone, isBoss }) => isBoss || !isDone);
    if (!open.length) return { toss: 'ring', color: this.dice.pick(this.stage.colors) };
    const swimming = (toss) => this.rings.filter((ring) => ring.isFree && ring.toss === toss).length;
    const rare = Math.min(...open.map(({ takes }) => swimming(takes)));
    const target = this.dice.pick(open.filter(({ takes }) => swimming(takes) === rare));
    const color = target.color && this.dice.chance(0.75) ? target.color : this.dice.pick(this.stage.colors);
    return { toss: target.takes, color };
  }

  #moveRings(seconds) {
    const world = { water: this.water, targets: this.phase === 'ready' ? [] : this.pegs, bumpers: this.bumpers, table: this.table, assist: this.assist, tell: (name, data) => this.#ringEvent(name, data) };
    const free = this.freeRings;
    keepApart(free, seconds);
    for (const ring of this.rings) {
      if (ring.state === 'hooked') {
        ring.settle(seconds);
        if (ring.peg.isGone || (ring.peg.shows === false && ring.depth < 0.12)) ring.state = 'gone'; // it counts, but it is inside now
      }
      else ring.step(seconds, world);
      if (ring.isFree && this.boss && !this.boss.isBeaten && this.boss.isBonkedBy(ring)) this.hurtBoss(DAMAGE.bonk * (this.boss.mood === 'dizzy' ? 3 : 1), ring);
    }
  }

  #ringEvent(name, data) {
    if (name === 'bump') this.tell(name, { ...data, points: this.isPlaying ? this.score.bump() : 0 });
    else this.tell(name, data);
  }

  #hook({ ring, peg, isClean }) {
    if (peg.isDone) {
      this.#hookExtra(ring, peg);
      return;
    }
    const isMatch = this.isRainbow || (peg.color !== null && peg.color === ring.color) || ring.kind === 'gold';
    const result = this.score.hook({ isMatch, isGold: ring.kind === 'gold', bonus: isClean ? SCORE.clean : 1 });
    peg.add(ring);
    this.addTime(CLOCK.hookBonus);
    this.tell('scored', { ring, peg, isClean, ...result });
    if (peg.isBoss) this.#hookBoss(ring, peg);
    else if (peg.isDone) {
      this.tell('peg-full', { peg, points: this.score.add(SCORE.stack) });
      this.#changeUseless();
    }
    this.#replaceRing();
  }

  /** The target is full, but there is always room for one more: it sits on top for a moment, pays a bonus and turns into stardust. */
  #hookExtra(ring, peg) {
    ring.hookOn(peg, peg.holds + peg.extras++);
    this.tell('extra', { ring, peg, points: this.score.bump(SCORE.extra) });
    this.after(EXTRA_STAYS, () => {
      peg.extras--;
      ring.state = 'gone';
      this.tell('extra-gone', { ring, peg });
    });
    this.#replaceRing();
  }

  // --- bosses

  #hookBoss(ring, peg) {
    this.boss.lose?.(peg);
    this.after(0.28, () => {
      for (const used of peg.empty()) used.state = 'gone';
      this.tell('boom', { peg, ring });
      this.hurtBoss(ring.kind === 'gold' ? DAMAGE.gold : DAMAGE.hook, ring);
    });
  }

  hurtBoss(amount, at = this.boss) {
    if (!this.boss || this.boss.isBeaten || this.isOver) return;
    const wasAngry = this.boss.isAngry;
    const hurt = amount * this.bite * (this.score.inFever ? 1.5 : 1);
    this.boss.hurt(hurt);
    this.tell('boss-hit', { boss: this.boss, amount: hurt, x: at.x, y: at.y, points: this.score.add(amount * 150) });
    if (this.boss.isBeaten) this.tell('boss-down', { boss: this.boss });
    else if (this.boss.isAngry && !wasAngry) this.tell('boss-angry', { boss: this.boss });
  }

  /** Throws every ring away from one spot. */
  shove(x, y, force) {
    for (const ring of this.freeRings) {
      const distance = Math.hypot(ring.x - x, ring.y - y) || 1;
      const push = force * clamp(1.4 - distance / 9);
      ring.push(((ring.x - x) / distance) * push, Math.abs(ring.y - y) / distance * push * 0.5 + push * 0.6);
    }
    this.tell('shove', { x, y });
  }

  // --- things, powers and challenges

  addThing(kind, options) {
    const thing = makeThing(kind, options);
    this.things.push(thing);
    this.tell('thing-in', { thing });
    return thing;
  }

  takeThings(kind) {
    const taken = this.things.filter((thing) => thing.kind === kind);
    this.things = this.things.filter((thing) => thing.kind !== kind);
    return taken;
  }

  givePower(id) { this.power = id; }

  /** @param act (secondsNow, stepSeconds) @returns a function that ends it */
  everyStep(act) {
    this.#everyStep.add(act);
    return () => this.#everyStep.delete(act);
  }

  after(wait, act) {
    const end = this.everyStep((_, seconds) => {
      wait -= seconds;
      if (wait > 0) return;
      end();
      act();
    });
  }

  #runPower(seconds) {
    if (!this.active) return;
    POWERS[this.active.id].step?.(this, seconds);
    this.active.left -= seconds;
    if (this.active.left <= 0) this.#endPower();
  }

  #endPower() {
    if (!this.active) return;
    const { id } = this.active;
    this.active = null;
    POWERS[id].end?.(this);
    this.tell('power-end', { power: id });
  }

  /** The last ring is about to fall: everybody holds their breath. */
  #feelDrama(seconds) {
    const decides = this.boss ? this.boss.health <= DAMAGE.hook && !this.boss.isBeaten : this.left === 1;
    const isClose = decides && this.isPlaying && this.freeRings.some(({ aiming, y, x }) => aiming?.isOpen && y - aiming.tip < DRAMA_HEIGHT && Math.abs(x - aiming.x) < 0.8);
    const before = this.drama;
    this.drama = clamp(this.drama + (isClose ? 5 : -3) * seconds);
    if (!before && this.drama) this.tell('drama');
  }
}
