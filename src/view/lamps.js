/** The light bulbs around the glass. They chase each other, dance to the music and go wild when you do: the pinball in the toy. */
import { rainbow, rgb } from './colors.js';
import { Copies, Program } from './gl/kit.js';
import { TANK } from '../rules/tuning.js';

const SIDE = 5.2;
const SIZE = 0.125;
const [LOW, HIGH, SIDES] = [0.75, 14.75, 15];
const [TOP_ROW, BOTTOM_ROW, ROW] = [15.68, -0.22, 10];

/** Once around the glass, clockwise from the lower left. */
const SPOTS = [
  ...Array.from({ length: SIDES }, (_, i) => [-SIDE, LOW + (i / (SIDES - 1)) * (HIGH - LOW)]),
  ...Array.from({ length: ROW }, (_, i) => [-4.4 + (i / (ROW - 1)) * 8.8, TOP_ROW]),
  ...Array.from({ length: SIDES }, (_, i) => [SIDE, HIGH - (i / (SIDES - 1)) * (HIGH - LOW)]),
  ...Array.from({ length: ROW }, (_, i) => [4.4 - (i / (ROW - 1)) * 8.8, BOTTOM_ROW]),
];

/** How bright lamp i is, 0..1. Each mood is a pattern. */
const MOODS = {
  calm: (i, { seconds }) => ((i - Math.floor(seconds * 7) + 6000) % 5 === 0 ? 1 : 0.16),
  play: (i, { seconds, beat }) => Math.max((i - Math.floor(seconds * 12) + 6000) % 5 < 2 ? 0.85 : 0.12, beat * 0.5),
  hit: (i, { seconds }) => ((i + Math.floor(seconds * 16)) % 2 ? 1 : 0.1),
  fever: (i, { seconds }) => 0.55 + 0.45 * Math.sin(seconds * 9 + i * 0.7),
  jackpot: (i, { seconds }) => ((i - Math.floor(seconds * 26) + 6000) % 6 < 3 ? 1 : 0.1),
  boss: (i, { beat }) => (i % 2 ? beat : 1 - beat),
  last: (i, { seconds }) => (SPOTS[i][1] < (seconds * 26) % (TANK.top + 4) ? 1 : 0.1),
};

export const LAMP_VERTEX = `
  layout(location = 0) in vec4 aPlace;
  layout(location = 1) in vec4 aColor;
  uniform vec4 uView;
  out vec2 at; out vec4 tint;
  void main() {
    at = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 3.2;
    tint = aColor;
    gl_Position = vec4((aPlace.xy + at * aPlace.z) * uView.xy + uView.zw, 0.0, 1.0);
  }`;

export const LAMP = `
  in vec2 at; in vec4 tint; out vec4 color;
  void main() {
    float d = length(at), on = tint.a;
    float bulb = smoothstep(1.0, 0.86, d), socket = smoothstep(1.32, 1.18, d);
    vec3 glass = tint.rgb * (0.28 + 0.9 * on) + vec3(1.0, 0.97, 0.9) * on * smoothstep(0.75, 0.0, d) * 0.8;
    glass += 0.55 * smoothstep(0.3, 0.1, length(at - vec2(-0.32, 0.36)));
    vec3 metal = vec3(0.75, 0.78, 0.84) * (0.55 + 0.45 * at.y / 1.3);
    vec4 c = vec4(mix(metal, glass, bulb), 1.0) * socket;
    float halo = pow(max(0.0, 1.0 - d / 3.2), 2.4) * on * 0.85;
    color = vec4(c.rgb + tint.rgb * halo * (1.0 - bulb), c.a);
  }`;

export class Lamps {
  #copies; #program;

  constructor(gl) {
    this.#program = new Program(gl, LAMP_VERTEX, LAMP);
    this.#copies = new Copies(gl, { rows: [4, 4], most: SPOTS.length });
  }

  /** @param colors of the bulbs, one after the other */
  draw(uniforms, { mood, colors, seconds, beat }) {
    SPOTS.forEach(([x, y], i) => {
      const color = mood === 'fever' || mood === 'jackpot' ? rainbow(seconds * 0.6 + i / SPOTS.length * 3) : rgb(colors[i % colors.length]);
      this.#copies.add(x, y, SIZE, 0, ...color, MOODS[mood](i, { seconds, beat }));
    });
    this.#program.use(uniforms);
    this.#copies.draw();
  }
}

/** What the lamps should do now. @param hit 0..1: how fresh the last blow is */
export function moodOf(round, hit) {
  if (round.score.inFever) return 'fever';
  if (round.table.isLit) return 'jackpot';
  if (round.drama > 0.2 || round.phase === 'won') return 'last';
  if (hit > 0.12) return 'hit';
  if (round.boss?.isAngry) return 'boss';
  return round.isPlaying && !round.isZen ? 'play' : 'calm';
}
