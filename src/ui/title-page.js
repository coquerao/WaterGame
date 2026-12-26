/** The first thing you see: the logo in the water, with the toy playing by itself behind it. */
import { GAME } from '../content/names.js';
import { button, h, roundButton } from './dom.js';
import { fitting } from './fit.js';
import { icon } from './icons.js';

/** The name in bouncing letters. */
export function logo() {
  let i = 0;
  const letters = (line) => [...line.toUpperCase()].map((letter) => h('span', { style: `--i:${i++}`, 'data-letter': letter }, letter));
  return h('h1', { class: 'logo', 'aria-label': GAME.name }, GAME.logo.map((line) => h('div', { 'aria-hidden': 'true' }, letters(line))));
}

/** @param next the tank that waits for you: Play goes straight there @param onDev opens DEV mode; null = no button */
export function titlePage({ next, onPlay, onLevels, onArcade, onClassic, onFriends, onToys, onSettings, onLesson, onDev, isDev, best, starCount, coins, isNew }) {
  const play = button('Play', onPlay, { kind: 'main huge', picture: 'play', sound: 'click' });
  if (!isNew) play.append(h('small', {}, next.name));
  return {
    element: h('section', { class: 'page title-page' },
      onDev && h('button', { type: 'button', class: `dev-button ${isDev ? 'on' : ''}`, onclick: onDev, 'data-sound': 'click' }, isDev ? 'DEV is on' : 'DEV'),
      h('header', {}, logo(), h('p', { class: 'claim' }, GAME.claim)),
      h('nav', {}, play,
        h('div', { class: 'row' }, button('Levels', onLevels, { kind: 'blue', picture: 'map' }), button(best ? best : 'Arcade', onArcade, { kind: 'pink', picture: 'trophy' })),
        h('div', { class: 'row' }, button('Friends', onFriends, { kind: 'green', picture: 'duck' }), button('Cabinets', onToys, { kind: 'purple', picture: 'toy' })),
        h('div', { class: 'row small-row' }, roundButton('The old toy: no clock', onClassic, 'ring'), fitting(h('span', { class: 'purse' }, icon('star', 'lit'), String(starCount), icon('coin', 'coin'), coins)), roundButton('How to play', onLesson, 'help'), roundButton('Settings', onSettings, 'gear')))),
    ok: onPlay, left: onPlay, right: onPlay,
  };
}
