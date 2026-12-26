/** Everything outside a round: title, levels, cabinets, friends and settings. Moving between them never makes a wave; pages simply float in. */
import { FRIENDS } from '../content/friends.js';
import { GAME } from '../content/names.js';
import { STAGES, stagesIn } from '../content/stages.js';
import { TOYS, toyOf } from '../content/toys.js';
import { WORLDS } from '../content/worlds.js';
import { PAY } from '../rules/rewards.js';
import { isOpen } from '../rules/stars.js';
import { digits } from '../ui/dom.js';
import { levelsPage } from '../ui/levels-page.js';
import { gangPage } from '../ui/gang-page.js';
import { prizePage } from '../ui/prize-page.js';
import { settingsPage, shelfPage } from '../ui/small-pages.js';
import { titlePage } from '../ui/title-page.js';

export class Menus {
  #save; #purse; #pages; #band; #screen; #play; #shelf = 0; #say;

  /** @param parts { save, purse, pages, band, screen, say } @param play { stage(stage), arcade(), classic(), lesson(), set(name, value), advice(), dev() } */
  constructor({ save, purse, pages, band, screen, say }, play) {
    this.#save = save;
    this.#purse = purse;
    this.#pages = pages;
    this.#band = band;
    this.#screen = screen;
    this.#say = say;
    this.#play = play;
  }

  /** The first open tank that is not won yet; after the last one, the first tank again. */
  get next() {
    const results = this.#save.get('results');
    return STAGES.find((stage, i) => isOpen(STAGES, results, i) && !results[stage.id]?.stars.won) ?? STAGES[0];
  }

  title() {
    const best = this.#save.get('arcadeBest');
    this.#pages.show(titlePage({
      isNew: !this.#save.starCount, next: this.next, best: best ? digits(best) : '', starCount: this.#save.starCount, coins: digits(this.#purse.coins),
      onPlay: () => this.#play.stage(this.next), onLevels: () => this.levels(), onArcade: () => this.#play.arcade(), onClassic: () => this.#play.classic(),
      onFriends: () => this.friends(), onToys: () => this.#openShelf(), onSettings: () => this.#settings(), onLesson: () => this.#play.lesson(), onDev: GAME.hasDev ? () => this.#play.dev() : null, isDev: this.#save.isPretending,
    }));
  }

  levels() {
    const results = this.#save.get('results');
    const worlds = WORLDS.map((world) => ({ world, tanks: stagesIn(world.id).map((stage) => {
      const index = STAGES.indexOf(stage);
      return { stage, number: index + 1, isOpen: isOpen(STAGES, results, index), won: results[stage.id]?.stars };
    }) }));
    this.#pages.show(levelsPage({ worlds, next: this.next, onStage: (stage) => this.#play.stage(stage), onPick: () => this.#band.effect('click'), onBack: () => this.title() }));
  }

  /** The sounds and voices of everybody who lives in a capsule. */
  get #noises() {
    return { sound: (name, options) => this.#band.effect(name, options), voice: (text, { voice }) => this.#band.effect('babble', { syllables: Math.min(10, Math.round(text.length / 3)), voice }) };
  }

  friends() {
    this.#pages.show(gangPage({
      clubs: this.#purse.clubs, count: this.#purse.count, rank: this.#purse.rank, hired: this.#save.get('duck'), coins: this.#purse.coins, price: PAY.capsule, prize: PAY.club,
      on: {
        ...this.#noises, hire: (friend) => this.hire(friend), pick: () => this.#band.effect('click'), back: () => this.title(),
        buy: () => { if (this.#purse.spend(PAY.capsule)) this.prize({ nextLabel: 'My gang', onNext: () => this.friends() }); else this.#say('Coins first. Win something!', 'sulk'); },
      },
    }));
  }

  hire(friend) {
    this.#save.set('duck', friend.id);
    this.#band.effect('unlock');
  }

  /** Opens a capsule on the screen. @param quality plain, shiny or boss @param prize only to show a certain one */
  prize({ nextLabel, onNext, quality = 'plain', prize = this.#purse.open(quality) }) {
    const { members } = this.#purse.clubs.find(({ club }) => club === prize.club);
    this.#pages.show(prizePage({
      prize, isHired: this.#save.get('duck') === prize.friend.id, members, found: `${this.#purse.count} of ${FRIENDS.length}`, nextLabel,
      on: {
        ...this.#noises, next: onNext, hire: (friend) => this.hire(friend),
        open: (rarity) => { if (rarity !== 'common') this.#band.effect('legendary'); for (const x of [-2.5, 0, 2.5]) this.#screen.tank.party(x, 7); },
      },
    }));
  }

  #settings() {
    this.#pages.show(settingsPage({ settings: this.#save.get('settings'), advice: this.#play.advice(), onChange: this.#play.set, onBack: () => this.title() }));
  }

  // --- cabinets

  #openShelf() {
    this.#shelf = TOYS.indexOf(toyOf(this.#save.get('toy')));
    this.#showShelf();
  }

  #showShelf() {
    const { starCount } = this.#save;
    const bought = this.#save.get('cabinets');
    const toys = TOYS.map((toy) => ({ toy, isOpen: starCount >= toy.stars || bought.includes(toy.id) }));
    const { toy, isOpen: isMine } = toys[this.#shelf];
    this.#wear(toy);
    this.#pages.show(shelfPage({
      toys, index: this.#shelf, starCount, coins: this.#purse.coins,
      onTurn: (step) => { this.#band.effect('click'); this.#shelf = (this.#shelf + step + TOYS.length) % TOYS.length; this.#showShelf(); },
      onTake: () => {
        if (isMine) { this.#save.set('toy', toy.id); this.#band.effect('unlock'); this.title(); }
        else if (this.#purse.spend(toy.coins)) { this.#save.set('cabinets', [...bought, toy.id]); this.#band.effect('legendary'); this.#showShelf(); }
        else { this.#band.effect('challengeLost'); this.#say('Stars or coins first. I checked.', 'sulk'); }
      },
      onBack: () => { this.#wear(toyOf(this.#save.get('toy'))); this.title(); },
    }));
  }

  #wear(toy) { this.#screen.toy.wear(toy, this.#screen.layout); }
}
