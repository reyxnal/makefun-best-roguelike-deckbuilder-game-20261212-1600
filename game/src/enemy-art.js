// enemy-art.js — procedural foe bodies: one unmistakable silhouette per
// family (gargoyle wings and horns, wraith tatters, ringed sprite, moth
// eye-spots, crab claws, serpent hood, jelly tentacles, hound snout,
// golem cracks, the Orrery Itself), gradient-shaded with brass fittings
// so each foe reads at contact-sheet size, not as a coloured blob.
import { INK, PLANETS } from './config.js';
import { rr } from './hud.js';

const ACT_PALETTE = [
  ['#6f7fc4', '#2c376e', '#c7d2ff'],
  ['#a9743a', '#3d2410', '#eec27f'],
  ['#9a72d8', '#452a73', '#e6d2ff'],
];

// Layered surface: dark pits, bright flecks and a diagonal metallic sheen
// so bodies read as cast bronze / stone / cloth, not flat colour.
function texture(ctx, x, y, s, seed, dark, light) {
  for (let i = 0; i < 26; i++) {
    const px = x + (((seed * 41 + i * 67) % 89) - 44) * s;
    const py = y + (((seed * 29 + i * 53) % 109) - 52) * s;
    ctx.globalAlpha = 0.10 + (i % 4) * 0.05;
    ctx.fillStyle = i % 3 ? dark : light;
    ctx.beginPath(); ctx.arc(px, py, (1.4 + (i % 3)) * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const sheen = ctx.createLinearGradient(x - 50 * s, y - 60 * s, x + 50 * s, y + 60 * s);
  sheen.addColorStop(0, 'rgba(255,240,200,0.10)');
  sheen.addColorStop(0.45, 'rgba(255,240,200,0)');
  sheen.addColorStop(1, 'rgba(0,0,10,0.14)');
  ctx.fillStyle = sheen;
  ctx.beginPath(); ctx.ellipse(x, y, 42 * s, 54 * s, 0, 0, Math.PI * 2); ctx.fill();
}

function bodyGrad(ctx, x, y, r, light, body, dark) {
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.15, x, y, r * 1.25);
  g.addColorStop(0, light);
  g.addColorStop(0.55, body);
  g.addColorStop(1, dark);
  return g;
}

function outline(ctx, dark, w = 3) {
  ctx.strokeStyle = dark;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function starSpeckles(ctx, x, y, s, seed) {
  ctx.fillStyle = 'rgba(244,236,216,0.85)';
  for (let i = 0; i < 7; i++) {
    const sx = x + (((seed * 37 + i * 53) % 61) - 30) * s;
    const sy = y + (((seed * 21 + i * 41) % 81) - 34) * s;
    ctx.beginPath(); ctx.arc(sx, sy, 1.8 * s, 0, Math.PI * 2); ctx.fill();
  }
}

function glowingEyes(ctx, x, y, s, spread = 10, color = '#ffd97a') {
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.arc(x + dir * spread * s, y, 3.6 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;
}

function drawWraith(ctx, x, y, s, pal, t) {
  const [body, dark, light] = pal;
  // Tattered cloak with a scalloped hem and trailing sleeves.
  ctx.beginPath();
  ctx.moveTo(x, y - 62 * s);
  ctx.quadraticCurveTo(x + 46 * s, y - 34 * s, x + 40 * s, y + 34 * s);
  for (let i = 0; i < 4; i++) {
    const hx = x + (40 - i * 20) * s;
    ctx.lineTo(hx - 10 * s, y + (58 - (i % 2) * 14) * s);
    ctx.lineTo(hx - 20 * s, y + 36 * s);
  }
  ctx.quadraticCurveTo(x - 46 * s, y - 34 * s, x, y - 62 * s);
  ctx.fillStyle = bodyGrad(ctx, x, y, 58 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark);
  // Hood shadow, glowing eyes, wailing mouth.
  ctx.beginPath(); ctx.ellipse(x, y - 32 * s, 22 * s, 26 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0a0d24'; ctx.fill();
  ctx.strokeStyle = INK.brass; ctx.lineWidth = 2.5; ctx.stroke();
  glowingEyes(ctx, x, y - 38 * s, s, 9, '#aee6ff');
  ctx.beginPath(); ctx.ellipse(x, y - 16 * s, 6 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#05050f'; ctx.fill();
  // Brass astrolabe pendant and clawed hands.
  ctx.beginPath(); ctx.arc(x, y + 8 * s, 11 * s, 0, Math.PI * 2);
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 11 * s, y + 8 * s); ctx.lineTo(x + 11 * s, y + 8 * s);
  ctx.moveTo(x, y - 3 * s); ctx.lineTo(x, y + 19 * s); ctx.stroke();
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = dark; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + dir * 34 * s, y + 2 * s);
    ctx.quadraticCurveTo(x + dir * 56 * s, y + 16 * s, x + dir * 52 * s, y + 36 * s);
    ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 2.5 * s;
    for (let claw = -1; claw <= 1; claw++) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 52 * s, y + 36 * s);
      ctx.lineTo(x + (dir * 52 + claw * 7) * s, y + 50 * s);
      ctx.stroke();
    }
  }
  // Cloak folds, hanging chain and worn texture over the tatters.
  ctx.strokeStyle = 'rgba(5,6,20,0.45)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  for (const fx of [-26, -9, 9, 26]) {
    ctx.beginPath();
    ctx.moveTo(x + fx * 0.6 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + fx * s, y + 8 * s, x + fx * 1.15 * s, y + 44 * s);
    ctx.stroke();
  }
  ctx.strokeStyle = INK.brass; ctx.lineWidth = 2 * s;
  ctx.setLineDash([4 * s, 4 * s]);
  ctx.beginPath(); ctx.arc(x, y - 6 * s, 26 * s, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.setLineDash([]);
  texture(ctx, x, y + 6 * s, s, 5, dark, light);
  starSpeckles(ctx, x, y + 16 * s, s, 5);
}

function drawStatue(ctx, x, y, s, pal, t, golem) {
  const [body, dark, light] = pal;
  const flap = Math.sin(t / 420 + x) * 5;
  if (!golem) {
    // Bat wings behind the gargoyle.
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 26 * s, y - 26 * s);
      ctx.quadraticCurveTo(x + dir * 78 * s, y - (58 + flap) * s, x + dir * 84 * s, y - 6 * s);
      ctx.quadraticCurveTo(x + dir * 62 * s, y - 16 * s, x + dir * 58 * s, y + 14 * s);
      ctx.quadraticCurveTo(x + dir * 44 * s, y - 2 * s, x + dir * 30 * s, y + 16 * s);
      ctx.closePath();
      ctx.fillStyle = dark; ctx.fill(); outline(ctx, '#241a08', 2.5);
      ctx.strokeStyle = 'rgba(240,201,106,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + dir * 28 * s, y - 20 * s);
      ctx.quadraticCurveTo(x + dir * 58 * s, y - 34 * s, x + dir * 80 * s, y - 10 * s);
      ctx.stroke();
    }
  }
  // Torso, arms, plinth feet.
  const torso = bodyGrad(ctx, x, y, 62 * s, light, body, dark);
  ctx.fillStyle = torso;
  rr(ctx, x - 38 * s, y - 34 * s, 76 * s, 92 * s, 16 * s); ctx.fill(); outline(ctx, dark);
  for (const dir of [-1, 1]) {
    rr(ctx, x + dir * 38 * s - (dir < 0 ? 20 * s : 0), y - 22 * s, 20 * s, 68 * s, 9 * s);
    ctx.fillStyle = torso; ctx.fill(); outline(ctx, dark, 2.5);
    // Clawed hands.
    ctx.strokeStyle = light; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    for (let claw = -1; claw <= 1; claw++) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 48 * s, y + 46 * s);
      ctx.lineTo(x + (dir * 48 + claw * 8) * s, y + 60 * s);
      ctx.stroke();
    }
  }
  // Head with horns, ears, heavy brow, fangs.
  ctx.fillStyle = torso;
  ctx.beginPath(); ctx.ellipse(x, y - 52 * s, 30 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.fill(); outline(ctx, dark);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + dir * 20 * s, y - 70 * s);
    ctx.quadraticCurveTo(x + dir * 40 * s, y - 92 * s, x + dir * 34 * s, y - 62 * s);
    ctx.quadraticCurveTo(x + dir * 26 * s, y - 60 * s, x + dir * 16 * s, y - 62 * s);
    ctx.closePath();
    ctx.fillStyle = INK.ivoryDim; ctx.fill(); outline(ctx, dark, 2);
    ctx.beginPath();
    ctx.moveTo(x + dir * 28 * s, y - 58 * s);
    ctx.lineTo(x + dir * 46 * s, y - 66 * s);
    ctx.lineTo(x + dir * 30 * s, y - 42 * s);
    ctx.closePath();
    ctx.fillStyle = dark; ctx.fill();
  }
  ctx.fillStyle = dark;
  rr(ctx, x - 24 * s, y - 64 * s, 48 * s, 10 * s, 5 * s); ctx.fill();
  glowingEyes(ctx, x, y - 50 * s, s, 12, '#ff9a5c');
  ctx.fillStyle = '#2a1408';
  ctx.beginPath(); ctx.ellipse(x, y - 34 * s, 13 * s, 7 * s, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = INK.ivory;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + dir * 9 * s - 3 * s, y - 36 * s);
    ctx.lineTo(x + dir * 9 * s + 3 * s, y - 36 * s);
    ctx.lineTo(x + dir * 9 * s, y - 25 * s);
    ctx.closePath(); ctx.fill();
  }
  // Brass chest rings / golem cracks.
  if (golem) {
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.5;
    ctx.shadowColor = '#ffd97a'; ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.moveTo(x - 20 * s, y - 18 * s); ctx.lineTo(x - 6 * s, y + 6 * s);
    ctx.lineTo(x - 16 * s, y + 30 * s); ctx.moveTo(x + 22 * s, y - 8 * s);
    ctx.lineTo(x + 8 * s, y + 16 * s); ctx.lineTo(x + 18 * s, y + 40 * s);
    ctx.stroke(); ctx.shadowBlur = 0;
  } else {
    for (const r of [17, 11]) {
      ctx.beginPath(); ctx.arc(x, y + 12 * s, r * s, 0, Math.PI * 2);
      ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y + 12 * s, 4.5 * s, 0, Math.PI * 2);
    ctx.fillStyle = INK.brassHi; ctx.fill();
  }
  // Pauldrons, riveted chest plate seams and stone/bronze texture.
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(x + dir * 42 * s, y - 30 * s, 17 * s, 13 * s, dir * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = torso; ctx.fill(); outline(ctx, dark, 2.5);
  }
  ctx.strokeStyle = 'rgba(10,6,2,0.5)'; ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(x - 36 * s, y - 6 * s); ctx.lineTo(x + 36 * s, y - 6 * s);
  ctx.moveTo(x - 36 * s, y + 34 * s); ctx.lineTo(x + 36 * s, y + 34 * s);
  ctx.moveTo(x, y - 34 * s); ctx.lineTo(x, y + 56 * s);
  ctx.stroke();
  ctx.fillStyle = INK.brassHi;
  for (const [rx, ry] of [[-32, -30], [32, -30], [-32, 50], [32, 50], [0, -30]]) {
    ctx.beginPath(); ctx.arc(x + rx * s, y + ry * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  }
  texture(ctx, x, y + 8 * s, s, 17, dark, light);
  ctx.fillStyle = dark;
  rr(ctx, x - 44 * s, y + 56 * s, 88 * s, 13 * s, 5 * s); ctx.fill();
}

function drawOrb(ctx, x, y, s, pal, t, boss) {
  const [body, dark, light] = pal;
  const r = (boss ? 52 : 42) * s;
  // Back ring, planet body with craters and bands, front ring.
  ctx.strokeStyle = INK.brass; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.55, r * 0.42, -0.38, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad(ctx, x, y, r, light, body, dark);
  ctx.fill(); outline(ctx, dark);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(7,10,28,0.20)';
  for (const band of [-0.45, 0.05, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y + band * r, r, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(7,10,28,0.28)';
  for (const [cx, cy, cr] of [[-0.45, -0.3, 0.16], [0.4, 0.28, 0.2], [0.55, -0.42, 0.11], [-0.2, 0.55, 0.13]]) {
    ctx.beginPath(); ctx.arc(x + cx * r, y + cy * r, cr * r, 0, Math.PI * 2); ctx.fill();
  }
  if (boss) {
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd97a'; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.6, y - r * 0.5); ctx.lineTo(x - r * 0.2, y - r * 0.05);
    ctx.lineTo(x - r * 0.45, y + r * 0.45); ctx.moveTo(x + r * 0.15, y - r * 0.7);
    ctx.lineTo(x + r * 0.35, y - r * 0.2); ctx.lineTo(x + r * 0.1, y + r * 0.35);
    ctx.stroke(); ctx.shadowBlur = 0;
  }
  ctx.restore();
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.55, r * 0.42, -0.38, 0, Math.PI); ctx.stroke();
  // A stern eclipse face: shadowed brow band, burning eyes, slit mouth —
  // a small god of the instrument, never a smiling mascot.
  ctx.fillStyle = 'rgba(5,5,18,0.55)';
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.16, r * 0.62, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  glowingEyes(ctx, x, y - r * 0.16, s, boss ? 15 : 12, '#ffe9a8');
  ctx.strokeStyle = '#140f28'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - r * 0.34, y - r * 0.38); ctx.lineTo(x - r * 0.08, y - r * 0.28);
  ctx.moveTo(x + r * 0.34, y - r * 0.38); ctx.lineTo(x + r * 0.08, y - r * 0.28); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + r * 0.42, r * 0.2, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  texture(ctx, x, y, s, 23, dark, light);
  // Companion moons on the ring.
  PLANETS.forEach((p, i) => {
    const a = t / 650 + i * 2.1;
    const mx = x + Math.cos(a) * r * 1.55;
    const my = y + Math.sin(a) * r * 0.42 - Math.cos(a) * r * 0.18;
    ctx.beginPath(); ctx.arc(mx, my, (boss ? 10 : 7.5) * s, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 1.5; ctx.stroke();
  });
  if (boss) {
    // Crown spikes of brass above the planet.
    ctx.fillStyle = INK.brassHi;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 20 * s - 7 * s, y - r - 4 * s);
      ctx.lineTo(x + i * 20 * s, y - r - (30 - Math.abs(i) * 6) * s);
      ctx.lineTo(x + i * 20 * s + 7 * s, y - r - 4 * s);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawMothBird(ctx, x, y, s, pal, t, bird) {
  const [body, dark, light] = pal;
  const flap = Math.sin(t / 150 + x) * 12;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + dir * 46 * s, y - (24 + flap * 0.5) * s, 44 * s, 21 * s, dir * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad(ctx, x + dir * 46 * s, y - 24 * s, 44 * s, light, body, dark);
    ctx.fill(); outline(ctx, dark, 2.5);
    ctx.beginPath();
    ctx.ellipse(x + dir * 40 * s, y + 14 * s, 34 * s, 16 * s, dir * -0.5, 0, Math.PI * 2);
    ctx.fillStyle = dark; ctx.fill();
    // Eye-spots on the upper wings.
    ctx.beginPath(); ctx.arc(x + dir * 58 * s, y - (30 + flap * 0.5) * s, 10 * s, 0, Math.PI * 2);
    ctx.fillStyle = INK.brassHi; ctx.fill();
    ctx.beginPath(); ctx.arc(x + dir * 58 * s, y - (30 + flap * 0.5) * s, 5 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1633'; ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(x, y, 23 * s, 40 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad(ctx, x, y, 42 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark);
  ctx.strokeStyle = 'rgba(7,10,28,0.35)'; ctx.lineWidth = 3 * s;
  for (const fy of [-8, 8, 24]) {
    ctx.beginPath(); ctx.arc(x, y + fy * s, 17 * s, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
  if (bird) {
    ctx.fillStyle = INK.brassHi;
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y - 34 * s); ctx.lineTo(x, y - 14 * s); ctx.lineTo(x + 8 * s, y - 34 * s);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = light; ctx.lineWidth = 2.5 * s; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 6 * s, y - 38 * s);
      ctx.quadraticCurveTo(x + dir * 24 * s, y - 62 * s, x + dir * 34 * s, y - 56 * s);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x + dir * 34 * s, y - 56 * s, 4 * s, 0, Math.PI * 2);
      ctx.fillStyle = INK.brassHi; ctx.fill();
    }
  }
  glowingEyes(ctx, x, y - 30 * s, s, 9);
}

function drawCrabBeetle(ctx, x, y, s, pal, t, beetle) {
  const [body, dark, light] = pal;
  ctx.strokeStyle = dark; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    for (let leg = 0; leg < 3; leg++) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 38 * s, y + (14 + leg * 13) * s);
      ctx.quadraticCurveTo(x + dir * 64 * s, y + (20 + leg * 13) * s, x + dir * 70 * s, y + (42 + leg * 10) * s);
      ctx.stroke();
    }
    // Pincer claws.
    ctx.beginPath(); ctx.arc(x + dir * 62 * s, y - 22 * s, 19 * s, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad(ctx, x + dir * 62 * s, y - 22 * s, 20 * s, light, body, dark);
    ctx.fill(); outline(ctx, dark, 2.5);
    ctx.beginPath();
    ctx.moveTo(x + dir * 62 * s, y - 40 * s);
    ctx.lineTo(x + dir * 82 * s, y - 52 * s);
    ctx.lineTo(x + dir * 70 * s, y - 30 * s);
    ctx.closePath(); ctx.fillStyle = light; ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(x, y + 6 * s, 50 * s, 37 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad(ctx, x, y, 52 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark);
  ctx.strokeStyle = 'rgba(7,10,28,0.4)'; ctx.lineWidth = 3 * s;
  if (beetle) {
    ctx.beginPath(); ctx.moveTo(x, y - 30 * s); ctx.lineTo(x, y + 40 * s); ctx.stroke();
    starSpeckles(ctx, x, y + 4 * s, s, 9);
  } else {
    for (const fx of [-26, 0, 26]) {
      ctx.beginPath(); ctx.arc(x + fx * s, y + 2 * s, 24 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
  }
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = dark; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x + dir * 14 * s, y - 24 * s); ctx.lineTo(x + dir * 18 * s, y - 44 * s); ctx.stroke();
  }
  glowingEyes(ctx, x, y - 46 * s, s, 18, '#aee6ff');
}

function drawSerpent(ctx, x, y, s, pal, t) {
  const [body, dark, light] = pal;
  for (let i = 0; i < 4; i++) {
    const cx = x + Math.sin(t / 320 + i * 1.2) * 13 * s;
    const cy = y + (46 - i * 27) * s;
    const r = (31 - i * 4) * s;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad(ctx, cx, cy, r, light, i % 2 ? dark : body, dark);
    ctx.fill(); outline(ctx, dark, 2.5);
    ctx.strokeStyle = 'rgba(244,236,216,0.5)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  }
  // Hood behind the head, forked tongue.
  const hx = x + Math.sin(t / 320 + 3.6) * 13 * s;
  const hy = y - 44 * s;
  ctx.beginPath(); ctx.ellipse(hx, hy + 6 * s, 34 * s, 30 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = dark; ctx.fill(); outline(ctx, dark, 2);
  starSpeckles(ctx, hx, hy + 4 * s, s, 3);
  ctx.beginPath(); ctx.ellipse(hx, hy, 19 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad(ctx, hx, hy, 20 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark, 2.5);
  glowingEyes(ctx, hx, hy - 4 * s, s, 8, '#ff9a5c');
  ctx.strokeStyle = INK.red; ctx.lineWidth = 2.5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx, hy + 14 * s); ctx.lineTo(hx, hy + 26 * s);
  ctx.moveTo(hx, hy + 26 * s); ctx.lineTo(hx - 7 * s, hy + 34 * s);
  ctx.moveTo(hx, hy + 26 * s); ctx.lineTo(hx + 7 * s, hy + 34 * s);
  ctx.stroke();
}

function drawJelly(ctx, x, y, s, pal, t) {
  const [body, dark, light] = pal;
  ctx.strokeStyle = body; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 13 * s, y + 2 * s);
    ctx.quadraticCurveTo(
      x + i * 17 * s + Math.sin(t / 210 + i) * 8 * s, y + 36 * s,
      x + i * 12 * s + Math.sin(t / 260 + i * 2) * 6 * s, y + 64 * s);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x, y - 2 * s, 46 * s, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = bodyGrad(ctx, x, y - 16 * s, 50 * s, light, body, dark);
  ctx.globalAlpha = 0.94; ctx.fill(); ctx.globalAlpha = 1;
  outline(ctx, dark);
  ctx.strokeStyle = 'rgba(244,236,216,0.55)'; ctx.lineWidth = 3 * s;
  for (const fx of [-28, -10, 10, 28]) {
    ctx.beginPath();
    ctx.moveTo(x + fx * s, y - 42 * s);
    ctx.quadraticCurveTo(x + fx * 1.15 * s, y - 20 * s, x + fx * s, y - 2 * s);
    ctx.stroke();
  }
  starSpeckles(ctx, x, y - 22 * s, s, 7);
  glowingEyes(ctx, x, y - 24 * s, s, 13, '#d8f2ff');
}

function drawHound(ctx, x, y, s, pal, t) {
  const [body, dark, light] = pal;
  const wag = Math.sin(t / 130 + x) * 8;
  ctx.strokeStyle = dark; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 48 * s, y - 2 * s);
  ctx.quadraticCurveTo(x + 76 * s, y - (18 + wag) * s, x + 82 * s, y - (40 + wag) * s);
  ctx.stroke();
  ctx.fillStyle = dark;
  for (const lx of [-36, 30]) rr(ctx, x + lx * s, y + 28 * s, 12 * s, 38 * s, 5 * s), ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y + 10 * s, 54 * s, 30 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad(ctx, x, y, 56 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark);
  starSpeckles(ctx, x + 8 * s, y + 6 * s, s, 11);
  // Head, ears, snout, teeth, brass collar.
  ctx.beginPath(); ctx.arc(x - 54 * s, y - 16 * s, 24 * s, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad(ctx, x - 54 * s, y - 16 * s, 26 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark, 2.5);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x - 54 * s + dir * 12 * s, y - 34 * s);
    ctx.lineTo(x - 54 * s + dir * 18 * s, y - 58 * s);
    ctx.lineTo(x - 54 * s + dir * 2 * s, y - 40 * s);
    ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(x - 78 * s, y - 6 * s, 17 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = light; ctx.fill(); outline(ctx, dark, 2);
  ctx.beginPath(); ctx.arc(x - 92 * s, y - 10 * s, 5 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#1c1633'; ctx.fill();
  ctx.fillStyle = INK.ivory;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - (84 - i * 9) * s, y + 2 * s);
    ctx.lineTo(x - (80 - i * 9) * s, y + 2 * s);
    ctx.lineTo(x - (82 - i * 9) * s, y + 11 * s);
    ctx.closePath(); ctx.fill();
  }
  glowingEyes(ctx, x - 58 * s, y - 22 * s, s, 9, '#ff9a5c');
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.arc(x - 38 * s, y - 4 * s, 17 * s, Math.PI * 0.7, Math.PI * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 44 * s, y + 14 * s, 6 * s, 0, Math.PI * 2);
  ctx.fillStyle = INK.brassHi; ctx.fill();
}

function drawFigure(ctx, x, y, s, pal, t) {
  const [body, dark, light] = pal;
  ctx.beginPath();
  ctx.moveTo(x, y - 58 * s);
  ctx.quadraticCurveTo(x + 42 * s, y - 30 * s, x + 36 * s, y + 58 * s);
  ctx.lineTo(x - 36 * s, y + 58 * s);
  ctx.quadraticCurveTo(x - 42 * s, y - 30 * s, x, y - 58 * s);
  ctx.fillStyle = bodyGrad(ctx, x, y, 58 * s, light, body, dark);
  ctx.fill(); outline(ctx, dark);
  starSpeckles(ctx, x, y + 18 * s, s, 13);
  ctx.strokeStyle = INK.brass; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x - 34 * s, y + 50 * s); ctx.lineTo(x + 34 * s, y + 50 * s); ctx.stroke();
  // Pointed hat, face, beard.
  ctx.beginPath(); ctx.arc(x, y - 38 * s, 19 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c39a'; ctx.fill(); outline(ctx, dark, 2);
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 50 * s);
  ctx.quadraticCurveTo(x - 4 * s, y - 96 * s, x + 22 * s, y - 84 * s);
  ctx.quadraticCurveTo(x + 10 * s, y - 64 * s, x + 24 * s, y - 50 * s);
  ctx.closePath();
  ctx.fillStyle = dark; ctx.fill(); outline(ctx, dark, 2);
  ctx.fillStyle = INK.brassHi;
  ctx.beginPath(); ctx.arc(x + 20 * s, y - 84 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  glowingEyes(ctx, x, y - 40 * s, s, 8, '#1c1633');
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - 26 * s);
  ctx.quadraticCurveTo(x, y + 6 * s, x + 12 * s, y - 26 * s);
  ctx.quadraticCurveTo(x, y - 16 * s, x - 12 * s, y - 26 * s);
  ctx.fillStyle = INK.ivoryDim; ctx.fill();
  // Staff with a ringed orb.
  ctx.strokeStyle = INK.brassLo; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 44 * s, y + 58 * s); ctx.lineTo(x + 52 * s, y - 52 * s); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 53 * s, y - 62 * s, 13 * s, 0, Math.PI * 2);
  ctx.fillStyle = light; ctx.fill(); outline(ctx, INK.brass, 2.5);
  ctx.strokeStyle = INK.brassHi; ctx.lineWidth = 2.5 * s;
  ctx.beginPath(); ctx.ellipse(x + 53 * s, y - 62 * s, 21 * s, 6 * s, -0.4, 0, Math.PI * 2); ctx.stroke();
}

export function drawEnemyBody(ctx, e, t) {
  const s = e.boss ? 1.58 : 1.18;
  const bob = Math.sin(t / 480 + e.x) * 4;
  const x = e.x, y = e.y + bob;
  const pal = ACT_PALETTE[e.act] || ACT_PALETTE[0];
  ctx.save();
  if (e.dead) ctx.globalAlpha = 0.18;
  // Soft contact shadow with a faint brass floor reflection.
  const shadow = ctx.createRadialGradient(x, e.y + 80 * s, 4, x, e.y + 80 * s, 62 * s);
  shadow.addColorStop(0, 'rgba(0,0,0,0.55)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath(); ctx.ellipse(x, e.y + 80 * s, 62 * s, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,201,106,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, e.y + 80 * s, 46 * s, 9, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (e.shape === 'wraith') drawWraith(ctx, x, y, s, pal, t);
  else if (e.shape === 'statue') drawStatue(ctx, x, y, s, pal, t, false);
  else if (e.shape === 'golem') drawStatue(ctx, x, y, s, pal, t, true);
  else if (e.shape === 'orb') drawOrb(ctx, x, y, s, pal, t, false);
  else if (e.shape === 'orrery') drawOrb(ctx, x, y, s, pal, t, true);
  else if (e.shape === 'moth') drawMothBird(ctx, x, y, s, pal, t, false);
  else if (e.shape === 'bird') drawMothBird(ctx, x, y, s, pal, t, true);
  else if (e.shape === 'crab') drawCrabBeetle(ctx, x, y, s, pal, t, false);
  else if (e.shape === 'beetle') drawCrabBeetle(ctx, x, y, s, pal, t, true);
  else if (e.shape === 'serpent') drawSerpent(ctx, x, y, s, pal, t);
  else if (e.shape === 'jelly') drawJelly(ctx, x, y, s, pal, t);
  else if (e.shape === 'hound') drawHound(ctx, x, y, s, pal, t);
  else drawFigure(ctx, x, y, s, pal, t);
  // Engraving hatch: curved cross-hatch lines clipped to the body mass,
  // denser on the shadow side — celestial-chart plate work, not flat fill.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 60 * s, 0, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(5,6,20,0.15)'; ctx.lineWidth = 1.3 * s;
  for (let i = -7; i <= 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 9 * s - 26 * s, y + 62 * s);
    ctx.quadraticCurveTo(x + i * 9 * s, y, x + i * 9 * s + 20 * s, y - 62 * s);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,233,168,0.20)'; ctx.lineWidth = 1.3 * s;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 56 * s, y + i * 12 * s + 18 * s);
    ctx.quadraticCurveTo(x, y + i * 12 * s, x + 56 * s, y + i * 12 * s - 14 * s);
    ctx.stroke();
  }
  ctx.restore();
  // Rim light from the orrery side, so bodies lift off the navy.
  ctx.strokeStyle = 'rgba(255,233,168,0.65)';
  ctx.lineWidth = 3.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, 54 * s, Math.PI * 0.95, Math.PI * 1.45);
  ctx.stroke();
  if (e.flash > 0) {
    ctx.globalAlpha = e.flash * 0.55;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, 58 * s, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    e.flash = Math.max(0, e.flash - 0.06);
  }
  ctx.restore();
}
