/** Everything the game says. Short, warm and a bit cheeky. */
export const POWER_WORDS = {
  magnet: { name: 'Magnet', line: 'Rings love pegs. Now they really do.' },
  geyser: { name: 'Geyser', line: 'Everything goes up. Everything.' },
  slow: { name: 'Slow-mo', line: 'Time takes a bath.' },
  thunder: { name: 'Thunder', line: 'Never do this at home.' },
  twins: { name: 'Twins', line: 'One ring? Two rings!' },
  rainbow: { name: 'Rainbow', line: 'Every colour is the right colour.' },
};

export const CHALLENGE_WORDS = {
  golden: { name: 'Golden ring!', ask: 'Hook the golden ring' },
  target: { name: 'Call your shot!', ask: 'Hit the marked one' },
  boing: { name: 'Boing party!', ask: 'Hit the bumpers' },
  fish: { name: 'Fish rush!', ask: 'Tickle the fish' },
  speed: { name: 'Speed toss!', ask: 'Hook three, fast' },
  storm: { name: 'Storm!', ask: 'Hook two in the storm' },
  hiccup: { name: 'Hiccups!', ask: 'The tank has hiccups. Hook two' },
  opposite: { name: 'Opposite day!', ask: 'Left is right! Hook two' },
  parade: { name: 'Duck parade!', ask: 'Honk five ducks' },
};

export const BOSS_WORDS = {
  duck: { title: 'Sir Quackalot', hint: 'Hook the peg on his head. Bumping him counts too!', angry: 'QUACK! Now he is awake.', down: 'Sir Quackalot is deflated!' },
  octopus: { title: 'Madame Octavia', hint: 'Hook her dancing arms', angry: 'She turned it up to eleven!', down: 'The disco is over!' },
  crab: { title: 'Captain Pinch', hint: 'Hook his peg when the claws are open', angry: 'He wants ALL your coins!', down: 'Captain Pinch is out of order!' },
  drain: { title: 'Gurgle', hint: 'Do not feed him. When he burps, strike!', angry: 'He is STILL hungry!', down: 'Unclogged!' },
  angler: { title: 'Grandma Lantern', hint: 'Follow the light, dodge the teeth', angry: 'She found her glasses!', down: 'Lights out, Grandma!' },
};

export const JACKPOT_ASK = 'Hit the flashing one!';
/** A new wave of targets rises. When something new swims in it, its own card speaks (content/trailers.js). */
export const WAVE_WORDS = { more: ['And again!', 'They moved it!', 'Fresh ones!'], last: ['Last ones!', 'Final wave!'] };
export const COMBO_WORDS = ['', '', 'Double!', 'Triple!', 'Splashing!', 'Soaking!', 'Tidal!', 'Unsinkable!', 'Oceanic!', 'RINGMASTER!'];

export const KNOCKS = ['Knock knock!', 'Occupied!', 'Back in a sec!', 'Shut!'];
/** Lost the same tank before? Somebody helps, and says so. */
export const HELP_LINES = ['Bill bribed the clock: +{n} s', 'Mildred found {n} s behind the sofa', 'The clock felt sorry: +{n} s'];
export const NEAR_MISS = ['So close!', 'Ooooh!', 'Nearly!', 'The rim!', 'Argh!'];

export const COACH = {
  pump: 'Tap a button. Squeak!',
  other: 'Now the other one!',
  hook: 'Now land a ring on a peg!',
  power: 'You got a power! Hit the middle button',
};

export const WIN_LINES = ['Mum, look! I did it!', 'Better than television.', 'Your thumbs are heroes.', 'Not a single drop spilled.', 'That deserves an ice cream.'];
export const LOSE_LINES = ['Just one more try...', 'The rings are laughing. Show them.', 'So close. The bath is still warm.', 'Shake it off. Then shake the toy.'];
export const CLASSIC_LINES = ['Exactly like it used to be.', 'No timer. No rush. Just you and the rings.'];

export const STAR_WORDS = { won: 'Tank cleared', combo: 'Combo of 4', quick: '40% time left' };
