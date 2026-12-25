/** Three players try every tank: a sharp one, a casual one, and one who only mashes the buttons. `node tools/check/balance.mjs [rounds]` */
import { STAGES } from '../../src/content/stages.js';
import { Bot } from '../../src/rules/bot.js';
import { Dice } from '../../src/rules/dice.js';
import { Round } from '../../src/rules/round.js';

const ROUNDS = Number(process.argv[2]) || 10;
const FRAME = 1 / 60;
const LONGEST = 300;

function masher(seed) {
  const dice = new Dice(seed + 50);
  let wait = 0;
  return { decide(round, seconds) {
    wait -= seconds;
    if (round.power) return 'power';
    if (wait > 0) return null;
    wait = dice.between(0.25, 0.8);
    return dice.chance(0.5) ? 'left' : 'right';
  } };
}

const PLAYERS = { sharp: (seed) => new Bot({ seed, skill: 0.9 }), casual: (seed) => new Bot({ seed, skill: 0.35 }), masher };

function tryOut(stage, makePlayer) {
  let won = 0;
  let time = 0;
  for (let seed = 1; seed <= ROUNDS; seed++) {
    const round = new Round(stage, { seed });
    const player = makePlayer(seed);
    for (let t = 0; !round.isOver && t < LONGEST; t += FRAME, time += FRAME) {
      const choice = player.decide(round, FRAME);
      if (choice === 'power') round.usePower();
      else if (choice) round.pump(choice);
      round.advance(FRAME);
      round.takeEvents();
    }
    won += round.phase === 'won' ? 1 : 0;
  }
  return `${won}/${ROUNDS} in ${Math.round(time / ROUNDS)} s`;
}

for (const stage of STAGES) console.log(stage.id.padEnd(14), Object.entries(PLAYERS).map(([name, make]) => `${name} ${tryOut(stage, make)}`.padEnd(24)).join(''));
