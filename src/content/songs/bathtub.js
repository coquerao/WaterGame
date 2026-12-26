/** Bathtub Rumble: surf punk on a very small, very angry wave. */
export const bathtub = {
  bpm: 170,
  sections: {
    A: {
      chords: 'Em Em G A Em Em C B7', bass: 'drive', power: 'chug', comp: 'offbeat', compVoice: 'organ', drums: 'surfer', perc: 'beach', voice: 'twang', tremolo: true, harmony: 'twang', arp: 'roll',
      lead: `E5/1.5 G5/.5 F#5/.5 E5/.5 B4/1  E5/1.5 G5/.5 B5/1 A5/1  B5/1.5 A5/.5 G5/1 D5/1  C#6/1 A5/1 E5/1 -/1
             E5/1.5 G5/.5 F#5/.5 E5/.5 B4/1  E5/.5 G5/.5 B5/1 E6/1 B5/1  C6/1.5 B5/.5 G5/1 E5/1  D#6/1 B5/1 F#5/1 -/1`,
    },
    B: {
      chords: 'C D Em Em C D B7 B7', bass: 'gallop', power: 'gallop', hits: 'french', riff: 'wipeout', drums: 'dbeat', perc: 'beach', voice: 'brass', second: 'super', harmony: 'trumpet',
      lead: `E5/1 G5/1 C6/2  D6/1.5 C6/.5 A5/1 F#5/1  G5/1 B5/1 E6/2  E6/.5 D6/.5 B5/1 G5/2
             C6/1 G5/1 E6/2  F#6/1.5 E6/.5 D6/1 A5/1  D#6/1 F#6/1 B5/1 A5/1  B5/3 -/1`,
    },
    BUILD: { chords: 'C D B7 B7', build: true, bass: 'climb', power: 'sixteen', riff: 'picking' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, riff: 'wipeout', hits: 'answer' }, { use: 'BUILD' }, { use: 'A', second: 'super' }, { use: 'B', voice: 'solo' }, { use: 'BUILD' }],
};

/** Sir Quackalot marches in. Somebody gave him a drum kit. */
export const duck = {
  bpm: 170,
  sections: {
    A: {
      chords: 'Gm Gm D7 Gm Cm Gm D7 Gm', bass: 'drive', bassVoice: 'growl', power: 'gallop', hits: 'oompah', drums: 'dbeat', perc: 'circus', voice: 'trumpet', second: 'brass', harmony: 'trumpet', arp: 'roll',
      lead: `G5/.5 G5/.5 Bb5/.5 G5/.5 D6/1 Bb5/1  G5/.5 A5/.5 Bb5/.5 A5/.5 G5/1 D5/1  F#5/.5 F#5/.5 A5/.5 F#5/.5 C6/1 A5/1  Bb5/.5 A5/.5 G5/1 -/2
             C6/.5 C6/.5 Eb6/.5 C6/.5 G5/1 C6/1  Bb5/.5 Bb5/.5 D6/.5 Bb5/.5 G5/1 Bb5/1  A5/.5 C6/.5 F#5/.5 A5/.5 D5/1 F#5/1  G5/2 -/2`,
    },
    B: {
      chords: 'Eb Bb Cm D7 Eb F D7 D7', bass: 'gallop', bassVoice: 'growl', power: 'gallop', pad: 'choir', arp: 'roll', arpLayer: 1, drums: 'double', voice: 'solo', second: 'trumpet', harmony: 'solo',
      lead: `Eb6/1.5 D6/.5 Bb5/1 G5/1  D6/1.5 C6/.5 Bb5/1 F5/1  C6/1.5 Bb5/.5 G5/1 Eb5/1  F#5/.5 A5/.5 C6/1 A5/2
             G5/.5 Bb5/.5 Eb6/1 Bb5/1 G5/1  A5/.5 C6/.5 F6/1 C6/1 A5/1  F#6/1 D6/1 C6/1 A5/1  F#5/.5 A5/.5 C6/.5 D6/.5 F#6/1 -/1`,
    },
    BUILD: { chords: 'Eb F D7 D7', build: true, bass: 'climb', bassVoice: 'growl', power: 'sixteen', pad: 'choir' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, riff: 'metal', drums: 'double' }, { use: 'BUILD' }, { use: 'A', second: 'scream' }, { use: 'B' }, { use: 'BUILD' }],
};
