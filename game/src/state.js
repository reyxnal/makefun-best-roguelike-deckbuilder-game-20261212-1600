// state.js — a whole run of the night: hero, deck, charms, tonics, gold,
// and the branching map of 16 rooms per act across 3 acts (48 rooms).
import { START_HP, START_GOLD } from './config.js';
import { makeRng } from './random.js';
import { KEEPERS, keeperDeck } from './keepers.js';
import { freshOrrery } from './orrery.js';

export const MAP_COLUMNS = [3, 2, 3, 2, 3, 2, 1]; // 16 rooms, last is the boss

export function generateActMap(rng, act) {
  const nodes = [];
  MAP_COLUMNS.forEach((count, col) => {
    for (let row = 0; row < count; row++) {
      let type = 'combat';
      if (col === MAP_COLUMNS.length - 1) type = 'boss';
      else if (col === 0) type = 'combat';
      else if (col === MAP_COLUMNS.length - 2) type = rng.pick(['rest', 'shop', 'rest']);
      else {
        const roll = rng.next();
        type = roll < 0.42 ? 'combat' : roll < 0.58 ? 'elite' : roll < 0.76 ? 'event' : roll < 0.88 ? 'rest' : 'shop';
      }
      nodes.push({ id: nodes.length, col, row, rows: count, type, done: false, next: [] });
    }
  });
  // Edges: each room leads to the nearest rooms in the next column.
  for (const node of nodes) {
    if (node.col === MAP_COLUMNS.length - 1) continue;
    const nextCol = nodes.filter((n) => n.col === node.col + 1);
    const yOf = (n) => (n.row + 0.5) / n.rows;
    const sorted = nextCol.slice().sort((a, b) => Math.abs(yOf(a) - yOf(node)) - Math.abs(yOf(b) - yOf(node)));
    node.next = sorted.slice(0, Math.min(2, sorted.length)).map((n) => n.id);
  }
  // Guarantee every room past column 0 is reachable from somewhere.
  for (const node of nodes) {
    if (node.col === 0) continue;
    const reached = nodes.some((n) => n.next.includes(node.id));
    if (!reached) {
      const prev = nodes.filter((n) => n.col === node.col - 1);
      prev[0].next.push(node.id);
    }
  }
  return { act, nodes };
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title',
    keeper: 0,
    act: 0,
    hp: KEEPERS[0].hp, maxHp: KEEPERS[0].hp, gold: START_GOLD,
    deck: keeperDeck(0),
    charms: [], tonics: [],
    orrery: freshOrrery(rng),
    map: generateActMap(rng, 0),
    currentNode: -1,
    combat: null, reward: null, event: null, shop: null, pick: null,
    message: '', messageT: 0,
    paused: false, help: false, codex: false, muted: false,
    stats: { kills: 0, cards: 0, rooms: 0, startedAt: Date.now() },
    over: null,
  };
}

export function reachableNodes(run) {
  if (run.currentNode < 0) return run.map.nodes.filter((n) => n.col === 0).map((n) => n.id);
  return run.map.nodes[run.currentNode].next;
}

export function hasCharm(run, fx) {
  return run.charms.some((c) => c.fx === fx);
}

export function gainGold(run, amount) {
  const bonus = amount > 0 && hasCharm(run, 'gold25') ? Math.round(amount * 0.25) : 0;
  run.gold = Math.max(0, run.gold + amount + bonus);
}

export function healHero(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

export function runSummary(run) {
  const mins = Math.max(0, Math.round((Date.now() - run.stats.startedAt) / 60000));
  return {
    act: run.act + 1,
    rooms: run.stats.rooms,
    kills: run.stats.kills,
    cards: run.deck.length,
    gold: run.gold,
    minutes: mins,
  };
}

// Picking a keeper on the title screen swaps deck, hit points, and gift.
export function chooseKeeper(run, idx) {
  run.keeper = idx;
  run.hp = KEEPERS[idx].hp;
  run.maxHp = KEEPERS[idx].hp;
  run.deck = keeperDeck(idx);
}
