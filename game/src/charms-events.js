// charms-events.js — 120 charms (40 keepsakes attuned to each planet),
// 36 tonics (12 brews x 3 planets), and 96 omen events (32 scenes told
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
  ['Aegis of Ages', 'block12', 'Start each combat with 12 Block.'],
  ['Ember Sigil', 'burnstart', 'Foes start combat with 3 Starburn.'],
  ['Umbral Veil', 'weakstart', 'Foes start combat Weak 1.'],
  ['Conjunction Bell', 'conjdraw', 'First Conjunction card each turn draws 1.'],
  ['Pilgrim\'s Flask', 'heal6', 'Heal 6 HP after each combat.'],
  ['Elite Hunter\'s Mark', 'goldelite', 'Elites and bosses pay +30 gold.'],
  ['Second Eclipse', 'eclipse30', 'Eclipse meter starts at 30.'],
  ['Gyre Pendant', 'strturn', 'Gain 1 Strength every 3rd turn.'],
  ['Starforge Hammer', 'str1', 'Start each combat with 1 Strength.'],
  ['Dawn Aegis', 'block12', 'Start each combat with 12 Block.'],
  ['Comet Heart', 'maxhp8', '+8 Max HP.'],
  ['Eclipse Crown', 'eclipse30', 'Eclipse meter starts at 30.'],
  ['Pilgrim\'s Map', 'draw1', 'Draw +1 card on turn 1.'],
  ['Brass Hourglass', 'energy1', 'Gain +1 Energy on turn 1.'],
  ['Moonlit Chalice', 'heal6', 'Heal 6 HP after each combat.'],
  ['Thorn Crown', 'thorns2', 'Attackers take 2 damage.'],
  ['Prism of Ages', 'vuln', 'Foes start combat Vulnerable 1.'],
  ['Cinder Heart', 'burnstart', 'Foes start combat with 3 Starburn.'],
  ['Veil of Small Hours', 'weakstart', 'Foes start combat Weak 1.'],
  ['Conjunction Crown', 'conjdraw', 'First Conjunction card each turn draws 1.'],
  ['Orbit Crown', 'drawAligned', 'First aligned card each turn draws 1.'],
  ['Merchant\'s Star', 'shop', 'Shop prices are 20% lower.'],
  ['Bossbane Sigil', 'bossheal', 'Heal 20 HP after each boss.'],
  ['Golden Astrolabe', 'gold25', 'Gain 25% more gold.'],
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
  ['Giant\'s Draught', 'strength', 2, 'Gain 2 Strength.'],
  ['Shattering Phial', 'vulnall', 2, 'All foes gain 2 Vulnerable.'],
  ['Supernova Flask', 'damage', 22, 'Deal 22 damage to a foe.'],
  ['Starlight Elixir', 'heal', 20, 'Heal 20 HP.'],
  ['Aegis Draught', 'block', 22, 'Gain 22 Block.'],
  ['Conjunction Cordial', 'eclipse', 65, 'Fill Eclipse meter by 65.'],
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
  ['The Conjunction Fair', 'Three moons share one stall. Every price is written three times, none alike.', 'Buy the triple charm', { gold: -70, charm: 1 }, 'Watch the planets haggle', { heal: 8 }],
  ['Retrograde Confessional', 'A booth where yesterday\'s sins can be unsaid, for a small fee of tomorrow.', 'Confess backwards', { hp: -4, upgrade: 1 }, 'Keep your sins', { gold: 30 }],
  ['The Starving Observatory', 'The dome is hungry. It eats light, coins, and occasionally astronomers.', 'Feed it 40 gold', { gold: -40, card: 1 }, 'Feed it a memory', { hp: -6, maxhp: 7 }],
  ['Widow of the Meridian', 'She keeps the noon line swept and sells bottled alignments by the dram.', 'Buy a bottled alignment', { gold: -45, tonic: 1 }, 'Help her sweep', { heal: 14 }],
  ['The Brass Menagerie', 'Clockwork beasts pace in cages of light. One cage stands open and warm.', 'Step into the open cage', { charm: 1, hp: -8 }, 'Wind the smallest beast', { gold: 50 }],
  ['A Letter From Next Turn', 'Sealed with your own handwriting: "Do not trust the forecast. Trust it twice."','Open it now', { card: 1, hp: -3 }, 'Burn it unread', { upgrade: 1 }],
  ['The Brass Choir', 'Clockwork singers harmonise with the turning rings. One voice is yours.', 'Sing along', { heal: 12 }, 'Conduct them', { gold: 55, hp: -5 }],
  ['Starfall Auction', 'Fallen stars are lot numbers. The auctioneer has no face, only a gavel.', 'Bid 45 gold', { gold: -45, card: 1 }, 'Steal a small star', { hp: -7, charm: 1 }],
  ['The Upside-Down Dome', 'Gravity politely reverses. Your deck floats; so does your courage.', 'Float a while', { maxhp: 6 }, 'Grab the railing', { gold: 40 }],
  ['Widow of the Eclipse', 'She sells bottled darkness, three strengths, no refunds.', 'Buy the strong bottle', { gold: -55, tonic: 1 }, 'Ask about her husband', { heal: 10, card: 1 }],
  ['The Planet Thief', 'A burglar is unscrewing Mirea from her ring, whistling.', 'Stop the thief', { hp: -6, charm: 1 }, 'Help carry the ladder', { gold: 75 }],
  ['Conjunction Wedding', 'Two moons are marrying. You are, apparently, the best astronomer.', 'Give a speech', { upgrade: 1 }, 'Eat comet cake', { heal: 16 }],
  ['The Retrograde Post Office', 'Letters arrive before they are sent. One is addressed to you, from you.', 'Read it', { card: 1, hp: -4 }, 'Post it onwards', { gold: 45 }],
  ['Graveyard of Telescopes', 'Broken lenses glitter like frost. Something still watches through them.', 'Salvage a lens', { charm: 1, hp: -5 }, 'Leave an offering', { gold: -20, heal: 14 }],
  ['The Brass Leviathan\'s Tooth', 'A tooth the size of a door, humming with old tides.', 'Pry it loose', { hp: -8, upgrade: 1 }, 'Sell its location', { gold: 65 }],
  ['Midnight Gardener', 'She prunes constellations with silver shears and hums in retrograde.', 'Help her prune', { maxhp: 7, hp: -4 }, 'Buy star-seeds', { gold: -35, tonic: 1 }],
  ['The Orrery\'s Dream', 'The instrument dreams of being a heart. For a moment, it beats.', 'Listen to it beat', { heal: 18 }, 'Wake it gently', { card: 1 }],
  ['Thren\'s Toll Bridge', 'A copper bridge over nothing. The toll is one memory, exact change.', 'Pay a memory', { hp: -5, charm: 1 }, 'Swim the nothing', { gold: 50, hp: -9 }],
  ['The Last Page of the Atlas', 'Every map ends here. The margin says: here be astronomers.', 'Draw yourself in', { upgrade: 1, hp: -3 }, 'Close the atlas', { heal: 12 }],
  ['Aurel\'s Forge', 'Golden sparks, golden prices, a smith who forges only at alignment.', 'Forge at alignment', { gold: -60, upgrade: 1 }, 'Watch the sparks', { heal: 8 }],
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
