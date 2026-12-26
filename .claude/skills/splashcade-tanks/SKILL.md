---
name: splashcade-tanks
description: Add or change a tank (stage), boss, challenge, power or drifting creature in Splashcade. Use for src/content/stages.js and src/rules.
---
# Tanks, bosses and surprises

The tank is 10 wide (x -5..5) and 15.5 high (y 0..15.5, up is up). The two nozzles are at x -2.7 and 2.7.

## A tank
One entry in `content/stages.js`; the comment there explains every field.
- Keep pegs at |x| < 3.6 (swing included) and y between 4 and 12. A ring needs about 1.9 between two pegs.
- One good squeeze lifts a ring to about y 12, half a squeeze to about 5. Low pegs are gentle, high pegs need a full bellows.
- With `cup` a target takes something else than rings. `CUPS` (rules/pegs.js) says what and how wide; `SHAPES` (rules/tuning.js) says how that thing swims:
  heavy, bouncy, fluttering, curving, hopping. Every shape must feel different with closed eyes. At most three kinds in one tank.
- `assist`: 1.2 friendly, 0.85 normal, 0.55 hard. It is the strongest difficulty knob; seconds come second.
- Teach, test, twist: a new thing appears alone first. New worlds start calmer than the last one ended.
- 8 to 14 rings per tank. Longer feels like work.

## A boss
One file in `rules/bosses/` (a `move` and a `plan`, a generator that yields seconds), one drawing in `view/bosses/`, words in `BOSS_WORDS`,
a voice in `audio/effects.js`, and an entry in both index files and in `BOSS_VOICE` (app/director.js).
- Every attack has a warning of 0.7 to 0.95 s with its own sound and a changed face. No surprise ever costs a ring.
- Every boss has one idea only he has, and one moment when he is weak (`mood = 'dizzy'`: bumps count three times).
- Bumping him counts a little, hooking his golden peg counts a lot. So something always happens.

## A new shape
`SHAPES`, `CUPS`, a painting for the thing and for the back and front of its cup (`view/toss-parts.js`), a card in `TARGET_CARDS` and a word in `TOSSED` (content/trailers.js).
A cup that opens and shuts also needs a line in `LIDS` (view/cups-view.js).

## A challenge, a power, a creature
One entry in `CHALLENGES`, `POWERS` or `KINDS`, its words in `content/words.js`, its look in `view/power-look.js` or `view/things-view.js`.
`npm test` tells what you forgot. A power must clean up after itself (`end`).

## Check
`node tools/check/balance.mjs` lets a sharp, a casual, a human (sees no future, `players.js`) and a random player try every tank. Wanted: human wins 14 to 20 of 20 and all of them after three losses, sharp and casual win at least 7 of 10,
random at most 5 of 10 and never quickly (the first boss may be kinder). The owner wants it challenging: when in doubt, shorten the clock. Watch it: `?stage=<id>&watch&seed=3`.

## The pinball of a tank
`table: { word, slings, spinners }` in `content/stages.js`, rules in `rules/table.js`, numbers in `TABLE` (`rules/tuning.js`).
- `word`: four letters, the same word for a whole world. They hang at the top, so shooting high is worth something.
- `slings`: heights where nothing else sits near the wall; a number means both walls. `spinners`: where things often fly through, never inside a target or a bumper (a test watches).
- An ordinary player should win one or two jackpots per tank. More, and nobody cares any more.
- One bumper at most. Bumpers and slingshots throw things onto targets by accident: measure with `tools/check/tune.mjs 40 <tank>` and read the masher's column.

## Waves
`waves: [[target, target], [target]]`. Never more than two targets, two kinds, five `rings`. Begin with a quiet pair, end with something that moves.
A target that moves alone in the middle: `dx` up to 1.8 and a `period` of 7 or more, or nobody hits it. A wave should take an ordinary person 20 to 40 seconds.
