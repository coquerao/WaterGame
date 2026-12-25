/**
 * Fingers, mouse and keys, turned into the three buttons of the toy.
 * The big rubber buttons are forgiving: the whole lower left is "left", the whole lower right is "right", and so are the halves of the glass.
 * A quick swipe over the glass is a slap on the toy. A button never sticks: whatever proves that a finger is gone lets go of it.
 */
import { BUTTONS } from '../view/layout.js';

const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyL: 'right', Space: 'power', ArrowDown: 'power', Enter: 'power', KeyS: 'power' };
const SLAPS = { KeyQ: -1, KeyE: 1 };
const PAUSE = new Set(['Escape', 'KeyP']);
const GLASS = 0.3;            // tank units: above this is the tank, below it are the buttons
const SWIPE = 1.6;            // tank units
const SWIPE_MS = 260;

/** @param spot in tank units */
export function buttonAt({ x, y }) {
  const { power } = BUTTONS;
  if (y < GLASS && Math.hypot(x - power.x, y - power.y) < power.radius * 1.3) return 'power';
  return x < 0 ? 'left' : 'right';
}

export class Input {
  /** Which buttons are down now: { left, right, power } */
  down = { left: false, right: false, power: false };
  #fingers = new Map(); #act; #layout;

  /** @param act { press(name, { isOnGlass }), release(name), slap(side), pause() } @param layout () => the current Layout */
  constructor(surface, act, layout) {
    this.#act = act;
    this.#layout = layout;
    surface.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (event.isPrimary) this.#letGo((_, { kind }) => kind === event.pointerType);
      const spot = layout().toTank(event.clientX, event.clientY);
      this.#put(event.pointerId, { button: buttonAt(spot), kind: event.pointerType, from: spot, time: event.timeStamp, isOnGlass: spot.y > GLASS, canSlap: spot.y > GLASS });
    });
    addEventListener('pointermove', (event) => this.#move(event));
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, ({ pointerId }) => this.#letGo((finger) => finger === pointerId));
    for (const type of ['touchend', 'touchcancel']) addEventListener(type, ({ touches }) => { if (!touches.length) this.#letGo((_, { kind }) => kind === 'touch'); });
    surface.addEventListener('contextmenu', (event) => event.preventDefault());
    addEventListener('keydown', (event) => this.#key(event));
    addEventListener('keyup', ({ code }) => this.#letGo((finger) => finger === code));
    addEventListener('blur', () => this.#letGo(() => true));
  }

  #key(event) {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const isOnControl = event.target.closest?.('button, input');
    if (PAUSE.has(event.code)) this.#act.pause();
    else if (SLAPS[event.code]) this.#act.slap(SLAPS[event.code]);
    else if (KEYS[event.code] && !(isOnControl && ['Space', 'Enter'].includes(event.code)) && !(event.target.type === 'range')) {
      event.preventDefault();
      this.#put(event.code, { button: KEYS[event.code], kind: 'key' });
    }
  }

  #move(event) {
    const finger = this.#fingers.get(event.pointerId);
    if (!finger) return;
    if (!event.buttons) return this.#letGo((id) => id === event.pointerId);
    if (!finger.canSlap || event.timeStamp - finger.time > SWIPE_MS) return;
    const { x } = this.#layout().toTank(event.clientX, event.clientY);
    if (Math.abs(x - finger.from.x) < SWIPE) return;
    finger.canSlap = false;
    this.#act.slap(Math.sign(x - finger.from.x));
  }

  #put(id, finger) {
    this.#fingers.set(id, finger);
    this.down[finger.button] = true;
    this.#act.press(finger.button, { isOnGlass: Boolean(finger.isOnGlass) });
  }

  #letGo(isGone) {
    for (const [id, finger] of this.#fingers) {
      if (!isGone(id, finger)) continue;
      this.#fingers.delete(id);
      if ([...this.#fingers.values()].some(({ button }) => button === finger.button)) continue;
      this.down[finger.button] = false;
      this.#act.release(finger.button);
    }
  }
}
