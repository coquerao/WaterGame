/** The mixing desk: a room with echo, a compressor against distortion, and a big soft filter to put the music under water. */
const ROOM_SECONDS = 1.9;
const OPEN = 19000;
const MUFFLED = 420;
const MUSIC = 0.47;

function roomSound(context) {
  const length = Math.round(context.sampleRate * ROOM_SECONDS);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (const channel of [0, 1]) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.4;
  }
  return buffer;
}

export class Studio {
  #context; #volume; #room; #filter; #pump; #dip;
  music; effects;

  constructor(context) {
    this.#context = context;
    const gain = (value, to) => {
      const node = context.createGain();
      node.gain.value = value;
      if (to) node.connect(to);
      return node;
    };
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.knee.value = 8;
    limiter.ratio.value = 7;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.17;
    limiter.connect(gain(0.92, context.destination));
    this.#volume = gain(1, limiter);
    this.#room = context.createConvolver();
    this.#room.buffer = roomSound(context);
    this.#room.connect(gain(0.9, this.#volume));

    this.music = gain(MUSIC, this.#volume);
    this.effects = gain(0.95, this.#volume);
    this.effects.connect(gain(0.17, this.#room));
    this.#filter = context.createBiquadFilter();
    this.#filter.type = 'lowpass';
    this.#filter.frequency.value = OPEN;
    const light = context.createBiquadFilter(); // small loudspeakers live from what is above 2 kHz
    light.type = 'highshelf';
    light.frequency.value = 2200;
    light.gain.value = 3.5;
    this.#dip = gain(1, this.music);
    this.#filter.connect(light).connect(this.#dip);
    this.#pump = gain(1, this.#filter);
  }

  /** Somewhere to play into. @param ducks whether it makes room for the kick drum @param drive more than 0: through a guitar amplifier */
  channel({ level = 1, room = 0.15, ducks = false, drive = 0 } = {}) {
    const context = this.#context;
    const node = context.createGain();
    const send = context.createGain();
    node.gain.value = level;
    send.gain.value = room;
    const end = drive ? this.#amplifier(node, drive) : node;
    end.connect(ducks ? this.#pump : this.#filter);
    end.connect(send).connect(this.#room);
    return {
      node,
      fadeTo: (value, seconds) => node.gain.setTargetAtTime(value, context.currentTime, seconds / 3),
      close: () => { node.disconnect(); send.disconnect(); },
    };
  }

  /** A guitar amplifier: squeezes the sound until it growls, then lets a loudspeaker take off the sharp edges. */
  #amplifier(input, drive) {
    const context = this.#context;
    const tube = context.createWaveShaper();
    tube.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * drive) * 0.42);
    tube.oversample = '2x';
    const speaker = context.createBiquadFilter();
    speaker.type = 'lowpass';
    speaker.frequency.value = 4300;
    const body = context.createBiquadFilter();
    body.type = 'highpass';
    body.frequency.value = 95;
    input.connect(tube).connect(speaker).connect(body);
    return body;
  }

  /** The kick drum pushes the rest of the band away for a moment: that is what makes it pump. */
  duck(time, seconds) {
    this.#pump.gain.setTargetAtTime(0.5, time, 0.006);
    this.#pump.gain.setTargetAtTime(1, time + 0.05, seconds / 3);
  }

  /** Something enormous happens: the whole band makes room for it. */
  bow(time, seconds) {
    this.#dip.gain.setTargetAtTime(0.3, time, 0.008);
    this.#dip.gain.setTargetAtTime(1, time + seconds * 0.5, seconds / 3);
  }

  /** @param depth 0 = in the open air, 1 = deep under water */
  submerge(depth, seconds = 0.35) {
    this.#filter.frequency.setTargetAtTime(OPEN * (MUFFLED / OPEN) ** depth, this.#context.currentTime, seconds / 3);
  }

  set volumes({ music, effects }) {
    this.music.gain.setTargetAtTime(MUSIC * music ** 2, this.#context.currentTime, 0.04);
    this.effects.gain.setTargetAtTime(0.95 * effects ** 2, this.#context.currentTime, 0.04);
  }
}
