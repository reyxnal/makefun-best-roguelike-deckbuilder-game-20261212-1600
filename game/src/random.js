// random.js — one seeded stream per run, so a seed always deals the same night.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    sample(arr, n) {
      const copy = arr.slice();
      this.shuffle(copy);
      return copy.slice(0, n);
    },
  };
}

export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const raw = parseInt(q.get('seed') || '', 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 1 + Math.floor(Math.random() * 999999);
}
