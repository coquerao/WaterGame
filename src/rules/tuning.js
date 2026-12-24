/** Every number that decides how the toy feels. Units: tank units (the tank is 10 wide), seconds, radians. y points up. */

export const STEP = 1 / 120; // the simulation always moves in steps of this size, so a round can be replayed exactly

export const TANK = { left: -5, right: 5, top: 15.5, nozzleX: 2.7, floor: 0.3, slope: 0.42 };

export const RING = { radius: 0.62, tube: 0.16, reach: 0.72 };

export const BODY = {
  drag: 2.3,        // how fast a ring takes over the speed of the water
  sink: 8.4,        // how hard it wants to go down; sink / drag = its falling speed
  righting: 16,     // rings like to fall flat, as real ones do
  spinDrag: 2.6,
  mass: 1, inertia: 0.34,
  bounce: 0.42,
  fastest: 24,
};

export const JET = {
  speed: 54,        // at the nozzle, with a full bellows
  seconds: 0.44,     // how long a puff keeps most of its strength
  front: 46,        // how fast the puff climbs
  reach: 17,        // where a full puff has lost everything
  width: 0.72, widening: 0.085,
  lean: 0.1,        // jets point a little to the middle
  refill: 0.4,      // seconds until the rubber button is round again
  weakest: 0.22,    // even a hurried tap does something
  sway: 3.3,        // the left button also pushes the whole tank to the right, and the right one to the left
  swaySeconds: 0.95, mostSway: 5.2,
};

export const PEG = { thickness: 0.13, slot: 0.36, assist: 7, engageWidth: 1.15, engageHeight: 1.35 };

export const BUMPER = { kick: 10.5, rest: 0.14 };

export const SCORE = {
  hook: 1000, match: 2, gold: 5, stack: 2500, bump: 50, fish: 400,
  comboSeconds: 7, mostCombo: 9,
  feverHook: 0.105, feverBump: 0.011, feverSeconds: 13, feverRings: 4, feverBonus: 2,
};

export const CLOCK = { ready: 1.7, buzzer: 3.4, hookBonus: 1.5, minePenalty: 3, challengeBonus: 8 };

export const NUDGE = { push: 7, lift: 4, rest: 1.1 };

export const DAMAGE = { bonk: 1, hook: 9, gold: 20, thunder: 10 };
