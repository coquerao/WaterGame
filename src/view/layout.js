/**
 * Where the toy is on the screen. Everything in the toy is measured in tank units; y points up, 0 is the lower edge of the glass.
 * On a phone the cabinet runs off the edges of the screen, so the tank is as big as it can be. On a wide screen it stands in a room.
 */
import { TANK } from '../rules/tuning.js';

export const TOY = { left: -5.36, right: 5.36, bottom: -3.75, top: 17.05 }; // what must always be visible
export const BUTTONS = {
  left: { x: -3.55, y: -1.92, radius: 1.3 },
  power: { x: 0, y: -1.78, radius: 1.02 },
  right: { x: 3.55, y: -1.92, radius: 1.3 },
};

const SHARPEST = 2;
const TALL = 0.82;              // screens narrower than this (width / height) are filled completely
const BLEED = 0.35;
const FREE_BODY = { x: 5.72, top: 17.3, bottom: -4 };

export class Layout {
  /** @param size { width, height } of the page, inset { top, bottom } for notches, in CSS pixels */
  constructor({ width, height, inset = { top: 0, bottom: 0 }, sharpness = devicePixelRatio, quality = 1 }) {
    Object.assign(this, { width, height, quality });
    this.sharpness = Math.min(SHARPEST, sharpness);
    this.isFull = width / height < TALL;
    const room = height - inset.top - inset.bottom;
    const margin = this.isFull ? 0 : 0.3;
    this.unit = Math.min(width / (TOY.right - TOY.left + margin), room / (TOY.top - TOY.bottom + margin * 2));
    this.middleX = width / 2;
    this.zeroY = inset.top + room / 2 + ((TOY.top + TOY.bottom) / 2) * this.unit; // the CSS y of tank height 0
  }

  /** The outline of the cabinet: { left, right, bottom, top } */
  get body() {
    if (!this.isFull) return { left: -FREE_BODY.x, right: FREE_BODY.x, bottom: FREE_BODY.bottom, top: FREE_BODY.top };
    const side = this.width / 2 / this.unit + BLEED;
    return { left: -side, right: side, bottom: -(this.height - this.zeroY) / this.unit - BLEED, top: this.zeroY / this.unit + BLEED };
  }

  /** @returns CSS pixels */
  toScreen(x, y) { return { x: this.middleX + x * this.unit, y: this.zeroY - y * this.unit }; }
  toTank(screenX, screenY) { return { x: (screenX - this.middleX) / this.unit, y: (this.zeroY - screenY) / this.unit }; }

  /** scale and offset from tank units to the clip space of the whole canvas */
  get canvasView() {
    return [(2 * this.unit) / this.width, (2 * this.unit) / this.height, (this.middleX / this.width) * 2 - 1, 1 - (this.zeroY / this.height) * 2];
  }

  get pixelsPerUnit() { return this.unit * this.sharpness; }
  get canvasSize() { return { width: Math.round(this.width * this.sharpness), height: Math.round(this.height * this.sharpness) }; }
}

/** The tank is drawn on its own layer, exactly as big as the glass. */
export const TANK_VIEW = [2 / (TANK.right - TANK.left), 2 / TANK.top, 0, -1];
