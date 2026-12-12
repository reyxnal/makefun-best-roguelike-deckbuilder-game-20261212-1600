// audio.js — procedural WebAudio chimes, no sound files. Every card, hit,
// alignment, and eclipse gets a small brass-and-glass tone.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  card: () => tone(520, 0.12, 'triangle', 0.06, 240),
  hit: () => tone(160, 0.16, 'square', 0.05, -70),
  block: () => tone(300, 0.14, 'sine', 0.07, -60),
  aligned: () => { tone(880, 0.2, 'sine', 0.07); setTimeout(() => tone(1320, 0.25, 'sine', 0.06), 70); },
  eclipse: () => tone(110, 0.9, 'sawtooth', 0.06, 330),
  hurt: () => tone(220, 0.2, 'square', 0.06, -120),
  gold: () => tone(1560, 0.12, 'sine', 0.05),
  turn: () => tone(440, 0.1, 'triangle', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 140)),
};
