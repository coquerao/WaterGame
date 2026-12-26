/**
 * The pinball in the water: slingshots on the walls, spinners, letters that spell a word, and the jackpot.
 *   word       its letters hang at the top and light up when something swims past; all lit = one target flashes, and landing there wins the jackpot
 *   slings     [height] on both walls, or { side, y } on one       spinners   { x, y }
 * Everything that rattles makes the jackpot grow. The water knows nothing about it.
 */
import { clamp } from './maths.js';
import { TABLE } from './tuning.js';

const LETTER_ROW = 13.1;
const GAP = 2;
const SLING = { top: [4.75, 0.95], tip: [4.2, -0.35], girth: 0.16 };

export class Table {
  letters; slings; spinners;
  jackpot = TABLE.jackpot;     // what it is worth now
  left = 0;                    // seconds it stays lit
  wins = 0;
  prey = null;                 // the only target that pays it
  hitAt = -9;                  // when something lit up last; only for the eye
  #seconds = 0; #isAwake = false;

  constructor({ word = '', slings = [], spinners = [] } = {}) {
    this.letters = [...word].map((letter, i) => ({ letter, x: (i - (word.length - 1) / 2) * GAP, y: LETTER_ROW - Math.abs(i - (word.length - 1) / 2) * 0.22, isLit: false, litAt: -9 }));
    this.slings = slings.flatMap((sling) => (typeof sling === 'number' ? [{ side: -1, y: sling }, { side: 1, y: sling }] : [sling])).map((sling) => ({ ...sling, hitAt: -9 }));
    this.spinners = spinners.map((spinner) => ({ ...spinner, angle: 0, speed: 0 }));
  }

  get isLit() { return this.left > 0; }
  get seconds() { return this.#seconds; }

  /** Something swims by. @param ring where it is now, `fromY` how high it was a step ago @param tell (event, data) */
  touch(ring, fromY, tell) {
    for (const sling of this.slings) this.#snap(ring, sling, tell);
    for (const spinner of this.spinners) {
      if (Math.abs(ring.x - spinner.x) > TABLE.spinnerWidth || (fromY - spinner.y) * (ring.y - spinner.y) > 0 || fromY === ring.y) continue;
      spinner.speed = clamp(spinner.speed + ring.vy * TABLE.spin, -TABLE.fastest, TABLE.fastest);
    }
    if (this.isLit || !this.#isAwake) return;
    for (const letter of this.letters) {
      if (letter.isLit || Math.hypot(ring.x - letter.x, ring.y - letter.y) > TABLE.letterReach) continue;
      tell('letter', { letter });
    }
  }

  /** A rubber band between two posts. It throws you back to the middle. */
  #snap(ring, sling, tell) {
    const [[topX, topY], [tipX, tipY]] = [SLING.top, SLING.tip];
    const x = sling.side * topX;
    const y = sling.y + topY;
    const alongX = sling.side * (tipX - topX);
    const alongY = tipY - topY;
    const t = clamp(((ring.x - x) * alongX + (ring.y - y) * alongY) / (alongX ** 2 + alongY ** 2));
    ring.bounceOff({ x: x + alongX * t, y: y + alongY * t, radius: SLING.girth, kick: TABLE.kick }, (_, data) => tell('sling', { ...data, sling }));
  }

  /** @param round it lives in */
  step(seconds, round) {
    this.#seconds += seconds;
    this.#isAwake = round.isPlaying;
    for (const spinner of this.spinners) {
      const before = Math.floor(spinner.angle / Math.PI);
      spinner.angle += spinner.speed * seconds;
      spinner.speed *= Math.exp(-seconds / TABLE.spinSeconds);
      if (Math.floor(spinner.angle / Math.PI) !== before) round.tell('spin', { spinner });
    }
    if (!this.isLit || !round.isPlaying) return;
    if (this.prey.isDone) this.prey = this.#pickPrey(round) ?? this.prey; // full? then the other one
    this.left -= seconds;
    if (this.left > 0) return;
    this.#darken();
    round.tell('jackpot-lost');
  }

  /** What happens in the round; it writes the points on the event. Everything pays a little and makes the jackpot bigger. */
  hear(name, event, round) {
    if (!round.isPlaying) return;
    if (name === 'bump' || name === 'sling') this.jackpot += TABLE.growBump;
    if (name === 'sling') { event.sling.hitAt = this.#seconds; event.points = round.score.bump(TABLE.sling); }
    if (name === 'spin') { this.jackpot += TABLE.growSpin; event.points = round.score.bump(TABLE.turn, TABLE.warmth); }
    if (name === 'letter') this.#light(event, round);
    if (name === 'scored' && this.isLit && event.peg === this.prey) this.#pay(event, round);
  }

  #light(event, round) {
    const { letter } = event;
    if (letter.isLit) return;
    letter.isLit = true;
    letter.litAt = this.hitAt = this.#seconds;
    event.count = this.letters.filter(({ isLit }) => isLit).length;
    event.points = round.score.bump(TABLE.letter, TABLE.warmth);
    if (event.count < this.letters.length) return;
    this.prey = this.#pickPrey(round);
    if (!this.prey) { this.#darken(); return; }
    this.left = TABLE.seconds;
    round.tell('jackpot-lit', { worth: this.jackpot, peg: this.prey });
  }

  #pickPrey({ pegs, dice }) {
    const open = pegs.filter(({ isDone }) => !isDone);
    return open.length ? dice.pick(open) : null;
  }

  /** The same number that stood on the glass, whatever the combo. */
  #pay({ peg }, round) {
    const worth = this.jackpot;
    this.wins++;
    this.jackpot = TABLE.jackpot * (this.wins + 1);
    this.hitAt = this.#seconds;
    this.#darken();
    round.addTime(TABLE.gift);
    round.tell('jackpot', { peg, points: round.score.add(worth / round.score.multiplier), wins: this.wins });
  }

  #darken() {
    this.left = 0;
    for (const letter of this.letters) letter.isLit = false;
  }
}

