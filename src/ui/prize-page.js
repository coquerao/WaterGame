/** The prize show: a capsule that talks back, cracks when you hit it, and lets somebody ridiculous out. The show itself is hatchery.js. */
import { CAPSULE_WORDS, HIRED, INSIDE, POKED } from '../content/jokes.js';
import { SPECIES_WORDS } from '../content/friends.js';
import { perkOf, MOST_HEARTS } from '../rules/perks.js';
import { drawCritter, drawMystery } from '../view/critters.js';
import { button, h, refill, relabel } from './dom.js';
import { fitting } from './fit.js';
import { Hatchery } from './hatchery.js';
import { friendPicture } from './sidekick.js';

const RARITY = { common: 'Common', rare: 'Rare!', legendary: 'LEGENDARY!' };
const TILE_PIXELS = 26;
const SLAM = [{ transform: 'scale(2.6) rotate(-9deg)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'none' }];
const POP = [{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const hearts = (level) => h('span', { class: 'hearts', role: 'img', 'aria-label': `${level} of ${MOST_HEARTS} hearts` }, Array.from({ length: MOST_HEARTS }, (_, i) => h('i', { class: i < level ? 'full' : '' }, '♥')));
export const helpOf = (friend, level) => SPECIES_WORDS[friend.species].help.replace('{n}', perkOf({ ...friend, level }));

/** A little cloud that says something and goes away. */
export function speech() {
  const element = h('p', { class: 'says', hidden: true });
  return { element, say(text) { element.textContent = text; element.hidden = false; element.animate(POP, { duration: 240, easing: 'cubic-bezier(.2, 1.7, .4, 1)' }); }, hide() { element.hidden = true; } };
}

/**
 * @param prize what purse.js gives: { friend, quality, isNew, level, isLevelUp, coins, club, isClubFull }
 * @param isHired it works for you already @param members of the club: [{ friend, isOwned }] @param found "13 of 48"
 * @param on { sound(name, options), voice(text, friend), open(rarity), next(), hire(friend) }
 */
export function prizePage({ prize, isHired, members, found, nextLabel, on }) {
  const { friend, quality, isNew, level, isLevelUp, coins, club, isClubFull } = prize;
  const bubble = speech();
  const title = h('h2', {}, CAPSULE_WORDS[quality].title);
  const words = h('div', { class: 'prize-words' }, h('p', {}, CAPSULE_WORDS[quality].line));
  const speak = (text, voice = friend) => { bubble.say(text); on.voice(text, voice); };
  const hatchery = new Hatchery(prize, {
    land() { on.sound('capsuleLand'); },
    hit(count, needed) {
      on.sound('capsuleHit', { count });
      const isLast = count === needed - 1;
      speak(pick(isLast && friend.rarity !== 'common' ? INSIDE[friend.rarity] : INSIDE.hit));
      if (count >= 3) { title.textContent = friend.rarity === 'legendary' ? 'It is GLOWING!' : 'Harder!'; title.animate(SLAM, { duration: 260 }); }
    },
    bored() { on.sound('rattle'); speak(pick(INSIDE.bored)); },
    open: () => reveal(),
    cue: (sound) => on.sound(sound),
  });
  const rays = h('span', { class: `rays ${friend.rarity}`, hidden: true });
  const stage = h('div', { class: 'prize-stage' }, rays, hatchery.element, bubble.element);
  const nav = h('nav', {}, button('Open it!', () => hatchery.hit(), { kind: 'main wiggle', picture: 'star', sound: null }));
  const element = h('section', { class: 'page prize-page' }, title, stage, words, nav);
  stage.addEventListener('pointerdown', ({ clientX, clientY }) => { if (!hatchery.isOpen) hatchery.hit(); else poke(hatchery.poke(clientX, clientY)); });
  stage.addEventListener('pointermove', ({ clientX, clientY }) => { hatchery.poke(clientX, clientY); });

  function poke(puppet) {
    if (!puppet) return;
    const mood = puppet.poke();
    on.sound(mood === 'enough' ? 'comboLost' : 'poke');
    speak(pick(POKED[mood]));
  }

  function reveal() {
    bubble.hide();
    rays.hidden = false;
    on.sound('crack');
    on.open(friend.rarity);
    const help = h('p', { class: 'help' });
    title.textContent = isNew ? 'New friend!' : isLevelUp ? 'Twins!' : 'You again?!';
    title.animate(SLAM, { duration: 380, easing: 'ease-out' });
    refill(words,
      h('b', { class: `badge ${friend.rarity}` }, RARITY[friend.rarity]), fitting(h('strong', {}, friend.name)),
      isNew ? h('p', {}, friend.line) : isLevelUp ? h('p', {}, hearts(level), ' One more heart!') : h('p', {}, `The house is full. Here are ${coins} coins.`),
      help,
      isNew && clubStrip(),
    );
    words.animate(POP, { duration: 420, delay: 180, easing: 'cubic-bezier(.2, 1.7, .4, 1)', fill: 'backwards' });
    const showJob = () => { help.textContent = `${isHired ? 'Works for you: ' : ''}${helpOf(friend, level)}`; help.classList.toggle('on-duty', isHired); };
    const hire = button(isHired ? 'Hired!' : 'Hire me!', () => {
      const isNews = !isHired;
      isHired = true;
      if (isNews) { on.hire(friend); relabel(hire, 'Hired!', 'check'); hire.classList.replace('blue', 'green'); showJob(); help.animate(SLAM, { duration: 320 }); }
      hatchery.puppets[0].play(isNews ? 'cheer' : 'trick');
      speak(pick(isNews ? HIRED.now : HIRED.already));
    }, { kind: isHired ? 'green' : 'blue', picture: isHired ? 'check' : 'duck' });
    showJob();
    nav.replaceChildren(h('div', { class: 'row' }, button(nextLabel, on.next, { kind: 'main', picture: 'play' }), hire));
    setTimeout(() => { if (element.isConnected && !element.inert && bubble.element.hidden) speak(isNew ? friend.says : pick(INSIDE.twin)); }, 1500);
    if (isClubFull) setTimeout(() => { if (element.isConnected && !element.inert) { title.textContent = 'Club complete!'; title.animate(SLAM, { duration: 380 }); on.sound('legendary'); on.open('legendary'); } }, 2300);
  }

  function clubStrip() {
    const have = members.filter(({ isOwned }) => isOwned).length;
    return h('div', { class: `club-strip ${isClubFull ? 'full' : ''}` },
      h('small', {}, isClubFull ? `${club.name}: complete! +${coins} coins` : `${club.name} ${have}/${members.length} · ${found}`),
      h('div', {}, members.map(({ friend: one, isOwned }) => h('i', { class: one.id === friend.id ? 'is-new' : '' }, friendPicture(one, { paint: isOwned ? drawCritter : drawMystery, pixels: TILE_PIXELS })))));
  }

  const press = () => { if (hatchery.isOpen) poke(hatchery.puppets[0]); else hatchery.hit(); };
  return { element, left: press, right: press, ok: () => (hatchery.isOpen ? on.next() : hatchery.hit()), back: on.next, frame: (seconds, beat) => hatchery.step(seconds, beat) };
}
