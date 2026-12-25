---
name: splashcade-comedy
description: Write jokes, duck remarks, boss taunts, medals or new ducks in Splashcade, or make something in the game funnier. Use for src/content/jokes.js, src/content/ducks.js, src/view/ducks.js and src/app/commentator.js.
---
# Comedy

People must laugh while they play, and the joke must never cost them a ring.

- **Bill is an unpaid intern**: over-confident, cowardly, on your side. He laughs at the situation, at himself, at the pegs. Never at who the player is.
- **Short.** At most 48 letters (a test checks it), one idea, the funny word last. "Is that Morse code?" beats an explanation.
- **Timing over quantity.** `commentator.js` keeps quiet for 6.5 seconds after a remark. Raise `chance` only for rare events.
- **Specific beats silly:** "I ate a sock once. Loved it." A number, a relative, an object.
- **Nothing twice in a row.** At least three lines per event; events that happen often need seven.
- **Sound tells half the joke:** slide whistle for a near miss, sad trombone for losing, rimshot for the medal, nonsense babble (`babble`) for every duck, in his own voice.
- **Faces:** rings have googly eyes (`view/faces.js`): they look where they go, panic when they fall fast, and are proud on a peg.
- Bosses are divas with everyday problems. Their taunts are in `TAUNTS`, one every 7 seconds at most.

## A new duck
One entry in `content/ducks.js` (name, line, colour, voice, what he wears), one painter per new thing in `WEARS` (`view/ducks.js`). Hats sit on (0.08, -1.05).
Only our own characters: a job or a mood, never somebody known.

## A medal
`rules/awards.js` says when, `AWARD_WORDS` says what. Special ones first; the last one always fits, so nobody goes home without.
