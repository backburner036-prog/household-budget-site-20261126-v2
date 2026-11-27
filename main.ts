// Rumah Tangga Hemat — program penyerahan (main.ts).
// Menyalin app/ dan screenshots/ ke direktori output, lalu menulis
// dossier.json dengan buildDossier dari vendor/makefun-frontend.ts.
// Node 22+, stdlib saja. Jalankan: MAKEFUN_OUTPUT_DIR=out node main.ts
import { buildDossier } from './vendor/makefun-frontend.ts';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const MAX_GAMBAR_B = 256 * 1024;

const WAJIB_APP = ['index.html', 'style.css', 'data.js', 'main.js', 'views.js'];

function gagal(pesan: string): never {
  throw new Error('main.ts: ' + pesan);
}

// Periksa file wajib app/ dan screenshot sebelum menyalin apa pun.
function periksaAwal(): string[] {
  for (const nama of WAJIB_APP) {
    const p = join(ROOT, 'app', nama);
    if (!existsSync(p) || !statSync(p).isFile()) gagal('file wajib hilang: app/' + nama);
  }
  const dirGambar = join(ROOT, 'screenshots');
  if (!existsSync(dirGambar) || !statSync(dirGambar).isDirectory()) {
    gagal('direktori screenshots/ tidak ada');
  }
  const gambar = readdirSync(dirGambar)
    .filter((n) => !n.startsWith('.') && /\.(png|jpe?g)$/i.test(n))
    .sort();
  if (gambar.length < 3 || gambar.length > 4) {
    gagal('screenshots/ harus berisi 3 atau 4 gambar, ketemu ' + gambar.length);
  }
  for (const nama of gambar) {
    const p = join(dirGambar, nama);
    const info = statSync(p);
    if (!info.isFile()) gagal('screenshot bukan file: ' + nama);
    if (info.size > MAX_GAMBAR_B) gagal('screenshot melebihi 256 KiB: ' + nama);
  }
  return gambar;
}

// Salin direktori secara rekursif dengan urutan entri terurut,
// supaya dua run menulis byte yang sama.
function salinTerurut(dari: string, ke: string): void {
  mkdirSync(ke, { recursive: true });
  const entri = readdirSync(dari, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const e of entri) {
    const sumber = join(dari, e.name);
    const tujuan = join(ke, e.name);
    if (e.isDirectory()) salinTerurut(sumber, tujuan);
    else if (e.isFile()) cpSync(sumber, tujuan);
  }
}

function utama(): void {
  const gambar = periksaAwal();

  // Hapus ISI OUTPUT_DIR per entri, bukan direktorinya sendiri:
  // /output di grader adalah mount point — rm direktori itu gagal EBUSY.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const nama of readdirSync(OUTPUT_DIR)) {
    rmSync(join(OUTPUT_DIR, nama), { recursive: true, force: true });
  }
  salinTerurut(join(ROOT, 'app'), join(OUTPUT_DIR, 'app'));
  salinTerurut(join(ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

  const dossier = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: MAX_GAMBAR_B },
    app_max_files: 993,
    app_max_bytes: 16 * 1024 * 1024,
    app_path_max_bytes: 1000
  });
  // Determinisme: dua run buildDossier dari direktori yang sama harus
  // menghasilkan byte yang identik (penyerahan dijalankan dua kali).
  const dossierUlang = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: MAX_GAMBAR_B },
    app_max_files: 993,
    app_max_bytes: 16 * 1024 * 1024,
    app_path_max_bytes: 1000
  });
  if (!Buffer.from(dossier).equals(Buffer.from(dossierUlang))) gagal('buildDossier tidak deterministik');
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);

  // Post-check: dossier.json harus JSON valid dan menyebut cover (gambar pertama).
  const teks = readFileSync(join(OUTPUT_DIR, 'dossier.json'), 'utf8');
  const parsed = JSON.parse(teks) as { images?: Array<{ name?: string }> };
  const sampul = gambar[0];
  const menyebutSampul =
    teks.includes(sampul) ||
    (Array.isArray(parsed.images) && parsed.images.some((g) => g.name === sampul));
  if (!menyebutSampul) gagal('dossier.json tidak menyebut cover ' + sampul);
  console.log('OK: dossier.json ditulis (' + dossier.length + ' byte), cover ' + sampul +
    ', ' + gambar.length + ' screenshot.');
}

utama();
