/** Reads the note and chord names used in the songs. Pitches are MIDI numbers (60 = middle C). */
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const CHORD_SHAPES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10] };

const pitchClass = (letter, accidental) => SEMITONES[letter] + ({ '#': 1, b: -1 }[accidental] ?? 0);

export const frequencyOf = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function noteToMidi(name) {
  const match = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!match) throw new Error(`Unknown note "${name}"`);
  return pitchClass(match[1], match[2]) + 12 * (Number(match[3]) + 1);
}

/** "C5/1 -/.5" becomes [{ beat, beats, midi }]; rests have midi null. */
export function parseMelody(text) {
  let beat = 0;
  return text.trim().split(/\s+/).map((word) => {
    const [name, length] = word.split('/');
    const note = { beat, beats: Number(length), midi: name === '-' ? null : noteToMidi(name) };
    beat += note.beats;
    return note;
  });
}

/** "F#m7" becomes { root: 6, shape: [0, 3, 7, 10] }. */
export function parseChord(name) {
  const match = /^([A-G])([#b]?)(m7|m|7|)$/.exec(name);
  if (!match) throw new Error(`Unknown chord "${name}"`);
  return { root: (pitchClass(match[1], match[2]) + 12) % 12, shape: CHORD_SHAPES[match[3]] };
}

/** Every pitch of the chord between two MIDI numbers, from low to high. */
export function chordTones({ root, shape }, low, high) {
  const tones = [];
  for (let midi = low; midi <= high; midi++) {
    if (shape.includes((midi - root + 120) % 12)) tones.push(midi);
  }
  return tones;
}
