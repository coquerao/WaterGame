/**
 * All instruments, as data, and the one function that plays them.
 *   waves    [type, detune in cents, level, octaves up]     fm   { ratio, depth, seconds }: bells and glassy things
 *   amp      [attack, decay, sustain 0..1, release]          filter [from Hz, to Hz, seconds, resonance]
 *   wobble   vibrato in cents                                 pan    how far the waves are spread, 0..1
 */
import { frequencyOf } from './notes.js';

const INSTRUMENTS = {
  bell: { waves: [['sine', 0, 1], ['sine', 3, 0.25, 1]], fm: { ratio: 3.5, depth: 2.4, seconds: 0.35 }, amp: [0.002, 0.9, 0.02, 0.4], filter: [9000, 4000, 0.5, 0.3], level: 0.3 },
  musicbox: { waves: [['sine', 0, 1], ['triangle', 0, 0.2, 2]], fm: { ratio: 5, depth: 0.9, seconds: 0.12 }, amp: [0.001, 1.1, 0.01, 0.5], filter: [8000, 5000, 0.5, 0.3], level: 0.34 },
  steel: { waves: [['sine', 0, 1], ['sine', 4, 0.5, 1], ['triangle', -4, 0.25, 2]], fm: { ratio: 2, depth: 1.1, seconds: 0.16 }, amp: [0.003, 0.5, 0.06, 0.18], filter: [6500, 2400, 0.3, 0.4], wobble: 7, level: 0.36 },
  super: { waves: [['sawtooth', -16, 0.4], ['sawtooth', -6, 0.5], ['sawtooth', 6, 0.5], ['sawtooth', 16, 0.4]], amp: [0.008, 0.3, 0.6, 0.12], filter: [6800, 2600, 0.25, 0.7], wobble: 9, pan: 0.6, level: 0.2 },
  chip: { waves: [['square', 0, 0.8], ['square', 7, 0.35, 1]], amp: [0.002, 0.16, 0.5, 0.05], filter: [7500, 5500, 0.1, 0.3], wobble: 11, level: 0.15 },
  brass: { waves: [['sawtooth', -7, 0.6], ['sawtooth', 7, 0.6], ['square', 0, 0.18, -1]], amp: [0.022, 0.25, 0.72, 0.09], filter: [900, 4300, 0.07, 0.8], wobble: 7, level: 0.24 },
  accordion: { waves: [['sawtooth', -13, 0.4], ['square', 0, 0.3], ['sawtooth', 13, 0.4]], amp: [0.028, 0.2, 0.8, 0.08], filter: [2300, 2900, 0.2, 0.5], wobble: 10, level: 0.21 },
  whistle: { waves: [['sine', 0, 1], ['triangle', 0, 0.22, 1]], amp: [0.03, 0.2, 0.85, 0.12], filter: [6000, 6000, 0.1, 0.3], wobble: 22, level: 0.3 },
  glass: { waves: [['triangle', -5, 0.6], ['triangle', 5, 0.6], ['sine', 0, 0.4, 1]], fm: { ratio: 2, depth: 0.7, seconds: 0.8 }, amp: [0.05, 0.8, 0.5, 0.5], filter: [3800, 2200, 0.7, 0.5], wobble: 12, pan: 0.5, level: 0.27 },
  scream: { waves: [['sawtooth', -9, 0.55], ['square', 9, 0.45]], amp: [0.004, 0.25, 0.65, 0.09], filter: [7600, 3300, 0.2, 2.4], wobble: 16, pan: 0.3, level: 0.2 },

  // the band: `twang`, `power` and `solo` are meant for a channel with an amplifier (see DRIVE in band.js)
  twang: { waves: [['sawtooth', -4, 0.6], ['triangle', 4, 0.6]], amp: [0.002, 0.34, 0.12, 0.12], filter: [6500, 2200, 0.16, 1.2], wobble: 14, pan: 0.3, level: 0.26 },
  power: { waves: [['sawtooth', -7, 0.6], ['sawtooth', 7, 0.6], ['sawtooth', 702, 0.45], ['square', 0, 0.3, -1]], amp: [0.003, 0.4, 0.55, 0.06], filter: [5200, 2600, 0.2, 0.7], level: 0.2 },
  solo: { waves: [['sawtooth', -5, 0.7], ['square', 5, 0.35]], amp: [0.006, 0.5, 0.75, 0.12], filter: [6200, 4200, 0.3, 1.4], wobble: 26, level: 0.2 },
  section: { waves: [['sawtooth', -12, 0.45], ['sawtooth', 0, 0.45], ['sawtooth', 12, 0.45]], amp: [0.014, 0.22, 0.6, 0.07], filter: [1100, 5600, 0.05, 1], pan: 0.7, level: 0.14 },
  strings: { waves: [['sawtooth', -11, 0.4], ['sawtooth', 0, 0.4], ['sawtooth', 11, 0.4]], amp: [0.05, 0.3, 0.8, 0.18], filter: [2600, 4600, 0.2, 0.5], wobble: 13, pan: 0.8, level: 0.13 },
  clav: { waves: [['square', 0, 0.6], ['sawtooth', 6, 0.35]], amp: [0.001, 0.09, 0.05, 0.03], filter: [5200, 900, 0.09, 5], level: 0.16 },
  slap: { waves: [['sawtooth', 0, 0.6], ['triangle', 0, 0.8], ['square', 0, 0.12, 1]], amp: [0.001, 0.13, 0.3, 0.04], filter: [5200, 520, 0.08, 3], level: 0.34 },
  tuba: { waves: [['sawtooth', -4, 0.45], ['triangle', 0, 1]], amp: [0.018, 0.2, 0.7, 0.06], filter: [700, 1500, 0.06, 1], level: 0.36 },
  trumpet: { waves: [['sawtooth', -4, 0.6], ['sawtooth', 4, 0.6]], amp: [0.016, 0.2, 0.75, 0.07], filter: [1500, 6200, 0.05, 1.2], wobble: 18, level: 0.2 },

  pluck: { waves: [['sawtooth', -5, 0.5], ['square', 5, 0.35]], amp: [0.002, 0.15, 0.03, 0.07], filter: [5200, 700, 0.12, 2.2], pan: 0.5, level: 0.2 },
  marimba: { waves: [['sine', 0, 1], ['sine', 0, 0.35, 2]], amp: [0.002, 0.2, 0.01, 0.08], filter: [5000, 1800, 0.15, 0.3], level: 0.3 },
  stab: { waves: [['sawtooth', -9, 0.45], ['sawtooth', 9, 0.45]], amp: [0.004, 0.16, 0.12, 0.08], filter: [4200, 900, 0.14, 1.4], pan: 0.5, level: 0.15 },
  organ: { waves: [['sine', 0, 1], ['sine', 0, 0.5, 1], ['triangle', 0, 0.22, 2]], amp: [0.006, 0.1, 0.75, 0.05], filter: [4500, 4500, 0.1, 0.3], level: 0.13 },
  guitar: { waves: [['triangle', 0, 0.8], ['sawtooth', 5, 0.35]], amp: [0.002, 0.11, 0.05, 0.05], filter: [4300, 1300, 0.08, 1], level: 0.2 },
  pad: { waves: [['sawtooth', -12, 0.35], ['sawtooth', 12, 0.35], ['triangle', 0, 0.35, -1]], amp: [0.25, 0.5, 0.8, 0.5], filter: [600, 1500, 1.4, 0.6], pan: 0.8, level: 0.085 },
  choir: { waves: [['triangle', -8, 0.6], ['sawtooth', 8, 0.15], ['sine', 0, 0.4, 1]], amp: [0.22, 0.4, 0.85, 0.5], filter: [1100, 1700, 0.8, 1.6], wobble: 14, pan: 0.7, level: 0.12 },

  bass: { waves: [['triangle', 0, 1], ['sawtooth', 0, 0.35], ['sine', 0, 0.5, -1]], amp: [0.004, 0.25, 0.5, 0.06], filter: [1900, 420, 0.16, 1.2], level: 0.34 },
  acid: { waves: [['sawtooth', 0, 0.9], ['sine', 0, 0.6, -1]], amp: [0.003, 0.18, 0.4, 0.05], filter: [2800, 260, 0.17, 7], level: 0.26 },
  growl: { waves: [['sawtooth', -14, 0.5], ['sawtooth', 14, 0.5], ['sine', 0, 0.7, -1]], amp: [0.006, 0.3, 0.7, 0.08], filter: [420, 1500, 0.2, 4], level: 0.26 },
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

export function playNote(context, output, name, { time, seconds, midi, loudness = 1, slideFrom = null }) {
  const { waves, fm, amp, filter: [from, to, sweep, resonance], wobble = 0, pan = 0, level } = INSTRUMENTS[name];
  const envelope = context.createGain();
  const filter = context.createBiquadFilter();
  const end = shape(envelope.gain, amp, time, seconds, level * loudness);
  filter.type = 'lowpass';
  filter.Q.value = resonance;
  filter.frequency.setValueAtTime(from, time);
  filter.frequency.exponentialRampToValueAtTime(to, time + sweep);
  filter.connect(envelope).connect(output);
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
  oscillators[0].addEventListener('ended', () => { filter.disconnect(); envelope.disconnect(); });
  if (fm) ring(context, oscillators, fm, frequency, time, end);
  if (wobble && seconds > 0.28) bendWaves(context, oscillators, wobble, time, end);
}

export const INSTRUMENT_NAMES = Object.keys(INSTRUMENTS);
