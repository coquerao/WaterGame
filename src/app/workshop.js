/**
 * DEV mode: a place to try everything. All tanks, friends and cabinets are open, and nothing that happens here touches the real progress.
 * Before a launch, set `hasDev` to false in content/names.js and the button is gone.
 */
import { clubOf, FRIENDS } from '../content/friends.js';
import { CLASSIC, STAGES, stagesIn } from '../content/stages.js';
import { TOSSED } from '../content/trailers.js';
import { CHALLENGE_WORDS, POWER_WORDS } from '../content/words.js';
import { WORLDS } from '../content/worlds.js';
import { SONGS } from '../content/songs/index.js';
import { EFFECT_NAMES } from '../audio/band.js';
import { devPage, toolsPage } from '../ui/dev-page.js';
import { SKETCHES } from '../ui/sketches.js';

const EVERYTHING = {
  results: Object.fromEntries(STAGES.map(({ id }) => [id, { stars: { won: true, combo: true, quick: true }, points: 1 }])),
  ducks: FRIENDS.map(({ id }) => id), coins: 9999, coached: ['lesson', 'pump', 'power'],
};
/** Songs under the name of their world or boss: { title: 'Title', disco: 'Disco Reef', octopus: 'Madame Octavia'... } */
const SONG_NAMES = { title: 'Title', classic: 'The old toy', ...Object.fromEntries(WORLDS.flatMap(({ id, name, song, bossSong }) => [[song, name], [bossSong, stagesIn(id).find(({ boss }) => boss).name]])) };
const RARITIES = ['common', 'rare', 'legendary'];
const named = (words) => Object.entries(words).map(([id, { name }]) => ({ id, name }));

export class Workshop {
  #parts; #act; #menus; #options = { isEndless: false, isBot: false, hasTrailer: false };

  /** @param parts the parts of the game @param menus see menus.js @param act { play(stage, options, film), arcade(), lesson(), resume(), again(), wear() } */
  constructor(parts, menus, act) {
    this.#parts = parts;
    this.#menus = menus;
    this.#act = act;
  }

  get isOpen() { return this.#parts.save.isPretending; }
  /** What the switches on the page ask of every round. */
  get options() { return this.isOpen ? this.#options : {}; }

  open() {
    if (!this.isOpen) this.#parts.save.pretend(EVERYTHING);
    this.#show();
  }

  #leave() {
    this.#parts.save.stopPretending();
    this.#act.wear();
    this.#back();
  }

  #back() {
    this.#parts.band.play('title');
    this.#parts.band.intensity = 2;
    this.#menus.title();
  }

  #play(stage) { this.#act.play(stage, { isBot: this.#options.isBot }, { hasTrailer: this.#options.hasTrailer && !stage.isZen }); }

  #show() {
    const { pages, band } = this.#parts;
    pages.show(devPage({
      options: this.#options, onOption: (name, value) => { this.#options = { ...this.#options, [name]: value }; },
      worlds: WORLDS.map((world) => ({ world, tanks: stagesIn(world.id).map((stage) => ({ stage, number: STAGES.indexOf(stage) + 1 })) })),
      onStage: (stage) => this.#play(stage),
      features: [
        { name: 'First lesson', act: () => this.#act.lesson() },
        { name: 'Arcade run', act: () => this.#act.arcade() },
        { name: 'The old toy', act: () => this.#play(CLASSIC) },
        ...RARITIES.map((rarity) => ({ name: `${rarity} capsule`, act: () => this.#prize(rarity) })),
        { name: 'Shiny capsule', act: () => this.#prize('rare', { quality: 'shiny' }) },
        { name: 'Boss capsule', act: () => this.#prize('legendary', { quality: 'boss' }) },
        { name: 'Twins', act: () => this.#prize('common', { isNew: false, isLevelUp: true, level: 2 }) },
        { name: 'Full club', act: () => this.#prize('rare', { isClubFull: true, coins: 400 }) },
        ...Object.keys(SKETCHES).map((name) => ({ name: `Comedy: ${name}`, act: () => this.#prize(null, {}, ({ enters }) => enters === name) })),
        { name: 'Be a new player', act: () => { this.#parts.save.pretend({}); this.#act.wear(); this.#back(); } },
        { name: 'Unlock all again', act: () => { this.#parts.save.pretend(EVERYTHING); band.effect('unlock'); } },
      ],
      songs: Object.keys(SONGS).map((id) => ({ id, name: SONG_NAMES[id] ?? id })), onSong: (name) => { band.play(name, { isWaiting: name !== 'classic' && name !== 'title' }); band.intensity = 2; setTimeout(() => band.drop(), 3000); }, // with a taste of the build-up
      sounds: EFFECT_NAMES, onSound: (name) => band.effect(name),
      onBack: () => this.#back(), onLeave: () => this.#leave(),
    }));
  }

  #prize(rarity, more = {}, fits = (friend) => friend.rarity === rarity) {
    const all = FRIENDS.filter(fits);
    const friend = all[Math.floor(Math.random() * all.length)];
    this.#menus.prize({ prize: { friend, club: clubOf(friend.id), quality: 'plain', isNew: true, level: 1, isLevelUp: false, isClubFull: false, coins: 0, ...more }, nextLabel: 'DEV', onNext: () => this.#show() });
  }

  /** The tools for a round that is waiting: each one goes on playing and then happens. */
  tools(round) {
    const { pages } = this.#parts;
    const later = (act) => () => { this.#act.resume(); act(); };
    const { boss } = round;
    const next = STAGES[(STAGES.findIndex(({ id }) => id === round.stage.id) + 1) % STAGES.length];
    pages.show(toolsPage({
      isEndless: round.isEndless, onEndless: (isEndless) => { round.isEndless = isEndless; this.#options = { ...this.#options, isEndless }; },
      groups: [
        ['The end', [
          { name: 'Win', act: later(() => round.end('won')) }, { name: 'Lose', act: later(() => round.end('lost')) },
          { name: '5 seconds left', act: later(() => { round.isEndless = false; round.clock = Math.min(round.clock, 5); }) }, { name: 'Next tank', act: () => this.#play(next) },
        ]],
        ['Powers', named(POWER_WORDS).map(({ id, name }) => ({ name, act: later(() => { round.givePower(id); round.usePower(); }) }))],
        ['Challenges', named(CHALLENGE_WORDS).map(({ id, name }) => ({ name, act: later(() => round.startChallenge(id)) }))],
        ['Toss one', Object.keys(TOSSED).map((toss) => ({ name: toss, act: later(() => round.addRing({ x: 0, y: 13, toss })) }))],
        ['More', [
          { name: 'Fever', act: later(() => round.score.wantFever()) },
          round.table.letters.length && { name: 'Jackpot', act: later(() => { for (const letter of round.table.letters) round.tell('letter', { letter }); }) },
          { name: 'Golden ring', act: later(() => round.addRing({ x: 0, y: 13, kind: 'gold', color: 'gold', toss: 'ring' })) },
          { name: 'Urchin', act: later(() => round.addThing('mine', { x: 3.5, y: 9, vx: -0.7 })) },
          boss && { name: 'Hurt the boss', act: later(() => round.hurtBoss(boss.fullHealth * 0.3)) },
        ].filter(Boolean)],
      ],
      onResume: () => this.#act.resume(),
    }));
  }
}
