/** Slime Factory: a village brass band, a very big bass and no neighbours. */
export const drain = {
  bpm: 150,
  sections: {
    A: {
      chords: 'Gm Gm Ab Gm Gm Eb D7 D7', bass: 'wub', bassVoice: 'wub', comp: 'offbeat', compVoice: 'stab', riff: 'goblin', riffVoice: 'accordion', drums: 'dhol', perc: 'circus', voice: 'trumpet', second: 'brass', harmony: 'trumpet', arp: 'jump', arpVoice: 'marimba',
      lead: `G5/.5 G5/.25 A5/.25 Bb5/.5 A5/.5 G5/.5 F#5/.5 G5/1  D6/.5 D6/.25 C6/.25 Bb5/.5 A5/.5 Bb5/1 G5/1  Ab5/.5 C6/.5 Eb6/.5 C6/.5 Ab5/1 C6/1  Bb5/.5 A5/.5 G5/.5 F#5/.5 G5/1 -/1
             G5/.5 G5/.25 A5/.25 Bb5/.5 A5/.5 G5/.5 F#5/.5 G5/1  Bb5/.5 Eb6/.5 G6/1 Eb6/.5 Bb5/.5 G5/1  F#5/.5 A5/.5 C6/.5 D6/.5 Eb6/.5 D6/.5 C6/.5 A5/.5  F#6/1 D6/1 A5/1 -/1`,
    },
    B: {
      chords: 'Cm Gm D7 Gm Cm Gm D7 D7', bass: 'drive', bassVoice: 'growl', power: 'gallop', hits: 'oompah', drums: 'dbeat', perc: 'circus', voice: 'accordion', second: 'brass', harmony: 'trumpet', arp: 'roll',
      lead: `C6/.5 C6/.5 Eb6/.5 C6/.5 G6/1 Eb6/1  D6/.5 D6/.5 Bb5/.5 D6/.5 G6/1 D6/1  C6/.5 C6/.5 A5/.5 C6/.5 F#6/1 D6/1  G6/1 D6/.5 Bb5/.5 G5/1 -/1
             Eb6/.5 D6/.5 C6/.5 G5/.5 Eb6/.5 D6/.5 C6/1  D6/.5 C6/.5 Bb5/.5 G5/.5 D6/.5 C6/.5 Bb5/1  A5/.5 Bb5/.5 C6/.5 D6/.5 Eb6/.5 F#6/.5 A6/1  F#6/1 D6/1 -/2`,
    },
    BUILD: { chords: 'Eb Cm D7 D7', build: true, bass: 'climb', bassVoice: 'wub', comp: 'sixteen', compVoice: 'stab', riff: 'goblin', riffVoice: 'accordion' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'breaks', hits: 'answer' }, { use: 'BUILD' }, { use: 'A', voice: 'scream' }, { use: 'B', voice: 'trumpet' }, { use: 'BUILD' }],
};

/** Gurgle is hungry. Gurgle is always hungry. */
export const gurgle = {
  bpm: 170,
  sections: {
    A: {
      chords: 'Fm Fm Db C7 Fm Fm Db C7', bass: 'wub', bassVoice: 'wub', power: 'chug', riff: 'evil', riffVoice: 'scream', hits: 'answer', drums: 'dbeat', perc: 'tribe', voice: 'scream', second: 'brass', harmony: 'brass', arp: 'roll',
      lead: `F5/.5 F5/.5 -/.5 Ab5/.5 G5/.5 F5/.5 C5/1  F5/.5 F5/.5 -/.5 C6/.5 Bb5/.5 Ab5/.5 F5/1  Db6/.5 Db6/.5 -/.5 C6/.5 Ab5/.5 F5/.5 Db5/1  C5/.5 E5/.5 G5/.5 Bb5/.5 C6/1 G5/1
             Ab5/.5 Ab5/.5 -/.5 C6/.5 Ab5/.5 F5/.5 C5/1  F5/.5 G5/.5 Ab5/.5 C6/.5 F6/1 C6/1  F6/.5 Db6/.5 Ab5/.5 Db6/.5 F5/1 Ab5/1  G5/.5 Bb5/.5 C6/.5 E6/.5 G6/1 -/1`,
    },
    B: {
      chords: 'Bbm Fm C7 Fm Db Ab C7 C7', bass: 'gallop', bassVoice: 'growl', power: 'gallop', pad: 'choir', drums: 'double', perc: 'tribe', voice: 'solo', second: 'trumpet', harmony: 'solo', arp: 'siren',
      lead: `Db6/1 Bb5/.5 Db6/.5 F6/1 Db6/1  C6/1 Ab5/.5 C6/.5 F6/1 C6/1  Bb5/1 G5/.5 Bb5/.5 E6/1 C6/1  Ab5/1 F5/1 C5/1 -/1
             F5/.5 Ab5/.5 Db6/1 F6/1 Db6/1  Eb5/.5 Ab5/.5 C6/1 Eb6/1 C6/1  E5/.5 G5/.5 Bb5/.5 C6/.5 E6/.5 G6/.5 Bb6/1  G6/1 E6/1 C6/1 -/1`,
    },
    BUILD: { chords: 'Db Bbm C7 C7', build: true, bass: 'climb', bassVoice: 'wub', power: 'sixteen', pad: 'choir' },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', lead: null, drums: 'dnb', bass: 'roller' }, { use: 'BUILD' }, { use: 'A', second: 'super' }, { use: 'B' }, { use: 'BUILD' }],
};
