// main.js — wires the night together: run state, the render loop, every
// button and key, and the transitions between map, combat, and rewards.
import { W, H } from './config.js';
import { seedFromUrl } from './random.js';
import { newRun, runSummary, chooseKeeper } from './state.js';
import { KEEPERS } from './keepers.js';
import { cardDef, needsTarget } from './cards.js';
import { playCard, endTurn, triggerEclipse, useTonic, toggleHold } from './combat.js';
import {
  travelTo, makeReward, takeRewardCard, applyEventChoice, restHeal,
  shopBuy, applyPick, finishRoom,
} from './map.js';
import { render } from './render.js';
import { regions } from './hud.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx, setMuted } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const mouse = { x: -99, y: -99 };
const params = new URLSearchParams(location.search);
let run = newRun(seedFromUrl());
if (params.get('shot')) applyShot(run, params.get('shot'));

function say(message) {
  run.message = message;
  run.messageT = 260;
}

function afterCombatAction() {
  const c = run.combat;
  if (!c) return;
  if (c.lost) {
    sfx.lose();
    run.over = { won: false, ...runSummary(run) };
    run.screen = 'over';
  } else if (c.won) {
    sfx.win();
    const nodeType = c.nodeType;
    setTimeout(() => { if (run.screen === 'combat') makeReward(run, nodeType); }, 850);
  }
}

function tryPlayCard(handIdx, targetIdx = -1) {
  const c = run.combat;
  if (!c || !c.hand[handIdx]) return;
  const def = cardDef(c.hand[handIdx]);
  if (def.cost > c.energy) { say(`Not enough energy for ${def.name}`); return; }
  if (needsTarget(def) && targetIdx < 0) {
    c.selected = c.selected === handIdx ? -1 : handIdx;
    sfx.card();
    return;
  }
  const result = playCard(run, handIdx, targetIdx);
  if (result.ok) {
    if (result.aligned) sfx.aligned(); else sfx.card();
    if (def.fx.d) sfx.hit();
    if (def.fx.b) sfx.block();
  }
  afterCombatAction();
}

const actions = {
  keeper(i) { chooseKeeper(run, i); sfx.card(); say(`${KEEPERS[i].name} — ${KEEPERS[i].passive}`); },
  hold(i) {
    const r = toggleHold(run, i);
    if (r.ok) { sfx.card(); say(r.held ? 'Held — it stays for next turn\'s alignment' : 'Hold released'); }
    else say('You can hold at most 2 cards');
  },
  start() { run.screen = 'map'; sfx.turn(); say(`${KEEPERS[run.keeper].name} takes the night watch`); },
  restart() {
    const muted = run.muted;
    const keeper = run.keeper;
    run = newRun(1 + Math.floor(Math.random() * 999999));
    chooseKeeper(run, keeper);
    run.muted = muted;
    run.screen = 'map';
    say('A new night begins');
  },
  node(id) {
    const node = travelTo(run, id);
    sfx.turn();
    if (run.screen === 'combat') say(node.type === 'boss' ? 'The boss stirs…' : 'Foes approach!');
  },
  card(i) { tryPlayCard(i); },
  enemy(i) {
    const c = run.combat;
    if (c && c.selected >= 0) tryPlayCard(c.selected, i);
  },
  endTurn() {
    const before = run.hp;
    const result = endTurn(run);
    if (result.ok) {
      sfx.turn();
      if (run.hp < before) sfx.hurt();
      say(`Turn ${run.combat.turn} — the planets have turned`);
    }
    afterCombatAction();
  },
  eclipse() {
    const result = triggerEclipse(run);
    if (result.ok) { sfx.eclipse(); say(`Eclipse! ${result.erased} intent(s) erased`); }
    afterCombatAction();
  },
  tonic(i) {
    const target = run.combat ? run.combat.enemies.findIndex((e) => !e.dead) : -1;
    if (useTonic(run, i, target).ok) sfx.gold();
    afterCombatAction();
  },
  rewardCard(i) { takeRewardCard(run, i); sfx.gold(); },
  eventChoice(i) {
    const notes = applyEventChoice(run, i);
    if (notes.length) say(notes.join(' · '));
  },
  restHeal() { restHeal(run); say('Rested under the dome'); },
  restUpgrade() {
    run.pick = { mode: 'upgrade', then: 'finishRoom' };
    run.screen = 'pick';
  },
  shopCard(i) { if (shopBuy(run, 'card', i)) sfx.gold(); },
  shopCharm() { if (shopBuy(run, 'charm')) sfx.gold(); },
  shopTonic() { if (shopBuy(run, 'tonic')) sfx.gold(); },
  shopRemove() {
    run.pick = { mode: 'remove', then: 'shop', charge: run.shop.removePrice };
    run.screen = 'pick';
  },
  shopLeave() { finishRoom(run); },
  pickCard(i) {
    if (run.pick && run.pick.charge) {
      if (run.gold < run.pick.charge) { say('Not enough gold'); return; }
      run.gold -= run.pick.charge;
      if (run.shop) run.shop.removed = true;
    }
    applyPick(run, i);
    sfx.gold();
  },
  pickCancel() {
    const then = run.pick ? run.pick.then : 'map';
    run.pick = null;
    if (then === 'finishRoom') finishRoom(run);
    else run.screen = then;
  },
  charmInfo(i) {
    const charm = run.charms[i];
    if (charm) say(`${charm.name}: ${charm.text}`);
  },
  help() { run.help = !run.help; },
  codex() { run.codex = !run.codex; },
  mute() { run.muted = !run.muted; setMuted(run.muted); },
  pause() { run.paused = !run.paused; },
  empty() { if (run.combat) run.combat.selected = -1; },
  key(key) {
    if (key === 'Escape') { run.paused = !run.paused; return; }
    if (run.paused) return;
    if (key === 'h' || key === 'H') { run.help = !run.help; return; }
    if (key === 'm' || key === 'M') { actions.mute(); return; }
    if (run.screen === 'title' && (key === 'Enter' || key === ' ')) { actions.start(); return; }
    if (run.screen !== 'combat') return;
    if (key === 'q' || key === 'Q') { if (run.combat.selected >= 0) actions.hold(run.combat.selected); }
    else if (key >= '1' && key <= '9') tryPlayCard(Number(key) - 1);
    else if (key === 'Enter' || key === ' ') actions.endTurn();
    else if (key === 'e' || key === 'E') actions.eclipse();
  },
};

function dispatch(action, data) {
  if (run.paused && action !== 'pause' && action !== 'key') return;
  if (actions[action]) actions[action](data);
}
attachInput(canvas, dispatch, mouse);

function frame(t) {
  const c = run.combat;
  if (c && !run.paused) {
    if (c.flying) { c.flying.t += 0.045; if (c.flying.t >= 1) c.flying = null; }
    if (!run.freezeFx) {
      for (const fl of c.floaters) fl.t += 1;
      c.floaters = c.floaters.filter((fl) => fl.t < 75);
    }
    if (c.eclipseFx > 0 && !run.freezeFx) c.eclipseFx = Math.max(0, c.eclipseFx - 0.012);
  }
  if (run.messageT > 0) run.messageT -= 1;
  render(ctx, run, t, mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: lets automated playtests read state and click real regions.
window.__orrery = {
  get run() { return run; },
  regions: () => regions.map((r) => ({ ...r })),
  dispatch,
};
