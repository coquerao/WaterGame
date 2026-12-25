/** What looks as if it had room must never say no, what swims must always be of use, and everybody can win. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STAGES } from '../src/content/stages.js';
import { CUPS } from '../src/rules/pegs.js';
import { Round } from '../src/rules/round.js';
import { play } from './support.js';

const HOLDS = 4;
const FRAME = 1 / 60;

/** A tank with one target that has `fill` things inside, and another one far away, so the round goes on. */
function halfFull(cup, fill, wait) {
  const round = new Round({ id: 'test', rings: 0, colors: ['red'], seconds: 99, pegs: [{ x: 0, y: 4, holds: HOLDS, cup }, { x: 4, y: 12, holds: 1, cup }] }, { seed: 3 });
  const [target] = round.pegs;
  round.advance(2 + wait);
  for (let i = 0; i < fill; i++) target.add(round.addRing({ x: 0, y: 5, toss: target.takes }));
  round.advance(0.4);
  round.takeEvents();
  return { round, target };
}

for (const cup of [undefined, ...Object.keys(CUPS)]) test(`${cup ?? 'peg'}: the last place is as easy as the first, and a full one takes one more for a bonus`, () => {
  const isLid = Boolean(CUPS[cup]?.opens);
  for (let fill = 0; fill <= HOLDS; fill++) for (const dx of [-0.5, 0, 0.5]) for (const wait of [0, 1, 2, 3]) {
    const { round, target } = halfFull(cup, fill, wait);
    if (isLid && fill === HOLDS) { assert.ok(target.isShut, 'a full one with a lid stays shut'); continue; }
    round.addRing({ x: dx, y: target.tip + 3, toss: target.takes });
    let events = [];
    for (let t = 0; t < 7 && !events.some(({ name }) => name === 'hook'); t += FRAME) { round.advance(FRAME); events = events.concat(round.takeEvents()); }
    if (!isLid) assert.ok(events.some(({ name }) => name === (fill < HOLDS ? 'scored' : 'extra')), `${fill} of ${HOLDS} inside, dropped at ${dx}`);
    else assert.ok(events.some(({ name }) => name === 'scored' || name === 'knock'), `a lid lets you in or knocks you back: ${fill} inside, at ${dx}`);
    assert.ok(target.rings.length <= HOLDS, 'never more than fit');
  }
});

for (const stage of STAGES.filter(({ boss }) => !boss)) test(`${stage.id}: whatever swims is of use, until the last place is taken`, () => {
  for (const seed of [1, 2, 3, 4]) {
    let without = 0;
    play(stage, { seed, skill: 0.4, watch(round) {
      if (!round.isPlaying) return;
      const needed = new Set(round.pegs.filter(({ isDone }) => !isDone).map(({ takes }) => takes));
      for (const { toss } of round.freeRings) assert.ok(needed.has(toss) || !needed.size, `a useless ${toss}`);
      without = round.freeRings.length ? 0 : without + FRAME;
      assert.ok(without < 2, 'nothing left to toss');
    } });
  }
});
