/** What swims keeps a little distance, or everything would lie in one heap. */
const PERSONAL_SPACE = 0.95;

/** Rings are slippery: they push each other away softly. */
export function keepApart(rings, seconds) {
  rings.forEach((a, i) => {
    for (const b of rings.slice(i + 1)) {
      const dx = b.x - a.x;
      const dy = (b.y - a.y) * 1.6;
      const distance = Math.hypot(dx, dy) || 0.01;
      if (distance >= PERSONAL_SPACE) continue;
      const push = (PERSONAL_SPACE - distance) * 30 * seconds;
      a.push((-dx / distance) * push, (-dy / distance) * push * 0.6);
      b.push((dx / distance) * push, (dy / distance) * push * 0.6);
    }
  });
}
