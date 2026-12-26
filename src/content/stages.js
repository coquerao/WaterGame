/**
 * Every tank in the game. A stage is only data:
 *   pegs       { x, y, holds, color, path: { dx, dy, period, phase } }   x -5..5, y 0..15, up is up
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
    id: 'bathtub-1', world: 'bathtub', name: 'First Splash', seconds: 45, rings: 5, assist: 1.25, colors: ['red', 'yellow'], challenges: ['target', 'fish', 'golden'],
    pegs: [{ x: -2, y: 5, holds: 4, color: 'red' }, { x: 2, y: 5, holds: 4, color: 'yellow' }],
    bumpers: [{ x: 0, y: 9.6, radius: 0.8 }],
    table: { word: 'SOAP', slings: [8.6] },
  },
  {
    id: 'bathtub-2', world: 'bathtub', name: 'Duckling Dive', seconds: 64, rings: 5, assist: 1.15, colors: ['red', 'yellow'], challenges: EASY,
    pegs: [{ x: -2.5, y: 4.4, holds: 4, cup: 'bucket' }, { x: 2.5, y: 4.4, holds: 4, cup: 'bucket' }, { x: 0, y: 8.6, holds: 3, color: 'red' }],
    bumpers: [{ x: -2.3, y: 10.6, radius: 0.65 }, { x: 2.3, y: 10.6, radius: 0.65 }],
    table: { word: 'SOAP', slings: [8.4], spinners: [{ x: 0, y: 6.6 }] },
  },
  {
    id: 'bathtub-3', world: 'bathtub', name: 'Laundry Day', seconds: 70, rings: 6, assist: 1.1, colors: ['red', 'yellow', 'blue'], challenges: WITH_BUMPERS, mines: 16,
    pegs: [{ x: -2.7, y: 4.4, holds: 4, cup: 'washer' }, { x: 2.7, y: 4.4, holds: 4, cup: 'washer' }, { x: 0, y: 8.4, holds: 4, cup: 'bucket', path: { dx: 1.8, period: 6 } }],
    bumpers: [{ x: -2.4, y: 11.6, radius: 0.7 }, { x: 2.4, y: 11.6, radius: 0.7 }],
    table: { word: 'SOAP', slings: [8], spinners: [{ x: 0, y: 6.2 }] },
  },
  { id: 'bathtub-boss', world: 'bathtub', name: 'Sir Quackalot', seconds: 75, rings: 5, assist: 1.2, colors: FOUR, challenges: BOSS, boss: { id: 'duck', health: 185 } },

  // Disco Reef: mirror balls through dancing hoops, and very bouncy stars
  {
    id: 'disco-1', world: 'disco', name: 'Slam Dunk Disco', seconds: 42, rings: 5, assist: 1, colors: ['pink', 'yellow', 'blue'], challenges: ALL,
    pegs: [{ x: -2.5, y: 7.4, holds: 5, cup: 'hoop', path: { dy: 1.1, period: 4 } }, { x: 2.5, y: 7.4, holds: 5, cup: 'hoop', path: { dy: 1.1, period: 4, phase: 0.5 } }],
    bumpers: [{ x: 0, y: 5.4, radius: 0.85 }],
    table: { word: 'FUNK', slings: [4.6], spinners: [{ x: 0, y: 10 }] },
  },
  {
    id: 'disco-2', world: 'disco', name: 'Star Struck', seconds: 50, rings: 6, assist: 0.95, colors: ['pink', 'yellow', 'green'], challenges: WITH_BUMPERS, mines: 13,
    pegs: [{ x: -2.6, y: 4.6, holds: 4, cup: 'moon' }, { x: 2.6, y: 4.6, holds: 4, cup: 'moon' }, { x: 0, y: 9.2, holds: 4, cup: 'hoop', path: { dx: 2.6, period: 6 } }],
    bumpers: [{ x: 0, y: 6.4, radius: 0.8 }],
    table: { word: 'FUNK', slings: [7.4], spinners: [{ x: 0, y: 11.5 }] },
  },
  {
    id: 'disco-3', world: 'disco', name: 'Mirror Ball Mayhem', seconds: 42, rings: 7, assist: 0.8, colors: ['pink', 'yellow', 'blue', 'green'], challenges: WITH_BUMPERS, mines: 9,
    pegs: [{ x: -3, y: 8.6, holds: 4, cup: 'hoop', path: { dy: 1.2, period: 4 } }, { x: 3, y: 8.6, holds: 4, cup: 'moon', path: { dy: 1.2, period: 4, phase: 0.5 } }, { x: 0, y: 4.6, holds: 5, color: 'yellow', path: { dx: 1.8, period: 6 } }],
    bumpers: [{ x: -1.2, y: 11.8, radius: 0.65 }, { x: 1.2, y: 11.8, radius: 0.65 }, { x: 0, y: 9.4, radius: 0.65 }],
    table: { word: 'FUNK', slings: [4.6] },
  },
  { id: 'disco-boss', world: 'disco', name: 'Madame Octavia', seconds: 75, rings: 6, assist: 0.95, colors: FOUR, challenges: BOSS, boss: { id: 'octopus', health: 430 } },

  // Sunken Arcade: coins, hungry machines and bowling balls
  {
    id: 'arcade-1', world: 'arcade', name: 'Insert Coin', seconds: 33, rings: 6, assist: 0.8, colors: ['pink', 'blue', 'yellow'], challenges: WITH_BUMPERS, mines: 10,
    pegs: [{ x: -2.8, y: 4.4, holds: 5, cup: 'slot' }, { x: 2.8, y: 4.4, holds: 5, cup: 'slot' }],
    bumpers: [{ x: -1.5, y: 8.7, radius: 0.65 }, { x: 1.5, y: 8.7, radius: 0.65 }, { x: 0, y: 11.2, radius: 0.75 }],
    table: { word: 'COIN', slings: [9.8], spinners: [{ x: 0, y: 6.4 }] },
  },
  {
    id: 'arcade-2', world: 'arcade', name: 'Strike!', seconds: 35, rings: 6, assist: 0.8, colors: FOUR, challenges: WITH_BUMPERS, mines: 9,
    pegs: [{ x: -2.7, y: 4.4, holds: 4, cup: 'cannon' }, { x: 2.7, y: 4.4, holds: 4, cup: 'cannon' }, { x: 0, y: 8.6, holds: 4, cup: 'slot', path: { dx: 2.2, period: 6.5 } }],
    bumpers: [{ x: 0, y: 6, radius: 0.7 }, { x: -3.4, y: 11.6, radius: 0.65 }, { x: 3.4, y: 11.6, radius: 0.65 }],
    table: { word: 'COIN', slings: [7.6], spinners: [{ x: 0, y: 11.5 }] },
  },
  {
    id: 'arcade-3', world: 'arcade', name: 'Tilt!', seconds: 38, rings: 7, assist: 0.7, colors: FOUR, challenges: WITH_BUMPERS, mines: 7,
    pegs: [{ x: -3.1, y: 7.8, holds: 4, cup: 'slot' }, { x: 0, y: 4.4, holds: 4, cup: 'cannon', path: { dx: 1.4, period: 5 } }, { x: 3.1, y: 7.8, holds: 4, color: 'yellow' }],
    bumpers: [{ x: -1.5, y: 10.4, radius: 0.65 }, { x: 1.5, y: 10.4, radius: 0.65 }, { x: 0, y: 12.6, radius: 0.75 }, { x: 0, y: 8, radius: 0.6 }],
    table: { word: 'COIN', slings: [4.8], spinners: [{ x: 0, y: 6.7 }] },
  },
  { id: 'arcade-boss', world: 'arcade', name: 'Captain Pinch', seconds: 95, rings: 6, assist: 1, colors: FOUR, challenges: BOSS, boss: { id: 'crab', health: 74 } },

  // Slime Factory: frogs that want to go home, and a gorilla that wants lunch
  {
    id: 'drain-1', world: 'drain', name: 'Leap of Faith', seconds: 48, rings: 6, assist: 0.8, colors: ['green', 'yellow', 'red'], challenges: ALL, mines: 9,
    pegs: [{ x: -3.1, y: 4.4, holds: 4, cup: 'pipe' }, { x: 0, y: 7.4, holds: 4, cup: 'pipe' }, { x: 3.1, y: 10.2, holds: 4, cup: 'pipe' }],
    table: { word: 'GOOP', slings: [{ side: -1, y: 9 }, { side: 1, y: 6.6 }], spinners: [{ x: 0, y: 11.2 }] },
  },
  {
    id: 'drain-2', world: 'drain', name: 'Going Bananas', seconds: 62, rings: 6, assist: 0.9, colors: FOUR, challenges: WITH_BUMPERS, mines: 10,
    pegs: [{ x: -2.5, y: 4.6, holds: 4, cup: 'gorilla' }, { x: 2.5, y: 4.6, holds: 4, cup: 'gorilla' }, { x: 0, y: 9.8, holds: 4, cup: 'pipe', path: { dx: 2.4, period: 7 } }],
    bumpers: [{ x: 0, y: 7.4, radius: 0.85 }],
    table: { word: 'GOOP', slings: [8], spinners: [{ x: 0, y: 5 }] },
  },
  {
    id: 'drain-3', world: 'drain', name: 'Frog Frenzy', seconds: 85, rings: 7, assist: 1, colors: FOUR, challenges: WITH_BUMPERS, mines: 11,
    pegs: [{ x: 0, y: 4.2, holds: 4, cup: 'pipe', path: { dx: 2.4, period: 5.5 } }, { x: -3.1, y: 8.2, holds: 3, cup: 'washer' }, { x: 3.1, y: 8.2, holds: 3, cup: 'gorilla' }, { x: 0, y: 11.2, holds: 3, color: 'red' }],
    bumpers: [{ x: 0, y: 8.2, radius: 0.65 }],
    table: { word: 'GOOP', slings: [5.6], spinners: [{ x: 0, y: 6.8 }] },
  },
  { id: 'drain-boss', world: 'drain', name: 'Gurgle', seconds: 75, rings: 6, assist: 0.8, colors: FOUR, challenges: BOSS, boss: { id: 'drain', health: 560 } },

  // Volcano Trench: pearls, snapping clams and everything at once
  {
    id: 'deep-1', world: 'deep', name: 'Snap!', seconds: 54, rings: 6, assist: 0.85, colors: ['blue', 'green', 'pink'], challenges: WITH_BUMPERS, mines: 10,
    pegs: [{ x: -2.7, y: 4.6, holds: 4, cup: 'clam' }, { x: 2.7, y: 6.4, holds: 4, cup: 'clam' }, { x: -1.6, y: 10.2, holds: 3, cup: 'moon' }],
    bumpers: [{ x: 1.8, y: 10.8, radius: 0.8 }],
    table: { word: 'LAVA', slings: [{ side: -1, y: 8 }, { side: 1, y: 9.4 }], spinners: [{ x: 0, y: 7.6 }] },
  },
  {
    id: 'deep-2', world: 'deep', name: 'Under Pressure', seconds: 44, rings: 7, assist: 0.72, colors: FOUR, challenges: WITH_BUMPERS, mines: 7,
    pegs: [{ x: 0, y: 4.2, holds: 4, cup: 'cannon', path: { dx: 2.6, period: 7 } }, { x: 0, y: 7.8, holds: 3, cup: 'clam', path: { dx: 2.8, period: 6, phase: 0.33 } }, { x: 0, y: 11, holds: 4, cup: 'hoop', path: { dx: 2.8, period: 6, phase: 0.66 } }],
    bumpers: [{ x: -4.1, y: 6.2, radius: 0.55 }, { x: 4.1, y: 6.2, radius: 0.55 }],
    table: { word: 'LAVA', slings: [9.4] },
  },
  {
    id: 'deep-3', world: 'deep', name: 'Eruption', seconds: 60, rings: 8, assist: 0.8, colors: FOUR, challenges: WITH_BUMPERS, mines: 7,
    pegs: [{ x: -3, y: 4.6, holds: 3, cup: 'gorilla' }, { x: 3, y: 4.6, holds: 3, cup: 'cannon' }, { x: 0, y: 6.8, holds: 4, color: 'yellow', path: { dx: 1, period: 5 } }, { x: 0, y: 11.2, holds: 4, cup: 'moon', path: { dx: 2.6, period: 6 } }],
    bumpers: [{ x: -3.4, y: 9.4, radius: 0.7 }, { x: 3.4, y: 9.4, radius: 0.7 }],
    table: { word: 'LAVA', slings: [7.2] },
  },
  { id: 'deep-boss', world: 'deep', name: 'Grandma Lantern', seconds: 85, rings: 6, assist: 0.9, colors: FOUR, challenges: BOSS, boss: { id: 'angler', health: 225 } },
];

/** The toy as it was: two buttons, two pegs, ten rings and all the time in the world. */
export const CLASSIC = {
  id: 'classic', world: 'bathtub', name: 'The Old Toy', seconds: 1, rings: 10, assist: 0.55, colors: ['red', 'yellow', 'blue', 'green'], isZen: true,
  pegs: [{ x: -1.7, y: 6, holds: 5 }, { x: 1.7, y: 6, holds: 5 }],
};

export const stageOf = (id) => (id === CLASSIC.id ? CLASSIC : STAGES.find((stage) => stage.id === id));
export const stagesIn = (worldId) => STAGES.filter(({ world }) => world === worldId);
export const nextStage = (id) => STAGES[STAGES.findIndex((stage) => stage.id === id) + 1] ?? null;
