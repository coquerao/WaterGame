/** Rings, pegs and bumpers: glossy plastic under studio lamps. */
import { STUDIO } from './common.js';

/** One row per copy: place (x, y, z, stretch), pose (angle, lean, size, glow), color (r, g, b, clear) */
export const SOLID_VERTEX = `
  layout(location = 0) in vec3 aCorner;
  layout(location = 1) in vec3 aNormal;
  layout(location = 2) in vec4 aPlace;
  layout(location = 3) in vec4 aPose;
  layout(location = 4) in vec4 aColor;
  uniform vec4 uView;
  out vec3 normal; out vec4 tint; out float glow; out vec3 at;
  vec3 turn(vec3 p) {
    float c = cos(aPose.y), s = sin(aPose.y);
    p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
    c = cos(aPose.x); s = sin(aPose.x);
    return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z);
  }
  void main() {
    vec3 corner = aCorner * vec3(aPose.z);
    if (aPlace.w > 0.0) corner = vec3(aCorner.x, min(aCorner.y, 1.0) * aPlace.w + max(aCorner.y - 1.0, 0.0), aCorner.z) * aPose.z;
    vec3 p = turn(corner) + aPlace.xyz;
    normal = turn(aNormal);
    at = p;
    tint = aColor;
    glow = aPose.w;
    gl_Position = vec4(p.xy * uView.xy + uView.zw, -p.z * 0.12, 1.0);
  }`;

export const SOLID = `
  in vec3 normal; in vec4 tint; in float glow; in vec3 at;
  out vec4 color;
  uniform vec3 uTop, uBottom, uLight;
  uniform float uTime, uDark;
  uniform vec4 uLamp; // x, y, reach, strength: the only light when it is dark
  ${STUDIO}
  void main() {
    vec3 n = normalize(normal);
    float facing = clamp(n.z, 0.0, 1.0);
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
    float edge = pow(1.0 - facing, 3.0);
    float sun = clamp(dot(n, normalize(vec3(-0.35, 0.75, 0.55))) * 0.62 + 0.42, 0.0, 1.0);
    vec3 plastic = tint.rgb;
    vec3 deep = plastic * plastic * 0.42;
    vec3 c = mix(deep, plastic, smoothstep(0.1, 0.95, sun)) + plastic * 0.06;
    c += plastic * 0.2 * pow(clamp(0.5 - n.y * 0.5, 0.0, 1.0), 2.0);                      // light shining through from behind
    c *= mix(1.0, 0.45, smoothstep(0.62, 0.95, 1.0 - facing) * (1.0 - tint.a));           // a dark edge, so it stands out in any water
    float ripple = sin(at.x * 5.0 + uTime * 2.2 + sin(at.y * 4.0 - uTime * 1.6) * 1.6);
    c += uLight * 0.07 * smoothstep(0.72, 1.0, ripple) * clamp(n.y, 0.0, 1.0);
    vec3 mirror = studio(r, uTop * 0.75, uBottom * 0.5);
    c = mix(c, mirror, 0.05 + 0.2 * edge);
    c += vec3(1.0, 0.98, 0.94) * pow(max(dot(r, normalize(vec3(-0.42 + uTilt.x, 0.72 + uTilt.y, 0.6))), 0.0), 60.0) * 0.95;
    float lit = mix(1.0, 0.13 + uLamp.w * exp(-dot(at.xy - uLamp.xy, at.xy - uLamp.xy) / (uLamp.z * uLamp.z)), uDark);
    c = c * lit + plastic * glow;
    float alpha = mix(1.0, 0.62 + 0.38 * edge + 0.2 * glow, tint.a);
    alpha = clamp(alpha, 0.0, 1.0);
    color = vec4(c * alpha, alpha);
  }`;
