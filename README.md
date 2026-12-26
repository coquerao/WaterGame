# Splashcade

**The water toy that fights back.** You know it: a plastic tank, two rubber buttons, little rings that never land where you want. We put it back in the water. It remembers you.

**Play:** https://coquerao.github.io/WaterGame/ (phone or computer, sound on!)

**[Watch the videos](https://coquerao.github.io/WaterGame/videos/)**

| [<img src="videos/trailer.jpg" width="200" alt="The trailer">](videos/trailer.mp4) | [<img src="videos/how-to-play.jpg" width="200" alt="How to play">](videos/how-to-play.mp4) | [<img src="videos/ten-shapes.jpg" width="200" alt="Ten things to toss">](videos/ten-shapes.mp4) |
|---|---|---|
| The trailer | How to play | Ten things to toss |
| [<img src="videos/five-worlds.jpg" width="200" alt="Five worlds, five bands">](videos/five-worlds.mp4) | [<img src="videos/bosses.jpg" width="200" alt="Five bosses">](videos/bosses.mp4) | [<img src="videos/powers-and-surprises.jpg" width="200" alt="Powers and surprises">](videos/powers-and-surprises.mp4) |
| Five worlds, five bands | Five bosses | Powers and surprises |
| [<img src="videos/prizes-and-ducks.jpg" width="200" alt="Prizes and ducks">](videos/prizes-and-ducks.mp4) | [<img src="videos/cabinets.jpg" width="200" alt="Fourteen cabinets">](videos/cabinets.mp4) | [<img src="videos/meet-bill.jpg" width="200" alt="Meet Bill">](videos/meet-bill.mp4) |
| Prizes and ducks | Fourteen cabinets | Meet Bill |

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
- The Bath Gang: 48 ducks, frogs, penguins, cats, pigs, crocodiles, axolotls, hippos and sharks who hatch from talking capsules, sit in the corner, help you and comment on everything you do
- Pinball in the water: bumpers, slingshots, spinners, and letters that light the jackpot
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
| the friends in the capsules | `src/content/friends.js`, `src/view/species.js`, `src/view/wears.js`, `src/ui/puppet.js` |
| the pinball | `src/rules/table.js`, `src/view/table-view.js`, and `table` in `src/content/stages.js` |
| how something you toss swims | `SHAPES` in `src/rules/tuning.js` |
| the name of the game | `src/content/names.js`, `index.html`, `manifest.webmanifest` |
| the videos | `tools/film/videos.js` |

The requirements and the architecture are in [CLAUDE.md](CLAUDE.md), the research in [docs/research.md](docs/research.md), licences in [CREDITS.md](CREDITS.md).
