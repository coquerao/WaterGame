/** Bathtub Bay: a holiday in a plastic paradise. */
export const bathtub = {
  bpm: 126,
  sections: {
    A: {
      chords: 'G G C D G Em C D', bass: 'bounce', comp: 'offbeat', compVoice: 'guitar', arp: 'bubbles', arpVoice: 'marimba', drums: 'splash', voice: 'steel',
      lead: `G5/.5 B5/.5 -/.5 B5/.5 A5/.5 G5/.5 E5/.5 D5/.5  G5/1 -/.5 D5/.5 G5/.5 A5/.5 B5/1  C6/.5 C6/.5 -/.5 B5/.5 A5/.5 G5/.5 E5/1  F#5/.5 A5/.5 D6/1 -/.5 C6/.5 A5/1
             B5/.5 B5/.5 -/.5 G5/.5 D5/1 G5/1  E5/.5 G5/.5 B5/1 A5/.5 G5/.5 E5/1  G5/.5 E5/.5 C5/1 E5/.5 G5/.5 C6/1  D6/1 A5/.5 F#5/.5 D5/1 -/1`,
    },
    B: {
      chords: 'C D G Em Am D G G', bass: 'octaves', comp: 'offbeat', compVoice: 'guitar', pad: 'pad', arp: 'up', arpVoice: 'pluck', drums: 'splash', voice: 'whistle', second: 'steel',
      lead: `E5/1 G5/.5 C6/.5 -/.5 B5/.5 A5/.5 G5/.5  A5/1 F#5/.5 D5/.5 -/.5 F#5/.5 A5/1  B5/1 D6/.5 B5/.5 G5/1 D5/1  E5/1 G5/.5 B5/.5 E6/1 -/1
             C6/.5 A5/.5 E5/1 A5/.5 C6/.5 E6/1  D6/.5 A5/.5 F#5/1 A5/.5 C6/.5 D6/1  B5/.5 G5/.5 D5/.5 G5/.5 B5/.5 D6/.5 G6/1  G6/1 -/1 D5/.5 E5/.5 F#5/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', second: 'whistle' }, { use: 'B' }, { use: 'B', voice: 'super' }],
};

/** Sir Quackalot marches in. */
export const duck = {
  bpm: 144,
  sections: {
    A: {
      chords: 'Gm Gm D7 Gm Cm Gm D7 Gm', bass: 'march', comp: 'offbeat', arp: 'roll', arpVoice: 'pluck', drums: 'march', voice: 'brass',
      lead: `G5/.5 G5/.5 Bb5/.5 G5/.5 D6/1 Bb5/1  G5/.5 A5/.5 Bb5/.5 A5/.5 G5/1 D5/1  F#5/.5 F#5/.5 A5/.5 F#5/.5 C6/1 A5/1  Bb5/.5 A5/.5 G5/1 -/2
             C6/.5 C6/.5 Eb6/.5 C6/.5 G5/1 C6/1  Bb5/.5 Bb5/.5 D6/.5 Bb5/.5 G5/1 Bb5/1  A5/.5 C6/.5 F#5/.5 A5/.5 D5/1 F#5/1  G5/2 -/2`,
    },
    B: {
      chords: 'Eb Bb Cm D7 Eb F D7 D7', bass: 'gallop', bassVoice: 'acid', pad: 'choir', arp: 'roll', arpVoice: 'pluck', drums: 'chase', voice: 'super', second: 'brass',
      lead: `Eb6/1.5 D6/.5 Bb5/1 G5/1  D6/1.5 C6/.5 Bb5/1 F5/1  C6/1.5 Bb5/.5 G5/1 Eb5/1  F#5/.5 A5/.5 C6/1 A5/2
             G5/.5 Bb5/.5 Eb6/1 Bb5/1 G5/1  A5/.5 C6/.5 F6/1 C6/1 A5/1  F#6/1 D6/1 C6/1 A5/1  F#5/.5 A5/.5 C6/.5 D6/.5 F#6/1 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', second: 'scream' }, { use: 'B' }],
};
