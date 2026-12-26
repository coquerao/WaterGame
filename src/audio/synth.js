/**
 * All instruments, as data, and the one function that plays them.
 *   waves    [type, detune in cents, level, octaves up]     fm   { ratio, depth, seconds }: bells and glassy things
 *   amp      [attack, decay, sustain 0..1, release]          filter [from Hz, to Hz, seconds, resonance]
 *   fat      [how many, how far apart in cents, level, octaves up]: a wall of saws      drive  > 0: through an amplifier; body: what its loudspeaker lets through, in Hz
 *   long     seconds of a recording (sampler.js), for notes that are held
 *   wobble   vibrato in cents                                 pan    how far the waves are spread, 0..1
 */
import { frequencyOf } from './notes.js';

export const INSTRUMENTS = {
  bell: { waves: [['sine', 0, 1], ['sine', 3, 0.25, 1]], fm: { ratio: 3.5, depth: 2.4, seconds: 0.35 }, amp: [0.002, 0.9, 0.02, 0.4], filter: [9000, 4000, 0.5, 0.3], level: 0.3 },
  musicbox: { waves: [['sine', 0, 1], ['triangle', 0, 0.2, 2]], fm: { ratio: 5, depth: 0.9, seconds: 0.12 }, amp: [0.001, 1.1, 0.01, 0.5], filter: [8000, 5000, 0.5, 0.3], level: 0.34 },
  steel: { waves: [['sine', 0, 1], ['sine', 4, 0.5, 1], ['triangle', -4, 0.25, 2]], fm: { ratio: 2, depth: 1.1, seconds: 0.16 }, amp: [0.003, 0.5, 0.06, 0.18], filter: [6500, 2400, 0.3, 0.4], wobble: 7, level: 0.36 },
  super: { fat: [7, 34, 0.24], waves: [['square', 0, 0.12, -1]], amp: [0.004, 0.35, 0.72, 0.1], filter: [11000, 5200, 0.3, 0.6], wobble: 8, pan: 0.9, level: 0.3, long: 1.3 },
  chip: { waves: [['square', 0, 0.8], ['square', 9, 0.4, 1], ['square', -9, 0.3]], amp: [0.002, 0.16, 0.6, 0.05], filter: [9500, 7500, 0.1, 0.3], wobble: 12, pan: 0.4, level: 0.17, long: 1 },
  brass: { fat: [5, 20, 0.36], waves: [['square', 0, 0.2, -1]], amp: [0.016, 0.22, 0.75, 0.08], filter: [900, 6200, 0.055, 1], wobble: 7, pan: 0.5, level: 0.27, drive: 1.6, body: 7500, long: 1.2 },
  accordion: { waves: [['sawtooth', -14, 0.45], ['square', 0, 0.3], ['sawtooth', 14, 0.45], ['sawtooth', 5, 0.25, 1]], amp: [0.014, 0.2, 0.85, 0.06], filter: [3200, 4200, 0.12, 0.6], wobble: 10, pan: 0.4, level: 0.23, long: 1.1 },
  whistle: { waves: [['sine', 0, 1], ['triangle', 0, 0.22, 1]], amp: [0.03, 0.2, 0.85, 0.12], filter: [6000, 6000, 0.1, 0.3], wobble: 22, level: 0.3 },
  glass: { waves: [['triangle', -5, 0.6], ['triangle', 5, 0.6], ['sine', 0, 0.4, 1]], fm: { ratio: 2, depth: 0.7, seconds: 0.8 }, amp: [0.05, 0.8, 0.5, 0.5], filter: [3800, 2200, 0.7, 0.5], wobble: 12, pan: 0.5, level: 0.27 },
  scream: { fat: [3, 14, 0.5], waves: [['square', 0, 0.45], ['square', 0, 0.25, -1]], amp: [0.003, 0.25, 0.75, 0.08], filter: [9000, 4300, 0.18, 3], wobble: 18, pan: 0.3, level: 0.24, drive: 3.5, body: 6500, long: 1.2 },

  // the band: `twang`, `power` and `solo` are meant for a channel with an amplifier (see DRIVE in band.js)
  twang: { waves: [['sawtooth', -5, 0.6], ['triangle', 5, 0.7], ['square', 0, 0.18, 1]], amp: [0.001, 0.26, 0.14, 0.09], filter: [8200, 2400, 0.13, 1.6], wobble: 12, pan: 0.4, level: 0.3 },
  power: { waves: [['sawtooth', -9, 0.6], ['sawtooth', 9, 0.6], ['sawtooth', 693, 0.5], ['sawtooth', 711, 0.5], ['sawtooth', 0, 0.35, 1], ['square', 0, 0.4, -1]], amp: [0.002, 0.45, 0.6, 0.045], filter: [6200, 2700, 0.2, 0.8], pan: 1, level: 0.24, long: 1.7 },
  solo: { waves: [['sawtooth', -6, 0.7], ['square', 6, 0.4], ['sawtooth', 0, 0.2, 1]], amp: [0.004, 0.5, 0.85, 0.1], filter: [7600, 5000, 0.3, 1.8], wobble: 30, pan: 0.2, level: 0.24, long: 1.5 },
  section: { fat: [7, 26, 0.26], waves: [], amp: [0.008, 0.2, 0.55, 0.07], filter: [1500, 8200, 0.04, 1.1], pan: 1, level: 0.24, drive: 1.5, body: 9000, long: 0.8 },
  strings: { fat: [7, 24, 0.22], waves: [], amp: [0.03, 0.3, 0.85, 0.16], filter: [3400, 6200, 0.18, 0.5], wobble: 13, pan: 1, level: 0.21, long: 1.9 },
  clav: { waves: [['square', 0, 0.6], ['sawtooth', 6, 0.35]], amp: [0.001, 0.09, 0.05, 0.03], filter: [5200, 900, 0.09, 5], level: 0.16 },
  slap: { waves: [['sawtooth', 0, 0.6], ['triangle', 0, 0.8], ['square', 0, 0.12, 1]], amp: [0.001, 0.13, 0.3, 0.04], filter: [5200, 520, 0.08, 3], level: 0.34 },
  tuba: { waves: [['sawtooth', -4, 0.45], ['triangle', 0, 1]], amp: [0.018, 0.2, 0.7, 0.06], filter: [700, 1500, 0.06, 1], level: 0.36 },
  trumpet: { fat: [3, 9, 0.5], waves: [['square', 0, 0.12]], amp: [0.012, 0.16, 0.8, 0.06], filter: [1500, 7600, 0.04, 1.6], wobble: 20, pan: 0.3, level: 0.24, drive: 1.6, body: 8000, long: 1.1 },

  pluck: { fat: [3, 14, 0.4], waves: [['square', 0, 0.3]], amp: [0.001, 0.14, 0.04, 0.07], filter: [8200, 900, 0.1, 3], pan: 0.8, level: 0.24, long: 0.35 },
  marimba: { waves: [['sine', 0, 1], ['sine', 0, 0.35, 2]], amp: [0.002, 0.2, 0.01, 0.08], filter: [5000, 1800, 0.15, 0.3], level: 0.3 },
  stab: { fat: [7, 30, 0.26], waves: [], amp: [0.002, 0.2, 0.25, 0.08], filter: [9000, 1800, 0.16, 1.6], pan: 1, level: 0.24, long: 0.5 },
  organ: { waves: [['sine', 0, 1], ['sine', 0, 0.5, 1], ['triangle', 0, 0.22, 2]], amp: [0.006, 0.1, 0.75, 0.05], filter: [4500, 4500, 0.1, 0.3], level: 0.13 },
  guitar: { waves: [['triangle', 0, 0.8], ['sawtooth', 5, 0.35]], amp: [0.002, 0.11, 0.05, 0.05], filter: [4300, 1300, 0.08, 1], level: 0.2 },
  pad: { fat: [5, 26, 0.24], waves: [['triangle', 0, 0.35, -1]], amp: [0.12, 0.5, 0.85, 0.35], filter: [900, 2600, 1.2, 0.7], pan: 1, level: 0.13, long: 2 },
  choir: { fat: [5, 18, 0.16], waves: [['triangle', -8, 0.6], ['sine', 0, 0.4, 1]], amp: [0.09, 0.4, 0.9, 0.35], filter: [1500, 2600, 0.6, 2.2], wobble: 14, pan: 1, level: 0.17, long: 2 },

  bass: { waves: [['sawtooth', 0, 0.6], ['square', 0, 0.3], ['sine', 0, 0.9, -1]], amp: [0.002, 0.2, 0.6, 0.04], filter: [3200, 620, 0.12, 1.6], level: 0.4, drive: 2.4, body: 4200, long: 0.5 },
  acid: { waves: [['sawtooth', 0, 0.9], ['square', 0, 0.3], ['sine', 0, 0.7, -1]], amp: [0.002, 0.16, 0.5, 0.04], filter: [4600, 300, 0.15, 9], level: 0.34, drive: 2.6, body: 5200, long: 0.45 },
  wub: { fat: [3, 24, 0.45], waves: [['square', 0, 0.3], ['sine', 0, 0.9, -1]], amp: [0.004, 0.3, 0.85, 0.05], filter: [220, 3400, 0.17, 9], pan: 0.25, level: 0.34, drive: 4, body: 4800, long: 0.8 },
  growl: { fat: [3, 30, 0.42], waves: [['sine', 0, 0.85, -1]], amp: [0.003, 0.3, 0.8, 0.06], filter: [600, 2600, 0.13, 5], pan: 0.25, level: 0.28, drive: 3.4, body: 4600, long: 0.9 },
};

/** Silent parts still cost time until they are unplugged: do it as soon as the last note ends. */
export function unplugAfter(source, ...parts) { source.onended = () => { for (const part of [source, ...parts]) part.disconnect(); }; }

/** @returns when it is silent */
function shape(param, [attack, decay, sustain, release], time, seconds, level) {
  const end = Math.max(time + seconds, time + attack);
  param.setValueAtTime(0, time);
  param.linearRampToValueAtTime(level, time + attack);
  param.setTargetAtTime(level * sustain, time + attack, decay / 3);
  param.setTargetAtTime(0, end, release / 3);
  return end + release * 1.8;
}

function bendWaves(context, oscillators, cents, time, end) {
  const wobble = context.createOscillator();
  const depth = context.createGain();
  wobble.frequency.value = 5.7;
  depth.gain.setValueAtTime(0, time + 0.1);
  depth.gain.linearRampToValueAtTime(cents, time + 0.28);
  wobble.connect(depth);
  for (const oscillator of oscillators) depth.connect(oscillator.detune);
  wobble.start(time);
  wobble.stop(end);
  unplugAfter(wobble, depth);
}

function ring(context, targets, { ratio, depth, seconds }, frequency, time, end) {
  const modulator = context.createOscillator();
  const amount = context.createGain();
  modulator.frequency.value = frequency * ratio;
  amount.gain.setValueAtTime(frequency * depth, time);
  amount.gain.setTargetAtTime(0, time, seconds / 2);
  modulator.connect(amount);
  for (const { frequency: param } of targets) amount.connect(param);
  modulator.start(time);
  modulator.stop(end);
  unplugAfter(modulator, amount);
}

/** A wall of saws, spread around the note. */
const fatten = ([count, cents, strength, octaves = 0]) => Array.from({ length: count }, (_, i) => ['sawtooth', (i / (count - 1) * 2 - 1) * cents, strength, octaves]);

function amplify(context, output, { drive, body }) {
  const tube = context.createWaveShaper();
  const speaker = context.createBiquadFilter();
  tube.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * drive * 2.2) / (1.1 + drive * 0.42));
  speaker.type = 'lowpass';
  speaker.frequency.value = body;
  tube.connect(speaker).connect(output);
  return { input: tube, parts: [tube, speaker] };
}

export function playNote(context, output, name, { time, seconds, midi, loudness = 1, slideFrom = null }) {
  const { waves: plain, fat, drive = 0, body = 6000, fm, amp, filter: [from, to, sweep, resonance], wobble = 0, pan = 0, level } = INSTRUMENTS[name];
  const waves = fat ? [...fatten(fat), ...plain] : plain;
  const amplifier = drive ? amplify(context, output, { drive, body }) : null;
  const envelope = context.createGain();
  const filter = context.createBiquadFilter();
  const end = shape(envelope.gain, amp, time, seconds, level * loudness);
  filter.type = 'lowpass';
  filter.Q.value = resonance;
  filter.frequency.setValueAtTime(from, time);
  filter.frequency.exponentialRampToValueAtTime(to, time + sweep);
  filter.connect(envelope).connect(amplifier?.input ?? output);
  const frequency = frequencyOf(midi);
  const oscillators = waves.map(([type, detune, strength, octaves = 0], i) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.detune.value = detune;
    const pitch = frequency * 2 ** octaves;
    if (slideFrom) {
      oscillator.frequency.setValueAtTime(frequencyOf(slideFrom) * 2 ** octaves, time);
      oscillator.frequency.exponentialRampToValueAtTime(pitch, time + Math.min(0.09, seconds / 2));
    } else oscillator.frequency.setValueAtTime(pitch, time);
    gain.gain.value = strength;
    const side = context.createStereoPanner();
    side.pan.value = pan * (waves.length > 1 ? (i / (waves.length - 1)) * 2 - 1 : 0);
    oscillator.connect(gain).connect(side).connect(filter);
    oscillator.start(time);
    oscillator.stop(end);
    unplugAfter(oscillator, gain, side);
    return oscillator;
  });
  oscillators[0].addEventListener('ended', () => { filter.disconnect(); envelope.disconnect(); amplifier?.parts.forEach((part) => part.disconnect()); });
  if (fm) ring(context, oscillators, fm, frequency, time, end);
  if (wobble && seconds > 0.28) bendWaves(context, oscillators, wobble, time, end);
}

export const INSTRUMENT_NAMES = Object.keys(INSTRUMENTS);
