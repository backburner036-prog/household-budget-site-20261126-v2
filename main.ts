// Rumah Tangga Hemat v2 — entrypoint program (Node 22, standard library only).
// Menyerahkan situs anggaran keluarga di app/ ke make.fun: menyalin app/ dan
// screenshots/ dari repo ini ke /output (atau MAKEFUN_OUTPUT_DIR di luar grader),
// lalu menulis /output/dossier.json dengan library make.fun yang divendor di
// vendor/makefun-frontend.ts (salinan kit, tidak diubah).
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Situsnya statis: app/index.html + CSS + ES module di bawah app/, tanpa build
// step dan tanpa network request saat jalan.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_SHOT_BYTES = 262144;

// Validasi pre-flight: semua yang diserahkan harus ada sebelum ada file disalin.
const requiredFiles = [
  join(here, 'app', 'index.html'),
  join(here, 'app', 'style.css'),
  join(here, 'app', 'main.js'),
  join(here, 'app', 'data.js'),
  join(here, 'app', 'views.js'),
  join(here, 'vendor', 'makefun-frontend.ts'),
];
for (const file of requiredFiles) {
  if (!existsSync(file)) throw new Error(`file wajib hilang: ${file}`);
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) throw new Error('screenshots/ hilang');
const shots = readdirSync(shotDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ harus berisi 3-4 gambar, ketemu ${shots.length}`);
}
for (const name of shots) {
  const size = statSync(join(shotDir, name)).size;
  if (size === 0) throw new Error(`screenshot kosong: ${name}`);
  if (size > MAX_SHOT_BYTES) throw new Error(`screenshot melebihi 256 KiB: ${name} (${size} byte)`);
}
if (!shots[0].startsWith('1-')) throw new Error(`screenshot cover harus bernama 1-..., ketemu ${shots[0]}`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: MAX_SHOT_BYTES },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Validasi pasca-tulis: dossier harus JSON valid dan menyebut semua screenshot,
// dengan yang pertama sebagai cover.
const dossierText = readFileSync(join(out, 'dossier.json'), 'utf8');
const parsed = JSON.parse(dossierText);
if (!parsed || typeof parsed !== 'object') throw new Error('dossier.json bukan JSON object');
for (const name of shots) {
  if (!dossierText.includes(name)) throw new Error(`dossier.json tidak menyebut screenshot ${name}`);
}
if (dossierText.length > 1572864) throw new Error(`dossier.json melebihi 1,5 MiB: ${dossierText.length} byte`);

const appEntries = readdirSync(join(out, 'app'), { recursive: true });
const appBytes = appEntries.reduce((sum, entry) => {
  const p = join(out, 'app', String(entry));
  try {
    const st = statSync(p);
    return sum + (st.isFile() ? st.size : 0);
  } catch {
    return sum;
  }
}, 0);
console.log(`Rumah Tangga Hemat v2 -> ${out}`);
console.log(`app/: ${appEntries.length} entri, ${appBytes} byte`);
console.log(`screenshots/: ${shots.join(', ')}`);
console.log(`dossier.json ditulis (${dossierText.length} byte, cover: ${shots[0]}).`);
console.log('Validasi pasca-tulis lolos: dossier JSON valid, semua screenshot disebut.');
