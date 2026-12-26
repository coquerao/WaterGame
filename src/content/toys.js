/**
 * The cabinets. The first six are yours from the start; the others open with stars, or right away for coins.
 *   case, dark   the plastic behind the art, above and below      trim      the rail around the glass; chrome = it shines like metal
 *   buttons      [left, right]: loud ones, and never the same twice
 *   corners      [glass part, button part]: how round it is       lamps     colours of the light bulbs
 * The art itself is painted in view/cases/, under the same id.
 */
export const TOYS = [
  { id: 'classic', name: 'Cherry Classic', line: 'The one from the shop window.', stars: 0, case: '#f0364f', dark: '#9e1230', trim: '#ffd9a0', buttons: ['#ffcf1a', '#1fb8ff'], letters: '#ffd21f', corners: [1.15, 1.6], lamps: ['#ffe2a0'] },
  { id: 'dragon', name: 'Dragon Fury', line: 'Warm water? HOT water.', stars: 0, case: '#c8231a', dark: '#3a0510', trim: '#ffcf5a', chrome: true, buttons: ['#ffb01f', '#ff5a1f'], letters: '#fff2a0', corners: [0.5, 0.75], lamps: ['#ffb52b', '#ff3b2b'] },
  { id: 'cosmic', name: 'Cosmic Cruiser', line: 'In space, everybody hears you squeak.', stars: 0, case: '#4a1fa0', dark: '#120a45', trim: '#c9d6ff', chrome: true, buttons: ['#ff4fd8', '#2fe0ff'], letters: '#ffe9a8', corners: [1.5, 2.1], lamps: ['#38d6ff', '#ff4fd8', '#ffe14d'] },
  { id: 'pool', name: 'Pool Party', line: 'No running. No diving. No mercy.', stars: 0, case: '#25a9e8', dark: '#0f5fa6', trim: '#ffffff', buttons: ['#ff5fa8', '#ffd21f'], letters: '#ffffff', corners: [1.6, 2.2], lamps: ['#ffe14d', '#ffffff'] },
  { id: 'neon', name: 'Neon Nights', line: 'It is always midnight in here.', stars: 0, case: '#3a127a', dark: '#0a0420', trim: '#ff3ddb', chrome: true, buttons: ['#ff2fc4', '#22e6ff'], letters: '#ff7bea', corners: [0.35, 0.45], lamps: ['#ff3ddb', '#22e6ff'] },
  { id: 'hotrod', name: 'Hot Rod', line: 'Zero to splash in one second.', stars: 0, case: '#26262f', dark: '#0b0b12', trim: '#e6ecf5', chrome: true, buttons: ['#ff2b22', '#ffc21f'], letters: '#ffc52e', corners: [0.8, 1.2], lamps: ['#ffffff', '#ff3b2b'] },
  { id: 'candy', name: 'Candy Fair', line: 'Brush your teeth after playing.', stars: 5, case: '#ff8cc6', dark: '#d94a94', trim: '#ffffff', buttons: ['#3fd8ff', '#ffe83d'], letters: '#e0247a', corners: [1.8, 2.3], lamps: ['#ff5fa2', '#7ae7ff', '#fff36b'] },
  { id: 'haunted', name: 'Haunted Tank', line: 'The ghosts are only here for the rings.', stars: 10, case: '#4a2390', dark: '#170b3a', trim: '#b98cff', buttons: ['#6bff57', '#b06bff'], letters: '#b6ff8a', corners: [0.9, 0.9], lamps: ['#7dff6b', '#b98cff'] },
  { id: 'jungle', name: 'Jungle Fever', line: 'Something is watching your thumbs.', stars: 15, case: '#128a4c', dark: '#04251f', trim: '#ffcc1f', buttons: ['#ff8b1f', '#ffe11f'], letters: '#ffe14d', corners: [1.3, 1.9], lamps: ['#ffcc1f', '#7dff6b'] },
  { id: 'pirate', name: 'Kraken Gold', line: 'X marks the peg.', stars: 21, case: '#7a4826', dark: '#3a1f10', trim: '#ffcf4a', chrome: true, buttons: ['#ff4b3a', '#2fe0b8'], letters: '#ffcf4a', corners: [0.6, 0.6], lamps: ['#ffcf4a', '#38e0c0'] },
  { id: 'robot', name: 'Robo Rumble', line: 'Beep. Squeak. Beep.', stars: 28, case: '#8fa2b8', dark: '#34435a', trim: '#eef4ff', chrome: true, buttons: ['#ff8b1f', '#2fe6ff'], letters: '#ffd21f', corners: [0.3, 0.3], lamps: ['#38f0ff', '#ff8b2b'] },
  { id: 'koi', name: 'Koi Thunder', line: 'Calm fish. Angry sky.', stars: 36, case: '#3aa0c9', dark: '#0c3f73', trim: '#e23030', buttons: ['#ff3b30', '#ffd21f'], letters: '#ffffff', corners: [1.2, 2], lamps: ['#ff5a2b', '#ffffff'] },
  { id: 'dino', name: 'Dino Rampage', line: 'Loud, hungry and 66 million years late.', stars: 45, case: '#d9552f', dark: '#33120f', trim: '#ffe9c4', buttons: ['#7be03a', '#ffb81f'], letters: '#ffe14d', corners: [1, 1.4], lamps: ['#ffcf3a', '#7bd13f'] },
  { id: 'gold', name: 'Solid Gold', line: 'For the ringmaster. That is you.', stars: 55, case: '#ffbe2e', dark: '#a9660a', trim: '#fff6cf', chrome: true, buttons: ['#ff2b48', '#3a7bff'], letters: '#ffffff', corners: [1.4, 1.8], lamps: ['#ffffff', '#ffd23a'] },
];

for (const toy of TOYS) toy.coins = toy.stars * 25;

export const toyOf = (id) => TOYS.find((toy) => toy.id === id) ?? TOYS[0];
