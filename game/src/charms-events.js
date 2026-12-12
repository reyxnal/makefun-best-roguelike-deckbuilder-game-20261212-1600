// charms-events.js — 48 charms (16 keepsakes attuned to each planet),
// 18 tonics (6 brews x 3 planets), and 36 omen events (12 scenes told
// under each planet's light, with different prices and gifts).
import { PLANETS } from './config.js';

const CHARM_BASES = [
  ['Astrolabe', 'block8', 'Start each combat with 8 Block.'],
  ['Pocket Sundial', 'energy1', 'Gain +1 Energy on turn 1.'],
  ['Comet Brooch', 'draw1', 'Draw +1 card on turn 1.'],
  ['Brass Key', 'gold25', 'Gain 25% more gold.'],
  ['Moonstone', 'heal4', 'Heal 4 HP after each combat.'],
  ['Star Map', 'maxhp8', '+8 Max HP.'],
  ['Eclipse Lens', 'eclipse15', 'Eclipse meter starts at 15.'],
  ['Thorn Ring', 'thorns2', 'Attackers take 2 damage.'],
  ['Iron Quill', 'str1', 'Start each combat with 1 Strength.'],
  ['Silver Compass', 'aligned', 'Aligned cards fill Eclipse +10 more.'],
  ['Glass Prism', 'vuln', 'Foes start combat Vulnerable 1.'],
  ['Copper Gear', 'block4turn', 'Gain 4 Block every other turn.'],
  ['Night Opal', 'tonic', 'Tonics heal/damage 50% more.'],
  ['Orbit Pendant', 'drawAligned', 'First aligned card each turn draws 1.'],
  ['Dome Shard', 'shop', 'Shop prices are 20% lower.'],
  ['Midnight Crown', 'bossheal', 'Heal 20 HP after each boss.'],
];

export const CHARMS = [];
CHARM_BASES.forEach(([name, fx, text], base) => {
  PLANETS.forEach((planet, p) => {
    CHARMS.push({ base, planet: p, fx, name: `${planet.name}'s ${name}`, text });
  });
});

const TONIC_BASES = [
  ['Starfire Tonic', 'damage', 14, 'Deal 14 damage to a foe.'],
  ['Moonwater', 'heal', 12, 'Heal 12 HP.'],
  ['Brassheart Brew', 'block', 14, 'Gain 14 Block.'],
  ['Comet Draught', 'energy', 2, 'Gain 2 Energy.'],
  ['Clarity Phial', 'draw', 3, 'Draw 3 cards.'],
  ['Eclipse Essence', 'eclipse', 40, 'Fill Eclipse meter by 40.'],
];

export const TONICS = [];
TONIC_BASES.forEach(([name, fx, value, text], base) => {
  PLANETS.forEach((planet, p) => {
    TONICS.push({ base, planet: p, fx, value, name: `${name} (${planet.name})`, text });
  });
});

// Each scene: title, story, and two choices. The planet telling it changes
// the numbers: Aurel pays gold, Mirea mends, Thren burns but rewards more.
const EVENT_SCENES = [
  ['The Wandering Telescope', 'A brass telescope on chicken legs follows you, begging for a coin to show you tomorrow.', 'Pay 30 gold to look', { gold: -30, card: 1 }, 'Walk on', {}],
  ['A Comet in a Jar', 'Something bright rattles in a jar on the sill. It wants out. It might want you.', 'Open the jar', { hp: -6, charm: 1 }, 'Sell the jar', { gold: 45 }],
  ['The Sleeping Astronomer', 'An old astronomer snores over a star chart worth a fortune to the right buyer.', 'Wake her gently', { heal: 10 }, 'Take the chart', { gold: 60, hp: -4 }],
  ['Shrine of the Three', 'Three stone planets circle a basin. The water shows your face, older.', 'Drink deep', { maxhp: 6 }, 'Offer 40 gold', { gold: -40, upgrade: 1 }],
  ['The Card Sharp', 'A fox in a waistcoat shuffles your fate and grins. "One game, astronomer?"', 'Play a hand', { gold: 70, hp: -8 }, 'Decline politely', { heal: 5 }],
  ['Fallen Star Shard', 'A shard of fallen star hums in the gutter, hot as a coal, bright as a promise.', 'Pick it up', { hp: -5, upgrade: 1 }, 'Kick it aside', { gold: 20 }],
  ['The Orrery Repairman', 'A repairman with too many fingers offers to tune your deck for a price.', 'Pay 50 gold: remove a card', { gold: -50, remove: 1 }, 'Ask for a tonic instead', { tonic: 1 }],
  ['Ghost Lecture', 'A translucent professor lectures an empty hall on the mathematics of midnight.', 'Take notes', { card: 1 }, 'Rest in the back row', { heal: 12 }],
  ['The Brass Fountain', 'Coins glitter under black water. Something down there is counting them.', 'Reach in', { gold: 55, hp: -7 }, 'Toss a coin for luck', { gold: -10, charm: 1 }],
  ['Moth Parliament', 'A parliament of moths debates your future in whispers of wing-dust.', 'Listen closely', { upgrade: 1 }, 'Wave them off', { gold: 25 }],
  ['The Midnight Market Stall', 'No vendor. A sign: "Pay what the night is worth." The shelves are full.', 'Pay 60 gold', { gold: -60, charm: 1, tonic: 1 }, 'Take nothing', { heal: 6 }],
  ['Door of Small Hours', 'A door stands alone in the corridor, ticking. Behind it: one extra hour.', 'Step through', { maxhp: 5, hp: -5 }, 'Lock it and leave', { gold: 35 }],
];

export const EVENTS = [];
EVENT_SCENES.forEach(([title, story, aLabel, aFx, bLabel, bFx], scene) => {
  PLANETS.forEach((planet, p) => {
    const scale = (fx) => {
      const out = { ...fx };
      if (planet.id === 'aurel' && out.gold > 0) out.gold += 15;
      if (planet.id === 'mirea' && out.heal) out.heal += 6;
      if (planet.id === 'thren' && out.hp) out.hp -= 3;
      if (planet.id === 'thren' && out.gold > 0) out.gold += 25;
      return out;
    };
    EVENTS.push({
      scene, planet: p,
      title: `${title} — under ${planet.name}`,
      story,
      choices: [
        { label: aLabel, fx: scale(aFx) },
        { label: bLabel, fx: scale(bFx) },
      ],
    });
  });
});

export const CHARM_EVENT_COUNTS = {
  charms: CHARMS.length,
  tonics: TONICS.length,
  events: EVENTS.length,
};
