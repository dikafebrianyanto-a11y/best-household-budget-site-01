// router.js — Perute hash sederhana: #/transaksi, #/anggaran, dan seterusnya.
// Setiap perubahan hash merender ulang halaman lewat views.js.

import { renderPage } from './views.js';

/** Rute yang dikenal situs ini. */
export const ROUTES = ['#/', '#/transaksi', '#/anggaran', '#/tujuan', '#/tagihan', '#/laporan'];

/** Membaca hash saat ini; hash asing jatuh ke dashboard. */
export function currentHash() {
  const h = window.location.hash || '#/';
  return ROUTES.includes(h) ? h : '#/';
}

/** Memasang pendengar perubahan hash dan merender rute pertama. */
export function startRouter() {
  window.addEventListener('hashchange', () => renderPage(currentHash()));
  if (!window.location.hash) window.location.hash = '#/';
  renderPage(currentHash());
}
