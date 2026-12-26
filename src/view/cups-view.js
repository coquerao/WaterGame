/** Draws cups and what falls into them, in the right order: back of the cup, the thing, front of the cup, then everything that swims in front. */

const WOBBLE = 0.12;
const DOT = { size: 1.3, gap: 0.35 };

/** Cups that open and shut show it with their back half. */
const LIDS = {
  clam: (stamps, cup, pose, seconds) => stamps.add('clam-back', cup.x, cup.base + 0.5, { ...pose, scaleY: 0.25 + cup.openness * 0.75 + Math.sin(seconds * 4) * 0.02 }),
  washer(stamps, cup, pose) {
    stamps.add('washer-lid', cup.x, cup.base + 1.52, { ...pose, scaleY: 0.16 + cup.openness * 0.84 });
    stamps.add('washer-back', cup.x, cup.base, pose);
  },
  gorilla: (stamps, cup, pose, seconds) => stamps.add('gorilla-back', cup.x, cup.base - (1 - cup.openness) * 0.34 + (cup.isDone ? 0 : Math.sin(seconds * 5) * 0.02), pose),
};

function drawCup(stamps, cup, seconds, lit, half) {
  const hit = Math.max(0, lit);
  const jelly = 1 + Math.sin(seconds * 26) * WOBBLE * hit;
  const pose = { scaleX: jelly, scaleY: 2 - jelly, flash: Math.min(0.22, hit * 0.2) + (cup.isMarked ? 0.12 + 0.12 * Math.sin(seconds * 8) : 0) };
  if (half === 'back' && LIDS[cup.cup]) {
    LIDS[cup.cup](stamps, cup, pose, seconds);
    return;
  }
  stamps.add(`${cup.cup}-${half}`, cup.x + (cup.cup === 'washer' && cup.openness < 1 ? Math.sin(seconds * 60) * 0.03 : 0), cup.base, pose);
}

const LOOKS_AHEAD = new Set(['duckling', 'frog', 'sock']);

function drawBall(stamps, ball, seconds) {
  const newborn = Math.min(1, ball.age * 5);
  const size = newborn * (2 - newborn) * (ball.state === 'hooked' ? (ball.peg.shows ? 0.92 : 0.35 + ball.depth * 0.65) : 1);
  const swim = Math.sin(seconds * 9 + ball.id) * 0.04;
  const flip = ball.toss === 'coin' ? Math.cos(seconds * 5 + ball.id) : LOOKS_AHEAD.has(ball.toss) && ball.vx < -0.4 ? -1 : 1;
  stamps.add(ball.toss, ball.x, ball.y, { scaleX: size * (flip || 0.05) * (1 + swim), scaleY: size * (1 - swim), angle: ball.angle * (flip < 0 ? -1 : 1), light: 0.4 });
}

/** One dot for every place, bright when it is taken; a green check when nothing is missing. For cups and pegs alike. */
function drawCount(stamps, target, seconds) {
  const y = target.base - (target.cup ? 0.24 : 0.3);
  if (target.isDone) stamps.add('count-done', target.x, y - 0.06, { scale: 1 + Math.sin(seconds * 4) * 0.05, light: 0.6 });
  else for (let i = 0; i < target.holds; i++) stamps.add(i < target.rings.length ? 'count-on' : 'count-off', target.x + (i - (target.holds - 1) / 2) * DOT.gap, y, { scale: DOT.size });
}

export function drawCups(stamps, sparks, round, seconds, lit) {
  const balls = round.rings.filter(({ toss, state }) => toss !== 'ring' && state !== 'gone');
  const cups = round.targets.filter(({ cup }) => cup);
  const isInside = (ball) => ball.state === 'hooked' || ball.aiming;
  for (const cup of cups) drawCup(stamps, cup, seconds, lit.get(cup) ?? 0, 'back');
  for (const ball of balls) if (isInside(ball)) drawBall(stamps, ball, seconds);
  for (const cup of cups) drawCup(stamps, cup, seconds, lit.get(cup) ?? 0, 'front');
  for (const target of round.targets) if (!target.isBoss) drawCount(stamps, target, seconds);
  for (const ball of balls) if (!isInside(ball)) drawBall(stamps, ball, seconds);
}
