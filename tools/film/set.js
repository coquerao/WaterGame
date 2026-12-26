/**
 * The film set: the real game, wired like in src/app/main.js, but with a clock, dice, a save and fingers that belong to the film.
 * One Take is one scene: it starts the game somewhere, skips ahead in silence, and then goes on picture by picture.
 */
import { Commentator } from '../../src/app/commentator.js';
import { Director } from '../../src/app/director.js';
import { Game } from '../../src/app/game.js';
import { Purse } from '../../src/app/purse.js';
import { Save } from '../../src/app/save.js';
import { friendOf } from '../../src/content/friends.js';
import { GAME } from '../../src/content/names.js';
import { stageOf } from '../../src/content/stages.js';
import { toyOf } from '../../src/content/toys.js';
import { Callouts } from '../../src/ui/callouts.js';
import { h } from '../../src/ui/dom.js';
import { FilmCard } from '../../src/ui/film-card.js';
import { Hud } from '../../src/ui/hud.js';
import { Pages } from '../../src/ui/pages.js';
import { Sidekick } from '../../src/ui/sidekick.js';
import { Camera } from '../../src/view/camera.js';

export const FRAME = 1 / 60;
const TOUCH = 0.16;            // seconds between a finger landing and the button going down
const SQUEEZE = 0.13;          // seconds a rubber button stays down
const VETERAN = ['lesson', 'pump', 'power'];

GAME.hasDev = false;           // nobody needs to see our tools

/** Tells the film which round is running, and every event in it. */
class FilmDirector extends Director {
  round = null;
  begin(round, options) {
    this.round = round;
    this.onRound?.(round);
    super.begin(round, options);
  }
}

export class Take {
  element = h('div', { class: 'film-take' });
  #game; #camera = new Camera(); #director; #pages = new Pages(); #sidekick = new Sidekick(); #save; #band; #cues; #fingers = h('div', { class: 'film-fingers' }); #sign = h('div', { class: 'film-sign' }); #soon = []; #down = { left: false, right: false, power: false }; #screen;
  time = 0; lean = 0;

  /**
   * @param scene see videos.js @param studio { screen, band } @param onEvent (event) for whoever looks for good moments
   */
  constructor(scene, { screen, band, onEvent }) {
    this.#screen = screen;
    this.#band = band;
    this.#save = new Save({ getItem: () => JSON.stringify({ toy: scene.toy ?? 'classic', coached: scene.isNew ? [] : VETERAN, ...scene.save, settings: { full: false, buzz: false } }), setItem() {} });
    const callouts = new Callouts(() => screen.layout);
    const hud = new Hud({ onPause: () => this.#game.pause() });
    const card = new FilmCard();
    const say = (text) => this.says(text);
    this.#director = new FilmDirector({ band, screen, camera: this.#camera, callouts, buzz() {}, commentator: scene.hasBill ? new Commentator(say, () => friendOf(this.#save.get('duck'))) : null });
    this.element.append(hud.element, hud.glass, card.element, callouts.element, this.#pages.element, this.#sidekick.element, this.#sign, this.#fingers);
    this.element.addEventListener('click', ({ target }) => { const { sound } = target.closest('[data-sound]')?.dataset ?? {}; if (sound) band.effect(sound); });
    screen.toy.wear(toyOf(this.#save.get('toy')), screen.layout);
    screen.toy.resize(screen.layout); // no beam of light: the wave of the film hides it
    const take = this;
    const motion = { get lean() { return take.lean; }, pitch: 0, frame() {}, turnOn: async () => ({ isOn: true }), turnOff() {} };
    this.#game = new Game({ save: this.#save, purse: new Purse(this.#save), band, screen, camera: this.#camera, director: this.#director, pages: this.#pages, hud, callouts, motion, sidekick: this.#sidekick, card, say });
    this.#game.input = { down: this.#down };
    this.#watch(onEvent);
    this.#cues = Object.entries(scene.at ?? {}).map(([time, act]) => ({ time: Number(time), act })).sort((a, b) => a.time - b.time);
    if (scene.stage) this.#game.rehearse({ stage: stageOf(scene.stage), isBot: !scene.isManual, seed: scene.seed ?? 1, hasTrailer: scene.hasTrailer });
    else this.#game.open();
  }

  get round() { return this.#director.round; }

  /** What the bot presses is seen on the buttons too. */
  #watch(onEvent) {
    this.#director.onRound = (round) => {
      const tell = round.tell.bind(round);
      round.tell = (name, data) => {
        if (name === 'pump') this.#squeeze(data.side);
        if (name === 'power') this.#squeeze('power');
        onEvent?.({ name, ...data });
        tell(name, data);
      };
    };
  }

  #squeeze(button) {
    this.#down[button] = true;
    this.#later(SQUEEZE, () => { this.#down[button] = false; });
  }

  #later(seconds, act) { this.#soon.push({ at: this.time + seconds, act }); }

  step() {
    this.time += FRAME;
    while (this.#cues[0]?.time <= this.time) this.#cues.shift().act(this);
    const due = this.#soon.filter(({ at }) => at <= this.time);
    this.#soon = this.#soon.filter(({ at }) => at > this.time);
    for (const { act } of due) act();
    this.#game.frame(FRAME);
  }

  // --- what a script can ask for

  /** A finger taps a button of the page that is open, found by its words. */
  tap(words) {
    const all = [...this.#pages.element.querySelectorAll('.page')].filter((page) => !page.inert).flatMap((page) => [...page.querySelectorAll('button')]);
    const target = all.find((element) => `${element.getAttribute('aria-label') ?? ''} ${element.textContent}`.includes(words));
    if (!target) throw new Error(`no button "${words}" among ${all.map(({ textContent }) => textContent).join(' | ')}`);
    const { left, top, width, height } = target.getBoundingClientRect();
    this.#touch(left + width / 2, top + height / 2);
    this.#later(TOUCH, () => target.click());
  }

  /** A thumb on a rubber button: 'left', 'right' or 'power'. */
  press(button) {
    const { x, y } = this.#screen.layout.toScreen({ left: -3.55, power: 0, right: 3.55 }[button], -1.9);
    this.#touch(x, y);
    this.#later(TOUCH, () => { this.#squeeze(button); this.#game.press(button); });
  }

  #touch(x, y) {
    const finger = h('i', { class: 'film-finger', style: `left:${x}px;top:${y}px` });
    this.#fingers.append(finger);
    finger.animate([{ transform: 'translate(-50%, -50%) scale(2.1)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(.85)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%, -50%) scale(1.7)', opacity: 0 }], { duration: 560, fill: 'both', easing: 'ease-out' });
    this.#later(0.6, () => finger.remove());
  }

  power(id) { this.round.givePower(id); this.#later(0.3, () => this.round.usePower()); }
  challenge(id) { this.round.startChallenge(id); }
  fever() { this.round.score.wantFever(); }
  win() { this.round.end('won'); }

  wear(id) {
    this.#screen.toy.wear(toyOf(id), this.#screen.layout);
    this.#band.effect('powerGot');
  }

  /** Words over the display in the lid. */
  sign(text) {
    this.#sign.textContent = text;
    this.#sign.animate([{ transform: 'translateY(30%) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
  }

  says(text, friend = this.#save.get('duck')) {
    this.#sidekick.look = friendOf(friend);
    this.#band.effect('babble', { syllables: this.#sidekick.say(text, 'jump'), voice: friendOf(friend).voice });
  }
}
