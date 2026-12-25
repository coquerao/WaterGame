---
name: splashcade-check
description: Test Splashcade from beginning to end, take pictures of it, check the balance or make the videos. Use before every push.
---
# Checking the game

1. `npm test`: rules, bots on every tank, music, saves, input, architecture. Seconds.
2. `node tools/check/balance.mjs 20`: four kinds of players on every tank, the weak ones also after three losses. Two minutes. Add a part of a tank's name to try only that one.
   `node tools/check/fuzz.mjs 100`: random buttons, slaps, tilting, every power and challenge; nothing may break, vanish or hang.
3. `npm start`, then `NODE_PATH=$(npm root -g) node tools/check/walk.cjs /tmp/pictures`: a real browser taps through the whole game,
   wins, loses, pauses, reloads and unlocks. Minutes on a computer without a graphics card. Any error in the console fails it.
4. Look at the pictures. Tests cannot see ugly.
5. A real phone: sound after the first tap, tilt, notch, both thumbs at once, coming back from another app. No tool here can replace this.

The videos are the real game filmed picture by picture: `tools/film/README.md`. A new feature deserves a scene in `tools/film/videos.js`.
Before filming, look at one picture of every scene. The owner compares them with the game: never film an old version, and never squeeze the game to make room for words.
