/** Volcano Trench: metal with a choir. What else? */
export const deep = {
  bpm: 176,
  sections: {
    A: {
      chords: 'Bm Bm G A Bm Bm G F#7', bass: 'drive', bassVoice: 'growl', power: 'gallop', riff: 'evil', hits: 'punch', drums: 'double', perc: 'tribe', voice: 'solo', harmony: 'solo', arp: 'roll',
      lead: `B5/.5 C#6/.5 D6/1 C#6/.5 B5/.5 F#5/1  B5/.5 C#6/.5 D6/1 F#6/1 D6/1  B5/.5 D6/.5 G6/1 F#6/.5 D6/.5 B5/1  E6/1 C#6/1 A5/1 C#6/1
             B5/.5 C#6/.5 D6/1 C#6/.5 B5/.5 F#5/1  D6/.5 E6/.5 F#6/1 B6/1 F#6/1  G6/1.5 F#6/.5 D6/1 B5/1  A#5/.5 C#6/.5 E6/.5 C#6/.5 F#6/1 -/1`,
    },
    B: {
      chords: 'G A D Bm G A F#7 F#7', bass: 'gallop', bassVoice: 'growl', power: 'chug', pad: 'choir', drums: 'dbeat', perc: 'tribe', voice: 'super', second: 'brass', harmony: 'strings', arp: 'siren', arpLayer: 1,
      lead: `D6/2 B5/1 D6/1  E6/2 C#6/1 E6/1  F#6/3 E6/.5 D6/.5  F#6/1 D6/1 B5/2
             G6/2 D6/1 G6/1  A6/2 E6/1 C#6/1  A#5/1 C#6/1 E6/1 F#6/1  F#6/3 -/1`,
    },
    BUILD: { chords: 'G A F#7 F#7', build: true, bass: 'climb', bassVoice: 'growl', power: 'sixteen', pad: 'choir' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'dnb', bass: 'roller' }, { use: 'BUILD' }, { use: 'A', second: 'trumpet' }, { use: 'B', voice: 'solo' }, { use: 'BUILD' }],
};

/** Grandma Lantern would like a word. */
export const lantern = {
  bpm: 176,
  sections: {
    A: {
      chords: 'Em Em C B7 Em G C B7', bass: 'gallop', bassVoice: 'growl', power: 'chug', pad: 'choir', riff: 'evil', hits: 'punch', drums: 'double', perc: 'tribe', voice: 'brass', second: 'strings', harmony: 'trumpet', arp: 'roll',
      lead: `E5/1 G5/.5 B5/.5 E6/1 B5/1  D6/.5 C6/.5 B5/1 G5/1 E5/1  C6/1 G5/.5 E5/.5 C5/1 E5/1  D#5/1 F#5/.5 A5/.5 B5/2
             G5/1 B5/.5 E6/.5 G6/1 E6/1  D6/1 B5/.5 G5/.5 D5/1 G5/1  E6/1 C6/.5 G5/.5 E5/1 G5/1  F#5/.5 A5/.5 B5/.5 D#6/.5 F#6/1 -/1`,
    },
    B: {
      chords: 'Am Em B7 Em C D B7 B7', bass: 'drive', bassVoice: 'growl', power: 'gallop', pad: 'choir', hits: 'answer', drums: 'dbeat', perc: 'tribe', voice: 'solo', second: 'section', harmony: 'solo', arp: 'siren',
      lead: `E6/1.5 C6/.5 A5/1 C6/1  B5/1.5 G5/.5 E5/1 G5/1  F#6/1.5 D#6/.5 B5/1 A5/1  G5/1 B5/1 E6/2
             G6/1.5 E6/.5 C6/1 E6/1  F#6/1.5 D6/.5 A5/1 D6/1  D#6/.5 F#6/.5 A6/.5 F#6/.5 D#6/.5 B5/.5 A5/.5 F#5/.5  B5/3 -/1`,
    },
    BUILD: { chords: 'C D B7 B7', build: true, bass: 'climb', bassVoice: 'growl', power: 'sixteen', pad: 'choir' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'dnb', bass: 'roller' }, { use: 'BUILD' }, { use: 'A', voice: 'super' }, { use: 'B' }, { use: 'BUILD' }],
};
