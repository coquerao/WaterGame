/** The one door to all sound. The rest of the game only talks to this class. */
import { arrange, LAYERS } from './arranger.js';
import { Conductor } from './conductor.js';
import { isDrum, playDrum, hiss, slide } from './drums.js';
import { EFFECTS } from './effects.js';
import { chordTones } from './notes.js';
import { Studio } from './studio.js';
import { playNote } from './synth.js';

const TICK = 60;                                  // milliseconds
const LAYER_LEVEL = [1, 1, 1, 0.8];
const SILENT = 0.001;
const HIGH = [69, 105];
const HOME_CHORD = [72, 76, 79, 84, 88, 91];      // when no music plays
const DUCKED = new Set(['pad', 'comp', 'arp', 'bass']);
const DRIVE = { guitar: 7, solo: 9 };
const LOUD = { drums: 1.18, bass: 1.1, lead: 1.1, solo: 0.8, guitar: 0.62, hits: 0.95 };
const ROOM = { pad: 0.35, arp: 0.3, lead: 0.24, second: 0.24, comp: 0.14, bass: 0.02, drums: 0.07, guitar: 0.13, solo: 0.28, riff: 0.12, hits: 0.2 };
const AT_ONCE = 0.03;                             // the same sound twice within this time is only noise

export class Band {
  #context; #studio; #conductor = null; #parts = null; #songs; #arranged = new Map(); #name = null; #intensity = 2; #last = new Map(); #isWild = false;

  /** @param songs name -> song data @param context a real one, or an OfflineAudioContext for videos */
  constructor(songs, context = new AudioContext({ latencyHint: 'interactive' })) {
    if (globalThis.navigator?.audioSession) navigator.audioSession.type = 'playback'; // iPhones: play even when set to silent
    this.#songs = songs;
    this.#context = context;
    this.#studio = new Studio(context);
    if (!this.isOffline) setInterval(() => this.tick(), TICK);
  }

  get isOffline() { return this.#context instanceof OfflineAudioContext; }
  get isAwake() { return this.#context.state === 'running'; }
  /** Browsers only allow sound after a tap: call this from every one. */
  wake() { if (!this.isAwake) this.#context.resume().catch(() => {}); }
  sleep() { this.#context.suspend().catch(() => {}); }
  tick() { if (this.isOffline || this.isAwake) this.#conductor?.tick(); }

  set volumes(volumes) { this.#studio.volumes = volumes; }

  /** 1 on the beat, falling to 0 before the next one: for everything that dances. */
  get pulse() { return this.#conductor ? (1 - (this.#conductor.beat % 1)) ** 2 : 0; }

  /** Melts from the music before into this song. Playing the same song again changes nothing. */
  play(name, { fade = 0.6 } = {}) {
    if (name === this.#name) return;
    this.stop(fade);
    if (!this.#arranged.has(name)) this.#arranged.set(name, arrange(this.#songs[name]));
    this.#name = name;
    this.#isWild = false;
    const parts = this.#parts = new Map();
    this.#conductor = new Conductor(this.#context, this.#arranged.get(name), (note, time, timing) => this.#perform(parts, note, time, timing));
  }

  stop(fade = 0.4) {
    if (!this.#parts) return;
    const parts = [...this.#parts.values()];
    for (const part of parts) part.fadeTo(0, fade);
    if (!this.isOffline) setTimeout(() => { for (const part of parts) part.close(); }, fade * 1000 + 1500);
    this.#parts = this.#conductor = this.#name = null;
  }

  /** How many layers of the band play: 0 (only the dreamy ones) to 3 (everybody). */
  set intensity(intensity) {
    if (intensity === this.#intensity) return;
    this.#intensity = intensity;
    this.#parts?.forEach((part, key) => part.fadeTo(this.#levelOf(key), 0.5));
  }

  /** Fever: faster, higher, everybody plays. */
  set isWild(isWild) {
    if (!this.#conductor || isWild === this.#isWild) return;
    this.#isWild = isWild;
    this.#conductor.hurry = isWild ? 1.08 : 1;
    this.#conductor.transpose = isWild ? 2 : 0;
    this.#parts.forEach((part, key) => part.fadeTo(this.#levelOf(key), 0.3));
  }

  submerge(depth, seconds) { this.#studio.submerge(depth, seconds); }

  effect(name, options = {}) {
    const time = this.#context.currentTime;
    if (time - (this.#last.get(name) ?? -1) < AT_ONCE) return;
    this.#last.set(name, time);
    EFFECTS[name](this.#kit(time), options);
  }

  #levelOf(key) {
    const layer = Number(key[0]);
    return layer <= (this.#isWild ? LAYERS : this.#intensity) ? LAYER_LEVEL[layer] * (LOUD[key.slice(1)] ?? 1) : 0;
  }

  #kit(time) {
    const { effects } = this.#studio;
    const at = ({ late = 0, ...rest }) => ({ ...rest, time: time + late });
    const shift = this.#conductor?.transpose ?? 0;
    const chord = this.#conductor?.chord;
    return {
      time,
      note: (name, options) => playNote(this.#context, effects, name, at(options)),
      slide: (options) => slide(this.#context, effects, at(options)),
      hiss: (options) => hiss(this.#context, effects, at(options)),
      tones: chord ? chordTones(chord, ...HIGH).map((midi) => midi + shift) : [...HOME_CHORD, 96, 100, 103, 108],
      home: HOME_CHORD,
    };
  }

  #perform(parts, note, time, { transpose, secondsPerBeat }) {
    const group = note.drum ? 'drums' : note.part;
    const key = `${note.layer}${group}`;
    const level = this.#levelOf(key);
    if (!parts.has(key)) parts.set(key, this.#studio.channel({ level, room: ROOM[group], ducks: DUCKED.has(group), drive: DRIVE[group] }));
    const { node } = parts.get(key);
    if (note.drum === 'kick' && level) this.#studio.duck(time, secondsPerBeat * 0.7);
    if (!level && node.gain.value < SILENT) return; // nobody would hear it
    if (isDrum(note.drum)) playDrum(this.#context, node, note.drum, { time, loudness: note.loudness });
    else playNote(this.#context, node, note.instrument, { time, seconds: note.beats * secondsPerBeat, midi: note.midi + transpose, loudness: note.loudness });
  }
}

export const EFFECT_NAMES = Object.keys(EFFECTS);
