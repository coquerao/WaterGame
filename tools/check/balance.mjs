/** Four players try every tank: a sharp one, a casual one, a human who sees no future, and one who only mashes the buttons; the last two also after losing it three times. `node tools/check/balance.mjs [rounds] [part of a tank's name]` */
import { STAGES } from '../../src/content/stages.js';
import { Bot } from '../../src/rules/bot.js';
import { Round } from '../../src/rules/round.js';
import { human, masher } from './players.js';

const ROUNDS = Number(process.argv[2]) || 10;
const FRAME = 1 / 60;
const LONGEST = 300;

const PLAYERS = { sharp: (seed) => new Bot({ seed, skill: 0.9 }), casual: (seed) => new Bot({ seed, skill: 0.35 }), human, masher };
const HELPED = { human, masher };

function tryOut(stage, makePlayer, help = 0) {
  let won = 0;
  let time = 0;
  for (let seed = 1; seed <= ROUNDS; seed++) {
    const round = new Round(stage, { seed, help });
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

for (const stage of STAGES.filter(({ id }) => id.includes(process.argv[3] ?? ""))) console.log(stage.id.padEnd(14), Object.entries(PLAYERS).map(([name, make]) => `${name} ${tryOut(stage, make)}`.padEnd(24)).join('') + Object.entries(HELPED).map(([name, make]) => `+3 ${name} ${tryOut(stage, make, 3)}`.padEnd(27)).join(''));
