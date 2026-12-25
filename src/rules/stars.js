/** What a round was worth: one star for winning, one for a good combo, one for being quick. */
export const STAR_GOALS = { combo: 4, timeLeft: 0.4 };

/** @returns { won, combo, quick } */
export function starsOf(round) {
  const won = round.phase === 'won';
  return {
    won,
    combo: won && round.score.bestCombo >= STAR_GOALS.combo,
    quick: won && round.clock >= round.fullClock * STAR_GOALS.timeLeft,
  };
}

export const countStars = (stars) => Object.values(stars ?? {}).filter(Boolean).length;

/** Stars you once had are yours. */
export const bestStars = (before = {}, now = {}) => Object.fromEntries(['won', 'combo', 'quick'].map((name) => [name, Boolean(before[name] || now[name])]));

/** The first tank of every world is open from the start; the others open when the one before is won. */
export const isOpen = (stages, results, index) => stages[index - 1]?.world !== stages[index].world || Boolean(results[stages[index - 1].id]?.stars.won);
