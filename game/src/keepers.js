// keepers.js — the three astronomers who keep the orrery. Each keeper
// brings her own starter deck, hit points, robe, and passive gift, so a
// run with Sister Aurel plays nothing like a run with Mother Mirea.
export const KEEPERS = [
  {
    id: 'aurel', name: 'Sister Aurel', title: 'Keeper of the Sun', planet: 0,
    hp: 76, robe: ['#8a4a2e', '#6a3420', '#3d1c10'], accent: '#f2b63c', glyph: '☀',
    passive: 'Solar Wrath: +1 Strength in every combat.',
    deck: [[0, 0, 4], [15, 0, 2], [36, 1, 2], [37, 0, 1], [9, 0, 1]],
  },
  {
    id: 'mirea', name: 'Mother Mirea', title: 'Keeper of the Moon', planet: 1,
    hp: 86, robe: ['#2e5a7d', '#1f4060', '#10243a'], accent: '#9fd0e8', glyph: '☾',
    passive: 'Tidal Guard: gain 6 Block at each turn start.',
    deck: [[1, 1, 3], [36, 1, 4], [37, 1, 1], [0, 1, 1], [44, 1, 1]],
  },
  {
    id: 'thren', name: 'Widow Thren', title: 'Keeper of the Ember', planet: 2,
    hp: 68, robe: ['#5a2e4a', '#40203a', '#241024'], accent: '#d97e4a', glyph: '✦',
    passive: 'Ember Curse: foes start combat with 3 Starburn.',
    deck: [[9, 2, 3], [10, 2, 2], [36, 2, 2], [37, 2, 1], [56, 2, 2]],
  },
];

export function keeperDeck(keeperIdx) {
  const deck = [];
  for (const [design, planet, n] of KEEPERS[keeperIdx].deck) {
    for (let i = 0; i < n; i++) deck.push({ design, planet, up: false });
  }
  return deck;
}
