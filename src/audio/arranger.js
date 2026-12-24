/**
 * Turns a song (data) into notes. Every note belongs to a layer, so the band can grow without missing a beat:
 *   0 always there   1 drums   2 melody   3 the party: only when things get wild
 */
import { ARPS, BASS_LINES, CHORD_RHYTHMS, DRUM_GROOVES } from './grooves.js';
import { chordTones, parseChord, parseMelody } from './notes.js';

const STEP = 0.25; // beats
const BEATS_PER_BAR = 4;
export const LAYERS = 4;

/** @returns { bpm, beats, notes sorted by beat, chordAt(beat) } */
export function arrange(song) {
  const notes = [];
  const chords = [];
  let start = 0;
  for (const part of song.form) {
    const section = { ...song.sections[part.use], ...part };
    const names = section.chords.trim().split(/\s+/);
    names.forEach((name, bar) => {
      const chord = parseChord(name);
      chords.push(chord);
      const beat = start + bar * BEATS_PER_BAR;
      const isLast = bar === names.length - 1;
      addDrums(notes, section, beat, { isFirst: bar === 0, isLast });
      addBass(notes, section, beat, chord);
      addChords(notes, section, beat, chord);
      addArp(notes, section, beat, chord);
    });
    addLead(notes, section, start);
    start += names.length * BEATS_PER_BAR;
  }
  notes.sort((a, b) => a.beat - b.beat);
  return { bpm: song.bpm, beats: start, notes, chordAt: (beat) => chords[Math.floor((((beat % start) + start) % start) / BEATS_PER_BAR)] };
}

const stepsOf = (pattern) => [...pattern];
/** How many sixteenths a note lasts: itself and the dashes behind it. */
const lengthAt = (pattern, step) => 1 + (/^-*/.exec(pattern.slice(step + 1))[0].length);

function addDrums(notes, { drums = 'none' }, start, { isFirst, isLast }) {
  for (const [drum, pattern] of Object.entries(DRUM_GROOVES[drums])) stepsOf(pattern).forEach((mark, step) => {
    if (mark === '.') return;
    const layer = drum === 'kick' || drum === 'hat' || drum === 'rim' ? 1 : drum === 'cowbell' || drum === 'shaker' ? 3 : 1;
    notes.push({ beat: start + step * STEP, beats: STEP, drum, loudness: mark === 'x' ? 1 : 0.55, layer });
  });
  if (drums === 'none') return;
  if (isFirst) notes.push({ beat: start, beats: 1, drum: 'crash', loudness: 0.8, layer: 1 });
  if (isLast) for (const [step, loudness] of [[12, 0.6], [13, 0.7], [14, 0.85], [15, 1]]) notes.push({ beat: start + step * STEP, beats: STEP, drum: step % 2 ? 'tom' : 'snare', loudness, layer: 1 });
}

const bassPitch = ({ root, shape }, mark) => {
  const low = 33 + ((root + 3) % 12); // A1 to G#2
  return low + ({ r: 0, R: 12, 5: 7, 3: shape[1], 7: -2 }[mark] ?? 0);
};

function addBass(notes, { bass, bassVoice = 'bass' }, start, chord) {
  if (!bass) return;
  const pattern = BASS_LINES[bass];
  stepsOf(pattern).forEach((mark, step) => {
    if (mark === '.' || mark === '-') return;
    notes.push({ beat: start + step * STEP, beats: lengthAt(pattern, step) * STEP, instrument: bassVoice, midi: bassPitch(chord, mark), loudness: 0.9, layer: 0, part: 'bass' });
  });
}

function addChords(notes, { comp, compVoice = 'stab', pad }, start, chord) {
  const tones = chordTones(chord, 55, 72).slice(0, 4);
  if (pad) for (const midi of tones) notes.push({ beat: start, beats: BEATS_PER_BAR, instrument: pad, midi, loudness: 0.9, layer: 0, part: 'pad' });
  if (!comp) return;
  const pattern = CHORD_RHYTHMS[comp];
  stepsOf(pattern).forEach((mark, step) => {
    if (mark !== 'x') return;
    for (const midi of tones) notes.push({ beat: start + step * STEP, beats: lengthAt(pattern, step) * STEP, instrument: compVoice, midi, loudness: step % 8 === 6 ? 0.9 : 0.7, layer: 0, part: 'comp' });
  });
}

function addArp(notes, { arp, arpVoice = 'pluck', arpLayer = 3 }, start, chord) {
  if (!arp) return;
  const tones = chordTones(chord, 60, 96);
  stepsOf(ARPS[arp]).forEach((mark, step) => {
    if (mark === '.') return;
    notes.push({ beat: start + step * STEP, beats: STEP * 1.2, instrument: arpVoice, midi: tones[Number(mark)], loudness: step % 4 ? 0.55 : 0.8, layer: arpLayer, part: 'arp' });
  });
}

function addLead(notes, { lead, voice, second = null }, start) {
  if (!lead) return;
  for (const { beat, beats, midi } of parseMelody(lead)) {
    if (midi === null) continue;
    notes.push({ beat: start + beat, beats: beats * 0.92, instrument: voice, midi, loudness: beat % 1 ? 0.85 : 1, layer: 2, part: 'lead' });
    if (second) notes.push({ beat: start + beat, beats: beats * 0.92, instrument: second, midi: midi - 12, loudness: 0.55, layer: 2, part: 'second' });
  }
}
