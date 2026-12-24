/** Every painted part, once, on one big sheet, so the graphics card can stamp them all in one go. */
import { Picture } from './gl/kit.js';
import { makeCanvas } from './paint.js';

const SIZE = 2048;
const GAP = 6;

export class Atlas {
  #parts = new Map(); #canvas; #ctx; #x = GAP; #y = GAP; #rowHeight = 0; #unit;

  /** @param unit pixels per tank unit */
  constructor(unit = 80) {
    this.#unit = unit;
    ({ canvas: this.#canvas, ctx: this.#ctx } = makeCanvas(SIZE, SIZE));
  }

  /** @param box [left, top, width, height] in units, y down; (0, 0) is where the part turns @param paint (ctx) */
  add(name, [left, top, width, height], paint, detail = 1) {
    const unit = this.#unit * detail;
    const w = Math.ceil(width * unit);
    const h = Math.ceil(height * unit);
    if (this.#x + w + GAP > SIZE) {
      this.#x = GAP;
      this.#y += this.#rowHeight + GAP;
      this.#rowHeight = 0;
    }
    if (this.#y + h > SIZE) throw new Error(`The atlas is full: no room for ${name}`);
    const ctx = this.#ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.#x, this.#y, w, h);
    ctx.clip();
    ctx.translate(this.#x - left * unit, this.#y - top * unit);
    ctx.scale(unit, unit);
    paint(ctx);
    ctx.restore();
    this.#parts.set(name, {
      width, height, middleX: left + width / 2, middleY: -(top + height / 2),
      cut: [this.#x / SIZE, 1 - (this.#y + h) / SIZE, (this.#x + w) / SIZE, 1 - this.#y / SIZE],
    });
    this.#x += w + GAP;
    this.#rowHeight = Math.max(this.#rowHeight, h);
  }

  /** Several parts at once: { name: [box, paint, detail] } */
  addAll(parts) { for (const [name, [box, paint, detail]] of Object.entries(parts)) this.add(name, box, paint, detail); }

  part(name) {
    const part = this.#parts.get(name);
    if (!part) throw new Error(`Nobody painted "${name}"`);
    return part;
  }

  upload(gl) {
    const picture = new Picture(gl, this.#canvas);
    this.#canvas = this.#ctx = null; // phones have little memory
    return picture;
  }
}
