/** The shot itself: a column of water that races up from a cannon, foaming, with a bright core and a wild head. */
import { NOISE } from './common.js';

/** One row per shot: place (x, lean, how high its head is, how high its tail is), look (half width, strength 0..1, blast 0..1, seed) */
export const JET_VERTEX = `
  layout(location = 0) in vec4 aPlace;
  layout(location = 1) in vec4 aLook;
  uniform vec4 uView;
  out vec2 at; flat out vec4 place; flat out vec4 look;
  void main() {
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    float y = mix(aPlace.w - 0.4, aPlace.z + 1.6, corner.y);
    float wide = aLook.x * (1.0 + 0.09 * max(y, 0.0)) * 2.6;
    float x = aPlace.x + aPlace.y * y + (corner.x * 2.0 - 1.0) * wide;
    at = vec2((corner.x * 2.0 - 1.0) * 2.6, y);
    place = aPlace; look = aLook;
    gl_Position = vec4(vec2(x, y) * uView.xy + uView.zw, 0.0, 1.0);
  }`;

export const JET = `
  in vec2 at; flat in vec4 place; flat in vec4 look; out vec4 color;
  uniform float uTime; uniform vec3 uLeft, uRight;
  ${NOISE}
  void main() {
    float y = at.y, seed = look.w * 17.0;
    float wobble = (noise(vec2(y * 0.8 - uTime * 24.0, seed)) - 0.5) * 0.34;
    float across = abs(at.x + wobble * smoothstep(0.0, 5.0, y));
    float torn = noise(vec2(at.x * 2.4 + seed, y * 0.75 - uTime * 30.0));
    float streaks = noise(vec2(at.x * 6.0 + seed, y * 0.4 - uTime * 34.0));
    float head = place.z - y, tail = y - place.w;
    float round_ = sqrt(clamp(head / 1.5, 0.0, 1.0));                         // the head is round and wider than the rest
    float wide = max(0.001, mix(1.0, 1.6, smoothstep(2.6, 0.4, head)) * round_);
    float there = smoothstep(0.0, 0.25, head) * smoothstep(-0.4, 1.4, tail);
    float edge = across + torn * 0.5;
    float body = smoothstep(wide * 1.05, wide * 0.8, edge) * there;
    float rim = smoothstep(wide * 0.45, wide * 0.95, edge) * body;            // foam along the sides
    float core = smoothstep(wide * 0.5, 0.0, across) * there;
    float mist = smoothstep(2.5, 0.3, across) * smoothstep(-1.0, 1.0, head) * smoothstep(-0.4, 2.0, tail);
    vec3 paint = place.x < 0.0 ? uLeft : uRight;
    vec3 deep = mix(vec3(0.02, 0.42, 0.95), paint, 0.3 + 0.2 * look.z);
    vec3 pale = mix(vec3(0.55, 0.93, 1.0), vec3(1.0, 0.95, 0.75), look.z);
    vec3 c = mix(deep, pale, smoothstep(0.3, 0.75, streaks)) * body;
    c = mix(c, vec3(1.0), clamp(rim * 0.75 * (0.4 + torn) + core * smoothstep(0.55, 0.8, streaks) * (0.85 - 0.35 * look.z) + body * smoothstep(1.6, 0.3, head) * (0.7 - 0.35 * look.z), 0.0, 1.0));
    c *= body;
    c += paint * mist * (0.2 - 0.06 * look.z);
    float a = clamp(body * 0.94, 0.0, 1.0) * look.y;
    color = vec4(c * look.y, a);
  }`;
