/** The plastic toy around the tank: its case (drawn once), and the three buttons that really go in when you press them. */
import { HIGH, LEFT, TOP, WIDE } from './cases/kit.js';
import { paintCase } from './cases/index.js';
import { approach } from '../rules/maths.js';
import { rgb } from './colors.js';
import { Copies, COVER, drawCover, Layer, Picture, Program } from './gl/kit.js';
import { Lamps, moodOf } from './lamps.js';
import { BUTTONS } from './layout.js';
import { makeCanvas } from './paint.js';
import { powerColor, powerPicture } from './power-look.js';
import { BUTTON, BUTTON_VERTEX, CASE } from './shaders/toy.js';

const SWAP_SECONDS = 0.7;
const OFF = [0.42, 0.45, 0.55];

function stickerPicture(name, color) {
  const { canvas, ctx } = makeCanvas(744, 156);
  ctx.font = '104px "Titan One"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16;
  ctx.strokeStyle = 'rgb(0 0 0 / .32)';
  ctx.strokeText(name.toUpperCase(), 372, 84, 700);
  ctx.fillStyle = color;
  ctx.fillText(name.toUpperCase(), 372, 80, 700);
  return canvas;
}

export class ToyView {
  #gl; #case; #button; #copies; #icons = new Map(); #layer = null; #before = null; #swap = 1; #art = null; #lamps; #press = { left: 0, right: 0, power: 0 }; #shock = { left: 0, right: 0 }; #charge = { left: 0, right: 0 }; #wasDown = {}; #toy; #name; #sticker = null;

  constructor(gl, { name, toy }) {
    this.#gl = gl;
    this.#name = name;
    this.#toy = toy;
    this.#case = new Program(gl, COVER, CASE);
    this.#button = new Program(gl, BUTTON_VERTEX, BUTTON);
    this.#copies = new Copies(gl, { rows: [4, 4, 4], most: 3 });
    this.#lamps = new Lamps(gl);
  }

  /** Puts the toy into another case: a beam of light sweeps over it and leaves the new one behind. */
  wear(toy, layout) {
    if (toy === this.#toy) return;
    this.#toy = toy;
    for (const picture of [this.#sticker, this.#art]) picture?.free();
    this.#sticker = this.#art = null;
    this.#before?.free();
    this.#before = this.#layer;
    this.#layer = null;
    this.#swap = 0;
    this.#print(layout);
  }

  resize(layout) {
    this.#before?.free();
    this.#before = null;
    this.#swap = 1;
    this.#layer?.free();
    this.#print(layout);
  }

  #print(layout) {
    const gl = this.#gl;
    const { pixelsPerUnit } = layout;
    const { left, right, bottom, top } = layout.body;
    const [from, to] = [[left, bottom], [right, top]];
    this.#layer = new Layer(gl, (to[0] - from[0]) * pixelsPerUnit, (to[1] - from[1]) * pixelsPerUnit);
    this.#sticker ??= new Picture(gl, stickerPicture(this.#name, this.#toy.letters));
    this.#art ??= new Picture(gl, paintCase(this.#toy.id));
    this.#layer.begin();
    gl.disable(gl.BLEND);
    this.#case.use({
      uFrom: from, uTo: to, uCase: rgb(this.#toy.case), uCaseDark: rgb(this.#toy.dark), uTrim: rgb(this.#toy.trim), uChrome: this.#toy.chrome ? 1 : 0, uBody: [0, (bottom + top) / 2, right, (top - bottom) / 2], uCorner: layout.isFull ? 0.05 : this.#toy.corners[0],
      uArt: this.#art, uArtSpot: [LEFT, -(TOP + HIGH), WIDE, HIGH], uSticker: this.#sticker, uTilt: [0, 0],
    });
    drawCover(gl);
    const [sx, sy, ox, oy] = layout.canvasView;
    const spot = (x, y) => [(x * sx + ox + 1) / 2, (y * sy + oy + 1) / 2];
    const [x0, y0] = spot(...from);
    const [x1, y1] = spot(...to);
    this.spot = [x0, y0, x1 - x0, y1 - y0];
  }

  /** The colours of the two big buttons, and so of the two cannons. */
  get colors() { return this.#toy.buttons; }

  /** For the last step of the picture. */
  get uniforms() { return { uCaseLayer: this.#layer, uCaseBefore: this.#before ?? this.#layer, uCaseSpot: this.spot, uSwap: this.#swap }; }

  /** @param down { left, right, power }: which buttons a finger is on @param round.charge how much each one holds back */
  step(seconds, down, { water: { bellows }, charge }) {
    this.#swap = Math.min(1, this.#swap + seconds / SWAP_SECONDS);
    for (const name of ['left', 'right']) {
      const isFired = (down[name] && !this.#wasDown[name]) || (!charge[name] && this.#charge[name] > 0.3) || bellows[name] < 0.1;
      this.#shock[name] = isFired ? 1 : Math.max(0, this.#shock[name] - seconds / 0.3);
      this.#charge[name] = charge[name];
      this.#wasDown[name] = down[name];
    }
    for (const name of ['left', 'right', 'power']) {
      const goal = down[name] ? 1 : name === 'power' ? 0 : 0.55 * (1 - bellows[name]);
      this.#press[name] = approach(this.#press[name], goal, goal > this.#press[name] ? 60 : 13, seconds);
    }
  }

  drawLights(uniforms, round, { seconds, beat, hit }) {
    this.#lamps.draw(uniforms, { mood: moodOf(round, hit), colors: this.#toy.lamps, seconds, beat });
  }

  drawButtons(uniforms, { power, active, seconds, beat }) {
    const id = power ?? active?.id ?? null;
    const color = id ? rgb(powerColor(id)) : OFF;
    const add = (name, tint, charge, look) => {
      const shiver = this.#charge[name] ? this.#charge[name] ** 2 * 0.05 : 0;
      const swell = 1 + (this.#shock[name] ?? 0) ** 2 * 0.05;
      this.#copies.add(BUTTONS[name].x + Math.sin(seconds * 90) * shiver, BUTTONS[name].y + Math.cos(seconds * 77) * shiver, BUTTONS[name].radius * swell, this.#press[name], ...tint, charge, ...look);
    };
    for (const [i, name] of ['left', 'right'].entries()) add(name, rgb(this.#toy.buttons[i]), this.#charge[name], [0, 0, this.#shock[name], this.#shock[name] ** 3]);
    add('power', color, active ? active.left / active.seconds : power ? 1 : 0, [1, power ? 1 : active ? 0.6 : 0, 0, 0]);
    this.#button.use({ ...uniforms, uTime: seconds % 600, uBeat: beat, uIcon: this.#icon(id) });
    this.#copies.draw();
  }

  #icon(id) {
    if (!this.#icons.has(id)) this.#icons.set(id, new Picture(this.#gl, powerPicture(id, 256)));
    return this.#icons.get(id);
  }
}
