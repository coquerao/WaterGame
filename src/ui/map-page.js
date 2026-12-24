/** Five worlds, four tanks each. The left and right buttons of the toy turn the page. */
import { countStars } from '../rules/stars.js';
import { h, roundButton, stars } from './dom.js';
import { icon } from './icons.js';

/** @param stages [{ stage, isOpen, stars }] of this world @param isLocked the whole world still sleeps */
export function mapPage({ world, stages, index, count, isLocked, onStage, onTurn, onBack }) {
  const nextUp = stages.findLast(({ isOpen }) => isOpen);
  const card = ({ stage, isOpen, stars: won }, i) => h('button', {
    type: 'button', class: `tank-card ${stage.boss ? 'boss' : ''}`, disabled: !isOpen, 'data-pop': true, 'data-sound': 'click', onclick: () => onStage(stage),
  }, h('span', { class: 'number' }, isOpen ? (stage.boss ? icon('skull') : i + 1) : icon('lock')), h('span', { class: 'name' }, stage.name), stars(countStars(won)));
  return {
    element: h('section', { class: 'page map-page' },
      h('header', {}, roundButton('Back', onBack, 'home', { kind: 'small', sound: 'back' }), h('div', {}, h('h2', {}, world.name), h('p', {}, isLocked ? 'Beat the last boss to get in.' : world.line))),
      h('div', { class: 'cards' }, stages.map(card)),
      h('footer', {},
        roundButton('World before', () => onTurn(-1), 'back', { kind: index ? '' : 'off' }),
        h('span', { class: 'dots', 'aria-label': `World ${index + 1} of ${count}` }, Array.from({ length: count }, (_, i) => h('b', { class: i === index ? 'on' : '' }))),
        roundButton('Next world', () => onTurn(1), 'next', { kind: index < count - 1 ? '' : 'off' }))),
    left: () => onTurn(-1), right: () => onTurn(1), ok: () => nextUp && onStage(nextUp.stage), back: onBack,
  };
}

