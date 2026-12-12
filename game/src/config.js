// config.js — stage size, palette, and the three planets of the orrery.
export const W = 1280;
export const H = 720;

// Deep navy observatory night, brass fittings, ivory card stock.
export const INK = {
  navy: '#0b1026', navy2: '#141b3d', panel: '#1a2148', panel2: '#232c5c',
  brass: '#c9973f', brassHi: '#f0c96a', brassLo: '#8a6425',
  ivory: '#f4ecd8', ivoryDim: '#cfc4a6', text: '#efe8d2', muted: '#9aa3c7',
  red: '#e4574d', green: '#7fc76f', blue: '#6fb7e8', purple: '#b48ce8',
  dark: '#070a1c', line: '#3a4478',
};

// The orrery: three planets on brass rings, each turning at its own speed.
// angle 0 is the top of the dial (the alignment arc), clockwise positive.
export const PLANETS = [
  { id: 'aurel', name: 'Aurel', color: '#f2b63c', glow: '#ffd97a', ring: 118, size: 17, speed: 50, gift: '+2 damage' },
  { id: 'mirea', name: 'Mirea', color: '#9fd0e8', glow: '#d8f2ff', ring: 86, size: 13, speed: 80, gift: '+3 block' },
  { id: 'thren', name: 'Thren', color: '#d97e4a', glow: '#ffb27a', ring: 54, size: 11, speed: 35, gift: '+2 starburn' },
];
export const ALIGN_HALF_ARC = 42; // degrees either side of the top that count as aligned
export const ECLIPSE_MAX = 100;
export const ECLIPSE_DAMAGE = 18;
export const HAND_SIZE = 5;
export const BASE_ENERGY = 3;
export const START_HP = 72;
export const START_GOLD = 99;

export const ACT_NAMES = ['The Lower Dome', 'The Brass Galleries', 'The Midnight Roof'];
export const NODE_LABEL = {
  combat: 'Foe', elite: 'Elite', event: 'Omen', rest: 'Rest', shop: 'Shop', boss: 'BOSS',
};
export const NODE_GLYPH = {
  combat: '⚔', elite: '☠', event: '?', rest: '☾', shop: '⚖', boss: '♛',
};
