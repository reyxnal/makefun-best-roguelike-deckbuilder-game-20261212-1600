// map.js — travelling the branching rooms of each act, and everything a
// room can hold: card rewards, omen events, rest, and the midnight shop.
import { CARD_POOL } from './cards.js';
import { CHARMS, TONICS, EVENTS } from './charms-events.js';
import { startCombat } from './combat.js';
import { generateActMap, gainGold, healHero, hasCharm, runSummary } from './state.js';

export function randomCardInst(run, upgradedChance = 0.12) {
  const pool = CARD_POOL[run.rng.int(0, CARD_POOL.length - 1)];
  return { design: pool.design, planet: pool.planet, up: run.rng.chance(upgradedChance) };
}

export function randomCharm(run) {
  const owned = new Set(run.charms.map((c) => `${c.base}-${c.planet}`));
  const free = CHARMS.filter((c) => !owned.has(`${c.base}-${c.planet}`));
  return free.length ? run.rng.pick(free) : null;
}

export function travelTo(run, nodeId) {
  const node = run.map.nodes[nodeId];
  run.currentNode = nodeId;
  run.stats.rooms += 1;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'event') {
    run.event = EVENTS[run.rng.int(0, EVENTS.length - 1)];
    run.screen = 'event';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
  }
  return node;
}

export function finishRoom(run) {
  const node = run.map.nodes[run.currentNode];
  if (node) node.done = true;
  run.combat = null; run.reward = null; run.event = null; run.shop = null; run.pick = null;
  if (node && node.type === 'boss') {
    if (run.act >= 2) {
      run.over = { won: true, ...runSummary(run) };
      run.screen = 'over';
      return 'victory';
    }
    run.act += 1;
    run.map = generateActMap(run.rng, run.act);
    run.currentNode = -1;
    healHero(run, Math.round(run.maxHp * 0.3));
    if (hasCharm(run, 'bossheal')) healHero(run, 20);
  }
  run.screen = 'map';
  return 'map';
}

export function makeReward(run, nodeType) {
  const gold = nodeType === 'boss' ? run.rng.int(90, 130)
    : nodeType === 'elite' ? run.rng.int(45, 75) : run.rng.int(18, 38);
  gainGold(run, gold + (nodeType !== 'combat' && hasCharm(run, 'goldelite') ? 30 : 0));
  if (hasCharm(run, 'heal6')) healHero(run, 6);
  else if (hasCharm(run, 'heal4')) healHero(run, 4);
  const reward = {
    gold,
    cards: [randomCardInst(run), randomCardInst(run), randomCardInst(run)],
    charm: nodeType !== 'combat' || run.rng.chance(0.3) ? randomCharm(run) : null,
    tonic: run.rng.chance(0.45) ? run.rng.pick(TONICS) : null,
    nodeType,
  };
  run.reward = reward;
  run.screen = 'reward';
  return reward;
}

export function takeRewardCard(run, idx) {
  if (idx >= 0 && run.reward.cards[idx]) run.deck.push(run.reward.cards[idx]);
  if (run.reward.charm) {
    run.charms.push(run.reward.charm);
    if (run.reward.charm.fx === 'maxhp8') { run.maxHp += 8; run.hp += 8; }
  }
  if (run.reward.tonic && run.tonics.length < 3) run.tonics.push(run.reward.tonic);
  return finishRoom(run);
}

export function applyEventChoice(run, choiceIdx) {
  const fx = run.event.choices[choiceIdx].fx;
  const notes = [];
  if (fx.gold) { gainGold(run, fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.hp) { run.hp += fx.hp; notes.push(`${fx.hp} HP`); }
  if (fx.heal) { healHero(run, fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.maxhp) { run.maxHp += fx.maxhp; run.hp += fx.maxhp; notes.push(`+${fx.maxhp} Max HP`); }
  if (fx.card) { const c = randomCardInst(run); run.deck.push(c); notes.push('gained a card'); }
  if (fx.charm) { const ch = randomCharm(run); if (ch) { run.charms.push(ch); notes.push(`charm: ${ch.name}`); } }
  if (fx.tonic && run.tonics.length < 3) { run.tonics.push(run.rng.pick(TONICS)); notes.push('gained a tonic'); }
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = { won: false, ...runSummary(run) };
    run.screen = 'over';
    return notes;
  }
  if (fx.upgrade || fx.remove) {
    run.pick = { mode: fx.upgrade ? 'upgrade' : 'remove', then: 'finishRoom' };
    run.screen = 'pick';
    return notes;
  }
  finishRoom(run);
  return notes;
}

export function restHeal(run) {
  healHero(run, Math.round(run.maxHp * 0.3));
  return finishRoom(run);
}

export function makeShop(run) {
  const discount = hasCharm(run, 'shop') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  return {
    cards: [0, 1, 2].map(() => ({ inst: randomCardInst(run, 0.2), price: price(run.rng.int(45, 85)), sold: false })),
    charm: { item: randomCharm(run), price: price(150), sold: false },
    tonic: { item: run.rng.pick(TONICS), price: price(50), sold: false },
    removePrice: price(75),
    removed: false,
  };
}

export function shopBuy(run, kind, idx = 0) {
  const shop = run.shop;
  if (kind === 'card') {
    const slot = shop.cards[idx];
    if (slot.sold || run.gold < slot.price) return false;
    run.gold -= slot.price; slot.sold = true; run.deck.push(slot.inst);
  } else if (kind === 'charm') {
    if (shop.charm.sold || !shop.charm.item || run.gold < shop.charm.price) return false;
    run.gold -= shop.charm.price; shop.charm.sold = true; run.charms.push(shop.charm.item);
    if (shop.charm.item.fx === 'maxhp8') { run.maxHp += 8; run.hp += 8; }
  } else if (kind === 'tonic') {
    if (shop.tonic.sold || run.gold < shop.tonic.price || run.tonics.length >= 3) return false;
    run.gold -= shop.tonic.price; shop.tonic.sold = true; run.tonics.push(shop.tonic.item);
  }
  return true;
}

export function applyPick(run, deckIdx) {
  if (!run.pick) return;
  if (run.pick.mode === 'upgrade' && run.deck[deckIdx]) run.deck[deckIdx].up = true;
  if (run.pick.mode === 'remove' && run.deck[deckIdx]) run.deck.splice(deckIdx, 1);
  const then = run.pick.then;
  run.pick = null;
  if (then === 'finishRoom') finishRoom(run);
  else run.screen = then;
}
