/** One round on the stage: the rules, who plays (you or the bot), the director and the display. */
import { Bot } from '../rules/bot.js';
import { Round } from '../rules/round.js';
import { TOSSED } from '../content/trailers.js';
import { BOSS_WORDS, COACH, HELP_LINES } from '../content/words.js';
import { pick } from './pick.js';

const SHOWS_OFF = 6;           // every so many shots the bot holds the button for a big one
const HOLDS = 0.7;
const DRAMA_SLOWS = 0.66;      // how much slower time runs when the last ring falls

const goalOf = ({ stage, boss, pegs, goal }) => {
  if (boss) return BOSS_WORDS[boss.id].hint;
  if (stage.isZen) return 'Hook all ten rings';
  const kinds = new Set(pegs.map(({ takes }) => takes));
  return kinds.size > 1 ? 'Fill every target!' : `Hook ${goal} ${TOSSED[pegs[0].takes]}`;
};

export class Show {
  round;
  #director; #hud; #callouts; #coach; #bot = null; #botShots = 0; #botHolds = null; #basePoints; #pumped = new Set(); #hint;

  /**
   * @param options { seed, seconds, most, help, isBot, isQuiet, basePoints }
   * @param coach { wasCoached(name), coach(name) } to teach only once
   */
  constructor(stage, { director, hud, callouts, coach }, { seed = Math.floor(Math.random() * 1e6) + 1, seconds, most, help, isBot = false, isQuiet = false, basePoints = 0, skill = 0.75 } = {}) {
    this.round = new Round(stage, { seed, seconds, most, help });
    this.#director = director;
    this.#hud = hud;
    this.#callouts = callouts;
    this.#coach = coach;
    this.#basePoints = basePoints;
    if (isBot) this.#bot = new Bot({ seed, skill });
    director.begin(this.round, { isQuiet });
    if (isQuiet) return;
    hud.show(this.round, basePoints);
    const { boss, gift } = this.round;
    callouts.big(boss ? BOSS_WORDS[boss.id].title : stage.name, { kind: boss ? 'red' : 'gold', seconds: 1.7, line: gift ? pick(HELP_LINES).replace('{n}', gift) : goalOf(this.round) });
  }

  press(name) {
    if (name === 'power') {
      if (this.round.usePower()) this.#coach.coach('power');
    } else {
      if (this.#bot) this.round.pump(name); else this.round.press(name);
      this.#pumped.add(name);
    }
  }

  release(name) {
    if (Math.max(this.round.charge.left, this.round.charge.right) > 0.5) this.#coach.coach('hold');
    this.round.release(name);
  }

  slap(side) { this.round.nudge(side); }

  /** Another director takes over in the middle of the round: the film studio skips ahead in silence. */
  direct(director) {
    this.#director = director;
    director.take(this.round);
  }

  /** @returns 'won' or 'lost' when it is over */
  frame(seconds, { tilt, camera }) {
    const { round } = this;
    round.water.tilt = tilt;
    if (this.#bot) this.#playBot(seconds);
    if (!this.#director.freeze) round.advance(seconds * (1 - round.drama * DRAMA_SLOWS));
    this.#director.frame(seconds);
    const focus = round.drama ? round.freeRings.find(({ aiming }) => aiming) : null;
    camera.step(seconds, focus, round.drama);
    if (this.#hud) this.#hud.update(round, seconds, this.#basePoints);
    if (!this.#bot) this.#teach();
    return round.isOver ? round.phase : null;
  }

  get points() { return this.#basePoints + this.round.score.points; }

  #playBot(seconds) {
    if (this.#botHolds) {
      if ((this.#botHolds.left -= seconds) > 0) return;
      this.round.release(this.#botHolds.name);
      this.#botHolds = null;
    }
    const choice = this.#bot.decide(this.round, seconds);
    if (choice && choice !== 'power' && ++this.#botShots % SHOWS_OFF === 0) {
      this.round.press(choice);
      this.#botHolds = { name: choice, left: HOLDS };
    } else if (choice) this.press(choice);
  }

  /** One hint at a time, and never again once it was understood. */
  #teach() {
    const { round } = this;
    let hint = null;
    if (!this.#coach.wasCoached('pump')) {
      if (this.#pumped.size < 2) hint = this.#pumped.size ? ['other', this.#pumped.has('left') ? 'right' : 'left'] : ['pump', 'both'];
      else if (!round.score.hooks) hint = ['hook', null];
      else this.#coach.coach('pump');
    } else if (round.power && !this.#coach.wasCoached('power')) hint = ['power', 'power'];
    else if (!this.#coach.wasCoached('hold')) hint = ['hold', 'both'];
    if (round.isOver) hint = null;
    const key = hint?.join() ?? '';
    if (key === this.#hint) return;
    this.#hint = key;
    this.#callouts.coach(hint ? COACH[hint[0]] : '', hint?.[1] ?? null);
  }
}
