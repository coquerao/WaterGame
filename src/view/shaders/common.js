/** Pieces of shader that several programs share. */

export const NOISE = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }`;

/** The photo studio that is reflected in everything glossy: a big soft lamp, a thin strip, a floor. */
export const STUDIO = `
  uniform vec2 uTilt;
  vec3 studio(vec3 r, vec3 sky, vec3 ground) {
    r.xy += uTilt * 0.35;
    r = normalize(r);
    vec3 c = mix(ground, sky, smoothstep(-0.7, 0.9, r.y));
    float lamp = smoothstep(0.34, 0.2, length(max(abs(r.xz - vec2(-0.32, 0.45)) - vec2(0.2, 0.12), 0.0)) + 0.08) * step(0.0, r.y);
    float strip = smoothstep(0.1, 0.03, abs(r.x - 0.62)) * smoothstep(0.1, 0.5, r.y) * 0.55;
    return c + vec3(1.0, 0.98, 0.94) * (lamp * 1.25 + strip);
  }`;

/** Caustics: the dancing net of light at the bottom of a pool. */
export const CAUSTICS = `
  float caustics(vec2 at, float time) {
    vec2 p = mod(at, 6.2832) - 250.0, i = p; float c = 1.0;
    for (int n = 0; n < 4; n++) {
      float t = time * (1.0 - 3.5 / float(n + 1));
      i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + t) / 0.005), p.y / (cos(i.y + t) / 0.005)));
    }
    c = 1.17 - pow(c / 4.0, 1.4);
    return min(1.0, pow(abs(c), 8.0));
  }`;
