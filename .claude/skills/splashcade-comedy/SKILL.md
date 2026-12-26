---
name: splashcade-comedy
description: Write jokes, friends' remarks, boss taunts, medals or new friends in Splashcade, or make something in the game funnier. Use for src/content/jokes.js, src/content/friends.js, src/view/species.js, src/view/wears.js, src/ui/puppet.js and src/app/commentator.js.
---
# Comedy

People must laugh while they play, and the joke must never cost them a ring.

- **Bill is an unpaid intern**: over-confident, cowardly, on your side. He laughs at the situation, at himself, at the pegs. Never at who the player is.
- **Short.** At most 48 letters (a test checks it), one idea, the funny word last. "Is that Morse code?" beats an explanation.
- **Timing over quantity.** `commentator.js` keeps quiet for 6.5 seconds after a remark. Raise `chance` only for rare events.
- **Specific beats silly:** "I ate a sock once. Loved it." A number, a relative, an object.
- **Nothing twice in a row.** At least three lines per event; events that happen often need seven.
- **Sound tells half the joke:** slide whistle for a near miss, sad trombone for losing, rimshot for the medal, nonsense babble (`babble`) for every friend, in its own voice.
- **Faces:** rings have googly eyes (`view/faces.js`): they look where they go, panic when they fall fast, and are proud on a peg.
- Bosses are divas with everyday problems. Their taunts are in `TAUNTS`, one every 7 seconds at most.

## A new friend
One entry in a club of `content/friends.js`: id, species, name, line, `says` (its first words, 48 letters at most), colour, voice, rarity, what it wears. A club has six members.
A new thing to wear is one painter in `WEARS` (`view/wears.js`). All species share one skeleton, so every hat fits everybody: the head is at (0.08, -0.52), hats sit on (0.08, -1.05).
A new species needs an entry in `SPECIES` (looks), `SPECIES_WORDS` (what it has instead of feathers, and how it helps), `PERKS` (the help) a trick in `ACTS` (`ui/acts.js`) and a dance in `DANCES` (`ui/dances.js`).
Shared remarks use `{fluff}` and `{nose}`, so a frog never talks about its feathers. The capsule talks too: `INSIDE` and `POKED` in `content/jokes.js`.
See them on the DEV page: every kind of capsule, twins, a full club.

## A comedy (what happens when a capsule opens)
One entry in `SKETCHES` (`ui/sketches.js`) and its words in `SKETCH_LINES` (`content/jokes.js`); then cast it with `enters` in `content/friends.js`: the sketch must fit who the friend is.
- Five or six seconds. Calm first, one surprise, then **a beat of silence while it looks at you**. The look is the joke.
- Show, do not tell: it falls over first and only then says "I meant that."
- Use `through(s, [[second, value], ...])`, `between`, `jump`, `jelly` from `ui/moves.js`: they cannot snap. Hide a real cut behind a puff or a lid (`isHidden`).
- Sound on the action, not before it: slide whistle for falling, `bonk` for landing, `dunDun` for being caught, `crickets` for nothing.
- Every comedy has a chip on the DEV page. Watch it there, and run `tests/motion.test.js`.

## A medal
`rules/awards.js` says when, `AWARD_WORDS` says what. Special ones first; the last one always fits, so nobody goes home without.
