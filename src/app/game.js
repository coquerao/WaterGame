/** Which screen, which round, and the wave that carries you from one to the next. */
import { CLASSIC, nextStage, STAGES, stagesIn } from '../content/stages.js';
import { TOYS, toyOf } from '../content/toys.js';
import { WORLDS, worldOf } from '../content/worlds.js';
import { BOSS_WORDS, CLASSIC_LINES, LOSE_LINES, WIN_LINES } from '../content/words.js';
import { isOpen, starsOf } from '../rules/stars.js';
import { digits } from '../ui/dom.js';
import { mapPage } from '../ui/map-page.js';
import { resultPage } from '../ui/result-page.js';
import { pausePage, settingsPage, shelfPage } from '../ui/small-pages.js';
import { titlePage } from '../ui/title-page.js';
import { Show } from './show.js';

const WASH_SECONDS = 1.45;
const AFTER_SECONDS = { won: 2.1, lost: 1.3 };
const ARCADE = { seconds: 80, most: 150, bonus: 25, bossBonus: 45 };
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export class Game {
  #parts; #save; #band; #screen; #pages; #hud; #callouts; #camera; #motion; #input;
  #show = null; #mode = 'menu'; #stage = null; #arcade = null; #wash = null; #after = null; #worldIndex = 0; #seconds = 0; #shelf = 0;

  /** @param parts { save, band, screen, camera, director, pages, hud, callouts, motion } */
  constructor(parts) {
    this.#parts = parts;
    ({ save: this.#save, band: this.#band, screen: this.#screen, pages: this.#pages, hud: this.#hud, callouts: this.#callouts, camera: this.#camera, motion: this.#motion } = parts);
    this.#worldIndex = Math.max(0, WORLDS.findIndex(({ id }) => id === this.#nextOpen().world));
    this.#applySettings();
  }

  set input(input) { this.#input = input; }

  open() {
    this.#dream(WORLDS[this.#worldIndex]);
    this.#title();
  }

  /** For building and testing tanks: ?stage=disco-boss, with &watch the bot plays, with &seed=3 always the same round. */
  rehearse({ stage, isBot, seed }) {
    this.#dream(worldOf(stage.world));
    this.#play(stage, { isBot, seed });
  }

  // --- the three buttons, everywhere

  /** @param isOnGlass the finger is on the tank, not on a button: fine while playing, but in a menu it just missed something */
  press(name, { isOnGlass = false } = {}) {
    if (this.#wash?.act) return; // the wave is still rising; once it falls, the new tank listens
    if (this.#mode === 'play') this.#show.press(name);
    else if (!isOnGlass) {
      this.#band.effect('squeak', { power: 0.6 });
      this.#pages.current?.[{ left: 'left', right: 'right', power: 'ok' }[name]]?.();
    }
  }

  release(name) { if (name !== 'power') this.#band.effect('release'); }
  slap(side) { if (this.#mode === 'play') this.#show.slap(side); }

  pause() {
    if (this.#wash?.act) return;
    if (this.#mode === 'pause') return this.#resume();
    if (this.#mode !== 'play') return this.#pages.current?.back?.();
    this.#mode = 'pause';
    document.body.classList.add('is-paused');
    this.#band.submerge(1);
    this.#pages.show(pausePage({
      settings: this.#save.get('settings'), onChange: (name, value) => this.#set(name, value),
      onResume: () => this.#resume(), onAgain: () => this.#again(), onLeave: () => this.#leave(),
    }));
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
    this.#motion.frame(seconds);
    this.#band.tick();
    this.#screen.toy.step(seconds, this.#input.down, this.#show.round.water.bellows);
    if (this.#mode !== 'pause') this.#playOn(seconds);
    this.#pages.current?.frame?.(seconds);
    this.#moveWash(seconds);
    this.#screen.draw(this.#show.round, { camera: this.#camera, clock: { seconds: this.#seconds, beat: this.#band.pulse }, tilt: [this.#motion.lean, this.#motion.pitch] });
  }

  #playOn(seconds) {
    this.#screen.tank.step(seconds, this.#show.round);
    const end = this.#show.frame(seconds, { tilt: this.#motion.lean, camera: this.#camera });
    if (this.#mode === 'play') this.#band.submerge(this.#show.round.drama * 0.55, 0.15);
    if (!end) return;
    if (this.#mode === 'menu') { if (!this.#wash) this.#dream(this.#screen.tank.world); }
    else if (this.#mode === 'play') this.#finish(end);
    else if (this.#after && (this.#after.wait -= seconds) <= 0) {
      const { act } = this.#after;
      this.#after = null;
      act();
    }
  }

  /** A big wave washes everything away; in its middle, `act` changes the scene. */
  #washTo(world, act) {
    if (this.#wash) return;
    this.#band.effect('wash');
    this.#pages.show(null);
    this.#callouts.clear();
    this.#hud.hide();
    document.body.classList.remove('is-paused');
    this.#wash = { time: 0, color: world.water, act };
  }

  #moveWash(seconds) {
    if (!this.#wash) return;
    this.#wash.time += seconds;
    const part = Math.min(2, (this.#wash.time / WASH_SECONDS) * 2);
    if (part >= 1 && this.#wash.act) {
      const { act } = this.#wash;
      this.#wash.act = null;
      act();
    }
    this.#screen.wash = part < 2 ? { part, color: this.#wash.color } : null;
    if (part >= 2) this.#wash = null;
  }

  // --- pages

  /** Behind the menus the toy plays by itself. */
  #dream(world) {
    this.#mode = 'menu';
    this.#arcade = null;
    this.#screen.tank.fill(world);
    this.#hud.hide();
    this.#callouts.clear();
    const calm = { ...stagesIn(world.id)[1], isZen: true, mines: 0 }; // no clock and no surprises behind a menu
    this.#show = new Show(calm, { ...this.#parts, coach: this.#save }, { isBot: true, isQuiet: true, skill: 0.4 });
    this.#band.submerge(0);
    this.#band.play('title');
    this.#band.intensity = 1;
  }

  #title() {
    const best = this.#save.get('arcadeBest');
    this.#pages.show(titlePage({
      isNew: !this.#save.starCount, best: best ? digits(best) : '', starCount: this.#save.starCount,
      onPlay: () => (this.#save.starCount ? this.#map() : this.#play(STAGES[0])),
      onArcade: () => this.#startArcade(), onClassic: () => this.#play(CLASSIC),
      onToys: () => this.#openShelf(), onSettings: () => this.#settings(),
    }));
  }

  #settings() {
    this.#pages.show(settingsPage({ settings: this.#save.get('settings'), onChange: (name, value) => this.#set(name, value), onBack: () => this.#title() }));
  }

  #map() {
    const world = WORLDS[this.#worldIndex];
    const results = this.#save.get('results');
    const stages = STAGES.map((stage, i) => ({ stage, isOpen: isOpen(STAGES, results, i), stars: results[stage.id]?.stars })).filter(({ stage }) => stage.world === world.id);
    this.#pages.show(mapPage({
      world, stages, index: this.#worldIndex, count: WORLDS.length, isLocked: !stages[0].isOpen,
      onStage: (stage) => this.#play(stage), onTurn: (step) => this.#turnWorld(step), onBack: () => this.#title(),
    }));
  }

  #turnWorld(step) {
    const index = this.#worldIndex + step;
    if (!WORLDS[index] || this.#wash) return;
    this.#worldIndex = index;
    this.#washTo(WORLDS[index], () => { this.#dream(WORLDS[index]); this.#map(); });
  }

  #openShelf() {
    this.#shelf = TOYS.indexOf(toyOf(this.#save.get('toy')));
    this.#showShelf();
  }

  #showShelf() {
    const starCount = this.#save.starCount;
    const toys = TOYS.map((toy) => ({ toy, isOpen: starCount >= toy.stars }));
    const { toy, isOpen: isMine } = toys[this.#shelf];
    this.#screen.toy.wear(toy, this.#screen.layout);
    this.#pages.show(shelfPage({
      toys, index: this.#shelf, starCount,
      onTurn: (step) => { this.#shelf = (this.#shelf + step + TOYS.length) % TOYS.length; this.#showShelf(); },
      onTake: () => { if (isMine) { this.#save.set('toy', toy.id); this.#band.effect('unlock'); this.#title(); } },
      onBack: () => { this.#screen.toy.wear(toyOf(this.#save.get('toy')), this.#screen.layout); this.#title(); },
    }));
  }

  // --- rounds

  #nextOpen() {
    const results = this.#save.get('results');
    return STAGES.find((stage, i) => isOpen(STAGES, results, i) && !results[stage.id]?.stars.won) ?? STAGES[0];
  }

  #play(stage, options = {}) {
    const world = worldOf(stage.world);
    this.#stage = stage;
    this.#washTo(world, () => {
      this.#mode = 'play';
      this.#worldIndex = WORLDS.indexOf(world);
      this.#screen.tank.fill(world);
      this.#band.submerge(0);
      this.#band.play(stage.isZen ? 'classic' : stage.boss ? world.bossSong : world.song);
      this.#show = new Show(stage, { ...this.#parts, coach: this.#save }, options);
    });
  }

  #startArcade() {
    this.#arcade = { index: 0, points: 0, seconds: ARCADE.seconds };
    this.#playArcade();
  }

  #playArcade() {
    const { index, points, seconds } = this.#arcade;
    this.#play(STAGES[index % STAGES.length], { basePoints: points, seconds, most: ARCADE.most });
  }

  #again() { if (this.#arcade) this.#startArcade(); else this.#play(this.#stage); }

  #leave() {
    const world = WORLDS[this.#worldIndex];
    const wasStage = !this.#arcade && !this.#stage.isZen;
    this.#washTo(world, () => { this.#dream(world); if (wasStage) this.#map(); else this.#title(); });
  }

  #finish(end) {
    this.#mode = 'after';
    this.#band.stop(0.5);
    this.#band.effect(end);
    const { boss } = this.#show.round;
    if (end === 'won') this.#callouts.big(boss ? 'Knockout!' : 'Tank clear!', { seconds: 2.2, line: boss ? BOSS_WORDS[boss.id].down : '' });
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
    this.#showResult({ won: false, title: 'Out of time!', line: `${tanks} ${tanks === 1 ? 'tank' : 'tanks'} cleared in one go`, points, stars: null, ...this.#save.addArcade(points) }, null);
  }

  #result(end) {
    const { round, points } = this.#show;
    const won = end === 'won';
    if (this.#stage.isZen) {
      this.#showResult({ won, title: 'All ten!', line: pick(CLASSIC_LINES), points, stars: null, ...this.#save.addResult(this.#stage.id, { stars: {}, points }) }, null);
      return;
    }
    const stars = starsOf(round);
    const before = this.#save.starCount;
    const record = this.#save.addResult(this.#stage.id, { stars, points });
    const gift = TOYS.find((toy) => toy.stars > before && toy.stars <= this.#save.starCount);
    const line = gift ? `New cabinet: ${gift.name}!` : pick(won ? WIN_LINES : LOSE_LINES);
    if (gift) this.#band.effect('unlock');
    this.#showResult({ won, title: won ? (round.boss ? 'Boss beaten!' : 'Tank clear!') : 'So close!', line, points, stars, ...record }, won ? nextStage(this.#stage.id) : null);
  }

  #showResult(result, next) {
    this.#band.play('title');
    this.#band.intensity = 0;
    this.#hud.hide();
    this.#callouts.clear();
    this.#pages.show(resultPage({
      result, onNext: next && (() => this.#play(next)), onAgain: () => this.#again(), onMap: () => this.#leave(), onStar: (index) => { this.#band.effect('star', { index }); this.#camera.jolt(0.3); },
      nextLabel: next?.boss ? 'Fight the boss' : 'Next tank',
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
