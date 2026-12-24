/** The Hungry Drain: something is dancing in the pipes. */
export const drain = {
  bpm: 116,
  sections: {
    A: {
      chords: 'Gm Cm D7 Gm Gm Cm D7 D7', bass: 'skank', comp: 'skank', compVoice: 'organ', arp: 'bubbles', arpVoice: 'marimba', drums: 'swamp', voice: 'accordion',
      lead: `D5/.5 G5/.5 Bb5/1 A5/.5 G5/.5 D5/1  Eb5/.5 G5/.5 C6/1 Bb5/.5 G5/.5 Eb5/1  D5/.5 F#5/.5 A5/1 C6/.5 A5/.5 F#5/1  G5/1 Bb5/.5 A5/.5 G5/1 -/1
             G5/.5 Bb5/.5 D6/1 C#6/.5 D6/.5 Bb5/1  C6/.5 Eb6/.5 D6/.5 C6/.5 G5/1 Eb5/1  F#5/.5 G5/.5 A5/.5 C6/.5 Eb6/.5 C6/.5 A5/1  F#5/1 D5/1 -/2`,
    },
    B: {
      chords: 'Eb Bb Cm Gm Cm Gm D7 D7', bass: 'bounce', comp: 'skank', compVoice: 'organ', pad: 'choir', arp: 'pulse', arpVoice: 'marimba', drums: 'swamp', voice: 'whistle', second: 'accordion',
      lead: `G5/1.5 Bb5/.5 Eb6/1 Bb5/1  F5/1.5 Bb5/.5 D6/1 Bb5/1  Eb5/1.5 G5/.5 C6/1 G5/1  D5/1 G5/1 Bb5/2
             C6/.5 D6/.5 Eb6/1 D6/.5 C6/.5 G5/1  Bb5/.5 C6/.5 D6/1 C6/.5 Bb5/.5 G5/1  A5/.5 Bb5/.5 C6/.5 A5/.5 F#5/.5 A5/.5 D5/1  D6/1 C6/1 A5/1 F#5/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'A', second: 'brass', drums: 'funk' }, { use: 'B' }, { use: 'B', voice: 'brass', drums: 'funk' }],
};

/** Gurgle is hungry. Gurgle is always hungry. */
export const gurgle = {
  bpm: 150,
  sections: {
    A: {
      chords: 'Fm Fm Db C7 Fm Fm Db C7', bass: 'heavy', bassVoice: 'growl', comp: 'stabs', arp: 'roll', arpVoice: 'pluck', drums: 'stomp', voice: 'scream',
      lead: `F5/.5 F5/.5 -/.5 Ab5/.5 G5/.5 F5/.5 C5/1  F5/.5 F5/.5 -/.5 C6/.5 Bb5/.5 Ab5/.5 F5/1  Db6/.5 Db6/.5 -/.5 C6/.5 Ab5/.5 F5/.5 Db5/1  C5/.5 E5/.5 G5/.5 Bb5/.5 C6/1 G5/1
             Ab5/.5 Ab5/.5 -/.5 C6/.5 Ab5/.5 F5/.5 C5/1  F5/.5 G5/.5 Ab5/.5 C6/.5 F6/1 C6/1  F6/.5 Db6/.5 Ab5/.5 Db6/.5 F5/1 Ab5/1  G5/.5 Bb5/.5 C6/.5 E6/.5 G6/1 -/1`,
    },
    B: {
      chords: 'Bbm Fm C7 Fm Db Ab C7 C7', bass: 'gallop', bassVoice: 'growl', pad: 'choir', arp: 'roll', arpVoice: 'pluck', drums: 'chase', voice: 'super', second: 'brass',
      lead: `Db6/1 Bb5/.5 Db6/.5 F6/1 Db6/1  C6/1 Ab5/.5 C6/.5 F6/1 C6/1  Bb5/1 G5/.5 Bb5/.5 E6/1 C6/1  Ab5/1 F5/1 C5/1 -/1
             F5/.5 Ab5/.5 Db6/1 F6/1 Db6/1  Eb5/.5 Ab5/.5 C6/1 Eb6/1 C6/1  E5/.5 G5/.5 Bb5/.5 C6/.5 E6/.5 G6/.5 Bb6/1  G6/1 E6/1 C6/1 -/1`,
    },
  },
  form: [{ use: 'A' }, { use: 'B' }, { use: 'A', second: 'brass' }, { use: 'B' }],
};
