/** Where the toy is on the screen. Everything in the toy is measured in tank units; y points up. */
import { TANK } from '../rules/tuning.js';

export const TOY = { left: -5.85, right: 5.85, bottom: -5.15, top: 18.1 };
export const BUTTONS = {
  left: { x: -3.65, y: -2.62, radius: 1.42 },
  power: { x: 0, y: -2.75, radius: 1.12 },
  right: { x: 3.65, y: -2.62, radius: 1.42 },
};
export const SCREEN = { left: -4.7, right: 4.7, bottom: 16.05, top: 17.55 }; // the little display in the lid

const SHARPEST = 2;

export class Layout {
  /** @param size { width, height } of the page, inset { top, bottom } for notches, in CSS pixels */
  constructor({ width, height, inset = { top: 0, bottom: 0 }, sharpness = devicePixelRatio, quality = 1 }) {
    Object.assign(this, { width, height, quality });
    this.sharpness = Math.min(SHARPEST, sharpness);
    const room = height - inset.top - inset.bottom;
    this.unit = Math.min(width / (TOY.right - TOY.left), room / (TOY.top - TOY.bottom));
    this.middleX = width / 2;
    this.zeroY = inset.top + room / 2 + ((TOY.top + TOY.bottom) / 2) * this.unit; // the CSS y of tank height 0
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
