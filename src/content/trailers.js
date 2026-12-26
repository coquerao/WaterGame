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

/** The first lesson: a few seconds, because the best teacher is the button. `finger` points at a button; `hold` shows a blast; `power` lies ready. */
export const LESSON = [
  { seconds: 2.6, title: 'TAP!', line: 'Fire! Fast taps, fast fire', finger: 'both', says: 'Left button, left cannon. Even I got that.' },
  { seconds: 3, title: 'HOLD...', line: '...and let go for a MEGA BLAST', finger: 'both', hold: true, says: 'Wait for it... wait for it...' },
  { seconds: 2.8, title: 'GO!', line: 'Shoot everything. Fill every target', finger: 'power', says: 'Middle button: magic. Press it!', power: 'thunder' },
];
