/** Every number that decides how the toy feels. Units: tank units (the tank is 10 wide), seconds, radians. y points up. */

export const STEP = 1 / 120; // the simulation always moves in steps of this size, so a round can be replayed exactly

export const TANK = { left: -5, right: 5, top: 15.5, nozzleX: 2.7, floor: 0.3, slope: 0.42 };

export const RING = { radius: 0.62, tube: 0.16, reach: 0.72 };

export const BODY = {
  drag: 3.1,        // how fast a ring takes over the speed of the water
  sink: 16.5,       // how hard it wants to go down; sink / drag = its falling speed
  righting: 30,     // rings like to fall flat, as real ones do
  spinDrag: 3.4,
  mass: 1, inertia: 0.34,
  bounce: 0.42,
  fastest: 34,
};

export const JET = {
  speed: 78,        // at the nozzle, with a full bellows
  seconds: 0.33,     // how long a puff keeps most of its strength
  front: 72,        // how fast the puff climbs
  reach: 17,        // where a full puff has lost everything
  width: 0.72, widening: 0.085,
  lean: 0.1,        // jets point a little to the middle
  refill: 0.19,     // seconds until the rubber button is round again: hammering the button is rapid fire, and that is how it should be
  weakest: 0.5,     // even the wildest tap is a real shot
  sway: 4.2,        // the left button also pushes the whole tank to the right, and the right one to the left
  swaySeconds: 0.62, mostSway: 7,
};

/** Hold a button and the pressure rises; let go and everything in that column flies. */
export const BLAST = { wait: 0.16, seconds: 0.5, least: 0.35, power: 1.9, width: 1.9, seenBy: 3 };

/** What the water does when it hits something that is not a ring. A blast counts as `BLAST.seenBy` shots. */
export const SHOT = { least: 13, chainSeconds: 1.3, mostChain: 12, boss: 0.0065 };

/** Swarms that swim through the jets: seconds between them, and how few may be left before the next one hurries up. */
export const SWARM = { first: 0.15, rest: 4.2, bossRest: 6, few: 1, hurry: 0.9 };

/** What helps after losing the same tank again and again, per loss: more time, kinder targets, a weaker boss. */
export const MERCY = { most: 4, time: 0.2, assist: 0.12, health: 0.1 };
export const PEG = { thickness: 0.13, slot: 0.36, spare: 0.55, assist: 13, engageWidth: 1.15, engageHeight: 1.35 };

export const BALL = { radius: 0.42 };

/**
 * How every shape swims. Whatever is not mentioned behaves like BODY.
 *   heavy     how fast it sinks, and how little a jet lifts it        drag     how tightly the water holds it
 *   bounce    off rims and walls                                      upright  likes to swim with its head up
 *   curve     flies sideways while it turns, like a real banana       flutter  sways from side to side while it falls, like a sock
 *   hop       jumps by itself now and then, because it is a frog
 */
export const SHAPES = {
  ring: {},
  duckling: { upright: 1 },
  mirrorball: { bounce: 0.55 },
  coin: { upright: 0.4, heavy: 1.15 },
  frog: { upright: 1, hop: 1 },
  pearl: { heavy: 1.1 },
  sock: { heavy: 0.72, flutter: 5.5, upright: 0.5 },
  bowling: { heavy: 1.42, bounce: 0.18 },
  banana: { curve: 1.05, heavy: 0.95 },
  star: { bounce: 0.95, heavy: 0.95 },
};

export const CUP = { rim: 0.09, inside: 0.25 };

export const BUMPER = { kick: 15, rest: 0.14 };

export const SCORE = {
  hook: 1000, match: 2, clean: 1.5, gold: 5, stack: 2500, bump: 50, fish: 400, honk: 350, extra: 500, shot: 100, burst: 1500, treasure: 2500, mine: 500,
  comboSeconds: 5, mostCombo: 9,
  feverHook: 0.075, feverBump: 0.008, feverShot: 0.016, feverSeconds: 11, feverRings: 4, feverBonus: 2,
};

export const CLOCK = { ready: 0.9, buzzer: 3.4, hookBonus: 0.5, minePenalty: 3, challengeBonus: 5 };

export const NUDGE = { push: 10, lift: 7, rest: 1.1 };

export const DAMAGE = { bonk: 0.5, hook: 9, gold: 20, thunder: 10 };
