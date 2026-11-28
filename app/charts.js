// charts.js — Grafik SVG yang digambar tangan (tanpa pustaka).
// Dua grafik: batang arus kas bulanan dan donat pengeluaran per kategori.

import { rupiah } from './data.js';

/** Mengubah angka besar menjadi label pendek, contoh: 21jt, 13,5jt. */
export function shortMoney(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return (Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')) + 'jt';
  }
  if (n >= 1000) return Math.round(n / 1000) + 'rb';
  return String(n);
}

/**
 * Grafik batang arus kas: pemasukan (hijau) vs pengeluaran (terakota)
 * untuk setiap bulan. Mengembalikan string SVG lengkap.
 */
export function cashFlowChart(rows, width = 560, height = 260) {
  const padL = 46, padR = 10, padT = 18, padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent])) * 1.08;
  const y = (v) => padT + plotH - (v / max) * plotH;

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const val = (max / 1.08 / 4) * i;
    const yy = y(val);
    grid += `<line x1="${padL}" y1="${yy}" x2="${width - padR}" y2="${yy}" stroke="#e3d9c4" stroke-width="1"/>`
      + `<text x="${padL - 6}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#6f6558">${shortMoney(val)}</text>`;
  }

  const slot = plotW / rows.length;
  const barW = Math.min(26, slot / 3.4);
  let bars = '';
  rows.forEach((r, i) => {
    const cx = padL + slot * i + slot / 2;
    const inH = (r.income / max) * plotH;
    const outH = (r.spent / max) * plotH;
    bars += `<rect x="${cx - barW - 3}" y="${y(r.income)}" width="${barW}" height="${inH}" rx="3" fill="#1f5c45"/>`
      + `<rect x="${cx + 3}" y="${y(r.spent)}" width="${barW}" height="${outH}" rx="3" fill="#d96c3f"/>`
      + `<text x="${cx}" y="${height - 10}" text-anchor="middle" font-size="12" fill="#2b2620" font-weight="600">${r.month}</text>`
      + `<title>Bulan ${r.month}: pemasukan ${rupiah(r.income)}, pengeluaran ${rupiah(r.spent)}</title>`;
  });

  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik batang arus kas bulanan">`
    + grid + bars
    + `<g font-size="12" fill="#2b2620"><rect x="${padL}" y="0" width="12" height="12" rx="3" fill="#1f5c45"/><text x="${padL + 17}" y="10">Pemasukan</text>`
    + `<rect x="${padL + 118}" y="0" width="12" height="12" rx="3" fill="#d96c3f"/><text x="${padL + 135}" y="10">Pengeluaran</text></g>`
    + `</svg>`;
}

/**
 * Donat pengeluaran per kategori. `parts` berisi {label, value, color}.
 * Mengembalikan string SVG dengan lubang tengah berisi total.
 */
export function donutChart(parts, size = 210) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 8, inner = r * 0.62;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const p of parts) {
    if (p.value <= 0) continue;
    const frac = p.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    paths += `<path d="M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${xi1} ${yi1} A ${inner} ${inner} 0 ${large} 0 ${xi0} ${yi0} Z" fill="${p.color}"><title>${p.label}: ${rupiah(p.value)}</title></path>`;
    angle = a1;
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Donat pengeluaran per kategori">`
    + paths
    + `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="12" fill="#6f6558">Total belanja</text>`
    + `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="16" font-weight="800" fill="#2b2620">${shortMoney(total)}</text>`
    + `</svg>`;
}
