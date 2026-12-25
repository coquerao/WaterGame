# The film studio

Makes all our videos from the real game, picture by picture, so they are always smooth, on any computer. They end up in `videos/`, together with a poster picture each,
and https://coquerao.github.io/WaterGame/videos/ shows them.

```
npm start                                                    # in one window
NODE_PATH=$(npm root -g) node tools/film/shoot.cjs bosses    # in another: one video, or several names, or none for all nine
```

Needs Playwright with Chromium, and ffmpeg. Without a graphics card a 40-second video takes about ten minutes.

- `videos.js` is every video: scenes, captions, taps, what happens when. **Change this.** A new entry there is a new video.
- `set.js` is the real game (`Game`, menus and all) with the clock, dice, save and fingers of the film.
- `film.js` goes from scene to scene and writes the captions. It runs twice with the same dice, once for the pictures and once for the sound, so both fit exactly.
- Look at one moment without filming: open `http://localhost:8140/tools/film/?video=bosses` in a window of 540 x 960 and call `shoot(300)` (frame 300, 60 a second) in the console.
- Find good moments: `scout({ stage: 'disco-boss', seed: 4 }, 45)` lists what happens and when. Those seconds are the `from` of a scene.
  A change of the rules moves these moments: look at every scene again before filming.
