/**
 * The demo video, scene by scene. All of it is the real game, played by the bot.
 *   seconds   how long           stage, seed, from   which round, and how much of it is skipped
 *   caption   [big, small]       music               a song, its intensity (0..3), and whether it goes wild
 *   setup     (round) prepares something             at    { second: (show) => ... } things that happen on cue
 *             in `at`: power(id), wear(cabinet), says(text, duck), prize(duck), crack
 */
const power = (id) => (show) => { show.round.givePower(id); show.press('power'); };
const wear = (id) => (show, film) => film.wear(id);
const says = (text, duck = 'bill') => (show, film) => film.says(text, duck);
const prize = (duck) => (show, film) => film.prize(duck);
const crack = (show, film) => film.crack();

const BOSSES = ['Five bosses.', 'Zero manners.'];

export const SCRIPT = [
  { seconds: 3.3, stage: 'classic', toy: 'classic', seed: 2, from: 6.9, caption: ['Remember this?'], music: ['classic', 2] },
  { seconds: 2.9, stage: 'bathtub-boss', toy: 'classic', seed: 6, from: 5, caption: ['It remembers you.'], music: ['duck', 3] },
  { seconds: 2.5, end: true, stage: 'bathtub-2', toy: 'classic', seed: 2, from: 6, music: ['bathtub', 3] },
  { seconds: 3.7, stage: 'bathtub-3', toy: 'pool', seed: 4, from: 21.1, caption: ['Squeak. Splash. In!', 'Toss rings, ducklings, lost socks...'], music: ['bathtub', 3] },
  { seconds: 3.6, stage: 'drain-2', toy: 'jungle', seed: 8, from: 22.2, caption: ['Feed the gorilla.', 'He is always hungry'], music: ['drain', 3] },
  { seconds: 3.6, stage: 'arcade-2', toy: 'neon', seed: 8, from: 13.5, caption: ['Load the cannon.', 'And press the shiny button!'], music: ['arcade', 3], at: { 1.7: power('thunder') } },
  { seconds: 4.4, stage: 'deep-3', toy: 'dragon', seed: 6, from: 11.6, caption: ['Go completely wild!', 'Combos like a pinball machine'], music: ['deep', 3] },
  { seconds: 4.4, stage: 'disco-2', toy: 'candy', seed: 8, from: 13.9, caption: ['This is Bill.', 'He has opinions'], music: ['disco', 3], at: { 0.6: says('Was that on purpose?'), 2.5: says('My family is visiting. Wave at auntie!') } },
  { seconds: 2.3, stage: 'disco-boss', toy: 'cosmic', seed: 5, from: 22.5, caption: BOSSES, music: ['octopus', 3] },
  { seconds: 2.3, stage: 'arcade-boss', toy: 'pirate', seed: 7, from: 26.1, caption: BOSSES, music: ['crab', 3] },
  { seconds: 2.3, stage: 'drain-boss', toy: 'robot', seed: 7, from: 14.2, caption: BOSSES, music: ['gurgle', 3] },
  { seconds: 3.8, stage: 'deep-boss', toy: 'haunted', seed: 1, from: 28.9, caption: ['Follow the light.', 'Actually, don\'t.'], music: ['lantern', 3], setup: (round) => { round.boss.health = Math.min(round.boss.health, 34); } },
  { seconds: 5, stage: 'bathtub-2', toy: 'gold', seed: 3, from: 6, caption: ['Every win is a prize!', '24 ridiculous ducks to find'], isBare: true, music: ['title', 3], at: { 0.35: prize('pirate'), 1.15: crack, 2.3: prize('disco'), 3: crack } },
  { seconds: 4.3, stage: 'arcade-1', toy: 'dragon', seed: 6, from: 10.9, caption: ['Pick your machine.', '14 cabinets to collect'], music: ['arcade', 3], at: { 0.8: wear('hotrod'), 1.5: wear('koi'), 2.2: wear('cosmic'), 2.9: wear('dino'), 3.5: wear('gold') } },
  { seconds: 4.8, end: 'Play it free now', stage: 'bathtub-2', toy: 'classic', seed: 9, from: 6, music: ['title', 3], at: { 0.9: says('Go on. Press it. You know you want to.') } },
];
