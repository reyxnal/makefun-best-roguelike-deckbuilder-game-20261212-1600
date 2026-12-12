// THE ORRERY AT MIDNIGHT — entry program for make.fun
// best-roguelike-deckbuilder-game-20261212-1600.
//
// Run with no arguments: copies game/ and screenshots/ from beside this file
// into MAKEFUN_OUTPUT_DIR (or /output in the grader) and writes dossier.json
// there using buildDossier from the vendored make.fun library. Node standard
// library only; erasable TypeScript, so `node main.ts` runs it as-is.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the bounty gate: only text_max_bytes shapes the dossier bytes;
// the rest only refuse, and passing them makes this program fail exactly
// where the scorer would.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

mkdirSync(out, { recursive: true });
for (const part of ['game', 'screenshots']) {
  rmSync(join(out, part), { recursive: true, force: true });
  cpSync(join(here, part), join(out, part), { recursive: true });
}
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier written to ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
} catch (error) {
  // A refusal names the cap that refused; surface it and fail loudly rather
  // than handing in a partial entry.
  console.error(`dossier refused: ${error.message}`);
  if (error.limit) console.error(`cap: ${error.limit}`);
  process.exit(1);
}
