/**
 * Every tank in the game. A stage is only data:
 *   pegs       { x, y, holds, color, path: { dx, dy, period, phase } }   x -5..5, y 0..15, up is up
 *   bumpers    { x, y, radius }                 rings   how many swim at once
 *   mines      a sea urchin every so many seconds   assist  how much pegs help (1 = friendly, 0 = as cruel as the real toy)
 *   challenges what may suddenly happen (rules/challenges.js)
 */
const EASY = ['target', 'fish', 'golden'];
const ALL = ['target', 'fish', 'golden', 'speed', 'storm'];
const WITH_BUMPERS = [...ALL, 'boing'];
const FOUR = ['red', 'yellow', 'blue', 'green'];

export const STAGES = [
  // Bathtub Bay: learn to splash
  {
    id: 'bathtub-1', world: 'bathtub', name: 'First Splash', seconds: 80, rings: 4, assist: 1.25, colors: ['red', 'yellow'], challenges: EASY,
    pegs: [{ x: -1.7, y: 5, holds: 4, color: 'red' }, { x: 1.7, y: 5, holds: 4, color: 'yellow' }],
  },
  {
    id: 'bathtub-2', world: 'bathtub', name: 'Double Trouble', seconds: 85, rings: 4, assist: 1.15, colors: ['red', 'yellow', 'blue'], challenges: EASY,
    pegs: [{ x: -3, y: 4.5, holds: 3, color: 'red' }, { x: 0, y: 7.4, holds: 4, color: 'yellow' }, { x: 3, y: 4.5, holds: 3, color: 'blue' }],
  },
  {
    id: 'bathtub-3', world: 'bathtub', name: 'Soap Opera', seconds: 75, rings: 5, assist: 1, colors: ['red', 'yellow', 'blue'], challenges: [...EASY, 'boing'],
    pegs: [{ x: -2.4, y: 4.6, holds: 4, color: 'blue' }, { x: 2.4, y: 4.6, holds: 4, color: 'red' }, { x: 0, y: 9.6, holds: 3, color: 'yellow', path: { dx: 1.2, period: 8 } }],
    bumpers: [{ x: -3.4, y: 9.8, radius: 0.7 }, { x: 3.4, y: 9.8, radius: 0.7 }],
  },
  { id: 'bathtub-boss', world: 'bathtub', name: 'Sir Quackalot', seconds: 100, rings: 4, assist: 1.2, colors: FOUR, challenges: ['fish'], boss: { id: 'duck', health: 115 } },

  // Disco Reef: pegs that dance, bumpers that boing
  {
    id: 'disco-1', world: 'disco', name: 'Boogie Bubbles', seconds: 70, rings: 5, assist: 0.85, colors: ['pink', 'yellow', 'blue'], challenges: ALL,
    pegs: [{ x: -2.6, y: 5, holds: 4, color: 'pink', path: { dy: 0.9, period: 5 } }, { x: 0, y: 8.6, holds: 3, color: 'yellow' }, { x: 2.6, y: 5, holds: 4, color: 'blue', path: { dy: 0.9, period: 5, phase: 0.5 } }],
  },
  {
    id: 'disco-2', world: 'disco', name: 'Coral Groove', seconds: 75, rings: 5, assist: 0.85, colors: ['pink', 'yellow', 'green'], challenges: WITH_BUMPERS, mines: 13,
    pegs: [{ x: -3.1, y: 7.6, holds: 3, color: 'green' }, { x: 3.1, y: 7.6, holds: 3, color: 'pink' }, { x: 0, y: 4.4, holds: 5, color: 'yellow', path: { dx: 1.7, period: 7 } }],
    bumpers: [{ x: 0, y: 10.4, radius: 0.95 }],
  },
  {
    id: 'disco-3', world: 'disco', name: 'Mirror Ball', seconds: 75, rings: 5, assist: 0.75, colors: ['pink', 'yellow', 'blue', 'green'], challenges: WITH_BUMPERS, mines: 12,
    pegs: [{ x: -3.3, y: 4.6, holds: 3, color: 'pink' }, { x: -1.1, y: 8, holds: 3, color: 'yellow' }, { x: 1.1, y: 8, holds: 3, color: 'blue' }, { x: 3.3, y: 4.6, holds: 3, color: 'green' }],
    bumpers: [{ x: -3.3, y: 11.4, radius: 0.65 }, { x: 0, y: 12.6, radius: 0.8 }, { x: 3.3, y: 11.4, radius: 0.65 }],
  },
  { id: 'disco-boss', world: 'disco', name: 'Madame Octavia', seconds: 90, rings: 5, assist: 0.9, colors: FOUR, challenges: ['fish'], boss: { id: 'octopus', health: 280 } },

  // Sunken Arcade: the pinball world
  {
    id: 'arcade-1', world: 'arcade', name: 'Insert Coin', seconds: 60, rings: 5, assist: 0.7, colors: ['pink', 'blue', 'yellow'], challenges: WITH_BUMPERS, mines: 14,
    pegs: [{ x: -2.9, y: 5.4, holds: 4, color: 'blue' }, { x: 2.9, y: 5.4, holds: 4, color: 'pink' }, { x: 0, y: 11, holds: 3, color: 'yellow' }],
    bumpers: [{ x: -1.5, y: 8.7, radius: 0.6 }, { x: 1.5, y: 8.7, radius: 0.6 }, { x: 0, y: 6.2, radius: 0.6 }],
  },
  {
    id: 'arcade-2', world: 'arcade', name: 'High Score', seconds: 70, rings: 5, assist: 0.7, colors: FOUR, challenges: WITH_BUMPERS, mines: 11,
    pegs: [{ x: 0, y: 4.3, holds: 4, color: 'green', path: { dx: 2.4, period: 6.5 } }, { x: 0, y: 8.2, holds: 4, color: 'red', path: { dx: 2.6, period: 6.5, phase: 0.5 } }, { x: 0, y: 12, holds: 2, color: 'yellow' }],
    bumpers: [{ x: -4, y: 10.6, radius: 0.65 }, { x: 4, y: 10.6, radius: 0.65 }],
  },
  {
    id: 'arcade-3', world: 'arcade', name: 'Tilt!', seconds: 60, rings: 6, assist: 0.65, colors: FOUR, challenges: WITH_BUMPERS, mines: 10,
    pegs: [{ x: -3.3, y: 8.4, holds: 3, color: 'red', path: { dy: 1.3, period: 5 } }, { x: 0, y: 5, holds: 5, color: 'yellow' }, { x: 3.3, y: 8.4, holds: 3, color: 'blue', path: { dy: 1.3, period: 5, phase: 0.5 } }, { x: 0, y: 11.6, holds: 2, color: 'green' }],
    bumpers: [{ x: -1.7, y: 9.6, radius: 0.6 }, { x: 1.7, y: 9.6, radius: 0.6 }, { x: -2.4, y: 13, radius: 0.55 }, { x: 2.4, y: 13, radius: 0.55 }],
  },
  { id: 'arcade-boss', world: 'arcade', name: 'Captain Pinch', seconds: 120, rings: 5, assist: 1, colors: FOUR, challenges: ['fish'], boss: { id: 'crab', health: 74 } },

  // The Hungry Drain: crowded and slippery
  {
    id: 'drain-1', world: 'drain', name: 'Pipe Dream', seconds: 75, rings: 5, assist: 0.7, colors: ['green', 'yellow', 'red'], challenges: ALL, mines: 9,
    pegs: [{ x: -3.2, y: 4.6, holds: 3, color: 'green' }, { x: -1.1, y: 7, holds: 3, color: 'yellow' }, { x: 1.1, y: 9.4, holds: 3, color: 'red' }, { x: 3.2, y: 11.4, holds: 3, color: 'green' }],
  },
  {
    id: 'drain-2', world: 'drain', name: 'Down the Plug', seconds: 65, rings: 5, assist: 0.6, colors: FOUR, challenges: WITH_BUMPERS, mines: 9,
    pegs: [{ x: -2.7, y: 5, holds: 4, color: 'blue', path: { dx: 0.9, dy: 0.6, period: 6 } }, { x: 2.7, y: 5, holds: 4, color: 'red', path: { dx: 0.9, dy: -0.6, period: 6 } }, { x: 0, y: 10.4, holds: 4, color: 'yellow', path: { dx: 2.6, period: 9 } }],
    bumpers: [{ x: 0, y: 7.6, radius: 0.85 }],
  },
  {
    id: 'drain-3', world: 'drain', name: 'Clogged', seconds: 75, rings: 6, assist: 0.6, colors: FOUR, challenges: WITH_BUMPERS, mines: 7,
    pegs: [{ x: -3.5, y: 6, holds: 3, color: 'red' }, { x: -1.2, y: 4.2, holds: 3, color: 'yellow' }, { x: 1.2, y: 4.2, holds: 3, color: 'green' }, { x: 3.5, y: 6, holds: 3, color: 'blue' }, { x: 0, y: 10.4, holds: 3, color: 'yellow', path: { dx: 1.6, period: 7 } }],
    bumpers: [{ x: -2.6, y: 10, radius: 0.7 }, { x: 2.6, y: 10, radius: 0.7 }],
  },
  { id: 'drain-boss', world: 'drain', name: 'Gurgle', seconds: 95, rings: 5, assist: 0.75, colors: FOUR, challenges: ['fish'], boss: { id: 'drain', health: 400 } },

  // The Deep End: everything at once
  {
    id: 'deep-1', world: 'deep', name: 'Night Light', seconds: 65, rings: 5, assist: 0.55, colors: ['blue', 'green', 'pink'], challenges: WITH_BUMPERS, mines: 9,
    pegs: [{ x: -2.4, y: 5, holds: 4, color: 'green', path: { dx: 1.3, period: 6 } }, { x: 2.4, y: 7.6, holds: 4, color: 'pink', path: { dx: 1.3, period: 6, phase: 0.5 } }, { x: -2.4, y: 10.6, holds: 3, color: 'blue', path: { dx: 1.3, period: 6 } }],
    bumpers: [{ x: 3.6, y: 11.8, radius: 0.65 }],
  },
  {
    id: 'deep-2', world: 'deep', name: 'Under Pressure', seconds: 75, rings: 6, assist: 0.55, colors: FOUR, challenges: WITH_BUMPERS, mines: 7,
    pegs: [{ x: 0, y: 4.2, holds: 4, color: 'red', path: { dx: 3, period: 7 } }, { x: 0, y: 7.6, holds: 4, color: 'blue', path: { dx: 3, period: 7, phase: 0.33 } }, { x: 0, y: 11, holds: 4, color: 'yellow', path: { dx: 3, period: 7, phase: 0.66 } }],
    bumpers: [{ x: -4.1, y: 6.6, radius: 0.55 }, { x: 4.1, y: 6.6, radius: 0.55 }],
  },
  {
    id: 'deep-3', world: 'deep', name: 'The Last Bubble', seconds: 100, rings: 6, assist: 0.6, colors: FOUR, challenges: WITH_BUMPERS, mines: 6,
    pegs: [{ x: -3.2, y: 5, holds: 3, color: 'red', path: { dy: 1, period: 5 } }, { x: 0, y: 6.6, holds: 4, color: 'yellow', path: { dx: 1.2, period: 5 } }, { x: 3.2, y: 5, holds: 3, color: 'blue', path: { dy: 1, period: 5, phase: 0.5 } }, { x: 0, y: 11.6, holds: 4, color: 'green', path: { dx: 2.6, period: 8 } }],
    bumpers: [{ x: -3.2, y: 9.8, radius: 0.7 }, { x: 3.2, y: 9.8, radius: 0.7 }],
  },
  { id: 'deep-boss', world: 'deep', name: 'Grandma Lantern', seconds: 115, rings: 5, assist: 0.85, colors: FOUR, challenges: ['fish'], boss: { id: 'angler', health: 165 } },
];

/** The toy as it was: two buttons, two pegs, ten rings and all the time in the world. */
export const CLASSIC = {
  id: 'classic', world: 'bathtub', name: 'The Old Toy', seconds: 1, rings: 10, assist: 0.55, colors: ['red', 'yellow', 'blue', 'green'], isZen: true,
  pegs: [{ x: -1.7, y: 6, holds: 5 }, { x: 1.7, y: 6, holds: 5 }],
};

export const stageOf = (id) => (id === CLASSIC.id ? CLASSIC : STAGES.find((stage) => stage.id === id));
export const stagesIn = (worldId) => STAGES.filter(({ world }) => world === worldId);
export const nextStage = (id) => STAGES[STAGES.findIndex((stage) => stage.id === id) + 1] ?? null;
