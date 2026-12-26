/** Coins, capsules, friends, clubs and medals. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CLUBS, FRIENDS, friendOf, RANKS, SPECIES_WORDS } from '../src/content/friends.js';
import { AWARD_WORDS, CAPSULE_WORDS, HIRED, INSIDE, POKED, REMARKS, SKETCH_LINES, TAUNTS } from '../src/content/jokes.js';
import { BOSS_WORDS, CHALLENGE_WORDS } from '../src/content/words.js';
import { CLASSIC, STAGES } from '../src/content/stages.js';
import { AWARDS, awardFor, Tally } from '../src/rules/awards.js';
import { CHALLENGES } from '../src/rules/challenges.js';
import { Dice } from '../src/rules/dice.js';
import { MOST_HEARTS, perkOf, PERKS } from '../src/rules/perks.js';
import { meetTwin, openCapsule, PAY, payFor, qualityFor } from '../src/rules/rewards.js';
import { Purse } from '../src/app/purse.js';
import { Save } from '../src/app/save.js';
import { Round } from '../src/rules/round.js';
import { play } from './support.js';

const pay = (more) => payFor({ isWon: true, starCount: 1, isBoss: false, streak: 1, ...more }).coins;

test('every round pays, and winning in a row pays more', () => {
  assert.ok(pay({ isWon: false }) > 0);
  assert.ok(pay() > pay({ isWon: false }));
  assert.ok(pay({ starCount: 3 }) > pay());
  assert.ok(pay({ isBoss: true }) > pay());
  assert.ok(pay({ streak: 3 }) > pay({ streak: 2 }));
  assert.equal(pay({ streak: 50 }), pay({ streak: 90 }), 'a streak does not grow forever');
});

test('capsules are kind: the whole collection comes together in a reasonable time', () => {
  for (let seed = 1; seed < 9; seed++) {
    const dice = new Dice(seed);
    const owned = ['bill'];
    let capsules = 0;
    while (owned.length < FRIENDS.length && capsules < 900) {
      const { prize, isNew } = openCapsule(FRIENDS, owned, () => dice.roll());
      assert.equal(isNew, !owned.includes(prize.id));
      if (isNew) owned.push(prize.id);
      capsules++;
    }
    assert.ok(capsules < 170, `${capsules} capsules`);
  }
  assert.equal(openCapsule(FRIENDS, FRIENDS.map(({ id }) => id), () => 0.99).isNew, false);
  assert.ok(PAY.twin < PAY.capsule);
});

test('better capsules hide better friends', () => {
  const special = (quality) => {
    const dice = new Dice(5);
    return Array.from({ length: 600 }, () => openCapsule(FRIENDS, FRIENDS.map(({ id }) => id), () => dice.roll(), quality).prize).filter(({ rarity }) => rarity !== 'common').length;
  };
  assert.ok(special('plain') < special('shiny') && special('shiny') < special('boss'));
  assert.equal(special('boss'), 600, 'a boss never hides anybody ordinary');
  assert.deepEqual([qualityFor({ streak: 1 }), qualityFor({ streak: 3 }), qualityFor({ streak: 1, isBoss: true })], ['plain', 'shiny', 'boss']);
});

test('everybody can be painted, has a home, and has something to say', () => {
  const painters = readFileSync(new URL('../src/view/wears.js', import.meta.url), 'utf8');
  const species = readFileSync(new URL('../src/view/species.js', import.meta.url), 'utf8');
  assert.equal(new Set(FRIENDS.map(({ id }) => id)).size, FRIENDS.length);
  assert.equal(new Set(FRIENDS.map(({ name }) => name)).size, FRIENDS.length);
  for (const { members } of CLUBS) assert.equal(members.length, 6);
  for (const { id, species: kind, wears, line, says, color, voice } of FRIENDS) {
    assert.ok(SPECIES_WORDS[kind] && PERKS[kind] && species.includes(`\n  ${kind}: {`), kind);
    for (const part of wears) assert.match(painters, new RegExp(`^  ${part}\\(`, 'm'), `${id} wears ${part}`);
    assert.ok(line.length > 5 && line.length < 60 && says.length <= 48 && voice > 0.3 && voice < 2, id);
    assert.match(color, /^#[0-9a-f]{6}$/);
  }
  assert.equal(RANKS.at(-1)[0], FRIENDS.length);
});

const memory = () => ({ text: null, getItem() { return this.text; }, setItem(_, text) { this.text = text; } });

test('old saves keep their ducks, and twins become hearts, then coins', () => {
  const store = memory();
  store.text = JSON.stringify({ coins: 10, ducks: ['bill', 'chef', 'unicorn'], duck: 'chef' });
  const save = new Save(store);
  const purse = new Purse(save);
  assert.equal(purse.count, 3);
  assert.equal(purse.helper.id, 'chef');
  for (const friend of FRIENDS) if (!purse.owns(friend.id)) save.set('ducks', [...save.get('ducks'), friend.id]);
  assert.equal(purse.rank.next, 0);
  const before = purse.coins;
  let levels = 0;
  let coins = 0;
  for (let i = 0; i < 900; i++) { const { isLevelUp, isNew, coins: paid } = purse.open(); assert.equal(isNew, false); levels += isLevelUp; coins += paid; }
  assert.equal(levels, FRIENDS.filter(({ id }) => purse.heartsOf(id) > 1).reduce((sum, { id }) => sum + purse.heartsOf(id) - 1, 0));
  assert.equal(purse.coins, before + coins);
  assert.deepEqual(meetTwin(MOST_HEARTS), { level: MOST_HEARTS, isLevelUp: false });
});

test('jackpots pay coins, also when the tank is lost', () => {
  assert.equal(payFor({ isWon: false, streak: 0, jackpots: 2 }).coins, PAY.effort + 2 * PAY.jackpot);
  assert.equal(payFor({ isWon: true, starCount: 1, streak: 3, jackpots: 1 }).coins, payFor({ isWon: true, starCount: 1, streak: 3 }).coins + PAY.jackpot);
});

test('a full club pays, once', () => {
  const save = new Save(memory());
  const purse = new Purse(save);
  let full = 0;
  for (let i = 0; i < 1500; i++) full += purse.open('shiny').isClubFull;
  assert.equal(purse.count, FRIENDS.length);
  assert.equal(full, CLUBS.length);
});

test('every friend helps, more with every heart, and nobody makes it trivial', () => {
  const round = (friend, stage = STAGES[0]) => new Round(stage, { seed: 1, friend });
  const plain = round(null);
  const with_ = (species, level = 2) => round({ species, level });
  assert.equal(with_('penguin').clock, plain.clock + 4);
  assert.ok(with_('frog').score.comboSeconds > plain.score.comboSeconds);
  assert.equal(with_('cat', 3).rings.filter(({ kind }) => kind === 'gold').length, 3);
  assert.ok(with_('pig').score.warmth > 1 && with_('croc').bite > 1 && with_('axolotl').thickSkin > 0 && with_('hippo').patience > 0 && with_('shark').score.bumpWorth > 1);
  for (const species of Object.keys(PERKS)) {
    assert.ok(perkOf({ species, level: 2 }) > perkOf({ species, level: 1 }));
    assert.equal(perkOf({ species, level: 9 }), perkOf({ species, level: MOST_HEARTS }));
    const helped = with_(species, 3);
    helped.advance(3);
    assert.ok(!helped.isOver, `${species} does not win by itself`);
  }
  const save = new Save(memory());
  const purse = new Purse(save);
  const { coins } = purse.settle({ isWon: true, starCount: 1 });
  assert.ok(coins > payFor({ isWon: true, starCount: 1, streak: 1 }).coins, 'a duck finds coins');
  assert.equal(friendOf('nobody').id, 'bill');
});

test('nobody is speechless, and everything fits in a small bubble', () => {
  const longest = (line) => Math.max(...Object.values(SPECIES_WORDS).map(({ fluff, nose }) => line.replaceAll('{fluff}', fluff).replaceAll('{nose}', nose).length));
  for (const [name, lines] of Object.entries({ ...REMARKS, ...TAUNTS, ...INSIDE, ...POKED, ...HIRED, ...SKETCH_LINES })) for (const line of lines) assert.ok(longest(line) <= 48, `${name}: ${line}`);
  for (const { line } of Object.values(CAPSULE_WORDS)) assert.ok(line.length <= 48, line);
  assert.deepEqual(Object.keys(TAUNTS).toSorted(), Object.keys(BOSS_WORDS).toSorted());
  assert.deepEqual(Object.keys(CHALLENGE_WORDS).toSorted(), Object.keys(CHALLENGES).toSorted());
  assert.deepEqual(Object.keys(AWARD_WORDS).toSorted(), AWARDS.map(({ id }) => id).toSorted());
});

test('there is a medal for everybody', () => {
  const tally = new Tally();
  const { round } = play(STAGES[0], { watch: (_, events) => events.forEach((event) => tally.hear(event)) });
  assert.ok(tally.pumps > 0);
  for (const roll of [0, 0.5, 0.99]) assert.ok(AWARD_WORDS[awardFor(tally, round, roll).id]);
  assert.equal(awardFor(new Tally(), new Round(CLASSIC)).id, 'squeaker');
});

test('on opposite day left is right, and afterwards it is left again', () => {
  const round = new Round(STAGES[0]);
  const clean = CHALLENGES.opposite.begin(round);
  round.pump('left');
  assert.ok(round.water.puffs[0].x > 0);
  clean();
  round.pump('left');
  assert.ok(round.water.puffs[1].x < 0);
});

test('ducks on parade honk once, tumble, and march on', () => {
  const round = new Round(STAGES[0]);
  round.advance(2);
  round.takeEvents();
  const duck = round.addThing('parade', { x: 0, y: 12, vx: 0 });
  round.addRing({ x: 0, y: 12 });
  round.advance(0.2);
  assert.equal(round.takeEvents().filter(({ name }) => name === 'honk').length, 1);
  assert.ok(round.things.includes(duck));
});
