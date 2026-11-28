# best-household-budget-site-01

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dikafebrianyanto-a11y/best-household-budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dikafebrianyanto-a11y/best-household-budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Dompet Keluarga** — situs anggaran rumah tangga berbahasa Indonesia untuk Keluarga Santoso (Jakarta). Semua angka dalam Rupiah, semua data tersimpan di perangkat sendiri, tanpa satu pun permintaan jaringan.

## Yang ada di dalamnya

- **Dashboard** — ringkasan pemasukan, pengeluaran, dan sisa uang bulan November 2026; grafik batang arus kas 5 bulan; donat pengeluaran per kategori; peringatan anggaran; transaksi terakhir; progres tujuan menabung.
- **Transaksi** — 42 transaksi November 2026 (dan 23 transaksi Oktober 2026) dengan filter kategori, filter jenis, pencarian, pengurutan, dan formulir tambah transaksi yang langsung mengubah total.
- **Anggaran** — amplop bulanan 8 kategori dengan bilah progres yang berubah warna saat mendekati atau melewati limit, plus kontrol ubah limit yang bekerja.
- **Tujuan Menabung** — Dana Darurat, Liburan Keluarga, DP Rumah, dan Laptop Anak dengan progres dan tombol tambah tabungan yang bekerja.
- **Tagihan Rutin** — Listrik PLN, Air PDAM, Internet, BPJS, SPP Sekolah, dan Cicilan Motor dengan tombol tandai lunas yang memperbarui total bulan ini.
- **Laporan** — perbandingan Oktober vs November 2026 per kategori, 3 pengeluaran terbesar, wawasan berbahasa Indonesia, dan ringkasan yang bisa dicetak.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

## Output yang dinilai

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `app/` dan `screenshots/` ke direktori output dan menulis `dossier.json` dengan `vendor/makefun-frontend.ts`. Struktur sumber: `app/data.js` (semua data), `app/charts.js` (grafik SVG gambar tangan), `app/views.js` (semua halaman), `app/router.js` (perute hash), `app/main.js` (titik masuk), `app/style.css`, `app/index.html`.
