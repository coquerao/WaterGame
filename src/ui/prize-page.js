/** A prize capsule: it rattles, you tap, it cracks open, and somebody ridiculous climbs out. */
import { button, h } from './dom.js';
import { duckPicture } from './sidekick.js';

const RARITY = { common: 'Common duck', rare: 'Rare duck!', legendary: 'LEGENDARY DUCK!' };

/**
 * @param prize { duck, isNew, coins } @param onCrack (rarity) the moment it opens
 * @param onNext what comes after @param onHire (duck) let this one do the talking
 */
export function prizePage({ prize: { duck, isNew, coins }, nextLabel, onCrack, onNext, onHire }) {
  let isOpen = false;
  const capsule = h('button', { type: 'button', class: `capsule ${duck.rarity}`, 'aria-label': 'Open the capsule', onclick: () => crack() }, h('i', { class: 'half top' }), h('i', { class: 'half bottom' }));
  const stage = h('div', { class: 'prize-stage' }, h('span', { class: `rays ${duck.rarity}` }), capsule);
  const title = h('h2', {}, 'A prize!');
  const words = h('div', { class: 'prize-words' }, h('p', {}, 'Tap it. It is moving.'));
  const hire = button(`Hire ${isNew ? 'this duck' : 'again'}`, () => { onHire(duck); hire.replaceChildren('Hired!'); hire.disabled = true; }, { kind: 'blue', picture: 'duck' });
  const nav = h('nav', {}, button('Open it!', () => crack(), { kind: 'main', picture: 'star' }));
  const element = h('section', { class: 'page prize-page' }, title, stage, words, nav);

  function crack() {
    if (isOpen) return;
    isOpen = true;
    onCrack(duck.rarity);
    stage.classList.add('is-open');
    stage.append(duckPicture(duck, { pixels: 110, mood: { mouth: 1 } }));
    title.textContent = isNew ? 'New duck!' : 'Oh. Him again.';
    words.replaceChildren(h('b', { class: `badge ${duck.rarity}` }, RARITY[duck.rarity]), h('strong', {}, duck.name), h('p', {}, isNew ? duck.line : `A twin! Here are ${coins} coins instead.`));
    words.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 180, easing: 'cubic-bezier(.2, 1.7, .4, 1)', fill: 'backwards' });
    nav.replaceChildren(button(nextLabel, onNext, { kind: 'main', picture: 'play' }), ...(isNew ? [hire] : []));
  }
  const press = () => (isOpen ? onNext() : crack());
  return { element, ok: press, left: press, right: press, back: onNext };
}

/** Everybody you have found so far. @param ducks [{ duck, isOwned }] */
export function flockPage({ ducks, hired, coins, price, onHire, onBuy, onBack, onPick }) {
  const owned = ducks.filter(({ isOwned }) => isOwned).length;
  const detail = h('div', { class: 'duck-detail' });
  const hireButton = button('Hire', () => ducks[picked].isOwned && hire(), { kind: 'green', picture: 'duck' });
  const tiles = ducks.map(({ duck, isOwned, picture }, i) => h('button', { type: 'button', class: `duck-tile ${isOwned ? duck.rarity : 'unknown'}`, 'aria-label': isOwned ? duck.name : 'A duck you do not have yet', 'data-sound': 'click', onclick: () => pick(i) }, picture));
  let picked = Math.max(0, ducks.findIndex(({ duck }) => duck.id === hired));

  function pick(index) {
    tiles[picked].classList.remove('is-picked');
    picked = (index + ducks.length) % ducks.length;
    tiles[picked].classList.add('is-picked');
    const { duck, isOwned } = ducks[picked];
    detail.replaceChildren(h('strong', {}, isOwned ? duck.name : '???'), h('p', {}, isOwned ? duck.line : 'Still hiding in a capsule.'));
    const isHired = duck.id === hired;
    hireButton.querySelector('span').textContent = isHired ? 'Hired' : isOwned ? 'Hire' : 'Not yet';
    hireButton.classList.toggle('off', !isOwned || isHired);
  }
  function hire() { hired = ducks[picked].duck.id; onHire(ducks[picked].duck); pick(picked); }

  const element = h('section', { class: 'page flock-page' },
    h('header', {}, h('button', { type: 'button', class: 'round small', 'aria-label': 'Back', 'data-sound': 'back', onclick: onBack }, '‹'), h('div', {}, h('h2', {}, 'Ducks'), h('p', {}, `${owned} of ${ducks.length} found · ${coins} coins`))),
    h('div', { class: 'flock' }, tiles), detail,
    h('nav', {}, h('div', { class: 'row' }, hireButton, button(`Prize: ${price}`, onBuy, { kind: coins >= price ? 'pink' : 'quiet off', picture: 'coin' }))));
  pick(picked);
  const move = (step) => { onPick(); pick(picked + step); };
  return { element, left: () => move(-1), right: () => move(1), ok: () => ducks[picked].isOwned && hire(), back: onBack };
}
