/**
 * Patterns for the band. One character is a sixteenth note; 16 fill a bar, 32 fill two.
 * Drums:  x loud, o normal, . nothing        Chords:  x plays, - holds it, . rest
 * Bass:   r root, R root an octave up, 5 fifth, 3 third, 7 the note below the root, - holds, . rest
 * Arps:   0-9 = that note of the chord, counted from low to high
 */
export const DRUM_GROOVES = {
  splash: { kick: 'x...o.x...x.o...', snare: '....x.......x..o', hat: 'o.x.o.x.o.x.o.x.', shaker: '..o...o...o...o.', cowbell: '..............o.' },
  march: { kick: 'x...x...x...x...', snare: 'x.oox.x.x.oox.xx', hat: '..x...x...x...x.', tom: '............o.o.' },
  disco: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..x...x...x...x.', hat: 'oo.ooo.ooo.ooo.o', shaker: 'o.oo..oo..oo..oo' },
  funk: { kick: 'x..x..x...x..x..', snare: '....x..o.o..x...', hat: 'xoxoxoxoxoxoxoxo', cowbell: '..o...o..o...o..' },
  wave: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..o...o...o...o.', tom: '.............ooo' },
  jig: { kick: 'x.....x.x.....x.', snare: '....x..o....x.oo', hat: 'x.oox.oox.oox.oo', rim: '..o...o...o...o.' },
  swamp: { kick: '......x.......x.', rim: '....x.......x...', shaker: 'o.o.o.o.o.o.o.o.', drop: '..........o.....', hat: '..x...x...x...x.' },
  stomp: { kick: 'x.x...x.x.x...x.', snare: '....x.......x...', tom: '..........o.o.oo', hat: 'x.x.x.x.x.x.x.x.' },
  liquid: { kick: 'x.........x.....', snare: '....x.......x...', hat: 'o.o.o.oxo.o.o.ox', shaker: 'o.oo.oo.o.oo.oo.', rim: '.......o.o......' },
  chase: { kick: 'x..x..x.x..x..x.', snare: '....x.......x..o', hat: 'x.x.x.x.x.x.x.x.', tom: '..............oo' },
  punk: { kick: 'x.x...x.x.x..ox.', snare: '....x.......x..x', open: 'x...x...x...x...', hat: '..x...x...x...x.', cowbell: '..o...o...o...o.' },
  rave: { kick: 'x...x...x...x...', clap: '....x.......x..o', open: '..x...x...x...x.', hat: 'xoxoxoxoxoxoxoxo', shaker: 'oxoxoxoxoxoxoxox', tom: '..............oo' },
  breaks: { kick: 'x..x......x.x...', snare: '....x..o.o..x..x', hat: 'x.xox.xox.xox.xo', open: '......x.......x.', rim: '..o......o......' },
  bang: { kick: 'x...x...x...x.x.', snare: '....x..o....x.oo', clap: '....x.......x...', hat: 'xxoxxxoxxxoxxxox', cowbell: '..x..x....x..x..' },
  none: {},
};

/** More hands: played on top of the drums by whoever is free. */
export const PERCUSSION = {
  beach: { bongo: 'o.xo.o.xo.xo.oox', tamb: '..x...x...x...x.' },
  soul: { conga: 'o..ox..oo..ox.xo', tamb: '....x.......x...', timbale: '..............xx' },
  circus: { tamb: '..x.x.x...x.x.x.', timbale: 'x..x..x.........', cowbell: '....x..x....x..x' },
  tribe: { tom: 'x.oxo.x.x.oxo.xx', bongo: '..o...oo..o...oo' },
};

/** Lines for guitars and horns between the melody. Same letters as the bass, two octaves higher. */
export const RIFFS = {
  surf: 'r.r.5.R.5.r.5.7.',
  picking: 'rR5RrR5RrR3RrR5R',
  funk: 'r.Rr..5R..r5.R3.',
  engine: 'rrr5rrrRrrr5rr73',
  polka: '..R...5...R.5.3.',
  metal: 'r.rr7.rrr.rrR.5.',
};

export const BASS_LINES = {
  bounce: 'r-..R...5-..R.r.',
  march: 'r-..5-..r-..5-..',
  octaves: 'r.R.r.R.r.R.r.R.',
  funky: 'r-.r..R.7.r-..5.',
  eights: 'r-r-r-r-r-r-r-R-',
  jig: 'r-..R.r-..5-R...',
  skank: 'r---..r.5---....',
  heavy: 'r-r...r-r-R...7-',
  float: 'r-------..5-r---',
  gallop: 'r.rrr.rrr.rrR.rr',
  punk: 'rrrrrrrrrrrrRRRR',
  rave: '..rr..rr..rr..rR',
  bounceback: 'r.RrR.r.r.RrR.5.',
  slow: 'r---------------',
};

export const CHORD_RHYTHMS = {
  offbeat: '..x...x...x...x.',
  stabs: '...x..x....x..x.',
  hold: 'x---------------',
  push: 'x--x--x---x-x---',
  skank: '....x.x.....x.x.',
  chop: '..xx..xx..xx..xx',
  hype: 'x..x..x...x.x...',
  chug: 'x-xxx-xxx-xxx-x-',
  gallop: 'x-xxx-xxx-xxx-xx',
  ring: 'x-------x---x---',
  brass: '......x..x......',
  shout: 'x..x............',
  oompah: '..x...x...x...x.',
};

export const ARPS = {
  up: '0.1.2.3.4.3.2.1.',
  roll: '0123432101234321',
  sparkle: '4..3..5..4..2..3',
  pulse: '0.0.2.0.3.0.2.0.',
  bubbles: '0..2.4..3..1.5..',
  box: '0...2...4...2...',
  siren: '0202020213131313',
  jump: '0.3.1.4.2.5.3.4.',
};

export const barsOf = (pattern) => pattern.length / 16;
