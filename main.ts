// SUNSET GRAND PRIX — hand-in program (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library,
// no network request). This program copies game/ and screenshots/ beside
// itself to the output directory and writes dossier.json there with the
// vendored make.fun library, which is what the judge reads.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The kart racer, in one line for the dossier reader: one sunset circuit
// in a single 1280x480 frame, eight karts on a grid, five rows of item
// boxes to pick up (turbo, star, shell, banana), a lap counter over three
// laps, and a chequered finish under a gantry you can cross first.
const RACE = {
  title: 'SUNSET GRAND PRIX',
  karts: 8,
  laps: 3,
  itemBoxRows: 5,
  items: ['turbo', 'star', 'shell', 'banana'],
};
console.log('handing in', RACE.title, '—', RACE.karts, 'karts,', RACE.laps, 'laps,', RACE.items.join(', '));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
