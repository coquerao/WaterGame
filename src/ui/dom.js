/** A tiny helper to build HTML: h('button', { class: 'big', onclick }, 'Splash!'). Text is always escaped. */
import { fit, fitting } from './fit.js';
import { icon } from './icons.js';

export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(...present(children));
  return element;
}

const present = (children) => children.flat().filter((child) => child !== null && child !== undefined && child !== false);
/** New children instead of the old ones; like `h`, it skips what is missing. */
export const refill = (element, ...children) => element.replaceChildren(...present(children));

export const button = (label, onclick, { kind = '', picture = null, sound = 'click' } = {}) => h('button', { type: 'button', class: `button ${kind}`, onclick, 'data-sound': sound }, picture && icon(picture), fitting(h('span', { class: 'label' }, label)));
/** Other words, and maybe another picture, on a button that is there already. */
export function relabel(element, label, picture = null) {
  const words = element.querySelector('.label');
  words.textContent = label;
  if (picture) element.querySelector('.icon').replaceWith(icon(picture));
  fit(words);
}
/** A small round button with only a picture; the label is for screen readers. */
export const roundButton = (label, onclick, picture, { kind = '', sound = 'click' } = {}) => h('button', { type: 'button', class: `round ${kind}`, onclick, 'aria-label': label, title: label, 'data-sound': sound }, icon(picture));

export const stars = (count, most = 3) => h('span', { class: 'stars', role: 'img', 'aria-label': `${count} of ${most} stars` }, Array.from({ length: most }, (_, i) => icon('star', i < count ? 'lit' : '')));

export const digits = (number) => Math.round(number).toLocaleString('en-US');
