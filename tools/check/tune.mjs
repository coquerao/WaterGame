/** Finds the clock (or the boss's health) that makes a tank as hard as we want for an ordinary person who sees it for the first time. `node tools/check/tune.mjs [rounds] [part of a tank's name]` */
import { STAGES } from '../../src/content/stages.js';
import { WORLDS } from '../../src/content/worlds.js';
import { Round } from '../../src/rules/round.js';
import { human, masher } from './players.js';

const ROUNDS = Number(process.argv[2]) || 40;
const FRAME = 1 / 60;
const GOALS = [0.88, 0.78, 0.7, 0.64, 0.58]; // how many first tries should be won, world by world

/** @returns 0..1 of the rounds won */
export function winRate(stage, makePlayer, options = {}, rounds = ROUNDS) {
  let won = 0;
  for (let seed = 1; seed <= rounds; seed++) {
    const round = new Round(stage, { seed, ...options });
    const player = makePlayer(seed);
    for (let t = 0; !round.isOver && t < 300; t += FRAME) {
      const choice = player.decide(round, FRAME);
      if (choice === 'power') round.usePower(); else if (choice) round.pump(choice);
      round.advance(FRAME);
      round.takeEvents();
    }
    won += round.phase === 'won';
  }
  return won / rounds;
}

const percent = (part) => `${Math.round(part * 100)}%`.padStart(5);

for (const stage of STAGES.filter(({ id }) => id.includes(process.argv[3] ?? ''))) {
  const goal = GOALS[WORLDS.findIndex(({ id }) => id === stage.world)];
  const with_ = (value) => (stage.boss ? { ...stage, boss: { ...stage.boss, health: value } } : { ...stage, seconds: value });
  let [low, high] = stage.boss ? [stage.boss.health * 0.4, stage.boss.health * 2.5] : [20, 110];
  for (let i = 0; i < 6; i++) {
    const middle = (low + high) / 2;
    const isTooEasy = winRate(with_(middle), human) > goal;
    if (isTooEasy === Boolean(stage.boss)) low = middle; else high = middle;
  }
  const best = Math.round((low + high) / 2);
  const tuned = with_(best);
  console.log(stage.id.padEnd(14), `${stage.boss ? 'health' : 'seconds'} ${stage.boss?.health ?? stage.seconds} -> ${best}`.padEnd(24), 'first try', percent(winRate(tuned, human)), ' after 2 losses', percent(winRate(tuned, human, { help: 2 })), ' masher', percent(winRate(tuned, masher)));
}
