/** Words that jump out: big ones in the middle, small ones where it happened. */
import { h } from './dom.js';

const MOST_SMALL = 5;             // more words than that and nobody reads any

const BIG = [
  { transform: 'translate(-50%, -50%) scale(.2) rotate(-9deg)', opacity: 0, easing: 'cubic-bezier(.2, 1.7, .4, 1)' },
  { transform: 'translate(-50%, -50%) scale(1) rotate(-3deg)', opacity: 1, offset: 0.2 },
  { transform: 'translate(-50%, -50%) scale(1.05) rotate(-2deg)', opacity: 1, offset: 0.78, easing: 'cubic-bezier(.6, 0, 1, .5)' },
  { transform: 'translate(-50%, -160%) scale(.7) rotate(4deg)', opacity: 0 },
];
const SMALL = [
  { transform: 'translate(-50%, -50%) scale(.3)', opacity: 0, easing: 'cubic-bezier(.2, 1.6, .4, 1)' },
  { transform: 'translate(-50%, -90%) scale(1)', opacity: 1, offset: 0.22 },
  { transform: 'translate(-50%, -150%) scale(1)', opacity: 1, offset: 0.65 },
  { transform: 'translate(-50%, -230%) scale(.9)', opacity: 0 },
];

export class Callouts {
  /** On the page with the results nobody shouts any more, even if a late ring still lands. */
  isSilent = false;
  element = h('div', { class: 'callouts', 'aria-live': 'polite' });
  #layout = () => null; #small = []; #big = null; #count = 0; #coach = h('div', { class: 'coach', hidden: true });

  /** @param layout () => the current Layout */
  constructor(layout) {
    this.#layout = layout;
    this.element.append(this.#coach);
  }

  /** @param kind a colour class: gold, pink, blue, red @param isAside smaller and higher up: praise must not hide the pegs */
  big(text, { kind = 'gold', seconds = 1.5, line = '', isAside = false } = {}) {
    if (this.isSilent) return;
    this.#big?.remove();
    const word = h('div', { class: `big ${kind}${text.length > 10 ? ' long' : ''}${isAside ? ' aside' : ''}` }, h('strong', { 'data-text': text }, text), line && h('small', {}, line));
    const { y } = this.#layout().toScreen(0, isAside ? 11.9 : 9.6);
    word.style.top = `${y}px`;
    this.element.append(word);
    this.#big = word;
    word.animate(BIG, { duration: seconds * 1000, fill: 'both' }).finished.then(() => word.remove(), () => {});
  }

  small(text, x, y, kind = '') {
    if (this.isSilent) return;
    if (this.#small.length >= MOST_SMALL) this.#small.shift().remove();
    const word = h('div', { class: `small-word ${kind}` }, text);
    const aside = ((this.#count++ % 3) - 1) * 0.7; // words that come together do not cover each other
    const side = Math.max(0.6, Math.min(3.8, 4.9 - text.length * 0.235)); // long words stay inside the glass
    const spot = this.#layout().toScreen(Math.max(-side, Math.min(side, x + aside)), Math.min(13.4, y + Math.abs(aside) * 0.6));
    Object.assign(word.style, { left: `${spot.x}px`, top: `${spot.y}px` });
    this.element.append(word);
    this.#small.push(word);
    word.animate(SMALL, { duration: 950, fill: 'both' }).finished.then(() => {
      word.remove();
      this.#small = this.#small.filter((other) => other !== word);
    }, () => {});
  }

  /** A friendly voice for the first minutes. Empty = quiet. @param at 'left', 'right', 'power' or null: a button to point at */
  coach(text, at = null) {
    if (this.#coach.dataset.text === text) return;
    this.#coach.dataset.text = text ?? '';
    this.#coach.hidden = !text;
    this.#coach.className = `coach ${at ? `at-${at}` : ''}`;
    this.#coach.replaceChildren(h('span', {}, text ?? ''), ...(at === 'both' ? ['left', 'right'] : [at]).filter(Boolean).map((side) => h('i', { class: `finger ${side}` })));
  }

  get isCoaching() { return !this.#coach.hidden; }

  clear() {
    for (const word of this.element.querySelectorAll('.big, .small-word')) word.remove();
    this.#small = [];
    this.coach('');
  }
}
