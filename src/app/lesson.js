/** The first minute of a new player: Bill explains the toy while it plays by itself. Every tap goes on to the next scene. */
import { LESSON } from '../content/trailers.js';
import { Show } from './show.js';

export class Lesson {
  show;
  #index = -1; #left = 0; #hold = 0; #card; #say; #band;

  /** @param parts { card, say, band } besides what a Show needs */
  constructor(stage, parts) {
    this.show = new Show({ ...stage, mines: 0, challenges: [] }, parts, { isBot: true, isQuiet: true, skill: 1, seed: 3 });
    this.show.round.isEndless = true;
    this.#card = parts.card;
    this.#say = parts.say;
    this.#band = parts.band;
    this.next();
  }

  /** @returns whether it is over */
  frame(seconds, camera) {
    this.show.frame(seconds, { tilt: 0, camera });
    this.#left -= seconds;
    if (this.#hold > 0 && (this.#hold -= seconds) <= 0) for (const side of ['left', 'right']) { this.show.round.release(side); this.#band.effect('blast'); }
    return this.#left <= 0 && this.next();
  }

  next() {
    const scene = LESSON[++this.#index];
    if (!scene) return true;
    this.#left = scene.seconds;
    this.#card.show({ ...scene, kind: ['blue', 'gold', 'pink'][this.#index], step: this.#index, steps: LESSON.length });
    this.#band.effect('whoosh');
    this.#say(scene.says);
    if (scene.hold) {
      this.#hold = scene.seconds * 0.55;
      for (const side of ['left', 'right']) this.show.round.press(side);
      this.#band.effect('charge');
    }
    if (scene.power) this.show.round.givePower(scene.power);
    return false;
  }

  end() { this.#card.hide(); }
}
