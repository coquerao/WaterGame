/** Stamps painted parts from the atlas. */
import { Copies, Program } from './gl/kit.js';
import { SPRITE, SPRITE_VERTEX } from './shaders/sprites.js';

const WHITE = [1, 1, 1];

export class Stamps {
  #copies; #program; #atlas; #picture;

  constructor(gl, atlas) {
    this.#atlas = atlas;
    this.#picture = atlas.upload(gl);
    this.#program = new Program(gl, SPRITE_VERTEX, SPRITE);
    this.#copies = new Copies(gl, { rows: [4, 4, 4, 4], most: 500 });
  }

  /**
   * @param x, y where the part's own (0, 0) goes; y up
   * @param flash 0..1 towards white  @param bend sideways, for jelly  @param light 1 = shines in the dark
   */
  add(name, x, y, { angle = 0, scale = 1, scaleX = scale, scaleY = scale, alpha = 1, flash = 0, bend = 0, tint = WHITE, light = 0 } = {}) {
    const { width, height, middleX, middleY, cut } = this.#atlas.part(name);
    const mx = middleX * scaleX;
    const my = middleY * scaleY;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    this.#copies.add(x + mx * c - my * s, y + mx * s + my * c, angle, alpha, width * scaleX, height * scaleY, flash, bend, ...cut, ...tint, light);
  }

  draw(uniforms) {
    if (this.#copies.isEmpty) return;
    this.#program.use({ ...uniforms, uAtlas: this.#picture });
    this.#copies.draw();
  }
}
