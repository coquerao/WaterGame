/** Helpers for tests: let the bot play a round. */
import { Bot } from '../src/rules/bot.js';
import { Round } from '../src/rules/round.js';

const FRAME = 1 / 60;

export function play(stage, { seed = 1, skill = 0.7, most = 400, watch = () => {} } = {}) {
  const round = new Round(stage, { seed });
  const bot = new Bot({ seed, skill });
  let seconds = 0;
  for (; !round.isOver && seconds < most; seconds += FRAME) {
    const choice = bot.decide(round, FRAME);
    if (choice === 'power') round.usePower();
    else if (choice) round.pump(choice);
    round.advance(FRAME);
    watch(round, round.takeEvents());
  }
  return { round, seconds };
}
