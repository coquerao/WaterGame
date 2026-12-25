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

const DRUMS = {
  kick(c, out, time, v) {
    slide(c, out, { time, seconds: 0.3, level: 0.78 * v, from: 185, to: 46, bend: 0.08, attack: 0.001 });
    slide(c, out, { time, seconds: 0.07, level: 0.34 * v, from: 460, to: 95, type: 'triangle', attack: 0.001 }); // so small speakers have it too
    hiss(c, out, { time, seconds: 0.016, level: 0.3 * v, from: 3600 });
  },
  snare(c, out, time, v) {
    hiss(c, out, { time, seconds: 0.18, level: 0.42 * v, type: 'highpass', from: 1700 });
    slide(c, out, { time, seconds: 0.11, level: 0.3 * v, from: 255, to: 172, type: 'triangle' });
  },
  clap(c, out, time, v) { for (const [late, strength] of [[0, 0.7], [0.011, 0.8], [0.023, 1]]) hiss(c, out, { time: time + late, seconds: 0.03 + strength * 0.11, level: 0.27 * v * strength, from: 1500, q: 1.1 }); },
  hat(c, out, time, v) { hiss(c, out, { time, seconds: 0.045, level: 0.2 * v, type: 'highpass', from: 8500 }); },
  open(c, out, time, v) { hiss(c, out, { time, seconds: 0.22, level: 0.17 * v, type: 'highpass', from: 7200 }); },
  shaker(c, out, time, v) { hiss(c, out, { time, seconds: 0.075, level: 0.1 * v, from: 6200, q: 1, attack: 0.022 }); },
  rim(c, out, time, v) { slide(c, out, { time, seconds: 0.05, level: 0.26 * v, from: 1750, to: 1500, type: 'triangle', attack: 0.001 }); },
  tom(c, out, time, v) { slide(c, out, { time, seconds: 0.26, level: 0.42 * v, from: 210, to: 92, bend: 0.2, attack: 0.001 }); },
  cowbell(c, out, time, v) { for (const from of [562, 845]) slide(c, out, { time, seconds: 0.16, level: 0.08 * v, from, type: 'square', attack: 0.001 }); },
  crash(c, out, time, v) { hiss(c, out, { time, seconds: 1.7, level: 0.24 * v, type: 'highpass', from: 5200 }); },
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
