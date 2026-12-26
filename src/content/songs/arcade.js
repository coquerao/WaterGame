/** Sunken Arcade: the music of a racing game that nobody can switch off. */
export const arcade = {
  bpm: 162,
  sections: {
    A: {
      chords: 'Dm Bb C Am Dm Bb C A7', bass: 'galaxy', bassVoice: 'acid', comp: 'hype', compVoice: 'stab', power: 'offbeat', drums: 'euro', voice: 'chip', second: 'super', harmony: 'chip', arp: 'roll',
      lead: `D5/.5 F5/.5 A5/.5 D6/.5 C6/.5 A5/.5 F5/.5 A5/.5  Bb5/.5 D6/.5 F6/1 D6/.5 Bb5/.5 F5/1  E5/.5 G5/.5 C6/.5 E6/.5 D6/.5 C6/.5 G5/.5 C6/.5  A5/1 C6/.5 E6/.5 A5/1 -/1
             D6/1.5 C6/.5 A5/.5 F5/.5 D5/1  F6/1.5 D6/.5 Bb5/.5 D6/.5 F5/1  E6/.5 D6/.5 C6/.5 G5/.5 E5/.5 G5/.5 C6/1  C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/.5 E5/1`,
    },
    B: {
      chords: 'Gm A7 Dm Dm Bb C A7 A7', bass: 'galaxy', bassVoice: 'acid', power: 'gallop', pad: 'strings', hits: 'punch', drums: 'euro', voice: 'super', second: 'brass', harmony: 'super', arp: 'siren', arpVoice: 'chip',
      lead: `Bb5/1 D6/1 G6/2  G6/.5 E6/.5 C#6/1 A5/2  F6/1.5 E6/.5 D6/1 A5/1  D6/.5 F6/.5 A6/1 F6/1 D6/1
             Bb5/.5 D6/.5 F6/1 D6/1 F6/1  E6/.5 G6/.5 G6/1 E6/1 C6/1  E6/1 C#6/1 G5/1 C#6/1  A5/.5 C#6/.5 E6/.5 G6/.5 A6/1 -/1`,
    },
    BUILD: { chords: 'Bb C A7 A7', build: true, bass: 'climb', bassVoice: 'acid', comp: 'sixteen', compVoice: 'pluck', riff: 'racer', riffVoice: 'chip' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, riff: 'racer', riffVoice: 'chip', drums: 'dnb' }, { use: 'BUILD' }, { use: 'B', voice: 'solo' }, { use: 'A', voice: 'super', second: 'chip' }, { use: 'BUILD' }],
};

/** Captain Pinch, terror of the coin slot. */
export const crab = {
  bpm: 170,
  sections: {
    A: {
      chords: 'Dm Dm C Dm Bb F Gm A7', bass: 'drive', bassVoice: 'growl', power: 'chug', riff: 'racer', riffVoice: 'chip', drums: 'dbeat', perc: 'circus', voice: 'scream', second: 'accordion', harmony: 'super', arp: 'roll',
      lead: `A5/.5 F5/.5 D5/.5 F5/.5 A5/.5 D6/.5 A5/1  F5/.5 A5/.5 G5/.5 F5/.5 E5/.5 F5/.5 D5/1  G5/.5 E5/.5 C5/.5 E5/.5 G5/.5 C6/.5 G5/1  A5/.5 G5/.5 F5/.5 E5/.5 D5/1 -/1
             D6/.5 Bb5/.5 F5/.5 Bb5/.5 D6/.5 F6/.5 D6/1  C6/.5 A5/.5 F5/.5 A5/.5 C6/.5 F6/.5 C6/1  Bb5/.5 G5/.5 D5/.5 G5/.5 Bb5/.5 D6/.5 G5/1  A5/.5 C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/1`,
    },
    B: {
      chords: 'F C Dm A7 Bb Gm A7 A7', bass: 'gallop', bassVoice: 'acid', power: 'gallop', pad: 'choir', arp: 'roll', arpVoice: 'chip', arpLayer: 1, drums: 'double', voice: 'solo', second: 'trumpet', harmony: 'solo',
      lead: `F6/1 C6/.5 A5/.5 F5/1 A5/1  E6/1 C6/.5 G5/.5 E5/1 G5/1  F6/1 D6/.5 A5/.5 F5/1 A5/1  E6/1 C#6/.5 A5/.5 E5/1 -/1
             D6/.5 D6/.5 F6/.5 D6/.5 Bb5/1 D6/1  Bb5/.5 Bb5/.5 D6/.5 Bb5/.5 G5/1 Bb5/1  C#6/.5 E6/.5 G6/.5 E6/.5 C#6/.5 A5/.5 G5/.5 E5/.5  A5/2 -/2`,
    },
    BUILD: { chords: 'Bb Gm A7 A7', build: true, bass: 'climb', bassVoice: 'growl', power: 'sixteen', riff: 'racer', riffVoice: 'chip' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'dnb', hits: 'answer' }, { use: 'BUILD' }, { use: 'A', voice: 'super' }, { use: 'B' }, { use: 'BUILD' }],
};
