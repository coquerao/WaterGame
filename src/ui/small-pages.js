/** Pause, settings and the shelf with cabinets. */
import { button, h, roundButton } from './dom.js';
import { icon } from './icons.js';

const slider = (label, value, onInput) => {
  const input = h('input', { type: 'range', min: 0, max: 1, step: 0.05, 'aria-label': label });
  input.value = value;
  input.addEventListener('input', () => onInput(Number(input.value)));
  return h('label', { class: 'slider' }, h('span', {}, label), input);
};

export const toggle = (label, isOn, onChange, note = '') => {
  const input = h('input', { type: 'checkbox', role: 'switch' });
  input.checked = isOn;
  const text = h('small', {}, note);
  input.addEventListener('change', async () => {
    const answer = await onChange(input.checked);
    if (answer === undefined) return;
    input.checked = answer.isOn;
    text.textContent = answer.note ?? note;
  });
  return h('label', { class: 'toggle' }, h('span', {}, label, text), input);
};

/** @param settings { music, effects, tilt, calm, buzz } @param onChange (name, value) may return { isOn, note } */
const controls = (settings, onChange, advice) => h('div', { class: 'controls' },
  slider('Music', settings.music, (value) => onChange('music', value)),
  slider('Sounds', settings.effects, (value) => onChange('effects', value)),
  toggle('Tilt and shake', settings.tilt, (value) => onChange('tilt', value), 'Lean your phone to move the rings'),
  toggle('Calm picture', settings.calm, (value) => onChange('calm', value), 'No shaking, no flashes'),
  toggle('Full screen', settings.full, (value) => onChange('full', value), advice),
  toggle('Buzz', settings.buzz, (value) => onChange('buzz', value), 'Vibrate (Android)'));

export const pausePage = ({ settings, advice, onChange, onResume, onAgain, onLevels, onLeave }) => ({
  element: h('section', { class: 'page pause-page' }, h('h2', {}, 'Paused'), controls(settings, onChange, advice),
    h('nav', {}, button('Keep going', onResume, { kind: 'main', picture: 'play' }), h('div', { class: 'row' }, button('Levels', onLevels, { kind: 'purple', picture: 'map' }), roundButton('Restart', onAgain, 'again'), roundButton('Leave', onLeave, 'home', { sound: 'back' })))),
  ok: onResume, back: onResume,
});

export const settingsPage = ({ settings, advice, onChange, onBack }) => ({
  element: h('section', { class: 'page settings-page' }, h('h2', {}, 'Settings'), controls(settings, onChange, advice),
    h('p', { class: 'keys' }, 'Keyboard: ← → pump, space power, Q E slap the toy, P pause'),
    h('nav', {}, button('Done', onBack, { kind: 'main', picture: 'back', sound: 'back' }))),
  ok: onBack, back: onBack,
});

/** @param toys [{ toy, isOpen }] @param index which one is on show; the real toy wears it already */
export function shelfPage({ toys, index, starCount, coins, onTurn, onTake, onBack }) {
  const { toy, isOpen } = toys[index];
  const canBuy = !isOpen && coins >= toy.coins;
  return {
    element: h('section', { class: 'page shelf-page' },
      h('header', {}, roundButton('Back', onBack, 'home', { kind: 'small', sound: 'back' }), h('div', {}, h('h2', {}, 'Cabinets'), h('p', {}, `${index + 1} of ${toys.length} · ${starCount} stars · ${coins} coins`))),
      h('div', { class: 'toy-name', 'data-pop': true }, h('strong', {}, toy.name), h('em', {}, toy.line), isOpen ? h('span', {}, 'Yours!') : h('span', { class: 'locked' }, icon('lock'), `${toy.stars - starCount} more stars, or ${toy.coins} coins`)),
      h('footer', {}, roundButton('Cabinet before', () => onTurn(-1), 'back'), button(isOpen ? 'Take it' : canBuy ? 'Buy it' : 'Locked', onTake, { kind: isOpen || canBuy ? 'main' : 'quiet off', picture: isOpen ? 'toy' : canBuy ? 'coin' : 'lock' }), roundButton('Next cabinet', () => onTurn(1), 'next'))),
    left: () => onTurn(-1), right: () => onTurn(1), ok: onTake, back: onBack,
  };
}
