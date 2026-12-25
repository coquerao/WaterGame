/** Colours as the graphics card likes them, and the candy colours of the rings. */
const parse = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
const known = new Map();

/** '#ff8800' -> [1, 0.53, 0] */
export function rgb(hex) {
  if (!known.has(hex)) known.set(hex, parse(hex));
  return known.get(hex);
}

export const RING_COLORS = {
  red: '#ff3b4e', yellow: '#ffc91f', blue: '#2f9bff', green: '#35d15f', pink: '#ff62b8', gold: '#ffb400',
};

export const ringColor = (name) => rgb(RING_COLORS[name] ?? '#e8f6ff');

/** All colours of the rainbow, one after the other. */
export const rainbow = (part) => [0, 1 / 3, 2 / 3].map((shift) => 0.62 + 0.38 * Math.cos((part + shift) * Math.PI * 2));

const RICH = 2.2; // shadows keep their colour: yellow turns to amber, not to mud

/** Lighter (amount > 0) or darker (< 0). */
export function shade(hex, amount) {
  const part = Math.abs(amount);
  const change = amount > 0 ? (value) => value + (1 - value) * part : (value) => value ** (1 + part * RICH) * (1 - part);
  return `#${parse(hex).map((value) => Math.round(change(value) * 255).toString(16).padStart(2, '0')).join('')}`;
}
