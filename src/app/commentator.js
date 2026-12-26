/** Watches a round and decides when your friend in the corner has something to say, what, and with which face. It never says the same thing twice in a row. */
import { SPECIES_WORDS } from '../content/friends.js';
import { REMARKS } from '../content/jokes.js';

const REST = 6.5;              // seconds of silence between two remarks
const IDLE = 7;
const DRY = 13;
const MASH = { presses: 9, seconds: 2 };

/** event -> { about, chance, urgent }: urgent remarks may interrupt */
const HEARS = {
  go: (_, round) => ({ about: round.boss ? 'boss' : 'start', chance: 0.9, urgent: true }),
  scored: ({ combo }) => (combo > 3 ? { about: 'combo', chance: 0.5 } : { about: 'hook', chance: 0.3 }),
  extra: () => ({ about: 'extra', chance: 0.5 }),
  'combo-lost': () => ({ about: 'comboLost', chance: 0.4 }),
  'near-miss': () => ({ about: 'miss', chance: 0.25 }),
  pop: () => ({ about: 'pop', chance: 0.6 }),
  power: () => ({ about: 'power', chance: 0.4 }),
  jackpot: () => ({ about: 'jackpot', chance: 0.9, urgent: true }),
  'jackpot-lit': () => ({ about: 'jackpotLit', chance: 0.6, urgent: true }),
  'jackpot-lost': () => ({ about: 'jackpotLost', chance: 0.7 }),
  bump: () => ({ about: 'pinball', chance: 0.05 }),
  sling: () => ({ about: 'pinball', chance: 0.07 }),
  nudge: () => ({ about: 'slap', chance: 0.4 }),
  fever: () => ({ about: 'fever', chance: 1, urgent: true }),
  challenge: ({ id }) => (REMARKS[id] ? { about: id, chance: 1, urgent: true } : null),
  'challenge-won': () => ({ about: 'challengeWon', chance: 0.7, urgent: true }),
  'challenge-lost': () => ({ about: 'challengeLost', chance: 0.8, urgent: true }),
  tick: ({ left }) => (left === 9 ? { about: 'hurry', chance: 0.9, urgent: true } : null),
  'boss-angry': () => ({ about: 'bossAngry', chance: 1, urgent: true }),
  won: () => ({ about: 'won', chance: 1, urgent: true }),
  lost: () => ({ about: 'lost', chance: 1, urgent: true }),
};

/** How it says it: an act of ui/puppet.js. */
const FACES = {
  start: 'jump', boss: 'shock', hook: 'giggle', combo: 'cheer', extra: 'giggle', comboLost: 'sulk', miss: 'shock', dry: 'sulk', idle: 'giggle', mash: 'dizzy', pop: 'shock', power: 'jump', pinball: 'twirl', jackpot: 'cheer', jackpotLit: 'shock', jackpotLost: 'sulk',
  fever: 'cheer', challengeWon: 'cheer', challengeLost: 'sulk', hurry: 'shock', hiccup: 'boing', opposite: 'dizzy', parade: 'love', slap: 'shock', bossAngry: 'shock', won: 'cheer', lost: 'sulk',
};
const ITSELF = 0.55;           // how often it begins a tank with something only it would say

export class Commentator {
  #say; #who; #rest = 0; #said = new Map(); #sincePress = 0; #sinceHook = 0; #presses = [];

  /** @param say (text, act) @param who () => the friend who talks */
  constructor(say, who) {
    this.#say = say;
    this.#who = who;
  }

  begin() {
    this.#rest = this.#sincePress = this.#sinceHook = 0;
    this.#presses = [];
  }

  hear(event, round) {
    if (round.isZen) return;
    if (event.name === 'pump') this.#countPress(round.seconds);
    if (event.name === 'scored' || event.name === 'boss-hit') this.#sinceHook = 0;
    const thought = HEARS[event.name]?.(event, round);
    if (thought && Math.random() < thought.chance) this.#speak(thought);
  }

  frame(seconds, round) {
    this.#rest -= seconds;
    if (!round.isPlaying || round.isZen) return;
    this.#sincePress += seconds;
    this.#sinceHook += seconds;
    if (this.#sincePress > IDLE) { this.#sincePress = 0; this.#speak({ about: 'idle' }); }
    else if (this.#sinceHook > DRY) { this.#sinceHook = 0; this.#speak({ about: 'dry' }); }
  }

  #countPress(now) {
    this.#sincePress = 0;
    this.#presses = [...this.#presses.filter((time) => now - time < MASH.seconds), now];
    if (this.#presses.length < MASH.presses) return;
    this.#presses = [];
    this.#speak({ about: 'mash' });
  }

  #speak({ about, urgent = false }) {
    if (this.#rest > 0 && !urgent) return;
    const { says, species } = this.#who();
    const words = SPECIES_WORDS[species];
    const own = about === 'start' && Math.random() < ITSELF ? [says, says, words.brings] : null;
    const fresh = own ?? REMARKS[about].filter((line) => line !== this.#said.get(about));
    const line = fresh[Math.floor(Math.random() * fresh.length)];
    this.#said.set(about, line);
    this.#rest = REST;
    this.#say(line.replaceAll('{fluff}', words.fluff).replaceAll('{nose}', words.nose), FACES[about]);
  }
}
