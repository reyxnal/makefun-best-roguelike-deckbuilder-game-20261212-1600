// hud.js — shared drawing kit: panels, buttons (which register click
// regions), the top bar, and the big readable cards of the hand.
import { INK, PLANETS, ACT_NAMES } from './config.js';
import { cardDef, cardText } from './cards.js';
import { isAligned } from './orrery.js';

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
  text(ctx, `Act ${run.act + 1} · ${ACT_NAMES[run.act]}`, 680, 25, 16, INK.muted);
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
  const aligned = run && isAligned(run.orrery, inst.planet);
  const { selected = false, affordable = true, dim = false } = opts;
  ctx.save();
  if (dim || !affordable) ctx.globalAlpha = 0.55;
  if (selected) { ctx.shadowColor = INK.brassHi; ctx.shadowBlur = 22; }
  else if (aligned) { ctx.shadowColor = planet.glow; ctx.shadowBlur = 16; }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = INK.ivory;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = aligned ? INK.brassHi : planet.color;
  ctx.lineWidth = aligned ? 5 : 3;
  ctx.stroke();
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
  // Art window: a little planet over brass rings.
  rr(ctx, x + 10, y + 56, w - 20, h * 0.29, 8);
  ctx.fillStyle = INK.navy2;
  ctx.fill();
  const cx = x + w / 2, cy = y + 56 + h * 0.145;
  ctx.strokeStyle = INK.brass;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.32, h * 0.09, -0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, Math.min(24, w * 0.16), 0, Math.PI * 2);
  ctx.fillStyle = planet.color; ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 7, cy - 7, 6, 0, Math.PI * 2);
  ctx.fillStyle = planet.glow; ctx.fill();
  text(ctx, def.type === 'Attack' ? '⚔' : def.type === 'Power' ? '✦' : '⛨', cx, cy + 2, 20, '#1c1633', 'center', true);
  text(ctx, `${def.type} · ${planet.name}`, cx, y + 62 + h * 0.29, 13, '#5a4a2a', 'center', true);
  wrap(ctx, cardText(def), cx, y + 84 + h * 0.29, w - 22, 14, '#2a2140', 17.5, 'center');
  ctx.restore();
  return def;
}
