# Splashcade

The water toy from everybody's childhood, as an arcade game: two rubber buttons squirt water, rings land on pegs, bosses fight back.
The name was chosen by the owner on 25 December 2026 (it was called Ringtide before; `Save` still finds progress stored under that name). It lives in `src/content/names.js`
(and in `index.html`, `videos/index.html` and `manifest.webmanifest`). Before a launch: check trademark registers, app stores and the web address.

## What the owner wants (always keep these true)
- **Bring back the childhood toy**, and make it as exciting as a pinball machine: action, combos, multi-ring, bosses, sudden challenges, great music and sounds.
- A button on the left, one on the right, and **the middle one for special powers**.
- **Funny:** people should laugh a lot while they play. And **challenging:** nobody enjoys a game that is too easy. On 26 December 2026 rings "gave themselves up" and there was
  too much on the screen. So: **you win by aiming, never by mashing**, and **one look tells you what goes where**.
- **Not only rings:** many shapes, and each one swims in its own way.
- **Every win rewards the player** (coins, a medal, a prize capsule). Prizes are **alive, funny and worth collecting**: many animals, not only ducks.
- Amazing graphics and physics. **Every change of scene is a smooth, beautiful transition**. The big water wave is only for starting a tank or going to the next one, never for menus.
- A first lesson for new players, and a quick, exciting trailer before every new tank.
- **The water stays gentle.** On 25 December 2026 we tried a water cannon with blasts, swarms to shoot at, faster physics and flames; the owner could barely play and had it put back
  (it is in commit 474204c). Excitement comes from pinball, music, prizes and jokes, never from stronger or faster water. Demo videos are only filmed again when the owner asks.
- **Action music** that builds up and drops, many instruments; **every world has its own band**.
- Simple navigation: Play goes straight on, *Levels* shows every world at once.
- **Use the whole screen** on phones.
- Many cabinets to choose from, with art like pinball machines.
- The gyroscope when the phone has one; the game must work without it.
- Clean architecture, SOLID, DRY, easy to read. Same technology as Flopera: plain JavaScript modules, **no build step, no libraries**.
- All skills live in this repository, in `.claude/skills/`.
- Tested from beginning to end before the owner plays it.

## Commands
- `npm start` serves the game at http://localhost:8140 (`PORT` changes it); `npm test` runs all tests
- `?stage=disco-boss` opens a tank at once, `&watch` lets the bot play, `&seed=3` repeats the same round
- `?stage=disco-1&film` shows a trailer first
- *DEV* on the title page (`app/workshop.js`, `ui/dev-page.js`): every tank, feature, song and sound; on the glass a *DEV* button with powers, challenges, win, lose...
  It works on a pretended save (`Save.pretend`), so real progress is safe. New features deserve a chip there. **Before a launch set `hasDev: false` in `content/names.js`.**
- App icons: `NODE_PATH=$(npm root -g) node tools/icons/make.cjs` paints all ideas into `assets/icons/ideas`, with a name behind it that one becomes the icon
- A push to `main` and to `gh-pages` updates https://coquerao.github.io/WaterGame/
- Nine videos in `videos/` are filmed from the real game: `tools/film/README.md`. When the look or the rules change, film them again
- After changing rules or tanks: `node tools/check/fuzz.mjs 100` (nothing may break), `node tools/check/balance.mjs 20` and `node tools/check/tune.mjs 40` (which finds the right clock or boss health:
  88% of first tries won in the first world down to 58% in the last, nearly all after two losses, and whoever only mashes the buttons under 20%),
  and `ONLY=career` of the walkthrough (the real game from the first visit to the last boss, in seconds)
- After changing music: `python3 tools/check/listen.py` measures loudness, colour and load of every song
- Balance, walkthrough and videos: skill `splashcade-check`

## Architecture
Dependencies only point down this list. `tests/architecture.test.js` enforces it.

| Folder | Job | May import |
|---|---|---|
| `src/app` | wiring, game flow, input, motion, saving | everything |
| `src/ui` | HTML: display in the lid, words, menus | view, rules, content |
| `src/view` | WebGL2: water, 3D rings, painted bosses, cabinets, transitions | rules, content |
| `src/audio` | WebAudio: every sound is made in code | nothing |
| `src/content` | tanks, worlds, songs, cabinets, words: only data | nothing |
| `src/rules` | the game itself: pure, repeatable, no browser | nothing |

How a moment travels: `Input` -> `Game` -> `Show` -> `Round` (rules) tells events -> `Director` turns each into sound, light and words.
`Game` runs rounds, films and the wave; `Menus` has every page outside a round; `Purse` has coins and prizes; `Commentator` decides when your friend in the corner speaks.
Adding behaviour means adding an entry to a table (`EVENTS`, `POWERS`, `CHALLENGES`, `KINDS`, `SHAPES`, `CUPS`, `AWARDS`, `CLUBS`, `SPECIES`, `WEARS`, `ACTS`, `DANCES`, `SKETCHES`, `PROPS`, `PERKS`, `BOSSES`, `EFFECTS`, `STAGES`, `TOYS`), not an `if`.

## Ideas everything depends on
- **Real physics, 120 steps a second** (`rules/tuning.js` has every number). A ring is two circles on a stick, so it really falls over a peg or bounces off its tip.
  Rising rings pass in front of the pegs; falling ones go behind the glass. Everything floats in `Water.flowAt`, bubbles too.
- **Never say no where there is room to see** (the owner lost rounds to this): a full target takes one more for a bonus (`Round.#hookExtra`) and shows a green check; dots count the rest;
  a shut lid knocks you back up instead of ignoring you. `isDone` = nothing missing, `isShut` = nothing gets in now, `isOpen` = worth aiming at.
- **Whatever swims is of use:** when a kind is no longer needed, the leftovers turn into what is (`#changeUseless`). Without this a tank could never end.
- **Everybody can win:** each loss of the same tank gives more time, kinder targets and a weaker boss (`MERCY`), and somebody jokes about it.
- **The Bath Gang is the reason to come back:** 48 friends of nine species in eight clubs (`content/friends.js`). They are alive: `view/critters.js` draws a friend in any pose, `ui/puppet.js` moves it
  (a dance in `ui/dances.js` and a trick in `ui/acts.js` per species, moods, poking), `ui/hatchery.js` is the capsule that talks back and cracks when you hit it. Twins become hearts, hearts make its help stronger (`rules/perks.js`), a full club pays.
  In saves they are still called `ducks` and `duck`.
- **Nobody snaps** (`ui/moves.js`, `tests/motion.test.js`): a pose is numbers, every wish melts into the next, dances are waves that count beats (never the raw `pulse`, that is a jolt), arms and heads
  hang on springs, hats fly. Eyes change only behind a blink. The test plays everything at 60 pictures a second and measures the jumps.
- **Out of a capsule comes a comedy** (`ui/sketches.js`, 5 to 6 seconds, words in `SKETCH_LINES`, things in `view/props.js`): people must laugh when they open a prize. `enters` in `content/friends.js` casts it.
- **The pinball never touches the water** (`rules/table.js`, `view/table-view.js`): slingshots, spinners, and letters that spell a word. The whole word lights the jackpot for eleven seconds, the next thing
  in the flashing target wins it, and it pays coins too. Everything that rattles makes it bigger. Every tank without a boss has a `table`, except the very first; measure the balance after moving one.
- **Waves** (`rules/waves.js`): a tank is two or three waves of at most two targets and two kinds of things. A full wave sinks into the sand, the next one rises, leftovers change into what it needs.
  `Round.pegs` are the targets of now, `Round.targets` also what is still sinking. Surprises (`rules/surprises.js`) come one at a time and never together with a new wave.
- **What makes a game win itself** (measured): pairs of bumpers, slingshots beside a target in the middle, a strong pull (`PEG.assist`, `engageWidth`), many swimmers, three or more targets.
- **Behind a menu the toy starts again and again** (`Game.#playAlone`): that may never touch the page in front.
- **Words always fit** (`ui/fit.js`): button labels shrink to one line. Use `button()` and `relabel()`, never `textContent` on a button.
- **Shapes:** a `Swimmer` is a `Ring` or a `Ball` (everything else). `SHAPES` in `rules/tuning.js` gives each its weight, bounce, curve, flutter or hop. Cups are in `rules/pegs.js`.
- **Films in the game** (`app/lesson.js`, `app/trailer.js`) are real rounds played by the bot, with `camera.look` and `ui/film-card.js`. A tap always skips them.
- **Repeatable:** the same seed and the same presses give the same round. Bots, tests and the video depend on it. No `Math.random` in the rules.
- **The bot imagines the future** (`rules/bot.js`): it tries left, right and nothing in a copy of the water. It proves every tank can be beaten, plays behind the title and acts in the video.
- **One picture:** the tank is drawn on its own layer with smooth edges, then glow, then glass, case, lamps and buttons, then the wave (`view/screen.js`).
- **The case is drawn once** into a layer (`ToyView`), so a cabinet costs nothing while playing.
- **UI is measured in tank units** (`--unit`), so menus sit inside the glass on every screen. The three buttons of the toy work in every menu.
- **The beat drops on "GO!"**: a song waits in its `BUILD` section (drum roll, sweep, silence) until `band.drop()`. A combo of 3 brings in the whole band, the last ten seconds and fever make it faster and higher.
- **Instruments are recorded once** (`audio/sampler.js`) and then only played back, so they can be seven saws wide. `band.prepare(song)` records before anybody waits.
- **No sound and no motion sensor before a tap:** browsers forbid it.
- **Saves are repaired, never trusted** (`app/save.js`). Ids of stages and toys are in saves: do not rename them.

## Conventions
- Small files with one job and a comment on top that says what they are for. Names are plain words.
- Text in the game is short, warm and cheeky.
- The repository is public: no personal addresses, no keys, nothing we do not own. Everything is original or openly licensed; keep `CREDITS.md` true.

## Skills
Ours: `splashcade-comedy`, `splashcade-tanks`, `splashcade-art`, `splashcade-sound`, `splashcade-feel`, `splashcade-check`. Read the matching one before working on that part.
General, from the open gamedev-skills collection (Apache-2.0, see `.claude/skills/_licenses`): `game-feel`, `game-visuals`, `shader-programming`, `physics-tuning`,
`camera-systems`, `audio-design`, `level-design`, `game-ui-ux`, `input-systems`, `performance-optimization`. Their code samples are for other engines; use the ideas.
