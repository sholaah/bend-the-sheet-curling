// Bend the Sheet — make.fun entry program (Node 22, standard library only).
// The game is the static game/ folder beside this file. This program copies game/ and
// screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR, default /output) and writes
// dossier.json with the vendored make.fun library, refusing with a readable report when a
// cap is exceeded. Deterministic: same inputs, byte-identical outputs.
import { cpSync, existsSync, mkdirSync, writeFileSync, lstatSync, readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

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
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of refusalLines(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// Plain-language list of cap violations, so a local run shows what to fix.
function refusalLines(dir: string): string[] {
  const lines: string[] = [];
  const walk = (rel: string): { files: number; bytes: number } => {
    let files = 0, bytes = 0;
    for (const entry of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const path = rel ? `${rel}/${entry.name}` : entry.name;
      if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
        lines.push(`game/${path}: path too long`);
      }
      if (entry.isDirectory()) { const sub = walk(path); files += sub.files; bytes += sub.bytes; }
      else if (entry.isFile()) { files++; bytes += lstatSync(join(dir, path)).size; }
      else lines.push(`game/${path}: not a plain file`);
    }
    return { files, bytes };
  };
  try {
    const game = walk('game');
    if (game.files > (caps.game_max_files ?? 993)) lines.push(`game/: ${game.files} files (max ${caps.game_max_files})`);
    if (game.bytes > (caps.game_max_bytes ?? 50331648)) lines.push(`game/: ${game.bytes} bytes (max ${caps.game_max_bytes})`);
    const index = join(dir, 'game', 'index.html');
    if (!existsSync(index)) lines.push('game/index.html: missing');
    else if (lstatSync(index).size > INDEX_HTML_MAX_BYTES) lines.push('game/index.html: too large');
  } catch { lines.push('game/: cannot be read'); }
  try {
    const shots = readdirSync(join(dir, 'screenshots')).filter(n => !n.startsWith('.')).sort();
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (shots.length === 0) lines.push('screenshots/: holds no image');
    if (shots.length > maxShots) lines.push(`screenshots/: ${shots.length} files (max ${maxShots})`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(dir, 'screenshots', name);
      if (lstatSync(path).size > maxBytes) lines.push(`screenshots/${name}: over ${maxBytes} bytes`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        lines.push(`screenshots/${name}: neither PNG nor JPEG`);
      }
    }
  } catch { lines.push('screenshots/: cannot be read'); }
  return lines;
}
