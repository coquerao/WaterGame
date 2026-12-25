/**
 * The five worlds: colours, music and who lives there.
 *   water     [top, middle, bottom] of the tank          light   the colour of the sunbeams
 *   glow      what sparkles                              room    the wall behind the toy
 *   scenery   a painter in view/scenery/                 song    a song in content/songs/
 */
export const WORLDS = [
  {
    id: 'bathtub', name: 'Bathtub Rumble', line: 'Warm water. Suspicious duck.',
    water: ['#8df3f0', '#22b8d6', '#0b5fa8'], light: '#fff6c9', glow: '#fff3a0', room: ['#ffcf6b', '#f2784b'],
    scenery: 'bathtub', song: 'bathtub', bossSong: 'duck',
  },
  {
    id: 'disco', name: 'Disco Reef', line: 'Eight arms. All of them dance.',
    water: ['#ff8ad8', '#9a3fd6', '#35156f'], light: '#ffd1f3', glow: '#ff9df0', room: ['#ff5fa2', '#5b2bb5'],
    scenery: 'disco', song: 'disco', bossSong: 'octopus',
  },
  {
    id: 'arcade', name: 'Sunken Arcade', line: 'Game over since 1986.',
    water: ['#38e8ff', '#2747c9', '#120b45'], light: '#8ff6ff', glow: '#ff4fd8', room: ['#2b1b7a', '#0d0a33'],
    scenery: 'arcade', song: 'arcade', bossSong: 'crab',
  },
  {
    id: 'drain', name: 'Slime Factory', line: 'Do not lick anything.',
    water: ['#d6f26a', '#2f9e6b', '#083b3f'], light: '#f3ffb0', glow: '#ffc857', room: ['#e39a3b', '#1f5a4c'],
    scenery: 'drain', song: 'drain', bossSong: 'gurgle',
  },
  {
    id: 'deep', name: 'Volcano Trench', line: 'The floor is lava. The rest is worse.',
    water: ['#7a2fd0', '#3a1470', '#7a1a12'], light: '#ffc27a', glow: '#ff9a3d', room: ['#5a1a6a', '#2a0812'],
    scenery: 'deep', song: 'deep', bossSong: 'lantern',
  },
];

export const worldOf = (id) => WORLDS.find((world) => world.id === id);
