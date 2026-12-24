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
  none: {},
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
  slow: 'r---------------',
};

export const CHORD_RHYTHMS = {
  offbeat: '..x...x...x...x.',
  stabs: '...x..x....x..x.',
  hold: 'x---------------',
  push: 'x--x--x---x-x---',
  skank: '....x.x.....x.x.',
  chop: '..xx..xx..xx..xx',
};

export const ARPS = {
  up: '0.1.2.3.4.3.2.1.',
  roll: '0123432101234321',
  sparkle: '4..3..5..4..2..3',
  pulse: '0.0.2.0.3.0.2.0.',
  bubbles: '0..2.4..3..1.5..',
  box: '0...2...4...2...',
};

export const barsOf = (pattern) => pattern.length / 16;
