/** The first thing you see: the logo in the water, with the toy playing by itself behind it. */
import { GAME } from '../content/names.js';
import { button, h, roundButton } from './dom.js';

/** The name in bouncing letters. */
export const logo = () => h('h1', { class: 'logo', 'aria-label': GAME.name }, [...GAME.name.toUpperCase()].map((letter, i) => h('span', { 'aria-hidden': 'true', style: `--i:${i}`, 'data-letter': letter }, letter)));

export function titlePage({ onPlay, onArcade, onClassic, onToys, onSettings, best, starCount, isNew }) {
  return {
    element: h('section', { class: 'page title-page' },
      h('header', {}, logo(), h('p', { class: 'claim' }, GAME.claim)),
      h('nav', {},
        button(isNew ? 'Play' : 'Continue', onPlay, { kind: 'main', picture: 'play', sound: 'click' }),
        button(best ? `Arcade run · ${best}` : 'Arcade run', onArcade, { kind: 'pink', picture: 'trophy' }),
        button('The old toy', onClassic, { kind: 'blue', picture: 'ring' }),
        h('div', { class: 'row' }, button('Cabinets', onToys, { kind: 'purple', picture: 'toy' }), roundButton('Settings', onSettings, 'gear')),
        h('span', { class: 'star-count' }, `${starCount} / 60 ★`))),
    ok: onPlay, left: onToys, right: onSettings,
  };
}
