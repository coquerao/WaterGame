/**
 * All our videos, scene by scene. Everything in them is the real game: the bot plays, or a finger taps the real buttons.
 *   seconds    how long                       stage, seed, from   which round, and how many seconds of it are skipped (find them with `scout`)
 *   caption    [big, small]                   place, stays        'top', 'low' or 'lid', and whether it stays for the whole scene
 *   toy, save  the cabinet, what was won      hasTrailer, hasBill the short film before a tank; whether the duck comments by himself
 *   no stage   starts on the title page       isNew, isManual     somebody who never played; nobody plays but the script
 *   tilt       how far the phone rocks        end                 the closing card, with a button if it is a text
 *   at         { second: (take) => ... } what happens on cue, see set.js; negative seconds happen before the scene is seen
 */
import { STAGES } from '../../src/content/stages.js';
import { TOYS } from '../../src/content/toys.js';
import { FRIENDS } from '../../src/content/friends.js';

const tap = (words) => (take) => take.tap(words);
const press = (button) => (take) => take.press(button);
const power = (id) => (take) => take.power(id);
const challenge = (id) => (take) => take.challenge(id);
const says = (text, duck) => (take) => take.says(text, duck);
const wear = (id) => (take) => take.wear(id);
const win = (take) => take.win();

const wonUpTo = (count) => Object.fromEntries(STAGES.slice(0, count).map(({ id }, i) => [id, { stars: { won: true, combo: i % 3 !== 1, quick: i % 4 !== 2 }, points: 21450 + i * 1730 }]));
const PLAYER = { results: wonUpTo(5), coins: 385, streak: 2, ducks: ['bill', 'chef', 'nana', 'punk', 'sailor', 'viking'] };
const COLLECTOR = { results: wonUpTo(14), coins: 1240, streak: 4, ducks: ['bill', 'chef', 'cowboy', 'sailor', 'party', 'nerd', 'nana', 'punk', 'builder', 'pirate', 'wizard', 'vampire', 'ninja', 'viking', 'unicorn', 'disco'] };
const lid = (text) => ({ caption: [text], place: 'lid', stays: true });
const ending = (toy = 'classic', text = 'Play it free now') => ({ seconds: 3.6, end: text, stage: 'bathtub-2', toy, seed: 4, from: 8 });

/** One after the other, the same number of seconds each: { 0.4: wear('neon'), 1.8: wear('pirate') ... } */
const parade = (toys, gap) => Object.fromEntries(toys.map(({ id, name }, i) => [i * gap + (i ? 0 : -0.3), (take) => { if (i) take.wear(id); take.sign(name); }]));

const trailer = [
  { seconds: 3.2, stage: 'classic', toy: 'classic', seed: 6, from: 5.8, caption: ['Remember this?'] },
  { seconds: 3.3, stage: 'bathtub-boss', toy: 'classic', seed: 3, from: 28.28, caption: ['It remembers you.'], place: 'middle' },
  { seconds: 2.5, end: true, stage: 'bathtub-2', toy: 'classic', seed: 4, from: 8 },
  { seconds: 3.7, stage: 'bathtub-3', toy: 'pool', seed: 6, from: 18.37, caption: ['Squeak. Splash. In!', 'Rings, ducklings, lost socks...'] },
  { seconds: 3.6, stage: 'drain-2', toy: 'jungle', seed: 7, from: 33.9, caption: ['Feed the gorilla.', 'He is always hungry'] },
  { seconds: 3.3, stage: 'arcade-2', toy: 'neon', seed: 4, from: 11.87, caption: ['Load the cannon.', 'And press the shiny button!'] },
  { seconds: 3.6, stage: 'deep-3', toy: 'dragon', seed: 1, from: 13.53, caption: ['Go completely wild!', 'Combos like a pinball machine'] },
  { seconds: 4.4, stage: 'disco-2', toy: 'candy', seed: 7, from: 18.25, caption: ['This is Bill.', 'He has opinions'], at: { 0.6: says('Was that on purpose?'), 2.5: says('Call the newspaper!') } },
  { seconds: 2.9, stage: 'disco-boss', toy: 'cosmic', seed: 1, from: 32.92, caption: ['Five bosses.'], place: 'middle' },
  { seconds: 2.9, stage: 'arcade-boss', toy: 'pirate', seed: 7, from: 26.45, caption: ['Zero manners.'], place: 'middle' },
  { seconds: 2.9, stage: 'drain-boss', toy: 'robot', seed: 7, from: 6.27 },
  { seconds: 2.9, stage: 'deep-boss', toy: 'haunted', seed: 5, from: 27.83 },
  { seconds: 6.6, stage: 'bathtub-2', toy: 'gold', seed: 6, from: 17, save: PLAYER, ...lid('Every win is a prize!'), at: { '-2.6': win, 2.6: tap('Get prize!'), 3.9: tap('Open it!') } },
  { seconds: 4.4, stage: 'arcade-1', toy: 'dragon', seed: 4, from: 11.3, caption: ['Pick your machine.', '14 cabinets to collect'], at: { 0.8: wear('hotrod'), 1.5: wear('koi'), 2.2: wear('cosmic'), 2.9: wear('dino'), 3.6: wear('gold') } },
  { ...ending(), seconds: 4.8, at: { 0.9: says('Go on. Press it. You know you want to.') } },
];

const howToPlay = [
  { seconds: 28.4, isNew: true, isManual: true, from: 1.2, at: { 1: tap('Play'), 24: press('left'), 25: press('right'), 26.2: press('left'), 27.1: press('right') } },
  { seconds: 3.7, stage: 'bathtub-2', seed: 4, from: 10.25, caption: ['Hook fast, score big', 'Every ring in a row counts more'] },
  { seconds: 3.4, stage: 'bathtub-2', seed: 5, from: 16.25, caption: ['Green check? Full!', 'One more on top pays a bonus'] },
  { seconds: 3.6, stage: 'arcade-1', seed: 3, from: 4.12, caption: ['The middle button', 'Catch a bubble, press, kaboom!'], at: { 1: power('thunder') } },
  { seconds: 4, stage: 'bathtub-1', seed: 3, from: 19.32, caption: ['Tilt your phone', 'The water moves with you'], tilt: 0.9 },
  ending(),
];

const shape = (stage, toy, seed, from, ...caption) => ({ seconds: 3, stage, toy, seed, from, caption });
const tenShapes = [
  shape('bathtub-1', 'classic', 3, 19.32, 'Rings', 'The good old ones'),
  shape('bathtub-2', 'pool', 5, 16.25, 'Ducklings', 'Heads up, into the bucket'),
  shape('bathtub-3', 'pool', 4, 15.47, 'Lost socks', 'They flutter. Hit the open washer'),
  shape('disco-1', 'cosmic', 5, 11.45, 'Mirror balls', 'Slam dunk!'),
  shape('disco-2', 'candy', 7, 18.25, 'Shooting stars', 'Very, very bouncy'),
  shape('arcade-1', 'neon', 7, 17.93, 'Coins', 'Feed the machine'),
  shape('arcade-2', 'neon', 5, 18.13, 'Bowling balls', 'Heavy! Load the cannon'),
  shape('drain-1', 'jungle', 1, 22.8, 'Frogs', 'They jump whenever they like'),
  shape('drain-2', 'jungle', 1, 35.98, 'Bananas', 'They curve. He is hungry'),
  shape('deep-1', 'dragon', 2, 19.65, 'Pearls', 'Quick, before the clam snaps'),
  { ...shape('drain-3', 'robot', 6, 33.1, 'All at once!', 'Good luck'), seconds: 4 },
  ending('pool'),
];

const trick = (stage, toy, seed, from, id) => ({ seconds: 3, stage, toy, seed, from, ...lid('Six powers'), at: { 0.4: power(id) } });
const surprise = (stage, toy, seed, from, id) => ({ seconds: 2.9, stage, toy, seed, from, ...lid('Nine surprises'), at: { 0.3: challenge(id) } });
const powersAndSurprises = [
  trick('bathtub-1', 'classic', 1, 9, 'magnet'), trick('disco-1', 'cosmic', 6, 13, 'geyser'), trick('drain-2', 'jungle', 4, 17, 'slow'),
  trick('arcade-3', 'neon', 4, 11, 'thunder'), trick('disco-3', 'candy', 4, 9, 'twins'), trick('deep-3', 'dragon', 4, 16, 'rainbow'),
  surprise('bathtub-2', 'pool', 3, 7, 'target'), surprise('arcade-1', 'neon', 6, 8, 'fish'), surprise('disco-2', 'candy', 4, 12, 'golden'),
  surprise('deep-1', 'dragon', 1, 12, 'speed'), surprise('drain-1', 'jungle', 7, 12, 'storm'), surprise('bathtub-3', 'pool', 3, 12, 'hiccup'),
  surprise('disco-1', 'cosmic', 1, 9, 'opposite'), surprise('arcade-2', 'neon', 4, 7, 'parade'), surprise('arcade-3', 'neon', 1, 14, 'boing'),
  { seconds: 4, stage: 'deep-3', toy: 'dragon', seed: 1, from: 10, ...lid('And FEVER'), at: { 0.4: (take) => take.fever() } },
  ending('neon'),
];

const entrance = (stage, toy) => ({ seconds: 3.5, stage, toy, seed: 4, from: 0.7, hasTrailer: true });
const fight = (stage, toy, seed, from) => ({ seconds: 3.6, stage, toy, seed, from });
const bosses = [
  entrance('bathtub-boss', 'classic'), fight('bathtub-boss', 'classic', 3, 28.28),
  entrance('disco-boss', 'cosmic'), fight('disco-boss', 'cosmic', 5, 16.53),
  entrance('arcade-boss', 'pirate'), fight('arcade-boss', 'pirate', 4, 15.07),
  entrance('drain-boss', 'robot'), fight('drain-boss', 'robot', 1, 35.48),
  entrance('deep-boss', 'haunted'), fight('deep-boss', 'haunted', 1, 40.3),
  { seconds: 4.4, stage: 'bathtub-boss', toy: 'gold', seed: 3, from: 42.3, caption: ['Knock them all out!'], place: 'middle' },
  ending('haunted', 'Dare you'),
];

const arrive = (stage, toy) => ({ seconds: 4.4, stage, toy, seed: 3, from: 0.7, hasTrailer: true });
const visit = (stage, toy, seed, from, text) => ({ seconds: 3, stage, toy, seed, from, caption: [text], place: 'low' });
const fiveWorlds = [
  { seconds: 8.6, toy: 'cosmic', save: { results: wonUpTo(4), coins: 210 }, from: 1.2, at: { 0.9: tap('Levels'), 3.3: tap('Slam Dunk Disco') } },
  visit('disco-3', 'cosmic', 1, 28.12, 'Disco with a slap bass'),
  arrive('bathtub-1', 'pool'), visit('bathtub-3', 'pool', 6, 18.37, 'Surf rock in the tub'),
  arrive('arcade-1', 'neon'), visit('arcade-3', 'neon', 4, 16.28, 'Eight bits and a guitar'),
  arrive('drain-1', 'jungle'), visit('drain-3', 'jungle', 6, 33.1, 'A brass band in the pipes'),
  arrive('deep-1', 'dragon'), visit('deep-3', 'dragon', 5, 12.88, 'Heavy metal. Hot metal.'),
  ending('cosmic'),
];

const prizesAndDucks = [
  { seconds: 9.4, stage: 'bathtub-2', toy: 'gold', seed: 6, from: 17, save: PLAYER, at: { '-2.6': win, 3.2: tap('Get prize!'), 4.6: tap('Open it!'), 7.3: tap('Hire') } },
  { seconds: 10.4, toy: 'candy', save: { ...COLLECTOR, ducks: FRIENDS.map(({ id }) => id).filter((id) => id !== 'solid') }, from: 1.2, at: { 0.8: tap('Friends'), 2.4: tap('Unicornelius'), 3.5: tap('The Bath Count'), 4.5: tap('Hire'), 6: tap('Prize: '), 7.3: tap('Open it!') } },
  { seconds: 3.3, stage: 'bathtub-3', toy: 'pirate', seed: 4, from: 15.47, caption: ['Your duck talks.', 'A lot'], at: { 0.5: says('Smooth. Like wet soap.', 'pirate') } },
  { seconds: 3.3, stage: 'arcade-1', toy: 'robot', seed: 4, from: 11.3, at: { 0.5: says('Ooh, the expensive button.', 'robot') } },
  { seconds: 3.3, stage: 'disco-2', toy: 'candy', seed: 7, from: 18.25, at: { 0.5: says('I CAN SEE MUSIC!', 'disco') } },
  ending('gold'),
];

const cabinets = [
  { seconds: 5.2, toy: 'classic', save: COLLECTOR, from: 1.2, at: { 0.8: tap('Cabinets'), 2.1: tap('Next cabinet'), 3.1: tap('Next cabinet'), 4.1: tap('Next cabinet') } },
  { seconds: 10.5, isBare: true, stage: 'arcade-3', toy: TOYS[0].id, seed: 4, from: 8, at: parade(TOYS.slice(0, 7), 1.5) },
  { seconds: 10.5, isBare: true, stage: 'disco-2', toy: TOYS[7].id, seed: 4, from: 10, at: parade(TOYS.slice(7), 1.5) },
  ending('gold'),
];

const joke = (stage, toy, seed, from, text, duck = 'bill', caption = null) => ({ seconds: 3.3, stage, toy, seed, from, caption, at: { 0.6: says(text, duck) } });
const meetBill = [
  joke('bathtub-1', 'classic', 7, 25.05, 'I believe in you. Not with money.', 'bill', ['This is Bill.', 'An unpaid intern']),
  joke('drain-1', 'jungle', 5, 13.43, 'My mother is crying.'),
  joke('arcade-3', 'neon', 3, 13.07, 'Is this legal?'),
  joke('disco-3', 'cosmic', 4, 11.08, 'We will edit that out.'),
  { ...joke('deep-boss', 'haunted', 3, 38.47, 'I have to go. I left the bath on.'), caption: ['Very brave.'], place: 'middle' },
  { seconds: 4.4, stage: 'bathtub-1', toy: 'classic', seed: 1, from: 14, save: PLAYER, ...lid('Honest medals'), at: { '-2.6': win } },
  { seconds: 4.4, stage: 'arcade-2', toy: 'pirate', seed: 2, from: 16, save: COLLECTOR, ...lid('Honest medals'), at: { '-2.6': win } },
  { ...ending('candy', 'Hire a duck'), seconds: 4.4, at: { 0.9: says('Please play. I have bills to pay.') } },
];

/** `rate`: pictures a second. `poster`: the second whose picture stands for the video. */
export const VIDEOS = {
  trailer: { title: 'The trailer', about: 'Everything in one minute', poster: 10.6, rate: 60, scenes: trailer },
  'how-to-play': { title: 'How to play', about: 'Two buttons, one secret power, and a phone you can tilt', poster: 41, rate: 30, scenes: howToPlay },
  'ten-shapes': { title: 'Ten things to toss', about: 'Rings are only the beginning', poster: 25.6, rate: 30, scenes: tenShapes },
  'five-worlds': { title: 'Five worlds, five bands', about: 'Pick a level and dive in', poster: 1.9, rate: 30, scenes: fiveWorlds },
  bosses: { title: 'Five bosses', about: 'Zero manners', poster: 5.3, rate: 30, scenes: bosses },
  'powers-and-surprises': { title: 'Powers and surprises', about: 'Six powers, sudden challenges and fever', poster: 10, rate: 30, scenes: powersAndSurprises },
  'prizes-and-ducks': { title: 'Prizes and ducks', about: 'Every win opens a capsule', poster: 6.6, rate: 30, scenes: prizesAndDucks },
  cabinets: { title: 'Fourteen cabinets', about: 'Choose the machine you play on', poster: 12.6, rate: 30, scenes: cabinets },
  'meet-bill': { title: 'Meet Bill', about: 'He knows nothing. He says it loudly', poster: 1.7, rate: 30, scenes: meetBill },
};
