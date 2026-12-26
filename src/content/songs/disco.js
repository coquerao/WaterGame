/** Disco Reef: electro. The kick drum shakes the coral. */
export const disco = {
  bpm: 130,
  sections: {
    A: {
      chords: 'Am Am F G Am Am F E7', bass: 'pump', bassVoice: 'acid', comp: 'french', compVoice: 'stab', riff: 'strut', riffVoice: 'slap', drums: 'house', perc: 'soul', voice: 'scream', harmony: 'super', arp: 'jump', hits: 'answer',
      lead: `A5/.5 A5/.5 -/.5 C6/.5 -/.5 A5/.5 G5/.5 E5/.5  A5/.5 A5/.5 -/.5 C6/.5 E6/1 C6/1  A5/.5 A5/.5 -/.5 C6/.5 -/.5 A5/.5 F5/1  B5/.5 B5/.5 D6/.5 B5/.5 G5/1 -/1
             A5/.5 A5/.5 -/.5 C6/.5 -/.5 A5/.5 G5/.5 E5/.5  E6/.5 D6/.5 C6/.5 A5/.5 E5/1 A5/1  C6/1 A5/.5 F5/.5 C5/1 F5/1  B5/.5 G#5/.5 E5/.5 G#5/.5 B5/1 -/1`,
    },
    B: {
      chords: 'F G Am C F G E7 E7', bass: 'galaxy', bassVoice: 'acid', comp: 'sixteen', compVoice: 'pluck', pad: 'strings', hits: 'punch', drums: 'house', perc: 'soul', voice: 'super', second: 'strings', harmony: 'brass', arp: 'siren',
      lead: `C6/2 A5/1 C6/1  D6/2 B5/1 D6/1  E6/3 C6/.5 D6/.5  E6/1 G6/1 E6/1 C6/1
             F6/2 C6/1 A5/1  G6/2 D6/1 B5/1  G#6/1 E6/1 B5/1 G#5/1  E6/3 -/1`,
    },
    BUILD: { chords: 'F G E7 E7', build: true, bass: 'climb', bassVoice: 'acid', comp: 'sixteen', compVoice: 'stab', pad: 'strings' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, riff: 'strut', riffVoice: 'chip', bass: 'wub', bassVoice: 'wub' }, { use: 'BUILD' }, { use: 'B', comp: 'french', compVoice: 'stab' }, { use: 'A', voice: 'chip', second: 'super' }, { use: 'BUILD' }],
};

/** Madame Octavia takes the stage, and eight microphones. */
export const octopus = {
  bpm: 152,
  sections: {
    A: {
      chords: 'Cm7 Cm7 Fm7 G7 Ab Fm7 G7 G7', bass: 'wub', bassVoice: 'wub', power: 'stabs', riff: 'strut', riffVoice: 'slap', hits: 'answer', drums: 'breaks', perc: 'soul', voice: 'trumpet', second: 'scream', harmony: 'super', arp: 'jump',
      lead: `C5/.5 Eb5/.5 G5/.5 C5/.5 -/.5 Bb5/.5 G5/1  C6/.5 Bb5/.5 G5/.5 Eb5/.5 -/.5 C5/.5 Eb5/1  F5/.5 Ab5/.5 C6/.5 F5/.5 -/.5 Eb6/.5 C6/1  B5/.5 D6/.5 G5/.5 B5/.5 F5/1 D5/1
             Eb6/.5 C6/.5 Ab5/.5 Eb5/.5 -/.5 C6/.5 Ab5/1  C6/.5 Ab5/.5 F5/.5 C5/.5 -/.5 Ab5/.5 F5/1  D5/.5 F5/.5 G5/.5 B5/.5 D6/.5 F6/.5 D6/1  B5/1 G5/1 -/2`,
    },
    B: {
      chords: 'Ab Bb Cm7 Cm7 Fm7 Ab G7 G7', bass: 'galaxy', bassVoice: 'acid', power: 'ring', pad: 'strings', comp: 'french', compVoice: 'stab', drums: 'euro', perc: 'soul', voice: 'super', second: 'section', harmony: 'brass', arp: 'siren',
      lead: `C6/1.5 Bb5/.5 Ab5/1 Eb5/1  D6/1.5 C6/.5 Bb5/1 F5/1  Eb6/1.5 D6/.5 C6/1 G5/1  G6/1 Eb6/1 C6/1 -/1
             F6/.5 Eb6/.5 C6/1 Ab5/.5 C6/.5 F5/1  Eb6/.5 C6/.5 Ab5/1 C6/.5 Eb6/.5 Ab5/1  G5/.5 B5/.5 D6/.5 F6/.5 G6/1 F6/1  D6/1 B5/1 G5/1 -/1`,
    },
    BUILD: { chords: 'Ab Bb G7 G7', build: true, bass: 'climb', bassVoice: 'acid', comp: 'sixteen', compVoice: 'stab', pad: 'choir' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'house', comp: 'french' }, { use: 'BUILD' }, { use: 'B' }, { use: 'A', second: 'super' }, { use: 'BUILD' }],
};
