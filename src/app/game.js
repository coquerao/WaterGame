/** Which round, which film before it, what comes after it, and the wave that carries you from one tank to the next. */
import { AWARD_WORDS } from '../content/jokes.js';
import { CLASSIC, nextStage, STAGES, stagesIn } from '../content/stages.js';
import { TOYS, toyOf } from '../content/toys.js';
import { WORLDS, worldOf } from '../content/worlds.js';
import { BOSS_WORDS, CLASSIC_LINES, LOSE_LINES, WIN_LINES } from '../content/words.js';
import { awardFor, Tally } from '../rules/awards.js';
import { countStars, starsOf } from '../rules/stars.js';
import { resultPage } from '../ui/result-page.js';
import { pausePage } from '../ui/small-pages.js';
import { fillScreen, leaveFullScreen, screenAdvice } from './fullscreen.js';
import { Lesson } from './lesson.js';
import { Menus } from './menus.js';
import { Show } from './show.js';
import { Trailer } from './trailer.js';
import { Workshop } from './workshop.js';
import { pick } from './pick.js';

const WASH_SECONDS = { next: 1.35, again: 0.8 };
const AFTER_SECONDS = { won: 2, lost: 1.6 };
const DEAF_SECONDS = 0.7;      // a new page does not hear the buttons at once: thumbs are still squeaking
const ARCADE = { seconds: 80, most: 150, bonus: 25, bossBonus: 45, prizeAfter: 3, shinyAfter: 6 };

const songOf = (stage) => { const { song, bossSong } = worldOf(stage.world); return stage.isZen ? 'classic' : stage.boss ? bossSong : song; };

/** Why there are more coins than usual. */
const bonusLine = ({ jackpots, times, streak, quality }) => [
  jackpots && `${jackpots} ${jackpots === 1 ? 'jackpot' : 'jackpots'}!`,
  times > 1 && `${streak} wins in a row: x${times}${quality === 'shiny' ? ', and a shiny prize' : ''}`,
].filter(Boolean).join(' ');

export class Game {
  #parts; #save; #band; #screen; #pages; #hud; #callouts; #camera; #motion; #sidekick; #purse; #menus; #dev; #input;
  #mode = 'menu';              // menu, lesson, trailer, play, pause, after
  #show = null; #film = null; #stage = null; #options = {}; #arcade = null; #wash = null; #after = null; #tally = new Tally(); #losses = new Map(); #seconds = 0; #pageAge = 0;

  /** @param parts { save, purse, band, screen, camera, director, pages, hud, callouts, motion, sidekick, card, say } */
  constructor(parts) {
    this.#parts = parts;
    ({ save: this.#save, band: this.#band, screen: this.#screen, pages: this.#pages, hud: this.#hud, callouts: this.#callouts, camera: this.#camera, motion: this.#motion, sidekick: this.#sidekick, purse: this.#purse } = parts);
    this.#menus = new Menus(parts, {
      stage: (stage) => this.#start(stage), arcade: () => this.#startArcade(), classic: () => this.#play(CLASSIC), lesson: () => this.#teach(STAGES[0]),
      set: (name, value) => this.#set(name, value), advice: screenAdvice, dev: () => this.#dev.open(),
    });
    this.#dev = new Workshop(parts, this.#menus, {
      play: (stage, options, film) => this.#play(stage, options, film), arcade: () => this.#startArcade(), lesson: () => this.#teach(STAGES[0]),
      resume: () => this.#resume(), wear: () => this.#screen.toy.wear(toyOf(this.#save.get('toy')), this.#screen.layout),
    });
    parts.director.listener = (event) => this.#tally.hear(event);
    this.#applySettings();
  }

  set input(input) { this.#input = input; }

  open() {
    this.#band.prepare('title');
    this.#band.prepare(songOf(this.#menus.next));
    this.#dream(worldOf(this.#menus.next.world));
    this.#menus.title();
  }

  /** For building and testing tanks: ?stage=disco-boss, with &watch the bot plays, with &seed=3 always the same round, with &film its trailer first. */
  rehearse({ stage, isBot, seed, hasTrailer }) {
    this.#dream(worldOf(stage.world));
    this.#play(stage, { isBot, seed }, { hasTrailer });
  }

  // --- the three buttons, everywhere

  /** @param isOnGlass the finger is on the tank, not on a button: fine while playing, but in a menu it just missed something */
  press(name, { isOnGlass = false } = {}) {
    if (this.#wash?.act) return; // the wave is still rising; once it falls, the new tank listens
    if (this.#mode === 'play') this.#show.press(name);
    else if (this.#mode === 'trailer') this.#endFilm();
    else if (this.#mode === 'lesson') { if (this.#film.next()) this.#endFilm(); }
    else if (!isOnGlass && this.#pages.current && this.#pageAge > DEAF_SECONDS) {
      this.#band.effect('squeak', { power: 0.6 });
      this.#pages.current[{ left: 'left', right: 'right', power: 'ok' }[name]]?.();
    }
  }

  release(name) { if (name !== 'power') this.#band.effect('release'); }
  slap(side) { if (this.#mode === 'play') this.#show.slap(side); }

  pause() {
    if (this.#wash?.act) return;
    if (this.#mode === 'pause') return this.#resume();
    if (this.#film) return this.#endFilm();
    if (this.#mode !== 'play') return this.#pages.current?.back?.();
    this.#hold();
    this.#pages.show(pausePage({
      settings: this.#save.get('settings'), advice: screenAdvice(), onChange: (name, value) => this.#set(name, value),
      onResume: () => this.#resume(), onAgain: () => this.#again(), onLevels: () => this.#leave(() => this.#menus.levels()), onLeave: () => this.#leave(() => this.#menus.title()),
    }));
  }

  /** The DEV button on the glass. */
  openTools() {
    if (this.#mode !== 'play' || this.#wash?.act) return;
    this.#hold();
    this.#dev.tools(this.#show.round);
  }

  /** The round holds its breath while a page is open. */
  #hold() {
    this.#mode = 'pause';
    document.body.classList.add('is-paused');
    this.#sidekick.hide();
    this.#band.submerge(1);
  }

  /** The page is hidden: stop, but only if there is something to stop. */
  hide() { if (this.#mode === 'play') this.pause(); }

  #resume() {
    this.#mode = 'play';
    document.body.classList.remove('is-paused');
    this.#band.submerge(0);
    this.#pages.show(null);
  }

  // --- time

  frame(seconds) {
    this.#seconds += seconds;
    this.#pageAge = this.#pages.current ? this.#pageAge + seconds : 0;
    this.#motion.frame(seconds);
    this.#band.tick();
    this.#screen.toy.step(seconds, this.#input.down, this.#show.round.water.bellows);
    if (this.#mode !== 'pause') {
      this.#screen.tank.step(seconds, this.#show.round);
      if (this.#film) this.#playFilm(seconds); else this.#playOn(seconds);
      this.#sidekick.frame(seconds, this.#band.pulse);
    }
    this.#pages.current?.frame?.(seconds, this.#band.pulse);
    this.#moveWash(seconds);
    this.#screen.draw(this.#show.round, { camera: this.#camera, clock: { seconds: this.#seconds, beat: this.#band.pulse }, tilt: [this.#motion.lean, this.#motion.pitch] });
  }

  #playOn(seconds) {
    const end = this.#show.frame(seconds, { tilt: this.#motion.lean, camera: this.#camera });
    if (this.#mode === 'play') this.#band.submerge(this.#show.round.drama * 0.55, 0.15);
    if (!end) return;
    if (this.#mode === 'menu') { if (!this.#wash) this.#playAlone(this.#screen.tank.world); }
    else if (this.#mode === 'play') this.#finish(end);
    else if (this.#after && (this.#after.wait -= seconds) <= 0) {
      const { act } = this.#after;
      this.#after = null;
      act();
    }
  }

  // --- short films: the lesson and the trailers

  #playFilm(seconds) {
    if (!this.#wash?.act && this.#film.frame(seconds, this.#camera)) this.#endFilm();
  }

  #roll(mode, film) {
    this.#mode = mode;
    this.#film = film;
    this.#show = film.show;
  }

  #endFilm() {
    const wasLesson = this.#mode === 'lesson';
    this.#film.end();
    this.#film = null;
    if (wasLesson) {
      this.#save.coach('lesson');
      this.#mode = 'after';
      this.#play(STAGES[0]);
      return;
    }
    this.#camera.blink(0.5);
    this.#begin();
  }

  #teach(stage) {
    this.#washTo(worldOf(stage.world), () => {
      this.#band.play('bathtub');
      this.#roll('lesson', new Lesson(stage, { ...this.#parts, coach: this.#save }));
    });
  }

  // --- the wave: only when a tank begins

  /** A big wave washes everything away; in its middle, `act` changes the scene. A wave that comes too early waits until the last one has left. */
  #washTo(world, act, seconds = WASH_SECONDS.next) {
    if (this.#wash) {
      if (!this.#wash.act) this.#wash.then = () => this.#washTo(world, act, seconds);
      return;
    }
    if (this.#save.get('settings').full) fillScreen();
    this.#band.effect('wash');
    this.#clear();
    this.#wash = { time: 0, seconds, color: world.water, act: () => { this.#screen.tank.fill(world); act(); } };
  }

  #clear() {
    this.#pages.show(null);
    this.#callouts.clear();
    this.#callouts.isSilent = false;
    this.#sidekick.hide();
    this.#hud.hide();
    this.#band.submerge(0);
    document.body.classList.remove('is-paused');
  }

  #moveWash(seconds) {
    if (!this.#wash) return;
    this.#wash.time += seconds;
    const part = Math.min(2, (this.#wash.time / this.#wash.seconds) * 2);
    if (part >= 1 && this.#wash.act) {
      const { act } = this.#wash;
      this.#wash.act = null;
      act();
    }
    this.#screen.wash = part < 2 ? { part, color: this.#wash.color } : null;
    if (part < 2) return;
    const { then } = this.#wash;
    this.#wash = null;
    then?.();
  }

  /** Behind the menus the toy plays by itself. */
  #dream(world) {
    this.#clear();
    this.#mode = 'menu';
    this.#arcade = null;
    this.#screen.tank.fill(world);
    this.#playAlone(world);
    this.#band.play('title');
    this.#band.intensity = 2;
  }

  /** The toy starts again behind the menus, whenever it is done. The page in front of it stays: somebody may be reading it. */
  #playAlone(world) {
    const calm = { ...stagesIn(world.id)[1], isZen: true, mines: 0 }; // no clock and no surprises behind a menu
    this.#show = new Show(calm, { ...this.#parts, coach: this.#save }, { isBot: true, isQuiet: true, skill: 0.4 });
  }

  /** Back to the menus, without a wave: the tank stays, only the page changes. */
  #leave(show) {
    this.#dream(this.#screen.tank.world);
    show();
  }

  // --- rounds

  /** From a menu or after a win: with everything a new tank deserves. */
  #start(stage) {
    if (!this.#save.wasCoached('lesson') && !this.#save.starCount) this.#teach(STAGES[0]);
    else this.#play(stage, { isBot: this.#dev.options.isBot }, { hasTrailer: this.#dev.options.hasTrailer || !this.#save.get('results')[stage.id]?.stars.won });
  }

  #play(stage, options = {}, { hasTrailer = false, seconds } = {}) {
    const world = worldOf(stage.world);
    const isNewWorld = STAGES.findIndex(({ world: id }) => id === stage.world) === STAGES.indexOf(stage);
    this.#stage = stage;
    this.#options = options;
    this.#band.prepare(songOf(stage));
    this.#washTo(world, () => {
      this.#band.play(songOf(stage), { isWaiting: !stage.isZen }); // the beat drops on "Go!"
      if (hasTrailer) this.#roll('trailer', new Trailer({ stage, world, isNewWorld }, { ...this.#parts, coach: this.#save }));
      else this.#begin();
    }, seconds);
  }

  #begin() {
    this.#mode = 'play';
    this.#tally = new Tally();
    this.#show = new Show(this.#stage, { ...this.#parts, coach: this.#save }, { help: this.#arcade ? 0 : this.#losses.get(this.#stage.id), friend: this.#purse.helper, ...this.#options });
    this.#show.round.isEndless = Boolean(this.#dev.options.isEndless);
    this.#hud.hasDev = this.#dev.isOpen;
  }

  #startArcade() {
    this.#arcade = { index: 0, points: 0, seconds: ARCADE.seconds };
    this.#playArcade();
  }

  #playArcade() {
    const { index, points, seconds } = this.#arcade;
    this.#play(STAGES[index % STAGES.length], { basePoints: points, seconds, most: ARCADE.most });
  }

  #again() { if (this.#arcade) this.#startArcade(); else this.#play(this.#stage, { isBot: this.#dev.options.isBot }, { seconds: WASH_SECONDS.again }); }

  // --- after a round

  #finish(end) {
    this.#mode = 'after';
    this.#band.stop(0.5);
    this.#band.effect(end);
    const { boss } = this.#show.round;
    if (end === 'won') this.#callouts.big(boss ? 'Knockout!' : 'Tank clear!', { seconds: 2, line: boss ? BOSS_WORDS[boss.id].down : '' });
    this.#after = { wait: AFTER_SECONDS[end], act: () => (this.#arcade ? this.#arcadeResult(end) : this.#result(end)) };
  }

  #arcadeResult(end) {
    const { round, points } = this.#show;
    if (end === 'won') {
      this.#arcade = { index: this.#arcade.index + 1, points, seconds: Math.min(ARCADE.most, round.clock + (round.boss ? ARCADE.bossBonus : ARCADE.bonus)) };
      this.#playArcade();
      return;
    }
    const tanks = this.#arcade.index;
    this.#purse.earn(tanks * 25);
    this.#showResult({ won: false, title: 'Out of time!', line: `${tanks} ${tanks === 1 ? 'tank' : 'tanks'} cleared in one go`, points, stars: null, coins: tanks * 25, ...this.#save.addArcade(points) }, { hasPrize: tanks >= ARCADE.prizeAfter, quality: tanks >= ARCADE.shinyAfter ? 'shiny' : 'plain' });
  }

  #result(end) {
    const { round, points } = this.#show;
    const won = end === 'won';
    if (this.#stage.isZen) {
      const { coins } = this.#purse.settle({ isWon: won });
      this.#showResult({ won, title: 'All ten!', line: pick(CLASSIC_LINES), points, stars: null, coins, ...this.#save.addResult(this.#stage.id, { stars: {}, points }) }, { hasPrize: won });
      return;
    }
    this.#losses.set(this.#stage.id, won ? 0 : (this.#losses.get(this.#stage.id) ?? 0) + 1);
    const stars = starsOf(round);
    const before = this.#save.starCount;
    const record = this.#save.addResult(this.#stage.id, { stars, points });
    const gift = TOYS.find((toy) => toy.stars > before && toy.stars <= this.#save.starCount);
    const { id, count } = awardFor(this.#tally, round, Math.random());
    const [medal, reason] = AWARD_WORDS[id];
    const { coins, times, streak, quality } = this.#purse.settle({ isWon: won, starCount: countStars(stars), isBoss: Boolean(round.boss), jackpots: round.table.wins });
    if (gift) this.#band.effect('unlock');
    this.#showResult({
      won, title: won ? (round.boss ? 'Boss beaten!' : 'Tank clear!') : 'So close!', line: gift ? `New cabinet: ${gift.name}!` : pick(won ? WIN_LINES : LOSE_LINES), points, stars, ...record,
      coins, bonus: bonusLine({ jackpots: round.table.wins, times, streak, quality }), award: { medal, reason: reason.replace('{n}', count) },
    }, { next: won ? nextStage(this.#stage.id) : null, hasPrize: won, quality });
  }

  #showResult(result, { next = null, hasPrize = false, quality = 'plain' }) {
    this.#band.play('title');
    this.#band.intensity = 2;
    this.#hud.hide();
    this.#callouts.clear();
    this.#callouts.isSilent = true;
    if (next) this.#band.prepare(songOf(next)); // while nobody waits for it
    const goOn = next ? () => this.#start(next) : () => this.#leave(() => this.#menus.levels());
    const nextLabel = next ? (next.boss ? 'Fight the boss' : 'Next tank') : 'Levels';
    this.#pages.show(resultPage({
      result, isPrize: hasPrize, onNext: hasPrize ? () => this.#menus.prize({ nextLabel, onNext: goOn, quality }) : null,
      onAgain: () => this.#again(), onLevels: () => this.#leave(() => this.#menus.levels()),
      onStar: (index) => { this.#band.effect('star', { index }); this.#camera.jolt(0.3); }, onAward: () => this.#band.effect('rimshot'), onCoin: () => this.#band.effect('coin'),
    }));
  }

  // --- settings

  #applySettings() {
    const { music, effects, calm } = this.#save.get('settings');
    this.#band.volumes = { music, effects };
    this.#camera.isCalm = calm;
  }

  #set(name, value) {
    if (name === 'tilt') return this.#setTilt(value);
    this.#save.setting(name, value);
    if (name === 'full') { if (value) fillScreen(); else leaveFullScreen(); }
    this.#applySettings();
    return undefined;
  }

  async #setTilt(isWanted) {
    if (!isWanted) this.#motion.turnOff();
    const answer = isWanted ? await this.#motion.turnOn() : { isOn: false };
    this.#save.setting('tilt', answer.isOn);
    return answer;
  }
}
