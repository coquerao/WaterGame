/** Disco Reef: slap bass, strings, horns. The floor is wet and nobody cares. */
export const disco = {
  bpm: 134,
  sections: {
    A: {
      chords: 'Em7 Am7 D G C Am7 B7 B7', bass: 'octaves', bassVoice: 'slap', comp: 'chop', compVoice: 'clav', riff: 'funk', riffVoice: 'clav', hits: 'brass', pad: 'pad', drums: 'rave', perc: 'soul', voice: 'strings', second: 'super',
      lead: `E5/.5 -/.5 G5/.5 A5/.5 B5/1 -/.5 G5/.5  A5/.5 -/.5 C6/.5 B5/.5 A5/1 G5/.5 E5/.5  F#5/.5 -/.5 A5/.5 D6/.5 C6/.5 A5/.5 F#5/1  G5/1 B5/1 D6/1 -/1
             E6/.5 -/.5 D6/.5 C6/.5 B5/.5 G5/.5 E5/1  C6/.5 -/.5 B5/.5 A5/.5 G5/.5 E5/.5 C5/1  D#5/.5 F#5/.5 A5/.5 B5/.5 D#6/1 B5/1  F#5/1 D#5/1 B4/1 -/1`,
    },
    B: {
      chords: 'C D Em7 Em7 Am7 B7 Em7 Em7', bass: 'funky', bassVoice: 'slap', comp: 'chop', compVoice: 'clav', hits: 'shout', pad: 'strings', arp: 'siren', arpVoice: 'pluck', arpLayer: 1, drums: 'bang', perc: 'soul', voice: 'trumpet', second: 'strings',
      lead: `G5/.5 C6/.5 E6/1 D6/.5 C6/.5 G5/1  A5/.5 D6/.5 F#6/1 E6/.5 D6/.5 A5/1  B5/.5 E6/.5 G6/1 F#6/.5 E6/.5 B5/1  D6/.5 B5/.5 G5/1 -/2
             C6/.5 A5/.5 E5/1 G5/.5 A5/.5 C6/1  B5/.5 A5/.5 F#5/1 D#5/.5 F#5/.5 B5/1  E6/1 B5/.5 G5/.5 E5/1 G5/1  E5/2 -/2`,
    },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'funk' }, { use: 'A', voice: 'super', second: 'trumpet' }, { use: 'B' }],
};

/** Madame Octavia takes the stage. */
export const octopus = {
  bpm: 142,
  sections: {
    A: {
      chords: 'Cm7 Cm7 Fm7 G7 Ab Fm7 G7 G7', bass: 'funky', bassVoice: 'slap', power: 'stabs', riff: 'funk', riffVoice: 'clav', hits: 'brass', drums: 'breaks', perc: 'soul', voice: 'trumpet', second: 'scream',
      lead: `C5/.5 Eb5/.5 G5/.5 C5/.5 -/.5 Bb5/.5 G5/1  C6/.5 Bb5/.5 G5/.5 Eb5/.5 -/.5 C5/.5 Eb5/1  F5/.5 Ab5/.5 C6/.5 F5/.5 -/.5 Eb6/.5 C6/1  B5/.5 D6/.5 G5/.5 B5/.5 F5/1 D5/1
             Eb6/.5 C6/.5 Ab5/.5 Eb5/.5 -/.5 C6/.5 Ab5/1  C6/.5 Ab5/.5 F5/.5 C5/.5 -/.5 Ab5/.5 F5/1  D5/.5 F5/.5 G5/.5 B5/.5 D6/.5 F6/.5 D6/1  B5/1 G5/1 -/2`,
    },
    B: {
      chords: 'Ab Bb Cm7 Cm7 Fm7 Ab G7 G7', bass: 'octaves', bassVoice: 'acid', power: 'ring', pad: 'strings', comp: 'chop', compVoice: 'clav', hits: 'shout', drums: 'bang', perc: 'soul', voice: 'super', second: 'section',
      lead: `C6/1.5 Bb5/.5 Ab5/1 Eb5/1  D6/1.5 C6/.5 Bb5/1 F5/1  Eb6/1.5 D6/.5 C6/1 G5/1  G6/1 Eb6/1 C6/1 -/1
             F6/.5 Eb6/.5 C6/1 Ab5/.5 C6/.5 F5/1  Eb6/.5 C6/.5 Ab5/1 C6/.5 Eb6/.5 Ab5/1  G5/.5 B5/.5 D6/.5 F6/.5 G6/1 F6/1  D6/1 B5/1 G5/1 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', second: 'super' }, { use: 'B' }],
};
