// hud.js — shared drawing kit: panels, buttons (which register click
// regions), the top bar, and the big readable cards of the hand.
import { INK, PLANETS, ACT_NAMES } from './config.js';
import { cardDef, cardText } from './cards.js';
import { cardAligned } from './orrery.js';
import { KEEPERS } from './keepers.js';

export const regions = [];
export function resetRegions() { regions.length = 0; }
export function addRegion(x, y, w, h, action, data, label) {
  regions.push({ x, y, w, h, action, data, label: label || action });
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = INK.panel) {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK.brassLo;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Engraved inner rule, like a plate border on an antique star chart.
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 9);
  ctx.strokeStyle = 'rgba(201,151,63,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function text(ctx, str, x, y, size = 16, color = INK.text, align = 'left', bold = false) {
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrap(ctx, str, x, y, maxW, size, color, lineH = size + 4, align = 'left') {
  ctx.font = `${size}px Georgia, serif`;
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, cy, size, color, align);
      line = word; cy += lineH;
    } else line = test;
  }
  if (line) text(ctx, line, x, cy, size, color, align);
  return cy;
}

export function button(ctx, x, y, w, h, label, action, data = null, opts = {}) {
  const { fill = INK.panel2, color = INK.ivory, size = 17, disabled = false } = opts;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = disabled ? '#2a2f4d' : fill;
  ctx.fill();
  ctx.strokeStyle = disabled ? INK.line : INK.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, disabled ? INK.muted : color, 'center', true);
  if (!disabled) addRegion(x, y, w, h, action, data, label);
}

export function drawTopBar(ctx, run) {
  ctx.fillStyle = 'rgba(7,10,28,0.92)';
  ctx.fillRect(0, 0, 1280, 48);
  ctx.strokeStyle = INK.brassLo;
  ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(1280, 48); ctx.stroke();
  text(ctx, '☾ THE ORRERY AT MIDNIGHT', 16, 25, 17, INK.brassHi, 'left', true);
  text(ctx, `♥ ${run.hp}/${run.maxHp}`, 330, 25, 18, run.hp <= run.maxHp * 0.3 ? INK.red : INK.ivory, 'left', true);
  text(ctx, `◉ ${run.gold} gold`, 445, 25, 17, INK.brassHi, 'left', true);
  text(ctx, `▦ Deck ${run.deck.length}`, 565, 25, 17, INK.ivory, 'left', true);
  text(ctx, `${KEEPERS[run.keeper].glyph} ${KEEPERS[run.keeper].name} · Act ${run.act + 1}`, 680, 25, 16, KEEPERS[run.keeper].accent, 'left', true);
  text(ctx, `seed ${run.seed}`, 1010, 25, 14, INK.muted);
  button(ctx, 1086, 8, 56, 32, 'Codex', 'codex', null, { size: 14 });
  button(ctx, 1148, 8, 44, 32, '?', 'help', null, { size: 16 });
  button(ctx, 1198, 8, 70, 32, run.muted ? 'Unmute' : 'Mute', 'mute', null, { size: 14 });
}

// Card art by effect family: a lance is a comet-spear, a flare bursts, a
// chart is a constellation map, a supernova is a shockwave ring, a shield
// is an aegis, draw fans three cards, a power is a turning orrery — plus a
// small attunement motif (sun / crescent / ember-star) in the corner.
function cardArt(ctx, def, inst, cx, cy, w, h, planet) {
  const f = def.fx, u = Math.min(w, h * 2.2) / 150;
  const line = (pts, color, lw) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); };
  const disc = (px, py, r, c0, c1) => { const g = ctx.createRadialGradient(px - r * .4, py - r * .45, 1, px, py, r * 1.25); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = g; ctx.fill(); };
  const star4 = (px, py, r, color) => { ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rad = i % 2 ? r * .26 : r; const px2 = px + Math.cos(a) * rad, py2 = py + Math.sin(a) * rad; i ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2); } ctx.closePath(); ctx.fill(); };
  if (f.pow) { // POWER: mini orrery, three rings + planets + core
    for (const [r, c] of [[46, '#c9973f'], [33, planet.color], [20, '#f0c96a']]) { ctx.strokeStyle = c; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.ellipse(cx, cy, r * u * 1.25, r * u * .62, -.3, 0, 7); ctx.stroke(); }
    disc(cx, cy, 11 * u, '#ffe9a8', '#c9973f');
    [[-52, -14, '#f2b63c'], [38, -22, '#9fd0e8'], [48, 16, '#d97e4a']].forEach(([dx, dy, c]) => disc(cx + dx * u, cy + dy * u, 7 * u, '#fff3c4', c));
    star4(cx, cy - 30 * u, 9 * u, '#ffe9a8');
  } else if (f.all && f.d >= 12) { // SUPERNOVA: shockwave rings + core
    for (const [r, c, lw] of [[52, 'rgba(255,154,92,.55)', 7], [38, '#ffb27a', 5], [25, '#ffe9a8', 4]]) { ctx.strokeStyle = c; ctx.lineWidth = lw * u; ctx.beginPath(); ctx.ellipse(cx, cy, r * u * 1.3, r * u * .66, -.25, 0, 7); ctx.stroke(); }
    disc(cx, cy, 15 * u, '#ffffff', '#e4574d'); star4(cx, cy, 26 * u, 'rgba(255,233,168,.9)');
    for (let i = 0; i < 10; i++) { const a = i * .63; line([[cx + Math.cos(a) * 34 * u, cy + Math.sin(a) * 20 * u], [cx + Math.cos(a) * 62 * u, cy + Math.sin(a) * 34 * u]], '#ffd97a', 2.5 * u); }
  } else if (f.s >= 3 || (f.s && !f.d)) { // FLARE / BURN: starburst explosion
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r1 = (i % 2 ? 30 : 46) * u; line([[cx + Math.cos(a) * 10 * u, cy + Math.sin(a) * 7 * u], [cx + Math.cos(a) * r1 * 1.35, cy + Math.sin(a) * r1 * .72]], i % 2 ? '#e4574d' : '#ffb27a', 4.5 * u); }
    disc(cx, cy, 16 * u, '#ffffff', '#d97e4a'); star4(cx, cy, 13 * u, '#7a2e3b');
    [[-48, 18], [44, -20], [52, 14]].forEach(([dx, dy]) => star4(cx + dx * u, cy + dy * u, 7 * u, '#ffd97a'));
  } else if (f.r >= 2) { // CHART / DRAW: constellation map on parchment grid
    ctx.strokeStyle = 'rgba(201,151,63,.5)'; ctx.lineWidth = 1.2 * u;
    for (let i = -3; i <= 3; i++) { line([[cx + i * 18 * u, cy - 30 * u], [cx + i * 18 * u, cy + 30 * u]], 'rgba(201,151,63,.35)', 1.2 * u); line([[cx - 58 * u, cy + i * 10 * u], [cx + 58 * u, cy + i * 10 * u]], 'rgba(201,151,63,.35)', 1.2 * u); }
    const pts = [[-50, 16], [-28, -12], [-4, 6], [18, -20], [42, -2], [54, 18]].map(([dx, dy]) => [cx + dx * u, cy + dy * u]);
    line(pts, '#d8f2ff', 2.5 * u); pts.forEach(([px, py], i) => star4(px, py, (i === 3 ? 10 : 6.5) * u, i === 3 ? '#ffe9a8' : '#f4ecd8'));
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(cx + 18 * u, cy - 20 * u, 15 * u, 0, 7); ctx.stroke();
  } else if (f.b >= 7) { // SHIELD: brass aegis with planet boss
    ctx.beginPath(); ctx.moveTo(cx, cy - 32 * u); ctx.quadraticCurveTo(cx + 38 * u, cy - 24 * u, cx + 34 * u, cy + 4 * u); ctx.quadraticCurveTo(cx + 30 * u, cy + 26 * u, cx, cy + 34 * u); ctx.quadraticCurveTo(cx - 30 * u, cy + 26 * u, cx - 34 * u, cy + 4 * u); ctx.quadraticCurveTo(cx - 38 * u, cy - 24 * u, cx, cy - 32 * u);
    const g = ctx.createLinearGradient(cx - 36 * u, cy, cx + 36 * u, cy); g.addColorStop(0, '#8a6425'); g.addColorStop(.5, '#f0c96a'); g.addColorStop(1, '#8a6425'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#5a3d16'; ctx.lineWidth = 3 * u; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,61,22,.7)'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.ellipse(cx, cy, 24 * u, 24 * u, 0, 0, 7); ctx.stroke();
    disc(cx, cy, 12 * u, planet.glow, planet.color); star4(cx, cy, 8 * u, '#1c1633');
    line([[cx - 52 * u, cy - 18 * u], [cx - 40 * u, cy - 6 * u]], '#9fd0e8', 3 * u); line([[cx + 52 * u, cy - 18 * u], [cx + 40 * u, cy - 6 * u]], '#9fd0e8', 3 * u);
  } else if (f.hits > 1) { // MULTI: twin / triple meteors
    for (let i = 0; i < Math.min(4, f.hits); i++) { const dx = (i - (f.hits - 1) / 2) * 30 * u, dy = (i % 2 ? 10 : -10) * u; line([[cx + dx - 34 * u, cy + dy + 20 * u], [cx + dx, cy + dy]], 'rgba(255,154,92,.85)', 5 * u); disc(cx + dx, cy + dy, 10 * u, '#ffe9a8', '#d97e4a'); }
  } else if (f.d) { // LANCE: comet-spear diagonal with spearhead
    line([[cx - 56 * u, cy + 26 * u], [cx + 30 * u, cy - 16 * u]], 'rgba(255,154,92,.55)', 9 * u);
    line([[cx - 48 * u, cy + 30 * u], [cx + 34 * u, cy - 12 * u]], '#ffd97a', 3.5 * u);
    ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.moveTo(cx + 58 * u, cy - 26 * u); ctx.lineTo(cx + 26 * u, cy - 24 * u); ctx.lineTo(cx + 38 * u, cy - 2 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2 * u; ctx.stroke();
    disc(cx - 38 * u, cy + 20 * u, 11 * u, '#ffffff', planet.color); star4(cx + 6 * u, cy + 18 * u, 7 * u, '#ffe9a8');
  } else if (f.h) { // HEAL: chalice of moonwater
    ctx.beginPath(); ctx.moveTo(cx - 24 * u, cy - 22 * u); ctx.quadraticCurveTo(cx, cy + 14 * u, cx + 24 * u, cy - 22 * u); ctx.closePath(); ctx.fillStyle = '#9fd0e8'; ctx.fill(); ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3 * u; ctx.stroke();
    line([[cx, cy + 8 * u], [cx, cy + 26 * u]], '#c9973f', 5 * u); line([[cx - 16 * u, cy + 28 * u], [cx + 16 * u, cy + 28 * u]], '#c9973f', 5 * u);
    star4(cx, cy - 8 * u, 9 * u, '#ffffff'); [[-40, -16], [40, -20]].forEach(([dx, dy]) => star4(cx + dx * u, cy + dy * u, 6 * u, '#d8f2ff'));
  } else if (f.e || f.str) { // ENERGY / STRENGTH: gear + bolt
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.arc(cx, cy, 24 * u, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line([[cx + Math.cos(a) * 24 * u, cy + Math.sin(a) * 24 * u], [cx + Math.cos(a) * 34 * u, cy + Math.sin(a) * 34 * u]], '#c9973f', 6 * u); }
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(cx + 6 * u, cy - 20 * u); ctx.lineTo(cx - 10 * u, cy + 4 * u); ctx.lineTo(cx, cy + 4 * u); ctx.lineTo(cx - 6 * u, cy + 20 * u); ctx.lineTo(cx + 12 * u, cy - 4 * u); ctx.lineTo(cx + 2 * u, cy - 4 * u); ctx.closePath(); ctx.fill();
  } else if (f.v || f.w) { // DEBUFF: watching eye / veil
    ctx.beginPath(); ctx.ellipse(cx, cy, 46 * u, 24 * u, 0, 0, 7); ctx.fillStyle = '#2a2f5c'; ctx.fill(); ctx.strokeStyle = '#b48ce8'; ctx.lineWidth = 3 * u; ctx.stroke();
    disc(cx, cy, 15 * u, '#e6d2ff', '#6a4a9e'); disc(cx, cy, 6 * u, '#1c1633', '#1c1633');
    for (let i = -2; i <= 2; i++) line([[cx + i * 18 * u, cy - 22 * u], [cx + i * 22 * u, cy - 32 * u]], '#b48ce8', 2.5 * u);
  } else { // fallback planet with ring
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.ellipse(cx, cy, 48 * u, 15 * u, -.35, 0, 7); ctx.stroke();
    disc(cx, cy, 20 * u, planet.glow, planet.color);
  }
  // Attunement motif badge, bottom-left of the art window.
  const bx = cx - w / 2 + 24, by = cy + h * 0.145 - 14;
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, 7); ctx.fillStyle = 'rgba(7,10,28,.88)'; ctx.fill(); ctx.strokeStyle = planet.color; ctx.lineWidth = 2; ctx.stroke();
  if (inst.planet === 0) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line([[bx + Math.cos(a) * 4, by + Math.sin(a) * 4], [bx + Math.cos(a) * 8.5, by + Math.sin(a) * 8.5]], '#ffd97a', 2); } disc(bx, by, 3.6, '#ffe9a8', '#f2b63c'); }
  else if (inst.planet === 1) { ctx.fillStyle = '#d8f2ff'; ctx.beginPath(); ctx.arc(bx - 1, by, 7, Math.PI * .35, Math.PI * 1.65); ctx.fill(); ctx.fillStyle = 'rgba(7,10,28,1)'; ctx.beginPath(); ctx.arc(bx + 3, by - 2, 6, 0, 7); ctx.fill(); }
  else star4(bx, by, 8.5, '#ffb27a');
}

// One big ivory card. Aligned cards wear a gold frame and an x2 badge so the
// plan is readable at a glance, exactly as the brief demands.
export function drawCard(ctx, x, y, w, h, inst, run, opts = {}) {
  const def = cardDef(inst);
  const planet = PLANETS[inst.planet];
  const aligned = run && cardAligned(run.orrery, inst.planet);
  const { selected = false, affordable = true, dim = false } = opts;
  ctx.save();
  if (dim || !affordable) ctx.globalAlpha = 0.55;
  if (selected) { ctx.shadowColor = INK.brassHi; ctx.shadowBlur = 22; }
  else if (aligned) { ctx.shadowColor = planet.glow; ctx.shadowBlur = 16; }
  rr(ctx, x, y, w, h, 12);
  const stock = ctx.createLinearGradient(x, y, x + w, y + h);
  stock.addColorStop(0, '#fbf4df');
  stock.addColorStop(0.55, INK.ivory);
  stock.addColorStop(1, '#e3d3ab');
  ctx.fillStyle = stock;
  ctx.fill();
  ctx.shadowBlur = 0;
  if (aligned) {
    // Foil frame: a brass gradient border with a diagonal sheen sweep.
    const foil = ctx.createLinearGradient(x, y, x + w, y + h);
    foil.addColorStop(0, '#fff3c4'); foil.addColorStop(0.4, INK.brassHi);
    foil.addColorStop(0.62, '#b9832f'); foil.addColorStop(1, '#ffe9a8');
    ctx.strokeStyle = foil; ctx.lineWidth = 6; ctx.stroke();
    ctx.save();
    rr(ctx, x, y, w, h, 12); ctx.clip();
    const sheen = ctx.createLinearGradient(x, y + h, x + w, y);
    sheen.addColorStop(0.38, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,244,200,0.35)');
    sheen.addColorStop(0.62, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,233,168,0.95)';
    for (const [sx, sy] of [[14, 58], [w - 16, 66], [18, h - 20], [w - 20, h - 14]]) {
      text(ctx, '✦', x + sx, y + sy, 13, 'rgba(201,151,63,0.95)', 'center', true);
    }
    ctx.restore();
  } else {
    ctx.strokeStyle = planet.color;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 9);
  ctx.strokeStyle = 'rgba(138,100,37,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  // Planet banner with the card name.
  rr(ctx, x + 5, y + 5, w - 10, 44, 8);
  ctx.fillStyle = planet.color;
  ctx.fill();
  let nameSize = 16.5;
  ctx.font = `700 ${nameSize}px Georgia, serif`;
  while (ctx.measureText(def.baseName).width > w - 90 && nameSize > 10) {
    nameSize -= 0.5;
    ctx.font = `700 ${nameSize}px Georgia, serif`;
  }
  text(ctx, def.baseName, x + w / 2 + 2, y + 17, nameSize, '#1c1633', 'center', true);
  text(ctx, `of ${planet.name}${inst.up ? ' +' : ''}`, x + w / 2 + 2, y + 36, 13, '#1c1633', 'center', true);
  // Cost orb.
  ctx.beginPath();
  ctx.arc(x + 20, y + 20, 15, 0, Math.PI * 2);
  ctx.fillStyle = affordable ? INK.navy2 : INK.red;
  ctx.fill();
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(def.cost), x + 20, y + 21, 18, INK.ivory, 'center', true);
  if (aligned) {
    ctx.beginPath();
    ctx.arc(x + w - 22, y + 20, 16, 0, Math.PI * 2);
    ctx.fillStyle = INK.brassHi;
    ctx.fill();
    text(ctx, 'x2', x + w - 22, y + 21, 15, '#1c1633', 'center', true);
  }
  // Art window: effect-family illustration (see cardArt) over a starfield.
  rr(ctx, x + 10, y + 56, w - 20, h * 0.29, 8);
  const artBg = ctx.createLinearGradient(x, y + 56, x, y + 56 + h * 0.29);
  artBg.addColorStop(0, '#1d2760');
  artBg.addColorStop(1, INK.navy2);
  ctx.fillStyle = artBg;
  ctx.fill();
  ctx.save();
  rr(ctx, x + 10, y + 56, w - 20, h * 0.29, 8);
  ctx.clip();
  ctx.fillStyle = 'rgba(244,236,216,0.8)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(x + 16 + ((i * 41) % Math.max(20, w - 32)), y + 62 + ((i * 23) % Math.max(14, h * 0.29 - 12)), 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const cx = x + w / 2, cy = y + 56 + h * 0.145;
  cardArt(ctx, def, inst, cx, cy, w, h, planet);
  ctx.restore();
  text(ctx, def.type === 'Attack' ? '⚔' : def.type === 'Power' ? '✦' : '⛨', cx + w * 0.34, cy + h * 0.1, 15, planet.glow, 'center', true);
  text(ctx, `${def.type} · ${planet.name}`, cx, y + 62 + h * 0.29, 13, '#5a4a2a', 'center', true);
  wrap(ctx, cardText(def), cx, y + 84 + h * 0.29, w - 22, 14, '#2a2140', 17.5, 'center');
  // Engraved inner border + hatch corners: celestial-chart plate work.
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 9);
  ctx.strokeStyle = 'rgba(138,100,37,0.65)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,100,37,0.5)'; ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 6 + i * 5, y + h - 6); ctx.lineTo(x + 6, y + h - 6 - i * 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - 6 - i * 5, y + 6); ctx.lineTo(x + w - 6, y + 6 + i * 5); ctx.stroke();
  }
  if (inst.held) {
    rr(ctx, x + w / 2 - 52, y + h - 13, 104, 26, 13);
    ctx.fillStyle = '#7a3b2e'; ctx.fill();
    ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, '⚓ HOLD → x2', x + w / 2, y + h + 1, 14, INK.brassHi, 'center', true);
  }
  ctx.restore();
  return def;
}
