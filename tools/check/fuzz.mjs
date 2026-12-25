/** Throws everything at every tank: random buttons, slaps, tilting, every power and every challenge in any order. Nothing may ever break. `node tools/check/fuzz.mjs [rounds]` */
import { CLASSIC, STAGES } from '../../src/content/stages.js';
import { CHALLENGES } from '../../src/rules/challenges.js';
import { Dice } from '../../src/rules/dice.js';
import { POWER_IDS } from '../../src/rules/powers.js';
import { Round } from '../../src/rules/round.js';
import { TANK } from '../../src/rules/tuning.js';
import { human } from './players.js';

const ROUNDS = Number(process.argv[2]) || 20;
const LONGEST = 420;
const problems = new Map();

/** What must be true at every moment. @returns words for what is wrong, or null */
function wrong(round, idle) {
  for (const { x, y, vx, vy, angle, state, toss } of round.rings) {
    if (![x, y, vx, vy, angle].every(Number.isFinite)) return `a ${toss} is nowhere`;
    if (state === 'free' && (Math.abs(x) > TANK.right || y < -0.5 || y > TANK.top + 0.5)) return `a ${toss} left the tank`;
  }
  for (const { rings, holds, extras } of round.pegs) if (rings.length > holds || extras < 0) return 'a target holds too much';
  if (new Set(round.rings).size !== round.rings.length) return 'the same thing twice';
  if (round.rings.length > 80) return 'the tank is overcrowded';
  if (!Number.isFinite(round.clock) || round.clock < 0 || round.clock > round.fullClock + 0.01) return 'the clock is wrong';
  if (!Number.isFinite(round.score.points)) return 'the points are wrong';
  if (!round.boss && !round.isOver && round.left <= 0 && round.isPlaying) return 'full, but it goes on';
  if (round.isOver && (round.isSwapped || round.isRainbow || round.pace !== 1)) return 'something stays switched on after the end';
  if (idle > 2.5) return 'nothing useful swims';
  return null;
}

function tryToBreak(stage, seed) {
  const round = new Round(stage, { seed, help: seed % 5 });
  const dice = new Dice(seed * 7 + 1);
  const player = human(seed);
  let idle = 0;
  let t = 0;
  for (; !round.isOver && t < LONGEST; t += 1 / 60) {
    const choice = dice.chance(0.02) ? dice.pick(['left', 'right', 'power']) : player.decide(round, 1 / 60);
    if (choice === 'power') round.usePower();
    else if (choice) round.pump(choice);
    if (round.isPlaying && dice.chance(0.004)) round.givePower(dice.pick(POWER_IDS));
    if (round.isPlaying && !stage.isZen && dice.chance(0.0015)) round.startChallenge(dice.pick(Object.keys(CHALLENGES).filter((id) => CHALLENGES[id].fits(round))));
    if (dice.chance(0.003)) round.nudge(dice.pick([-1, 1]));
    if (dice.chance(0.01)) round.water.tilt = dice.between(-1, 1);
    round.advance(dice.chance(0.01) ? 0.25 : 1 / 60); // now and then a phone stutters
    round.takeEvents();
    const needed = new Set(round.pegs.filter(({ isDone, isBoss }) => isBoss || !isDone).map(({ takes }) => takes));
    idle = !round.isPlaying || round.rings.some(({ toss, isFree }) => isFree && needed.has(toss)) ? 0 : idle + 1 / 60;
    const problem = wrong(round, idle);
    if (problem) { problems.set(`${stage.id}: ${problem}`, seed); return null; }
  }
  if (!round.isOver) problems.set(`${stage.id}: it never ends`, seed);
  for (let i = 0; i < 180; i++) { round.advance(1 / 60); round.takeEvents(); } // after the end it must stay calm, too
  return round.phase;
}

for (const stage of [...STAGES, CLASSIC]) {
  const ends = Array.from({ length: ROUNDS }, (_, i) => tryToBreak(stage, i + 1));
  console.log(stage.id.padEnd(14), `won ${ends.filter((end) => end === 'won').length} of ${ROUNDS}`);
}
for (const [problem, seed] of problems) console.log('PROBLEM', problem, `(seed ${seed})`);
console.log(problems.size ? `${problems.size} problems` : 'nothing broke');
process.exitCode = problems.size ? 1 : 0;
