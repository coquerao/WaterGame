---
name: splashcade-feel
description: Tune how Splashcade feels - jets, rings, pegs, combos, drama, shaking, buzzing, hints. Use for src/rules/tuning.js, src/app/director.js and src/app/show.js.
---
# Game feel

A toy first, a game second: pressing a button must be fun with nothing to win.

- **A press is a shot.** It answers at once with a thump, a column of water, a ring of light out of the button, a recoil of the cannon and the picture, and a buzz. Never make it wait for anything.
- **A press never gets lost**, not even while the wave of a transition leaves the screen.
- **Rings are honest.** A ring hooks only when a peg is really between its two sides. No invisible help beyond `assist`, and `assist` looks like water.
- **Mashing must feel great** (children do it): rapid fire, never a weak puff. **Skill wins:** aiming, chains and blasts fill the targets, and the clock is tight enough that mashing alone loses about half of the time.
- **Speed:** things fall about five units a second. The first version was slower, and people were bored.
- **Never three quiet seconds.** `tests/action.test.js` measures it with a player who sees no future. A quiet tank needs more swarms or more in the water, not more words.
- **Left pushes right, right pushes left.** That sway is the steering; keep it noticeable (`JET.sway`).
- **Near misses are fun** (tink!, "So close!"), being robbed is not: hooked rings stay hooked.
- **The last ring** slows time, leans in and holds its breath (`round.drama`). Keep it rare: only the ring that decides.
- **When time is up** rings in the air still count. Hooking one buys time back.
- **Praise stays out of the way:** combo words are small and high (`isAside`). Only the start, fever, bosses and the end may use the middle.
- **Every win pays:** coins, a silly medal and a capsule with a duck (`rules/rewards.js`, `app/purse.js`). Nothing can be bought with real money.
- **Losing** takes a second and offers *One more try* first.

## Sizes of feedback
small (bump, tip): sound and sparks. medium (hook, pop, blast): + wave, points, light on the peg. large (boss hit, fever, boom): + shake, short freeze, flash.
All of it is in one table, `EVENTS` in `app/director.js`. If everything is large, nothing is.

## The gyroscope
`app/motion.js`. Tilt adds a current, a shake slaps the toy, and the light on the plastic moves. The game must never need it: some pages block it.
