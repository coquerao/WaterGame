/** The little maths everybody needs. */
export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from, to, part) => from + (to - from) * part;
export const smooth = (low, high, value) => {
  const part = clamp((value - low) / (high - low));
  return part * part * (3 - 2 * part);
};
/** Moves towards a goal at the same pace on every screen, however fast it draws. */
export const approach = (value, goal, rate, seconds) => goal + (value - goal) * Math.exp(-rate * seconds);
export const wave = (seconds, period, phase = 0) => Math.sin((seconds / period + phase) * Math.PI * 2);
