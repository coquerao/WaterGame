/**
 * Every sound that is not music. Add an entry and play it with band.effect('name', options).
 * A sound gets a kit: { note, slide, hiss, tones, time } where `tones` are high notes that fit the music right now.
 */
const around = (value, part) => value * (1 + (Math.random() * 2 - 1) * part); // no sound is ever exactly the same twice

const run = (kit, name, steps, { gap = 0.06, seconds = 0.18, loudness = 0.8 } = {}) => steps.forEach((step, i) => kit.note(name, { late: i * gap, seconds, midi: step, loudness }));

/** Science calls it "lip vibration". */
const raspberry = (slide, late, seconds) => { for (let i = 0; i < seconds * 26; i++) slide({ late: late + i / 26, seconds: 0.045, level: 0.26, from: around(118 - i * 2, 0.16), to: 74, type: 'sawtooth' }); };

export const EFFECTS = {
  // the toy
  squeak({ slide, hiss }, { power = 1 }) {
    const pitch = around(720, 0.12);
    slide({ seconds: 0.055, level: 0.24, from: pitch, to: pitch * 1.75, type: 'triangle' });
    slide({ late: 0.05, seconds: 0.07, level: 0.168, from: pitch * 1.6, to: pitch * 1.15, type: 'triangle' });
    hiss({ seconds: 0.12 + 0.22 * power, level: 0.42 + 0.34 * power, from: 500, to: 2300, q: 0.7, attack: 0.02 });
    slide({ seconds: 0.11, level: 0.5 * power, from: 170, to: 80 });
  },
  release({ slide }) { slide({ seconds: 0.07, level: 0.143, from: around(1250, 0.1), to: 760, type: 'triangle' }); },
  bubble({ slide }) { const pitch = around(620, 0.4); slide({ seconds: 0.07, level: 0.09, from: pitch, to: pitch * 2.1 }); },
  wall({ slide }) { slide({ seconds: 0.05, level: 0.216, from: around(430, 0.1), to: 280, type: 'triangle' }); },
  floor({ slide }) { slide({ seconds: 0.06, level: 0.096, from: around(260, 0.1), to: 170, type: 'triangle' }); },
  tip({ slide }) { for (const [ratio, level] of [[1, 0.27], [2.76, 0.14]]) slide({ seconds: 0.13, level, from: around(1500, 0.05) * ratio }); },
  nudge({ slide, hiss }) { slide({ seconds: 0.16, level: 0.6, from: 150, to: 70 }); hiss({ seconds: 0.25, level: 0.21, from: 900, to: 300 }); },

  // rings: the higher the combo, the higher the bell
  hook({ note, slide, hiss, tones }, { combo = 1, isMatch = false }) {
    const step = Math.min(tones.length - 3, combo + 1);
    slide({ seconds: 0.09, level: 0.34, from: 260, to: 720 });
    hiss({ seconds: 0.1, level: 0.12, type: 'highpass', from: 5000 });
    note('bell', { seconds: 0.5, midi: tones[step], loudness: 1 });
    note('bell', { late: 0.06, seconds: 0.5, midi: tones[step + 1], loudness: 0.7 });
    if (isMatch) note('bell', { late: 0.12, seconds: 0.7, midi: tones[step + 2], loudness: 0.8 });
  },
  nearMiss({ slide }) { const top = around(1150, 0.15); slide({ late: 0.02, seconds: 0.36, level: 0.2, from: top, to: top * 0.42, type: 'triangle' }); slide({ late: 0.36, seconds: 0.09, level: 0.16, from: top * 0.42, to: top * 0.6, type: 'triangle' }); }, // a slide whistle that gives up
  pegFull(kit) { run(kit, 'super', kit.tones.slice(1, 6), { gap: 0.055, seconds: 0.16, loudness: 0.8 }); kit.hiss({ seconds: 0.9, level: 0.15, type: 'highpass', from: 6000 }); },
  comboLost({ note, home }) { note('trumpet', { seconds: 0.16, midi: home[0] - 10, loudness: 0.7 }); note('trumpet', { late: 0.2, seconds: 0.4, midi: home[0] - 11, loudness: 0.7 }); }, // wah, waah
  ringIn({ slide }) { slide({ seconds: 0.12, level: 0.216, from: 900, to: 260 }); },
  bump({ slide, note, tones }) {
    slide({ seconds: 0.18, level: 0.612, from: 130, to: 430, bend: 0.06, type: 'triangle' });
    for (let i = 0; i < 5; i++) slide({ late: 0.05 + i * 0.045, seconds: 0.05, level: 0.16 - i * 0.025, from: 300 + (i % 2) * 170, to: 470 - (i % 2) * 170, type: 'triangle' }); // boi-oi-oing
    note('marimba', { seconds: 0.12, midi: tones[Math.floor(Math.random() * 4)], loudness: 0.9 });
  },
  sling({ slide, hiss }) { // a rubber band
    slide({ seconds: 0.05, level: 0.5, from: 900, to: 240, type: 'square', attack: 0.001 });
    for (let i = 0; i < 4; i++) slide({ late: 0.03 + i * 0.04, seconds: 0.05, level: 0.26 - i * 0.05, from: 190 + (i % 2) * 90, to: 280 - (i % 2) * 90, type: 'triangle' });
    hiss({ seconds: 0.03, level: 0.4, type: 'highpass', from: 3000 });
  },
  spin({ slide }, { speed = 10 }) { const pitch = 900 + speed * 34; slide({ seconds: 0.035, level: 0.16, from: pitch, to: pitch * 0.92, type: 'square', attack: 0.001 }); slide({ seconds: 0.07, level: 0.1, from: pitch * 2.7 }); },
  letter({ note, slide, home }, { count = 1 }) { const midi = home[Math.min(5, count)] + 12; note('bell', { seconds: 0.5, midi, loudness: 0.9 }); note('glass', { late: 0.05, seconds: 0.4, midi: midi + 12, loudness: 0.5 }); slide({ seconds: 0.05, level: 0.2, from: 500, to: 1400, type: 'triangle' }); },
  jackpotLit(kit) { for (let i = 0; i < 12; i++) kit.slide({ late: i * 0.05, seconds: 0.045, level: 0.12, from: 880 + i * 95, type: 'square' }); run(kit, 'super', [0, 2, 3, 5].map((i) => kit.home[i]), { gap: 0.09, seconds: 0.24, loudness: 0.9 }); },
  /** Bells, a fanfare and a bucket of coins. */
  jackpot(kit) {
    for (let i = 0; i < 14; i++) kit.slide({ late: i * 0.055, seconds: 0.05, level: 0.13, from: i % 2 ? 1319 : 988, type: 'square' });
    run(kit, 'bell', [0, 2, 3, 5, 3, 5].map((i) => kit.home[i] + 12), { gap: 0.09, seconds: 0.6, loudness: 1 });
    for (const step of [0, 1, 2, 3]) kit.note('brass', { late: 0.5, seconds: 0.9, midi: kit.home[step], loudness: 0.9 });
    kit.hiss({ late: 0.5, seconds: 1.3, level: 0.3, type: 'highpass', from: 5000 });
    kit.slide({ seconds: 0.4, level: 0.7, from: 160, to: 40 });
  },
  /** A wave is full: the targets sink with a gulp. */
  waveFull(kit) { run(kit, 'super', [0, 2, 4, 5].map((i) => kit.home[i] + 12), { gap: 0.07, seconds: 0.3, loudness: 0.8 }); kit.slide({ late: 0.55, seconds: 0.5, level: 0.4, from: 320, to: 70, type: 'triangle' }); },
  waveRise({ slide, hiss, note, home }) { slide({ seconds: 0.55, level: 0.45, from: 90, to: 420, type: 'triangle' }); hiss({ seconds: 0.6, level: 0.3, type: 'bandpass', from: 400, to: 2600 }); note('brass', { late: 0.5, seconds: 0.35, midi: home[2] + 12, loudness: 0.8 }); },
  pop({ slide, hiss }) { hiss({ seconds: 0.09, level: 0.672, from: 1900, to: 600 }); slide({ seconds: 0.2, level: 0.512, from: 620, to: 90 }); raspberry(slide, 0.12, 0.42); },

  // surprises
  powerGot(kit) { run(kit, 'glass', [0, 2, 4, 6].map((i) => kit.tones[i]), { gap: 0.05, seconds: 0.24 }); kit.slide({ seconds: 0.14, level: 0.22, from: 420, to: 1300 }); },
  magnet({ slide }) { for (const late of [0, 0.12, 0.24]) slide({ late, seconds: 0.34, level: 0.13, from: 90, to: 360, type: 'sawtooth' }); },
  geyser({ slide, hiss }) { hiss({ seconds: 1.2, level: 0.55, from: 260, to: 3800, q: 0.5, attack: 0.12 }); slide({ seconds: 0.9, level: 0.38, from: 55, to: 210 }); },
  slow({ slide }) { for (const from of [880, 1108]) slide({ seconds: 1, level: 0.12, from, to: from / 4, type: 'triangle' }); },
  thunder({ slide, hiss }) {
    hiss({ seconds: 0.07, level: 0.91, type: 'highpass', from: 3000 });
    hiss({ late: 0.05, seconds: 1.1, level: 0.65, from: 700, to: 90, q: 0.4 });
    slide({ seconds: 0.35, level: 0.416, from: 1700, to: 60, type: 'sawtooth' });
  },
  twins({ slide }) { for (const late of [0, 0.1]) slide({ late, seconds: 0.15, level: 0.24, from: 380, to: 900, type: 'triangle' }); },
  rainbow(kit) { run(kit, 'bell', kit.tones.slice(0, 8), { gap: 0.045, seconds: 0.3, loudness: 0.75 }); },
  powerEnd({ slide }) { slide({ seconds: 0.2, level: 0.144, from: 620, to: 310, type: 'triangle' }); },
  challenge(kit) { for (const late of [0, 0.14, 0.28]) kit.note('brass', { late, seconds: 0.1, midi: kit.tones[late ? 2 : 0] - 12, loudness: 1.1 }); kit.note('brass', { late: 0.42, seconds: 0.4, midi: kit.tones[3] - 12, loudness: 1.2 }); },
  challengeWon(kit) { run(kit, 'brass', [0, 1, 2, 3, 4].map((i) => kit.tones[i]), { gap: 0.07, seconds: 0.15, loudness: 1 }); kit.note('super', { late: 0.36, seconds: 0.6, midi: kit.tones[5], loudness: 1 }); },
  challengeLost({ slide }) { for (const [late, from] of [[0, 392], [0.18, 330], [0.36, 262]]) for (const detune of [1, 1.012]) slide({ late, seconds: 0.24, level: 0.1, from: from * detune, to: from * 0.9 * detune, type: 'square' }); raspberry(slide, 0.6, 0.35); }, // a kazoo that has lost hope
  fever(kit) {
    kit.hiss({ seconds: 0.9, level: 0.32, from: 400, to: 9000, q: 1.2, attack: 0.7 });
    for (let i = 0; i < 12; i++) kit.note('super', { late: i * 0.055, seconds: 0.07, midi: kit.tones[i % 4] + 12 * Math.floor(i / 8), loudness: 0.75 });
    for (const step of [0, 2, 4]) kit.note('super', { late: 0.7, seconds: 0.8, midi: kit.tones[step], loudness: 0.9 });
    kit.hiss({ late: 0.7, seconds: 1.4, level: 0.35, type: 'highpass', from: 5000 });
  },
  fish({ slide }) { slide({ seconds: 0.09, level: 0.22, from: 760, to: 1500 }); slide({ late: 0.07, seconds: 0.09, level: 0.17, from: 1150, to: 2100 }); },

  // comedy
  /** Your friend speaks fluent nonsense. @param voice 1 = Bill */
  babble({ slide }, { syllables = 6, voice = 1 }) {
    for (let i = 0; i < syllables; i++) {
      const late = i * 0.115;
      const from = around(330, 0.22) * voice * (i === syllables - 1 ? 1.25 : 1);
      const to = from * around(1.05, 0.25);
      slide({ late, seconds: 0.1, level: 0.13, from, to, type: 'sawtooth', attack: 0.012 });
      slide({ late, seconds: 0.09, level: 0.12, from: from * 2.6, to: to * around(3.3, 0.2), type: 'square', attack: 0.015 }); // the nose
    }
  },
  honk({ slide }) { const from = around(410, 0.25); for (const [ratio, level, type] of [[1, 0.26, 'sawtooth'], [1.51, 0.16, 'square']]) { slide({ seconds: 0.09, level, from: from * ratio, to: from * ratio * 1.12, type }); slide({ late: 0.09, seconds: 0.13, level, from: from * ratio * 1.1, to: from * ratio * 0.7, type }); } },
  // everybody has a voice
  ribbit({ slide }) { for (const late of [0, 0.16]) for (let i = 0; i < 4; i++) slide({ late: late + i * 0.022, seconds: 0.03, level: 0.34, from: around(210, 0.05) + late * 700, to: 330 + late * 700, type: 'sawtooth' }); },
  squawk({ slide }) { slide({ seconds: 0.2, level: 0.28, from: 620, to: 1150, bend: 0.06, type: 'sawtooth' }); slide({ late: 0.12, seconds: 0.2, level: 0.24, from: 1150, to: 480, type: 'square' }); },
  meow({ slide }) { for (const [ratio, level] of [[1, 0.24], [2.02, 0.13], [3.01, 0.06]]) { slide({ seconds: 0.24, level, from: 480 * ratio, to: 880 * ratio, type: 'sawtooth', attack: 0.05 }); slide({ late: 0.2, seconds: 0.4, level, from: 880 * ratio, to: 420 * ratio, type: 'sawtooth', attack: 0.02 }); } },
  oink({ slide, hiss }) { for (const late of [0, 0.17]) { for (let i = 0; i < 5; i++) slide({ late: late + i * 0.02, seconds: 0.03, level: 0.32, from: around(150, 0.1) + i * 22, to: 120, type: 'sawtooth' }); hiss({ late, seconds: 0.12, level: 0.26, from: 700, to: 1500, q: 2 }); } },
  snap({ slide, hiss }) { hiss({ seconds: 0.04, level: 0.7, from: 2600, q: 1 }); slide({ seconds: 0.09, level: 0.6, from: 520, to: 90, type: 'square', attack: 0.001 }); },
  bloop({ slide }) { slide({ seconds: 0.16, level: 0.36, from: around(260, 0.15), to: 980, bend: 0.13 }); slide({ late: 0.13, seconds: 0.09, level: 0.2, from: 980, to: 620 }); },
  roar({ slide, hiss }) { for (const from of [170, 178, 262]) slide({ seconds: 0.75, level: 0.22, from, to: from * 2.1, bend: 0.22, type: 'sawtooth', attack: 0.05 }); hiss({ seconds: 0.7, level: 0.3, from: 500, to: 1800, attack: 0.1 }); slide({ late: 0.8, seconds: 0.13, level: 0.24, from: 1250, to: 1900, type: 'triangle' }); }, // and then it squeaks
  splat({ hiss, slide }) { hiss({ seconds: 0.16, level: 0.7, from: 900, to: 260, q: 0.6 }); slide({ seconds: 0.12, level: 0.5, from: 240, to: 70 }); for (let i = 0; i < 6; i++) slide({ late: 0.35 + i * 0.11, seconds: 0.1, level: 0.09, from: 900 - i * 90, to: 700 - i * 90, type: 'triangle' }); }, // slides down the glass, squeaking
  // comedy
  gasp({ hiss, slide }) { hiss({ seconds: 0.42, level: 0.95, type: 'bandpass', from: 500, to: 2600 }); slide({ seconds: 0.4, level: 0.19, from: 260, to: 620, type: 'triangle', attack: 0.1 }); },
  /** A balloon that nobody tied. */
  deflate({ slide, hiss }) { for (let i = 0; i < 40; i++) slide({ late: i * 0.049, seconds: 0.06, level: 0.53, from: around(330 + 190 * Math.sin(i * 0.55) - i * 3, 0.08), to: 170 - i, type: 'sawtooth' }); hiss({ seconds: 2, level: 0.35, type: 'bandpass', from: 1800, to: 500 }); },
  crickets({ slide }) { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) slide({ late: k * 0.46 + i * 0.05, seconds: 0.03, level: 0.26, from: 4300, to: 4500, type: 'sine', attack: 0.004 }); },
  slip({ slide }) { slide({ seconds: 0.62, level: 0.3, from: 1500, to: 260, type: 'triangle' }); slide({ seconds: 0.62, level: 0.09, from: 3000, to: 520 }); },
  bonk({ slide, hiss }) { slide({ seconds: 0.16, level: 0.6, from: 310, to: 120, type: 'triangle', attack: 0.001 }); slide({ seconds: 0.3, level: 0.4, from: 95, to: 48 }); hiss({ seconds: 0.03, level: 0.4, type: 'highpass', from: 2500 }); },
  camera({ hiss, slide }) { hiss({ seconds: 0.025, level: 0.69, type: 'highpass', from: 4000 }); hiss({ late: 0.07, seconds: 0.04, level: 0.56, type: 'highpass', from: 2600 }); slide({ late: 0.1, seconds: 0.5, level: 0.06, from: 2400, to: 6200 }); },
  tiptoe({ note, home }) { for (const [i, step] of [0, 1, 0].entries()) note('chip', { late: i * 0.2, seconds: 0.08, midi: home[step] - 12, loudness: 0.99 }); },
  snore({ slide, hiss }) { for (let i = 0; i < 13; i++) slide({ late: i * 0.045, seconds: 0.05, level: 0.52, from: around(92, 0.08), to: 70, type: 'sawtooth' }); hiss({ late: 0.75, seconds: 0.5, level: 0.62, type: 'bandpass', from: 1500, to: 600 }); },
  fly({ slide }) { for (let i = 0; i < 26; i++) slide({ late: i * 0.04, seconds: 0.045, level: 0.3, from: 215 + 34 * Math.sin(i * 0.8), to: 215 + 34 * Math.sin((i + 1) * 0.8), type: 'sawtooth', attack: 0.004 }); },
  sneeze({ hiss, slide }) { hiss({ seconds: 0.34, level: 0.8, type: 'bandpass', from: 3200, to: 700 }); slide({ seconds: 0.2, level: 0.4, from: 900, to: 240, type: 'square' }); },
  strut({ note, home }) { for (const [late, step] of [[0, 0], [0.42, 0], [0.63, 2], [0.84, 0], [1.26, 3], [1.68, 2], [2.1, 0]]) note('wub', { late, seconds: 0.18, midi: home[step] - 24, loudness: 0.8 }); },
  magic(kit) { run(kit, 'glass', [0, 1, 2, 3, 4, 5].map((i) => kit.home[i] + 24), { gap: 0.045, seconds: 0.5, loudness: 0.6 }); kit.hiss({ seconds: 0.4, level: 0.45, type: 'bandpass', from: 700, to: 2400 }); },
  /** Dun dun DUN. */
  dunDun({ note, home }) { for (const [late, down, seconds] of [[0, 0, 0.14], [0.2, 0, 0.14], [0.4, 1, 0.9]]) for (const lower of [0, 12]) note('brass', { late, seconds, midi: home[0] - down - lower, loudness: 0.85 }); },
  poke({ slide }) { const pitch = around(620, 0.25); slide({ seconds: 0.06, level: 0.3, from: pitch, to: pitch * 1.9, type: 'triangle' }); slide({ late: 0.06, seconds: 0.08, level: 0.24, from: pitch * 1.8, to: pitch * 1.2, type: 'triangle' }); },

  // the capsule
  capsuleLand({ slide, hiss }) { slide({ seconds: 0.3, level: 0.8, from: 170, to: 42, bend: 0.14, attack: 0.001 }); hiss({ seconds: 0.12, level: 0.35, from: 1200, to: 300 }); for (let i = 0; i < 4; i++) slide({ late: 0.28 + i * 0.09, seconds: 0.05, level: 0.16 - i * 0.03, from: 420, to: 260, type: 'triangle' }); },
  /** Every hit is higher, and the drum roll behind it louder. */
  capsuleHit({ slide, hiss, note, home }, { count = 1 }) {
    slide({ seconds: 0.16, level: 0.7, from: 260 + count * 50, to: 90, bend: 0.06, type: 'triangle', attack: 0.001 });
    hiss({ seconds: 0.09, level: 0.55, type: 'highpass', from: 2400 });
    for (const step of [0, 2]) note('super', { seconds: 0.24, midi: home[Math.min(5, step + count - 1)] - 12, loudness: 0.8 });
    for (let i = 0; i < 10 + count * 2; i++) hiss({ late: 0.12 + i * 0.05, seconds: 0.05, level: 0.05 + count * 0.035, from: 900 + count * 250, q: 0.8 });
  },
  hiccup({ slide }) { slide({ seconds: 0.07, level: 0.36, from: 260, to: 980, type: 'triangle' }); slide({ late: 0.08, seconds: 0.05, level: 0.2, from: 700, to: 300, type: 'triangle' }); },
  toot({ slide }) { raspberry(slide, 0, 0.55); },
  rimshot({ hiss, slide }) { for (const late of [0, 0.13]) { hiss({ late, seconds: 0.1, level: 0.3, type: 'highpass', from: 1600 }); slide({ late, seconds: 0.1, level: 0.3, from: 260, to: 170, type: 'triangle' }); } slide({ late: 0.3, seconds: 0.2, level: 0.5, from: 170, to: 48 }); hiss({ late: 0.3, seconds: 0.9, level: 0.24, type: 'highpass', from: 5200 }); },

  // rewards
  coin({ slide }) { slide({ seconds: 0.06, level: 0.15, from: 988, type: 'square' }); slide({ late: 0.055, seconds: 0.26, level: 0.13, from: 1319, type: 'square' }); },
  rattle({ hiss, slide }) { for (let i = 0; i < 5; i++) { hiss({ late: i * 0.075, seconds: 0.05, level: 0.3, from: around(2400, 0.3), q: 3 }); slide({ late: i * 0.075, seconds: 0.05, level: 0.2, from: around(300, 0.3), to: 180, type: 'triangle' }); } },
  crack(kit) { kit.hiss({ seconds: 0.12, level: 0.6, type: 'highpass', from: 2400 }); kit.slide({ seconds: 0.3, level: 0.5, from: 200, to: 60 }); run(kit, 'super', [0, 1, 2, 3].map((i) => kit.home[i]), { gap: 0.07, seconds: 0.2, loudness: 0.9 }); kit.note('trumpet', { late: 0.3, seconds: 0.7, midi: kit.home[3], loudness: 0.8 }); },
  legendary(kit) { run(kit, 'bell', [0, 2, 4, 5, 4, 5].map((i) => kit.home[i] + 12), { gap: 0.08, seconds: 0.6, loudness: 0.9 }); for (const step of [0, 1, 2]) kit.note('section', { late: 0.45, seconds: 1.3, midi: kit.home[step], loudness: 1 }); },

  // bosses
  duckWarn({ slide }) { for (const late of [0, 0.17]) { slide({ late, seconds: 0.14, level: 0.3, from: 560, to: 380, type: 'sawtooth' }); slide({ late, seconds: 0.14, level: 0.2, from: 830, to: 590, type: 'square' }); } },
  octopusWarn({ slide }) { slide({ seconds: 0.65, level: 0.26, from: 210, to: 520, type: 'sawtooth', bend: 0.3 }); slide({ seconds: 0.65, level: 0.2, from: 214, to: 534, type: 'triangle', bend: 0.3 }); },
  crabWarn({ hiss }) { for (let i = 0; i < 5; i++) hiss({ late: i * 0.11, seconds: 0.045, level: 0.5, from: 2300, q: 3 }); },
  drainWarn({ slide }) { for (let i = 0; i < 6; i++) slide({ late: i * 0.1, seconds: 0.12, level: 0.32, from: 95 + (i % 2) * 40, to: 200 + (i % 3) * 60 }); },
  anglerWarn({ slide }) { for (const from of [73, 77, 110]) slide({ seconds: 0.95, level: 0.22, from, to: from * 1.5, type: 'sawtooth', attack: 0.3 }); },
  bossAttack({ slide, hiss }) { hiss({ seconds: 0.5, level: 0.504, from: 1500, to: 180, q: 0.5 }); slide({ seconds: 0.35, level: 0.56, from: 190, to: 45 }); },
  bossHit({ slide, hiss }) { const pitch = around(330, 0.2); slide({ seconds: 0.1, level: 0.714, from: pitch, to: pitch * 0.4, type: 'square' }); hiss({ seconds: 0.07, level: 0.63, from: 1100 }); },
  boom({ slide, hiss }) {
    slide({ seconds: 0.55, level: 0.945, from: 230, to: 34, bend: 0.3 });
    hiss({ seconds: 0.6, level: 0.675, from: 2600, to: 120, q: 0.4 });
    hiss({ seconds: 0.05, level: 0.675, type: 'highpass', from: 4000 });
  },
  bossAngry({ slide, hiss }) { for (const from of [98, 104, 147, 196]) slide({ seconds: 1.1, level: 0.2, from, to: from * 2, type: 'sawtooth', bend: 0.8, attack: 0.08 }); hiss({ seconds: 1.1, level: 0.24, from: 300, to: 5000, attack: 0.8 }); },
  bossDown({ slide, hiss }) {
    for (let i = 0; i < 7; i++) { const late = i * 0.17 + Math.random() * 0.05; slide({ late, seconds: 0.4, level: 0.45, from: around(240, 0.4), to: 35, bend: 0.25 }); hiss({ late, seconds: 0.4, level: 0.4, from: around(2200, 0.5), to: 150, q: 0.5 }); }
    slide({ seconds: 1.5, level: 0.14, from: 900, to: 60, type: 'sawtooth' });
  },
  swallow({ slide }) { slide({ seconds: 0.3, level: 0.36, from: 460, to: 70 }); slide({ late: 0.24, seconds: 0.12, level: 0.3, from: 120, to: 260 }); },
  burp({ slide }) { for (const late of [0, 0.09, 0.18, 0.27]) slide({ late, seconds: 0.13, level: 0.34, from: 120 - late * 90, to: 72, type: 'sawtooth' }); },

  // the round
  ready({ slide }) { slide({ seconds: 0.12, level: 0.44, from: 523, type: 'triangle' }); },
  go(kit) { for (const step of [0, 2, 3]) kit.note('super', { seconds: 0.4, midi: kit.tones[step], loudness: 0.9 }); kit.hiss({ seconds: 0.7, level: 0.22, type: 'highpass', from: 6000 }); },
  tick({ slide }, { left = 9 }) { slide({ seconds: 0.05, level: 0.408, from: left < 4 ? 1480 : 1040, type: 'square' }); },
  buzzer({ slide }) { for (const from of [185, 233]) slide({ seconds: 0.7, level: 0.2, from, to: from * 0.96, type: 'sawtooth' }); },
  drama({ hiss, slide }) { for (let i = 0; i < 16; i++) hiss({ late: i * 0.045, seconds: 0.06, level: 0.07 + i * 0.012, from: 420, q: 0.7 }); slide({ seconds: 0.9, level: 0.1, from: 220, to: 880, type: 'triangle', attack: 0.5 }); },
  saved(kit) { run(kit, 'super', [0, 3, 5].map((i) => kit.tones[i]), { gap: 0.09, seconds: 0.2, loudness: 1 }); },
  won(kit) {
    const tune = [[0, 0.13, 0], [0.14, 0.13, 0], [0.28, 0.13, 0], [0.42, 0.42, 2], [0.86, 0.13, 1], [1, 1.2, 4]];
    for (const [late, seconds, step] of tune) for (const [instrument, shift] of [['brass', 0], ['super', 0], ['bell', 12]]) kit.note(instrument, { late, seconds, midi: kit.home[step] + shift, loudness: 0.8 });
    for (const step of [0, 1, 2, 3]) kit.note('super', { late: 1, seconds: 1.4, midi: kit.home[step] - 12, loudness: 0.6 });
    kit.hiss({ late: 1, seconds: 1.8, level: 0.3, type: 'highpass', from: 5000 });
  },
  lost({ note, slide, home }) { // the saddest trombone in the bath
    [0, 1, 2].forEach((i) => note('trumpet', { late: i * 0.34, seconds: 0.26, midi: home[0] - 14 - i, loudness: 1 }));
    for (let i = 0; i < 9; i++) for (const [ratio, level] of [[1, 0.17], [2, 0.07]]) { const from = (i % 2 ? 196 : 185) * (1 - i * 0.012) * ratio; slide({ late: 1.02 + i * 0.12, seconds: 0.15, level, from, to: from * (i % 2 ? 0.95 : 1.05), type: 'sawtooth' }); }
    raspberry(slide, 2.2, 0.3);
  },

  // films
  whoosh({ hiss, slide }) { hiss({ seconds: 0.42, level: 0.42, from: 400, to: 5200, q: 0.9, attack: 0.2 }); slide({ late: 0.24, seconds: 0.4, level: 0.6, from: 150, to: 38 }); },
  impact(kit) { kit.slide({ seconds: 1, level: 0.85, from: 140, to: 28, bend: 0.6 }); kit.hiss({ seconds: 0.7, level: 0.4, from: 3000, to: 160, q: 0.4 }); for (const step of [0, 1, 2]) kit.note('section', { seconds: 0.5, midi: kit.home[step] - 12, loudness: 1 }); },

  // menus
  click({ slide }) { slide({ seconds: 0.05, level: 0.32, from: 640, to: 1050, type: 'triangle' }); },
  back({ slide }) { slide({ seconds: 0.06, level: 0.28, from: 900, to: 520, type: 'triangle' }); },
  star(kit, { index = 0 }) { for (const extra of [0, 2]) kit.note('bell', { seconds: 0.8, midi: kit.home[index + extra] + 12, loudness: 1 }); kit.slide({ seconds: 0.1, level: 0.3, from: 300, to: 900 }); kit.hiss({ seconds: 0.4, level: 0.14, type: 'highpass', from: 7000 }); },
  unlock(kit) { run(kit, 'bell', [0, 1, 2, 3, 4, 5].map((i) => kit.home[i] + 12), { gap: 0.07, seconds: 0.5, loudness: 0.9 }); },
  wash({ hiss, slide }) { hiss({ seconds: 1.5, level: 0.5, from: 250, to: 2600, q: 0.45, attack: 0.5 }); for (let i = 0; i < 9; i++) slide({ late: 0.15 + i * 0.09, seconds: 0.09, level: 0.09, from: around(500, 0.4), to: around(1300, 0.3) }); },
};
