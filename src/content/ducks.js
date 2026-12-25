/**
 * The ducks that come out of the prize capsules. Whoever you hire sits in the corner and comments on everything you do.
 *   color    the plastic            wears    painters in view/ducks.js
 *   voice    how high it babbles, 1 = Bill
 */
export const DUCKS = [
  { id: 'bill', name: 'Bill', line: 'Unpaid intern. Knows nothing. Says it loudly.', rarity: 'common', color: '#ffd21f', wears: [], voice: 1 },
  { id: 'chef', name: 'Soup Chef', line: 'Tastes the water. Every time.', rarity: 'common', color: '#fff1d6', wears: ['chefHat', 'moustache'], voice: 0.75 },
  { id: 'cowboy', name: 'Dusty Bill', line: 'This tank ain\'t big enough.', rarity: 'common', color: '#e8a860', wears: ['cowboyHat'], voice: 0.7 },
  { id: 'sailor', name: 'Captain Puddle', line: 'Seasick since Tuesday.', rarity: 'common', color: '#bfe8ff', wears: ['sailorHat'], voice: 0.85 },
  { id: 'party', name: 'Birthday Brenda', line: 'It is always her birthday. Always.', rarity: 'common', color: '#ff9ad0', wears: ['partyHat'], voice: 1.35 },
  { id: 'nerd', name: 'Professor Beak', line: 'Actually, it is "rubber waterfowl".', rarity: 'common', color: '#ffe27a', wears: ['glasses', 'bowTie'], voice: 1.2 },
  { id: 'nana', name: 'Nana Quack', line: 'You look thin. Have a cookie.', rarity: 'common', color: '#d9c4ff', wears: ['bun', 'glasses'], voice: 1.45 },
  { id: 'punk', name: 'Mo Hawk', line: 'Bath time is a social construct.', rarity: 'common', color: '#4a4a5e', wears: ['mohawk'], voice: 0.6 },
  { id: 'builder', name: 'Hard-Hat Harriet', line: 'That peg was not up to code.', rarity: 'common', color: '#ffb03a', wears: ['hardHat'], voice: 0.95 },
  { id: 'shower', name: 'Shower Cap Carl', line: 'Do not look at him. He is not ready.', rarity: 'common', color: '#ffd21f', wears: ['showerCap'], voice: 1.1 },
  { id: 'monday', name: 'Monday', line: 'Needs five more minutes.', rarity: 'common', color: '#9fb6d9', wears: ['nightCap', 'sleepy'], voice: 0.55 },
  { id: 'sick', name: 'Not Feeling Well', line: 'Should not have licked the slime.', rarity: 'common', color: '#a8d86a', wears: ['icePack', 'sleepy'], voice: 0.8 },

  { id: 'pirate', name: 'Long John Feather', line: 'Lost an eye. Looking for it.', rarity: 'rare', color: '#ff7a5a', wears: ['pirateHat', 'eyePatch'], voice: 0.62 },
  { id: 'wizard', name: 'Abraca Dabbler', line: 'Turned himself into a duck. By accident.', rarity: 'rare', color: '#a78bff', wears: ['wizardHat', 'beard'], voice: 0.7 },
  { id: 'astro', name: 'Major Tub', line: 'One small step. Then he fell in.', rarity: 'rare', color: '#f4f8ff', wears: ['spaceHelmet'], voice: 1.05 },
  { id: 'detective', name: 'Inspector Drip', line: 'The ring did it. In the bath. With the peg.', rarity: 'rare', color: '#c9a27a', wears: ['deerstalker', 'monocle'], voice: 0.78 },
  { id: 'vampire', name: 'The Bath Count', line: 'One ring. Two rings. Ah, ah, atishoo.', rarity: 'rare', color: '#e7ddf5', wears: ['widowPeak', 'cape', 'fangs'], voice: 0.58 },
  { id: 'ninja', name: 'You Did Not See Him', line: 'What duck?', rarity: 'rare', color: '#2c3050', wears: ['ninjaBand'], voice: 1.5 },
  { id: 'viking', name: 'Erik the Wet', line: 'Came for the gold, stayed for the bubbles.', rarity: 'rare', color: '#ffb98a', wears: ['vikingHelmet', 'beard'], voice: 0.52 },
  { id: 'king', name: 'His Moistness', line: 'Rules the bath. Fears the plug.', rarity: 'rare', color: '#ffd21f', wears: ['crown', 'moustache'], voice: 0.66 },

  { id: 'unicorn', name: 'Unicornelius', line: 'Half unicorn. Half duck. All drama.', rarity: 'legendary', color: '#ffe6fb', wears: ['horn', 'mane'], voice: 1.6 },
  { id: 'robot', name: 'Beep Bill 3000', line: 'LAUGH.EXE has stopped working.', rarity: 'legendary', color: '#a9bccf', wears: ['antenna', 'visor'], voice: 0.45 },
  { id: 'disco', name: 'Saturday Night Feather', line: 'Has not left the dance floor since 1978.', rarity: 'legendary', color: '#c77bff', wears: ['afro', 'starShades'], voice: 0.9 },
  { id: 'solid', name: 'Bill, but Gold', line: 'Still an intern. Now insufferable.', rarity: 'legendary', color: '#ffb400', wears: ['crown', 'starShades', 'shine'], voice: 1 },
];

export const duckOf = (id) => DUCKS.find((duck) => duck.id === id) ?? DUCKS[0];
