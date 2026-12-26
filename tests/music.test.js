/** Songs fill their bars, stay in tune with their chords, and only use instruments that exist. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EFFECTS } from '../src/audio/effects.js';
import { arrange } from '../src/audio/arranger.js';
import { isDrum } from '../src/audio/drums.js';
import { ARPS, BASS_LINES, CHORD_RHYTHMS, DRUM_GROOVES, PERCUSSION, RIFFS } from '../src/audio/grooves.js';
import { parseChord, parseMelody } from '../src/audio/notes.js';
import { INSTRUMENT_NAMES } from '../src/audio/synth.js';
import { SONGS } from '../src/content/songs/index.js';

const IN_TUNE = 0.8; // the rest may pass through

test('every pattern fills exactly one bar', () => {
  for (const pattern of [...Object.values(BASS_LINES), ...Object.values(CHORD_RHYTHMS), ...Object.values(ARPS), ...Object.values(DRUM_GROOVES).flatMap(Object.values), ...Object.values(PERCUSSION).flatMap(Object.values), ...Object.values(RIFFS)]) assert.equal(pattern.length, 16, pattern);
});

for (const [name, song] of Object.entries(SONGS)) test(`${name} is in tune and complete`, () => {
  for (const [part, { chords, lead, build }] of Object.entries(song.sections)) {
    if (build) continue; // a drum roll needs no melody
    const bars = chords.trim().split(/\s+/).map(parseChord);
    const notes = parseMelody(lead);
    assert.equal(notes.reduce((sum, { beats }) => sum + beats, 0), bars.length * 4, `part ${part}`);
    const onBeat = notes.filter(({ midi, beat }) => midi !== null && beat % 1 === 0);
    const fits = onBeat.filter(({ midi, beat }) => { const { root, shape } = bars[Math.floor(beat / 4)]; return shape.includes((midi - root + 120) % 12); });
    assert.ok(fits.length / onBeat.length >= IN_TUNE, `part ${part}: ${fits.length} of ${onBeat.length}`);
  }
  const { notes, beats, chordAt } = arrange(song);
  for (const { beat, drum, instrument, midi, sweep } of notes) {
    if (sweep) continue;
    assert.ok(beat >= 0 && beat < beats);
    assert.ok(drum ? isDrum(drum) : INSTRUMENT_NAMES.includes(instrument), drum ?? instrument);
    assert.ok(drum || (midi >= 28 && midi <= 108), `${instrument} plays ${midi}`);
  }
  assert.ok(chordAt(beats * 3 + 1));
});

for (const [name, song] of Object.entries(SONGS)) if (name !== 'classic') test(`${name} builds up to a drop, with a moment of silence before it`, () => {
  const { notes, beats, build } = arrange(song);
  assert.ok(Object.values(song.sections).some((section) => section.build));
  const inBuild = notes.filter(({ beat }) => beat >= build && beat < build + 16);
  assert.ok(inBuild.some(({ sweep }) => sweep) && inBuild.filter(({ drum }) => drum === 'snare').length > 30, 'a roll');
  assert.ok(!inBuild.some(({ beat }) => beat >= build + 15.5), 'silence');
  assert.ok(notes.filter(({ beat }) => beat < 4).length > 40 || build === 0, 'a drop is loud');
  assert.ok(beats / song.bpm < 2, 'and nobody waits long for the next one');
});

test('every sound the game asks for exists', () => {
  const files = readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((file) => file.endsWith('.js'));
  for (const file of files) {
    const text = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').replace(/\/\*.*?\*\//gs, ''); // comments may talk about sounds
    for (const [, name] of text.matchAll(/\.(?:sound|effect)\('(\w+)'/g)) assert.ok(EFFECTS[name], `${file} asks for ${name}`);
  }
});
