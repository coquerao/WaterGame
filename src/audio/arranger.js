/**
 * Turns a song (data) into notes. Every note belongs to a layer, so the band can grow without missing a beat:
 *   0 always there   1 drums   2 melody   3 the party: only when things get wild
 * A section with `build: true` holds its breath before a drop: a drum roll that gets faster, a long sweep, and a moment of silence at the end.
 */
import { ARPS, BASS_LINES, CHORD_RHYTHMS, DRUM_GROOVES, PERCUSSION, RIFFS } from './grooves.js';
import { chordTones, parseChord, parseMelody } from './notes.js';

const STEP = 0.25; // beats
const BEATS_PER_BAR = 4;
const STEPS = 16;
export const LAYERS = 4;
const SILENCE = 0.75;          // beats before a drop
const SOFT = 0.22;             // how a build-up begins
const PARTY_DRUMS = new Set(['cowbell', 'shaker', 'ride', 'tamb']);

/** @returns { bpm, beats, notes sorted by beat, chordAt(beat), build: the beat where the last build-up begins } */
export function arrange(song) {
  const notes = [];
  const chords = [];
  let start = 0;
  let build = 0;
  let isDrop = true;
  for (const part of song.form) {
    const section = { ...song.sections[part.use], ...part };
    if (section.build) build = start;
    const names = section.chords.trim().split(/\s+/);
    names.forEach((name, bar) => {
      const chord = parseChord(name);
      chords.push(chord);
      const beat = start + bar * BEATS_PER_BAR;
      const isLast = bar === names.length - 1;
      if (section.build) addRoll(notes, beat, { bar, bars: names.length });
      else addDrums(notes, section, beat, { isFirst: bar === 0, isDrop: isDrop && bar === 0, isLast, isHalfway: bar === names.length / 2 - 1 });
      addBass(notes, section, beat, chord);
      addChords(notes, section, beat, chord);
      addGuitars(notes, section, beat, chord);
      addArp(notes, section, beat, chord);
    });
    addLead(notes, section, start, chords.slice(-names.length));
    const end = start + names.length * BEATS_PER_BAR;
    if (section.build) {
      notes.push({ beat: start, beats: end - start, sweep: true, layer: 0 });
      for (let i = notes.length - 1; i >= 0; i--) {
        const note = notes[i];
        if (note.beat < start) continue;
        if (note.beat >= end - SILENCE) notes.splice(i, 1); // nothing is louder than silence
        else if (!note.drum && !note.sweep) note.loudness *= SOFT + (1 - SOFT) * ((note.beat - start) / (end - start));
      }
    }
    isDrop = Boolean(section.build);
    start = end;
  }
  notes.sort((a, b) => a.beat - b.beat);
  return { bpm: song.bpm, beats: start, build, notes, chordAt: (beat) => chords[Math.floor((((beat % start) + start) % start) / BEATS_PER_BAR)] };
}

const stepsOf = (pattern) => [...pattern];
/** How many sixteenths a note lasts: itself and the dashes behind it. */
const lengthAt = (pattern, step) => 1 + (/^-*/.exec(pattern.slice(step + 1))[0].length);

function addDrums(notes, { drums = 'none', perc }, start, { isFirst, isDrop, isLast, isHalfway }) {
  const fillFrom = isLast ? 10 : isHalfway ? 13 : STEPS;
  for (const [drum, pattern] of [...Object.entries(DRUM_GROOVES[drums]), ...Object.entries(PERCUSSION[perc] ?? {})]) stepsOf(pattern).forEach((mark, step) => {
    if (mark === '.' || (step >= fillFrom && drum !== 'kick')) return;
    const swing = step % 4 ? 0.88 : 1;
    notes.push({ beat: start + step * STEP, beats: STEP, drum, loudness: (mark === 'x' ? 1 : 0.5) * swing, layer: PARTY_DRUMS.has(drum) ? 3 : 1 });
  });
  if (drums === 'none') return;
  if (isFirst) notes.push({ beat: start, beats: 1, drum: 'crash', loudness: 0.9, layer: 1 });
  if (isDrop) for (const drum of ['impact', 'boom']) notes.push({ beat: start, beats: 1, drum, loudness: 1, layer: 1 });
  if (isLast) notes.push({ beat: start, beats: 4, drum: 'riser', loudness: 0.8, layer: 1 });
  for (let step = fillFrom; step < STEPS; step++) notes.push({ beat: start + step * STEP, beats: STEP, drum: step % 3 === 0 || step > 13 ? 'snare' : 'tom', loudness: 0.6 + (step - fillFrom) * 0.07, layer: 1 });
}

/** Faster and faster, louder and louder: quarters, eighths, sixteenths. */
function addRoll(notes, start, { bar, bars }) {
  const part = bar / bars;
  const every = part < 0.25 ? 4 : part < 0.5 ? 2 : 1;
  for (let step = 0; step < STEPS; step += every) {
    const loudness = 0.2 + 0.8 * ((bar + step / STEPS) / bars);
    notes.push({ beat: start + step * STEP, beats: STEP, drum: 'snare', loudness, layer: 1 });
    if (step % 4 === 0) notes.push({ beat: start + step * STEP, beats: STEP, drum: 'kick', loudness: 0.3 + loudness * 0.5, layer: 1 });
    if (step % 4 === 0) notes.push({ beat: start + step * STEP, beats: STEP, drum: 'clap', loudness, layer: 1 });
  }
}

const bassPitch = ({ root, shape }, mark) => {
  const low = 33 + ((root + 3) % 12); // A1 to G#2
  return low + ({ r: 0, R: 12, 5: 7, 3: shape[1], 7: -2, b: 1, 2: 2, 4: 5, 6: 8, t: 10 }[mark] ?? 0);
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

/** `power`: rhythm guitar on root and fifth. `riff`: a line of single notes. `hits`: the horns shout the chord. */
function addGuitars(notes, { power, riff, riffVoice = 'twang', hits, hitsVoice = 'section' }, start, chord) {
  const play = (pattern, act) => pattern && stepsOf(pattern).forEach((mark, step) => { if (mark !== '.' && mark !== '-') act(mark, start + step * STEP, lengthAt(pattern, step) * STEP, step); });
  play(CHORD_RHYTHMS[power], (_, beat, beats) => notes.push({ beat, beats, instrument: 'power', midi: bassPitch(chord, 'r') + 12, loudness: 0.9, layer: 1, part: 'guitar' }));
  play(RIFFS[riff], (mark, beat, beats, step) => notes.push({ beat, beats: beats * 0.9, instrument: riffVoice, midi: bassPitch(chord, mark) + 24, loudness: step % 4 ? 0.6 : 0.85, layer: 1, part: riffVoice === 'twang' ? 'guitar' : 'riff' }));
  play(CHORD_RHYTHMS[hits], (_, beat, beats) => { for (const midi of chordTones(chord, 62, 80).slice(0, 4)) notes.push({ beat, beats: Math.min(beats, 0.5), instrument: hitsVoice, midi, loudness: 0.8, layer: 1, part: 'hits' }); });
}

function addArp(notes, { arp, arpVoice = 'pluck', arpLayer = 3 }, start, chord) {
  if (!arp) return;
  const tones = chordTones(chord, 60, 96);
  stepsOf(ARPS[arp]).forEach((mark, step) => {
    if (mark === '.') return;
    notes.push({ beat: start + step * STEP, beats: STEP * 1.2, instrument: arpVoice, midi: tones[Number(mark)], loudness: step % 4 ? 0.55 : 0.8, layer: arpLayer, part: 'arp' });
  });
}

/** @param tremolo every note is picked again and again, as fast as sixteenths: surf! @param harmony an instrument that plays the next lower note of the chord */
function addLead(notes, { lead, voice, second = null, tremolo = false, harmony = null }, start, chords) {
  if (!lead) return;
  const part = voice === 'solo' || voice === 'twang' ? 'solo' : 'lead';
  for (const { beat, beats, midi } of parseMelody(lead)) {
    if (midi === null) continue;
    const loudness = beat % 1 ? 0.86 : 1;
    if (tremolo) for (let step = 0; step < beats / STEP; step++) notes.push({ beat: start + beat + step * STEP, beats: STEP * 0.92, instrument: voice, midi, loudness: loudness * (step % 2 ? 0.7 : 1), layer: 2, part });
    else notes.push({ beat: start + beat, beats: beats * 0.92, instrument: voice, midi, loudness, layer: 2, part });
    if (second) notes.push({ beat: start + beat, beats: beats * 0.92, instrument: second, midi: midi - 12, loudness: 0.6, layer: 2, part: 'second' });
    if (!harmony) continue;
    const below = chordTones(chords[Math.floor(beat / BEATS_PER_BAR)], midi - 9, midi - 3).at(-1);
    if (below) notes.push({ beat: start + beat, beats: beats * 0.92, instrument: harmony, midi: below, loudness: 0.8, layer: 3, part: harmony === 'solo' || harmony === 'twang' ? 'solo' : 'lead' });
  }
}
