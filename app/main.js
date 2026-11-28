// main.js — Titik masuk "Dompet Keluarga".
// Mengisi pemilih bulan, memasang perute, lalu merender halaman pertama.

import { MONTHS, monthById } from './data.js';
import { appState, renderPage } from './views.js';
import { startRouter, currentHash } from './router.js';

/** Mengisi <select> pemilih bulan dari data.js dan mengikat perubahannya. */
function setupMonthPicker() {
  const picker = document.getElementById('month-select');
  if (!picker) return;
  picker.innerHTML = MONTHS.map((m) => `<option value="${m.id}">${m.label}</option>`).join('');
  picker.value = appState.month;
  picker.addEventListener('change', () => {
    appState.month = picker.value;
    const label = document.getElementById('month-label');
    if (label) label.textContent = monthById(appState.month).label;
    renderPage(currentHash());
  });
}

/** Menulis tahun berjalan di kaki situs. */
function setupFooterYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

setupMonthPicker();
setupFooterYear();
startRouter();
