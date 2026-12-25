/**
 * The demo video, scene by scene. All of it is the real game, played by the bot.
 *   seconds   how long           stage, seed, from   which round, and how much of it is skipped
 *   caption   [big, small]       music               a song, its intensity (0..3), and whether it goes wild
 *   setup     (round) prepares something             at    { second: (show) => ... } things that happen on cue
 */
const power = (id) => (show) => { show.round.givePower(id); show.press('power'); };

const wear = (id) => (show, film) => film.wear(id);

export const SCRIPT = [
  { seconds: 3.6, stage: 'classic', toy: 'classic', seed: 8, from: 7.75, skill: 0.5, caption: ['Remember this?'], music: ['classic', 2] },
  { seconds: 2.9, stage: 'bathtub-boss', toy: 'classic', seed: 9, from: 4.25, caption: ['It remembers you.'], music: ['duck', 3] },
  { seconds: 2.5, end: true, stage: 'bathtub-3', toy: 'classic', seed: 2, from: 6, music: ['bathtub', 2] },
  { seconds: 4.4, stage: 'bathtub-2', toy: 'pool', seed: 7, from: 12.75, caption: ['Two rubber buttons.', 'Squeak. Splash. Hook!'], music: ['bathtub', 3] },
  { seconds: 4.6, stage: 'arcade-3', toy: 'neon', seed: 14, from: 9.4, caption: ['One secret power.', 'Thunder, geysers, magnets...'], music: ['arcade', 3], at: { 0.9: power('thunder'), 2.7: power('geyser') } },
  { seconds: 5, stage: 'disco-3', toy: 'cosmic', seed: 12, from: 14.75, caption: ['Multi-ring madness!', 'Combos like a pinball machine'], music: ['disco', 3], setup: (round) => { while (round.score.fever < 0.9) round.score.bump(0); }, at: { 0.7: (show) => { for (let i = 0; i < 12; i++) show.round.score.bump(0); } } },
  { seconds: 2.5, stage: 'disco-boss', toy: 'candy', seed: 3, from: 12.25, caption: ['Five bosses.', 'Zero manners.'], music: ['octopus', 3] },
  { seconds: 2.5, stage: 'arcade-boss', toy: 'pirate', seed: 14, from: 20.75, caption: ['Five bosses.', 'Zero manners.'], music: ['crab', 3] },
  { seconds: 2.5, stage: 'drain-boss', toy: 'jungle', seed: 1, from: 14.75, caption: ['Five bosses.', 'Zero manners.'], music: ['gurgle', 3] },
  { seconds: 4.2, stage: 'deep-boss', toy: 'haunted', seed: 5, from: 18.25, caption: ['Follow the light.', 'Actually, don\'t.'], music: ['lantern', 3], setup: (round) => { round.boss.health = 16; } },
  { seconds: 4.4, stage: 'arcade-1', toy: 'dragon', seed: 3, from: 8, caption: ['Pick your machine.', '14 cabinets to collect'], music: ['arcade', 3], at: { 0.95: wear('hotrod'), 1.65: wear('koi'), 2.35: wear('robot'), 3.05: wear('dino'), 3.6: wear('gold') } },
  { seconds: 4.6, end: 'Play it free now', stage: 'bathtub-3', toy: 'classic', seed: 9, from: 6, music: ['title', 3] },
];
