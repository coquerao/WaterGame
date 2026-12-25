/** What a round pays: coins every time, more for stars, bosses and winning streaks. And what comes out of a prize capsule. */
export const PAY = { win: 40, star: 15, boss: 60, effort: 10, streakStep: 0.25, streakMost: 2.5, capsule: 120, twin: 30 };
const LUCK = { common: 70, rare: 24, legendary: 6 };   // how often, out of 100
const KINDNESS = 0.65;                                 // how often a duck you have already is swapped for a new one

/** @param streak wins in a row, this one included @returns { coins, times } */
export function payFor({ isWon, starCount, isBoss, streak }) {
  if (!isWon) return { coins: PAY.effort, times: 1 };
  const times = Math.min(PAY.streakMost, 1 + (streak - 1) * PAY.streakStep);
  return { coins: Math.round((PAY.win + starCount * PAY.star + (isBoss ? PAY.boss : 0)) * times), times };
}

/**
 * @param prizes [{ id, rarity }] @param owned ids @param roll () => 0..1
 * @returns { prize, isNew }; a duck you already have pays PAY.twin coins
 */
export function openCapsule(prizes, owned, roll) {
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(roll() * list.length))];
  let luck = roll() * 100;
  const rarity = Object.keys(LUCK).find((name) => (luck -= LUCK[name]) < 0) ?? 'common';
  const isMissing = ({ id }) => !owned.includes(id);
  const all = prizes.filter((prize) => prize.rarity === rarity);
  const missing = all.filter(isMissing);
  let prize = pick(all);
  if (!isMissing(prize) && missing.length && roll() < KINDNESS) prize = pick(missing);
  else if (!missing.length && prizes.some(isMissing) && roll() < KINDNESS) prize = pick(prizes.filter(isMissing));
  return { prize, isNew: isMissing(prize) };
}
