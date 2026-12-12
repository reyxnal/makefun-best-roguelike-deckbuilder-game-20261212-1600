// orrery.js — the brass instrument at the heart of the game. Three planets
// turn at different speeds; a card played while its planet crosses the
// alignment arc at the top of the dial lands for double and feeds the
// eclipse meter. The forecast always shows next turn's alignment.
import { PLANETS, ALIGN_HALF_ARC, ECLIPSE_MAX } from './config.js';

export function freshOrrery(rng) {
  return {
    angles: PLANETS.map((p, i) => (i * 120 + rng.int(0, 70)) % 360),
    eclipse: 0,
  };
}

export function turnOrrery(orrery) {
  orrery.angles = orrery.angles.map((a, i) => (a + PLANETS[i].speed) % 360);
}

export function angleGap(angle) {
  const d = ((angle % 360) + 360) % 360;
  return Math.min(d, 360 - d);
}

export function isAligned(orrery, planetIdx) {
  return angleGap(orrery.angles[planetIdx]) <= ALIGN_HALF_ARC;
}

export function alignedPlanets(orrery) {
  return PLANETS.map((p, i) => isAligned(orrery, i));
}

export function forecast(orrery) {
  const next = orrery.angles.map((a, i) => (a + PLANETS[i].speed) % 360);
  const names = PLANETS.filter((p, i) => angleGap(next[i]) <= ALIGN_HALF_ARC).map((p) => p.name);
  return names.length ? `Next turn: ${names.join(' + ')} aligns` : 'Next turn: no alignment';
}

export function feedEclipse(orrery, amount) {
  orrery.eclipse = Math.min(ECLIPSE_MAX, orrery.eclipse + amount);
  return orrery.eclipse >= ECLIPSE_MAX;
}
