/** Titles for the short films in the game: black bars like in a cinema, a headline that slams in, and a hint that a tap goes on. */
import { h } from './dom.js';

const SLAM = [{ transform: 'translateX(-130%) skewX(-24deg)', opacity: 0 }, { transform: 'translateX(4%) skewX(6deg)', opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 1 }];
const RISE = [{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }];

export class FilmCard {
  element = h('div', { class: 'film-card', hidden: true });

  /** @param card { title, line, kind, finger, step, steps } */
  show({ title, line, kind = 'gold', finger = null, step = 0, steps = 0, isLow = false }) {
    const headline = h('div', { class: `big ${kind}${title.length > 11 ? ' long' : ''}` }, h('strong', { 'data-text': title }, title));
    const words = h('p', {}, line);
    const fingers = (finger === 'both' ? ['left', 'right'] : [finger]).filter(Boolean).map((side) => h('i', { class: `finger ${side}` }));
    this.element.hidden = false;
    this.element.replaceChildren(h('div', { class: `words ${isLow ? 'low' : ''}` }, headline, words), h('div', { class: 'foot' }, h('span', { class: 'dots' }, Array.from({ length: steps }, (_, i) => h('b', { class: i <= step ? 'on' : '' }))), h('small', {}, 'Tap to skip')), h('div', { class: 'coach' }, fingers));
    headline.animate(SLAM, { duration: 420, easing: 'cubic-bezier(.2, 1.1, .4, 1)' });
    words.animate(RISE, { duration: 360, delay: 160, easing: 'cubic-bezier(.2, 1.5, .4, 1)', fill: 'backwards' });
  }

  hide() { this.element.hidden = true; }
}
