/** The cannon, the shooting gallery, and the promise that there is always something going on. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STAGES } from '../src/content/stages.js';
import { Round } from '../src/rules/round.js';
import { BLAST, CLOCK, JET, SHOT, TANK } from '../src/rules/tuning.js';
import { human } from '../tools/check/players.js';

const EMPTY = { id: 'test', rings: 0, colors: ['red'], seconds: 60, isZen: true, pegs: [{ x: 0, y: 5, holds: 3 }] };
const FRAME = 1 / 60;
const started = (stage = EMPTY) => {
  const round = new Round(stage, { seed: 2 });
  round.advance(CLOCK.ready + 0.1);
  round.takeEvents();
  return round;
};
const eventsOf = (round, seconds) => {
  round.advance(seconds);
  return round.takeEvents();
};
/** In the middle of the left jet, at this height. */
const inJet = (y) => ({ x: -(TANK.nozzleX - JET.lean * y), y });

test('a press fires at once, holding builds up, letting go blasts', () => {
  const round = started();
  round.press('left');
  assert.equal(round.water.puffs.length, 1, 'nobody waits for a shot');
  const names = eventsOf(round, BLAST.wait + BLAST.seconds + 0.05).map(({ name }) => name);
  assert.ok(names.includes('charging') && names.includes('charged'));
  assert.equal(round.charge.left, 1);
  round.release('left');
  assert.equal(round.charge.left, 0);
  assert.ok(eventsOf(round, FRAME).some(({ name }) => name === 'blast'));
  assert.ok(round.water.puffs.at(-1).isBlast);
});

test('a short tap is only a shot, and a button let go twice does nothing', () => {
  const round = started();
  round.press('right');
  round.advance(0.1);
  round.release('right');
  round.release('right');
  assert.ok(!round.takeEvents().some(({ name }) => name === 'blast'));
});

test('hammering is rapid fire: ten taps in a second are ten real shots', () => {
  const round = started();
  for (let i = 0; i < 10; i++) { round.press('left'); round.release('left'); round.advance(0.1); }
  const pumps = round.takeEvents().filter(({ name }) => name === 'pump');
  assert.equal(pumps.length, 10);
  assert.ok(pumps.every(({ power }) => power >= JET.weakest));
});

test('the end of a round lets go of every button', () => {
  const round = started();
  round.press('left');
  round.advance(1);
  round.end('lost');
  assert.equal(round.charge.left, 0);
  round.release('left');
  assert.ok(!round.takeEvents().some(({ name }) => name === 'blast'));
});

test('one shot pops one jelly once, and hits in a row are worth more', () => {
  const round = started();
  const points = [];
  for (let i = 0; i < 3; i++) {
    round.addThing('jelly', inJet(8));
    round.pump('left');
    points.push(...eventsOf(round, 0.5).filter(({ name }) => name === 'shot').map((event) => event.points));
  }
  assert.deepEqual(points, [100, 200, 300]);
  round.advance(SHOT.chainSeconds + 1);
  round.addThing('jelly', inJet(8));
  round.pump('left');
  assert.equal(eventsOf(round, 0.5).find(({ name }) => name === 'shot').points, 100);
});

test('a pufferfish takes three shots or one blast, and takes his neighbours with him', () => {
  for (const isBlast of [false, true]) {
    const round = started();
    round.addThing('puffer', { ...inJet(8), tough: 3 });
    round.addThing('jelly', { x: 0.5, y: 8 });
    const seen = [];
    if (isBlast) { round.water.blast('left', 1); seen.push(...eventsOf(round, 0.6)); }
    else for (let i = 0; i < 3; i++) { round.pump('left'); seen.push(...eventsOf(round, 0.4)); }
    const names = seen.map(({ name }) => name);
    assert.ok(names.includes('burst'), isBlast ? 'one blast' : 'three shots');
    assert.ok(names.includes('shot'), 'the neighbour');
    assert.equal(round.things.length, 0);
  }
});

test('a chest is full of gold', () => {
  const round = started();
  round.addThing('chest', { ...inJet(8), tough: 3 });
  round.water.blast('left', 1);
  round.advance(0.6);
  assert.equal(round.rings.filter(({ kind }) => kind === 'gold').length, 2);
});

test('water catches powers, scares urchins away and tickles bosses', () => {
  const round = started();
  round.addThing('power', { ...inJet(6), power: 'magnet' });
  round.pump('left');
  round.advance(0.5);
  assert.equal(round.power, 'magnet');
  round.addThing('mine', inJet(6));
  round.pump('left');
  assert.ok(eventsOf(round, 0.5).some(({ name }) => name === 'mine-burst'));
  for (const stage of STAGES.filter(({ boss }) => boss)) {
    const fight = new Round(stage, { seed: 4 });
    for (let t = 0; t < 12; t += 0.4) { fight.pump(t % 0.8 < 0.4 ? 'left' : 'right'); fight.advance(0.4); }
    assert.ok(fight.boss.health < fight.boss.fullHealth, `${stage.id} feels the water`);
  }
});

const COUNTS = new Set(['scored', 'boss-hit', 'shot', 'burst', 'treasure', 'fish', 'honk', 'extra', 'power', 'fever', 'crack', 'challenge-won']);
for (const stage of STAGES) test(`${stage.id}: it starts at once, and it is never boring`, () => {
  let quiet = 0;
  let total = 0;
  for (const seed of [1, 2, 3, 4]) {
    const round = new Round(stage, { seed });
    const player = human(seed);
    let last = 0;
    let first = null;
    for (; !round.isOver && round.seconds < 200;) {
      const choice = player.decide(round, FRAME);
      if (choice === 'power') round.usePower();
      else if (choice) round.pump(choice);
      round.advance(FRAME);
      if (!round.takeEvents().some(({ name }) => COUNTS.has(name))) continue;
      first ??= round.seconds;
      if (round.seconds - last > 3) quiet += round.seconds - last;
      last = round.seconds;
    }
    total += round.seconds;
    assert.ok(first < 5, `the first hit after ${first?.toFixed(1)} s`);
  }
  assert.ok(quiet / total < 0.15, `${Math.round((quiet / total) * 100)}% of the time nothing happens`);
});
