// main.ts — Program penyerahan entri "Dompet Keluarga" (Node 22, pustaka standar saja).
//
// Entri ini adalah situs anggaran rumah tangga berbahasa Indonesia: dashboard,
// transaksi, anggaran amplop, tujuan menabung, tagihan rutin, dan laporan —
// semuanya file statis di app/ tanpa langkah build dan tanpa permintaan jaringan.
// Program ini menyalin app/ dan screenshots/ dari samping berkas ini ke
// direktori keluaran, lalu menulis dossier.json dengan pustaka make.fun yang
// divendor (vendor/makefun-frontend.ts) — dossier itu yang dibaca juri.
//
// Di luar wadah grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Jalankan dari direktori entri ini. Program tidak pernah menghapus direktori
// keluaran itu sendiri; ia hanya menimpa isinya.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

console.log('Dompet Keluarga — menyerahkan situs anggaran rumah tangga ke output.');

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas yang sama dengan yang dipakai scorer: dossier maksimal 160 KiB teks,
// maksimal 4 screenshot @ 256 KiB, app/ maksimal 993 entri dan 16 MiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log('Dompet Keluarga — dossier.json ditulis; penyerahan selesai.');
