# The film studio

Makes the demo video from the real game, picture by picture, so it is always 60 pictures a second, on any computer.

```
npm start                                                          # in one window
NODE_PATH=$(npm root -g) node tools/film/shoot.cjs tools/film/out  # in another: writes demo.mp4
ONLY=sound ... or ONLY=picture ...                                 # only one half
```

Needs Playwright with Chromium, and ffmpeg. About 15 minutes without a graphics card.

- `script.js` is the video: scenes, captions, music, what happens when. Change this.
- `film.js` moves the game with its own clock. It runs twice with the same dice, once for the pictures and once for the sound, so both fit exactly.
- To find good moments: open `http://localhost:8140/tools/film/` and call `scout('disco-boss')` in the console.
