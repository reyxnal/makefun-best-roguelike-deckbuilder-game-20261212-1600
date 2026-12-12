// orrery.js — the brass instrument at the heart of the game. Three planets
// turn at different speeds; a card played while its planet crosses the
// alignment arc at the top of the dial lands for double and feeds the
// eclipse meter. Two planets in the arc at once is a CONJUNCTION: every
// attunement lands double. Every fourth turn the instrument runs
// RETROGRADE and the planets step backwards instead. The forecast always
// shows next turn's alignment, conjunction, and retrograde, exactly.
import { PLANETS, ALIGN_HALF_ARC, ECLIPSE_MAX } from './config.js';

export function freshOrrery(rng) {
  return {
    angles: PLANETS.map((p, i) => (i * 120 + rng.int(0, 70)) % 360),
    eclipse: 0,
    turns: 0, // planet-steps taken so far; step 4, 8, 12... is retrograde
  };
}

// The step the planets will take at the end of this turn runs backwards
// every fourth step, so players can plan around the reversal.
export function nextStepRetrograde(orrery) {
  return (orrery.turns + 1) % 4 === 0;
}

export function stepAngles(angles, retrograde) {
  const dir = retrograde ? -1 : 1;
  return angles.map((a, i) => ((a + dir * PLANETS[i].speed) % 360 + 360) % 360);
}

export function turnOrrery(orrery) {
  orrery.angles = stepAngles(orrery.angles, nextStepRetrograde(orrery));
  orrery.turns += 1;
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

export function alignedCount(orrery) {
  return alignedPlanets(orrery).filter(Boolean).length;
}

// A conjunction: two or more planets in the arc at once, so cards of every
// attunement land double this turn.
export function isConjunction(orrery) {
  return alignedCount(orrery) >= 2;
}

export function cardAligned(orrery, planetIdx) {
  return isAligned(orrery, planetIdx) || isConjunction(orrery);
}

export function forecast(orrery) {
  const retro = nextStepRetrograde(orrery);
  const next = stepAngles(orrery.angles, retro);
  const names = PLANETS.filter((p, i) => angleGap(next[i]) <= ALIGN_HALF_ARC).map((p) => p.name);
  let line = names.length >= 2
    ? `Next turn: CONJUNCTION ${names.join(' + ')}`
    : names.length ? `Next turn: ${names[0]} aligns` : 'Next turn: no alignment';
  if (retro) line += ' · RETROGRADE';
  return line;
}

export function feedEclipse(orrery, amount) {
  orrery.eclipse = Math.min(ECLIPSE_MAX, orrery.eclipse + amount);
  return orrery.eclipse >= ECLIPSE_MAX;
}
