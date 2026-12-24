/** Shows one menu page at a time inside the glass of the toy. Pages float in and out like bubbles; nothing just appears. */
import { h } from './dom.js';

const OUT = [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-34px) scale(.94)', opacity: 0 }];
const IN = [{ transform: 'translateY(46px) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }];

export class Pages {
  element = h('div', { class: 'pages' });
  #page = null;

  get current() { return this.#page; }

  /** @param page { element, left?, right?, ok?, back? }: what the three buttons of the toy do on this page; null = nothing */
  show(page) {
    const before = this.#page;
    this.#page = page;
    if (before) {
      before.element.inert = true;
      before.element.animate(OUT, { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished.then(() => before.element.remove(), () => {});
    }
    if (!page) return;
    page.element.inert = false;
    this.element.append(page.element);
    page.element.animate(IN, { duration: 520, delay: before ? 140 : 0, easing: 'cubic-bezier(.2, 1.35, .4, 1)', fill: 'backwards' });
    [...page.element.querySelectorAll('[data-pop]')].forEach((part, i) => part.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 480, delay: 160 + i * 65, easing: 'cubic-bezier(.2, 1.7, .4, 1)', fill: 'backwards' }));
    page.element.querySelector('[data-first]')?.focus({ preventScroll: true });
  }
}
