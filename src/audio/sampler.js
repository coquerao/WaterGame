/**
 * Big sounds for small phones. Every note of the band is painted once, in peace, with as many oscillators as it likes, and then only played back.
 * So a lead can be seven saws wide and a drum can go through three layers and an amplifier, and the phone hardly notices.
 */
import { DRUM_SECONDS, playDrum } from './drums.js';
import { INSTRUMENTS, playNote } from './synth.js';

const ZONE = 3;                // semitones: neighbours share one recording
const NOTE_SECONDS = 0.8;      // unless the instrument says `long`
const GAP = 0.35;              // silence between two recordings on one tape
const EARLY = 0.004;

const zoneOf = (midi) => Math.round(midi / ZONE) * ZONE;

export class Sampler {
  #rate; #tapes = new Map(); #asked = new Map();

  /** @param rate samples per second of the context that will play them */
  constructor(rate) { this.#rate = rate; }

  /** Records whatever these notes need and is not on tape yet. */
  prepare(notes) {
    const wanted = new Map();
    for (const { drum, instrument, midi } of notes) {
      const key = drum ? `drum ${drum}` : `${instrument} ${zoneOf(midi)}`;
      if (this.#asked.has(key)) continue;
      const tape = drum ? 'drums' : instrument;
      if (!wanted.has(tape)) wanted.set(tape, new Map());
      wanted.get(tape).set(key, drum ?? zoneOf(midi));
    }
    for (const [name, takes] of wanted) {
      const recording = this.#record(name, takes);
      for (const key of takes.keys()) this.#asked.set(key, recording);
    }
    return Promise.all(notes.map(({ drum, instrument, midi }) => this.#asked.get(drum ? `drum ${drum}` : `${instrument} ${zoneOf(midi)}`)));
  }

  async #record(name, takes) {
    const isDrums = name === 'drums';
    const long = ([, what]) => (isDrums ? DRUM_SECONDS[what] ?? 0.4 : INSTRUMENTS[name].long ?? NOTE_SECONDS);
    const list = [...takes];
    const starts = [];
    let end = EARLY;
    for (const take of list) { starts.push(end); end += long(take) + GAP; }
    const context = new OfflineAudioContext(2, Math.ceil(end * this.#rate), this.#rate);
    list.forEach(([, what], i) => {
      if (isDrums) playDrum(context, context.destination, what, { time: starts[i], loudness: 1 });
      else playNote(context, context.destination, name, { time: starts[i], seconds: long(list[i]), midi: what });
    });
    const tape = await context.startRendering();
    list.forEach(([key], i) => this.#tapes.set(key, { tape, start: starts[i], seconds: long(list[i]) }));
  }

  /** @returns false when it is not recorded yet */
  playNote(context, output, name, { time, seconds, midi, loudness }) {
    const zone = [0, -ZONE, ZONE].map((step) => zoneOf(midi) + step).find((near) => this.#tapes.has(`${name} ${near}`)); // fever plays higher than anybody recorded
    if (zone === undefined) return false;
    const take = this.#tapes.get(`${name} ${zone}`);
    const { amp: [, , , release] } = INSTRUMENTS[name];
    const rate = 2 ** ((midi - zone) / 12);
    this.#play(context, output, take, { time, rate, loudness, seconds: Math.min(seconds, take.seconds / rate), release });
    return true;
  }

  playDrum(context, output, drum, { time, loudness }) {
    const take = this.#tapes.get(`drum ${drum}`);
    if (!take) return false;
    this.#play(context, output, take, { time, rate: 1, loudness, seconds: take.seconds, release: 0.02 });
    return true;
  }

  #play(context, output, { tape, start }, { time, rate, loudness, seconds, release }) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = tape;
    source.playbackRate.value = rate;
    gain.gain.setValueAtTime(loudness, time);
    gain.gain.setTargetAtTime(0, time + seconds, release / 3);
    source.connect(gain).connect(output);
    source.start(time, start, (seconds + Math.min(release * 1.6, GAP * 0.8)) * rate);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
  }
}
