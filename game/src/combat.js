// combat.js — turn-based fighting around the orrery: play cards (doubled in
// alignment), read enemy intents, end the turn and watch them execute, or
// spend a full eclipse meter to erase every intent at once.
import { BASE_ENERGY, HAND_SIZE, ECLIPSE_MAX, ECLIPSE_DAMAGE } from './config.js';
import { cardDef, needsTarget } from './cards.js';
import { foeDef, bossDef, FOE_KINDS } from './foes.js';
import { isAligned, cardAligned, isConjunction, alignedCount, turnOrrery, feedEclipse } from './orrery.js';
import { hasCharm, healHero } from './state.js';

export function enemySlots(count) {
  if (count === 1) return [{ x: 930, y: 255 }];
  if (count === 2) return [{ x: 800, y: 250 }, { x: 1050, y: 250 }];
  return [{ x: 700, y: 255 }, { x: 920, y: 235 }, { x: 1140, y: 255 }];
}

function makeEnemy(def, slot) {
  return {
    ...def, hp: def.maxHp, block: 0, vuln: 0, weak: 0, burn: 0, str: 0,
    intent: null, x: slot.x, y: slot.y, flash: 0, phase: 1,
  };
}

export function startCombat(run, nodeType) {
  const rng = run.rng;
  let defs;
  if (nodeType === 'boss') {
    defs = [bossDef(run.act * 4 + rng.int(0, 3), run.act)];
  } else if (nodeType === 'elite') {
    defs = [foeDef(rng.int(0, FOE_KINDS.length - 1), run.act, true)];
    if (rng.chance(0.5)) defs.push(foeDef(rng.int(0, FOE_KINDS.length - 1), run.act));
  } else {
    const count = rng.int(1, 3);
    defs = Array.from({ length: count }, () => foeDef(rng.int(0, FOE_KINDS.length - 1), run.act));
  }
  const slots = enemySlots(defs.length);
  const combat = {
    nodeType,
    enemies: defs.map((d, i) => makeEnemy(d, slots[i])),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: BASE_ENERGY, maxEnergy: BASE_ENERGY,
    block: hasCharm(run, 'block12') ? 12 : hasCharm(run, 'block8') ? 8 : 0,
    strength: hasCharm(run, 'str1') ? 1 : 0,
    powers: {}, turn: 1, selected: -1,
    floaters: [], flying: null, shake: 0, eclipseFx: 0,
    alignedDrawn: false, conjDrawn: false, meridianUsed: false,
    won: false, lost: false, log: [],
  };
  if (run.keeper === 0) combat.strength += 1; // Sister Aurel: Solar Wrath
  if (run.keeper === 1) combat.block += 6; // Mother Mirea: Tidal Guard
  if (run.keeper === 2) combat.enemies.forEach((e) => { e.burn += 3; }); // Widow Thren
  if (hasCharm(run, 'energy1')) combat.energy += 1;
  if (hasCharm(run, 'eclipse30')) feedEclipse(run.orrery, 30);
  else if (hasCharm(run, 'eclipse15')) feedEclipse(run.orrery, 15);
  if (hasCharm(run, 'vuln')) combat.enemies.forEach((e) => { e.vuln = 1; });
  if (hasCharm(run, 'burnstart')) combat.enemies.forEach((e) => { e.burn = 3; });
  if (hasCharm(run, 'weakstart')) combat.enemies.forEach((e) => { e.weak = 1; });
  run.combat = combat;
  run.screen = 'combat';
  drawCards(run, HAND_SIZE + (hasCharm(run, 'draw1') ? 1 : 0));
  combat.enemies.forEach((e) => rollIntent(run, e));
  return combat;
}

export function rollIntent(run, enemy) {
  const kind = run.rng.pick(enemy.moves);
  const enraged = enemy.boss && enemy.hp <= enemy.maxHp / 2;
  if (enraged && enemy.phase === 1) {
    enemy.phase = 2;
    enemy.intent = { kind: 'buff', value: 3, label: 'ENRAGE +3 STR' };
    return;
  }
  const atk = enemy.atk + enemy.str + (enraged ? 3 : 0);
  if (kind === 'attack') enemy.intent = { kind, value: atk, label: `⚔ ${atk}` };
  else if (kind === 'multi') enemy.intent = { kind, value: Math.max(2, Math.round(atk * 0.55)), hits: 3, label: `⚔ ${Math.max(2, Math.round(atk * 0.55))}x3` };
  else if (kind === 'defend') enemy.intent = { kind, value: 8 + run.act * 4, label: `⛨ ${8 + run.act * 4}` };
  else if (kind === 'buff') enemy.intent = { kind, value: 2, label: '↑ +2 STR' };
  else enemy.intent = { kind: 'debuff', value: 1, label: '☾ WEAKEN' };
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function floater(run, x, y, text, color) {
  run.combat.floaters.push({ x, y, text, color, t: 0 });
}

export function damageEnemy(run, enemy, raw) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = 1;
  floater(run, enemy.x, enemy.y - 95, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '#ffd97a' : '#9aa3c7');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    run.stats.kills += 1;
    floater(run, enemy.x, enemy.y - 60, 'SLAIN', '#7fc76f');
  }
  checkCombatEnd(run);
  return dmg;
}

export function damageHero(run, raw, source) {
  const c = run.combat;
  let dmg = raw;
  if (c.heroWeak > 0) dmg = Math.round(dmg * 0.75);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  c.shake = Math.min(10, 3 + dmg);
  floater(run, 150, 300, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '#e4574d' : '#9aa3c7');
  const thorns = (c.powers.thorns ? 3 : 0) + (hasCharm(run, 'thorns2') ? 2 : 0);
  if (thorns && source && !source.dead) damageEnemy(run, source, thorns);
  if (run.hp <= 0) { run.hp = 0; c.lost = true; }
  return dmg;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c && c.enemies.every((e) => e.dead)) c.won = true;
}

export function canPlay(run, handIdx) {
  const c = run.combat;
  if (!c || c.won || c.lost) return false;
  return cardDef(c.hand[handIdx]).cost <= c.energy;
}

// Plays hand[handIdx]; targetIdx is required for targeted cards. Returns a
// short report so the UI (and tests) can see exactly what happened.
export function playCard(run, handIdx, targetIdx = -1) {
  const c = run.combat;
  const inst = c.hand[handIdx];
  const def = cardDef(inst);
  if (def.cost > c.energy) return { ok: false, reason: 'energy' };
  if (needsTarget(def) && (targetIdx < 0 || c.enemies[targetIdx].dead)) return { ok: false, reason: 'target' };
  const conjunction = isConjunction(run.orrery);
  const aligned = cardAligned(run.orrery, inst.planet);
  const mult = aligned ? 2 : 1;
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  const f = def.fx;
  const targets = f.all ? c.enemies.filter((e) => !e.dead)
    : needsTarget(def) ? [c.enemies[targetIdx]] : [];
  if (f.d) {
    const per = (f.d + c.strength + (aligned && c.powers.orbit ? 3 : 0)
      + (conjunction && c.powers.apex ? 4 : 0)) * mult;
    for (const t of targets) for (let h = 0; h < (f.hits || 1); h++) if (!t.dead) damageEnemy(run, t, per);
  }
  for (const t of targets) {
    if (f.s) t.burn += f.s * mult;
    if (f.v) t.vuln += f.v * mult;
    if (f.w) t.weak += f.w * mult;
  }
  if (f.b) { c.block += f.b * mult; floater(run, 150, 335, `+${f.b * mult} BLOCK`, '#6fb7e8'); }
  if (f.r) drawCards(run, f.r * mult);
  if (f.e) c.energy += f.e * mult;
  if (f.h) { healHero(run, f.h * mult); floater(run, 150, 270, `+${f.h * mult} HP`, '#7fc76f'); }
  if (f.str) c.strength += f.str * mult;
  if (f.pow) { c.powers[f.pow] = (c.powers[f.pow] || 0) + 1; floater(run, 330, 150, def.baseName.toUpperCase(), '#b48ce8'); }
  if (aligned) {
    let feed = 25 + (hasCharm(run, 'aligned') ? 10 : 0);
    if (c.powers.engine) feed *= 2;
    feedEclipse(run.orrery, feed);
    floater(run, 330, 90, conjunction ? 'CONJUNCTION x2' : 'ALIGNED x2', '#f0c96a');
    if (c.powers.chorus) drawCards(run, 1);
    if (c.powers.gyre) { c.block += 4; floater(run, 150, 360, '+4 BLOCK', '#6fb7e8'); }
    if (c.powers.meridian && !c.meridianUsed) { c.energy += 1; c.meridianUsed = true; }
    if (hasCharm(run, 'drawAligned') && !c.alignedDrawn) { drawCards(run, 1); c.alignedDrawn = true; }
    if (conjunction && hasCharm(run, 'conjdraw') && !c.conjDrawn) { drawCards(run, 1); c.conjDrawn = true; }
  }
  c.flying = { inst, t: 0, tx: targets[0] ? targets[0].x : 330, ty: targets[0] ? targets[0].y - 40 : 220 };
  if (f.exh || f.pow) c.exhaust.push(inst); else c.discard.push(inst);
  run.stats.cards += 1;
  checkCombatEnd(run);
  return { ok: true, aligned, conjunction, name: def.name };
}

export function useTonic(run, tonicIdx, targetIdx = -1) {
  const c = run.combat;
  const tonic = run.tonics[tonicIdx];
  if (!tonic || !c) return { ok: false };
  const boost = hasCharm(run, 'tonic') ? 1.5 : 1;
  const value = Math.round(tonic.value * boost);
  if (tonic.fx === 'damage') {
    const t = c.enemies[targetIdx] && !c.enemies[targetIdx].dead
      ? c.enemies[targetIdx] : c.enemies.find((e) => !e.dead);
    if (!t) return { ok: false };
    damageEnemy(run, t, value);
  } else if (tonic.fx === 'heal') healHero(run, value);
  else if (tonic.fx === 'block') c.block += value;
  else if (tonic.fx === 'energy') c.energy += value;
  else if (tonic.fx === 'draw') drawCards(run, value);
  else if (tonic.fx === 'eclipse') feedEclipse(run.orrery, value);
  else if (tonic.fx === 'strength') c.strength += value;
  else if (tonic.fx === 'vulnall') c.enemies.forEach((e) => { if (!e.dead) e.vuln += value; });
  run.tonics.splice(tonicIdx, 1);
  floater(run, 150, 240, tonic.name.split(' (')[0].toUpperCase(), '#7fc76f');
  checkCombatEnd(run);
  return { ok: true };
}

// The signature move: a full meter erases every intent and burns all foes.
export function triggerEclipse(run) {
  const c = run.combat;
  if (!c || run.orrery.eclipse < ECLIPSE_MAX) return { ok: false };
  run.orrery.eclipse = 0;
  c.eclipseFx = 1;
  c.shake = 8;
  let erased = 0;
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.intent && e.intent.kind !== 'stunned') erased += 1;
    e.intent = { kind: 'stunned', value: 0, label: '☀ ECLIPSED' };
    damageEnemy(run, e, ECLIPSE_DAMAGE + (c.powers.umbra ? 12 : 0));
  }
  floater(run, 640, 140, 'ECLIPSE — ALL INTENTS ERASED', '#f4ecd8');
  return { ok: true, erased };
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.won || c.lost) return { ok: false };
  const executed = [];
  // Starburn ticks, then each living foe executes the intent it showed.
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.burn > 0) { damageEnemy(run, e, e.burn + (c.powers.starfall ? 2 : 0)); e.burn = Math.max(0, e.burn - 1); }
    if (e.dead || c.lost) continue;
    const intent = e.intent;
    executed.push(`${e.name}:${intent.kind}`);
    if (intent.kind === 'attack') damageHero(run, Math.round(intent.value * (e.weak > 0 ? 0.75 : 1)), e);
    else if (intent.kind === 'multi') {
      for (let h = 0; h < intent.hits; h++) damageHero(run, Math.round(intent.value * (e.weak > 0 ? 0.75 : 1)), e);
    } else if (intent.kind === 'defend') e.block += intent.value;
    else if (intent.kind === 'buff') e.str += intent.value;
    else if (intent.kind === 'debuff') c.heroWeak = (c.heroWeak || 0) + 1;
    // 'stunned' intents were erased by the eclipse: the foe does nothing.
  }
  if (c.lost) return { ok: true, executed, lost: true };
  // New turn: planets turn, block fades, fresh hand and intents.
  turnOrrery(run.orrery);
  c.turn += 1;
  c.block = 0;
  c.energy = c.maxEnergy + (c.powers.motion ? 1 : 0);
  c.alignedDrawn = false; c.conjDrawn = false; c.meridianUsed = false;
  if (hasCharm(run, 'strturn') && c.turn % 3 === 0) c.strength += 1;
  if (c.heroWeak > 0) c.heroWeak -= 1;
  if (c.powers.heart) c.block += 4;
  if (run.keeper === 1) c.block += 6; // Tidal Guard each turn
  if (hasCharm(run, 'block4turn') && c.turn % 2 === 0) c.block += 4;
  if (c.powers.might) c.strength += 1;
  if (c.powers.regen) healHero(run, 3);
  if (c.powers.horizon) c.enemies.forEach((e) => { if (!e.dead) e.burn += 2; });
  // HOLD: held cards stay in hand for next turn's alignment; the rest go.
  const held = c.hand.filter((inst) => inst.held);
  c.discard.push(...c.hand.filter((inst) => !inst.held));
  c.hand = held;
  drawCards(run, Math.max(0, HAND_SIZE - held.length) + (c.powers.lens ? 1 : 0)
    + (c.powers.tide && alignedCount(run.orrery) > 0 ? 1 : 0));
  for (const e of c.enemies) {
    if (e.dead) continue;
    e.block = 0;
    if (e.vuln > 0) e.vuln -= 1;
    if (e.weak > 0) e.weak -= 1;
    rollIntent(run, e);
  }
  c.selected = -1;
  return { ok: true, executed };
}

// Toggle HOLD on a hand card (max 2): a held card is not discarded at
// end of turn, so you can wait for its planet to align and land it x2.
export function toggleHold(run, handIdx) {
  const c = run.combat;
  const inst = c && c.hand[handIdx];
  if (!inst) return { ok: false };
  if (!inst.held && c.hand.filter((x) => x.held).length >= 2) return { ok: false, reason: 'max' };
  inst.held = !inst.held;
  return { ok: true, held: inst.held };
}
