/**
 * One round in one tank, from the first splash to the last ring. It knows nothing about pictures or sound:
 * whatever happens is told as an event, and the rest of the game listens (`takeEvents`).
 */
import { Challenge, fittingChallenges } from './challenges.js';
import { makeBoss } from './bosses/index.js';
import { Dice } from './dice.js';
import { Ball } from './balls.js';
import { makeTarget } from './pegs.js';
import { POWERS, POWER_IDS } from './powers.js';
import { Ring } from './rings.js';
import { Score } from './score.js';
import { keepApart } from './crowd.js';
import { Gallery } from './gallery.js';
import { makeThing, stepThing } from './things.js';
import { Triggers } from './triggers.js';
import { CLOCK, DAMAGE, MERCY, NUDGE, SCORE, STEP, TANK } from './tuning.js';
import { Water } from './water.js';
import { clamp } from './maths.js';

const RESPAWN = 0.7;
const EXTRA_STAYS = 0.6;       // seconds something sits on top of a full target
const CHUTE = 4.28;
const FIRST_CHALLENGE = 12;
const CHALLENGE_REST = 13;
const FIRST_POWER = 8;
const POWER_REST = [11, 17];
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
  challenge = null;
  triggers = new Triggers(this);
  gallery = new Gallery(this);
  drama = 0;                   // 0..1: how close the ring is that decides everything
  #events = []; #everyStep = new Set(); #time = 0; #phaseLeft = CLOCK.ready;
  #ringsDue = []; #nextChallenge = FIRST_CHALLENGE; #nextPower = FIRST_POWER; #lastChallenge = null; #nudgeRest = 0; #mineDue = 4;

  /** @param stage see content/stages.js @param seconds on the clock @param most what bonuses may fill it up to @param help how often this tank was lost before */
  constructor(stage, { seed = 1, seconds = stage.seconds, most = seconds, help = 0 } = {}) {
    const mercy = Math.min(MERCY.most, help);
    this.stage = stage;
    this.dice = new Dice(seed);
    this.pegs = (stage.pegs ?? []).map(makeTarget);
    this.bumpers = (stage.bumpers ?? []).map((bumper) => ({ ...bumper }));
    this.assist = (stage.assist ?? 1) + mercy * MERCY.assist;
    this.gift = Math.round(seconds * mercy * MERCY.time); // extra seconds
    this.boss = stage.boss ? makeBoss({ ...stage.boss, health: Math.round(stage.boss.health * (1 - mercy * MERCY.health)) }) : null;
    if (this.boss) this.pegs.push(...this.boss.pegs);
    this.goal = this.pegs.reduce((sum, peg) => sum + (peg.isBoss ? 0 : peg.holds), 0);
    this.clock = seconds + this.gift;
    this.fullClock = most + this.gift;
    for (let i = 0; i < stage.rings; i++) this.#startRing(i);
  }

  get isZen() { return Boolean(this.stage.isZen); }
  get isPlaying() { return this.phase === 'play' || this.phase === 'buzzer'; }
  get isOver() { return this.phase === 'won' || this.phase === 'lost'; }
  get freeRings() { return this.rings.filter((ring) => ring.isFree); }
  /** How many rings still have to be hooked. */
  get left() { return this.pegs.reduce((sum, peg) => sum + (peg.isBoss ? 0 : peg.holds - peg.rings.length), 0); }

  // --- what the player does

  pump(pressed) {
    const side = this.sideOf(pressed);
    const power = this.water.pump(side);
    this.tell('pump', { side, power });
  }

  press(button) { this.triggers.press(button); }
  release(button) { this.triggers.release(button); }
  /** 0..1: how much each side holds back. */
  get charge() { return this.triggers.charge; }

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
    this.#events.push({ name, ...data });
    if (name === 'hook') this.#hook(data);
    if (name === 'bump' && data.ring) data.bumper.hitAt = this.seconds;
    this.challenge?.hear(name, data);
  }

  #step(realSeconds) {
    const seconds = realSeconds * this.pace;
    this.seconds += seconds;
    this.#nudgeRest -= realSeconds;
    this.water.step(realSeconds);
    this.triggers.step(realSeconds);
    for (const act of this.#everyStep) act(this.seconds, seconds);
    this.#keepTime(realSeconds);
    this.#dropRings(seconds);
    for (const peg of this.pegs) if (!peg.isBoss) peg.step(seconds);
    this.boss?.step(seconds, this);
    this.#moveRings(seconds);
    this.gallery.step(seconds);
    const before = this.things;
    const left = before.filter((thing) => stepThing(thing, seconds, this));
    this.things = [...left, ...this.things.filter((thing) => !before.includes(thing))]; // a boss or a chest may have added some meanwhile
    this.rings = this.rings.filter(({ state }) => state !== 'gone');
    if (this.phase === 'play') this.#surprise(seconds);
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
    else if (this.phase === 'buzzer' && this.clock > 0) { // a hook in the last moment buys time
      this.phase = 'play';
      this.tell('saved');
    } else if (this.phase === 'buzzer' && this.#phaseLeft <= 0) this.#finish('lost');
  }

  #finish(phase) {
    this.phase = phase;
    this.triggers.clear();
    this.challenge?.stop();
    this.challenge = null;
    this.#endPower();
    if (phase === 'won' && !this.isZen) this.tell('time-bonus', { points: this.score.add((Math.floor(this.clock) * 200) / this.score.multiplier) });
    this.tell(phase);
  }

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

  /** Some are there from the first moment, near the sides, so no ring falls on a peg by itself. */
  #startRing(i) {
    const side = i % 2 ? 1 : -1;
    if (i < 4) this.addRing({ x: side * this.dice.between(3.4, 4.2), y: this.dice.between(1, 8) });
    else this.#ringsDue.push((i - 3) * 0.16);
  }

  popRing(ring) {
    ring.state = 'gone';
    this.score.breakCombo();
    this.clock = Math.max(0, this.clock - (this.isPlaying && !this.isEndless && !this.score.inFever ? CLOCK.minePenalty : 0));
    this.tell('pop', { ring });
    this.#replaceRing();
  }

  #replaceRing() {
    const needed = this.#needed();
    const coming = this.freeRings.filter(({ toss }) => needed.has(toss)).length + this.#ringsDue.length;
    if (coming < this.stage.rings && !this.isOver) this.#ringsDue.push(RESPAWN);
  }

  #dropRings(seconds) {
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
    const world = { water: this.water, targets: this.phase === 'ready' ? [] : this.pegs, bumpers: this.bumpers, assist: this.assist, tell: (name, data) => this.#ringEvent(name, data) };
    const free = this.freeRings;
    keepApart(free, seconds);
    for (const ring of this.rings) {
      if (ring.state === 'hooked') {
        ring.settle(seconds);
        if (ring.peg.shows === false && ring.depth < 0.12) ring.state = 'gone'; // it counts, but it is inside now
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
    this.clock = Math.min(this.fullClock, this.clock + CLOCK.hookBonus);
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
    this.#after(EXTRA_STAYS, () => {
      peg.extras--;
      ring.state = 'gone';
      this.tell('extra-gone', { ring, peg });
    });
    this.#replaceRing();
  }

  // --- bosses

  #hookBoss(ring, peg) {
    this.boss.lose?.(peg);
    this.#after(0.28, () => {
      for (const used of peg.empty()) used.state = 'gone';
      this.tell('boom', { peg, ring });
      this.hurtBoss(ring.kind === 'gold' ? DAMAGE.gold : DAMAGE.hook, ring);
    });
  }

  hurtBoss(amount, at = this.boss) {
    if (!this.boss || this.boss.isBeaten || this.isOver) return;
    const wasAngry = this.boss.isAngry;
    const hurt = amount * (this.score.inFever ? 1.5 : 1);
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

  #after(wait, act) {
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

  #surprise(seconds) {
    if (this.isZen) return;
    if (this.score.takeFever()) this.#beginFever();
    this.#offerPower(seconds);
    this.#offerMine(seconds);
    this.#runChallenge(seconds);
  }

  #beginFever() {
    this.tell('fever');
    for (let i = 0; i < SCORE.feverRings; i++) {
      this.#after(0.2 + i * 0.22, () => this.addRing({ x: -3 + i * 2, y: TANK.top - 0.8, color: 'gold', kind: 'gold' }));
    }
  }

  #offerPower(seconds) {
    this.#nextPower -= seconds;
    if (this.#nextPower > 0) return;
    this.#nextPower = this.dice.between(...POWER_REST);
    if (this.power || this.things.some(({ kind }) => kind === 'power')) return;
    this.addThing('power', { power: this.dice.pick(this.stage.powers ?? POWER_IDS), x: this.dice.between(-3.5, 3.5), y: 1.5, vy: 1.25 });
  }

  #offerMine(seconds) {
    if (!this.stage.mines) return;
    this.#mineDue -= seconds;
    if (this.#mineDue > 0) return;
    this.#mineDue = this.stage.mines;
    if (this.things.filter(({ kind }) => kind === 'mine').length > 2) return;
    const side = this.dice.chance(0.5) ? 1 : -1;
    this.addThing('mine', { x: side * 4.2, y: this.dice.between(5, 13), vx: -side * 0.7 });
  }

  #runChallenge(seconds) {
    if (this.challenge) {
      this.challenge.step(seconds);
      if (this.challenge.isOver) this.#endChallenge();
      return;
    }
    if (this.score.inFever || (this.#nextChallenge -= seconds) > 0) return;
    this.#nextChallenge = CHALLENGE_REST;
    const fitting = fittingChallenges(this.stage.challenges ?? [], this).filter((id) => id !== this.#lastChallenge);
    if (!fitting.length) return;
    this.startChallenge(this.dice.pick(fitting));
  }

  startChallenge(id) {
    this.challenge?.stop();
    this.#lastChallenge = id;
    this.tell('challenge', { id });
    this.challenge = new Challenge(id, this);
  }

  #endChallenge() {
    const { isWon, reward, id } = this.challenge;
    this.challenge = null;
    if (!isWon) return this.tell('challenge-lost', { id });
    this.clock = Math.min(this.fullClock, this.clock + CLOCK.challengeBonus);
    if (!this.power) this.givePower(this.dice.pick(this.stage.powers ?? POWER_IDS));
    this.tell('challenge-won', { id, points: this.score.add(reward) });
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
