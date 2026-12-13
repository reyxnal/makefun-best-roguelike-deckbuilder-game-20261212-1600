// foes.js — 40 foe kinds that return stronger in each of the 3 acts
// (120 foes in total) plus 15 bosses, five guarding each act's roof.
// shape picks the procedural body the renderer draws; moves is the intent
// table the foe rolls from every turn.
export const FOE_KINDS = [
  ['Dust Moth', 'moth', 26, ['attack', 'attack', 'debuff']],
  ['Brass Gargoyle', 'statue', 40, ['attack', 'defend', 'attack']],
  ['Comet Sprite', 'orb', 22, ['multi', 'attack', 'buff']],
  ['Moon Crab', 'crab', 34, ['defend', 'attack', 'attack']],
  ['Starved Astrologer', 'figure', 30, ['debuff', 'attack', 'buff']],
  ['Orrery Wraith', 'wraith', 32, ['attack', 'multi', 'debuff']],
  ['Glass Serpent', 'serpent', 28, ['multi', 'multi', 'attack']],
  ['Copper Sentinel', 'statue', 46, ['defend', 'attack', 'defend']],
  ['Nightjar', 'bird', 24, ['attack', 'attack', 'multi']],
  ['Void Jelly', 'jelly', 36, ['debuff', 'attack', 'defend']],
  ['Chart Thief', 'figure', 27, ['attack', 'debuff', 'attack']],
  ['Eclipse Hound', 'hound', 33, ['multi', 'attack', 'attack']],
  ['Prism Beetle', 'beetle', 38, ['defend', 'multi', 'attack']],
  ['Silent Cantor', 'figure', 29, ['buff', 'attack', 'debuff']],
  ['Meteor Golem', 'golem', 52, ['attack', 'attack', 'defend']],
  ['Pale Astronomer', 'figure', 31, ['attack', 'buff', 'multi']],
  ['Ringed Horror', 'orb', 44, ['multi', 'debuff', 'attack']],
  ['Dome Bat', 'bird', 23, ['multi', 'attack', 'attack']],
  ['Gear Revenant', 'wraith', 37, ['attack', 'defend', 'multi']],
  ['Nebula Leech', 'jelly', 30, ['debuff', 'debuff', 'attack']],
  ['Sextant Duelist', 'figure', 35, ['attack', 'multi', 'buff']],
  ['Frozen Comet', 'orb', 42, ['attack', 'defend', 'multi']],
  ['Thren Cultist', 'figure', 28, ['buff', 'debuff', 'attack']],
  ['Midnight Jackal', 'hound', 39, ['attack', 'multi', 'attack']],
  ['Gilded Mantis', 'beetle', 31, ['multi', 'debuff', 'attack']],
  ['Aphelion Revenant', 'wraith', 41, ['debuff', 'multi', 'buff']],
  ['Cinder Kestrel', 'bird', 25, ['attack', 'multi', 'debuff']],
  ['Tidepool Leviathan', 'jelly', 48, ['defend', 'attack', 'multi']],
  ['Vesper Duelist', 'figure', 34, ['multi', 'attack', 'buff']],
  ['Obsidian Tortoise', 'crab', 55, ['defend', 'defend', 'attack']],
  ['Solar Moth Matriarch', 'moth', 36, ['buff', 'multi', 'debuff']],
  ['Perihelion Serpent', 'serpent', 38, ['attack', 'debuff', 'multi']],
  ['Clockwork Hound', 'hound', 37, ['attack', 'attack', 'buff']],
  ['Umbral Astrologer', 'figure', 33, ['debuff', 'buff', 'attack']],
  ['Ring Shepherd', 'orb', 45, ['buff', 'attack', 'multi']],
  ['Basalt Colossus', 'golem', 60, ['attack', 'defend', 'multi']],
  ['Aurora Wyrm', 'serpent', 43, ['multi', 'buff', 'attack']],
  ['Graveyard Orrery', 'statue', 50, ['defend', 'multi', 'debuff']],
  ['Starlight Revenant', 'wraith', 39, ['attack', 'debuff', 'multi']],
  ['Comet Shepherd', 'figure', 36, ['buff', 'attack', 'multi']],
];

const ACT_PREFIX = ['', 'Gilded ', 'Eclipsed '];
const ACT_HP = [1, 1.55, 2.15];
const ACT_ATK = [0, 3, 6];

export function foeDef(kind, act, elite = false) {
  const [name, shape, hp, moves] = FOE_KINDS[kind];
  return {
    kind, act, elite, shape, moves,
    name: `${elite ? 'Elite ' : ''}${ACT_PREFIX[act]}${name}`,
    maxHp: Math.round(hp * ACT_HP[act] * (elite ? 1.7 : 1)),
    atk: 6 + act * 2 + ACT_ATK[act] + (elite ? 3 : 0),
  };
}

// Five bosses guard each act; the last of act 3 is the instrument itself.
export const BOSSES = [
  ['The Cartographer of Ruin', 'figure', 120, ['attack', 'debuff', 'multi', 'buff']],
  ['Mother of Moths', 'moth', 105, ['multi', 'buff', 'attack', 'debuff']],
  ['The Unwound Keeper', 'golem', 140, ['attack', 'defend', 'attack', 'multi']],
  ['The Dome Warden', 'statue', 130, ['defend', 'attack', 'buff', 'multi']],
  ['The First Eclipse', 'orb', 145, ['debuff', 'multi', 'attack', 'buff']],
  ['Sister Perihelion', 'wraith', 165, ['multi', 'attack', 'debuff', 'attack']],
  ['The Brass Leviathan', 'serpent', 190, ['attack', 'multi', 'defend', 'attack']],
  ['Choir of the Nadir', 'jelly', 175, ['debuff', 'multi', 'buff', 'attack']],
  ['The Retrograde King', 'figure', 180, ['debuff', 'attack', 'attack', 'buff']],
  ['Mother of Conjunctions', 'jelly', 195, ['buff', 'multi', 'debuff', 'attack']],
  ['The Eclipsed Sovereign', 'statue', 240, ['attack', 'multi', 'debuff', 'defend']],
  ['Father Event Horizon', 'orb', 225, ['multi', 'attack', 'buff', 'multi']],
  ['The Conjunction', 'wraith', 235, ['multi', 'debuff', 'attack', 'buff']],
  ['The Last Astronomer', 'figure', 250, ['attack', 'buff', 'multi', 'debuff']],
  ['The Orrery Itself', 'orrery', 270, ['attack', 'debuff', 'multi', 'buff']],
];

export function bossDef(index, act) {
  const [name, shape, hp, moves] = BOSSES[index];
  return { kind: 100 + index, act, elite: true, boss: true, shape, moves, name, maxHp: hp, atk: 11 + act * 4 };
}

export const FOE_COUNTS = {
  kinds: FOE_KINDS.length,
  foes: FOE_KINDS.length * 3,
  bosses: BOSSES.length,
};
