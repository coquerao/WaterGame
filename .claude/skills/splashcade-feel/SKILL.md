---
name: splashcade-feel
description: Tune how Splashcade feels - jets, rings, pegs, combos, drama, shaking, buzzing, hints. Use for src/rules/tuning.js, src/app/director.js and src/app/show.js.
---
# Game feel

A toy first, a game second: pressing a button must be fun with nothing to win.

- **A press answers at once** with a squeak, a dent in the rubber, bubbles, a bent picture and a buzz. Never make it wait for anything.
- **A press never gets lost**, not even while the wave of a transition leaves the screen.
- **Rings are honest.** A ring hooks only when a peg is really between its two sides. No invisible help beyond `assist`, and `assist` looks like water.
- **Skill beats mashing.** An empty bellows gives a weak puff, so waiting for the button to be round again is worth it.
- **Left pushes right, right pushes left.** That sway is the steering; keep it noticeable (`JET.sway`).
- **Near misses are fun** (tink!, "So close!"), being robbed is not: hooked rings stay hooked.
- **The last ring** slows time, leans in and holds its breath (`round.drama`). Keep it rare: only the ring that decides.
- **When time is up** rings in the air still count. Hooking one buys time back.
- **Praise stays out of the way:** combo words are small and high (`isAside`). Only the start, fever, bosses and the end may use the middle.
- **Every win pays:** coins, a silly medal and a capsule with a friend (`rules/rewards.js`, `app/purse.js`). Nothing can be bought with real money.
- **Losing** takes a second and offers *One more try* first.

## Sizes of feedback
small (bump, tip): sound and sparks. medium (hook): + wave, points, light on the peg. large (boss hit, fever, boom): + shake, short freeze, flash.
All of it is in one table, `EVENTS` in `app/director.js`. If everything is large, nothing is.

## The gyroscope
`app/motion.js`. Tilt adds a current, a shake slaps the toy, and the light on the plastic moves. The game must never need it: some pages block it.
