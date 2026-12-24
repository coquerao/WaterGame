/** The 3D shapes: rings, pegs and bumpers. Each has corners [x, y, z, nx, ny, nz] and a list of triangles. */

function lattice(across, along, cornerAt) {
  const corners = [];
  const indices = [];
  for (let i = 0; i <= across; i++) for (let j = 0; j <= along; j++) corners.push(...cornerAt(i / across, j / along));
  for (let i = 0; i < across; i++) for (let j = 0; j < along; j++) {
    const a = i * (along + 1) + j;
    const b = a + along + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return { corners: new Float32Array(corners), sizes: [3, 3], indices: new Uint16Array(indices) };
}

/** Lies flat: its axis points up. */
export function torus(radius, tube, { across = 44, along = 18 } = {}) {
  return lattice(across, along, (u, v) => {
    const around = u * Math.PI * 2;
    const turn = v * Math.PI * 2;
    const out = Math.cos(turn);
    return [
      Math.cos(around) * (radius + tube * out), Math.sin(turn) * tube, Math.sin(around) * (radius + tube * out),
      Math.cos(around) * out, Math.sin(turn), Math.sin(around) * out,
    ];
  });
}

/** Turned on a lathe. @param profile [[radius, y], ...] from the bottom to the top */
export function lathe(profile, { across = 24 } = {}) {
  const normals = profile.map((_, i) => {
    const [r0, y0] = profile[Math.max(0, i - 1)];
    const [r1, y1] = profile[Math.min(profile.length - 1, i + 1)];
    const length = Math.hypot(y1 - y0, r0 - r1) || 1;
    return [(y1 - y0) / length, (r0 - r1) / length];
  });
  return lattice(across, profile.length - 1, (u, v) => {
    const around = u * Math.PI * 2;
    const i = Math.round(v * (profile.length - 1));
    const [radius, y] = profile[i];
    const [out, up] = normals[i];
    return [Math.cos(around) * radius, y, Math.sin(around) * radius, Math.cos(around) * out, up, Math.sin(around) * out];
  });
}

const arc = (steps, at) => Array.from({ length: steps + 1 }, (_, i) => at(i / steps));

/** From y 0 to 1, with its round tip above 1: only the part below 1 is stretched to the height of the peg. */
export const pegShape = (thickness) => lathe([
  [thickness * 2.1, 0], [thickness * 1.5, 0.03], [thickness * 1.12, 0.09], [thickness, 0.2], [thickness * 0.92, 0.6], [thickness * 0.86, 1],
  ...arc(7, (t) => [Math.cos(t * Math.PI / 2) * thickness * 0.86, 1 + Math.sin(t * Math.PI / 2) * thickness]),
]);

export const puckShape = () => lathe([[0, -0.2], [0.3, -0.19], [0.5, -0.13], [0.56, -0.05], [0.55, 0.02], [0.48, 0.07], [0.3, 0.09], [0, 0.1]], { across: 32 });

export const ballShape = () => lathe(arc(18, (t) => [Math.sin(t * Math.PI), -Math.cos(t * Math.PI)]), { across: 32 });
