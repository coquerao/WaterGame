/** The toy itself: a glossy plastic case, two rubber buttons, one power button. Shapes are formulas, so they are sharp at any size. */
import { NOISE, STUDIO } from './common.js';

const SHAPES = `
  uniform vec4 uBody;                     // middle x, y, half width, half height
  uniform float uCorner;
  float box(vec2 p, vec2 middle, vec2 half_, float r) { vec2 q = abs(p - middle) - half_ + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
  float body(vec2 p) { return box(p, uBody.xy, uBody.zw, uCorner); }
  float window(vec2 p) { return box(p, vec2(0.0, 7.75), vec2(4.98, 7.75), 0.6); }
  float display(vec2 p) { return box(p, vec2(0.0, 16.42), vec2(4.86, 0.52), 0.3); }`;

/** The case does not move, so it is drawn once into a layer. Clear where the glass is. */
export const CASE = `
  in vec2 uv; out vec4 color;
  uniform vec2 uFrom, uTo;
  uniform vec3 uCase, uCaseDark, uTrim;
  uniform vec4 uArtSpot;                  // where the art is, in tank units: x, y, width, height
  uniform float uChrome;
  uniform sampler2D uSticker, uArt;
  ${NOISE} ${STUDIO} ${SHAPES}
  float height(vec2 p) {
    float h = 0.55 * (1.0 - pow(clamp(1.0 + body(p) / 0.6, 0.0, 1.0), 2.4));
    h -= 0.42 * (1.0 - smoothstep(0.0, 0.34, window(p)));                 // the frame falls towards the glass
    h -= 0.13 * (1.0 - smoothstep(-0.02, 0.12, display(p)));
    for (int i = -1; i <= 1; i++) {
      float seat = i == 0 ? 1.2 : 1.66;
      vec2 middle = vec2(float(i) * 3.5, i == 0 ? -1.78 : -1.9);
      h -= 0.2 * smoothstep(seat + 0.12, seat - 0.06, length(p - middle));
    }
    return h;
  }
  void main() {
    vec2 p = mix(uFrom, uTo, uv);
    float d = body(p);
    float soft = fwidth(d);
    float inside = smoothstep(soft, -soft, d) * smoothstep(-soft, soft, window(p));
    vec2 e = vec2(0.02, 0.0);
    vec2 slope = vec2(height(p + e.xy) - height(p - e.xy), height(p + e.yx) - height(p - e.yx)) / 0.04;
    vec3 n = normalize(vec3(-slope, 1.0));
    float high = smoothstep(-5.0, 18.0, p.y);
    vec3 plastic = mix(uCaseDark, uCase, 0.45 + 0.55 * high);
    vec4 art = texture(uArt, (p - uArtSpot.xy) / uArtSpot.zw);
    plastic = mix(plastic, art.rgb / max(art.a, 0.001), art.a * smoothstep(0.0, 0.03, window(p)));
    float sun = clamp(dot(n, normalize(vec3(-0.4, 0.75, 0.6))), 0.0, 1.0);
    vec3 c = plastic * (0.42 + 0.72 * sun);
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    c += studio(r, vec3(0.45, 0.5, 0.6), plastic * 0.25) * (0.09 + 0.55 * pow(1.0 - n.z, 2.0));
    c += plastic * 0.12 * smoothstep(0.35, 0.0, abs(d + 0.3));
    c += 0.05 * smoothstep(0.55, 0.0, abs(p.x + 3.2 - (p.y - 5.0) * 0.09)) * step(0.0, window(p));      // a long soft reflection
    c *= 0.985 + 0.03 * noise(p * 60.0);
    float rim = smoothstep(0.06, 0.0, abs(window(p) - 0.12));
    vec3 rail = uTrim * (0.6 + 0.6 * sun);
    float bands = 0.5 + 0.5 * sin(n.x * 9.0 + n.y * 7.0 + p.y * 0.8);
    rail = mix(rail, uTrim * (0.35 + 1.0 * bands) + 0.25 * bands, uChrome);
    c = mix(c, rail, rim * 0.92);

    vec2 sticker = (p - vec2(-1.5, -3.66)) / vec2(3.0, 0.62);
    if (sticker.x > 0.0 && sticker.x < 1.0 && sticker.y > 0.0 && sticker.y < 1.0) {
      vec4 s = texture(uSticker, sticker);
      c = mix(c, s.rgb / max(s.a, 0.01) * (0.8 + 0.25 * sun), s.a);
    }
    float glass = display(p);
    vec3 lcd = mix(vec3(0.03, 0.05, 0.07), vec3(0.1, 0.13, 0.17), smoothstep(15.9, 16.9, p.y));
    lcd += 0.05 * smoothstep(0.02, 0.0, abs(fract(p.x * 0.5 - p.y * 0.5) - 0.5) - 0.32) * step(p.x, -1.0);
    c = mix(lcd, c, smoothstep(-0.02, 0.02, glass));
    for (int i = 0; i < 2; i++) {
      vec2 screw = vec2(i == 0 ? -5.02 : 5.02, -3.42);
      vec2 q = p - screw; float ds = length(q);
      float slot = smoothstep(0.045, 0.02, abs(q.x * 0.5 + q.y * 0.86));
      vec3 metal = vec3(0.72, 0.75, 0.8) * (0.65 + 0.5 * dot(normalize(q + 0.001), vec2(-0.5, 0.8))) + 0.12;
      c = mix(c, mix(metal, vec3(0.2), slot * 0.8), smoothstep(0.2, 0.17, ds));
      c *= 1.0 - 0.35 * smoothstep(0.3, 0.2, ds) * smoothstep(0.17, 0.21, ds);
    }
    color = vec4(c, 1.0) * inside;
    float over = art.a * smoothstep(0.02, -0.02, window(p));               // figures that reach over the glass, with a shadow under them
    float under = texture(uArt, (p + vec2(-0.09, 0.13) - uArtSpot.xy) / uArtSpot.zw).a * smoothstep(0.02, -0.02, window(p));
    color = color * (1.0 - under * 0.35) + vec4(0.0, 0.0, 0.0, under * 0.35) * (1.0 - color.a);
    color = color * (1.0 - over) + vec4(art.rgb * (0.92 + 0.1 * high), art.a) * step(0.001, over);
  }`;

/** One row per copy: place (x, y, radius, press 0..1), color (r, g, b, charge 0..1), look (kind, glow, shock 0..1, flash 0..1) */
export const BUTTON_VERTEX = `
  layout(location = 0) in vec4 aPlace;
  layout(location = 1) in vec4 aColor;
  layout(location = 2) in vec4 aLook;
  uniform vec4 uView;
  out vec2 at; flat out vec4 place; flat out vec4 tint; flat out vec4 look;
  void main() {
    at = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 2.1;
    place = aPlace; tint = aColor; look = aLook;
    gl_Position = vec4((aPlace.xy + at * aPlace.z) * uView.xy + uView.zw, 0.0, 1.0);
  }`;

export const BUTTON = `
  in vec2 at; flat in vec4 place; flat in vec4 tint; flat in vec4 look;
  out vec4 color;
  uniform float uTime, uBeat; uniform sampler2D uIcon;
  ${STUDIO}
  void main() {
    float press = place.w, d = length(at);
    float px = fwidth(d);
    vec4 result = vec4(0.0, 0.0, 0.0, 0.55 * smoothstep(1.24, 0.98, length(at - vec2(0.0, -0.1 * (1.0 - press)))));
    float ring = smoothstep(px, -px, abs(d - 1.1) - (look.x > 0.5 ? 0.05 : 0.075));
    float held = look.x < 0.5 ? tint.a : 0.0, full = step(0.995, held);
    vec3 hot = mix(tint.rgb * 1.2 + 0.15, mix(vec3(1.0, 0.85, 0.25), vec3(1.0), 0.5 + 0.5 * sin(uTime * 38.0)), smoothstep(0.2, 1.0, held));
    if (look.x < 0.5) {                                                     // the big ones: a ring of little lights that fills up while you hold
      float around = fract(atan(at.x, at.y) / 6.2832 + 1.0);
      float bead = smoothstep(0.5, 0.3, abs(fract(around * 28.0) - 0.5));
      float run = smoothstep(0.75, 1.0, 1.0 - fract(around * 2.0 - uTime * 0.9));
      float lit = max(max(step(around, held), run * 0.75), max(look.w, uBeat * 0.55));
      result = mix(result, vec4(mix(vec3(0.07, 0.07, 0.1), hot, max(0.12, lit) * bead), 1.0), ring);
    }
    if (look.x > 0.5) {                                                     // the power button wears a ring of light: how much is left
      float around = fract(atan(at.x, at.y) / 6.2832 + 1.0);
      vec3 lamp = mix(vec3(0.12, 0.13, 0.18), tint.rgb * 1.25, step(around, tint.a) * max(look.y, 0.35));
      result = mix(result, vec4(lamp, 1.0), ring);
    }
    vec2 q = at / (1.0 - press * 0.05) + vec2(0.0, press * 0.05);
    float dome = length(q);
    float cover = smoothstep(px, -px, dome - 0.98);
    float bulge = mix(0.86, 0.34, press);
    vec3 n = normalize(vec3(q * bulge, sqrt(max(0.02, 1.0 - dome * dome * bulge * bulge))));
    float lip = smoothstep(0.8, 0.86, dome) * smoothstep(0.96, 0.9, dome);
    n = normalize(n + vec3(q * lip * 0.9, 0.0));
    float ridges = look.x < 0.5 ? sin(dome * 42.0) * smoothstep(0.25, 0.3, dome) * smoothstep(0.62, 0.56, dome) : 0.0;
    n = normalize(n - vec3(normalize(q + 0.001) * ridges * 0.16, 0.0));
    float sun = clamp(dot(n, normalize(vec3(-0.4, 0.8, 0.55))), 0.0, 1.0);
    vec3 rubber = tint.rgb * (look.x > 0.5 ? mix(0.4, 1.0, look.y) : 1.0);
    vec3 c = rubber * (0.36 + 0.78 * sun) + rubber * rubber * 0.22;
    if (look.x < 0.5) {                                                     // light from inside, as in an arcade
      float inside = smoothstep(1.0, 0.0, dome);
      c += rubber * inside * (0.28 + 0.2 * uBeat + 0.5 * held) + mix(rubber, vec3(1.0), 0.6) * inside * (look.w * 0.95 + held * held * 0.6);
      c = mix(c, hot * (0.7 + 0.5 * inside), held * 0.5);
    }
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    c += studio(r, vec3(0.5, 0.55, 0.65), rubber * 0.2) * (0.13 + 0.4 * pow(1.0 - n.z, 2.0));
    c += rubber * look.y * (0.16 + 0.12 * sin(uTime * 7.0)) * step(0.5, look.x);
    if (look.x > 0.5) {
      vec4 icon = texture(uIcon, q * 0.72 + 0.5);
      c = mix(c, icon.rgb / max(icon.a, 0.01), icon.a);
    }
    c *= 1.0 - (look.x > 0.5 ? 0.2 : 0.06) * press;
    result = mix(result, vec4(c, 1.0), cover);
    color = vec4(result.rgb * result.a, result.a);
    if (look.x < 0.5) {
      float far = 1.0 + (1.0 - look.z) * 1.0, wave = exp(-pow((d - far) * 9.0, 2.0)) * look.z;                 // a ring of light flies out of the button
      float halo = smoothstep(1.75, 1.0, d) * (1.0 - cover) * (0.16 + 0.22 * uBeat + 0.9 * look.w + 0.9 * held);
      color.rgb += (mix(tint.rgb, vec3(1.0), 0.35) * wave * 1.1 + hot * halo * 0.55) * smoothstep(2.1, 1.7, d);
    }
    if (look.x > 0.5) color.rgb += tint.rgb * look.y * 0.35 * smoothstep(1.35, 1.0, d) * (1.0 - cover) * (0.7 + 0.3 * sin(uTime * 7.0));
  }`;
