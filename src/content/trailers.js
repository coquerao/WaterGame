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
  table: ['Pinball!', 'Light the letters, hit the flashing target'],
  bumpers: ['Bumpers!', 'Boing is good. Boing is points'],
};

/** What you toss into what, for "Hook 8 ducklings". */
export const TOSSED = { ring: 'rings', duckling: 'ducklings', mirrorball: 'mirror balls', coin: 'coins', frog: 'frogs', pearl: 'pearls', sock: 'socks', bowling: 'bowling balls', banana: 'bananas', star: 'stars' };

/** The first lesson: a few seconds, because the best teacher is the button. `finger` points at a button; `power` lies ready. */
export const LESSON = [
  { seconds: 3, title: 'TAP!', line: 'A button squirts. The water does the rest', finger: 'both', says: 'Left button, left jet. Even I got that.' },
  { seconds: 3.4, title: 'DROP!', line: 'Let rings fall onto the pegs', finger: null, says: 'Same colour as the peg? Double points!' },
  { seconds: 3, title: 'GO!', line: 'Middle button: magic', finger: 'power', says: 'The shiny one. Press it. PRESS IT!', power: 'magnet' },
];
