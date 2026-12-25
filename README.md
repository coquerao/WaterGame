# Ringtide

**The water toy that fights back.** You know it: a plastic tank, two rubber buttons, little rings that never land where you want. We put it back in the water. It remembers you.

**Play:** https://coquerao.github.io/WaterGame/ (phone or computer, sound on!)

[<img src="assets/demo.jpg" width="270" alt="Watch the demo video">](assets/demo.mp4)

## How to play
- **Left and right button:** squirt water. Left pushes the rings to the right, right pushes them to the left. Wait until the button is round again for a full blast.
- **Middle button:** your special power, when you caught one: magnet, geyser, slow-mo, thunder, twins or rainbow.
- **Tilt and shake** the phone (switch it on in Settings), or swipe over the glass to slap the toy.
- On a keyboard: arrows, space, Q and E, P.

## What is in it
- 20 tanks in five worlds: Bathtub Rumble, Disco Reef, Sunken Arcade, Slime Factory and Volcano Trench. Each has its own band
- Ten things to toss, and all of them swim differently: rings, ducklings, socks, mirror balls, stars, coins, bowling balls, frogs, bananas and pearls
- Five bosses with bad manners: Sir Quackalot, Madame Octavia, Captain Pinch, Gurgle and Grandma Lantern
- Combos, multi-ring fever, six powers and nine challenges that appear when you least expect them
- Bill, a rubber duck who comments on everything you do, and 23 relatives to find in prize capsules. Every win gives one
- A short trailer before every new tank
- 14 pinball-style cabinets with their own art and lights
- *Arcade run*: all tanks, one clock. *The old toy*: no clock at all
- 12 original songs that grow with the action. No ads, nothing to buy, no sign-up

## Run it yourself
You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install or build.

```
npm start     # then open http://localhost:8140
npm test
```

## Change it
| I want to change... | Look in |
|---|---|
| a tank | `src/content/stages.js` |
| how the water and the rings feel | `src/rules/tuning.js` |
| a boss | `src/rules/bosses/`, `src/view/bosses/` |
| powers and challenges | `src/rules/powers.js`, `src/rules/challenges.js` |
| what happens on every event (sound, light, words) | `src/app/director.js` |
| a song or a sound | `src/content/songs/`, `src/audio/effects.js` |
| a cabinet | `src/content/toys.js`, `src/view/cases/` |
| a scene | `src/view/scenery/` |
| the words and the jokes | `src/content/words.js`, `src/content/jokes.js` |
| the ducks | `src/content/ducks.js`, `src/view/ducks.js` |
| how something you toss swims | `SHAPES` in `src/rules/tuning.js` |
| the name of the game | `src/content/names.js`, `index.html`, `manifest.webmanifest` |
| the demo video | `tools/film/script.js` |

The requirements and the architecture are in [CLAUDE.md](CLAUDE.md), the research in [docs/research.md](docs/research.md), licences in [CREDITS.md](CREDITS.md).
