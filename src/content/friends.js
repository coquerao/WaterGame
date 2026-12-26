/**
 * The bath gang: everybody who lives in a prize capsule. Whoever you hire sits in the corner, comments on everything and helps a little.
 *   species  see view/species.js; what it helps with is in SPECIES_WORDS and rules/perks.js        color  the plastic
 *   wears    painters in view/wears.js        voice  how high it babbles, 1 = Bill        says  what it may shout when a tank begins
 *   enters   the comedy it plays when it comes out of its capsule, see ui/sketches.js
 * The ids are in saves: do not rename them.
 */
const duck = (id, name, line, says, rarity, color, wears, voice, enters) => ({ id, species: 'duck', name, line, says, rarity, color, wears, voice, enters });
const friend = (species, id, name, line, says, rarity, color, wears, voice, enters) => ({ id, species, name, line, says, rarity, color, wears, voice, enters });

/** Six in every club. A full club pays, once. */
export const CLUBS = [
  { id: 'staff', name: 'The Staff', line: 'Nobody knows who hired them.', members: [
    duck('bill', 'Bill', 'Unpaid intern. Knows nothing. Says it loudly.', 'First day! Again!', 'common', '#ffd21f', [], 1, 'late'),
    duck('chef', 'Soup Chef', 'Tastes the water. Every time.', 'Needs salt. And a ring.', 'common', '#fff1d6', ['chefHat', 'moustache'], 0.75, 'bath'),
    duck('builder', 'Hard-Hat Harriet', 'That peg was not up to code.', 'Safety first! Fun close second!', 'common', '#ffb03a', ['hardHat'], 0.95, 'late'),
    friend('frog', 'plumber', 'Plunger Pete', 'Fixes leaks. Makes leaks.', 'I am 90% sure this is water.', 'common', '#58c83c', ['plunger'], 0.8, 'pants'),
    friend('penguin', 'waiter', 'Sir Slippy', 'Your soup is on the floor, sir.', 'A table for one ring, sir?', 'common', '#27304f', ['bowTie', 'moustache'], 1.15, 'diva'),
    friend('cat', 'manager', 'The Manager', 'Pushed the report off the desk. Twice.', 'This could have been an email.', 'rare', '#ff9d3a', ['necktie', 'glasses'], 0.7, 'glass'),
  ] },
  { id: 'family', name: 'The Family', line: 'They only came for the cake.', members: [
    duck('nana', 'Nana Quack', 'You look thin. Have a cookie.', 'Put on a sweater. A dry one.', 'common', '#d9c4ff', ['bun', 'glasses'], 1.45, 'moonwalk'),
    duck('party', 'Birthday Brenda', 'It is always her birthday. Always.', 'Where is my present?!', 'common', '#ff9ad0', ['partyHat'], 1.35, 'balloon'),
    duck('monday', 'Monday', 'Needs five more minutes.', 'Is it Friday yet?', 'common', '#9fb6d9', ['nightCap', 'sleepy'], 0.55, 'snore'),
    friend('hippo', 'auntie', 'Auntie Splash', 'Cannonball is a way of life.', 'CANNONB... oh, not yet?', 'common', '#a78bd8', ['flowerHat'], 0.62, 'bath'),
    friend('pig', 'baby', 'Baby Bubbles', 'Goo goo. Give me your coins.', 'Goo goo GO!', 'common', '#ffb0c4', ['curl', 'pacifier'], 1.9, 'glass'),
    friend('croc', 'uncle', 'Uncle Snap', 'Do NOT pull his finger.', 'I got your nose! No, really.', 'common', '#6fbf4a', ['bucketHat'], 0.5, 'pants'),
  ] },
  { id: 'band', name: 'The Loud Ones', line: 'The neighbours have moved. Twice.', members: [
    duck('punk', 'Mo Hawk', 'Bath time is a social construct.', 'Water is SO mainstream.', 'common', '#4a4a5e', ['mohawk'], 0.6, 'diva'),
    friend('frog', 'opera', 'Madame Croak', 'High notes. Low pond.', 'LAAAaaa-ribbit!', 'common', '#8fdc5a', ['vikingHelmet', 'pearls'], 1.5, 'balloon'),
    friend('pig', 'drummer', 'Piggy Bang', 'Hits things. Sometimes drums.', 'Ba-dum-SPLASH!', 'common', '#ff9fb2', ['ninjaBand'], 1.1, 'hiccup'),
    friend('axolotl', 'dj', 'DJ Gills', 'Dropped the beat. Cannot find it.', 'Make some BUBBLES!', 'rare', '#ffc2da', ['headphones', 'starShades'], 1.3, 'moonwalk'),
    friend('shark', 'amp', 'Amplifin', 'His guitar goes up to wet.', 'HELLO BATHROOM!', 'rare', '#5b8fd6', ['mohawk'], 0.48, 'diva'),
    duck('disco', 'Saturday Night Feather', 'Has not left the dance floor since 1978.', 'Feel the beat! Feel it!', 'legendary', '#c77bff', ['afro', 'starShades'], 0.9, 'moonwalk'),
  ] },
  { id: 'adventure', name: 'The Explorers', line: 'Lost, but in style.', members: [
    duck('cowboy', 'Dusty Bill', 'This tank ain\'t big enough.', 'Draw! I mean, squirt!', 'common', '#e8a860', ['cowboyHat'], 0.7, 'pants'),
    friend('hippo', 'explorer', 'Doctor Mudstone', 'Lost since 1994. Loves it.', 'I have been here before. Twice.', 'common', '#8fa0b8', ['safariHat', 'moustache'], 0.55, 'late'),
    friend('penguin', 'polar', 'Frosty Fred', 'Brought a fan to the South Pole.', 'Is it hot in here?', 'common', '#2f4a78', ['earmuffs'], 1.25, 'hiccup'),
    duck('pirate', 'Long John Feather', 'Lost an eye. Looking for it.', 'Arrr we there yet?', 'rare', '#ff7a5a', ['pirateHat', 'eyePatch'], 0.62, 'glass'),
    duck('viking', 'Erik the Wet', 'Came for the gold, stayed for the bubbles.', 'TO THE BATHTUB!', 'rare', '#ffb98a', ['vikingHelmet', 'beard'], 0.52, 'bath'),
    friend('cat', 'claws', 'Captain Claws', 'Hates water. Owns a boat.', 'Why. Is it. WET.', 'rare', '#8f96a8', ['pirateHat'], 0.78, 'sneak'),
  ] },
  { id: 'secret', name: 'The Secret Club', line: 'You did not read this.', members: [
    duck('detective', 'Inspector Drip', 'The ring did it. In the bath. With the peg.', 'Nobody leaves this tank.', 'rare', '#c9a27a', ['deerstalker', 'monocle'], 0.78, 'sneak'),
    duck('ninja', 'You Did Not See Him', 'What duck?', '...', 'rare', '#2c3050', ['ninjaBand'], 1.5, 'statue'),
    duck('vampire', 'The Bath Count', 'One ring. Two rings. Ah, ah, atishoo.', 'I vant to hook your rings.', 'rare', '#e7ddf5', ['widowPeak', 'cape', 'fangs'], 0.58, 'magic'),
    friend('pig', 'burglar', 'Oinkognito', 'You saw nothing. He ate the evidence.', 'I was never here. Got snacks?', 'rare', '#f29aae', ['mask', 'cowboyHat'], 0.85, 'sneak'),
    friend('shark', 'dolphin', 'Totally a Dolphin', 'Eek eek. See? Dolphin.', 'Fellow dolphins! Hello!', 'rare', '#7fb2dc', ['sailorHat', 'moustache'], 1.4, 'dolphin'),
    friend('croc', 'handbag', 'Definitely a Handbag', 'Please do not open the handbag.', 'I am a handbag. Carry on.', 'legendary', '#4a9a5c', ['bagHandle'], 0.66, 'statue'),
  ] },
  { id: 'science', name: 'The Science Club', line: 'It was like that when they found it.', members: [
    duck('nerd', 'Professor Beak', 'Actually, it is "rubber waterfowl".', 'Actually, it is H2O.', 'common', '#ffe27a', ['glasses', 'bowTie'], 1.2, 'glass'),
    friend('axolotl', 'doctor', 'Doctor Regrow', 'Lost an arm. Grew two.', 'I have a plan and four arms!', 'common', '#f2a7c8', ['goggles'], 1.05, 'balloon'),
    duck('astro', 'Major Tub', 'One small step. Then he fell in.', 'Houston, we have a puddle.', 'rare', '#f4f8ff', ['spaceHelmet'], 1.05, 'late'),
    friend('frog', 'experiment', 'Experiment 12', 'Do not ask about 1 to 11.', 'I can see your future. Wet.', 'rare', '#7be0c0', ['thirdEye'], 1.6, 'magic'),
    duck('robot', 'Beep Bill 3000', 'LAUGH.EXE has stopped working.', 'BEEP. I mean: hooray.', 'legendary', '#a9bccf', ['antenna', 'visor'], 0.45, 'statue'),
    friend('cat', 'commander', 'Commander Fluff', 'Knocked the moon off the shelf.', 'One small push for a cat.', 'legendary', '#f4e9ff', ['spaceHelmet'], 1.2, 'diva'),
  ] },
  { id: 'sofa', name: 'The Sofa Club', line: 'They will start tomorrow.', members: [
    duck('shower', 'Shower Cap Carl', 'Do not look at him. He is not ready.', 'I SAID do not look!', 'common', '#ffd21f', ['showerCap'], 1.1, 'bath'),
    duck('sick', 'Not Feeling Well', 'Should not have licked the slime.', 'I am fine. Everything is green.', 'common', '#a8d86a', ['icePack', 'sleepy'], 0.8, 'balloon'),
    duck('sailor', 'Captain Puddle', 'Seasick since Tuesday.', 'Please stop moving the water.', 'common', '#bfe8ff', ['sailorHat'], 0.85, 'snore'),
    friend('shark', 'tooth', 'Toothy Ruthie', '300 teeth. All of them hurt.', 'Ow. Ow. Ow. Go!', 'common', '#8cc4d8', ['bandage'], 1.3, 'pants'),
    friend('hippo', 'hiccup', 'Hiccup Hank', 'Hic. Sorry. Hic.', 'Ready, st-HIC, go!', 'common', '#c09ac8', ['showerCap'], 0.68, 'hiccup'),
    friend('axolotl', 'raisin', 'Raisin Ray', 'In the bath since Easter.', 'My toes are raisins now.', 'common', '#e8b8e8', ['towel', 'sleepy'], 0.9, 'snore'),
  ] },
  { id: 'royal', name: 'The Very Important', line: 'They have people for that.', members: [
    duck('wizard', 'Abraca Dabbler', 'Turned himself into a duck. By accident.', 'Abraca... splash!', 'rare', '#a78bff', ['wizardHat', 'beard'], 0.7, 'magic'),
    duck('king', 'His Moistness', 'Rules the bath. Fears the plug.', 'Bring me my royal sponge!', 'rare', '#ffd21f', ['crown', 'moustache'], 0.66, 'pants'),
    duck('unicorn', 'Unicornelius', 'Half unicorn. Half duck. All drama.', 'My HAIR is wet! My HAIR!', 'legendary', '#ffe6fb', ['horn', 'mane'], 1.6, 'diva'),
    duck('solid', 'Bill, but Gold', 'Still an intern. Now insufferable.', 'Look at me. No, look at me.', 'legendary', '#ffb400', ['crown', 'starShades', 'shine'], 1, 'statue'),
    friend('croc', 'queen', 'Queen Chompatra', 'All hail. Mind the teeth.', 'Bow! Lower! Mind the water!', 'legendary', '#3fb8a0', ['crown', 'pearls'], 0.95, 'bath'),
    friend('penguin', 'emperor', 'Emperor Waddle', 'Came already dressed.', 'We are amused. And damp.', 'legendary', '#3a2450', ['cape', 'crown'], 0.72, 'late'),
  ] },
];

export const FRIENDS = CLUBS.flatMap(({ members }) => members);
export const friendOf = (id) => FRIENDS.find((one) => one.id === id) ?? FRIENDS[0];
export const clubOf = (id) => CLUBS.find(({ members }) => members.some((one) => one.id === id));

/** How much of a zoo you own: [found, title]. */
export const RANKS = [[1, 'Person with a duck'], [4, 'Bath host'], [8, 'Part-time zookeeper'], [14, 'Animal magnet'], [21, 'Director of wet things'], [30, 'Noah\'s backup'], [40, 'Legend of the tub'], [48, 'The Whole Bath Gang']];

/** {fluff} and {nose} in the jokes; `help` says what it does for you ({n} grows with its hearts), `brings` is how it says so itself. */
export const SPECIES_WORDS = {
  duck: { fluff: 'feathers', nose: 'beak', help: '+{n}% coins', brings: 'I look for coins. Behind sofas.' },
  frog: { fluff: 'slime', nose: 'tongue', help: 'Combos last {n} s longer', brings: 'I keep your combo warm.' },
  penguin: { fluff: 'tuxedo', nose: 'beak', help: '+{n} seconds', brings: 'I froze the clock a little.' },
  cat: { fluff: 'fur', nose: 'whiskers', help: 'Golden rings at the start: {n}', brings: 'I stole you something shiny.' },
  pig: { fluff: 'curls', nose: 'snout', help: 'Fever fills {n}% faster', brings: 'I smell a party!' },
  croc: { fluff: 'scales', nose: 'snout', help: 'Bosses hurt {n}% more', brings: 'I bite bosses. For free.' },
  axolotl: { fluff: 'gills', nose: 'gills', help: 'Urchins steal {n} s less', brings: 'Ouch grows back. Trust me.' },
  hippo: { fluff: 'belly', nose: 'nostrils', help: 'Challenges last {n} s longer', brings: 'I sit on the challenge clock.' },
  shark: { fluff: 'fins', nose: 'teeth', help: 'Pinball pays {n}% more', brings: 'The bumpers are scared of me.' },
};
