/** What a round pays: coins every time, more for stars, bosses and winning streaks. And who comes out of a prize capsule. */
import { MOST_HEARTS } from './perks.js';

export const PAY = { win: 40, star: 15, boss: 60, effort: 10, streakStep: 0.25, streakMost: 2.5, capsule: 120, jackpot: 25, twin: 60, club: 400 };
/** How often each kind comes, out of 100. A boss always hides somebody special; three wins in a row make the capsule shiny. */
const LUCK = {
  plain: { common: 70, rare: 24, legendary: 6 },
  shiny: { common: 48, rare: 38, legendary: 14 },
  boss: { common: 0, rare: 74, legendary: 26 },
};
const SHINY_STREAK = 3;
const KINDNESS = 0.7;                                  // how often somebody you have already is swapped for a new one

/** @param streak wins in a row, this one included @param jackpots how many @returns { coins, times } */
export function payFor({ isWon, starCount, isBoss, streak, jackpots = 0 }) {
  const extra = jackpots * PAY.jackpot;
  if (!isWon) return { coins: PAY.effort + extra, times: 1 };
  const times = Math.min(PAY.streakMost, 1 + (streak - 1) * PAY.streakStep);
  return { coins: Math.round((PAY.win + starCount * PAY.star + (isBoss ? PAY.boss : 0)) * times) + extra, times };
}

export const qualityFor = ({ isBoss, streak }) => (isBoss ? 'boss' : streak >= SHINY_STREAK ? 'shiny' : 'plain');

/**
 * @param prizes [{ id, rarity }] @param owned ids @param roll () => 0..1 @param quality of the capsule
 * @returns { prize, isNew }
 */
export function openCapsule(prizes, owned, roll, quality = 'plain') {
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(roll() * list.length))];
  const chances = LUCK[quality];
  let luck = roll() * 100;
  const rarity = Object.keys(chances).find((name) => (luck -= chances[name]) < 0) ?? 'rare';
  const isMissing = ({ id }) => !owned.includes(id);
  const all = prizes.filter((prize) => prize.rarity === rarity);
  const missing = all.filter(isMissing);
  let prize = pick(all);
  if (!isMissing(prize) && missing.length && roll() < KINDNESS) prize = pick(missing);
  else if (!missing.length && prizes.some(isMissing) && roll() < KINDNESS) prize = pick(prizes.filter(isMissing));
  return { prize, isNew: isMissing(prize) };
}

/** A twin moves in: one more heart, until there are enough. @returns { level, isLevelUp } */
export const meetTwin = (level) => ({ level: Math.min(MOST_HEARTS, level + 1), isLevelUp: level < MOST_HEARTS });
