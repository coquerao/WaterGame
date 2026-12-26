/** Your friend in the corner: pops up from behind the glass, talks, cheers or panics, and dives away again. */
import { drawCritter, CRITTER_BOX } from '../view/critters.js';
import { h } from './dom.js';
import { Puppet } from './puppet.js';

const PIXELS = 74;             // per head: sharp enough on every phone
const STAGE = { left: -1.75, top: -2.35, width: 3.5, height: 3.7 };        // room to jump and wave
const SYLLABLE = 0.115;        // seconds
const READING = 1.8;           // seconds a sentence stays after the last word
const PICTURE = 1 / 30;        // seconds between two pictures: the water needs the phone more
const IN = [{ transform: 'translateY(115%) rotate(14deg)' }, { transform: 'translateY(-9%) rotate(-5deg)', offset: 0.7 }, { transform: 'none' }];
const POP = [{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }];

function easel({ left, top, width, height }, pixels, kind) {
  const canvas = h('canvas', { class: kind, width: Math.round(width * pixels), height: Math.round(height * pixels), 'aria-hidden': 'true' });
  const ctx = canvas.getContext('2d');
  ctx.scale(pixels, pixels);
  ctx.translate(-left, -top);
  return { canvas, ctx };
}

/** A still picture for a list. @param paint drawCritter or drawMystery */
export function friendPicture(friend, { paint = drawCritter, pixels = PIXELS, pose } = {}) {
  const { canvas, ctx } = easel(CRITTER_BOX, pixels, 'friend');
  paint(ctx, friend, pose);
  return canvas;
}

/** Somebody who moves, on a canvas of its own. */
export class LiveFriend {
  puppet; element; #ctx; #due = 0;

  constructor(friend, { pixels = PIXELS } = {}) {
    this.puppet = new Puppet(friend);
    ({ canvas: this.element, ctx: this.#ctx } = easel(STAGE, pixels, 'friend live'));
  }

  frame(seconds, beat) {
    this.puppet.step(seconds, beat);
    if ((this.#due -= seconds) > 0) return;
    this.#due = PICTURE;
    this.#ctx.clearRect(STAGE.left, STAGE.top, STAGE.width, STAGE.height);
    this.puppet.draw(this.#ctx);
  }

  /** Looks at a finger. */
  watch(clientX, clientY) {
    const { left, top, width, height } = this.element.getBoundingClientRect();
    this.puppet.watch(((clientX - left) / width - 0.5) * 2.4, ((clientY - top) / height - 0.45) * 2.4);
  }
}

export class Sidekick {
  element = h('div', { class: 'sidekick', hidden: true });
  #look; #friend; #bubble = h('p'); #talk = null; #side = 1;

  set look(look) {
    if (look.id === this.#look?.id) return;
    this.#look = look;
    this.#friend = new LiveFriend(look);
    this.element.replaceChildren(this.#friend.element, this.#bubble);
  }

  get isTalking() { return Boolean(this.#talk); }

  /** @param act how it says it, see puppet.js @returns how many syllables it takes, for the voice */
  say(text, act = null) {
    const syllables = Math.max(2, Math.min(14, Math.round(text.length / 3)));
    const wasThere = this.isTalking;
    this.#talk = { time: 0, seconds: syllables * SYLLABLE + READING };
    if (!wasThere) this.#side = -this.#side;
    this.element.className = `sidekick ${this.#side < 0 ? 'on-left' : 'on-right'}`;
    this.element.hidden = false;
    this.#bubble.textContent = text;
    this.#bubble.animate(POP, { duration: 260, easing: 'cubic-bezier(.2, 1.7, .4, 1)' });
    this.#friend.puppet.talk(syllables * SYLLABLE);
    if (act) this.#friend.puppet.play(act);
    if (!wasThere) this.#friend.element.animate(IN, { duration: 340, easing: 'cubic-bezier(.3, .9, .4, 1)' });
    return syllables;
  }

  frame(seconds, beat) {
    if (!this.#talk) return;
    this.#talk.time += seconds;
    const { time, seconds: life } = this.#talk;
    if (time > life) return this.hide();
    this.#friend.frame(seconds, beat);
    this.element.style.opacity = Math.min(1, (life - time) * 5);
  }

  hide() {
    this.#talk = null;
    this.element.hidden = true;
  }
}
