/** Everything behind the glass, drawn on its own layer: scenery, boss, rings, creatures, sparks, plants. */
import { Atlas } from './atlas.js';
import { BOSS_PARTS, drawBoss } from './bosses/index.js';
import { rgb, ringColor } from './colors.js';
import { COVER, drawCover, Picture, Program } from './gl/kit.js';
import { TANK_VIEW } from './layout.js';
import { paintBack, paintFront } from './scenery/index.js';
import { PLANTS, WATER } from './shaders/water.js';
import { Solids } from './solids.js';
import { Sparks } from './sparks.js';
import { Stamps } from './stamps.js';
import { drawThings } from './things-view.js';
import { THING_PARTS } from './thing-parts.js';
import { approach } from '../rules/maths.js';

const BRIGHT_WORLD = [0, 0, 1, 0];

export class TankView {
  sparks;
  #gl; #water; #plants; #solids; #stamps; #back = null; #front = null; #world; #dark = 0; #angry = 0; #fever = 0; #lit = new Map(); #sway = 0;

  constructor(gl) {
    this.#gl = gl;
    this.#water = new Program(gl, COVER, WATER);
    this.#plants = new Program(gl, COVER, PLANTS);
    this.#solids = new Solids(gl);
    this.sparks = new Sparks(gl);
    const atlas = new Atlas();
    atlas.addAll(THING_PARTS);
    atlas.addAll(BOSS_PARTS);
    this.#stamps = new Stamps(gl, atlas);
  }

  /** Fills the tank with another world. */
  fill(world) {
    if (this.#world === world) return;
    this.#world = world;
    this.#back?.free();
    this.#front?.free();
    this.#back = new Picture(this.#gl, paintBack(world.scenery));
    this.#front = new Picture(this.#gl, paintFront(world.scenery));
  }

  get world() { return this.#world; }

  /** Makes a peg shine for a moment. */
  light(peg, strength = 1) { this.#lit.set(peg, strength); }

  begin() {
    this.#lit.clear();
    this.sparks.clear();
    this.#dark = this.#angry = this.#fever = 0;
  }

  step(seconds, round) {
    for (const [peg, strength] of this.#lit) this.#lit.set(peg, strength * Math.exp(-3 * seconds));
    this.#dark = approach(this.#dark, round.boss?.isDark && !round.boss.isBeaten ? 1 : 0, 1.6, seconds);
    this.#angry = approach(this.#angry, round.boss?.isAngry && !round.boss.isBeaten ? 1 : 0, 2, seconds);
    this.#fever = approach(this.#fever, round.score.inFever ? 1 : 0, 4, seconds);
    this.#sway = approach(this.#sway, round.water.sway, 4, seconds);
    this.sparks.step(seconds, round.water);
  }

  draw(layer, round, { seconds, beat, tilt }) {
    const gl = this.#gl;
    const { water, light } = this.#world;
    const [top, middle, bottom] = water.map(rgb);
    const lure = round.boss?.isDark ? round.boss.pegs[0] : null;
    const all = {
      uView: TANK_VIEW, uTime: seconds % 600, uBeat: beat, uTop: top, uMiddle: middle, uBottom: bottom, uLight: rgb(light), uTilt: tilt, uDark: this.#dark,
      uLamp: lure ? [lure.x, lure.base + 0.8, 4.6, 1.15] : BRIGHT_WORLD, uSway: this.#sway, uFever: this.#fever, uAngry: this.#angry, uScenery: this.#back, uPlants: this.#front,
    };
    layer.begin();
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    this.#water.use(all);
    drawCover(gl);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (round.boss) drawBoss(this.#stamps, round.boss, round.rings);
    this.#stamps.draw(all);
    this.#solids.draw(round, all, { seconds, beat, lit: this.#lit });
    drawThings(this.#stamps, this.sparks, round, seconds);
    this.#stamps.draw(all);
    if (this.#dark > 0.1) for (const ring of round.freeRings) this.sparks.flash('foam', ring.x, ring.y, 1.5, ringColor(ring.color), { alpha: 0.55 * this.#dark });
    this.sparks.draw(all);
    this.#plants.use(all);
    drawCover(gl);
    layer.end();
  }
}
