/** Volcano Trench: metal. What else? */
export const deep = {
  bpm: 174,
  sections: {
    A: {
      chords: 'Bm G D A Bm G Em F#7', bass: 'heavy', bassVoice: 'growl', power: 'gallop', pad: 'choir', hits: 'shout', drums: 'stomp', perc: 'tribe', voice: 'solo',
      lead: `F#5/2 B5/2  D6/2 B5/1 G5/1  A5/2 F#5/1 D5/1  E5/3 C#5/1
             D5/1 F#5/1 B5/2  B5/1 D6/1 G6/2  E6/2 B5/1 G5/1  F#5/1 A#5/1 C#6/2`,
    },
    B: {
      chords: 'G A Bm Bm Em G F#7 F#7', bass: 'gallop', bassVoice: 'growl', power: 'ring', pad: 'choir', arp: 'roll', arpVoice: 'pluck', arpLayer: 1, drums: 'chase', perc: 'tribe', voice: 'super', second: 'strings',
      lead: `B5/1 G5/1 D6/2  C#6/1 A5/1 E6/2  D6/1 B5/1 F#6/2  D6/2 B5/2
             G5/1 B5/1 E6/2  D6/1 B5/1 G5/2  C#6/1 A#5/1 F#5/1 E5/1  F#5/3 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', second: 'trumpet' }, { use: 'B' }, { use: 'A', lead: null, drums: 'breaks', riff: 'metal' }, { use: 'B', voice: 'solo' }],
};

/** Grandma Lantern would like a word. */
export const lantern = {
  bpm: 168,
  sections: {
    A: {
      chords: 'Em Em C B7 Em G C B7', bass: 'gallop', bassVoice: 'growl', power: 'chug', pad: 'choir', hits: 'shout', drums: 'chase', perc: 'tribe', voice: 'brass', second: 'strings',
      lead: `E5/1 G5/.5 B5/.5 E6/1 B5/1  D6/.5 C6/.5 B5/1 G5/1 E5/1  C6/1 G5/.5 E5/.5 C5/1 E5/1  D#5/1 F#5/.5 A5/.5 B5/2
             G5/1 B5/.5 E6/.5 G6/1 E6/1  D6/1 B5/.5 G5/.5 D5/1 G5/1  E6/1 C6/.5 G5/.5 E5/1 G5/1  F#5/.5 A5/.5 B5/.5 D#6/.5 F#6/1 -/1`,
    },
    B: {
      chords: 'Am Em B7 Em C D B7 B7', bass: 'heavy', bassVoice: 'growl', power: 'gallop', pad: 'choir', hits: 'brass', drums: 'bang', perc: 'tribe', voice: 'solo', second: 'section',
      lead: `E6/1.5 C6/.5 A5/1 C6/1  B5/1.5 G5/.5 E5/1 G5/1  F#6/1.5 D#6/.5 B5/1 A5/1  G5/1 B5/1 E6/2
             G6/1.5 E6/.5 C6/1 E6/1  F#6/1.5 D6/.5 A5/1 D6/1  D#6/.5 F#6/.5 A6/.5 F#6/.5 D#6/.5 B5/.5 A5/.5 F#5/.5  B5/3 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', voice: 'super' }, { use: 'B' }],
};
