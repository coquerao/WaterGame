/** Sunken Arcade: chip music with a real guitar in it. */
export const arcade = {
  bpm: 150,
  sections: {
    A: {
      chords: 'Am F C G Am F G G', bass: 'rave', bassVoice: 'acid', riff: 'engine', riffVoice: 'chip', pad: 'pad', arp: 'roll', arpVoice: 'pluck', arpLayer: 1, drums: 'rave', voice: 'chip', second: 'super',
      lead: `A4/.5 C5/.5 E5/.5 A5/.5 C6/1 B5/.5 A5/.5  A5/1 F5/.5 C5/.5 F5/1 A5/1  G5/.5 E5/.5 C5/.5 E5/.5 G5/1 C6/1  B5/1 G5/.5 D5/.5 G5/1 -/1
             A5/.5 C6/.5 E6/.5 C6/.5 A5/1 E5/1  F5/.5 A5/.5 C6/.5 A5/.5 F6/1 E6/.5 C6/.5  D6/1 B5/.5 G5/.5 D5/1 G5/1  B5/.5 C6/.5 D6/1 -/2`,
    },
    B: {
      chords: 'F G Am C F G E7 E7', bass: 'octaves', bassVoice: 'acid', power: 'ring', pad: 'strings', arp: 'siren', arpVoice: 'chip', arpLayer: 1, drums: 'bang', voice: 'super', second: 'chip',
      lead: `C6/1 A5/.5 C6/.5 F6/1 C6/1  D6/1 B5/.5 D6/.5 G6/1 D6/1  E6/1 C6/.5 E6/.5 A6/1 E6/1  G6/1 E6/1 C6/1 -/1
             A5/.5 C6/.5 F6/.5 C6/.5 A5/.5 C6/.5 F5/1  B5/.5 D6/.5 G6/.5 D6/.5 B5/.5 D6/.5 G5/1  G#5/.5 B5/.5 D6/.5 E6/.5 G#6/1 E6/1  B5/1 G#5/1 E5/1 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'breaks' }, { use: 'A', voice: 'solo', power: 'chug' }, { use: 'B', voice: 'solo' }],
};

/** Captain Pinch, terror of the coin slot. */
export const crab = {
  bpm: 160,
  sections: {
    A: {
      chords: 'Dm Dm C Dm Bb F Gm A7', bass: 'jig', bassVoice: 'tuba', power: 'chug', riff: 'polka', riffVoice: 'accordion', drums: 'punk', perc: 'circus', voice: 'chip', second: 'accordion',
      lead: `A5/.5 F5/.5 D5/.5 F5/.5 A5/.5 D6/.5 A5/1  F5/.5 A5/.5 G5/.5 F5/.5 E5/.5 F5/.5 D5/1  G5/.5 E5/.5 C5/.5 E5/.5 G5/.5 C6/.5 G5/1  A5/.5 G5/.5 F5/.5 E5/.5 D5/1 -/1
             D6/.5 Bb5/.5 F5/.5 Bb5/.5 D6/.5 F6/.5 D6/1  C6/.5 A5/.5 F5/.5 A5/.5 C6/.5 F6/.5 C6/1  Bb5/.5 G5/.5 D5/.5 G5/.5 Bb5/.5 D6/.5 G5/1  A5/.5 C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/1`,
    },
    B: {
      chords: 'F C Dm A7 Bb Gm A7 A7', bass: 'gallop', bassVoice: 'acid', power: 'gallop', pad: 'choir', arp: 'roll', arpVoice: 'chip', arpLayer: 1, drums: 'bang', voice: 'solo', second: 'trumpet',
      lead: `F6/1 C6/.5 A5/.5 F5/1 A5/1  E6/1 C6/.5 G5/.5 E5/1 G5/1  F6/1 D6/.5 A5/.5 F5/1 A5/1  E6/1 C#6/.5 A5/.5 E5/1 -/1
             D6/.5 D6/.5 F6/.5 D6/.5 Bb5/1 D6/1  Bb5/.5 Bb5/.5 D6/.5 Bb5/.5 G5/1 Bb5/1  C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/.5 G5/.5 E5/.5  A5/2 -/2`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', voice: 'scream' }, { use: 'B' }],
};
