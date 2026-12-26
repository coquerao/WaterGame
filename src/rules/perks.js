/**
 * What a friend does for you, by species. Each of its hearts makes it stronger.
 *   step    how much per heart      help(round, amount)   at the start of a round; ducks help the purse instead (app/purse.js)
 */
import { SCORE, TANK } from './tuning.js';

export const PERKS = {
  duck: { step: 10 },
  frog: { step: 1, help(round, seconds) { round.score.comboSeconds = SCORE.comboSeconds + seconds; } },
  penguin: { step: 2, help(round, seconds) { round.clock += seconds; round.fullClock += seconds; } },
  cat: { step: 1, help(round, count) { for (let i = 0; i < count; i++) round.addRing({ x: (i % 2 ? 1 : -1) * 4.1, y: TANK.top - 1 - i * 0.8, kind: 'gold', color: 'gold' }); } },
  pig: { step: 15, help(round, percent) { round.score.warmth = 1 + percent / 100; } },
  croc: { step: 15, help(round, percent) { round.bite = 1 + percent / 100; } },
  axolotl: { step: 1, help(round, seconds) { round.thickSkin = seconds; } },
  hippo: { step: 2, help(round, seconds) { round.patience = seconds; } },
  shark: { step: 25, help(round, percent) { round.score.bumpWorth = 1 + percent / 100; } },
};

export const MOST_HEARTS = 3;
export const perkOf = ({ species, level }) => PERKS[species].step * Math.min(MOST_HEARTS, level);
