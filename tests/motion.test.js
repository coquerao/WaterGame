/** Nobody snaps: every dance, act and comedy is played at 60 pictures a second with music, and nothing may jump from one picture to the next. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECT_NAMES } from '../src/audio/band.js';
import { FRIENDS, SPECIES_WORDS } from '../src/content/friends.js';
import { SKETCH_LINES } from '../src/content/jokes.js';
import { ACTS } from '../src/ui/acts.js';
import { DANCES } from '../src/ui/dances.js';
import { FLOOR } from '../src/ui/moves.js';
import { Puppet } from '../src/ui/puppet.js';
import { mirror, SKETCHES } from '../src/ui/sketches.js';
import { PROPS } from '../src/view/props.js';

const FRAME = 1 / 60;
const BEATS = 2.4;             // a second
const SPOTS = [[0, -1.1], [0, 1.1], [0.6, 0.3]];
const oneOf = (species) => FRIENDS.find((friend) => friend.species === species);

/** Where a spot of the body is on the screen, as `Puppet.draw` puts it there. */
function placeOf({ x, y, angle, pivot, sx, sy, size, lean }, [px, py]) {
  const [bx, by] = [(px - lean * (py - FLOOR)) * sx, (py - pivot) * sy];
  return [x + (bx * Math.cos(angle) - by * Math.sin(angle)) * size, FLOOR + y + (pivot - FLOOR + bx * Math.sin(angle) + by * Math.cos(angle)) * size];
}

/** @returns the longest way that any spot goes in one picture, and the hardest change of the arms and the head */
function watch(puppet, seconds, act = () => {}) {
  const most = { body: 0, arms: 0, head: 0, at: 0 };
  let before = null;
  for (let i = 0; i < seconds / FRAME; i++) {
    act(i * FRAME);
    puppet.step(FRAME, (1 - ((i * FRAME * BEATS) % 1)) ** 2);
    const { pose } = puppet;
    const now = { spots: SPOTS.map((spot) => placeOf(pose, spot)), arms: [pose.armL, pose.armR], head: [pose.headAngle, pose.headX * 2, pose.headY * 2] };
    if (before && !pose.isHidden && Math.abs(pose.x) < 3.3 && pose.y > -4) {
      const body = Math.max(...now.spots.map(([x, y], k) => Math.hypot(x - before.spots[k][0], y - before.spots[k][1])));
      if (body > most.body) Object.assign(most, { body, at: i * FRAME });
      most.arms = Math.max(most.arms, ...now.arms.map((value, k) => Math.abs(value - before.arms[k])));
      most.head = Math.max(most.head, ...now.head.map((value, k) => Math.abs(value - before.head[k])));
    }
    before = pose.isHidden ? null : now;
  }
  return most;
}

for (const species of Object.keys(SPECIES_WORDS)) test(`the ${species} dances like water`, () => {
  assert.ok(DANCES[species] && ACTS[species], 'a dance and a trick of its own');
  const puppet = new Puppet(oneOf(species));
  puppet.dances = true;
  const { body, arms, head, at } = watch(puppet, 24);
  assert.ok(body < 0.095, `the body jumps ${body.toFixed(3)} after ${at.toFixed(2)} s`);
  assert.ok(arms < 0.09 && head < 0.055, `arms ${arms.toFixed(3)}, head ${head.toFixed(3)}`);
});

test('acts flow into each other, also when somebody interrupts them', () => {
  for (const name of Object.keys(ACTS)) {
    const puppet = new Puppet(oneOf(ACTS[name] && SPECIES_WORDS[name] ? name : 'duck'));
    puppet.dances = true;
    let next = 0.5;
    const { body, arms, at } = watch(puppet, 7, (now) => { if (now >= next) { puppet.play(name); next = now + 2.1; } });
    assert.ok(body < 0.46, `${name}: ${body.toFixed(2)} at ${at.toFixed(2)} s`);
    assert.ok(arms < 0.16, `${name}: arms ${arms.toFixed(2)}`);
  }
});

const comedies = { ...SKETCHES, mirror: mirror(false), copy: mirror(true) };

test('the comedies are smooth from the first picture to the dance after them', () => {
  for (const [name, sketch] of Object.entries(comedies)) {
    const puppet = new Puppet(oneOf('shark'));
    puppet.dances = true;
    puppet.perform(sketch, 'cheer');
    const { body, arms, at } = watch(puppet, sketch.seconds + 3);
    assert.ok(body < 0.55, `${name}: ${body.toFixed(2)} at ${at.toFixed(2)} s`);
    assert.ok(arms < 0.16, `${name}: arms ${arms.toFixed(2)}`);
  }
});

test('every comedy has its sounds, its lines, its props and somebody who plays it, and is over when it says so', () => {
  const eyes = new Set(['open', 'happy', 'wide', 'hearts', 'stars', 'dizzy', 'tired', 'shut']);
  for (const [name, { seconds, cues, lines, at }] of Object.entries(comedies)) {
    assert.ok(seconds > 4 && seconds < 7, `${name}: long enough to laugh, short enough to see again`);
    for (const [when, sound] of cues) assert.ok(when < seconds && EFFECT_NAMES.includes(sound), `${name}: ${sound}`);
    for (const [when, line] of lines) assert.ok(when < seconds && SKETCH_LINES[line], `${name}: ${line}`);
    for (let s = 0; s <= seconds; s += FRAME) {
      const { props = [], eyes: look = 'open', ...pose } = at(s);
      assert.ok(eyes.has(look), `${name}: ${look}`);
      for (const { kind } of props) assert.ok(PROPS[kind], `${name}: ${kind}`);
      for (const [channel, value] of Object.entries(pose)) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${name}: ${channel} at ${s}`);
    }
  }
  for (const name of Object.keys(SKETCHES)) assert.ok(FRIENDS.some(({ enters }) => enters === name), `nobody plays ${name}`);
  for (const { id, enters } of FRIENDS) assert.ok(SKETCHES[enters], `${id} does not know how to come out`);
  for (const { cues = [] } of Object.values(ACTS)) for (const [, sound] of cues) assert.ok(EFFECT_NAMES.includes(sound), sound);
});

test('hats fly up on a jump and always come down again', () => {
  const puppet = new Puppet(oneOf('penguin'));
  let highest = 0;
  puppet.play('jump');
  watch(puppet, 3, () => { highest = Math.max(highest, puppet.pose.hatY ?? 0); });
  assert.ok(highest > 0.05, `only ${highest}`);
  assert.equal(puppet.pose.hatY, 0);
});
