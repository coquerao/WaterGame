/** Puts it all together, sixty times a second: tank, glow, glass, toy, room, and the wave between two scenes. */
import { rgb } from './colors.js';
import { COVER, drawCover, Layer, openGl, Program } from './gl/kit.js';
import { Layout } from './layout.js';
import { BLUR, BRIGHT, FINISH, JETS, SHOCKS, WASH } from './shaders/finish.js';
import { TankView } from './tank-view.js';
import { ToyView } from './toy-view.js';
import { TANK, JET } from '../rules/tuning.js';

const GLOW_SMALL = 5;

export class Screen {
  tank; toy; layout;
  #gl; #canvas; #layers = {}; #programs; #wash = null;

  constructor(canvas, { name, toy }) {
    this.#canvas = canvas;
    const gl = this.#gl = openGl(canvas);
    this.#programs = Object.fromEntries(Object.entries({ bright: BRIGHT, blur: BLUR, finish: FINISH, wash: WASH }).map(([key, source]) => [key, new Program(gl, COVER, source)]));
    this.tank = new TankView(gl);
    this.toy = new ToyView(gl, { name, toy });
  }

  /** @param quality 0.5..1: fewer pixels in the tank for slow phones */
  resize(size) {
    const gl = this.#gl;
    this.layout = new Layout(size);
    Object.assign(this.#canvas, this.layout.canvasSize);
    for (const layer of Object.values(this.#layers)) layer.free();
    const unit = this.layout.pixelsPerUnit * this.layout.quality;
    const [w, h] = [(TANK.right - TANK.left) * unit, TANK.top * unit];
    this.#layers = { tank: new Layer(gl, w, h, { smooth: true }), glowA: new Layer(gl, w / GLOW_SMALL, h / GLOW_SMALL), glowB: new Layer(gl, w / GLOW_SMALL, h / GLOW_SMALL) };
    this.toy.resize(this.layout);
  }

  /** @param wash { part 0..2, from: world, to: world } or null */
  set wash(wash) { this.#wash = wash; }

  /** @param camera see camera.js @param clock { seconds, beat } */
  draw(round, { camera, clock, tilt }) {
    this.tank.draw(this.#layers.tank, round, { ...clock, tilt, buttons: this.toy.colors.map(rgb) });
    this.#drawGlow();
    this.#drawFinish(round, { camera, clock, tilt });
    this.toy.drawLights({ uView: this.layout.canvasView }, round, { ...clock, hit: camera.hit });
    this.toy.drawButtons({ uView: this.layout.canvasView, uTilt: tilt }, { power: round.power, active: round.active, ...clock });
    if (this.#wash) this.#drawWash(clock);
  }

  #drawGlow() {
    const gl = this.#gl;
    const { tank, glowA, glowB } = this.#layers;
    gl.disable(gl.BLEND);
    glowA.begin();
    this.#programs.bright.use({ uPicture: tank });
    drawCover(gl);
    for (const spread of [1, 2.2]) for (const [from, to, step] of [[glowA, glowB, [spread / glowA.width, 0]], [glowB, glowA, [0, spread / glowA.height]]]) {
      to.begin();
      this.#programs.blur.use({ uPicture: from, uStep: step });
      drawCover(gl);
    }
  }

  #drawFinish(round, { camera, clock, tilt }) {
    const gl = this.#gl;
    const { room, light, water } = this.tank.world;
    const { width, height } = this.#canvas;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    this.#programs.finish.use({
      uTank: this.#layers.tank, uGlow: this.#layers.glowA, ...this.toy.uniforms, uBody: this.#body, uView: this.layout.canvasView,
      uRoomTop: rgb(room[0]), uRoomBottom: rgb(room[1]), uLight: rgb(light), uTop: rgb(water[0]), uSize: [width, height], uTime: clock.seconds % 600, uBeat: clock.beat,
      uShocks: camera.shocks(SHOCKS), uJets: jetsOf(round.water), uHit: camera.hit, uHeat: this.tank.wild, uWild: camera.isCalm ? 0 : 0.006 + this.tank.wild * 0.014, uFlash: camera.flash, uZoom: camera.zoom, uZoomAt: camera.zoomAt, uShake: camera.shake, uTilt: tilt,
    });
    drawCover(gl);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  get #body() {
    const { left, right, bottom, top } = this.layout.body;
    return [(left + right) / 2, (bottom + top) / 2, (right - left) / 2, (top - bottom) / 2];
  }

  #drawWash({ seconds }) {
    const { part, color } = this.#wash;
    this.#programs.wash.use({ uWash: part, uTime: seconds % 600, uSize: [this.#canvas.width, this.#canvas.height], uDeep: rgb(color[2]), uShallow: rgb(color[0]), uLight: [1, 1, 1] });
    drawCover(this.#gl);
  }
}

function jetsOf({ puffs }) {
  const list = new Float32Array(JETS * 4);
  puffs.slice(-JETS).forEach(({ x, lean, power, age }, i) => list.set([x, lean, Math.min(TANK.top, age * JET.front + 3), power * Math.exp(-age / JET.seconds)], i * 4));
  return list;
}
