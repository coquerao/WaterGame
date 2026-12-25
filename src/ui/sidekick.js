/** The duck in the corner: pops up from behind the glass, talks with its beak, and dives away again. */
import { drawDuck, DUCK_BOX } from '../view/ducks.js';
import { h } from './dom.js';

const PIXELS = 84;             // per duck unit: sharp enough on every phone
const SYLLABLE = 0.115;        // seconds
const READING = 1.8;           // seconds a sentence stays after the last word
const IN = [{ transform: 'translateY(115%) rotate(14deg)' }, { transform: 'translateY(-9%) rotate(-5deg)', offset: 0.7 }, { transform: 'none' }];
const POP = [{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }];

/** A picture of a duck for any page. @param paint drawDuck or drawMystery */
export function duckPicture(look, { paint = drawDuck, pixels = PIXELS, mood } = {}) {
  const canvas = h('canvas', { class: 'duck', width: Math.round(DUCK_BOX.width * pixels), height: Math.round(DUCK_BOX.height * pixels), 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');
  ctx.scale(pixels, pixels);
  ctx.translate(-DUCK_BOX.left, -DUCK_BOX.top);
  paint(ctx, look, mood);
  return canvas;
}

export class Sidekick {
  element = h('div', { class: 'sidekick', hidden: true });
  #look; #duck; #bubble = h('p'); #talk = null; #mood = ''; #side = 1;

  set look(look) {
    if (look === this.#look) return;
    this.#look = look;
    this.#duck = duckPicture(look);
    this.#mood = '';
    this.element.replaceChildren(this.#duck, this.#bubble);
  }

  get isTalking() { return Boolean(this.#talk); }

  /** @returns how many syllables it takes, for the voice */
  say(text) {
    const syllables = Math.max(2, Math.min(14, Math.round(text.length / 3)));
    const wasThere = this.isTalking;
    this.#talk = { time: 0, talking: syllables * SYLLABLE, seconds: syllables * SYLLABLE + READING };
    if (!wasThere) this.#side = -this.#side;
    this.element.className = `sidekick ${this.#side < 0 ? 'on-left' : 'on-right'}`;
    this.element.hidden = false;
    this.#bubble.textContent = text;
    this.#bubble.animate(POP, { duration: 260, easing: 'cubic-bezier(.2, 1.7, .4, 1)' });
    if (!wasThere) this.#duck.animate(IN, { duration: 340, easing: 'cubic-bezier(.3, .9, .4, 1)' });
    return syllables;
  }

  frame(seconds) {
    if (!this.#talk) return;
    this.#talk.time += seconds;
    const { time, talking, seconds: life } = this.#talk;
    if (time > life) return this.hide();
    const mouth = time < talking ? Math.round(Math.abs(Math.sin((time / SYLLABLE) * Math.PI)) * 2) / 2 : 0;
    this.#paint({ mouth, isBlinking: time % 1.7 > 1.58, glance: -this.#side * 0.9 });
    this.element.style.opacity = Math.min(1, (life - time) * 5);
  }

  hide() {
    this.#talk = null;
    this.element.hidden = true;
  }

  #paint(mood) {
    const key = JSON.stringify(mood);
    if (key === this.#mood) return;
    this.#mood = key;
    const ctx = this.#duck.getContext('2d');
    ctx.clearRect(DUCK_BOX.left, DUCK_BOX.top, DUCK_BOX.width, DUCK_BOX.height);
    drawDuck(ctx, this.#look, mood);
  }
}
