/** Cases for the toy. Stars from any tank open them. */
export const TOYS = [
  { id: 'classic', name: 'Cherry Classic', stars: 0, case: '#f0364f', dark: '#9e1230', trim: '#ffd9a0', buttons: '#fff3df', letters: '#ffd21f' },
  { id: 'sky', name: 'Pool Party', stars: 4, case: '#25a9e8', dark: '#0f5fa6', trim: '#ffffff', buttons: '#ffd21f', letters: '#ffffff' },
  { id: 'lime', name: 'Lime Soda', stars: 9, case: '#7ed321', dark: '#3a8213', trim: '#fff7c2', buttons: '#ff6b57', letters: '#fff36b' },
  { id: 'grape', name: 'Grape Fizz', stars: 15, case: '#8b46e8', dark: '#45188f', trim: '#ffb3f0', buttons: '#3ee6d0', letters: '#ffe14d' },
  { id: 'peach', name: 'Peach Cassette', stars: 22, case: '#ff9b6a', dark: '#c9512f', trim: '#fff0d6', buttons: '#2f6f9e', letters: '#fff6e0' },
  { id: 'night', name: 'Midnight Arcade', stars: 30, case: '#2a2458', dark: '#0f0b2b', trim: '#ff4fd8', buttons: '#38e8ff', letters: '#ff4fd8' },
  { id: 'pearl', name: 'Pearl', stars: 40, case: '#f3ecf7', dark: '#a99bc0', trim: '#ff9fc6', buttons: '#ff6fae', letters: '#e0398f' },
  { id: 'gold', name: 'Solid Gold', stars: 54, case: '#ffbe2e', dark: '#a9660a', trim: '#fff6cf', buttons: '#e0243b', letters: '#ffffff' },
];

export const toyOf = (id) => TOYS.find((toy) => toy.id === id) ?? TOYS[0];
