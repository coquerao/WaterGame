/** The few WebGL2 helpers everything else is built with. */

export function openGl(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) throw new Error('This browser cannot show WebGL2');
  return gl;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`${gl.getShaderInfoLog(shader)}\n${source.split('\n').map((line, i) => `${i + 3}: ${line}`).join('\n')}`);
  return shader;
}

const SETTERS = { 1: 'uniform1f', 2: 'uniform2f', 3: 'uniform3f', 4: 'uniform4f' };

export class Program {
  #gl; #program; #places = new Map();

  constructor(gl, vertex, fragment) {
    this.#gl = gl;
    this.#program = gl.createProgram();
    gl.attachShader(this.#program, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(this.#program, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(this.#program);
    if (!gl.getProgramParameter(this.#program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.#program));
  }

  /** @param values name -> number, list of up to 4 numbers, Float32Array (vec4[]) or { texture } */
  use(values = {}) {
    const gl = this.#gl;
    gl.useProgram(this.#program);
    let unit = 0;
    for (const [name, value] of Object.entries(values)) {
      const place = this.#place(name);
      if (place === null) continue;
      if (typeof value === 'number') gl.uniform1f(place, value);
      else if (value instanceof Float32Array) gl.uniform4fv(place, value);
      else if (Array.isArray(value)) gl[SETTERS[value.length]](place, ...value);
      else {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value.texture);
        gl.uniform1i(place, unit++);
      }
    }
  }

  #place(name) {
    if (!this.#places.has(name)) this.#places.set(name, this.#gl.getUniformLocation(this.#program, name));
    return this.#places.get(name);
  }
}

/** One big triangle that covers everything: for backgrounds and effects. */
export const COVER = `
  out vec2 uv;
  void main() {
    uv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
    gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
  }`;

export function drawCover(gl) {
  gl.bindVertexArray(null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function makeTexture(gl, { width, height, source = null, mipmaps = false }) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (source) {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

/** A painted canvas on the graphics card. */
export class Picture {
  #gl;

  constructor(gl, source, { mipmaps = true } = {}) {
    this.#gl = gl;
    this.texture = makeTexture(gl, { source, mipmaps });
  }

  free() { this.#gl.deleteTexture(this.texture); }
}

/** Something to draw into, and then draw with. @param smooth with clean edges and depth (for the 3D things) */
export class Layer {
  #gl; #frame; #smoothFrame = null; #buffers = [];

  constructor(gl, width, height, { smooth = false } = {}) {
    this.#gl = gl;
    this.width = Math.max(1, Math.round(width));
    this.height = Math.max(1, Math.round(height));
    this.texture = makeTexture(gl, this);
    this.#frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.#frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, 0);
    if (smooth) this.#makeSmooth();
  }

  #makeSmooth() {
    const gl = this.#gl;
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    this.#smoothFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.#smoothFrame);
    for (const [format, spot] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT]]) {
      const buffer = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, this.width, this.height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, spot, gl.RENDERBUFFER, buffer);
      this.#buffers.push(buffer);
    }
  }

  begin() {
    const gl = this.#gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.#smoothFrame ?? this.#frame);
    gl.viewport(0, 0, this.width, this.height);
  }

  end() {
    if (!this.#smoothFrame) return;
    const gl = this.#gl;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.#smoothFrame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.#frame);
    gl.blitFramebuffer(0, 0, this.width, this.height, 0, 0, this.width, this.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  }

  free() {
    const gl = this.#gl;
    gl.deleteTexture(this.texture);
    gl.deleteFramebuffer(this.#frame);
    if (this.#smoothFrame) gl.deleteFramebuffer(this.#smoothFrame);
    for (const buffer of this.#buffers) gl.deleteRenderbuffer(buffer);
  }
}

/**
 * Draws the same shape many times with one call. Every copy is a row of numbers.
 * @param shape { corners: Float32Array, sizes: [3, 3], indices } or null for a plain square made in the shader
 * @param rows the sizes of the numbers per copy, e.g. [4, 4, 2]
 */
export class Copies {
  #gl; #array; #buffer; #rows; #width; #data; #count = 0; #shape;

  constructor(gl, { shape = null, rows, most }) {
    this.#gl = gl;
    this.#shape = shape;
    this.#rows = rows;
    this.#width = rows.reduce((sum, size) => sum + size, 0);
    this.#data = new Float32Array(most * this.#width);
    this.#array = gl.createVertexArray();
    gl.bindVertexArray(this.#array);
    let place = 0;
    if (shape) {
      this.#attach(shape.corners, shape.sizes, place, 0);
      place += shape.sizes.length;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.indices, gl.STATIC_DRAW);
    }
    this.#buffer = this.#attach(this.#data, rows, place, 1);
    gl.bindVertexArray(null);
  }

  #attach(data, sizes, firstPlace, divisor) {
    const gl = this.#gl;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, divisor ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    const stride = sizes.reduce((sum, size) => sum + size, 0) * 4;
    let offset = 0;
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(firstPlace + i);
      gl.vertexAttribPointer(firstPlace + i, size, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(firstPlace + i, divisor);
      offset += size * 4;
    });
    return buffer;
  }

  get isEmpty() { return !this.#count; }

  add(...numbers) {
    if ((this.#count + 1) * this.#width > this.#data.length) return; // full: better one spark less than a crash
    this.#data.set(numbers, this.#count++ * this.#width);
  }

  /** Draws everything added since the last time. */
  draw() {
    if (!this.#count) return;
    const gl = this.#gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.#buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.#data.subarray(0, this.#count * this.#width));
    gl.bindVertexArray(this.#array);
    if (this.#shape) gl.drawElementsInstanced(gl.TRIANGLES, this.#shape.indices.length, gl.UNSIGNED_SHORT, 0, this.#count);
    else gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.#count);
    gl.bindVertexArray(null);
    this.#count = 0;
  }
}
