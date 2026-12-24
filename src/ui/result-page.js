/** After a round: stars that slam in one by one, points that count up, and what to do next. */
import { STAR_WORDS } from '../content/words.js';
import { button, digits, h } from './dom.js';
import { icon } from './icons.js';

const FIRST_STAR = 520;
const STAR_GAP = 330;
const COUNT_SECONDS = 1.3;

/**
 * @param result { won, title, line, points, best, isRecord, stars: { won, combo, quick } or null }
 * @param onStar (index) when a star lands
 */
export function resultPage({ result, onNext, onAgain, onMap, onStar, nextLabel = 'Next tank' }) {
  const points = h('strong', { class: 'points' }, '0');
  const starList = result.stars && Object.entries(result.stars).map(([name, isWon]) => h('li', { class: isWon ? 'won' : '' }, icon('star', isWon ? 'lit' : ''), h('span', {}, STAR_WORDS[name])));
  const page = {
    element: h('section', { class: `page result-page ${result.won ? 'won' : 'lost'}` },
      h('h2', { 'data-pop': true }, result.title),
      h('p', { class: 'line' }, result.line),
      starList && h('ul', { class: 'result-stars' }, starList),
      h('div', { class: 'total', 'data-pop': true }, points, h('span', { class: result.isRecord ? 'record' : '' }, result.isRecord ? 'New record!' : `Best ${digits(result.best)}`)),
      h('nav', {},
        onNext && button(nextLabel, onNext, { kind: 'main', picture: 'play' }),
        button(result.won ? 'Play again' : 'One more try', onAgain, { kind: onNext ? 'blue' : 'main', picture: 'again' }),
        button('Tanks', onMap, { kind: 'quiet', picture: 'home', sound: 'back' }))),
    ok: onNext ?? onAgain, left: onAgain, right: onNext ?? onAgain, back: onMap,
    /** Call it every frame. */
    frame(seconds) {
      clock += seconds;
      points.textContent = digits(result.points * Math.min(1, Math.max(0, (clock - 0.35) / COUNT_SECONDS)) ** 0.6);
    },
  };
  let clock = 0;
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
