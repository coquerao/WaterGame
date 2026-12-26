/** Everybody who lives in your bath: one friend alive on the stage, and all the clubs below with the gaps that still hurt. */
import { HIRED, POKED } from '../content/jokes.js';
import { drawCritter, drawMystery } from '../view/critters.js';
import { button, h, refill, relabel } from './dom.js';
import { hearts, helpOf, speech } from './prize-page.js';
import { friendPicture, LiveFriend } from './sidekick.js';

const TILE_PIXELS = 30;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * @param clubs [{ club, members: [{ friend, isOwned, level }] }] @param rank { title, next } @param prize what a full club pays
 * @param on { hire(friend), buy(), back(), pick(), sound(name), voice(text, friend) }
 */
export function gangPage({ clubs, count, rank, hired, coins, price, prize, on }) {
  const all = clubs.flatMap(({ members }) => members);
  const bubble = speech();
  const spot = h('div', { class: 'gang-spot' });
  const card = h('div', { class: 'gang-card' });
  const hireButton = button('Hire', () => hire(), { kind: 'green', picture: 'duck' });
  const tiles = all.map(({ friend, isOwned }, i) => h('button', { type: 'button', class: `gang-tile ${isOwned ? friend.rarity : 'unknown'}`, 'aria-label': isOwned ? friend.name : 'Somebody you have not met yet', 'data-sound': 'click', onclick: () => choose(i) }, friendPicture(friend, { paint: isOwned ? drawCritter : drawMystery, pixels: TILE_PIXELS })));
  let live = null;
  let picked = Math.max(0, all.findIndex(({ friend }) => friend.id === hired));

  function choose(index) {
    tiles[picked].classList.remove('is-picked');
    picked = (index + all.length) % all.length;
    const { friend, isOwned, level } = all[picked];
    tiles[picked].classList.add('is-picked');
    tiles[picked].scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    bubble.hide();
    live = isOwned ? new LiveFriend(friend) : null;
    if (live) { live.puppet.dances = true; live.puppet.onCue = on.sound; live.puppet.play('jump'); }
    spot.replaceChildren(live?.element ?? friendPicture(friend, { paint: drawMystery, pixels: 50 }), bubble.element);
    refill(card, h('strong', {}, isOwned ? friend.name : '???'), h('p', {}, isOwned ? friend.line : 'Still hiding in a capsule.'), isOwned && h('p', { class: 'help' }, hearts(level), ' ', helpOf(friend, level)));
    const isHired = friend.id === hired;
    relabel(hireButton, isHired ? 'Hired!' : isOwned ? 'Hire me!' : 'Not yet', isHired ? 'check' : isOwned ? 'duck' : 'lock');
    hireButton.classList.toggle('quiet', !isOwned);
  }

  function hire() {
    const { friend, isOwned } = all[picked];
    if (!isOwned) { on.sound('rattle'); bubble.say(pick(HIRED.unknown)); return; }
    const isNews = friend.id !== hired;
    if (isNews) { hired = friend.id; on.hire(friend); choose(picked); }
    live.puppet.play(isNews ? 'cheer' : 'trick');
    speak(pick(isNews ? HIRED.now : HIRED.already));
  }

  function speak(text) {
    bubble.say(text);
    on.voice(text, all[picked].friend);
  }

  function poke() {
    if (!live) return;
    const mood = live.puppet.poke();
    on.sound(mood === 'enough' ? 'comboLost' : 'poke');
    speak(pick(POKED[mood]));
  }
  spot.addEventListener('pointerdown', poke);

  let first = 0;
  const list = h('div', { class: 'gang-list' }, clubs.map(({ club, members }) => {
    const have = members.filter(({ isOwned }) => isOwned).length;
    const mine = tiles.slice(first, first += members.length);
    return h('section', { class: have === members.length ? 'full' : '' }, h('h3', {}, club.name, h('small', {}, have === members.length ? 'Complete!' : `${have}/${members.length} · ${prize} coins`)), h('div', {}, mine));
  }));
  const element = h('section', { class: 'page gang-page' },
    h('header', {}, h('button', { type: 'button', class: 'round small', 'aria-label': 'Back', 'data-sound': 'back', onclick: on.back }, '‹'), h('div', {}, h('h2', {}, 'Bath Gang'), h('p', {}, `${count} of ${all.length} · ${rank.title}`)), h('span')),
    h('div', { class: 'gang-stage' }, spot, card), list,
    h('nav', {}, h('div', { class: 'row' }, hireButton, button(`Prize: ${price}`, on.buy, { kind: coins >= price ? 'pink' : 'quiet off', picture: 'coin' }))));
  element.addEventListener('pointermove', ({ clientX, clientY }) => live?.watch(clientX, clientY));
  choose(picked);
  const move = (step) => { on.pick(); choose(picked + step); };
  return { element, left: () => move(-1), right: () => move(1), ok: hire, back: on.back, frame: (seconds, beat) => live?.frame(seconds, beat) };
}
