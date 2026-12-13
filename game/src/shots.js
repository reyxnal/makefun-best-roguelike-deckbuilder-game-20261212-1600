// shots.js — deterministic poses for screenshots (?shot=cover|map|draft|boss).
// Each pose is a real game state built with the game's own systems, posed at
// a rich moment: alignment lit, intents showing, eclipse nearly full.
import { startCombat } from './combat.js';
import { CHARMS, TONICS } from './charms-events.js';
import { generateActMap } from './state.js';
import { makeReward } from './map.js';
import { chooseKeeper } from './state.js';

function richHero(run, act) {
  run.act = act;
  run.hp = 54; run.maxHp = 80; run.gold = 187;
  run.charms = [CHARMS[0], CHARMS[4], CHARMS[7], CHARMS[16], CHARMS[33]];
  run.tonics = [TONICS[0], TONICS[4]];
  const extra = [
    { design: 2, planet: 0, up: true }, { design: 9, planet: 2, up: false },
    { design: 38, planet: 1, up: false }, { design: 74, planet: 0, up: false },
    { design: 13, planet: 2, up: true }, { design: 45, planet: 1, up: false },
    { design: 6, planet: 0, up: false }, { design: 54, planet: 2, up: false },
  ];
  run.deck.push(...extra);
}

export function applyShot(run, shot) {
  if (shot === 'cover') {
    chooseKeeper(run, 0);
    richHero(run, 1);
    // Aurel aligned now; Mirea + Thren land together next turn, so the
    // forecast promises a CONJUNCTION — the planning decision on show.
    run.orrery.angles = [20, 285, 300];
    run.orrery.turns = 1;
    run.orrery.eclipse = 100;
    startCombat(run, 'combat');
    // Guarantee exactly three foes with three different intents.
    while (run.combat.enemies.length < 3) startCombat(run, 'combat');
    const c = run.combat;
    c.enemies = c.enemies.slice(0, 3);
    const slots = [{ x: 700, y: 255 }, { x: 920, y: 235 }, { x: 1140, y: 255 }];
    const names = ['Gilded Orrery Wraith', 'Gilded Brass Gargoyle', 'Gilded Comet Sprite'];
    const shapes = ['wraith', 'statue', 'orb'];
    c.enemies.forEach((e, i) => {
      Object.assign(e, slots[i], { name: names[i], shape: shapes[i], act: 1, dead: false });
      e.maxHp = [52, 68, 38][i]; e.hp = [41, 68, 29][i];
    });
    c.enemies[0].intent = { kind: 'attack', value: 13, label: '⚔ 13' };
    c.enemies[1].intent = { kind: 'defend', value: 12, label: '⛨ 12' };
    c.enemies[1].block = 6;
    c.enemies[2].intent = { kind: 'multi', value: 5, hits: 3, label: '⚔ 5x3' };
    c.enemies[0].burn = 4;
    c.hand = [
      { design: 0, planet: 0, up: false },   // Comet Lance of Aurel — aligned x2
      { design: 38, planet: 0, up: false },  // Brass Shielding of Aurel — aligned x2
      { design: 9, planet: 2, up: false },   // Solar Flare of Thren
      { design: 37, planet: 2, up: true },   // Star Chart of Thren+
      { design: 14, planet: 2, up: false },  // Supernova of Thren
    ];
    c.hand[2].held = true; // HOLD: Thren card waits for conjunction x2
    c.selected = 2;
    c.energy = 3; c.maxEnergy = 3; c.block = 9; c.turn = 4;
    c.discard = run.deck.slice(0, 7).map((card) => ({ ...card }));
    c.drawPile = run.deck.slice(0, 11).map((card) => ({ ...card }));
    run.freezeFx = true;
    c.floaters = [{ x: 700, y: 132, text: '-18', color: '#ffd97a', t: 18 }];
  } else if (shot === 'map') {
    chooseKeeper(run, 1);
    richHero(run, 1);
    run.map = generateActMap(run.rng, 1);
    run.screen = 'map';
    // Walk a believable path: finish columns 0-2, stand in column 2.
    const col = (n) => run.map.nodes.filter((node) => node.col === n);
    col(0)[1].done = true;
    const mid = col(1).find((node) => col(0)[1].next.includes(node.id)) || col(1)[0];
    mid.done = true;
    const here = col(2).find((node) => mid.next.includes(node.id)) || col(2)[0];
    here.done = true;
    run.currentNode = here.id;
    run.orrery.angles = [30, 150, 300];
  } else if (shot === 'draft') {
    // A real reward draft mid-run: Mother Mirea, act 2, three unlike cards
    // (lance / chart / supernova) plus a named charm and tonic, run strip
    // and mini-path underneath — the deckbuilding decision itself.
    chooseKeeper(run, 1);
    richHero(run, 1);
    run.map = generateActMap(run.rng, 1);
    const col = (n) => run.map.nodes.filter((node) => node.col === n);
    col(0)[1].done = true;
    const mid = col(1).find((node) => col(0)[1].next.includes(node.id)) || col(1)[0];
    mid.done = true;
    const here = col(2).find((node) => mid.next.includes(node.id)) || col(2)[0];
    here.done = true;
    run.currentNode = here.id;
    run.stats.kills = 7; run.stats.rooms = 5;
    run.orrery.angles = [20, 285, 300];
    run.orrery.eclipse = 60;
    makeReward(run, 'elite');
    run.reward.cards = [
      { design: 0, planet: 0, up: false },   // Comet Lance of Aurel
      { design: 37, planet: 1, up: true },   // Star Chart of Mirea+
      { design: 14, planet: 2, up: false },  // Supernova of Thren
    ];
    run.reward.charm = CHARMS[16];
    run.reward.tonic = TONICS[4];
    run.reward.gold = 58; run.gold = 245;
  } else if (shot === 'boss') {
    chooseKeeper(run, 2);
    richHero(run, 2);
    run.hp = 38;
    // Aurel + Mirea aligned = CONJUNCTION, so every card in hand lands
    // x2 under the banner; the eclipse has just erased the boss intent.
    run.orrery.angles = [350, 20, 140];
    run.orrery.turns = 2;
    run.orrery.eclipse = 100;
    startCombat(run, 'boss');
    const c = run.combat;
    const boss = c.enemies[0];
    boss.name = 'The Orrery Itself';
    boss.shape = 'orrery';
    boss.maxHp = 270; boss.hp = 121; boss.phase = 2;
    boss.intent = { kind: 'attack', value: 24, label: '⚔ 24 PHASE II' };
    boss.burn = 6; boss.vuln = 2;
    c.hand = [
      { design: 3, planet: 0, up: true },
      { design: 38, planet: 1, up: false },
      { design: 17, planet: 2, up: false },
      { design: 37, planet: 1, up: true },   // Star Chart of Mirea+
      { design: 23, planet: 2, up: false },
    ];
    c.energy = 3; c.block = 12; c.turn = 7;
    c.eclipseFx = 0;
    c.hand[1].held = true; c.selected = 1;
    run.freezeFx = true;
    c.discard = run.deck.slice(0, 9).map((card) => ({ ...card }));
    c.drawPile = run.deck.slice(0, 8).map((card) => ({ ...card }));
    c.floaters = [{ x: 640, y: 300, text: 'ECLIPSE READY — erase the intent', color: '#f4ecd8', t: 10 }];
  }
  return run;
}
