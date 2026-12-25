/** The theme: pinball rock with horns. */
export const title = {
  bpm: 136,
  sections: {
    A: {
      chords: 'D A Bm G D A G A', bass: 'rave', bassVoice: 'bass', power: 'chug', hits: 'brass', arp: 'up', arpLayer: 1, drums: 'bang', perc: 'soul', voice: 'super',
      lead: `F#5/1 A5/1 D6/1.5 C#6/.5  A5/2 E5/1 F#5/.5 G5/.5  F#5/1 D5/1 B4/1 D5/1  B4/3 -/1
             F#5/1 A5/1 D6/1.5 E6/.5  C#6/2 A5/1 B5/.5 C#6/.5  D6/1 B5/1 G5/1 A5/.5 B5/.5  A5/3 -/1`,
    },
    B: {
      chords: 'Bm G D A Em G A A', bass: 'octaves', bassVoice: 'bass', power: 'ring', pad: 'strings', hits: 'shout', arp: 'jump', arpLayer: 1, drums: 'rave', perc: 'soul', voice: 'solo', second: 'strings',
      lead: `B5/1.5 A5/.5 F#5/1 D5/1  G5/1.5 A5/.5 B5/2  A5/1.5 F#5/.5 D5/1 F#5/1  E5/3 -/1
             G5/1.5 F#5/.5 E5/1 G5/1  B5/1.5 A5/.5 G5/1 B5/1  C#6/2 E6/1 D6/.5 C#6/.5  A5/3 -/1`,
    },
  },
  form: [{ use: 'A', lead: null }, { use: 'A' }, { use: 'B' }, { use: 'A', voice: 'trumpet', second: 'super' }],
};

/** The old toy: a music box and lots of time. */
export const classic = {
  bpm: 92,
  sections: {
    A: {
      chords: 'C Am F G C Am Dm G', bass: 'slow', pad: 'choir', arp: 'box', arpVoice: 'marimba', arpLayer: 0, voice: 'musicbox',
      lead: `E5/1 G5/1 C6/2  C6/1 B5/.5 A5/.5 E5/2  F5/1 A5/1 C6/1 A5/1  G5/1 D5/1 B4/2
             E5/.5 G5/.5 C6/1 E6/2  C6/1 A5/1 E5/2  F5/1 D5/1 A5/1 F5/1  G5/1 B5/1 D6/2`,
    },
    B: {
      chords: 'F G C Am Dm G C C', bass: 'float', pad: 'choir', arp: 'box', arpVoice: 'marimba', arpLayer: 0, voice: 'musicbox', second: 'glass',
      lead: `A5/1 C6/1 F6/2  G5/1 B5/1 D6/2  E6/1 C6/1 G5/2  A5/1 E5/1 C5/2
             D5/1 F5/1 A5/2  B5/1 G5/1 D5/2  E5/1 G5/1 C6/2  C6/3 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'B' }],
};
