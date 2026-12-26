/** The short film before a tank: the camera flies past everything that waits in there, while a very good player shows how it is done. */
import { DANGER_CARDS, TARGET_CARDS } from '../content/trailers.js';
import { BOSS_WORDS } from '../content/words.js';
import { Show } from './show.js';

const WARM_UP = 5.5;           // seconds the good player has played already when the film begins
const FRAME = 1 / 60;
const OPENING = 0.95;         // short: people want to shoot, not to watch
const CARD = 1;
const FINALE = 0.3;
const CLOSE = 0.42;            // 0 = the whole tank, 1 = infinitely close
const MOST_CARDS = 2;

/** @returns shots: { seconds, zoom, look() -> { x, y }, title, line, kind, sound } */
function shotsFor({ stage, world, round, isNewWorld }) {
  const opening = { seconds: OPENING, zoom: 0.12, look: () => ({ x: 0, y: 8 }), title: isNewWorld ? world.name : stage.name, line: isNewWorld ? world.line : `Coming up in ${world.name}`, kind: 'gold', sound: 'impact' };
  if (round.boss) {
    const { title, hint } = BOSS_WORDS[round.boss.id];
    return [
      { ...opening, title: 'Uh-oh...', line: 'Something big is in there', kind: 'pink' },
      { seconds: CARD * 1.3, zoom: 0.36, look: () => round.boss, title, line: hint, kind: 'red', sound: 'impact', isBoss: true },
    ];
  }
  const kinds = new Map();
  for (const peg of round.pegs) kinds.set(peg.cup ?? 'peg', peg);
  const cards = [...kinds].map(([kind, peg]) => ({ words: TARGET_CARDS[kind], look: () => ({ x: peg.x, y: peg.tip }) })).sort((a, b) => (a.words === TARGET_CARDS.peg) - (b.words === TARGET_CARDS.peg));
  const moving = round.pegs.find((_, i) => (stage.waves[round.waves.index])[i]?.path);
  if (moving) cards.push({ words: DANGER_CARDS.moving, look: () => ({ x: moving.x, y: moving.tip }) });
  if (stage.mines) cards.push({ words: DANGER_CARDS.mines, look: () => round.things.find(({ kind }) => kind === 'mine') ?? { x: 2.5, y: 9 } });
  if (round.table.letters.length) cards.push({ words: DANGER_CARDS.table, look: () => ({ x: 0, y: round.table.letters[0].y }) });
  if (round.bumpers.length > 1) cards.push({ words: DANGER_CARDS.bumpers, look: () => round.bumpers[0] });
  return [opening, ...cards.slice(0, MOST_CARDS).map(({ words: [title, line], look }) => ({ seconds: CARD, zoom: CLOSE, look, title, line, kind: 'blue', sound: 'whoosh' }))];
}

export class Trailer {
  show;
  #shots; #index = -1; #left = 0; #camera; #card; #band;

  /** @param parts { camera, band, card } besides what a Show needs */
  constructor({ stage, world, isNewWorld }, parts) {
    this.show = new Show(stage, parts, { isBot: true, isQuiet: true, skill: 1, seed: 5 });
    if (stage.mines) this.show.round.addThing('mine', { x: 2.6, y: 9.5, vx: -0.3, life: 40 });
    for (let t = 0; t < WARM_UP; t += FRAME) this.show.frame(FRAME, { tilt: 0, camera: parts.camera });
    this.#camera = parts.camera;
    this.#card = parts.card;
    this.#band = parts.band;
    this.#shots = shotsFor({ stage, world, round: this.show.round, isNewWorld });
    this.#next();
  }

  /** @returns whether it is over */
  frame(seconds) {
    this.show.frame(seconds * 0.85, { tilt: 0, camera: this.#camera });
    this.#left -= seconds;
    const shot = this.#shots[this.#index];
    if (shot) {
      const { x, y } = shot.look();
      this.#camera.look = { x, y, zoom: shot.zoom };
    }
    return this.#left <= 0 && this.#next();
  }

  end() {
    this.#camera.look = null;
    this.#card.hide();
  }

  #next() {
    const shot = this.#shots[++this.#index];
    if (!shot) {
      if (this.#index > this.#shots.length) return true;
      this.#camera.look = null; // out again, to see it all
      this.#card.hide();
      this.#left = FINALE;
      return false;
    }
    this.#left = shot.seconds;
    this.#card.show({ ...shot, isLow: shot.look().y > 7.5 && shot.zoom > 0.2 });
    this.#band.effect(shot.sound);
    this.#camera.jolt(shot.isBoss ? 0.8 : 0.3);
    if (shot.isBoss) this.#band.effect('bossAngry');
    return false;
  }
}
