/** The last steps: glow, the glass, the room behind the toy, and the wave that washes one scene away and brings the next. */
import { NOISE } from './common.js';

export const BRIGHT = `
  in vec2 uv; out vec4 color; uniform sampler2D uPicture;
  void main() { vec3 c = texture(uPicture, uv).rgb; float l = max(c.r, max(c.g, c.b)); color = vec4(c * smoothstep(0.93, 1.0, l) * 0.8, 1.0); }`;

export const BLUR = `
  in vec2 uv; out vec4 color; uniform sampler2D uPicture; uniform vec2 uStep;
  void main() {
    vec3 c = texture(uPicture, uv).rgb * 0.227;
    c += (texture(uPicture, uv + uStep * 1.385).rgb + texture(uPicture, uv - uStep * 1.385).rgb) * 0.316;
    c += (texture(uPicture, uv + uStep * 3.231).rgb + texture(uPicture, uv - uStep * 3.231).rgb) * 0.0702;
    color = vec4(c, 1.0);
  }`;

export const SHOCKS = 4;
export const JETS = 4;

export const FINISH = `
  in vec2 uv; out vec4 color;
  uniform sampler2D uTank, uGlow, uCaseLayer, uCaseBefore;
  uniform float uSwap;                    // 0..1: a beam of light changes the old case into the new one
  uniform vec4 uBody;                     // the cabinet: middle x, y, half width, half height
  uniform vec4 uCaseSpot;                 // where the case layer is, in canvas uv: x, y, width, height
  uniform vec4 uView;                     // tank units -> clip
  uniform vec3 uRoomTop, uRoomBottom, uLight, uTop;
  uniform vec4 uShocks[${SHOCKS}];        // x, y, age, strength
  uniform vec4 uJets[${JETS}];            // x, lean, height, strength
  uniform float uTime, uBeat, uHit, uFlash, uZoom, uWild, uHeat;
  uniform vec2 uZoomAt, uShake, uTilt, uSize;
  ${NOISE}
  vec3 room(vec2 at) {
    vec2 p = at * vec2(uSize.x / uSize.y, 1.0);
    vec3 c = mix(uRoomBottom, uRoomTop, smoothstep(-0.1, 1.1, at.y + 0.08 * sin(at.x * 3.0)));
    for (int i = 0; i < 14; i++) {
      float f = float(i);
      vec2 dot_ = vec2(hash(vec2(f, 1.0)) * uSize.x / uSize.y, fract(hash(vec2(f, 2.0)) + uTime * 0.008 * (0.5 + hash(vec2(f, 3.0)))));
      float r = 0.03 + 0.07 * hash(vec2(f, 4.0));
      float d = length(p - dot_ + uTilt * 0.02 * f * 0.2);
      c += uLight * (0.07 * smoothstep(r, r * 0.86, d) + 0.04 * smoothstep(0.012, 0.0, abs(d - r))) * (0.6 + 0.4 * sin(uTime * 0.7 + f * 1.7));
    }
    return c;
  }
  void main() {
    vec2 shaken = uv + uShake;
    vec2 p = (shaken * 2.0 - 1.0 - uView.zw) / uView.xy;
    p = mix(p, vec2(0.0, 7.75), uBeat * uWild * step(abs(p.x), 5.0) * step(0.0, p.y) * step(p.y, 15.5));      // the tank jumps to the beat
    p = mix(p, uZoomAt, uZoom * step(-5.0, p.x) * step(p.x, 5.0) * step(0.0, p.y) * step(p.y, 15.5));
    vec3 c = room(uv);

    float shade_ = length(max(abs(p - uBody.xy) - uBody.zw + 0.9, 0.0));
    c *= 1.0 - 0.5 * smoothstep(2.2, 0.0, shade_);

    if (abs(p.x) < 5.02 && p.y > -0.02 && p.y < 15.52) {
      vec2 bend = vec2(0.0);
      float edge = 0.0;
      for (int i = 0; i < ${SHOCKS}; i++) {
        vec2 away = p - uShocks[i].xy; float d = length(away) + 0.001;
        float front = (d - uShocks[i].z * 13.0) / 0.9;
        float push = exp(-front * front) * uShocks[i].w;
        bend -= away / d * push * 0.34; edge += push;
      }
      for (int i = 0; i < ${JETS}; i++) {
        float x = (p.x - uJets[i].x - uJets[i].y * p.y) / (0.5 + 0.09 * p.y);
        float strong = uJets[i].w * exp(-x * x) * smoothstep(uJets[i].z, uJets[i].z - 4.0, p.y);
        bend.x += strong * 0.13 * sin(p.y * 5.0 - uTime * 38.0 + p.x * 3.0);
      }
      vec2 at = (p + bend) / vec2(10.0, 15.5) + vec2(0.5, 0.0);
      float split = 0.0012 + uHit * 0.007 + edge * 0.006;
      c = vec3(texture(uTank, at + vec2(split, 0.0)).r, texture(uTank, at).g, texture(uTank, at - vec2(split, 0.0)).b);
      c += texture(uGlow, at).rgb * (0.95 + 0.25 * uBeat);
      c += uLight * edge * 0.07;
      vec2 g = p / vec2(5.0, 7.75) - vec2(0.0, 1.0);
      c *= 1.0 - 0.36 * pow(max(abs(g.x), abs(g.y)), 6.0) - 0.12 * dot(g, g) * 0.5;       // the tank is deep
      float shine = smoothstep(0.0, 0.05, fract((p.x + p.y * 0.42) * 0.1 + 0.52 + uTilt.x * 0.25) - 0.62) * smoothstep(0.93, 0.88, fract((p.x + p.y * 0.42) * 0.1 + 0.52 + uTilt.x * 0.25));
      c += vec3(0.9, 0.97, 1.0) * shine * 0.05 * smoothstep(1.0, 14.0, p.y);
      c += vec3(1.0) * 0.16 * smoothstep(0.16, 0.02, abs(p.x + 4.55)) * smoothstep(1.0, 3.0, p.y) * smoothstep(14.8, 12.0, p.y);
      float side = 5.0 - abs(p.x);                                            // the hotter the combo, the higher the flames along the glass
      if (uHeat > 0.05 && side < 2.6) {
      float flame = noise(vec2(p.x * 1.6 + sign(p.x) * 7.0, p.y * 0.55 - uTime * 7.5)) * 0.65 + noise(vec2(p.x * 4.0, p.y * 1.3 - uTime * 12.0)) * 0.35;
      float tall = smoothstep(uHeat * 17.0, uHeat * 6.0, p.y);
      float burn = smoothstep(0.0, 0.35, flame * (0.5 + 0.9 * uHeat) * tall - side * 0.42 + 0.02) * smoothstep(0.05, 0.3, uHeat);
      vec3 fire = mix(vec3(1.0, 0.15, 0.55), vec3(1.0, 0.85, 0.2), clamp(burn * 1.2 - side * 0.25, 0.0, 1.0));
      c = c * (1.0 - burn * 0.55) + fire * burn * (0.85 + 0.3 * uBeat);
      }
      c += uFlash;
    }
    vec2 spot = (shaken - uCaseSpot.xy) / uCaseSpot.zw;
    if (spot.x > 0.0 && spot.y > 0.0 && spot.x < 1.0 && spot.y < 1.0) {
      float beam = spot.x * 0.35 + 1.0 - spot.y - uSwap * 1.6 + 0.12;
      vec4 case_ = mix(texture(uCaseLayer, spot), texture(uCaseBefore, spot), step(0.0, beam));
      c = c * (1.0 - case_.a) + case_.rgb;
      c += vec3(1.0, 0.98, 0.9) * exp(-beam * beam * 260.0) * case_.a * 1.1 * step(uSwap, 0.999);
      c += vec3(1.0) * case_.a * 0.07 * exp(-pow(p.x * 0.5 + p.y * 0.12 - 1.6 - uTilt.x * 5.0, 2.0));    // the lacquer answers when you lean the phone
    }
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
    c *= 1.0 - 0.22 * dot(uv - 0.5, uv - 0.5) * 2.0;
    color = vec4(c + (hash(uv * uSize + fract(uTime)) - 0.5) / 160.0, 1.0);
  }`;

/** A wave rises from the bottom, covers everything, and leaves through the top. uWash goes from 0 to 2. */
export const WASH = `
  in vec2 uv; out vec4 color;
  uniform float uWash, uTime; uniform vec2 uSize; uniform vec3 uDeep, uShallow, uLight;
  ${NOISE}
  float edgeAt(float x, float shift) { return 0.035 * sin(x * 7.0 + uTime * 5.0 + shift) + 0.02 * sin(x * 17.0 - uTime * 7.0 + shift * 2.0); }
  void main() {
    float wide = uSize.x / uSize.y;
    float top = uWash * 1.3 - 0.12 + edgeAt(uv.x * wide, 0.0);
    float bottom = (uWash - 1.0) * 1.3 - 0.12 + edgeAt(uv.x * wide, 2.0);
    float covered = step(uv.y, top) * step(bottom, uv.y);
    float fromEdge = min(abs(uv.y - top), abs(uv.y - bottom));
    vec3 c = mix(uDeep, uShallow, smoothstep(0.0, 1.0, uv.y * 0.6 + 0.4 * noise(uv * vec2(wide, 1.0) * 5.0 + vec2(0.0, -uTime))));
    vec2 p = uv * vec2(wide, 1.0) * 9.0; p.y -= uTime * 7.0;
    float bubbles = 0.0;
    for (int layer = 0; layer < 3; layer++) {
      vec2 q = p * (1.0 + float(layer) * 0.8) + float(layer) * 7.3; vec2 cell = floor(q), f = fract(q) - 0.5;
      float r = 0.12 + 0.3 * hash(cell); vec2 away = f - (vec2(hash(cell + 3.0), hash(cell + 7.0)) - 0.5) * (1.0 - 2.0 * r);
      float d = length(away);
      bubbles += (smoothstep(r, r - 0.03, d) * 0.12 + smoothstep(0.045, 0.0, abs(d - r)) * 0.5 + smoothstep(0.09, 0.03, length(away - vec2(-r, r) * 0.38)) * 0.8) * step(0.42, hash(cell + 11.0));
    }
    c += uLight * bubbles * 0.55;
    float foam = smoothstep(0.06, 0.0, fromEdge - 0.03 * noise(vec2(uv.x * wide * 22.0, uTime * 3.0)));
    c = mix(c, vec3(1.0), foam * 0.85);
    color = vec4(c, 1.0) * covered;
  }`;
