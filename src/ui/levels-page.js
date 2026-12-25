/** Every tank of the game on one page: five worlds, four tanks each. Nothing to flip through; what is open shines. */
import { countStars } from '../rules/stars.js';
import { h, roundButton, stars } from './dom.js';
import { icon } from './icons.js';

/**
 * @param worlds [{ world, tanks: [{ stage, number, isOpen, won }] }] @param next the tank that is waiting for you
 * @param onStage (stage), onPick () when the rubber buttons move the frame
 */
export function levelsPage({ worlds, next, onStage, onPick, onBack }) {
  const open = [];
  const tile = ({ stage, number, isOpen, won }) => {
    const element = h('button', {
      type: 'button', class: `tile ${stage.boss ? 'boss' : ''}`, disabled: !isOpen, 'data-sound': 'click', onclick: () => onStage(stage), 'aria-label': `${stage.name}${isOpen ? '' : ', locked'}`,
    }, h('b', {}, isOpen ? (stage.boss ? icon('skull') : number) : icon('lock')), isOpen && stars(countStars(won)));
    if (isOpen) open.push({ stage, element });
    return element;
  };
  const name = h('p', { class: 'picked' });
  const element = h('section', { class: 'page levels-page' },
    h('header', {}, roundButton('Back', onBack, 'back', { kind: 'small', sound: 'back' }), h('h2', {}, 'Levels')),
    h('div', { class: 'worlds' }, worlds.map(({ world, tanks }) => h('section', { 'data-pop': true, style: `--sky: ${world.water[1]}; --deep: ${world.water[2]}` }, h('h3', {}, world.name), h('div', {}, tanks.map(tile))))),
    name);
  let picked = 0;
  const pick = (index) => {
    open[picked].element.classList.remove('is-picked');
    picked = (index + open.length) % open.length;
    open[picked].element.classList.add('is-picked');
    name.textContent = open[picked].stage.name;
  };
  pick(Math.max(0, open.findIndex(({ stage }) => stage === next)));
  const move = (step) => { onPick(); pick(picked + step); };
  return { element, left: () => move(-1), right: () => move(1), ok: () => onStage(open[picked].stage), back: onBack };
}
