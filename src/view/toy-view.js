/** The plastic toy around the tank: its case (drawn once), and the three buttons that really go in when you press them. */
import { approach } from '../rules/maths.js';
import { rgb } from './colors.js';
import { Copies, COVER, drawCover, Layer, Picture, Program } from './gl/kit.js';
import { BUTTONS, TOY } from './layout.js';
import { makeCanvas } from './paint.js';
import { powerColor, powerPicture } from './power-look.js';
import { BUTTON, BUTTON_VERTEX, CASE } from './shaders/toy.js';

const MARGIN = 0.25;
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
  #gl; #case; #button; #copies; #icons = new Map(); #layer = null; #press = { left: 0, right: 0, power: 0 }; #toy; #name; #sticker = null;

  constructor(gl, { name, toy }) {
    this.#gl = gl;
    this.#name = name;
    this.#toy = toy;
    this.#case = new Program(gl, COVER, CASE);
    this.#button = new Program(gl, BUTTON_VERTEX, BUTTON);
    this.#copies = new Copies(gl, { rows: [4, 4, 4], most: 3 });
  }

  /** Puts the toy into another case. */
  wear(toy, layout) {
    this.#toy = toy;
    this.#sticker?.free();
    this.#sticker = null;
    this.resize(layout);
  }

  resize(layout) {
    const gl = this.#gl;
    const { pixelsPerUnit } = layout;
    const from = [TOY.left - MARGIN, TOY.bottom - MARGIN];
    const to = [TOY.right + MARGIN, TOY.top + MARGIN];
    this.#layer?.free();
    this.#layer = new Layer(gl, (to[0] - from[0]) * pixelsPerUnit, (to[1] - from[1]) * pixelsPerUnit);
    this.#sticker ??= new Picture(gl, stickerPicture(this.#name, this.#toy.letters));
    this.#layer.begin();
    gl.disable(gl.BLEND);
    this.#case.use({ uFrom: from, uTo: to, uCase: rgb(this.#toy.case), uCaseDark: rgb(this.#toy.dark), uTrim: rgb(this.#toy.trim), uSticker: this.#sticker, uTilt: [0, 0] });
    drawCover(gl);
    const [sx, sy, ox, oy] = layout.canvasView;
    const spot = (x, y) => [(x * sx + ox + 1) / 2, (y * sy + oy + 1) / 2];
    const [x0, y0] = spot(...from);
    const [x1, y1] = spot(...to);
    this.spot = [x0, y0, x1 - x0, y1 - y0];
  }

  get layer() { return this.#layer; }

  /** @param down { left, right, power }: which buttons a finger is on */
  step(seconds, down, bellows) {
    for (const name of ['left', 'right', 'power']) {
      const goal = down[name] ? 1 : name === 'power' ? 0 : 0.55 * (1 - bellows[name]);
      this.#press[name] = approach(this.#press[name], goal, goal > this.#press[name] ? 60 : 13, seconds);
    }
  }

  drawButtons(uniforms, { power, active, seconds }) {
    const id = power ?? active?.id ?? null;
    const color = id ? rgb(powerColor(id)) : OFF;
    const add = (name, tint, charge, look) => this.#copies.add(BUTTONS[name].x, BUTTONS[name].y, BUTTONS[name].radius, this.#press[name], ...tint, charge, ...look, 0, 0);
    const rubber = rgb(this.#toy.buttons);
    add('left', rubber, 1, [0, 0]);
    add('right', rubber, 1, [0, 0]);
    add('power', color, active ? active.left / active.seconds : power ? 1 : 0, [1, power ? 1 : active ? 0.6 : 0]);
    this.#button.use({ ...uniforms, uTime: seconds, uIcon: this.#icon(id) });
    this.#copies.draw();
  }

  #icon(id) {
    if (!this.#icons.has(id)) this.#icons.set(id, new Picture(this.#gl, powerPicture(id, 256)));
    return this.#icons.get(id);
  }
}
