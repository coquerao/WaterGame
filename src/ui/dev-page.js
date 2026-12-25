/** The two pages of DEV mode: everything there is to try, and the tools while a round waits. They scroll, because there is a lot. */
import { button, h, roundButton } from './dom.js';
import { icon } from './icons.js';
import { toggle } from './small-pages.js';

const STEP = 260; // pixels one press of a rubber button scrolls

const chips = (items) => h('div', { class: 'chips' }, items.map(({ name, act, sound = 'click' }) => h('button', { type: 'button', class: 'chip', onclick: act, 'data-sound': sound }, name)));
const group = (title, ...content) => h('section', {}, h('h3', {}, title), ...content);

function scrollPage(title, back, picture, content, footer) {
  const list = h('div', { class: 'dev-list', tabindex: 0 }, content);
  const move = (step) => list.scrollBy({ top: step * STEP, behavior: 'smooth' });
  return {
    element: h('section', { class: 'page dev-page' }, h('header', {}, roundButton('Back', back, picture, { kind: 'small', sound: 'back' }), h('h2', {}, title)), list, footer),
    left: () => move(-1), right: () => move(1), back,
  };
}

/**
 * @param options { isEndless, isBot, hasTrailer } @param onOption (name, value)
 * @param worlds [{ world, tanks: [{ stage, number }] }] @param features [{ name, act }]
 * @param songs [{ id, name }] @param sounds names
 * @param onBack to the title, still in DEV mode @param onLeave back to the real progress
 */
export function devPage({ options, onOption, worlds, onStage, features, songs, onSong, sounds, onSound, onBack, onLeave }) {
  const tile = ({ stage, number }) => h('button', { type: 'button', class: `tile ${stage.boss ? 'boss' : ''}`, 'data-sound': 'click', onclick: () => onStage(stage), 'aria-label': stage.name }, h('b', {}, stage.boss ? icon('skull') : number), h('small', {}, stage.name));
  return scrollPage('DEV', onBack, 'back', [
    h('p', {}, 'Everything is open. Your real progress is safe.'),
    group('In every tank', h('div', { class: 'controls' },
      toggle('Endless time', options.isEndless, (value) => onOption('isEndless', value)),
      toggle('Trailer first', options.hasTrailer, (value) => onOption('hasTrailer', value)),
      toggle('The robot plays', options.isBot, (value) => onOption('isBot', value)))),
    group('Tanks', h('div', { class: 'worlds' }, worlds.map(({ world, tanks }) => h('section', { style: `--sky: ${world.water[1]}; --deep: ${world.water[2]}` }, h('h3', {}, world.name), h('div', {}, tanks.map(tile)))))),
    h('p', {}, 'While you play, the DEV button on the glass has powers, challenges, fever, win, lose and more.'),
    group('Features', chips(features)),
    group('Music', chips(songs.map(({ id, name }) => ({ name, act: () => onSong(id), sound: null })))),
    group('Sounds', chips(sounds.map((name) => ({ name, act: () => onSound(name), sound: null })))),
  ], h('nav', {}, button('Leave DEV', onLeave, { kind: 'quiet', picture: 'home', sound: 'back' })));
}

/** @param groups [[title, [{ name, act }]]] */
export const toolsPage = ({ isEndless, onEndless, groups, onResume }) => scrollPage('DEV tools', onResume, 'play', [
  h('div', { class: 'controls' }, toggle('Endless time', isEndless, onEndless)),
  ...groups.map(([title, items]) => group(title, chips(items))),
], h('nav', {}, button('Keep going', onResume, { kind: 'main', picture: 'play' })));
