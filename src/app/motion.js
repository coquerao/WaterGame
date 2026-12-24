/** The gyroscope: leaning the phone moves the water, shaking it slaps the toy. iPhones ask for permission, and only after a tap. */
import { approach, clamp } from '../rules/maths.js';

const FULL_TILT = 28;          // degrees
const DEAD = 2.5;
const SHAKE = 17;              // m/s2
const SHAKE_REST = 900;        // milliseconds
const ANSWER_MS = 1200;

const quarterTurns = () => (screen.orientation?.angle ?? 0) / 90;

/** Sideways lean of the phone as the player sees it, however it is held. */
export function leanOf({ beta, gamma }, turns = 0) {
  const lean = [gamma, beta, -gamma, -beta][((turns % 4) + 4) % 4] ?? 0;
  return clamp((Math.abs(lean) < DEAD ? 0 : lean - Math.sign(lean) * DEAD) / FULL_TILT, -1, 1);
}

export class Motion {
  /** -1..1, and how far it leans forward: for the light on the plastic */
  lean = 0; pitch = 0;
  #goal = { lean: 0, pitch: 0 }; #heard = false; #onShake; #shookAt = 0; #isOn = false;

  constructor({ onShake }) { this.#onShake = onShake; }

  /** Must be called from a tap. @returns { isOn, note } */
  async turnOn() {
    const asks = [globalThis.DeviceOrientationEvent, globalThis.DeviceMotionEvent].filter((kind) => kind?.requestPermission);
    try {
      const answers = await Promise.all(asks.map((kind) => kind.requestPermission()));
      if (answers.some((answer) => answer !== 'granted')) return { isOn: false, note: 'The phone said no. Allow motion for this page, then try again' };
    } catch {
      return { isOn: false, note: 'Not possible here. Open the game in its own tab' };
    }
    this.#listen();
    await new Promise((resolve) => { setTimeout(resolve, ANSWER_MS); });
    if (this.#heard) return { isOn: true, note: 'On! Lean and shake' };
    this.turnOff();
    return { isOn: false, note: 'No motion sensor found here' };
  }

  turnOff() {
    this.#isOn = false;
    removeEventListener('deviceorientation', this.#turned);
    removeEventListener('devicemotion', this.#shaken);
    this.#goal = { lean: 0, pitch: 0 };
  }

  frame(seconds) {
    this.lean = approach(this.lean, this.#goal.lean, 9, seconds);
    this.pitch = approach(this.pitch, this.#goal.pitch, 6, seconds);
  }

  #listen() {
    if (this.#isOn) return;
    this.#isOn = true;
    addEventListener('deviceorientation', this.#turned);
    addEventListener('devicemotion', this.#shaken);
  }

  #turned = (event) => {
    if (event.gamma === null) return;
    this.#heard = true;
    this.#goal = { lean: leanOf(event, quarterTurns()), pitch: clamp((event.beta - 45) / 60, -1, 1) };
  };

  #shaken = ({ acceleration, timeStamp }) => {
    if (!acceleration || acceleration.x === null) return;
    if (Math.hypot(acceleration.x, acceleration.y, acceleration.z) < SHAKE || timeStamp - this.#shookAt < SHAKE_REST) return;
    this.#shookAt = timeStamp;
    this.#onShake(Math.sign(acceleration.x) || 1);
  };
}
