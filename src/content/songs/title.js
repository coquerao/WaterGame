/** The theme: stadium rock for one thumb and another thumb. */
export const title = {
  bpm: 144,
  sections: {
    A: {
      chords: 'Bm G D A Bm G D A', bass: 'galaxy', bassVoice: 'bass', power: 'chug', comp: 'french', compVoice: 'stab', drums: 'euro', perc: 'soul', voice: 'super', second: 'brass', arp: 'roll', arpLayer: 1,
      lead: `F#5/1 B5/1 D6/1.5 C#6/.5  B5/1.5 A5/.5 G5/1 D5/1  F#5/1 A5/1 D6/1.5 E6/.5  C#6/2 A5/1 -/1
             F#6/1 D6/1 B5/1.5 C#6/.5  D6/1.5 B5/.5 G5/2  A5/1 D6/1 F#6/1.5 E6/.5  E6/3 -/1`,
    },
    B: {
      chords: 'Bm G D A Em G A A', bass: 'drive', bassVoice: 'bass', power: 'gallop', pad: 'strings', hits: 'punch', drums: 'dbeat', perc: 'soul', voice: 'solo', second: 'strings', arp: 'siren', arpLayer: 1,
      lead: `B5/1.5 A5/.5 F#5/1 D5/1  G5/1.5 A5/.5 B5/2  A5/1.5 F#5/.5 D5/1 F#5/1  E5/3 -/1
             G5/1.5 F#5/.5 E5/1 G5/1  B5/1.5 A5/.5 G5/1 B5/1  C#6/2 E6/1 D6/.5 C#6/.5  A5/3 -/1`,
    },
    BUILD: { chords: 'G A A A', build: true, bass: 'climb', power: 'sixteen', comp: 'sixteen', compVoice: 'stab' },
  },
  form: [{ use: 'BUILD' }, { use: 'A' }, { use: 'B' }, { use: 'A', lead: null, riff: 'racer', drums: 'house' }, { use: 'BUILD' }, { use: 'B', voice: 'trumpet' }],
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
