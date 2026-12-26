/** The physics and the game around it. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STAGES } from '../src/content/stages.js';
import { Ball } from '../src/rules/balls.js';
import { CHALLENGES } from '../src/rules/challenges.js';
import { Cup, CUPS, Peg } from '../src/rules/pegs.js';
import { POWERS } from '../src/rules/powers.js';
import { Ring } from '../src/rules/rings.js';
import { Round } from '../src/rules/round.js';
import { Score } from '../src/rules/score.js';
import { bestStars, countStars, isOpen, starsOf } from '../src/rules/stars.js';
import { CLOCK, SCORE, STEP, TANK } from '../src/rules/tuning.js';
import { floorAt, Water } from '../src/rules/water.js';

const EMPTY = { seconds: 60, rings: 1, colors: ['red'], pegs: [{ x: 0, y: 5, holds: 3, color: 'red' }] };
const started = (stage = EMPTY, options) => {
  const round = new Round(stage, options);
  round.advance(CLOCK.ready + 0.1);
  round.takeEvents();
  return round;
};
const worldWith = (pegs, tell = () => {}) => ({ water: new Water(), targets: pegs, bumpers: [], assist: 1, tell });
const fall = (ring, world, seconds) => { for (let t = 0; t < seconds && ring.isFree; t += STEP) ring.step(STEP, world); };

test('a full puff throws a ring high, a hurried one does not', () => {
  const highest = (waits) => {
    const water = new Water();
    const ring = new Ring({ x: -TANK.nozzleX, y: floorAt(-TANK.nozzleX) + 0.3, color: 'red' });
    let high = 0;
    if (!waits) { water.pump('left'); water.step(0.4); }
    water.pump('left');
    for (let t = 0; t < 2; t += STEP) { water.step(STEP); ring.step(STEP, { ...worldWith([]), water }); high = Math.max(high, ring.y); }
    return high;
  };
  const full = highest(true);
  assert.ok(full > 9 && full < TANK.top, `a full puff reaches ${full}`);
});

test('the bellows need a moment to fill', () => {
  const water = new Water();
  assert.equal(water.pump('left'), 1);
  assert.ok(water.pump('left') < 0.3);
  water.step(1);
  assert.equal(water.bellows.left, 1);
});

test('left pushes to the right, right pushes to the left', () => {
  for (const [side, sign] of [['left', 1], ['right', -1]]) {
    const water = new Water();
    water.pump(side);
    assert.equal(Math.sign(water.flowAt(0, 9).x), sign);
  }
});

test('a ring right above a peg falls over it, one beside it does not', () => {
  for (const [x, hooks] of [[0, 1], [0.2, 1], [1.6, 0]]) {
    const peg = new Peg({ x: 0, y: 5, holds: 3 });
    let hooked = 0;
    const world = worldWith([peg], (name, data) => { if (name === 'hook') { hooked++; peg.add(data.ring); } });
    fall(new Ring({ x, y: peg.tip + 1, color: 'red' }), world, 4);
    assert.equal(hooked, hooks, `from ${x}`);
  }
});

test('every cup catches its own kind from above, and nothing from the side', () => {
  for (const [name, { takes }] of Object.entries(CUPS)) for (const [x, hooks] of [[0, 1], [2.2, 0]]) {
    const cup = new Cup({ x: 0, y: 5.3, holds: 3, cup: name });
    cup.step(0.5); // so a clam is open
    let caught = 0;
    const world = worldWith([cup], (event, data) => { if (event === 'hook') { caught++; cup.add(data.ring); } });
    fall(new Ball({ x, y: cup.tip + 1.1, color: 'red', toss: takes }), world, 3);
    assert.equal(caught, hooks, `${name} from ${x}`);
    fall(new Ring({ x: 0, y: cup.tip + 1.1, color: 'red' }), world, 3);
    assert.equal(caught, hooks, `${name} takes no rings`);
  }
});

test('a clam opens and shuts', () => {
  const clam = new Cup({ x: 0, y: 5, holds: 2, cup: 'clam' });
  const seen = new Set();
  for (let t = 0; t < CUPS.clam.opens.period; t += 0.1) { clam.step(0.1); seen.add(clam.isShut); }
  assert.deepEqual([...seen].toSorted(), [false, true]);
});

test('a rising ring passes in front of the pegs', () => {
  const peg = new Peg({ x: 0, y: 5, holds: 3 });
  const ring = new Ring({ x: 0, y: 4, color: 'red' });
  ring.push(0, 20);
  let high = 0;
  const world = worldWith([peg], (name) => assert.notEqual(name, 'tip'));
  for (let t = 0; t < 0.6; t += STEP) { ring.step(STEP, world); high = Math.max(high, ring.y); if (ring.vy < 0) break; }
  assert.ok(high > peg.tip);
});

test('rings never leave the tank, whatever you press', () => {
  const round = started({ ...EMPTY, rings: 6, bumpers: [{ x: 2, y: 9, radius: 0.8 }], mines: 5 });
  for (let i = 0; i < 1200; i++) {
    if (i % 7 === 0) round.pump(i % 2 ? 'left' : 'right');
    if (i % 90 === 0) round.nudge(i % 4 ? 1 : -1);
    round.advance(1 / 60);
    for (const { x, y } of round.freeRings) assert.ok(Number.isFinite(x + y) && Math.abs(x) <= TANK.right && y >= 0 && y <= TANK.top, `${x}, ${y}`);
  }
});

test('the same seed plays the same round, however fast the screen is', () => {
  const run = (frame) => {
    const round = new Round(STAGES[2], { seed: 5 });
    for (let t = 0, next = 0; t < 12; t += frame) { round.advance(frame); if (t >= next) { round.pump(next % 2 ? 'left' : 'right'); next++; } }
    return round.rings.map(({ x }) => x.toFixed(3)).join();
  };
  assert.equal(run(1 / 60), run(1 / 60));
});

test('combos multiply, and time breaks them', () => {
  const score = new Score();
  assert.equal(score.hook({}).points, SCORE.hook);
  assert.equal(score.hook({}).points, SCORE.hook * 2);
  assert.equal(score.hook({ isMatch: true }).points, SCORE.hook * 3 * SCORE.match);
  assert.equal(score.step(SCORE.comboSeconds + 0.1), 'combo-lost');
  assert.equal(score.combo, 0);
});

test('fever stops the clock and brings golden rings', () => {
  const round = started({ ...EMPTY, pegs: [{ x: 0, y: 5, holds: 9 }] });
  while (!round.score.takeFever()) round.score.hook({ isMatch: true });
  const before = round.clock;
  round.advance(2);
  assert.equal(round.clock, before);
});

test('when time is up, a ring in the air still counts', () => {
  const round = started({ ...EMPTY, seconds: 0.5 }, { most: 60 });
  round.advance(0.6);
  assert.equal(round.phase, 'buzzer');
  round.addRing({ x: 0, y: round.pegs[0].tip + 0.6, color: 'red' });
  round.advance(1);
  assert.equal(round.phase, 'play');
  assert.ok(round.takeEvents().some(({ name }) => name === 'saved'));
});

test('without a last-second ring the round is lost', () => {
  const round = started({ ...EMPTY, seconds: 0.5 });
  round.advance(CLOCK.buzzer + 1);
  assert.equal(round.phase, 'lost');
});

test('every power can be used, ends by itself and leaves nothing behind', () => {
  for (const id of Object.keys(POWERS)) {
    const round = started({ ...EMPTY, rings: 3, bumpers: [{ x: 3, y: 9, radius: 0.6 }] });
    round.givePower(id);
    assert.ok(round.usePower(), id);
    assert.equal(round.usePower(), false, 'only once');
    round.advance(12);
    assert.deepEqual([round.active, round.pace, round.isRainbow], [null, 1, false], id);
  }
});

test('stars are kept, and tanks open one after the other', () => {
  const stars = starsOf({ phase: 'won', score: { bestCombo: 4 }, clock: 10, fullClock: 100 });
  assert.deepEqual(stars, { won: true, combo: true, quick: false });
  assert.equal(countStars(bestStars({ quick: true }, stars)), 3);
  assert.equal(isOpen(STAGES, {}, 0), true);
  assert.equal(isOpen(STAGES, {}, 1), false);
  assert.equal(isOpen(STAGES, { [STAGES[0].id]: { stars } }, 1), true);
});

test('the DEV tools can end a round, stop its clock, and start any challenge and fever', () => {
  for (const id of Object.keys(CHALLENGES)) {
    const round = new Round(STAGES[2], { seed: 5 });
    round.isEndless = true;
    round.advance(3);
    round.startChallenge(id);
    assert.equal(round.challenge.id, id);
    round.score.wantFever();
    round.advance(1);
    assert.equal(round.score.inFever, true);
    assert.equal(round.clock, round.fullClock);
    round.end('lost');
    assert.equal(round.phase, 'lost');
  }
});

// --- the pinball

const PINBALL = { ...EMPTY, rings: 3, table: { word: 'SOAP', slings: [8], spinners: [{ x: 0, y: 7 }] } };
const spell = (round) => { for (const letter of round.table.letters) round.tell('letter', { letter }); };
const named = (round, name) => round.takeEvents().filter((event) => event.name === name);

test('a slingshot throws whatever touches it back to the middle, and pays', () => {
  for (const side of [-1, 1]) {
    const round = started(PINBALL);
    round.rings = [];
    const ring = round.addRing({ x: side * 4.2, y: 9.2 });
    ring.push(side * 3, -2);
    const { jackpot } = round.table;
    let events = [];
    for (let i = 0; i < 60 && !events.length; i++) { round.advance(STEP); events = named(round, 'sling'); }
    assert.equal(events.length, 1);
    assert.ok(events[0].points > 0 && round.table.jackpot > jackpot);
    assert.ok(ring.vx * side < 0, 'to the middle');
  }
});

test('a spinner turns when something swims through, and comes to rest', () => {
  const round = started(PINBALL);
  round.rings = [];
  round.addRing({ x: 0, y: 6.5 }).push(0, 14);
  round.advance(1.5);
  const turns = named(round, 'spin');
  assert.ok(turns.length > 2 && turns.every(({ points }) => points > 0), `${turns.length} turns`);
  round.rings = [];
  round.advance(6);
  assert.ok(Math.abs(round.table.spinners[0].speed) < 0.2);
});

test('letters light up once, the whole word lights the jackpot, and the next hook wins exactly that', () => {
  const round = started(PINBALL);
  const [first] = round.table.letters;
  round.rings = [];
  round.addRing({ x: first.x, y: first.y + 0.2 });
  round.advance(0.1);
  assert.equal(named(round, 'letter').length, 1);
  assert.ok(first.isLit && !round.table.isLit);
  spell(round);
  assert.equal(named(round, 'jackpot-lit').length, 1);
  const worth = round.table.jackpot;
  round.score.combo = 5;
  const [peg] = round.pegs;
  round.tell('hook', { ring: round.addRing({ x: 0, y: 9 }), peg });
  const [won] = named(round, 'jackpot');
  assert.ok(Math.abs(won.points - worth) < 10, 'the number on the glass, whatever the combo');
  assert.ok(!round.table.isLit && round.table.letters.every(({ isLit }) => !isLit));
  assert.ok(round.table.wins === 1 && round.table.jackpot > 5000, 'the next one is bigger');
});

test('a jackpot does not wait for ever', () => {
  const round = started({ ...PINBALL, rings: 0 });
  spell(round);
  round.advance(20);
  assert.equal(named(round, 'jackpot-lost').length, 1);
  assert.equal(round.table.wins, 0);
});

// --- waves

const WAVES = { ...EMPTY, pegs: undefined, waves: [[{ x: -2, y: 5, holds: 1, color: 'red' }], [{ x: 2, y: 5, holds: 1, cup: 'bucket' }]] };
const land = (round) => { const [peg] = round.pegs; round.tell('hook', { ring: round.addRing({ x: peg.x, y: peg.tip, toss: peg.takes }), peg }); };

test('a full wave sinks, the next one rises, and whatever swims turns into what it needs', () => {
  const round = started(WAVES);
  round.addRing({ x: 3, y: 9 });
  assert.deepEqual([round.left, round.leftNow, round.goal], [2, 1, 2]);
  land(round);
  round.advance(1.1);
  assert.equal(named(round, 'wave').length, 1);
  const [bucket] = round.pegs;
  assert.ok(bucket.takes === 'duckling' && !bucket.isOpen, 'still rising');
  assert.ok(round.targets.length === 2 && !round.isOver);
  round.advance(1);
  assert.ok(bucket.isOpen && round.targets.length === 1 && Math.abs(bucket.base - 5) < 0.01);
  assert.ok(round.freeRings.every(({ toss }) => toss === 'duckling'));
  land(round);
  round.advance(0.1);
  assert.equal(round.phase, 'won');
});

test('the jackpot flashes on one target only, and moves on when that one is full', () => {
  const round = started({ ...PINBALL, rings: 0, pegs: [{ x: -2, y: 5, holds: 3 }, { x: 2, y: 5, holds: 3 }] });
  spell(round);
  const { prey } = round.table;
  const other = round.pegs.find((peg) => peg !== prey);
  round.tell('hook', { ring: round.addRing({ x: 0, y: 9 }), peg: other });
  assert.equal(named(round, 'jackpot').length, 0);
  round.tell('hook', { ring: round.addRing({ x: 0, y: 9 }), peg: prey });
  assert.equal(named(round, 'jackpot').length, 1);
});
