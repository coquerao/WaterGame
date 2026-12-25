/** After a round: stars that slam in one by one, points that count up, and what to do next. */
import { STAR_WORDS } from '../content/words.js';
import { button, digits, h } from './dom.js';
import { icon } from './icons.js';

const FIRST_STAR = 520;
const STAR_GAP = 330;
const COUNT_SECONDS = 1.3;

/**
 * @param result { won, title, line, points, best, isRecord, stars: { won, combo, quick } or null }
 * @param isPrize a capsule waits behind `onNext`; without one, `onNext` is null and trying again comes first
 * @param onStar (index) when a star lands @param onAward when the silly medal drops @param onCoin when coins start to rain
 */
export function resultPage({ result, isPrize, onNext, onAgain, onLevels, onStar, onAward, onCoin }) {
  const points = h('strong', { class: 'points' }, '0');
  const starList = result.stars && Object.entries(result.stars).map(([name, isWon]) => h('li', { class: isWon ? 'won' : '' }, icon('star', isWon ? 'lit' : ''), h('span', {}, STAR_WORDS[name])));
  const award = result.award && h('div', { class: 'award' }, h('strong', {}, result.award.medal), h('span', {}, result.award.reason));
  const coins = h('span', { class: 'coins' }, icon('coin', 'coin'), h('b', {}, `+${result.coins}`), result.bonus && h('small', {}, result.bonus));
  const page = {
    element: h('section', { class: `page result-page ${result.won ? 'won' : 'lost'}` },
      h('h2', { 'data-pop': true }, result.title),
      h('p', { class: 'line' }, result.line),
      starList && h('ul', { class: 'result-stars' }, starList),
      h('div', { class: 'total', 'data-pop': true }, points, h('span', { class: result.isRecord ? 'record' : '' }, result.isRecord ? 'New record!' : `Best ${digits(result.best)}`), coins),
      award,
      h('nav', {},
        isPrize ? button('Get prize!', onNext, { kind: 'main wiggle', picture: 'star' }) : button('One more try', onAgain, { kind: 'main', picture: 'again' }),
        h('div', { class: 'row' }, isPrize && button('Again', onAgain, { kind: 'blue', picture: 'again' }), button('Levels', onLevels, { kind: 'quiet', picture: 'map', sound: 'back' })))),
    ok: onNext ?? onAgain, left: onNext ?? onAgain, right: onNext ?? onAgain, back: onLevels,
    /** Call it every frame. */
    frame(seconds) {
      clock += seconds;
      points.textContent = digits(result.points * Math.min(1, Math.max(0, (clock - 0.35) / COUNT_SECONDS)) ** 0.6);
    },
  };
  let clock = 0;
  const later = (seconds, act) => setTimeout(() => { if (page.element.isConnected && !page.element.inert) act(); }, seconds * 1000);
  coins.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 1500, easing: 'cubic-bezier(.2, 1.7, .4, 1)', fill: 'backwards' });
  later(1.5, onCoin);
  if (award) {
    award.animate([{ transform: 'translateY(-60%) rotate(-24deg) scale(1.7)', opacity: 0 }, { transform: 'rotate(4deg)', opacity: 1, offset: 0.6 }, { transform: 'rotate(-2deg)', opacity: 1 }], { duration: 460, delay: 1950, easing: 'cubic-bezier(.3, 0, .5, 1)', fill: 'backwards' });
    later(2.1, onAward);
  }
  let landed = 0;
  starList?.forEach((star) => {
    if (!star.classList.contains('won')) return;
    const index = landed++;
    const animation = star.firstChild.animate(
      [{ transform: 'scale(4.5) rotate(-190deg)', opacity: 0 }, { transform: 'scale(.8) rotate(8deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }],
      { duration: 430, delay: FIRST_STAR + index * STAR_GAP, easing: 'cubic-bezier(.3, 0, .6, 1)', fill: 'backwards' });
    setTimeout(() => { if (star.isConnected) onStar(index); }, FIRST_STAR + index * STAR_GAP + 300);
    animation.finished.catch(() => {});
  });
  return page;
}
