/** What the short film before a tank says, one card for every new thing in it: [headline, what to do]. */
export const TARGET_CARDS = {
  peg: ['Rings!', 'Drop them over the pegs'],
  bucket: ['Ducklings!', 'Tuck them in the bucket'],
  hoop: ['Mirror balls!', 'Dunk them through the hoop'],
  slot: ['Coins!', 'Feed the hungry machine'],
  pipe: ['Frogs!', 'Send them home, down the funnel'],
  clam: ['Pearls!', 'Wait until the clam opens. Then: in!'],
  washer: ['Lost socks!', 'They flutter. Hit the open washer'],
  cannon: ['Bowling balls!', 'Heavy! Load the cannon'],
  gorilla: ['Bananas!', 'They curve! Feed the gorilla'],
  moon: ['Shooting stars!', 'Very bouncy. Bring them to the moon'],
};
export const DANGER_CARDS = {
  mines: ['Urchins!', 'They pop everything. Keep away'],
  moving: ['They move!', 'Aim where it is going to be'],
  bumpers: ['Bumpers!', 'Boing is good. Boing is points'],
};

/** What you toss into what, for "Hook 8 ducklings". */
export const TOSSED = { ring: 'rings', duckling: 'ducklings', mirrorball: 'mirror balls', coin: 'coins', frog: 'frogs', pearl: 'pearls', sock: 'socks', bowling: 'bowling balls', banana: 'bananas', star: 'stars' };

/** The first lesson. `finger` points at a button; `wait` is an event that ends the scene early. */
export const LESSON = [
  { seconds: 4.2, title: 'Squeak!', line: 'Tap a button and the water jumps', finger: 'both', says: 'Left button, left jet. Even I got that.' },
  { seconds: 5.4, title: 'Splash!', line: 'Rings that fall on a peg are yours', finger: null, says: 'Same colour as the peg? Double points!' },
  { seconds: 5.2, title: 'Kaboom!', line: 'Catch a bubble, then hit the middle button', finger: 'power', says: 'The shiny one. Press it. PRESS IT!', power: 'magnet' },
  { seconds: 4.4, title: 'Your turn!', line: 'Fill every target before the time runs out', finger: null, says: 'Win a tank, win a prize. Usually a duck.' },
];
