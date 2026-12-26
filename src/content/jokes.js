/** Everything funny: what your friend in the corner says ({fluff} and {nose} depend on who it is, see friends.js), what bosses shout, and the medals nobody asked for. {n} is a number. */
export const REMARKS = {
  start: ['Bets are open. I bet on the water.', 'I warmed it up. Do not ask how.', 'No pressure. Well, some water pressure.', 'Everybody look busy!', 'I read the manual. It got wet.', 'Remember: left is left. Usually.'],
  boss: ['I have to go. I left the bath on.', 'He looks nice. RUN.', 'I will be behind you. Far behind you.', 'My lawyer says I was never here.'],
  hook: ['I taught them that.', 'Was that on purpose?', 'My mother is crying.', 'Put it on the fridge!', 'Smooth. Like wet soap.', 'I felt that in my {fluff}.', 'Somebody has eaten breakfast!'],
  combo: ['STOP. No, do not stop!', 'Who ARE you?!', 'Call the newspaper!', 'My {fluff}! It is standing up!', 'Is this legal?', 'Marry me. Or lend me money.'],
  extra: ['That one is full. I sold the extra.', 'Full! But I like your style.', 'See the green check? No? Fine. Bonus!'],
  comboLost: ['Aaand it is gone.', 'It was beautiful while it lasted.', 'I blinked. Do it again.', 'The rings would like to speak to a manager.'],
  miss: ['The peg is the pointy one.', 'So close I could smell it.', 'Even the peg felt bad.', 'Have you tried... in?', 'We will edit that out.', 'Bold. Wrong, but bold.'],
  dry: ['Rings go ON the pegs. Common mistake.', 'I am aging here.', 'Should I call somebody?', 'My cousin does this. He is a brick.', 'Interesting strategy. What is it?'],
  idle: ['Hello? Is this thing on?', 'Did you put the phone down? I can wait.', 'The buttons do not bite. I checked.', 'I can hold my breath for eleven years.'],
  mash: ['Easy! It is a button, not a bug!', 'Your thumbs are on fire!', 'I can hear your phone crying.', 'Is that Morse code?'],
  pop: ['That was my uncle\'s ring.', 'It had a family!', 'Boom. Paperwork.', 'Spiky one: 1. You: 0.'],
  power: ['Ooh, the expensive button.', 'I was told not to touch that.', 'SCIENCE!', 'Do it again! Do it again!'],
  pinball: ['DING DING DING! I love that sound.', 'Boing is my middle name.', 'My {nose} is still ringing.', 'More bells! MORE!'],
  jackpot: ['JACKPOT! We are rich! In points!', 'My {fluff}! MY {fluff}!', 'Somebody call a bank!'],
  jackpotLit: ['It is LIT! IT IS LIT!', 'The flashing one! THE FLASHING ONE!', 'Quick, before it remembers us!'],
  jackpotLost: ['It went to buy milk.', 'I blinked. Where did it go?', 'Bye, money.'],
  fever: ['EVERYBODY PANIC! IN A GOOD WAY!', 'WHY AM I SHOUTING?!', 'I CAN SEE MUSIC!'],
  challengeWon: ['I knew it. I bet against you.', 'Frame that!', 'Champion. Of a very small thing.'],
  challengeLost: ['We do not talk about this.', 'I looked away. What happened? Oh.', 'Participation trophy is in the mail.'],
  hurry: ['Not to alarm you, but ALARM!', 'Less thinking! More squeaking!', 'Tick tock, soggy sock!'],
  hiccup: ['Pardon the tank.', 'Quick, somebody scare the water!'],
  opposite: ['Left is right. Right is wrong.', 'Who wired this thing?!'],
  parade: ['My family is visiting.', 'Wave at auntie!'],
  slap: ['Hey! I live here!', 'Easy, I just had lunch!'],
  bossAngry: ['You made it worse. Nice.', 'New plan: apologise.'],
  won: ['WE did it! Mostly me.', 'I would like to thank me.', 'Drinks are on the house. It is all water.'],
  lost: ['That went swimmingly. Down.', 'In my dream, you won.', 'I blame the tide.', 'Good news: the bath is free.'],
};

/** What bosses shout in their own little cloud. */
export const TAUNTS = {
  duck: ['I am the ORIGINAL duck!', 'Stop honking at me!', 'My hat costs more than you!', 'Bill is my nephew. Sadly.'],
  octopus: ['Eight arms. No refunds.', 'I am in TWO bands!', 'Mind the hair!', 'You dance like a sponge!'],
  crab: ['Mine! Mine! That too: mine!', 'I walk sideways. Deal with it.', 'Insert more coins!', 'Pinch me? Pinch YOU!'],
  drain: ['Got snacks?', 'I ate a sock once. Loved it.', 'Glug. Sorry. Glug.', 'Is that ring gluten-free?'],
  angler: ['Speak up, dear!', 'Where did I put my teeth?', 'You never visit!', 'In my day, we had ONE button!'],
};

/** Honest medals, see rules/awards.js. */
export const AWARD_WORDS = {
  lastSecond: ['Heart Attack Medal', 'Won with {n} s left. The duck fainted.'],
  pacifist: ['Laziest Champion', 'Only {n} squeaks. Did you even get up?'],
  oneThumb: ['The Other Button Is Lonely', '{n} squeaks on one side. It has feelings.'],
  popper: ['Enemy of Rings', '{n} rings popped. Their lawyer will call.'],
  slapper: ['Violence Against Plastic', '{n} slaps. The tank wants an apology.'],
  masher: ['Thumbs of Fury', '{n} squeaks. The neighbours know.'],
  pinball: ['Bonk Collector', '{n} bonks. Everything is a drum to you.'],
  jackpots: ['Bathtub Millionaire', '{n} jackpots. You own the tap now.'],
  almost: ['Master of Almost', '{n} near misses. The pegs are blushing.'],
  fisher: ['Fish Tickler', '{n} fish tickled. They loved it.'],
  wizard: ['Button Goblin', '{n} powers. You pressed the shiny thing.'],
  wallflower: ['Interior Decorator', '{n} rings thrown at walls. Bold look.'],
  squeaker: ['Certified Squeaker', '{n} squeaks. The dog is confused.'],
};

/** What the capsule promises. */
export const CAPSULE_WORDS = {
  plain: { title: 'A prize!', line: 'It is moving. Hit it!' },
  shiny: { title: 'A SHINY prize!', line: 'Three wins in a row. It even winked at you.' },
  boss: { title: 'A GOLDEN prize!', line: 'The boss was hiding somebody special.' },
};

/** Whoever sits inside has opinions. */
export const INSIDE = {
  hit: ['Occupied!', 'Five more minutes!', 'Do you have a warrant?', 'I am not dressed yet!', 'Not in the face!', 'Hihi! That tickles!', 'Who is it?', 'Easy! This is rented!', 'Is it my birthday?', 'Wrong capsule! Try next door!'],
  bored: ['Hello? It is dark in here.', 'I can hear you breathing.', 'Did you leave? Rude.', 'Knock knock. Your turn.', 'I spy something... dark.'],
  rare: ['Oh no. Now I am special.', 'Careful! I am expensive!', 'You are not ready for this.'],
  legendary: ['PUT ON SUNGLASSES!', 'Cue the music. MY music.', 'Drum roll, please. LOUDER.'],
  twin: ['He was cheaper by the dozen.', 'Which one is me?', 'We share one towel.', 'Now with stereo sound!'],
};

/** Poke somebody and find out. */
/** What a friend says when you hire it, and when you press the button again. */
export const HIRED = {
  now: ['Mum! I got a job!', 'You will not regret this. Much.', 'I start in the next tank!', 'Do I get a tiny desk?', 'Paid in bubbles? Deal!'],
  already: ['Already working. Look at me work!', 'Can I have a raise?', 'Is it lunch yet?', 'I polished a bubble, boss!', 'Employee of the month: me.', 'You hired me. No refunds.'],
  unknown: ['Open prizes to find me!', 'Guess who! No, colder.', 'You cannot hire a shadow.'],
};
export const POKED = {
  fine: ['Hihi!', 'That tickles!', 'Again! Again!', 'Boop yourself!', 'I am full of water. Careful.', 'Hey! That is my good side!', 'Do my back, please.', 'Is this a massage?'],
  enough: ['THAT is it. I am telling mum.', 'I need a lawyer. And a towel.', 'No more. I am a professional.'],
};
