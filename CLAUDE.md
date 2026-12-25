# Ringtide

The water toy from everybody's childhood, as an arcade game: two rubber buttons squirt water, rings land on pegs, bosses fight back.
The name is a working title. It lives in `src/content/names.js` (and in `index.html` and `manifest.webmanifest`).

## What the owner wants (always keep these true)
- **Bring back the childhood toy**, and make it as exciting as a pinball machine: action, combos, multi-ring, bosses, sudden challenges, great music and sounds.
- A button on the left, one on the right, and **the middle one for special powers**.
- Amazing graphics and physics. **Every change of scene is a smooth, beautiful transition**, in the game and in the video.
- Many cabinets to choose from, with art like pinball machines.
- The gyroscope when the phone has one; the game must work without it.
- Clean architecture, SOLID, DRY, easy to read. Same technology as Flopera: plain JavaScript modules, **no build step, no libraries**.
- All skills live in this repository, in `.claude/skills/`.
- Tested from beginning to end before the owner plays it.

## Commands
- `npm start` serves the game at http://localhost:8140 (`PORT` changes it); `npm test` runs all tests
- `?stage=disco-boss` opens a tank at once, `&watch` lets the bot play, `&seed=3` repeats the same round
- Balance, walkthrough and demo video: skill `ringtide-check`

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
Adding behaviour means adding an entry to a table (`EVENTS`, `POWERS`, `CHALLENGES`, `KINDS`, `BOSSES`, `EFFECTS`, `STAGES`, `TOYS`), not an `if`.

## Ideas everything depends on
- **Real physics, 120 steps a second** (`rules/tuning.js` has every number). A ring is two circles on a stick, so it really falls over a peg or bounces off its tip.
  Rising rings pass in front of the pegs; falling ones go behind the glass. Everything floats in `Water.flowAt`, bubbles too.
- **Repeatable:** the same seed and the same presses give the same round. Bots, tests and the video depend on it. No `Math.random` in the rules.
- **The bot imagines the future** (`rules/bot.js`): it tries left, right and nothing in a copy of the water. It proves every tank can be beaten, plays behind the title and acts in the video.
- **One picture:** the tank is drawn on its own layer with smooth edges, then glow, then glass, case, lamps and buttons, then the wave (`view/screen.js`).
- **The case is drawn once** into a layer (`ToyView`), so a cabinet costs nothing while playing.
- **UI is measured in tank units** (`--unit`), so menus sit inside the glass on every screen. The three buttons of the toy work in every menu.
- **Music grows in layers** and never restarts. Fever makes it faster and higher.
- **No sound and no motion sensor before a tap:** browsers forbid it.
- **Saves are repaired, never trusted** (`app/save.js`). Ids of stages and toys are in saves: do not rename them.

## Conventions
- Small files with one job and a comment on top that says what they are for. Names are plain words.
- Text in the game is short, warm and cheeky.
- The repository is public: no personal addresses, no keys, nothing we do not own. Everything is original or openly licensed; keep `CREDITS.md` true.

## Skills
Ours: `ringtide-tanks`, `ringtide-art`, `ringtide-sound`, `ringtide-feel`, `ringtide-check`. Read the matching one before working on that part.
General, from the open gamedev-skills collection (Apache-2.0, see `.claude/skills/_licenses`): `game-feel`, `game-visuals`, `shader-programming`, `physics-tuning`,
`camera-systems`, `audio-design`, `level-design`, `game-ui-ux`, `input-systems`, `performance-optimization`. Their code samples are for other engines; use the ideas.
