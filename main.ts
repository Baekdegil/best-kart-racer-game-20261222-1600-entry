// SUNSET GRAND PRIX — hand-in program (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library,
// no network request). This program copies game/ and screenshots/ beside
// itself to the output directory and writes dossier.json there with the
// vendored make.fun library, which is what the judge reads.
//
// Before copying anything it preflights the entry — the game shell and
// its modules present, exactly four screenshots, each inside the size
// cap — so a broken hand-in fails here with a plain message instead of
// at the dossier step.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The kart racer, in one line for the dossier reader: one sunset circuit
// in a single 1280x480 frame, eight numbered karts on a grid, five rows
// of item boxes to pick up (turbo, star, shell, banana), a lap counter
// and speedometer over three laps, and a chequered finish under a sign
// you can cross first.
const RACE = {
  title: 'SUNSET GRAND PRIX',
  karts: 8,
  laps: 3,
  itemBoxRows: 5,
  items: ['turbo', 'star', 'shell', 'banana'],
};
console.log('handing in', RACE.title, '—', RACE.karts, 'karts,', RACE.laps, 'laps,', RACE.items.join(', '));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// --- Preflight: fail loudly here rather than shipping a broken entry ---
const problems: string[] = [];
for (const rel of ['game/index.html', 'game/src/main.js', 'game/src/race-model.js',
  'game/src/track-art.js', 'game/src/data-circuit-and-karts.js', 'game/src/audio-synth.js']) {
  if (!existsSync(join(here, rel))) problems.push('missing ' + rel);
}
const shotDir = join(here, 'screenshots');
const shots = existsSync(shotDir)
  ? readdirSync(shotDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
  : [];
if (shots.length !== caps.screenshots.max) {
  problems.push('expected ' + caps.screenshots.max + ' screenshots, found ' + shots.length);
}
for (const shot of shots) {
  const bytes = statSync(join(shotDir, shot)).size;
  console.log('screenshot', shot, bytes, 'bytes');
  if (bytes > caps.screenshots.max_bytes) {
    problems.push(shot + ' is ' + bytes + ' bytes, over the ' + caps.screenshots.max_bytes + ' cap');
  }
}
if (problems.length) {
  for (const problem of problems) console.error('preflight:', problem);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
