// render.js — every screen of the night drawn on one 1280x720 canvas:
// title, the branching map, combat around the turning orrery, rewards,
// omens, rest, shop, card picking, and the run's end. Click regions are
// registered as things are drawn, so what you see is what you can press.
import { W, H, INK, PLANETS, ACT_NAMES, NODE_GLYPH, NODE_LABEL, ECLIPSE_MAX, ALIGN_HALF_ARC } from './config.js';
import { cardDef, CARD_COUNTS } from './cards.js';
import { FOE_COUNTS, BOSSES } from './foes.js';
import { CHARM_EVENT_COUNTS } from './charms-events.js';
import { forecast, isAligned, isConjunction, nextStepRetrograde } from './orrery.js';
import { reachableNodes } from './state.js';
import { resetRegions, addRegion, rr, panel, text, wrap, button, drawTopBar, drawCard } from './hud.js';
import { drawEnemyBody } from './enemy-art.js';
import { KEEPERS } from './keepers.js';

const STARS = Array.from({ length: 170 }, (_, i) => ({
  x: (i * 733) % W, y: (i * 389) % H, r: (i % 3) * 0.7 + 0.6, tw: i * 0.7,
}));
const visualAngles = [0, 120, 240];
let anglesInit = false;

function background(ctx, t, act = 1) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, INK.navy2);
  grad.addColorStop(0.55, INK.navy);
  grad.addColorStop(1, INK.dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Nebula washes and drifting brass dust behind the dome glass.
  const nebula = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const actNebula = [
    ['rgba(70,83,154,0.30)', 'rgba(46,125,123,0.22)'],
    ['rgba(150,90,40,0.26)', 'rgba(106,74,158,0.24)'],
    ['rgba(122,60,180,0.32)', 'rgba(180,60,90,0.18)'],
  ][act] || ['rgba(106,74,158,0.24)', 'rgba(46,125,123,0.18)'];
  nebula(300, 150, 360, actNebula[0]);
  nebula(1020, 110, 320, actNebula[1]);
  nebula(700, 330, 440, 'rgba(201,151,63,0.12)');
  nebula(640, 60, 260, 'rgba(240,201,106,0.10)');
  for (let i = 0; i < 46; i++) {
    const dx = (i * 271 + Math.sin(t / 1400 + i) * 14 + W) % W;
    const dy = (i * 173 + t / 90 * (1 + (i % 3) * 0.4)) % 486;
    ctx.globalAlpha = 0.16 + 0.14 * Math.sin(t / 700 + i * 1.7);
    ctx.fillStyle = INK.brassHi;
    ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t / 900 + s.tw);
    ctx.fillStyle = INK.ivory;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Faint constellation lines joining the brightest stars.
  ctx.strokeStyle = 'rgba(199,210,255,0.12)';
  ctx.lineWidth = 1.2;
  const cons = [[90, 120], [210, 84], [340, 140], [470, 96], [600, 150], [760, 92], [900, 138], [1050, 88], [1180, 146]];
  ctx.beginPath();
  cons.forEach(([cx2, cy2], i) => { if (i === 0) ctx.moveTo(cx2, cy2); else ctx.lineTo(cx2, cy2); });
  ctx.stroke();
  for (const [cx2, cy2] of cons) {
    ctx.fillStyle = 'rgba(244,236,216,0.9)';
    ctx.beginPath(); ctx.arc(cx2, cy2, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // Observatory dome arc and floor.
  ctx.strokeStyle = 'rgba(201,151,63,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 760, 720, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  const floor = ctx.createLinearGradient(0, 486, 0, H);
  floor.addColorStop(0, 'rgba(38,44,92,0.92)');
  floor.addColorStop(0.25, 'rgba(20,27,61,0.92)');
  floor.addColorStop(1, 'rgba(8,10,28,0.96)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 486, W, 234);
  // Polished floor: brass inlay arcs and a soft reflected glow.
  ctx.strokeStyle = 'rgba(201,151,63,0.22)';
  ctx.lineWidth = 2;
  for (const fr of [180, 330, 500, 690]) {
    ctx.beginPath(); ctx.ellipse(640, 500, fr, fr * 0.16, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
  }
  const refl = ctx.createRadialGradient(760, 500, 10, 760, 500, 420);
  refl.addColorStop(0, 'rgba(240,201,106,0.13)');
  refl.addColorStop(1, 'rgba(240,201,106,0)');
  ctx.fillStyle = refl;
  ctx.fillRect(300, 486, 900, 120);
  ctx.strokeStyle = INK.brassLo;
  ctx.beginPath(); ctx.moveTo(0, 486); ctx.lineTo(W, 486); ctx.stroke();
  // Dome ribs and a soft vignette to seat the scene.
  ctx.strokeStyle = 'rgba(201,151,63,0.14)';
  ctx.lineWidth = 2;
  for (const rx of [160, 420, 640, 860, 1120]) {
    ctx.beginPath();
    ctx.moveTo(rx, 486);
    ctx.quadraticCurveTo(640 + (rx - 640) * 0.55, 60, 640, 18);
    ctx.stroke();
  }
  // CELESTIAL CHART ENGRAVING: plate frame, degree ticks, chart circles,
  // and cross-hatch shading — one visual language on every screen.
  ctx.strokeStyle = 'rgba(201,151,63,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(201,151,63,0.28)'; ctx.lineWidth = 1;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  for (const [cx2, cy2] of [[10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10]]) {
    ctx.save(); ctx.translate(cx2, cy2); ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2; ctx.strokeRect(-7, -7, 14, 14); ctx.restore();
  }
  ctx.strokeStyle = 'rgba(201,151,63,0.55)'; ctx.lineWidth = 1.5;
  for (let x = 60; x < W - 40; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, x % 200 === 60 ? 26 : 19); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, H - 10); ctx.lineTo(x, H - (x % 200 === 60 ? 26 : 19)); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(159,208,232,0.10)'; ctx.lineWidth = 1;
  for (const r of [120, 210, 300, 390]) { ctx.beginPath(); ctx.arc(1090, 120, r, 0, Math.PI * 2); ctx.stroke(); }
  for (let a = 0; a < 12; a++) {
    const th = a * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(1090 + Math.cos(th) * 110, 120 + Math.sin(th) * 110);
    ctx.lineTo(1090 + Math.cos(th) * 400, 120 + Math.sin(th) * 400);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(201,151,63,0.07)'; ctx.lineWidth = 1;
  for (let i = -20; i < 46; i++) {
    ctx.beginPath(); ctx.moveTo(i * 40, 486); ctx.lineTo(i * 40 + 120, 360); ctx.stroke();
  }
  const vig = ctx.createRadialGradient(640, 330, 320, 640, 360, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3,4,14,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export function drawOrrery(ctx, run, cx, cy, scale, t) {
  if (!anglesInit) { run.orrery.angles.forEach((a, i) => { visualAngles[i] = a; }); anglesInit = true; }
  run.orrery.angles.forEach((target, i) => {
    let diff = ((target - visualAngles[i] + 540) % 360) - 180;
    visualAngles[i] += diff * 0.06;
  });
  // Alignment arc at the top of the dial.
  ctx.beginPath();
  const rOut = 140 * scale;
  ctx.arc(cx, cy, rOut, (-90 - ALIGN_HALF_ARC) * Math.PI / 180, (-90 + ALIGN_HALF_ARC) * Math.PI / 180);
  ctx.strokeStyle = INK.brassHi;
  ctx.lineWidth = 10 * scale;
  ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t / 300);
  ctx.stroke();
  ctx.globalAlpha = 1;
  text(ctx, 'ALIGNMENT', cx, cy - rOut - 34 * scale, 13 * scale + 3, INK.brassHi, 'center', true);
  // Brass rings, spokes, and the central sun.
  for (const p of PLANETS) {
    ctx.beginPath(); ctx.arc(cx, cy, p.ring * scale, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(201,151,63,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, 20 * scale, 0, Math.PI * 2);
  const sun = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 22 * scale);
  sun.addColorStop(0, '#ffe9a8'); sun.addColorStop(1, INK.brass);
  ctx.fillStyle = sun; ctx.fill();
  PLANETS.forEach((p, i) => {
    const a = (visualAngles[i] - 90) * Math.PI / 180;
    const px = cx + Math.cos(a) * p.ring * scale;
    const py = cy + Math.sin(a) * p.ring * scale;
    ctx.strokeStyle = 'rgba(201,151,63,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
    const aligned = isAligned(run.orrery, i);
    if (aligned) {
      ctx.strokeStyle = p.glow;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, cy - rOut - 6); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.shadowColor = p.glow;
    ctx.shadowBlur = aligned ? 26 : 10;
    ctx.beginPath(); ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(px - p.size * 0.35 * scale, py - p.size * 0.35 * scale, p.size * 0.32 * scale, 0, Math.PI * 2);
    ctx.fillStyle = p.glow; ctx.fill();
    // Labels ride a tangential offset per planet (Aurel right, Mirea left,
    // Thren out) on a dark pill, so two aligned planets never collide with
    // each other or with the ALIGNMENT caption at the top of the dial.
    const tangent = [54, -54, 0][i] * scale;
    const lx = Math.max(cx - 92 * scale,
      px + Math.cos(a) * (p.size * scale + 18) - Math.sin(a) * tangent);
    const ly = py + Math.sin(a) * (p.size * scale + 18) + Math.cos(a) * tangent;
    ctx.strokeStyle = 'rgba(240,201,106,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.font = '700 12px Georgia, serif';
    const lw = ctx.measureText(p.name.toUpperCase()).width + 14;
    rr(ctx, lx - lw / 2, ly - 10, lw, 20, 10);
    ctx.fillStyle = 'rgba(7,10,28,0.88)'; ctx.fill();
    ctx.strokeStyle = aligned ? INK.brassHi : INK.line; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, p.name.toUpperCase(), lx, ly + 1, 12, aligned ? INK.brassHi : INK.muted, 'center', true);
  });
}

function drawIntent(ctx, e) {
  if (e.dead || !e.intent) return;
  const label = e.intent.label;
  ctx.font = '700 19px Georgia, serif';
  const w = Math.max(86, ctx.measureText(label).width + 30);
  const x = e.x - w / 2, y = e.y - (e.boss ? 172 : 132);
  const colors = { attack: INK.red, multi: INK.red, defend: INK.blue, buff: INK.purple, debuff: INK.purple, stunned: INK.brassHi };
  rr(ctx, x, y, w, 34, 17);
  ctx.fillStyle = 'rgba(7,10,28,0.92)';
  ctx.fill();
  ctx.strokeStyle = colors[e.intent.kind] || INK.muted;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, label, e.x, y + 18, 19, colors[e.intent.kind] || INK.ivory, 'center', true);
}

function drawEnemyHud(ctx, e) {
  const w = e.boss ? 220 : 150;
  const x = e.x - w / 2, y = e.y + (e.boss ? 122 : 88);
  text(ctx, e.name, e.x, y - 12, e.boss ? 18 : 15, INK.ivory, 'center', true);
  rr(ctx, x, y, w, 17, 8);
  ctx.fillStyle = '#2a1030'; ctx.fill();
  const frac = Math.max(0, e.hp / e.maxHp);
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, (w - 4) * frac, 13, 6);
    ctx.fillStyle = frac > 0.4 ? INK.red : '#ff8a5c'; ctx.fill();
  }
  ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, 17, 8); ctx.stroke();
  text(ctx, `${Math.max(0, e.hp)}/${e.maxHp}`, e.x, y + 9, 13, '#ffffff', 'center', true);
  const tags = [];
  if (e.block > 0) tags.push(`⛨ ${e.block}`);
  if (e.vuln > 0) tags.push(`Vuln ${e.vuln}`);
  if (e.weak > 0) tags.push(`Weak ${e.weak}`);
  if (e.burn > 0) tags.push(`☀ Burn ${e.burn}`);
  if (e.str > 0) tags.push(`+${e.str} STR`);
  if (tags.length) text(ctx, tags.join(' · '), e.x, y + 30, 13, INK.brassHi, 'center', true);
}

function drawCharms(ctx, run) {
  run.charms.slice(0, 12).forEach((charm, i) => {
    const x = 16 + i * 42, y = 58;
    ctx.beginPath(); ctx.arc(x + 17, y + 17, 17, 0, Math.PI * 2);
    ctx.fillStyle = INK.panel2; ctx.fill();
    ctx.strokeStyle = PLANETS[charm.planet].color; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, '✦', x + 17, y + 18, 16, PLANETS[charm.planet].glow, 'center', true);
    addRegion(x, y, 34, 34, 'charmInfo', i, charm.name);
  });
  if (run.charms.length) {
    text(ctx, `${run.charms.length} charm${run.charms.length > 1 ? 's' : ''}`, 16, 108, 13, INK.muted);
  }
}

// Keeper portraits: a real face under unmistakable headgear — Sister Aurel
// wears a sun crown, Mother Mirea a crescent veil, Widow Thren an ember
// half-mask under her hood. Same figure on title, map, draft and combat.
function drawKeeperHead(ctx, idx, x, y, s) {
  const k = KEEPERS[idx];
  const skin = ['#f0c8a0', '#e8c39a', '#d9a87e'][idx];
  // Hair / veil behind the face.
  if (idx === 1) { // Mirea: silver veil falling both sides
    ctx.fillStyle = 'rgba(159,208,232,0.35)';
    ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 18 * s); ctx.quadraticCurveTo(x, y - 34 * s, x + 24 * s, y - 18 * s);
    ctx.quadraticCurveTo(x + 30 * s, y + 26 * s, x + 18 * s, y + 40 * s); ctx.lineTo(x - 18 * s, y + 40 * s);
    ctx.quadraticCurveTo(x - 30 * s, y + 26 * s, x - 24 * s, y - 18 * s); ctx.fill();
  } else { // Aurel golden hair / Thren dark hood hair
    ctx.fillStyle = idx === 0 ? '#b9832f' : '#241024';
    ctx.beginPath(); ctx.ellipse(x, y + 2 * s, 23 * s, 27 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Face.
  ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 1.6 * s; ctx.stroke();
  // Eyes, brows, nose, mouth — stern, never a mascot smile.
  ctx.strokeStyle = '#2a2140'; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + d * 11 * s, y - 7 * s); ctx.lineTo(x + d * 4 * s, y - 5 * s); ctx.stroke();
    ctx.fillStyle = '#1c1633';
    ctx.beginPath(); ctx.arc(x + d * 7.5 * s, y - 1 * s, 2.1 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.moveTo(x, y + 2 * s); ctx.lineTo(x - 2 * s, y + 8 * s); ctx.stroke();
  ctx.strokeStyle = idx === 2 ? '#7a2e3b' : '#8a4a3a'; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.moveTo(x - 5 * s, y + 13 * s); ctx.lineTo(x + 5 * s, y + 13 * s); ctx.stroke();
  if (idx === 0) { // SUN CROWN: brass disc + rays
    ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 20 * s, y - 14 * s + Math.sin(a) * 12 * s); ctx.lineTo(x + Math.cos(a) * 30 * s, y - 14 * s + Math.sin(a) * 20 * s); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y - 22 * s, 10 * s, 0, Math.PI * 2); ctx.fillStyle = INK.brassHi; ctx.fill(); ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 2 * s; ctx.stroke();
    text(ctx, '☀', x, y - 21 * s, 13 * s, '#7a4a10', 'center', true);
  } else if (idx === 1) { // CRESCENT VEIL: circlet + crescent pin + veil edge
    ctx.strokeStyle = '#d8f2ff'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(x, y - 8 * s, 19 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    text(ctx, '☾', x, y - 30 * s, 22 * s, '#d8f2ff', 'center', true);
    ctx.strokeStyle = 'rgba(216,242,255,0.7)'; ctx.lineWidth = 1.6 * s;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 19 * s, y - 14 * s); ctx.quadraticCurveTo(x + d * 26 * s, y + 14 * s, x + d * 17 * s, y + 36 * s); ctx.stroke(); }
  } else { // EMBER MASK: dark half-mask, one ember eye, hood point
    ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 16 * s); ctx.quadraticCurveTo(x - 6 * s, y - 44 * s, x + 22 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + 12 * s, y - 24 * s, x + 22 * s, y - 12 * s); ctx.quadraticCurveTo(x, y - 22 * s, x - 24 * s, y - 16 * s);
    ctx.fillStyle = k.robe[1]; ctx.fill(); ctx.strokeStyle = k.accent; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 1 * s, 10 * s, 17 * s, 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1024'; ctx.fill(); ctx.strokeStyle = '#d97e4a'; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = '#ffb27a'; ctx.shadowColor = '#ff8a5c'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(x + 7.5 * s, y - 1 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    text(ctx, '✦', x + 10 * s, y + 12 * s, 11 * s, '#ffb27a', 'center', true);
  }
}
function drawKeeperFigure(ctx, idx, x, y, s) {
  const k = KEEPERS[idx];
  const robe = ctx.createLinearGradient(x - 34 * s, y - 30 * s, x + 34 * s, y + 72 * s);
  robe.addColorStop(0, k.robe[0]); robe.addColorStop(0.55, k.robe[1]); robe.addColorStop(1, k.robe[2]);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(x, y - 26 * s);
  ctx.quadraticCurveTo(x + 38 * s, y - 6 * s, x + 32 * s, y + 72 * s);
  ctx.lineTo(x - 32 * s, y + 72 * s);
  ctx.quadraticCurveTo(x - 38 * s, y - 6 * s, x, y - 26 * s);
  ctx.fill(); ctx.strokeStyle = k.accent; ctx.lineWidth = 2.5 * s; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2.5 * s; ctx.lineCap = 'round';
  for (const fx of [-18, -6, 8, 20]) { ctx.beginPath(); ctx.moveTo(x + fx * 0.5 * s, y - 8 * s); ctx.quadraticCurveTo(x + fx * s, y + 30 * s, x + fx * 1.1 * s, y + 66 * s); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(240,201,106,0.75)'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 18 * s); ctx.lineTo(x, y + 68 * s); ctx.stroke();
  ctx.fillStyle = 'rgba(244,236,216,0.9)';
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(x + (((i * 37) % 45) - 22) * s, y + (2 + (i * 29) % 58) * s, 1.5 * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#5a3d16'; ctx.fillRect(x - 30 * s, y + 34 * s, 60 * s, 8 * s);
  ctx.beginPath(); ctx.arc(x, y + 38 * s, 7 * s, 0, Math.PI * 2); ctx.fillStyle = k.accent; ctx.fill();
  drawKeeperHead(ctx, idx, x, y - 34 * s, s);
}

function drawHero(ctx, run, t) {
  const c = run.combat;
  const x = 118, y = 316;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x, y + 96, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  // The astronomer: star-speckled navy robe with brass trim, pointed
  // moon hat, scarf, chart scroll, and a tripod telescope.
  const keeper = KEEPERS[run.keeper];
  const robe = ctx.createLinearGradient(x - 44, y - 66, x + 44, y + 92);
  robe.addColorStop(0, keeper.robe[0]);
  robe.addColorStop(0.55, keeper.robe[1]);
  robe.addColorStop(1, keeper.robe[2]);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(x, y - 66);
  ctx.quadraticCurveTo(x + 44, y - 34, x + 38, y + 92);
  ctx.lineTo(x - 38, y + 92);
  ctx.quadraticCurveTo(x - 44, y - 34, x, y - 66);
  ctx.fill();
  ctx.strokeStyle = INK.brass; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(244,236,216,0.9)';
  for (let i = 0; i < 16; i++) {
    const sx = x + ((i * 47) % 61) - 30;
    const sy = y - 18 + ((i * 61) % 96);
    ctx.beginPath(); ctx.arc(sx, sy, i % 4 === 0 ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
  }
  // Robe fold shading and a brass-trimmed hem.
  ctx.strokeStyle = 'rgba(8,10,32,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const fx of [-24, -10, 12, 26]) {
    ctx.beginPath();
    ctx.moveTo(x + fx * 0.55, y - 34);
    ctx.quadraticCurveTo(x + fx, y + 26, x + fx * 1.12, y + 84);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(159,208,232,0.35)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 30);
  ctx.quadraticCurveTo(x - 46, y + 30, x - 38, y + 88);
  ctx.stroke();
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 36, y + 82); ctx.lineTo(x + 36, y + 82); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.lineTo(x, y + 82);
  ctx.strokeStyle = 'rgba(240,201,106,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  // Belt with a planet buckle, teal scarf.
  ctx.fillStyle = '#5a3d16';
  ctx.fillRect(x - 34, y + 26, 68, 11);
  ctx.beginPath(); ctx.arc(x, y + 31, 8, 0, Math.PI * 2);
  ctx.fillStyle = INK.brassHi; ctx.fill();
  ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2e7d7b';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 30); ctx.lineTo(x + 18, y - 30);
  ctx.lineTo(x + 8, y + 2); ctx.lineTo(x - 8, y + 2);
  ctx.closePath(); ctx.fill();
  drawKeeperHead(ctx, run.keeper, x, y - 44, 1.05);
  // Chart scroll in the left hand.
  ctx.save();
  ctx.translate(x - 44, y + 22);
  ctx.rotate(0.35);
  ctx.fillStyle = INK.ivory;
  rr(ctx, -10, -26, 20, 52, 6); ctx.fill();
  ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = INK.brass;
  ctx.beginPath(); ctx.arc(0, -8, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(6, 8); ctx.moveTo(-6, 16); ctx.lineTo(6, 16); ctx.stroke();
  ctx.restore();
  // Telescope on a tripod, aimed at the orrery.
  ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath(); ctx.moveTo(x + 52, y + 18); ctx.lineTo(x + 52 + dx, y + 92); ctx.stroke();
  }
  ctx.save();
  ctx.translate(x + 34, y - 6);
  ctx.rotate(-0.5);
  const tube = ctx.createLinearGradient(0, -8, 0, 8);
  tube.addColorStop(0, INK.brassHi);
  tube.addColorStop(0.5, INK.brass);
  tube.addColorStop(1, INK.brassLo);
  ctx.fillStyle = tube;
  ctx.fillRect(0, -6, 62, 12);
  ctx.fillStyle = INK.brassHi;
  ctx.fillRect(52, -8, 12, 16);
  ctx.fillRect(14, -8, 6, 16);
  ctx.fillStyle = '#9fd0e8';
  ctx.beginPath(); ctx.ellipse(64, 0, 3, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  text(ctx, `${keeper.glyph} ${keeper.name.toUpperCase()}`, x, y + 112, 13, keeper.accent, 'center', true);
  if (c && c.block > 0) {
    ctx.beginPath(); ctx.arc(x + 52, y - 52, 19, 0, Math.PI * 2);
    ctx.fillStyle = INK.blue; ctx.fill();
    ctx.strokeStyle = INK.ivory; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, String(c.block), x + 52, y - 51, 16, '#0b1026', 'center', true);
  }
  if (c && c.strength > 0) text(ctx, `+${c.strength} STR`, x - 54, y - 40, 14, INK.brassHi, 'center', true);
}

function drawCombat(ctx, run, t, mouse) {
  const c = run.combat;
  drawCharms(ctx, run);
  text(ctx, `Turn ${c.turn}`, 640, 96, 16, INK.muted, 'center', true);
  if (c.selected >= 0) {
    text(ctx, 'Choose a foe — or HOLD the card', 920, 70, 16, INK.brassHi, 'center', true);
  }
  drawOrrery(ctx, run, 322, 248, 1, t);
  if (isConjunction(run.orrery)) {
    rr(ctx, 187, 366, 300, 28, 14);
    ctx.fillStyle = 'rgba(122,59,46,0.92)'; ctx.fill();
    ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '☀ CONJUNCTION — every card x2', 337, 381, 15, INK.brassHi, 'center', true);
  }
  text(ctx, forecast(run.orrery), 345, 418, 15, INK.ivory, 'center', true);
  // Eclipse meter + button.
  const ex = 204, ey = 438, ew = 272;
  rr(ctx, ex, ey, ew, 20, 10);
  ctx.fillStyle = '#1c1633'; ctx.fill();
  const frac = run.orrery.eclipse / ECLIPSE_MAX;
  if (frac > 0) {
    rr(ctx, ex + 2, ey + 2, (ew - 4) * frac, 16, 8);
    ctx.fillStyle = frac >= 1 ? INK.brassHi : INK.purple; ctx.fill();
  }
  ctx.strokeStyle = INK.brass; ctx.lineWidth = 2;
  rr(ctx, ex, ey, ew, 20, 10); ctx.stroke();
  text(ctx, `ECLIPSE ${Math.floor(run.orrery.eclipse)}/${ECLIPSE_MAX}`, ex + ew / 2, ey + 11, 13, frac > 0.45 ? '#1c1633' : INK.ivory, 'center', true);
  button(ctx, 490, 430, 168, 38, frac >= 1 ? '☀ ECLIPSE!' : 'Eclipse charging', 'eclipse', null,
    { disabled: frac < 1, fill: '#6a4a9e', size: 16 });
  drawHero(ctx, run, t);
  const bossE = c.enemies.find((e) => e.boss && !e.dead);
  if (bossE && bossE.phase >= 2) {
    rr(ctx, 790, 52, 360, 28, 14);
    ctx.fillStyle = 'rgba(122,46,59,0.94)'; ctx.fill();
    ctx.strokeStyle = INK.red; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '♛ PHASE II — THE ORRERY ENRAGES', 970, 67, 15, '#ffd9d2', 'center', true);
  }
  for (const e of c.enemies) { drawEnemyBody(ctx, e, t); drawIntent(ctx, e); drawEnemyHud(ctx, e); }
  c.enemies.forEach((e, i) => {
    if (!e.dead) addRegion(e.x - 72, e.y - 78, 144, 168, 'enemy', i, e.name);
  });
  // Tonics.
  run.tonics.forEach((tonic, i) => {
    const x = 16 + i * 118, y = 448;
    button(ctx, x, y, 110, 30, `⚗ ${tonic.name.split(' (')[0].split(' ').pop()}`, 'tonic', i, { size: 13, fill: '#274a35' });
  });
  // Energy orb, deck and discard piles.
  ctx.beginPath(); ctx.arc(208, 606, 46, 0, Math.PI * 2);
  const eg = ctx.createRadialGradient(192, 590, 6, 208, 606, 48);
  eg.addColorStop(0, '#ffe9a8'); eg.addColorStop(1, INK.brassLo);
  ctx.fillStyle = eg; ctx.fill();
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy}`, 208, 600, 30, '#1c1633', 'center', true);
  text(ctx, 'ENERGY', 208, 628, 12, '#1c1633', 'center', true);
  const pile = (x, label, count, color) => {
    rr(ctx, x, 548, 78, 108, 10);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = INK.brass; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, '☾', x + 39, 586, 30, INK.brassHi, 'center', true);
    text(ctx, String(count), x + 39, 622, 24, INK.ivory, 'center', true);
    text(ctx, label, x + 39, 672, 13, INK.muted, 'center', true);
  };
  pile(52, 'DECK', c.drawPile.length, INK.panel2);
  pile(1150, 'DISCARD', c.discard.length, '#33305c');
  if (c.exhaust.length) text(ctx, `exhausted ${c.exhaust.length}`, 1189, 700, 12, INK.muted, 'center');
  rr(ctx, 388, 54, 432, 24, 12);
  ctx.fillStyle = 'rgba(7,10,28,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, nextStepRetrograde(run.orrery)
    ? 'RETROGRADE next turn — planets step BACKWARDS · HOLD → x2'
    : 'HOLD → x2 · CONJUNCTION = every card x2 · ECLIPSE erases intent', 604, 67, 12.5, INK.ivory, 'center', true);
  // Hand of big cards.
  const n = c.hand.length;
  const cw = 148, ch = 208;
  const step = n > 1 ? Math.min(146, 780 / n) : 0;
  const startX = 640 - ((n - 1) * step + cw) / 2;
  c.hand.forEach((inst, i) => {
    const x = startX + i * step;
    const hover = mouse.x >= x && mouse.x <= x + cw && mouse.y >= 500;
    const y = 502 - (c.selected === i ? 30 : hover ? 14 : 0);
    const def = cardDef(inst);
    drawCard(ctx, x, y, cw, ch, inst, run, { selected: c.selected === i, affordable: def.cost <= c.energy });
    addRegion(x, y, cw, ch, 'card', i, def.name);
    text(ctx, String(i + 1), x + cw - 14, y + ch - 14, 13, '#5a4a2a', 'center', true);
  });
  if (c.selected >= 0) {
    button(ctx, 872, 438, 160, 56, c.hand[c.selected].held ? '⚓ RELEASE' : '⚓ HOLD', 'hold', c.selected, { fill: '#274a35', size: 18 });
  }
  button(ctx, 1046, 438, 186, 56, 'END TURN ▸', 'endTurn', null, { fill: '#7a3b2e', size: 20 });
  // Flying card + floating numbers.
  if (c.flying) {
    const f = c.flying;
    const fx = 640 + (f.tx - 640) * f.t;
    const fy = 560 + (f.ty - 560) * f.t - Math.sin(f.t * Math.PI) * 90;
    ctx.save();
    ctx.globalAlpha = 1 - f.t * 0.35;
    drawCard(ctx, fx - 45, fy - 62, 90, 124, f.inst, run, {});
    ctx.restore();
  }
  for (const fl of c.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - fl.t / 70);
    text(ctx, fl.text, fl.x, fl.y - fl.t * 0.7, fl.text.length > 12 ? 22 : 26, fl.color, 'center', true);
    ctx.globalAlpha = 1;
  }
  if (c.eclipseFx > 0) {
    ctx.fillStyle = `rgba(5,5,18,${0.55 * c.eclipseFx})`;
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(640, 178, 54, 0, Math.PI * 2);
    ctx.fillStyle = '#05050f'; ctx.fill();
    ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(240,201,106,0.5)'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(640, 178, 65, 0, Math.PI * 2); ctx.stroke();
  }
}

function nodePos(node) {
  return { x: 140 + node.col * 168, y: 150 + ((node.row + 0.5) / node.rows) * 460 };
}

function nodeShape(ctx, type, x, y, r) {
  ctx.beginPath();
  if (type === 'elite') { // diamond
    ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
  } else if (type === 'event') { // hexagon omen
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath();
  } else if (type === 'shop') { // rounded square scales
    rr(ctx, x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76, 9);
  } else if (type === 'rest') { // arch dome
    ctx.moveTo(x - r, y + r * 0.85); ctx.lineTo(x - r, y - r * 0.1);
    ctx.quadraticCurveTo(x, y - r * 1.35, x + r, y - r * 0.1); ctx.lineTo(x + r, y + r * 0.85); ctx.closePath();
  } else { // combat circle / boss crowned circle
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
}
function drawMap(ctx, run, t) {
  text(ctx, `ACT ${run.act + 1} — ${ACT_NAMES[run.act].toUpperCase()}`, 640, 82, 30, INK.brassHi, 'center', true);
  text(ctx, 'Choose your next room — gold path travelled, glowing rooms reachable, the boss ends the orbit.', 640, 114, 16, INK.muted, 'center');
  text(ctx, forecast(run.orrery), 640, 140, 15, INK.ivory, 'center', true);
  const reach = new Set(reachableNodes(run));
  for (const node of run.map.nodes) {
    const a = nodePos(node);
    for (const nextId of node.next) {
      const b = nodePos(run.map.nodes[nextId]);
      const live = node.done && (reach.has(nextId) || run.map.nodes[nextId].done);
      ctx.strokeStyle = live ? INK.brassHi : node.done ? INK.brass : 'rgba(154,163,199,0.38)';
      ctx.lineWidth = live ? 4 : node.done ? 3.5 : 2;
      ctx.setLineDash(node.done ? [] : [6, 6]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  const NODE_FILL = { combat: ['#4a5aa8', '#1a2148'], elite: ['#9a72d8', '#452a73'], event: ['#2e7d7b', '#123a3a'], rest: ['#3a6a9e', '#16283e'], shop: ['#a87a2e', '#4a3410'], boss: ['#b04a5a', '#571e2a'] };
  for (const node of run.map.nodes) {
    const { x, y } = nodePos(node);
    const isReach = reach.has(node.id);
    const isCurrent = run.currentNode === node.id;
    const r = node.type === 'boss' ? 44 : 33;
    if (isReach) {
      ctx.beginPath(); ctx.arc(x, y, r + 8 + Math.sin(t / 220) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 3.5; ctx.stroke();
    }
    if (node.type === 'boss') { // crown spikes over the boss node
      ctx.fillStyle = INK.brassHi;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 16 - 6, y - r - 2); ctx.lineTo(x + i * 16, y - r - 20 + Math.abs(i) * 4); ctx.lineTo(x + i * 16 + 6, y - r - 2); ctx.closePath(); ctx.fill(); }
    }
    nodeShape(ctx, node.type, x, y, r);
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 4, x, y, r * 1.3);
    const base = node.done ? ['#5563a8', '#2c376e'] : NODE_FILL[node.type];
    g.addColorStop(0, base[0]); g.addColorStop(1, base[1]);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = isCurrent ? INK.ivory : isReach ? INK.brassHi : INK.brass;
    ctx.lineWidth = isCurrent ? 4.5 : 2.5; ctx.stroke();
    nodeShape(ctx, node.type, x, y, r - 7);
    ctx.strokeStyle = 'rgba(240,201,106,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, node.done ? '✓' : NODE_GLYPH[node.type], x, y + 1, node.type === 'boss' ? 30 : 24, INK.ivory, 'center', true);
    text(ctx, NODE_LABEL[node.type], x, y + r + 15, 13, isReach ? INK.brassHi : INK.muted, 'center', true);
    if (isReach) addRegion(x - r, y - r, r * 2, r * 2, 'node', node.id, `${NODE_LABEL[node.type]} room`);
  }
  // Keeper + boss preview + legend strip: who you are, what waits, icons.
  panel(ctx, 120, 618, 1040, 90);
  drawKeeperFigure(ctx, run.keeper, 168, 664, 0.44);
  text(ctx, KEEPERS[run.keeper].name, 196, 640, 15, KEEPERS[run.keeper].accent, 'left', true);
  text(ctx, KEEPERS[run.keeper].passive, 196, 662, 12.5, INK.muted, 'left');
  const bossNames = BOSSES.slice(run.act * 4, run.act * 4 + 4).map((b) => b[0]).join(' · ');
  text(ctx, `♛ BOSS AHEAD (one of): ${bossNames}`, 640, 640, 14.5, '#ffb0a0', 'center', true);
  text(ctx, 'Bosses enrage into PHASE II at half health — new intent, harder hits.', 640, 662, 13, INK.muted, 'center');
  const legend = [['combat', '⚔ Foe'], ['elite', '☠ Elite'], ['event', '? Omen'], ['rest', '☾ Rest'], ['shop', '⚖ Shop'], ['boss', '♛ Boss']];
  legend.forEach(([type, label], i) => {
    const lx = 330 + i * 118, ly = 690;
    nodeShape(ctx, type, lx, ly, 13);
    const g = ctx.createRadialGradient(lx - 4, ly - 5, 2, lx, ly, 17);
    g.addColorStop(0, NODE_FILL[type][0]); g.addColorStop(1, NODE_FILL[type][1]);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK.brass; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, label, lx + 20, ly + 1, 14, INK.ivory, 'left', true);
  });
  text(ctx, `charms: ${run.charms.map((c) => c.name).join(' · ') || 'none'}`, 640, 594, 13, INK.muted, 'center');
  text(ctx, `tonics: ${run.tonics.map((t2) => t2.name).join(' · ') || 'none'} · 16 rooms this act`, 640, 612, 13, INK.muted, 'center');
}
function drawTitle(ctx, run, t) {
  drawOrrery(ctx, run, 640, 284, 0.78, t);
  text(ctx, 'THE ORRERY AT MIDNIGHT', 640, 78, 52, INK.ivory, 'center', true);
  text(ctx, 'a celestial-chart deckbuilder — hold a card for its planet, land it x2', 640, 118, 18, INK.brassHi, 'center', true);
  text(ctx, 'CHOOSE YOUR KEEPER', 640, 404, 20, INK.ivory, 'center', true);
  KEEPERS.forEach((k, i) => {
    const x = 155 + i * 340, y = 428, w = 315, h = 168;
    const sel = run.keeper === i;
    panel(ctx, x, y, w, h, sel ? '#2a2f5c' : INK.panel);
    if (sel) { rr(ctx, x, y, w, h, 12); ctx.strokeStyle = k.accent; ctx.lineWidth = 4; ctx.stroke(); }
    drawKeeperFigure(ctx, i, x + 62, y + 92, 1.02);
    text(ctx, k.name, x + 112, y + 34, 21, INK.ivory, 'left', true);
    text(ctx, k.title, x + 112, y + 60, 15, k.accent, 'left', true);
    text(ctx, `♥ ${k.hp} HP · own deck`, x + 112, y + 84, 14, INK.muted, 'left', true);
    wrap(ctx, k.passive, x + 112, y + 112, 190, 14, INK.text, 19, 'left');
    if (sel) text(ctx, '✓ KEEPER OF THE NIGHT', x + w / 2, y + h - 16, 14, k.accent, 'center', true);
    addRegion(x, y, w, h, 'keeper', i, k.name);
  });
  button(ctx, 490, 616, 300, 54, '☾  BEGIN THE NIGHT', 'start', null, { fill: '#7a3b2e', size: 21 });
  text(ctx, `${CARD_COUNTS.cards} cards (${CARD_COUNTS.forms} forms) · ${FOE_COUNTS.foes} foes · ${FOE_COUNTS.bosses} bosses · ${CHARM_EVENT_COUNTS.charms} charms · ${CHARM_EVENT_COUNTS.events} omens · 3 keepers · seed ${run.seed}`,
    640, 692, 15, INK.muted, 'center', true);
}

function drawReward(ctx, run) {
  const r = run.reward;
  text(ctx, r.nodeType === 'boss' ? 'BOSS SLAIN!' : 'VICTORY — CARD DRAFT', 640, 88, 38, INK.brassHi, 'center', true);
  drawKeeperFigure(ctx, run.keeper, 128, 150, 0.95);
  text(ctx, KEEPERS[run.keeper].name, 128, 238, 15, KEEPERS[run.keeper].accent, 'center', true);
  text(ctx, `♥ ${run.hp}/${run.maxHp} · ◉ ${run.gold}`, 128, 260, 14, INK.ivory, 'center', true);
  text(ctx, `▦ deck ${run.deck.length}`, 128, 282, 14, INK.ivory, 'center', true);
  text(ctx, `+${r.gold} gold${r.charm ? ` · charm found: ${r.charm.name}` : ''}${r.tonic ? ` · tonic: ${r.tonic.name}` : ''}`,
    640, 132, 18, INK.ivory, 'center', true);
  text(ctx, 'Choose 1 of 3 cards for your deck:', 640, 166, 18, INK.muted, 'center');
  r.cards.forEach((inst, i) => {
    const x = 300 + i * 240, y = 196;
    drawCard(ctx, x, y, 190, 262, inst, run, {});
    addRegion(x, y, 190, 262, 'rewardCard', i, cardDef(inst).name);
  });
  button(ctx, 540, 492, 200, 50, 'Skip card ▸', 'rewardCard', -1, { size: 18 });
  drawCharms(ctx, run);
  // Run summary strip + mini path of the act, so the road travelled and
  // the rooms still ahead are visible under the draft.
  panel(ctx, 190, 562, 900, 128);
  text(ctx, `RUN SO FAR — Act ${run.act + 1} · ${ACT_NAMES[run.act]}`, 640, 588, 16, INK.brassHi, 'center', true);
  text(ctx, `♥ ${run.hp}/${run.maxHp}    ◉ ${run.gold} gold    ▦ deck ${run.deck.length}    ✦ ${run.charms.length} charms    ⚔ ${run.stats.kills} foes felled    ${run.stats.rooms} rooms travelled    ☀ eclipse ${Math.floor(run.orrery.eclipse)}/100`,
    640, 616, 16, INK.ivory, 'center', true);
  const nodes = run.map.nodes;
  const reach = new Set(reachableNodes(run));
  const mini = (node) => ({
    x: 300 + node.col * 113,
    y: 630 + ((node.row + 0.5) / node.rows) * 42,
  });
  for (const node of nodes) {
    const a = mini(node);
    for (const nextId of node.next) {
      const b = mini(nodes[nextId]);
      ctx.strokeStyle = node.done ? INK.brass : 'rgba(154,163,199,0.45)';
      ctx.lineWidth = node.done ? 2.5 : 1.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  for (const node of nodes) {
    const { x, y } = mini(node);
    const isReach = reach.has(node.id);
    ctx.beginPath(); ctx.arc(x, y, node.type === 'boss' ? 11 : 8, 0, Math.PI * 2);
    ctx.fillStyle = node.done ? '#3a4478' : node.type === 'boss' ? '#7a2e3b' : INK.panel2;
    ctx.fill();
    ctx.strokeStyle = isReach ? INK.brassHi : run.currentNode === node.id ? INK.ivory : INK.brassLo;
    ctx.lineWidth = isReach || run.currentNode === node.id ? 2.5 : 1.5;
    ctx.stroke();
    text(ctx, node.done ? '✓' : NODE_GLYPH[node.type], x, y + 1, 10, INK.ivory, 'center', true);
  }
  text(ctx, 'next rooms glow gold — the boss ends the act', 640, 682, 13, INK.muted, 'center');
}

function drawEvent(ctx, run) {
  panel(ctx, 290, 120, 700, 440);
  text(ctx, '? OMEN', 640, 162, 20, INK.purple, 'center', true);
  wrap(ctx, run.event.title, 640, 202, 620, 28, INK.brassHi, 34, 'center');
  wrap(ctx, run.event.story, 640, 282, 600, 19, INK.text, 27, 'center');
  run.event.choices.forEach((choice, i) => {
    button(ctx, 390, 392 + i * 76, 500, 58, choice.label, 'eventChoice', i, { size: 18 });
  });
}

function drawRest(ctx, run) {
  panel(ctx, 340, 140, 600, 400);
  text(ctx, '☾ A QUIET DOME', 640, 196, 32, INK.brassHi, 'center', true);
  wrap(ctx, 'The planets turn slowly overhead. Rest, or spend the hour sharpening a card under starlight.',
    640, 256, 500, 18, INK.text, 26, 'center');
  button(ctx, 440, 330, 400, 58, `Rest — heal ${Math.round(run.maxHp * 0.3)} HP`, 'restHeal', null, { size: 19, fill: '#274a35' });
  button(ctx, 440, 406, 400, 58, 'Upgrade a card', 'restUpgrade', null, { size: 19 });
}

function drawShop(ctx, run) {
  const shop = run.shop;
  text(ctx, '⚖ THE MIDNIGHT SHOP', 640, 86, 34, INK.brassHi, 'center', true);
  text(ctx, `You carry ◉ ${run.gold} gold`, 640, 122, 18, INK.ivory, 'center', true);
  shop.cards.forEach((slot, i) => {
    const x = 150 + i * 230, y = 150;
    drawCard(ctx, x, y, 180, 248, slot.inst, run, { dim: slot.sold });
    if (slot.sold) text(ctx, 'SOLD', x + 90, y + 124, 30, INK.red, 'center', true);
    else button(ctx, x + 20, y + 260, 140, 42, `Buy ◉${slot.price}`, 'shopCard', i,
      { size: 17, disabled: run.gold < slot.price });
  });
  const sx = 880;
  panel(ctx, sx, 150, 300, 330);
  text(ctx, 'CHARM', sx + 150, 182, 16, INK.muted, 'center', true);
  if (shop.charm.item) {
    wrap(ctx, shop.charm.item.name, sx + 150, 214, 270, 19, INK.brassHi, 24, 'center');
    wrap(ctx, shop.charm.item.text, sx + 150, 256, 260, 15, INK.text, 20, 'center');
    if (shop.charm.sold) text(ctx, 'SOLD', sx + 150, 300, 22, INK.red, 'center', true);
    else button(ctx, sx + 70, 292, 160, 42, `Buy ◉${shop.charm.price}`, 'shopCharm', null,
      { size: 17, disabled: run.gold < shop.charm.price });
  }
  text(ctx, 'TONIC', sx + 150, 362, 16, INK.muted, 'center', true);
  wrap(ctx, `${shop.tonic.item.name} — ${shop.tonic.item.text}`, sx + 150, 390, 270, 15, INK.text, 20, 'center');
  if (shop.tonic.sold) text(ctx, 'SOLD', sx + 150, 432, 20, INK.red, 'center', true);
  else button(ctx, sx + 70, 420, 160, 40, `Buy ◉${shop.tonic.price}`, 'shopTonic', null,
    { size: 16, disabled: run.gold < shop.tonic.price || run.tonics.length >= 3 });
  button(ctx, 150, 540, 300, 52, shop.removed ? 'Card removed ✓' : `Remove a card ◉${shop.removePrice}`,
    'shopRemove', null, { size: 17, disabled: shop.removed || run.gold < shop.removePrice });
  button(ctx, 830, 540, 300, 52, 'Leave shop ▸', 'shopLeave', null, { size: 19, fill: '#7a3b2e' });
}

function drawPick(ctx, run) {
  text(ctx, run.pick.mode === 'upgrade' ? 'Choose a card to UPGRADE' : 'Choose a card to REMOVE',
    640, 84, 30, INK.brassHi, 'center', true);
  const perRow = 8;
  run.deck.slice(0, 24).forEach((inst, i) => {
    const x = 70 + (i % perRow) * 148;
    const y = 120 + Math.floor(i / perRow) * 196;
    drawCard(ctx, x, y, 134, 182, inst, run, {});
    addRegion(x, y, 134, 182, 'pickCard', i, cardDef(inst).name);
  });
  button(ctx, 540, 636, 200, 48, 'Cancel', 'pickCancel', null, { size: 17 });
}

function drawOver(ctx, run, t) {
  const o = run.over;
  drawOrrery(ctx, run, 640, 250, 1.1, t);
  text(ctx, o.won ? '☀ DAWN BREAKS — YOU WIN' : '☾ THE NIGHT CLAIMS YOU', 640, 96, 42,
    o.won ? INK.brassHi : INK.red, 'center', true);
  panel(ctx, 440, 420, 400, 170);
  const lines = [
    `Reached Act ${o.act} · ${o.rooms} rooms travelled`,
    `${o.kills} foes defeated · ${o.cards} cards collected`,
    `${o.gold} gold carried · ${o.minutes} minutes under the dome`,
    `seed ${run.seed}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 458 + i * 32, 18, INK.ivory, 'center', i === 0));
  button(ctx, 490, 616, 300, 56, '↻ NEW RUN', 'restart', null, { fill: '#7a3b2e', size: 21 });
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(5,5,18,0.82)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 80, 700, 560);
  text(ctx, 'HOW TO PLAY', 640, 122, 30, INK.brassHi, 'center', true);
  const lines = [
    '• Click a card to play it. Targeted cards then ask for a foe.',
    '• Keys 1-5 play cards, Enter ends turn, E Eclipse, Q holds selected.',
    '• HOLD (max 2): a held card stays in hand for next turn alignment x2.',
    '• Three keepers: Aurel +1 STR, Mirea +6 Block/turn, Thren burns foes.',
    '• Aurel, Mirea and Thren turn at different speeds each turn.',
    '• A card whose planet is in the ALIGNMENT arc lands for x2',
    '   (gold frame) and fills the Eclipse meter by 25.',
    '• Two planets aligned = CONJUNCTION: every card lands x2.',
    '• Every 4th turn is RETROGRADE: planets step backwards.',
    '• Full Eclipse: erase EVERY enemy intent + 18 damage to all.',
    '• Enemy intent badges show exactly what happens at end of turn.',
    '• Starburn damages foes each turn. Vulnerable +50% damage taken.',
    '• Weak: attacks deal 25% less. Block absorbs damage, then fades.',
    '• Travel the map: foes, elites, omens, rest, shops, then the boss.',
    '• Win fights to draft cards, charms and tonics. Survive 3 acts!',
  ];
  lines.forEach((line, i) => text(ctx, line, 340, 166 + i * 30, 17, INK.text));
  button(ctx, 540, 566, 200, 48, 'Close (H)', 'help', null, { size: 17 });
}

function drawCodex(ctx, run) {
  ctx.fillStyle = 'rgba(5,5,18,0.85)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 60, 800, 600);
  text(ctx, 'CODEX OF THE ORRERY', 640, 102, 30, INK.brassHi, 'center', true);
  const counts = [
    `${CARD_COUNTS.cards} cards in the pool (${CARD_COUNTS.designs} designs x 3 planets), ${CARD_COUNTS.forms} forms with upgrades`,
    `${FOE_COUNTS.foes} foes (${FOE_COUNTS.kinds} kinds x 3 acts) · ${FOE_COUNTS.bosses} bosses`,
    `${CHARM_EVENT_COUNTS.charms} charms · ${CHARM_EVENT_COUNTS.tonics} tonics · ${CHARM_EVENT_COUNTS.events} omen events`,
    '3 acts x 16 rooms = 48 rooms a run',
    'CONJUNCTION: 2 planets aligned = every card x2 · RETROGRADE every 4th turn',
    '3 keepers, own decks/passives: Sister Aurel ☀ +1 STR · Mother Mirea ☾ +6 Block/turn · Widow Thren ✦ foes burn',
    'HOLD up to 2 cards for next alignment x2 · bosses enrage into PHASE II at half health',
  ];
  counts.forEach((line, i) => text(ctx, line, 640, 146 + i * 30, 18, INK.ivory, 'center', true));
  PLANETS.forEach((p, i) => {
    const y = 322 + i * 40;
    ctx.beginPath(); ctx.arc(330, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    text(ctx, `${p.name} — turns ${p.speed}°/turn, gift ${p.gift}, ${isAligned(run.orrery, i) ? 'ALIGNED NOW' : 'not aligned'}`,
      360, y + 1, 18, INK.text);
  });
  text(ctx, `Your charms (${run.charms.length}): ${run.charms.map((c) => c.name).join(', ') || 'none yet'}`,
    640, 458, 16, INK.muted, 'center');
  wrap(ctx, `Your deck (${run.deck.length}): ${run.deck.map((c) => cardDef(c).name).join(' · ')}`,
    640, 492, 720, 14, INK.muted, 20, 'center');
  button(ctx, 540, 592, 200, 48, 'Close', 'codex', null, { size: 17 });
}

export function render(ctx, run, t, mouse) {
  resetRegions();
  ctx.save();
  if (run.combat && run.combat.shake > 0) {
    ctx.translate((Math.random() - 0.5) * run.combat.shake, (Math.random() - 0.5) * run.combat.shake);
    run.combat.shake *= 0.82;
    if (run.combat.shake < 0.3) run.combat.shake = 0;
  }
  background(ctx, t, run.act);
  if (run.screen === 'title') drawTitle(ctx, run, t);
  else if (run.screen === 'map') drawMap(ctx, run, t);
  else if (run.screen === 'combat') drawCombat(ctx, run, t, mouse);
  else if (run.screen === 'reward') drawReward(ctx, run);
  else if (run.screen === 'event') drawEvent(ctx, run);
  else if (run.screen === 'rest') drawRest(ctx, run);
  else if (run.screen === 'shop') drawShop(ctx, run);
  else if (run.screen === 'pick') drawPick(ctx, run);
  else if (run.screen === 'over') drawOver(ctx, run, t);
  if (run.screen !== 'title') drawTopBar(ctx, run);
  if (run.message && run.messageT > 0) {
    ctx.font = '700 18px Georgia, serif';
    const w = ctx.measureText(run.message).width + 44;
    rr(ctx, 640 - w / 2, 56, w, 38, 19);
    ctx.fillStyle = 'rgba(7,10,28,0.94)'; ctx.fill();
    ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, run.message, 640, 76, 18, INK.ivory, 'center', true);
  }
  if (run.paused) {
    ctx.fillStyle = 'rgba(5,5,18,0.75)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, '❚❚ PAUSED', 640, 320, 44, INK.ivory, 'center', true);
    button(ctx, 540, 370, 200, 52, 'Resume (Esc)', 'pause', null, { size: 18 });
  }
  if (run.help) drawHelp(ctx);
  if (run.codex) drawCodex(ctx, run);
  ctx.restore();
}
