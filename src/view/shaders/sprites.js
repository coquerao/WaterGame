/** Painted things (bosses, fish, mines), and everything small that sparkles. */

/** One row per copy: place (x, y, angle, alpha), size (width, height, flash, bend), cut (u0, v0, u1, v1), tint (r, g, b, light) */
export const SPRITE_VERTEX = `
  layout(location = 0) in vec4 aPlace;
  layout(location = 1) in vec4 aSize;
  layout(location = 2) in vec4 aCut;
  layout(location = 3) in vec4 aTint;
  uniform vec4 uView; uniform float uTime;
  out vec2 at; out vec4 tint; out float flash; out float alpha; out vec2 place;
  void main() {
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    vec2 p = (corner - 0.5) * aSize.xy;
    p.x += aSize.w * (corner.y - 0.5) * (corner.y - 0.5) * aSize.y * 2.0;
    float c = cos(aPlace.z), s = sin(aPlace.z);
    p = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + aPlace.xy;
    at = mix(aCut.xy, aCut.zw, corner);
    tint = aTint; flash = aSize.z; alpha = aPlace.w; place = p;
    gl_Position = vec4(p * uView.xy + uView.zw, 0.0, 1.0);
  }`;

export const SPRITE = `
  in vec2 at; in vec4 tint; in float flash; in float alpha; in vec2 place;
  out vec4 color;
  uniform sampler2D uAtlas; uniform float uDark; uniform vec4 uLamp;
  void main() {
    vec4 c = texture(uAtlas, at);
    c.rgb *= tint.rgb;
    float lit = mix(1.0, 0.1 + uLamp.w * exp(-dot(place - uLamp.xy, place - uLamp.xy) / (uLamp.z * uLamp.z)), uDark * (1.0 - tint.a));
    c.rgb *= lit;
    c.rgb = mix(c.rgb, vec3(1.0, 0.95, 0.9) * c.a, flash);
    color = c * alpha;
  }`;

/** One row per copy: place (x, y, size, angle), color (r, g, b, alpha), kind (kind, life 0..1, stretch, seed) */
export const SPARK_VERTEX = `
  layout(location = 0) in vec4 aPlace;
  layout(location = 1) in vec4 aColor;
  layout(location = 2) in vec4 aKind;
  uniform vec4 uView;
  out vec2 at; out vec4 tint; flat out vec4 kind;
  void main() {
    at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
    vec2 p = at * aPlace.z * vec2(1.0, aKind.z);
    float c = cos(aPlace.w), s = sin(aPlace.w);
    p = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + aPlace.xy;
    tint = aColor; kind = aKind;
    gl_Position = vec4(p * uView.xy + uView.zw, 0.0, 1.0);
  }`;

export const SPARK_KINDS = { bubble: 0, spark: 1, foam: 2, star: 3, wave: 4, confetti: 5, bolt: 6 };

export const SPARK = `
  in vec2 at; in vec4 tint; flat in vec4 kind;
  out vec4 color;
  void main() {
    float d = length(at);
    int k = int(kind.x + 0.5);
    float a = 0.0, light = 1.0;             // light 1 = adds to what is behind, 0 = covers it
    vec3 c = tint.rgb;
    if (k == 0) {
      float rim = smoothstep(0.62, 0.93, d) * smoothstep(1.0, 0.94, d);
      float shine = smoothstep(0.3, 0.12, length(at - vec2(-0.36, 0.42))) + 0.4 * smoothstep(0.2, 0.05, length(at - vec2(0.4, -0.42)));
      a = rim * 0.75 + shine * 0.95 + 0.07 * step(d, 0.94);
      c = mix(c, vec3(1.0), shine); light = 0.55;
    } else if (k == 1) { a = pow(max(0.0, 1.0 - d), 2.2); c = mix(c, vec3(1.0), pow(max(0.0, 1.0 - d * 2.0), 2.0)); }
    else if (k == 2) { a = pow(max(0.0, 1.0 - d), 1.4) * 0.5; light = 0.35; }
    else if (k == 3) {
      float ray = max(0.0, 1.0 - abs(at.x) * 7.0) * max(0.0, 1.0 - abs(at.y)) + max(0.0, 1.0 - abs(at.y) * 7.0) * max(0.0, 1.0 - abs(at.x));
      a = ray + pow(max(0.0, 1.0 - d * 1.6), 2.0); c = mix(c, vec3(1.0), a * 0.5);
    } else if (k == 4) { a = smoothstep(0.86 - kind.y * 0.06, 0.95, d) * smoothstep(1.0, 0.95, d) * 0.7; }
    else if (k == 5) { a = step(abs(at.x), 0.8) * step(abs(at.y), 0.8); light = 0.0; c *= 0.75 + 0.4 * at.y; }
    else { a = pow(max(0.0, 1.0 - abs(at.x)), 3.0) * (1.0 - at.y * at.y * 0.3); c = mix(c, vec3(1.0), pow(max(0.0, 1.0 - abs(at.x) * 2.5), 2.0)); }
    a = clamp(a, 0.0, 1.0) * tint.a;
    color = vec4(c * a, a * (1.0 - light));
  }`;
