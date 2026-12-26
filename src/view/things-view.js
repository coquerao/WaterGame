/** Draws what drifts: bubbles with powers, fish, urchins, ink. And the marks on targets that a challenge or the jackpot asks for. */
import { rainbow, rgb } from './colors.js';
import { powerColor } from './power-look.js';

const FISH_COLORS = ['#ff9b2e', '#35d8ff', '#ff62b8', '#b7ff4a'].map(rgb);

const DRAWINGS = {
  power(stamps, sparks, { x, y, power, age }, seconds) {
    const pulse = 1 + Math.sin(seconds * 5) * 0.05;
    sparks.flash('foam', x, y, 1.5, rgb(powerColor(power)), { alpha: 0.75 });
    stamps.add(`power-${power}`, x, y, { scale: 0.46 * pulse, angle: Math.sin(seconds * 2) * 0.2, light: 1 });
    stamps.add('bubble', x, y, { scaleX: 0.72 * pulse, scaleY: 0.72 * (2 - pulse), alpha: Math.min(1, age * 4), light: 1 });
  },
  mine(stamps, _, { x, y, age, phase }, seconds) {
    stamps.add('mine', x, y, { angle: Math.sin(seconds * 1.3 + phase * 6) * 0.35, scale: Math.min(1, age * 3) * (1 + Math.sin(seconds * 6 + phase * 9) * 0.04) });
  },
  fish(stamps, _, { x, y, vx, age, id }, seconds) {
    const wag = Math.sin(seconds * 13 + id) * 0.12;
    stamps.add('fish', x, y, { scaleX: Math.sign(vx) * (0.86 + wag * 0.5), scaleY: 0.86, angle: wag, tint: FISH_COLORS[id % FISH_COLORS.length], alpha: Math.min(1, age * 5) });
  },
  parade(stamps, _, { x, y, vx, age, dizzy = 0, isMother }, seconds) {
    const size = (isMother ? 1.75 : 1.05) * Math.min(1, age * 4);
    const waddle = Math.sin(seconds * 9 + x * 1.7);
    stamps.add('duckling', x, y + Math.abs(waddle) * 0.1, { scaleX: size * (Math.sign(vx) || 1), scaleY: size, angle: dizzy ? dizzy * 11 : waddle * 0.13, light: 0.4 });
  },
  trap(stamps, _, { x, y, age, ring }, seconds) {
    const wobble = Math.sin(seconds * 8 + age) * 0.05;
    const size = Math.min(1, age * 4) * (ring ? 1.05 : 0.85);
    stamps.add('bubble', x, y, { scaleX: size * (1 + wobble), scaleY: size * (1 - wobble) });
  },
  ink(stamps, _, { x, y, age, phase }, seconds) {
    const life = Math.min(1, age * 3) * Math.min(1, Math.max(0, 6.5 - age));
    stamps.add('ink', x, y, { scale: 0.45 + Math.min(age, 1.4) * 0.55, angle: phase * 6 + seconds * 0.2, alpha: life * 0.92 });
  },
};

export function drawThings(stamps, sparks, round, seconds) {
  for (const peg of round.pegs) if (peg.isMarked || (round.table.isLit && peg === round.table.prey)) {
    const pulse = 1 + Math.sin(seconds * 8) * 0.12;
    stamps.add('target', peg.x, peg.tip + 0.2, { scale: 0.95 * pulse, angle: seconds * 1.6, tint: round.table.isLit ? rainbow(seconds * 0.9) : [1, 0.86, 0.2], light: 1 });
  }
  for (const thing of round.things) DRAWINGS[thing.kind](stamps, sparks, thing, seconds);
}
