/** A bot plays every tank several times: they can all be beaten, they are not over at once, and surprises really happen. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLASSIC, STAGES } from '../src/content/stages.js';
import { WORLDS } from '../src/content/worlds.js';
import { SONGS } from '../src/content/songs/index.js';
import { TOYS } from '../src/content/toys.js';
import { BOSS_WORDS, CHALLENGE_WORDS, POWER_WORDS } from '../src/content/words.js';
import { BOSS_IDS } from '../src/rules/bosses/index.js';
import { CHALLENGES } from '../src/rules/challenges.js';
import { POWER_IDS } from '../src/rules/powers.js';
import { RING, TANK } from '../src/rules/tuning.js';
import { play } from './support.js';

const SEEDS = [1, 2, 3, 4, 5, 6];
const seen = new Set();

for (const stage of [...STAGES, CLASSIC]) test(`${stage.id} can be beaten`, () => {
  const games = SEEDS.map((seed) => play(stage, { seed, watch: (_, events) => events.forEach(({ name, id }) => { seen.add(name); if (id) seen.add(id); }) }));
  const won = games.filter(({ round }) => round.phase === 'won');
  assert.ok(won.length >= SEEDS.length - 2, `only ${won.length} of ${SEEDS.length}`);
  assert.ok(won.every(({ seconds }) => seconds > 6), 'that was too easy');
});

test('everything that can happen does happen', () => {
  for (const name of ['fever', 'power', 'peg-full', 'near-miss', 'bump', 'mine', 'challenge-won', 'drama', 'trapped', 'swallow', 'boss-angry', 'boss-down', 'sling', 'spin', 'letter', 'jackpot', 'jackpot-lost', ...Object.keys(CHALLENGES)]) assert.ok(seen.has(name), name);
});

test('pegs keep away from the walls and from each other', () => {
  for (const { id, pegs = [] } of STAGES) for (const peg of pegs) {
    const { dx = 0 } = peg.path ?? {};
    assert.ok(Math.abs(peg.x) + Math.abs(dx) + RING.radius < TANK.right, `${id}: a peg swings into the wall`);
    for (const other of pegs) if (other !== peg) assert.ok(Math.hypot(peg.x - other.x, peg.y - other.y) > 1.9 || peg.path || other.path, `${id}: two pegs are too close`);
  }
});

test('the pinball keeps out of the way of the targets, and every tank without a boss has some', () => {
  for (const { id, boss, table, pegs = [], bumpers = [] } of STAGES) {
    if (boss) continue;
    assert.match(table.word, /^[A-Z]{4}$/, id);
    const slings = table.slings.flatMap((sling) => (typeof sling === 'number' ? [{ side: -1, y: sling }, { side: 1, y: sling }] : [sling]));
    for (const { x, y, path: { dx = 0, dy = 0 } = {} } of pegs) {
      for (const sling of slings) assert.ok(5 - (sling.side * x + Math.abs(dx)) > 1.65 || Math.abs(y + 0.8 - sling.y) > 1.6 + Math.abs(dy), `${id}: a slingshot is too close to a target`);
      for (const spinner of table.spinners ?? []) assert.ok(Math.abs(spinner.x - x) > 1.6 || spinner.y < y - 0.4 || spinner.y > y + Math.abs(dy) + 1, `${id}: a spinner sits in a target`);
    }
    for (const spinner of table.spinners ?? []) for (const { x, y, radius } of bumpers) assert.ok(Math.hypot(spinner.x - x, spinner.y - y) > radius + 0.35, `${id}: a spinner sits in a bumper`);
  }
});

test('names, songs and words exist for everything', () => {
  assert.equal(new Set(STAGES.map(({ id }) => id)).size, STAGES.length);
  for (const world of WORLDS) {
    assert.ok(SONGS[world.song] && SONGS[world.bossSong], world.id);
    assert.equal(STAGES.filter((stage) => stage.world === world.id).length, 4);
  }
  for (const id of BOSS_IDS) assert.ok(BOSS_WORDS[id] && STAGES.some(({ boss }) => boss?.id === id), id);
  for (const id of POWER_IDS) assert.ok(POWER_WORDS[id], id);
  for (const id of Object.keys(CHALLENGES)) assert.ok(CHALLENGE_WORDS[id], id);
  assert.ok(TOYS.every(({ stars }) => stars <= STAGES.length * 3), 'every toy can be earned');
});
