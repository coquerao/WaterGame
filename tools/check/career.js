/**
 * Plays the real game from the very first visit to the last boss, as fast as the computer can: every button, page, prize, trailer and tank, only without pictures.
 * An ordinary player (players.js) has the thumbs. `walk.cjs` opens it; `window.career(seed)` gives { log, tries, problems }.
 */
import { EFFECTS } from '../../src/audio/effects.js';
import { GAME } from '../../src/content/names.js';
import { STAGES } from '../../src/content/stages.js';
import { toyOf } from '../../src/content/toys.js';
import { Screen } from '../../src/view/screen.js';
import { FRAME, Take } from '../film/set.js';
import { human } from './players.js';

const LONGEST = 3 * 3600;      // seconds of play
const FLOWS = 150;             // no page and no tank may keep you longer than this
const THUMB = 0.7;             // seconds between two taps on a page

const effect = (name) => { if (!EFFECTS[name]) throw new Error(`no sound called ${name}`); };
const silent = new Proxy({ effect, volumes: {}, intensity: 0, isWild: false, pulse: 0 }, { get: (band, name) => (name in band ? band[name] : () => {}), set: (band, name, value) => { band[name] = value; return true; } });
await document.fonts.ready;
const screen = new Screen(document.querySelector('canvas'), { name: GAME.name, toy: toyOf('classic') });
screen.resize({ width: innerWidth, height: innerHeight, inset: { top: 0, bottom: 0 } });
document.querySelector('#ui').style.setProperty('--unit', `${screen.layout.unit}px`);
screen.draw = () => {};

let now = 0;
let timers = [];
window.setTimeout = (act, milliseconds = 0) => { timers.push({ at: now + milliseconds / 1000, act }); return 0; };

/** What to tap on each page, the first one that is there. */
const TAPS = ['Get prize!', 'Open it!', 'Next tank', 'Fight the boss', 'One more try', 'Play'];

window.career = (seed = 1) => {
  const problems = [];
  const log = [];
  const tries = {};
  const take = new Take({ isNew: true, hasBill: true }, { screen, band: silent });
  document.querySelector('#ui').replaceChildren(take.element);
  let round = null;
  let player = null;
  let page = null;
  let since = 0;
  let calm = 0;
  const pageNow = () => [...take.element.querySelectorAll('.page')].find((element) => !element.inert);
  const words = (element) => [...element.querySelectorAll('button')].map((button) => `${button.getAttribute('aria-label') ?? ''} ${button.textContent}`);
  while (now < LONGEST) {
    now += FRAME;
    const due = timers.filter(({ at }) => at <= now);
    timers = timers.filter(({ at }) => at > now);
    for (const { act } of due) act();
    take.step();
    since += FRAME;
    calm -= FRAME;
    const open = pageNow();
    if (take.round !== round || open !== page) { since = 0; page = open; }
    if (since > FLOWS) { problems.push(`stuck for ${FLOWS} s at ${round?.stage.id}: ${open?.textContent.slice(0, 80) ?? round?.phase}`); break; }
    if (take.round !== round) { round = take.round; player = human(seed * 100 + log.length); }
    if (open) {
      const slip = /\b(false|undefined|null|NaN|\[object)\b/.exec(open.textContent)?.[0];
      if (slip) { problems.push(`a page says "${slip}": ${open.textContent.slice(0, 120)}`); break; }
      if (calm > 0 || since < THUMB) continue;
      calm = THUMB;
      const all = words(open);
      const title = open.querySelector('h2')?.textContent;
      if (title && /clear|beaten|close/i.test(title) && open.dataset.seen !== 'yes') {
        open.dataset.seen = 'yes';
        const { id } = round.stage;
        tries[id] = (tries[id] ?? 0) + 1;
        console.log(id, round.phase, Math.round(now));
        log.push(`${id} ${round.phase} in ${Math.round(round.seconds)} s`);
        if (tries[id] > 6) { problems.push(`${id} was lost ${tries[id]} times`); break; }
      }
      const tap = TAPS.find((name) => all.some((text) => text.includes(name)));
      if (!tap && round.stage === STAGES.at(-1)) break; // the last prize is opened
      if (tap) take.tap(tap);
      else if (!all.some((text) => /Open/.test(text)) && since > 20) { problems.push(`no way on from: ${all.join(' | ')}`); break; }
    } else if (round?.isPlaying) {
      const choice = player.decide(round, FRAME);
      if (choice) take.press(choice);
    } else if (since > 3 && calm <= 0 && round?.phase !== 'lost' && round?.phase !== 'won') { calm = 3; take.press('left'); } // lesson and trailers
  }
  for (const { id } of STAGES) if (!log.some((line) => line.startsWith(`${id} won`))) problems.push(`${id} was never won`);
  return { log, tries, problems, seconds: now };
};
document.title = 'ready';
