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
  // Art window: a little planet over brass rings, dressed by card type —
  // Attack slashes comet trails, Skill raises a shield ring, Power
  // bursts sun rays — so the type reads before the text does.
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
  if (def.type === 'Power') {
    ctx.strokeStyle = 'rgba(240,201,106,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * w * 0.2, cy + Math.sin(a) * h * 0.1);
      ctx.lineTo(cx + Math.cos(a) * w * 0.34, cy + Math.sin(a) * h * 0.145);
      ctx.stroke();
    }
  } else if (def.type === 'Attack') {
    ctx.strokeStyle = 'rgba(255,154,92,0.85)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const off of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.36, cy + off + 12);
      ctx.lineTo(cx + w * 0.3, cy + off - 14);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = 'rgba(159,208,232,0.8)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.3, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.22, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
  }
  ctx.strokeStyle = INK.brass;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.32, h * 0.09, -0.35, 0, Math.PI * 2); ctx.stroke();
  const pr = Math.min(24, w * 0.16);
  const planetGrad = ctx.createRadialGradient(cx - pr * 0.4, cy - pr * 0.45, 2, cx, cy, pr * 1.2);
  planetGrad.addColorStop(0, planet.glow);
  planetGrad.addColorStop(0.6, planet.color);
  planetGrad.addColorStop(1, INK.brassLo);
  ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2);
  ctx.fillStyle = planetGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(7,10,28,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  // Attunement motif over the planet: Aurel a sun disc, Mirea a crescent,
  // Thren a four-point star — the planet reads before the name does.
  ctx.fillStyle = '#1c1633';
  ctx.strokeStyle = '#1c1633';
  if (inst.planet === 0) {
    ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * pr * 0.42, cy + Math.sin(a) * pr * 0.42);
      ctx.lineTo(cx + Math.cos(a) * pr * 0.72, cy + Math.sin(a) * pr * 0.72);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy, pr * 0.34, 0, Math.PI * 2); ctx.fill();
  } else if (inst.planet === 1) {
    ctx.beginPath(); ctx.arc(cx, cy, pr * 0.52, Math.PI * 0.35, Math.PI * 1.65); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(cx + pr * 0.3, cy - pr * 0.12, pr * 0.44, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 ? pr * 0.24 : pr * 0.66;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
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
