/** The little display in the lid: time, points, rings to go, fever. Boss health and challenges hang just below it, in the glass. */
import { BOSS_WORDS, CHALLENGE_WORDS, JACKPOT_ASK } from '../content/words.js';
import { SCORE, TABLE } from '../rules/tuning.js';
import { digits, h, roundButton } from './dom.js';
import { icon } from './icons.js';

const COUNT_SPEED = 9;

export class Hud {
  element; glass;
  #time = h('b', { class: 'time' }); #points = h('b', { class: 'points' }); #left = h('b', { class: 'left' }); #wave = h('small', { class: 'wave' }); #goal = h('span', { class: 'goal' }, icon('ring'), this.#left, this.#wave);
  #fever = h('i'); #combo = h('span', { class: 'combo' }); #bossBar = h('i'); #bossName = h('span'); #boss = h('div', { class: 'boss-bar', hidden: true }, this.#bossName, h('div', {}, this.#bossBar));
  #challenge = h('div', { class: 'challenge', hidden: true }); #challengeParts = null; #shown = 0; #written = {};

  #dev;

  /** @param onPause called by the pause button @param onDev called by the button that only shows in DEV mode */
  constructor({ onPause, onDev = () => {} }) {
    this.#dev = h('button', { type: 'button', class: 'dev-button', hidden: true, onclick: onDev, 'data-sound': 'click' }, 'DEV');
    this.element = h('div', { class: 'lid', hidden: true }, h('div', { class: 'row' }, h('span', { class: 'clock' }, this.#time), this.#points, this.#goal), h('div', { class: 'fever', title: 'Fever' }, this.#fever), this.#combo);
    this.glass = h('div', { class: 'glass-hud', hidden: true }, this.#boss, this.#challenge, this.#dev, roundButton('Pause', onPause, 'pause', { kind: 'pause small' }));
  }

  show(round, basePoints = 0) {
    this.#shown = basePoints;
    this.#written = {};
    this.element.hidden = this.glass.hidden = false;
    this.element.classList.toggle('zen', round.isZen);
    this.#boss.hidden = !round.boss;
    this.#goal.hidden = Boolean(round.boss);
    if (round.boss) this.#bossName.textContent = BOSS_WORDS[round.boss.id].title;
  }

  set hasDev(hasDev) { this.#dev.hidden = !hasDev; }

  hide() { this.element.hidden = this.glass.hidden = true; }

  update(round, seconds, basePoints = 0) {
    const goal = basePoints + round.score.points;
    this.#shown += (goal - this.#shown) * Math.min(1, COUNT_SPEED * seconds);
    if (goal - this.#shown < 5) this.#shown = goal;
    const { fever, feverLeft, inFever, combo, comboLeft, multiplier } = round.score;
    this.#write('points', this.#points, digits(this.#shown));
    this.#write('time', this.#time, round.isZen ? '--' : String(Math.ceil(round.clock)).padStart(2, '0'));
    this.#write('left', this.#left, round.waves.count > 1 ? `${round.leftNow}` : String(round.left));
    this.#write('wave', this.#wave, round.waves.count > 1 ? `${round.waves.index + 1}/${round.waves.count}` : '');
    this.#write('combo', this.#combo, combo > 1 || inFever ? `x${multiplier}` : '');
    this.element.classList.toggle('hurry', !round.isZen && round.clock < 10 && round.isPlaying && !inFever);
    this.element.classList.toggle('wild', inFever);
    this.#fever.style.transform = `scaleX(${inFever ? feverLeft / SCORE.feverSeconds : fever})`;
    this.#combo.style.opacity = combo > 1 && !inFever ? 0.45 + 0.55 * Math.min(1, comboLeft / 2) : 1;
    if (round.boss) this.#bossBar.style.transform = `scaleX(${round.boss.health / round.boss.fullHealth})`;
    this.#boss.classList.toggle('angry', Boolean(round.boss?.isAngry));
    this.#updateChallenge(askOf(round));
  }

  #write(name, element, text) {
    if (this.#written[name] === text) return; // touching the page is slow; only do it when something changed
    this.#written[name] = text;
    element.textContent = text;
  }

  /** @param ask what askOf says */
  #updateChallenge(ask) {
    if (!ask) {
      this.#challenge.hidden = true;
      this.#challengeParts = null;
      return;
    }
    if (this.#challengeParts?.key !== ask.key) {
      const bar = h('i');
      const dots = Array.from({ length: ask.need }, () => h('b'));
      this.#challengeParts = { key: ask.key, bar, dots };
      this.#challenge.replaceChildren(h('span', {}, ask.text), h('span', { class: 'dots' }, dots), h('div', {}, bar));
      this.#challenge.classList.toggle('jackpot', ask.key === 'jackpot');
      this.#challenge.hidden = false;
    }
    this.#challengeParts.bar.style.transform = `scaleX(${Math.max(0, ask.share)})`;
    this.#challengeParts.dots.forEach((dot, i) => dot.classList.toggle('on', i < ask.count));
  }
}

/** What the sign in the glass asks for now: the jackpot first, because it does not wait. */
function askOf({ table, challenge }) {
  if (table.isLit) return { key: 'jackpot', text: JACKPOT_ASK, need: 0, count: 0, share: table.left / TABLE.seconds };
  return challenge && { key: challenge, text: CHALLENGE_WORDS[challenge.id].ask, need: challenge.need, count: challenge.count, share: challenge.left / challenge.seconds };
}
