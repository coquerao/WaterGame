---
name: splashcade-sound
description: Write or change songs, instruments, drum patterns or sound effects in Splashcade. Use for src/audio and src/content/songs.
---
# Music and sound

No audio files: everything is synthesized. Songs are data, `arranger.js` turns them into notes with layers.

## A song
- Our own melodies only. `lead` is `note/beats` (`F#5/1.5 -/.5`) and must fill its bars; `chords` has one name per bar.
- Notes on the beat belong to the chord at least 80% of the time (a test checks it). Passing notes go between the beats.
- Two sections: A is a hook you can whistle after one round, B goes higher and opens up. Repeat A with another voice.
- Fast and full: worlds 134-174 bpm, bosses 142-168. The owner found slower music boring. The first bar must already sound like the world.
- Every world has its own band: surf rock (bathtub), disco with strings and horns (reef), chip music with guitar (arcade), village brass (slime), metal (volcano). Do not mix them.
- The band: `power` (rhythm guitar), `riff` with `riffVoice`, `hits` (horns), `perc` (extra percussion) next to bass, comp, pad, arp and drums. Parts named in `DRIVE` (band.js) go through a guitar amplifier.
- A riser before every new section and an impact on its first beat are added by the arranger.
- Layers: 0 always, 1 drums, 2 melody, 3 party. `band.intensity` opens them: 2 before the start, 3 from "Go!". Fever = faster and two semitones up.

## Effects
- One entry in `EFFECTS`. Tuned sounds use `tones`: they always fit the music of that moment. The bell climbs with the combo.
- **The squeak is sacred.** Players asked for squeaky buttons. It must be heard over every song.
- Anything that happens often gets a little randomness (`around`) and stays under 0.2 s.
- Phone speakers play almost nothing under 200 Hz: give low sounds a click or an overtone.

## Mix
Peaks under 0.9, songs near -16 LUFS (`tools/film` records a real session; measure it with ffmpeg `ebur128`). The kick ducks pad, chords, arp and bass.
