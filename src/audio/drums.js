/** Drums and noises: falling tones and filtered hiss. Each drum is (context, output, time, loudness). */
import { unplugAfter } from './synth.js';

const noises = new WeakMap(); // two seconds of white noise per context, shared by everything that hisses

function noiseOf(context) {
  if (!noises.has(context)) {
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    noises.set(context, buffer);
  }
  return noises.get(context);
}

export function hiss(context, output, { time, seconds, level, type = 'bandpass', from, to = from, q = 0.8, attack = 0.001 }) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = noiseOf(context);
  source.loop = true;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, time);
  filter.frequency.exponentialRampToValueAtTime(to, time + seconds);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(level, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + seconds);
  source.connect(filter).connect(gain).connect(output);
  source.start(time, Math.random());
  source.stop(time + seconds);
  unplugAfter(source, filter, gain);
}

/** A tone that slides from one pitch to another while it fades. */
export function slide(context, output, { time, seconds, level, from, to = from, type = 'sine', bend = seconds, attack = 0.004 }) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, time);
  oscillator.frequency.exponentialRampToValueAtTime(to, time + bend);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(level, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + seconds);
  oscillator.connect(gain).connect(output);
  oscillator.start(time);
  oscillator.stop(time + seconds + 0.01);
  unplugAfter(oscillator, gain);
}

/** Drums go through a small amplifier too: squeezed, warm and loud. */
function warm(context, output, drive) {
  const tube = context.createWaveShaper();
  tube.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * drive) / Math.tanh(drive));
  tube.connect(output);
  return tube;
}

/** How long each one rings; 0.4 for the rest. */
export const DRUM_SECONDS = { crash: 2, impact: 1.5, riser: 1.8, open: 0.3, snare: 0.42, tom: 0.45, ride: 0.6, boom: 1.6 };

const DRUMS = {
  kick(c, to, time, v) {
    const out = warm(c, to, 2.2);
    slide(c, out, { time, seconds: 0.36, level: 0.85 * v, from: 210, to: 47, bend: 0.075, attack: 0.001 });
    slide(c, out, { time, seconds: 0.08, level: 0.42 * v, from: 620, to: 95, type: 'triangle', attack: 0.001 }); // so small speakers have it too
    hiss(c, out, { time, seconds: 0.012, level: 0.55 * v, from: 4200 });
  },
  snare(c, to, time, v) {
    const out = warm(c, to, 2.4);
    hiss(c, out, { time, seconds: 0.24, level: 0.46 * v, type: 'highpass', from: 1500 });
    hiss(c, out, { time, seconds: 0.09, level: 0.4 * v, from: 3800, q: 0.7 });
    hiss(c, out, { time: time + 0.02, seconds: 0.36, level: 0.13 * v, from: 2200, q: 0.4 });                    // the room it stands in
    slide(c, out, { time, seconds: 0.15, level: 0.46 * v, from: 330, to: 178, bend: 0.04, type: 'triangle', attack: 0.001 });
    slide(c, out, { time, seconds: 0.08, level: 0.22 * v, from: 520, to: 340, type: 'triangle', attack: 0.001 });
  },
  ride(c, out, time, v) { hiss(c, out, { time, seconds: 0.5, level: 0.1 * v, type: 'highpass', from: 7600 }); for (const from of [3170, 4810, 6230]) slide(c, out, { time, seconds: 0.32, level: 0.022 * v, from, type: 'square', attack: 0.001 }); },
  boom(c, out, time, v) { slide(c, out, { time, seconds: 1.5, level: 0.8 * v, from: 92, to: 33, bend: 1.1, attack: 0.002 }); },
  clap(c, out, time, v) { for (const [late, strength] of [[0, 0.7], [0.011, 0.8], [0.023, 1]]) hiss(c, out, { time: time + late, seconds: 0.03 + strength * 0.11, level: 0.27 * v * strength, from: 1500, q: 1.1 }); },
  hat(c, out, time, v) { hiss(c, out, { time, seconds: 0.045, level: 0.2 * v, type: 'highpass', from: 8500 }); },
  open(c, out, time, v) { hiss(c, out, { time, seconds: 0.22, level: 0.17 * v, type: 'highpass', from: 7200 }); },
  shaker(c, out, time, v) { hiss(c, out, { time, seconds: 0.075, level: 0.1 * v, from: 6200, q: 1, attack: 0.022 }); },
  rim(c, out, time, v) { slide(c, out, { time, seconds: 0.05, level: 0.26 * v, from: 1750, to: 1500, type: 'triangle', attack: 0.001 }); },
  tom(c, to, time, v) { const out = warm(c, to, 2); slide(c, out, { time, seconds: 0.4, level: 0.62 * v, from: 235, to: 88, bend: 0.17, attack: 0.001 }); hiss(c, out, { time, seconds: 0.04, level: 0.24 * v, from: 2400 }); },
  cowbell(c, out, time, v) { for (const from of [562, 845]) slide(c, out, { time, seconds: 0.16, level: 0.08 * v, from, type: 'square', attack: 0.001 }); },
  crash(c, out, time, v) { hiss(c, out, { time, seconds: 1.9, level: 0.27 * v, type: 'highpass', from: 4600 }); hiss(c, out, { time, seconds: 0.5, level: 0.17 * v, from: 3000, q: 0.5 }); for (const from of [2140, 3310, 5120]) slide(c, out, { time, seconds: 1.1, level: 0.02 * v, from, type: 'square', attack: 0.001 }); },
  riser(c, out, time, v) { hiss(c, out, { time, seconds: 1.6, level: 0.2 * v, from: 300, to: 9000, q: 1.4, attack: 1.4 }); slide(c, out, { time, seconds: 1.6, level: 0.07 * v, from: 180, to: 1400, type: 'sawtooth', attack: 1.3 }); }, // here it comes
  impact(c, out, time, v) { slide(c, out, { time, seconds: 1.1, level: 0.6 * v, from: 130, to: 30, bend: 0.7, attack: 0.002 }); hiss(c, out, { time, seconds: 0.5, level: 0.24 * v, from: 1800, to: 200 }); },
  conga(c, out, time, v) { slide(c, out, { time, seconds: 0.15, level: 0.3 * v, from: 340, to: 235, bend: 0.05, type: 'triangle', attack: 0.001 }); },
  bongo(c, out, time, v) { slide(c, out, { time, seconds: 0.09, level: 0.27 * v, from: 560, to: 430, bend: 0.03, type: 'triangle', attack: 0.001 }); },
  tamb(c, out, time, v) { hiss(c, out, { time, seconds: 0.09, level: 0.15 * v, type: 'highpass', from: 9000 }); hiss(c, out, { time: time + 0.012, seconds: 0.05, level: 0.09 * v, from: 7000, q: 4 }); },
  timbale(c, out, time, v) { for (const from of [410, 655]) slide(c, out, { time, seconds: 0.14, level: 0.16 * v, from, to: from * 0.93, type: 'square', attack: 0.001 }); },
  drop(c, out, time, v) { slide(c, out, { time, seconds: 0.09, level: 0.2 * v, from: 520, to: 1500, attack: 0.003 }); }, // a drop of water
};

export const isDrum = (name) => name in DRUMS;
export const playDrum = (context, output, name, { time, loudness }) => DRUMS[name](context, output, time, loudness);

/** A long breath in, from dark to bright: played live, because it lasts as long as the build-up. */
export function sweep(context, output, { time, seconds, level = 0.16 }) {
  hiss(context, output, { time, seconds, level, from: 260, to: 9500, q: 1.3, attack: seconds * 0.92 });
  slide(context, output, { time, seconds, level: level * 0.32, from: 110, to: 880, type: 'sawtooth', attack: seconds * 0.9 });
}
