---
name: splashcade-sound
description: Write or change songs, instruments, drum patterns or sound effects in Splashcade. Use for src/audio and src/content/songs.
---
# Music and sound

No audio files: everything is synthesized. Songs are data, `arranger.js` turns them into notes with layers.

## A song
- Our own melodies only. `lead` is `note/beats` (`F#5/1.5 -/.5`) and must fill its bars; `chords` has one name per bar.
- Notes on the beat belong to the chord at least 80% of the time (a test checks it). Passing notes go between the beats.
- Three sections: A is a hook you can whistle after one round, B goes higher and opens up, BUILD (4 bars, `build: true`) holds its breath before the drop. Repeat A without `lead` and with a `riff`, so the band can show off.
- **Action:** minor keys, driving bass in sixteenths, short hooks that come back. No cheerful noodling: the owner called that too simple. Worlds 130-176 bpm, bosses 152-176. The first bar is the drop, and everybody plays.
- `tremolo: true` picks every note like a surf guitar; `harmony` adds a second voice from the chord, for combos.
- Every world has its own band: surf punk (bathtub), electro with a pumping kick (reef), racing-game music (arcade), village brass with a wobbling bass (slime), metal with a choir (volcano). Do not mix them.
- `python3 tools/check/listen.py` measures it: about -13 LUFS, load under 0.1, `bite` (what a phone can play) not below -12. Effects must stay as loud as the music; the biggest ones push it aside (`HUGE` in band.js).
- The band: `power` (rhythm guitar), `riff` with `riffVoice`, `hits` (horns), `perc` (extra percussion) next to bass, comp, pad, arp and drums. Parts named in `DRIVE` (band.js) go through a guitar amplifier.
- A riser before every new section and an impact on its first beat are added by the arranger.
- Layers: 0 always, 1 drums, 2 melody, 3 party. `band.intensity` opens them: 2 before the start, 3 from a combo of 3. Fever = faster and two semitones up.

## Effects
- One entry in `EFFECTS`. Tuned sounds use `tones`: they always fit the music of that moment. The bell climbs with the combo.
- **The squeak is sacred.** Players asked for squeaky buttons. It must be heard over every song.
- Anything that happens often gets a little randomness (`around`) and stays under 0.2 s.
- Phone speakers play almost nothing under 200 Hz: give low sounds a click or an overtone.

## Mix
Peaks under 0.9, songs near -16 LUFS (`tools/film` records a real session; measure it with ffmpeg `ebur128`). The kick ducks pad, chords, arp and bass.
