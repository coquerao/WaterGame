/** Sunken Arcade: the machines still hum, all in the same key. */
export const arcade = {
  bpm: 132,
  sections: {
    A: {
      chords: 'Am F C G Am F G G', bass: 'eights', bassVoice: 'acid', pad: 'pad', arp: 'roll', arpVoice: 'pluck', drums: 'wave', voice: 'chip',
      lead: `A4/.5 C5/.5 E5/.5 A5/.5 C6/1 B5/.5 A5/.5  A5/1 F5/.5 C5/.5 F5/1 A5/1  G5/.5 E5/.5 C5/.5 E5/.5 G5/1 C6/1  B5/1 G5/.5 D5/.5 G5/1 -/1
             A5/.5 C6/.5 E6/.5 C6/.5 A5/1 E5/1  F5/.5 A5/.5 C6/.5 A5/.5 F6/1 E6/.5 C6/.5  D6/1 B5/.5 G5/.5 D5/1 G5/1  B5/.5 C6/.5 D6/1 -/2`,
    },
    B: {
      chords: 'F G Am C F G E7 E7', bass: 'octaves', bassVoice: 'acid', pad: 'pad', arp: 'up', arpVoice: 'chip', drums: 'wave', voice: 'super', second: 'chip',
      lead: `C6/1 A5/.5 C6/.5 F6/1 C6/1  D6/1 B5/.5 D6/.5 G6/1 D6/1  E6/1 C6/.5 E6/.5 A6/1 E6/1  G6/1 E6/1 C6/1 -/1
             A5/.5 C6/.5 F6/.5 C6/.5 A5/.5 C6/.5 F5/1  B5/.5 D6/.5 G6/.5 D6/.5 B5/.5 D6/.5 G5/1  G#5/.5 B5/.5 D6/.5 E6/.5 G#6/1 E6/1  B5/1 G#5/1 E5/1 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', second: 'super' }, { use: 'B' }, { use: 'B', voice: 'scream' }],
};

/** Captain Pinch, terror of the coin slot. */
export const crab = {
  bpm: 146,
  sections: {
    A: {
      chords: 'Dm Dm C Dm Bb F Gm A7', bass: 'jig', comp: 'offbeat', compVoice: 'organ', arp: 'roll', arpVoice: 'chip', drums: 'jig', voice: 'chip', second: 'accordion',
      lead: `A5/.5 F5/.5 D5/.5 F5/.5 A5/.5 D6/.5 A5/1  F5/.5 A5/.5 G5/.5 F5/.5 E5/.5 F5/.5 D5/1  G5/.5 E5/.5 C5/.5 E5/.5 G5/.5 C6/.5 G5/1  A5/.5 G5/.5 F5/.5 E5/.5 D5/1 -/1
             D6/.5 Bb5/.5 F5/.5 Bb5/.5 D6/.5 F6/.5 D6/1  C6/.5 A5/.5 F5/.5 A5/.5 C6/.5 F6/.5 C6/1  Bb5/.5 G5/.5 D5/.5 G5/.5 Bb5/.5 D6/.5 G5/1  A5/.5 C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/1`,
    },
    B: {
      chords: 'F C Dm A7 Bb Gm A7 A7', bass: 'gallop', bassVoice: 'acid', pad: 'choir', arp: 'roll', arpVoice: 'chip', drums: 'chase', voice: 'super', second: 'brass',
      lead: `F6/1 C6/.5 A5/.5 F5/1 A5/1  E6/1 C6/.5 G5/.5 E5/1 G5/1  F6/1 D6/.5 A5/.5 F5/1 A5/1  E6/1 C#6/.5 A5/.5 E5/1 -/1
             D6/.5 D6/.5 F6/.5 D6/.5 Bb5/1 D6/1  Bb5/.5 Bb5/.5 D6/.5 Bb5/.5 G5/1 Bb5/1  C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/.5 G5/.5 E5/.5  A5/2 -/2`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', voice: 'scream' }, { use: 'B' }],
};
