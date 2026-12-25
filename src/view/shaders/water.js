/** The back of the tank: painted scenery behind moving water, sunbeams and caustics; and the plants in front. */
import { CAUSTICS, NOISE } from './common.js';

export const WATER = `
  in vec2 uv; out vec4 color;
  uniform sampler2D uScenery;
  uniform vec3 uTop, uMiddle, uBottom, uLight;
  uniform float uTime, uBeat, uSway, uDark, uFever, uAngry;
  ${NOISE} ${CAUSTICS}
  void main() {
    vec2 p = uv * vec2(10.0, 15.5);
    vec2 bend = vec2(sin(p.y * 0.9 + uTime * 0.9) + uSway * 0.25 * uv.y, cos(p.x * 0.8 + uTime * 0.7)) * 0.05;
    vec3 water = uv.y > 0.5 ? mix(uMiddle, uTop, smoothstep(0.5, 1.0, uv.y)) : mix(uBottom, uMiddle, smoothstep(0.0, 0.5, uv.y));
    vec4 scenery = texture(uScenery, uv + bend / vec2(10.0, 15.5));
    vec3 c = mix(water, scenery.rgb + water * (1.0 - scenery.a), 0.86);

    float net = caustics(p * 0.62 + vec2(uTime * 0.12, 0.0), uTime * 0.55 + 23.0);
    c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.22) * 1.02;
    c += uLight * net * (0.05 + 0.26 * (1.0 - smoothstep(0.0, 0.45, uv.y)) + 0.1 * smoothstep(0.8, 1.0, uv.y));

    vec2 sun = vec2(3.2 + uSway * 0.2, 18.5);
    float angle = atan(p.x - 5.0 - sun.x + 3.0, sun.y - p.y);
    float rays = smoothstep(0.42, 0.9, noise(vec2(angle * 9.0 + uTime * 0.12, uTime * 0.16))) + 0.5 * smoothstep(0.45, 0.9, noise(vec2(angle * 21.0 - uTime * 0.2, 4.0)));
    c += uLight * rays * pow(uv.y, 2.0) * (0.15 + 0.05 * uBeat);
    c += uLight * 0.25 * smoothstep(0.965, 1.0, uv.y + 0.008 * sin(p.x * 2.0 + uTime * 2.0));

    vec3 party = 0.55 + 0.45 * cos(uTime * 2.4 + p.y * 0.5 + p.x * 0.35 + vec3(0.0, 2.1, 4.2));
    c = mix(c, c * 0.55 + party * 0.6, uFever * (0.42 + 0.14 * uBeat));
    c = mix(c, vec3(dot(c, vec3(0.3, 0.6, 0.1))) * vec3(1.25, 0.5, 0.55), uAngry * 0.3);
    c *= mix(1.0, 0.1, uDark);
    color = vec4(min(c, vec3(0.9)), 1.0);                                 // scenery never glows: that is for things that matter
  }`;

export const PLANTS = `
  in vec2 uv; out vec4 color;
  uniform sampler2D uPlants;
  uniform float uTime, uSway, uDark;
  void main() {
    float high = uv.y * uv.y;
    vec2 at = uv + vec2(sin(uTime * 1.1 + uv.x * 9.0) * 0.022 + uSway * 0.012, 0.0) * high;
    color = texture(uPlants, at) * mix(1.0, 0.25, uDark);
  }`;
