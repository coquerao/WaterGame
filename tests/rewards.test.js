/** Coins, capsules, ducks and medals. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DUCKS } from '../src/content/ducks.js';
import { AWARD_WORDS, REMARKS, TAUNTS } from '../src/content/jokes.js';
import { BOSS_WORDS, CHALLENGE_WORDS } from '../src/content/words.js';
import { CLASSIC, STAGES } from '../src/content/stages.js';
import { AWARDS, awardFor, Tally } from '../src/rules/awards.js';
import { CHALLENGES } from '../src/rules/challenges.js';
import { Dice } from '../src/rules/dice.js';
import { openCapsule, PAY, payFor } from '../src/rules/rewards.js';
import { Round } from '../src/rules/round.js';
import { play } from './support.js';

const pay = (more) => payFor({ isWon: true, starCount: 1, isBoss: false, streak: 1, ...more }).coins;

test('every round pays, and winning in a row pays more', () => {
  assert.ok(pay({ isWon: false }) > 0);
  assert.ok(pay() > pay({ isWon: false }));
  assert.ok(pay({ starCount: 3 }) > pay());
  assert.ok(pay({ isBoss: true }) > pay());
  assert.ok(pay({ streak: 3 }) > pay({ streak: 2 }));
  assert.equal(pay({ streak: 50 }), pay({ streak: 90 }), 'a streak does not grow forever');
});

test('capsules are kind: the whole collection comes together in a reasonable time', () => {
  for (let seed = 1; seed < 9; seed++) {
    const dice = new Dice(seed);
    const owned = ['bill'];
    let capsules = 0;
    while (owned.length < DUCKS.length && capsules < 500) {
      const { prize, isNew } = openCapsule(DUCKS, owned, () => dice.roll());
      assert.equal(isNew, !owned.includes(prize.id));
      if (isNew) owned.push(prize.id);
      capsules++;
    }
    assert.ok(capsules < 90, `${capsules} capsules`);
  }
  assert.equal(openCapsule(DUCKS, DUCKS.map(({ id }) => id), () => 0.99).isNew, false);
  assert.ok(PAY.twin < PAY.capsule);
});

test('every duck can be painted and has something to say', () => {
  const painters = readFileSync(new URL('../src/view/ducks.js', import.meta.url), 'utf8');
  assert.equal(new Set(DUCKS.map(({ id }) => id)).size, DUCKS.length);
  for (const { id, wears, line, color, voice } of DUCKS) {
    for (const part of wears) assert.match(painters, new RegExp(`^  ${part}\\(`, 'm'), `${id} wears ${part}`);
    assert.ok(line.length > 5 && line.length < 60 && voice > 0.3 && voice < 2);
    assert.match(color, /^#[0-9a-f]{6}$/);
  }
});

test('nobody is speechless, and everything fits in a small bubble', () => {
  for (const [name, lines] of Object.entries({ ...REMARKS, ...TAUNTS })) for (const line of lines) assert.ok(line.length <= 48, `${name}: ${line}`);
  assert.deepEqual(Object.keys(TAUNTS).toSorted(), Object.keys(BOSS_WORDS).toSorted());
  assert.deepEqual(Object.keys(CHALLENGE_WORDS).toSorted(), Object.keys(CHALLENGES).toSorted());
  assert.deepEqual(Object.keys(AWARD_WORDS).toSorted(), AWARDS.map(({ id }) => id).toSorted());
});

test('there is a medal for everybody', () => {
  const tally = new Tally();
  const { round } = play(STAGES[0], { watch: (_, events) => events.forEach((event) => tally.hear(event)) });
  assert.ok(tally.pumps > 0);
  for (const roll of [0, 0.5, 0.99]) assert.ok(AWARD_WORDS[awardFor(tally, round, roll).id]);
  assert.equal(awardFor(new Tally(), new Round(CLASSIC)).id, 'squeaker');
});

test('on opposite day left is right, and afterwards it is left again', () => {
  const round = new Round(STAGES[0]);
  const clean = CHALLENGES.opposite.begin(round);
  round.pump('left');
  assert.ok(round.water.puffs[0].x > 0);
  clean();
  round.pump('left');
  assert.ok(round.water.puffs[1].x < 0);
});

test('ducks on parade honk once, tumble, and march on', () => {
  const round = new Round(STAGES[0]);
  round.advance(2);
  round.takeEvents();
  const duck = round.addThing('parade', { x: 0, y: 12, vx: 0 });
  round.addRing({ x: 0, y: 12 });
  round.advance(0.2);
  assert.equal(round.takeEvents().filter(({ name }) => name === 'honk').length, 1);
  assert.ok(round.things.includes(duck));
});
