/**
 * Every tank in the game. A stage is only data:
 *   waves      [[target, target], ...]: never more than two targets, and two kinds of things, at a time (rules/waves.js)
 *   target     { x, y, holds, color, path: { dx, dy, period, phase } }   x -5..5, y 0..15, up is up
 *              with `cup` it is not a peg but a bucket, hoop, washer, gorilla... and other things swim in the tank (rules/pegs.js)
 *   bumpers    { x, y, radius }                 rings   how many swim at once
 *   table      the pinball: { word, slings, spinners } (rules/table.js)
 *   mines      a sea urchin every so many seconds   assist  how much targets help (1 = friendly, 0 = as cruel as the real toy)
 *   challenges what may suddenly happen (rules/challenges.js)
 */
const EASY = ['target', 'fish', 'golden', 'speed', 'parade', 'hiccup'];
const ALL = [...EASY, 'storm', 'opposite'];
const WITH_BUMPERS = [...ALL, 'boing'];
const BOSS = ['fish', 'parade'];
const FOUR = ['red', 'yellow', 'blue', 'green'];

export const STAGES = [
  // Bathtub Rumble: rings, ducklings and lost socks
  {
    id: 'bathtub-1', world: 'bathtub', name: 'First Splash', seconds: 76, rings: 4, assist: 1, colors: ['red', 'yellow'], challenges: ['target', 'golden'],
    waves: [
      [{ x: -2, y: 5, holds: 2, color: 'red' }, { x: 2, y: 5, holds: 2, color: 'yellow' }],
      [{ x: 0, y: 6, holds: 3, color: 'red' }],
    ],
    bumpers: [{ x: 0, y: 11.2, radius: 0.8 }],
  },
  {
    id: 'bathtub-2', world: 'bathtub', name: 'Duckling Dive', seconds: 50, rings: 4, assist: 1, colors: ['red', 'yellow'], challenges: EASY,
    waves: [
      [{ x: -2.5, y: 4.4, holds: 3, cup: 'bucket' }, { x: 2.5, y: 4.4, holds: 3, cup: 'bucket' }],
      [{ x: 0, y: 6.4, holds: 4, cup: 'bucket', path: { dx: 2, period: 7 } }],
    ],
    table: { word: 'SOAP', slings: [9] },
  },
  {
    id: 'bathtub-3', world: 'bathtub', name: 'Laundry Day', seconds: 60, rings: 5, assist: 1, colors: ['red', 'yellow'], challenges: EASY, mines: 16,
    waves: [
      [{ x: -2.7, y: 4.4, holds: 3, cup: 'washer' }, { x: 2.7, y: 4.4, holds: 3, cup: 'washer' }],
      [{ x: -2.7, y: 4.8, holds: 2, cup: 'washer' }, { x: 2.7, y: 4.4, holds: 3, cup: 'bucket' }],
    ],
    bumpers: [{ x: 0, y: 10.8, radius: 0.75 }],
    table: { word: 'SOAP' },
  },
  { id: 'bathtub-boss', world: 'bathtub', name: 'Sir Quackalot', seconds: 68, rings: 5, assist: 1.2, colors: FOUR, challenges: BOSS, boss: { id: 'duck', health: 112 } },

  // Disco Reef: mirror balls through dancing hoops, and very bouncy stars
  {
    id: 'disco-1', world: 'disco', name: 'Slam Dunk Disco', seconds: 52, rings: 4, assist: 1, colors: ['pink', 'yellow'], challenges: ALL,
    waves: [
      [{ x: -2.5, y: 7.4, holds: 3, cup: 'hoop', path: { dy: 1.1, period: 4 } }, { x: 2.5, y: 7.4, holds: 3, cup: 'hoop', path: { dy: 1.1, period: 4, phase: 0.5 } }],
      [{ x: 0, y: 6.4, holds: 3, cup: 'hoop', path: { dx: 1.8, period: 8 } }],
    ],
    table: { word: 'FUNK', spinners: [{ x: 0, y: 10.6 }] },
  },
  {
    id: 'disco-2', world: 'disco', name: 'Star Struck', seconds: 54, rings: 5, assist: 0.95, colors: ['pink', 'yellow'], challenges: WITH_BUMPERS, mines: 13,
    waves: [
      [{ x: -2.6, y: 4.6, holds: 3, cup: 'moon' }, { x: 2.6, y: 4.6, holds: 3, cup: 'moon' }],
      [{ x: 0, y: 4.6, holds: 3, cup: 'moon', path: { dx: 2, period: 6 } }, { x: 0, y: 9.2, holds: 3, cup: 'hoop', path: { dx: 2.4, period: 6, phase: 0.5 } }],
    ],
    table: { word: 'FUNK', slings: [7.4] },
  },
  {
    id: 'disco-3', world: 'disco', name: 'Mirror Ball Mayhem', seconds: 74, rings: 5, assist: 0.9, colors: ['yellow', 'pink'], challenges: WITH_BUMPERS, mines: 11,
    waves: [
      [{ x: -2.6, y: 6.4, holds: 3, cup: 'hoop', path: { dy: 1.4, period: 4 } }, { x: 2.6, y: 6.4, holds: 3, cup: 'hoop', path: { dy: 1.4, period: 4, phase: 0.5 } }],
      [{ x: 0, y: 5, holds: 2, cup: 'moon', path: { dx: 1.8, period: 7 } }],
      [{ x: 0, y: 5, holds: 3, color: 'yellow', path: { dx: 1.4, period: 7 } }],
    ],
    bumpers: [{ x: 0, y: 11, radius: 0.75 }],
    table: { word: 'FUNK' },
  },
  { id: 'disco-boss', world: 'disco', name: 'Madame Octavia', seconds: 35, rings: 5, assist: 0.95, colors: FOUR, challenges: BOSS, boss: { id: 'octopus', health: 360 } },

  // Sunken Arcade: coins, hungry machines and bowling balls
  {
    id: 'arcade-1', world: 'arcade', name: 'Insert Coin', seconds: 62, rings: 4, assist: 0.9, colors: ['pink', 'blue'], challenges: WITH_BUMPERS, mines: 12,
    waves: [
      [{ x: -2.8, y: 4.4, holds: 3, cup: 'slot' }, { x: 2.8, y: 4.4, holds: 3, cup: 'slot' }],
      [{ x: 0, y: 5.4, holds: 4, cup: 'slot', path: { dx: 1.3, period: 8 } }],
    ],
    bumpers: [{ x: 0, y: 11, radius: 0.8 }],
    table: { word: 'COIN' },
  },
  {
    id: 'arcade-2', world: 'arcade', name: 'Strike!', seconds: 60, rings: 5, assist: 0.9, colors: ['pink', 'blue'], challenges: ALL, mines: 11,
    waves: [
      [{ x: -2.7, y: 4.4, holds: 3, cup: 'cannon' }, { x: 2.7, y: 4.4, holds: 3, cup: 'cannon' }],
      [{ x: 0, y: 4.4, holds: 3, cup: 'cannon', path: { dx: 2, period: 6 } }, { x: 0, y: 8, holds: 3, cup: 'slot', path: { dx: 1.8, period: 7, phase: 0.5 } }],
    ],
    table: { word: 'COIN', spinners: [{ x: 0, y: 11.4 }] },
  },
  {
    id: 'arcade-3', world: 'arcade', name: 'Tilt!', seconds: 45, rings: 5, assist: 0.85, colors: ['yellow', 'blue'], challenges: WITH_BUMPERS, mines: 11,
    waves: [
      [{ x: -2.9, y: 7, holds: 3, cup: 'slot' }, { x: 2.9, y: 5, holds: 3, cup: 'slot' }],
      [{ x: 0, y: 4.4, holds: 3, cup: 'cannon', path: { dx: 1.6, period: 7 } }],
      [{ x: -2.9, y: 6.6, holds: 2, color: 'yellow' }, { x: 2.9, y: 6.6, holds: 2, color: 'blue' }],
    ],
    bumpers: [{ x: 0, y: 9.8, radius: 0.85 }],
    table: { word: 'COIN', spinners: [{ x: 0, y: 7.4 }] },
  },
  { id: 'arcade-boss', world: 'arcade', name: 'Captain Pinch', seconds: 95, rings: 5, assist: 1, colors: FOUR, challenges: BOSS, boss: { id: 'crab', health: 54 } },

  // Slime Factory: frogs that want to go home, and a gorilla that wants lunch
  {
    id: 'drain-1', world: 'drain', name: 'Leap of Faith', seconds: 47, rings: 4, assist: 0.9, colors: ['green', 'yellow'], challenges: ALL, mines: 12,
    waves: [
      [{ x: -2.8, y: 4.4, holds: 3, cup: 'pipe' }, { x: 2.8, y: 4.4, holds: 3, cup: 'pipe' }],
      [{ x: -3, y: 6.4, holds: 3, cup: 'pipe' }, { x: 3, y: 9.4, holds: 3, cup: 'pipe' }],
    ],
    table: { word: 'GOOP', spinners: [{ x: 0, y: 9 }] },
  },
  {
    id: 'drain-2', world: 'drain', name: 'Going Bananas', seconds: 45, rings: 5, assist: 0.9, colors: ['green', 'yellow'], challenges: ALL, mines: 11,
    waves: [
      [{ x: -2.5, y: 4.6, holds: 4, cup: 'gorilla' }, { x: 2.5, y: 4.6, holds: 4, cup: 'gorilla' }],
      [{ x: -2.6, y: 4.6, holds: 4, cup: 'gorilla' }, { x: 1.4, y: 9, holds: 3, cup: 'pipe', path: { dx: 1.8, period: 6 } }],
    ],
    table: { word: 'GOOP', slings: [11.2] },
  },
  {
    id: 'drain-3', world: 'drain', name: 'Frog Frenzy', seconds: 70, rings: 5, assist: 0.85, colors: ['green', 'yellow'], challenges: WITH_BUMPERS, mines: 11,
    waves: [
      [{ x: 0, y: 4.4, holds: 3, cup: 'pipe', path: { dx: 2.4, period: 5.5 } }],
      [{ x: -3, y: 6.4, holds: 3, cup: 'washer' }, { x: 3, y: 6.4, holds: 3, cup: 'gorilla' }],
      [{ x: 0, y: 8.4, holds: 5, cup: 'pipe', path: { dx: 2.6, period: 4.6 } }],
    ],
    table: { word: 'GOOP', slings: [11] },
  },
  { id: 'drain-boss', world: 'drain', name: 'Gurgle', seconds: 50, rings: 5, assist: 0.8, colors: FOUR, challenges: BOSS, boss: { id: 'drain', health: 380 } },

  // Volcano Trench: pearls, snapping clams and everything you have learned
  {
    id: 'deep-1', world: 'deep', name: 'Snap!', seconds: 36, rings: 5, assist: 0.9, colors: ['blue', 'pink'], challenges: ALL, mines: 11,
    waves: [
      [{ x: -2.7, y: 4.6, holds: 3, cup: 'clam' }, { x: 2.7, y: 6.2, holds: 3, cup: 'clam' }],
      [{ x: 0, y: 4.6, holds: 3, cup: 'clam' }, { x: 0, y: 9, holds: 3, cup: 'moon', path: { dx: 2.2, period: 6 } }],
    ],
    table: { word: 'LAVA', slings: [9.6] },
  },
  {
    id: 'deep-2', world: 'deep', name: 'Under Pressure', seconds: 72, rings: 5, assist: 0.85, colors: ['blue', 'pink'], challenges: ALL, mines: 10,
    waves: [
      [{ x: -2.4, y: 4.2, holds: 3, cup: 'cannon' }, { x: 2.2, y: 6.4, holds: 3, cup: 'clam', path: { dx: 1, period: 6 } }],
      [{ x: 0, y: 6.6, holds: 4, cup: 'hoop', path: { dx: 2.4, period: 7 } }],
    ],
    table: { word: 'LAVA', spinners: [{ x: 0, y: 12 }] },
  },
  {
    id: 'deep-3', world: 'deep', name: 'Eruption', seconds: 62, rings: 5, assist: 0.85, colors: ['yellow', 'blue'], challenges: WITH_BUMPERS, mines: 10,
    waves: [
      [{ x: -3, y: 4.6, holds: 3, cup: 'gorilla' }, { x: 3, y: 4.6, holds: 3, cup: 'cannon' }],
      [{ x: 0, y: 4.8, holds: 3, cup: 'clam' }, { x: 0, y: 9.4, holds: 3, cup: 'moon', path: { dx: 2.8, period: 5 } }],
      [{ x: 0, y: 6, holds: 5, color: 'yellow', path: { dx: 2, period: 4.6 } }],
    ],
    table: { word: 'LAVA', slings: [7.4] },
  },
  { id: 'deep-boss', world: 'deep', name: 'Grandma Lantern', seconds: 85, rings: 5, assist: 0.9, colors: FOUR, challenges: BOSS, boss: { id: 'angler', health: 205 } },
];

/** The toy as it was: two buttons, two pegs, ten rings and all the time in the world. */
export const CLASSIC = {
  id: 'classic', world: 'bathtub', name: 'The Old Toy', seconds: 1, rings: 10, assist: 0.55, colors: ['red', 'yellow', 'blue', 'green'], isZen: true,
  pegs: [{ x: -1.7, y: 6, holds: 5 }, { x: 1.7, y: 6, holds: 5 }],
};

export const stageOf = (id) => (id === CLASSIC.id ? CLASSIC : STAGES.find((stage) => stage.id === id));
export const stagesIn = (worldId) => STAGES.filter(({ world }) => world === worldId);
export const nextStage = (id) => STAGES[STAGES.findIndex((stage) => stage.id === id) + 1] ?? null;
