/** Draws whichever boss is in the tank. */
import { ANGLER_PARTS, drawAngler } from './angler.js';
import { CRAB_PARTS, drawCrab } from './crab.js';
import { DRAIN_PARTS, drawDrain } from './drain.js';
import { DUCK_PARTS, drawDuck } from './duck.js';
import { gazeOf } from './face.js';
import { OCTOPUS_PARTS, drawOctopus } from './octopus.js';

const DRAWINGS = { duck: drawDuck, octopus: drawOctopus, crab: drawCrab, drain: drawDrain, angler: drawAngler };

export const BOSS_PARTS = { ...DUCK_PARTS, ...OCTOPUS_PARTS, ...CRAB_PARTS, ...DRAIN_PARTS, ...ANGLER_PARTS };

export function drawBoss(stamps, boss, rings) {
  const flash = Math.min(1, boss.hurtLeft * 2.2) * 0.7;
  DRAWINGS[boss.id](stamps, boss, { gaze: gazeOf(boss, rings), flash });
}
