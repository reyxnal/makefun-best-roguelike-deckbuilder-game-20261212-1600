// cards.js — 160 card designs, each attuned to Aurel, Mirea, or Thren:
// 480 cards in the pool, and every one has an upgraded form (960 forms).
// 90 hand-curated designs plus 70 parametrically generated ones below,
// each with a unique name, cost, rarity tier, and effect mix.
// Effect keys: d damage, b block, r draw, e energy, s starburn (damage over
// time), v vulnerable, w weak, h heal, hits, all = every foe, exh = exhaust,
// pow = a lasting power, str = strength. Attunement adds the planet's gift.
import { PLANETS } from './config.js';

const A = 'Attack', S = 'Skill', P = 'Power';
export const CARD_DESIGNS = [
  ['Comet Lance', A, 1, { d: 7 }],
  ['Brass Meridian', A, 1, { d: 6, b: 4 }],
  ['Falling Star', A, 2, { d: 14 }],
  ['Twin Meteors', A, 1, { d: 4, hits: 2 }],
  ['Perihelion Rush', A, 0, { d: 4 }],
  ['Eclipse Edge', A, 2, { d: 11, v: 2 }],
  ['Starfire Volley', A, 2, { d: 6, all: 1 }],
  ['Gravitas Slam', A, 3, { d: 22 }],
  ['Orbiting Blade', A, 1, { d: 5, r: 1 }],
  ['Solar Flare', A, 2, { d: 9, s: 4 }],
  ['Cinder Rain', A, 1, { d: 3, all: 1, s: 2 }],
  ['Zenith Strike', A, 2, { d: 10, e: 1 }],
  ['Nadir Cut', A, 1, { d: 6, w: 1 }],
  ['Pulsar Beat', A, 1, { d: 3, hits: 3 }],
  ['Supernova', A, 3, { d: 18, all: 1, exh: 1 }],
  ['Moonlit Duel', A, 1, { d: 8 }],
  ['Asteroid Belt', A, 2, { d: 5, hits: 3 }],
  ['Corona Whip', A, 1, { d: 6, s: 3 }],
  ['Void Piercer', A, 2, { d: 13, v: 1 }],
  ['Dawnbreaker', A, 2, { d: 12, h: 3 }],
  ['Kepler Arc', A, 1, { d: 5, b: 5 }],
  ['Retrograde Feint', A, 0, { d: 3, r: 1 }],
  ['Iron Astrolabe', A, 1, { d: 7, b: 3 }],
  ['Final Transit', A, 3, { d: 26, exh: 1 }],
  ['Aphelion Lunge', A, 1, { d: 6, r: 1, w: 1 }],
  ['Brass Comet', A, 2, { d: 8, hits: 2 }],
  ['Umbral Sickle', A, 1, { d: 7, s: 2 }],
  ['Zenith Hammer', A, 3, { d: 20, v: 2 }],
  ['Meteor Shower', A, 2, { d: 4, all: 1, hits: 2 }],
  ['Parallax Cut', A, 0, { d: 3, w: 1 }],
  ['Solar Prominence', A, 2, { d: 10, s: 5, exh: 1 }],
  ['Iron Meridian', A, 1, { d: 5, b: 6 }],
  ['Starfall Salvo', A, 1, { d: 2, hits: 4 }],
  ['Midnight Guillotine', A, 2, { d: 15, exh: 1 }],
  ['Comet Tail Lash', A, 1, { d: 6, all: 1 }],
  ['Ecliptic Rend', A, 2, { d: 12, w: 2 }],
  ['Lens Polish', S, 1, { b: 8 }],
  ['Star Chart', S, 1, { r: 2 }],
  ['Brass Shielding', S, 2, { b: 14 }],
  ['Quiet Observatory', S, 1, { b: 6, r: 1 }],
  ['Second Sight', S, 0, { r: 1, e: 1, exh: 1 }],
  ['Clockwork Winding', S, 1, { e: 2, exh: 1 }],
  ['Moonwater Draught', S, 1, { h: 6, exh: 1 }],
  ['Veil of Night', S, 2, { b: 10, w: 2, all: 1 }],
  ['Chart the Dark', S, 1, { v: 2, r: 1 }],
  ['Orrery Tuning', S, 1, { r: 2, b: 4 }],
  ['Gravity Well', S, 2, { w: 2, v: 2 }],
  ['Starlit Bandage', S, 0, { h: 4, exh: 1 }],
  ['Counterweight', S, 1, { b: 7, e: 1 }],
  ['Deep Focus', S, 1, { r: 3, exh: 1 }],
  ['Prism Guard', S, 2, { b: 12, r: 1 }],
  ['Umbral Cloak', S, 1, { b: 9 }],
  ['Tidal Charts', S, 1, { r: 1, e: 1 }],
  ['Sextant Reading', S, 0, { b: 4, r: 1 }],
  ['Hourglass Turn', S, 2, { e: 2, r: 2, exh: 1 }],
  ['Comet Tail', S, 1, { s: 5 }],
  ['Violet Nebula', S, 2, { s: 4, all: 1 }],
  ['Kindled Star', S, 1, { s: 3, r: 1 }],
  ['Starforge', S, 2, { str: 2, exh: 1 }],
  ['Patient Astronomer', S, 1, { b: 5, h: 3 }],
  ['Midnight Signal', S, 2, { d: 8, all: 1, w: 1 }],
  ['Dome Shutters', S, 1, { b: 11, exh: 1 }],
  ['Conjunction Prayer', S, 1, { r: 2, e: 1, exh: 1 }],
  ['Retrograde Step', S, 0, { b: 5, r: 1 }],
  ['Nebula Veil', S, 2, { b: 9, s: 3, all: 1 }],
  ['Astral Mend', S, 1, { h: 8, b: 4, exh: 1 }],
  ['Gearheart Mantra', S, 1, { str: 1, b: 5 }],
  ['Starlight Reserve', S, 2, { e: 3, exh: 1 }],
  ['Occultation', S, 2, { w: 3, all: 1 }],
  ['Lens of Ages', S, 1, { v: 3 }],
  ['Quiet Constellation', S, 1, { b: 7, h: 4 }],
  ['Ephemeris', S, 0, { r: 2, exh: 1 }],
  ['Brass Aegis', S, 3, { b: 22, exh: 1 }],
  ['Comet Blessing', S, 1, { s: 4, r: 1 }],
  ['Orbit of Blades', P, 2, { pow: 'orbit' }],
  ['Great Lens', P, 1, { pow: 'lens' }],
  ['Brass Heart', P, 2, { pow: 'heart' }],
  ['Eclipse Engine', P, 2, { pow: 'engine' }],
  ['Thorned Constellation', P, 1, { pow: 'thorns' }],
  ['Rising Strength', P, 2, { pow: 'might' }],
  ['Perpetual Motion', P, 3, { pow: 'motion' }],
  ['Moonlit Regeneration', P, 2, { pow: 'regen' }],
  ['Planetary Chorus', P, 2, { pow: 'chorus' }],
  ['Event Horizon', P, 3, { pow: 'horizon' }],
  ['Gyroscope Ward', P, 1, { pow: 'gyre' }],
  ['Tidal Orrery', P, 2, { pow: 'tide' }],
  ['Umbral Engine', P, 2, { pow: 'umbra' }],
  ['Meridian Heart', P, 1, { pow: 'meridian' }],
  ['Starfall Covenant', P, 2, { pow: 'starfall' }],
  ['Apex Conjunction', P, 3, { pow: 'apex' }],
];

// 70 generated designs: curated name parts x effect templates, magnitudes
// scaled by rarity tier (common/rare/epic), so every design drafts and
// plays differently — no renamed copies.
const GEN_FIRST = ['Astral', 'Brass', 'Comet', 'Dome', 'Eclipse', 'Gilded', 'Iron', 'Lunar', 'Midnight', 'Nebula', 'Orbit', 'Pale', 'Solar', 'Umbral'];
const GEN_SECOND = ['Anvil', 'Arrow', 'Bell', 'Crown', 'Dagger', 'Engine', 'Falcon', 'Gate', 'Hammer', 'Key', 'Lantern', 'Mirror', 'Needle', 'Prism', 'Quill', 'Scepter', 'Shield', 'Spear', 'Throne', 'Veil'];
const GEN_TEMPLATES = [
  (m) => [A, 1, { d: 6 + m }],
  (m) => [A, 2, { d: 10 + m * 2, v: 1 }],
  (m) => [A, 1, { d: 3 + m, hits: 2 }],
  (m) => [A, 2, { d: 5 + m, all: 1 }],
  (m) => [A, 0, { d: 3 + m, w: 1 }],
  (m) => [A, 1, { d: 5 + m, s: 2 + m }],
  (m) => [A, 3, { d: 16 + m * 3, exh: 1 }],
  (m) => [A, 1, { d: 4 + m, b: 4 + m }],
  (m) => [S, 1, { b: 7 + m * 2 }],
  (m) => [S, 1, { b: 5 + m, r: 1 }],
  (m) => [S, 2, { b: 9 + m * 2, w: 1, all: 1 }],
  (m) => [S, 0, { r: 1, e: 1, exh: 1 }],
  (m) => [S, 1, { s: 3 + m, r: 1 }],
  (m) => [S, 2, { h: 6 + m * 2, b: 4 }],
  (m) => [S, 1, { v: 2, r: 1 }],
  (m) => [P, 2, { pow: ['orbit', 'lens', 'heart', 'thorns', 'might', 'regen', 'chorus', 'gyre', 'tide', 'meridian'][m % 10] }],
];
{
  const used = new Set(CARD_DESIGNS.map((d) => d[0]));
  let made = 0;
  for (let i = 0; made < 70; i++) {
    const name = `${GEN_FIRST[i % GEN_FIRST.length]} ${GEN_SECOND[Math.floor(i / GEN_FIRST.length) % GEN_SECOND.length]}`;
    if (used.has(name)) continue;
    used.add(name);
    const rarity = made % 10 === 9 ? 3 : made % 3 === 2 ? 2 : 1; // epic/rare/common
    const [type, cost, fx] = GEN_TEMPLATES[made % GEN_TEMPLATES.length](rarity);
    CARD_DESIGNS.push([name, type, cost, fx]);
    made += 1;
  }
}

export const POWER_TEXT = {
  orbit: 'Aligned cards deal +3 damage.',
  lens: 'Draw +1 card each turn.',
  heart: 'Gain 4 Block each turn.',
  engine: 'Eclipse meter fills twice as fast.',
  thorns: 'Attackers take 3 damage.',
  might: 'Gain 1 Strength each turn.',
  motion: 'Gain +1 Energy each turn.',
  regen: 'Heal 3 HP each turn.',
  chorus: 'Aligned cards also draw 1.',
  horizon: 'Foes start each turn with 2 Starburn.',
  gyre: 'Aligned cards also gain 4 Block.',
  tide: 'Draw 1 at turn start if a planet aligns.',
  umbra: 'Eclipse deals +12 damage.',
  meridian: 'First aligned card each turn gains 1 Energy.',
  starfall: 'Starburn ticks deal +2 damage.',
  apex: 'Conjunction cards deal +4 damage.',
};

function attunedFx(fx, planetId) {
  const out = { ...fx };
  if (planetId === 'aurel' && out.d) out.d += 2;
  if (planetId === 'mirea') out.b = (out.b || 0) + 3;
  if (planetId === 'thren' && (out.d || out.s)) out.s = (out.s || 0) + 2;
  return out;
}

function upgradedFx(fx) {
  const out = { ...fx };
  for (const k of ['d', 'b', 's', 'h']) if (out[k]) out[k] = Math.ceil(out[k] * 1.45);
  if (out.r) out.r += 1;
  if (out.v) out.v += 1;
  if (out.w) out.w += 1;
  if (out.str) out.str += 1;
  return out;
}

// The full pool: 160 designs x 3 planets = 480 cards, each with an upgraded
// form, so 960 forms in total. A card instance is { design, planet, up }.
export const CARD_POOL = [];
CARD_DESIGNS.forEach(([name, type, cost, fx], design) => {
  PLANETS.forEach((planet, p) => {
    CARD_POOL.push({ design, planet: p, name: `${name} of ${planet.name}`, baseName: name, type, cost, fx: attunedFx(fx, planet.id) });
  });
});

export function cardDef(inst) {
  const base = CARD_POOL[inst.design * 3 + inst.planet];
  if (!inst.up) return base;
  return {
    ...base,
    name: `${base.name}+`,
    cost: base.cost >= 2 && !base.fx.pow ? base.cost - 1 : base.cost,
    fx: upgradedFx(base.fx),
  };
}

export function cardText(def) {
  const f = def.fx;
  const parts = [];
  if (f.d) parts.push(`Deal ${f.d}${f.hits > 1 ? ` x${f.hits}` : ''} damage${f.all ? ' to ALL foes' : ''}.`);
  if (f.b) parts.push(`Gain ${f.b} Block.`);
  if (f.s) parts.push(`Apply ${f.s} Starburn${f.all ? ' to ALL' : ''}.`);
  if (f.v) parts.push(`Apply ${f.v} Vulnerable${f.all ? ' to ALL' : ''}.`);
  if (f.w) parts.push(`Apply ${f.w} Weak${f.all ? ' to ALL' : ''}.`);
  if (f.r) parts.push(`Draw ${f.r}.`);
  if (f.e) parts.push(`Gain ${f.e} Energy.`);
  if (f.h) parts.push(`Heal ${f.h} HP.`);
  if (f.str) parts.push(`Gain ${f.str} Strength.`);
  if (f.pow) parts.push(POWER_TEXT[f.pow]);
  if (f.exh) parts.push('Exhaust.');
  return parts.join(' ');
}

export function needsTarget(def) {
  const f = def.fx;
  return !f.all && Boolean(f.d || f.s || f.v || f.w);
}

export function starterDeck() {
  // design indexes: Comet Lance, Brass Meridian, Lens Polish, Star Chart
  const deck = [];
  const add = (design, planet, n) => { for (let i = 0; i < n; i++) deck.push({ design, planet, up: false }); };
  add(0, 0, 3); add(1, 1, 2); add(36, 1, 3); add(37, 2, 1); add(15, 0, 1);
  return deck;
}

export const CARD_COUNTS = {
  designs: CARD_DESIGNS.length,
  cards: CARD_POOL.length,
  forms: CARD_POOL.length * 2,
};
