/** Counts everything silly you did in a round, and hands out an honest medal for it. The words are in content/jokes.js. */
const COUNTED = { pump: 'pumps', 'near-miss': 'misses', bump: 'bumps', sling: 'bumps', jackpot: 'jackpots', pop: 'pops', nudge: 'slaps', fish: 'fish', wall: 'walls', power: 'powers', honk: 'honks' };

export class Tally {
  pumps = 0; misses = 0; bumps = 0; jackpots = 0; pops = 0; slaps = 0; fish = 0; walls = 0; powers = 0; honks = 0;
  left = 0; right = 0;

  hear({ name, side }) {
    if (COUNTED[name]) this[COUNTED[name]]++;
    if (name === 'pump') this[side]++;
  }
}

/** From very special to always true: the first ones that fit are the candidates. `count` is the number in the sentence. */
export const AWARDS = [
  { id: 'lastSecond', fits: (_, round) => round.phase === 'won' && round.clock < 4 && !round.isZen, count: (_, round) => Math.max(1, Math.ceil(round.clock)) },
  { id: 'pacifist', fits: ({ pumps }, round) => round.phase === 'won' && pumps < 26, count: ({ pumps }) => pumps },
  { id: 'oneThumb', fits: ({ left, right }) => left + right > 12 && Math.min(left, right) < (left + right) * 0.22, count: ({ left, right }) => Math.max(left, right) },
  { id: 'popper', fits: ({ pops }) => pops > 2, count: ({ pops }) => pops },
  { id: 'slapper', fits: ({ slaps }) => slaps > 5, count: ({ slaps }) => slaps },
  { id: 'masher', fits: ({ pumps }, round) => pumps > 40 && pumps / Math.max(10, round.seconds) > 3, count: ({ pumps }) => pumps },
  { id: 'jackpots', fits: ({ jackpots }) => jackpots > 1, count: ({ jackpots }) => jackpots },
  { id: 'pinball', fits: ({ bumps }) => bumps > 24, count: ({ bumps }) => bumps },
  { id: 'almost', fits: ({ misses }) => misses > 9, count: ({ misses }) => misses },
  { id: 'fisher', fits: ({ fish }) => fish > 3, count: ({ fish }) => fish },
  { id: 'wizard', fits: ({ powers }) => powers > 3, count: ({ powers }) => powers },
  { id: 'wallflower', fits: ({ walls }) => walls > 14, count: ({ walls }) => walls },
  { id: 'squeaker', fits: () => true, count: ({ pumps }) => pumps },
];

/** @returns { id, count } @param roll 0..1: chooses between the two most special ones that fit */
export function awardFor(tally, round, roll = 0) {
  const fitting = AWARDS.filter(({ fits }) => fits(tally, round));
  const { id, count } = fitting[Math.min(fitting.length - 1, Math.floor(roll * Math.min(2, fitting.length)))];
  return { id, count: count(tally, round) };
}
