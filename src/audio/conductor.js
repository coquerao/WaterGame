/** Keeps time: gives out the notes a little before they sound, goes round when the song ends, and can hurry up or change key at any moment. */
const LOOK_AHEAD = 0.2;        // seconds of music prepared in advance
const LATE = 0.05;

export class Conductor {
  transpose = 0;
  #context; #song; #onNote; #next = 0; #rounds = 0; #anchor; #secondsPerBeat; #hurry = 1;

  /** @param onNote (note, time, { transpose, secondsPerBeat }) */
  constructor(context, song, onNote) {
    this.#context = context;
    this.#song = song;
    this.#onNote = onNote;
    this.#secondsPerBeat = 60 / song.bpm;
    this.#anchor = { beat: 0, time: context.currentTime + 0.08 };
  }

  get secondsPerBeat() { return this.#secondsPerBeat; }

  /** The beat that is heard now. */
  get beat() {
    const latency = this.#context.outputLatency || this.#context.baseLatency || 0;
    return Math.max(0, this.#anchor.beat + (this.#context.currentTime - latency - this.#anchor.time) / this.#secondsPerBeat);
  }

  /** Goes to another place in the song, at once. @param wait seconds until it sounds */
  jumpTo(beat, wait = 0.03) {
    this.#anchor = { beat, time: this.#context.currentTime + wait };
    this.#rounds = 0;
    this.#next = Math.max(0, this.#song.notes.findIndex((note) => note.beat >= beat));
  }

  get chord() { return this.#song.chordAt(this.beat); }

  /** @param hurry 1 = as written, 1.1 = a little faster */
  set hurry(hurry) {
    if (hurry === this.#hurry) return;
    const time = this.#context.currentTime + LOOK_AHEAD; // what is already given out stays as it is
    this.#anchor = { beat: this.#anchor.beat + (time - this.#anchor.time) / this.#secondsPerBeat, time };
    this.#hurry = hurry;
    this.#secondsPerBeat = 60 / (this.#song.bpm * hurry);
  }

  /** Call this often: at least five times a second. */
  tick() {
    const { notes, beats } = this.#song;
    const now = this.#context.currentTime;
    for (;;) {
      const note = notes[this.#next];
      const time = this.#anchor.time + (note.beat + this.#rounds * beats - this.#anchor.beat) * this.#secondsPerBeat;
      if (time > now + LOOK_AHEAD) return;
      if (time > now - LATE) this.#onNote(note, Math.max(time, now), this);
      if (++this.#next < notes.length) continue;
      this.#next = 0;
      this.#rounds++;
    }
  }
}
