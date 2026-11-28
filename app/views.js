// views.js — Semua halaman "Dompet Keluarga" dirender di sini.
// Setiap tampilan adalah fungsi yang mengembalikan HTML, lalu mengikat
// kontrolnya sendiri (filter, formulir, tombol) setelah dipasang ke DOM.

import {
  CATEGORIES, MONTHS, CASH_FLOW, BUDGETS, GOALS, BILLS,
  categoryById, monthById, totalsOf, spentByCategory, rupiah, shortDate,
} from './data.js';
import { cashFlowChart, donutChart, shortMoney } from './charts.js';

/* ---------- Penyimpanan lokal ---------- */
// Perubahan pengguna (transaksi baru, limit baru, tabungan, status tagihan)
// disimpan di localStorage agar bertahan saat halaman dimuat ulang.
const STORE_KEY = 'dompet-keluarga-v1';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { added: {}, limits: {}, goals: {}, bills: {} };
    const parsed = JSON.parse(raw);
    return {
      added: parsed.added || {},
      limits: parsed.limits || {},
      goals: parsed.goals || {},
      bills: parsed.bills || {},
    };
  } catch {
    return { added: {}, limits: {}, goals: {}, bills: {} };
  }
}

function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* abaikan */ }
}

export const store = loadStore();

/** Bulan yang sedang dipilih di pemilih bulan (default November 2026). */
export const appState = { month: '2026-11' };

/** Transaksi satu bulan: data bawaan ditambah yang pengguna masukkan. */
export function monthTransactions(monthId) {
  const base = monthById(monthId).transactions.slice();
  const extra = store.added[monthId] || [];
  return base.concat(extra);
}

/** Limit anggaran aktif: bawaan, ditimpa oleh yang pengguna ubah. */
export function activeLimits() {
  const map = {};
  for (const b of BUDGETS) map[b.category] = b.limit;
  for (const [cat, limit] of Object.entries(store.limits)) map[cat] = limit;
  return map;
}

/** Saldo tujuan menabung aktif: bawaan, ditimpa oleh tambahan pengguna. */
export function activeGoals() {
  return GOALS.map((g) => ({
    ...g,
    saved: store.goals[g.id] !== undefined ? store.goals[g.id] : g.saved,
  }));
}

/** Status tagihan aktif: bawaan, ditimpa oleh tombol yang pengguna tekan. */
export function activeBills() {
  return BILLS.map((b) => ({
    ...b,
    paid: store.bills[b.id] !== undefined ? store.bills[b.id] : b.paid,
  }));
}

/** Menambah satu transaksi ke bulan aktif lalu menyimpannya. */
export function addTransaction(monthId, tx) {
  if (!store.added[monthId]) store.added[monthId] = [];
  store.added[monthId].push(tx);
  saveStore(store);
}

/** Mengubah limit satu kategori anggaran. */
export function setLimit(category, limit) {
  store.limits[category] = limit;
  saveStore(store);
}

/** Menambah tabungan ke satu tujuan. */
export function addToGoal(id, amount) {
  const goal = GOALS.find((g) => g.id === id);
  const current = store.goals[id] !== undefined ? store.goals[id] : goal.saved;
  store.goals[id] = current + amount;
  saveStore(store);
}

/** Mengubah status lunas satu tagihan. */
export function setBillPaid(id, paid) {
  store.bills[id] = paid;
  saveStore(store);
}

/** Mengamankan teks bebas agar tidak merusak markup. */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

/** Status pemakaian anggaran: ok, near (>=80%), atau over (>=100%). */
function budgetStatus(spent, limit) {
  if (limit <= 0) return 'ok';
  const ratio = spent / limit;
  if (ratio >= 1) return 'over';
  if (ratio >= 0.8) return 'near';
  return 'ok';
}

/* ---------- Dashboard ---------- */

export function dashboardView() {
  const month = monthById(appState.month);
  const txs = monthTransactions(appState.month);
  const { income, spent, remaining } = totalsOf(txs);
  const byCat = spentByCategory(txs);
  const limits = activeLimits();
  const goals = activeGoals();
  const bills = activeBills();
  const unpaid = bills.filter((b) => !b.paid);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);

  const alerts = [];
  for (const b of BUDGETS) {
    const s = byCat[b.category] || 0;
    const lim = limits[b.category];
    const status = budgetStatus(s, lim);
    if (status === 'over') {
      alerts.push(`<div class="alert over"><span class="dot">⚠️</span><span><b>${categoryById(b.category).label} lewat anggaran</b> — terpakai ${rupiah(s)} dari limit ${rupiah(lim)} (${Math.round((s / lim) * 100)}%).</span></div>`);
    } else if (status === 'near') {
      alerts.push(`<div class="alert near"><span class="dot">🔔</span><span><b>${categoryById(b.category).label} hampir habis</b> — terpakai ${rupiah(s)} dari limit ${rupiah(lim)} (${Math.round((s / lim) * 100)}%).</span></div>`);
    }
  }
  for (const b of unpaid) {
    alerts.push(`<div class="alert near"><span class="dot">📅</span><span><b>${esc(b.name)} belum dibayar</b> — ${rupiah(b.amount)}, jatuh tempo tanggal ${b.due} ${month.label}.</span></div>`);
  }
  if (alerts.length === 0) {
    alerts.push('<div class="alert ok"><span class="dot">✅</span><span><b>Semua anggaran aman.</b> Tidak ada kategori yang melewati limit bulan ini.</span></div>');
  }

  const recent = txs.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const donutParts = CATEGORIES
    .map((c) => ({ label: c.label, value: byCat[c.id] || 0, color: c.color }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  const legend = donutParts.map((p) => {
    const pct = Math.round((p.value / spent) * 100);
    return `<li><span class="swatch" style="background:${p.color}"></span>${esc(p.label)} (${pct}%)<span class="amt">${rupiah(p.value)}</span></li>`;
  }).join('');

  const goalRows = goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;font-size:14px"><b>${esc(g.name)}</b><span>${pct}% · ${rupiah(g.saved)} / ${rupiah(g.target)}</span></div>
      <div class="progress" style="margin-top:6px"><i class="${pct >= 100 ? 'ok' : pct >= 75 ? 'near' : 'ok'}" style="width:${pct}%"></i></div>
    </div>`;
  }).join('');

  const recentRows = recent.map((t) => {
    const cat = categoryById(t.category);
    const sign = t.type === 'masuk' ? '+' : '−';
    return `<tr class="${t.type === 'masuk' ? 'income-row' : 'expense-row'}">
      <td>${shortDate(t.date)}</td><td>${esc(t.desc)}</td>
      <td><span class="cat-chip">${cat.icon} ${cat.label}</span></td>
      <td class="num amount">${sign} ${rupiah(t.amount)}</td>
    </tr>`;
  }).join('');

  return `
    <h1>Dashboard — ${esc(month.label)}</h1>
    <p class="subtitle">Ringkasan keuangan Keluarga Santoso: pemasukan, pengeluaran, sisa, dan anggaran bulan ini dalam satu layar.</p>
    <div class="grid grid-3">
      <div class="card summary-card income">
        <div class="label">Pemasukan</div>
        <div class="amount">${rupiah(income)}</div>
        <div class="sub">Gaji + usaha sampingan · ${txs.filter((t) => t.type === 'masuk').length} pemasukan</div>
      </div>
      <div class="card summary-card spent">
        <div class="label">Pengeluaran</div>
        <div class="amount">${rupiah(spent)}</div>
        <div class="sub">${txs.filter((t) => t.type === 'keluar').length} transaksi keluar bulan ini</div>
      </div>
      <div class="card summary-card remaining">
        <div class="label">Sisa Uang</div>
        <div class="amount">${rupiah(remaining)}</div>
        <div class="sub">${Math.round((remaining / income) * 100)}% dari pemasukan tersimpan</div>
        <div class="bar"><i style="width:${Math.max(0, Math.min(100, (remaining / income) * 100))}%"></i></div>
      </div>
    </div>
    <div class="grid grid-2-1" style="margin-top:16px">
      <div class="grid" style="gap:16px">
        <div class="card">
          <h2>Arus Kas 5 Bulan Terakhir</h2>
          <p class="hint">Pemasukan vs pengeluaran, Juli–November 2026.</p>
          ${cashFlowChart(CASH_FLOW)}
        </div>
        <div class="card">
          <div class="card-head"><h2>Transaksi Terakhir</h2><a href="#/transaksi">Lihat semua →</a></div>
          <div class="table-wrap"><table>
            <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
            <tbody>${recentRows}</tbody>
          </table></div>
        </div>
      </div>
      <div class="grid" style="gap:16px">
        <div class="card">
          <h2>Peringatan Anggaran</h2>
          <p class="hint">Kategori yang mendekati atau melewati limit bulan ini.</p>
          ${alerts.join('')}
        </div>
        <div class="card">
          <h2>Pengeluaran per Kategori</h2>
          <p class="hint">Ke mana uang bulan ini pergi.</p>
          <div class="donut-wrap">
            ${donutChart(donutParts)}
            <ul class="legend" style="flex:1;min-width:200px">${legend}</ul>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h2>Tujuan Menabung</h2><a href="#/tujuan">Lihat semua →</a></div>
          ${goalRows}
          <p class="hint" style="margin:8px 0 0">Tagihan lunas bulan ini: <b>${rupiah(paidTotal)}</b> dari ${bills.length} tagihan rutin.</p>
        </div>
      </div>
    </div>`;
}

/* ---------- Transaksi ---------- */

const txViewState = { category: 'semua', type: 'semua', query: '', sort: 'baru' };

export function transaksiView() {
  const month = monthById(appState.month);
  const txs = monthTransactions(appState.month);
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('');

  return `
    <h1>Transaksi — ${esc(month.label)}</h1>
    <p class="subtitle">${txs.length} transaksi tercatat bulan ini. Saring berdasarkan kategori, jenis, atau kata kunci, lalu urutkan sesuai kebutuhan.</p>
    <div class="card">
      <div class="toolbar">
        <label>Kategori <select id="tx-filter-cat">
          <option value="semua">Semua kategori</option>${options}
        </select></label>
        <label>Jenis <select id="tx-filter-type">
          <option value="semua">Masuk &amp; keluar</option>
          <option value="masuk">Pemasukan</option>
          <option value="keluar">Pengeluaran</option>
        </select></label>
        <label>Cari <input type="text" id="tx-search" placeholder="cth: pasar, listrik…" size="18"></label>
        <label>Urutkan <select id="tx-sort">
          <option value="baru">Tanggal terbaru</option>
          <option value="lama">Tanggal terlama</option>
          <option value="besar">Jumlah terbesar</option>
          <option value="kecil">Jumlah terkecil</option>
        </select></label>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th data-sort="date">Tanggal</th><th data-sort="desc">Keterangan</th><th data-sort="category">Kategori</th><th data-sort="type">Jenis</th><th class="num" data-sort="amount">Jumlah</th></tr></thead>
        <tbody id="tx-body"></tbody>
      </table></div>
      <p class="hint" id="tx-count" style="margin:12px 0 0"></p>
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Tambah Transaksi</h2>
      <p class="hint">Transaksi baru langsung masuk ke daftar dan mengubah total dashboard. Tersimpan di perangkat ini.</p>
      <form id="tx-form" class="form-grid">
        <div><label for="tx-date">Tanggal</label><input type="date" id="tx-date" value="${appState.month}-28" required></div>
        <div><label for="tx-desc">Keterangan</label><input type="text" id="tx-desc" placeholder="cth: Belanja pasar" required></div>
        <div><label for="tx-cat">Kategori</label><select id="tx-cat">${options}</select></div>
        <div><label for="tx-type">Jenis</label><select id="tx-type"><option value="keluar">Pengeluaran</option><option value="masuk">Pemasukan</option></select></div>
        <div><label for="tx-amount">Jumlah (Rp)</label><input type="number" id="tx-amount" min="1000" step="500" placeholder="250000" required></div>
        <div><button type="submit">+ Tambah Transaksi</button></div>
      </form>
      <p class="hint" id="tx-form-msg" style="margin:10px 0 0"></p>
    </div>`;
}

/** Menggambar ulang isi tabel transaksi sesuai filter yang aktif. */
export function renderTxTable() {
  const txs = monthTransactions(appState.month);
  const q = txViewState.query.trim().toLowerCase();
  let list = txs.filter((t) => {
    if (txViewState.category !== 'semua' && t.category !== txViewState.category) return false;
    if (txViewState.type !== 'semua' && t.type !== txViewState.type) return false;
    if (q && !t.desc.toLowerCase().includes(q)) return false;
    return true;
  });
  const sorters = {
    baru: (a, b) => (a.date < b.date ? 1 : -1),
    lama: (a, b) => (a.date > b.date ? 1 : -1),
    besar: (a, b) => b.amount - a.amount,
    kecil: (a, b) => a.amount - b.amount,
  };
  list = list.slice().sort(sorters[txViewState.sort] || sorters.baru);

  const body = document.getElementById('tx-body');
  if (!body) return;
  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:20px">Tidak ada transaksi yang cocok dengan filter.</td></tr>';
  } else {
    body.innerHTML = list.map((t) => {
      const cat = categoryById(t.category);
      const sign = t.type === 'masuk' ? '+' : '−';
      return `<tr class="${t.type === 'masuk' ? 'income-row' : 'expense-row'}">
        <td>${shortDate(t.date)}</td><td>${esc(t.desc)}</td>
        <td><span class="cat-chip">${cat.icon} ${cat.label}</span></td>
        <td>${t.type === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}</td>
        <td class="num amount">${sign} ${rupiah(t.amount)}</td>
      </tr>`;
    }).join('');
  }
  const count = document.getElementById('tx-count');
  if (count) {
    const subtotal = list.reduce((s, t) => s + (t.type === 'masuk' ? t.amount : -t.amount), 0);
    count.textContent = `Menampilkan ${list.length} dari ${txs.length} transaksi · Selisih tampil: ${subtotal >= 0 ? '+' : '−'} ${rupiah(Math.abs(subtotal))}`;
  }
}

/** Mengikat filter, pencarian, sortir, dan formulir tambah transaksi. */
export function bindTransaksi() {
  const cat = document.getElementById('tx-filter-cat');
  const type = document.getElementById('tx-filter-type');
  const search = document.getElementById('tx-search');
  const sort = document.getElementById('tx-sort');
  if (cat) cat.value = txViewState.category;
  if (type) type.value = txViewState.type;
  if (search) search.value = txViewState.query;
  if (sort) sort.value = txViewState.sort;
  if (cat) cat.addEventListener('change', () => { txViewState.category = cat.value; renderTxTable(); });
  if (type) type.addEventListener('change', () => { txViewState.type = type.value; renderTxTable(); });
  if (search) search.addEventListener('input', () => { txViewState.query = search.value; renderTxTable(); });
  if (sort) sort.addEventListener('change', () => { txViewState.sort = sort.value; renderTxTable(); });
  renderTxTable();

  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const date = document.getElementById('tx-date').value;
      const desc = document.getElementById('tx-desc').value.trim();
      const category = document.getElementById('tx-cat').value;
      const type = document.getElementById('tx-type').value;
      const amount = Number(document.getElementById('tx-amount').value);
      const msg = document.getElementById('tx-form-msg');
      if (!date || !desc || !amount || amount <= 0) {
        msg.textContent = 'Lengkapi semua kolom dengan jumlah lebih dari Rp0.';
        return;
      }
      const monthId = date.slice(0, 7);
      const targetMonth = MONTHS.some((m) => m.id === monthId) ? monthId : appState.month;
      addTransaction(targetMonth, { date, desc, category, type, amount });
      msg.textContent = `✓ “${desc}” (${rupiah(amount)}) ditambahkan ke ${monthById(targetMonth).label}. Total dashboard ikut berubah.`;
      form.reset();
      document.getElementById('tx-date').value = `${appState.month}-28`;
      renderTxTable();
    });
  }
}

/* ---------- Anggaran ---------- */

export function anggaranView() {
  const txs = monthTransactions(appState.month);
  const byCat = spentByCategory(txs);
  const limits = activeLimits();
  const totalLimit = Object.values(limits).reduce((s, v) => s + v, 0);
  const totalSpent = totalsOf(txs).spent;

  const items = BUDGETS.map((b) => {
    const spent = byCat[b.category] || 0;
    const limit = limits[b.category];
    const status = budgetStatus(spent, limit);
    const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
    const cat = categoryById(b.category);
    const badge = status === 'over'
      ? '<span class="badge-over">Lewat limit</span>'
      : status === 'near'
        ? '<span class="badge-near">Hampir habis</span>'
        : '<span class="badge-ok">Aman</span>';
    const remain = limit - spent;
    return `<div class="budget-item">
      <div class="budget-head">
        <span class="name"><span class="icon">${cat.icon}</span>${cat.label}${badge}</span>
        <span class="figures"><b>${rupiah(spent)}</b> dari ${rupiah(limit)} · sisa ${remain >= 0 ? rupiah(remain) : '−' + rupiah(Math.abs(remain))}</span>
      </div>
      <div class="progress"><i class="${status}" style="width:${pct}%"></i></div>
      <div class="progress-row"><span>Terpakai ${pct}%</span><span>Limit bulanan</span></div>
      <div class="edit-row">
        <label for="limit-${b.category}">Ubah limit:</label>
        <input type="number" id="limit-${b.category}" min="0" step="50000" value="${limit}">
        <button class="small ghost" data-limit-for="${b.category}">Simpan Limit</button>
        <span class="limit-msg" id="limit-msg-${b.category}"></span>
      </div>
    </div>`;
  }).join('');

  return `
    <h1>Anggaran — ${esc(monthById(appState.month).label)}</h1>
    <p class="subtitle">Amplop bulanan per kategori. Bilah berubah warna saat pemakaian mendekati atau melewati limit — ubah limitnya kapan saja.</p>
    <div class="grid grid-2-1">
      <div class="card">
        <h2>Amplop Anggaran</h2>
        <p class="hint">Total limit ${rupiah(totalLimit)} · terpakai ${rupiah(totalSpent)} (${Math.round((totalSpent / totalLimit) * 100)}%).</p>
        ${items}
      </div>
      <div class="grid" style="gap:16px">
        <div class="card">
          <h2>Cara Kerja Amplop</h2>
          <p class="hint">Setiap kategori punya satu amplop uang untuk sebulan.</p>
          <p style="font-size:14px">🟢 <b>Aman</b> — di bawah 80% limit.<br>
          🟡 <b>Hampir habis</b> — 80–99% limit, waktunya menahan belanja.<br>
          🔴 <b>Lewat limit</b> — 100% atau lebih, pindahkan dari amplop lain atau tambah limit.</p>
          <p style="font-size:14px">Bulan ini <b>${BUDGETS.filter((b) => budgetStatus(byCat[b.category] || 0, limits[b.category]) === 'over').length} kategori lewat limit</b> dan <b>${BUDGETS.filter((b) => budgetStatus(byCat[b.category] || 0, limits[b.category]) === 'near').length} hampir habis</b>. Yang paling boros: <b>Belanja Harian</b> (${rupiah(byCat.belanja || 0)}).</p>
        </div>
        <div class="card">
          <h2>Aturan Keluarga</h2>
          <p style="font-size:14px;margin:0">• Belanja harian di pasar tiap Selasa &amp; Sabtu.<br>
          • Makan di luar maksimal 2 kali seminggu.<br>
          • Sisa amplop tiap akhir bulan masuk Dana Darurat.<br>
          • Limit boleh diubah, tapi harus disepakati berdua.</p>
        </div>
      </div>
    </div>`;
}

/** Mengikat tombol simpan limit di halaman anggaran. */
export function bindAnggaran() {
  document.querySelectorAll('[data-limit-for]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-limit-for');
      const input = document.getElementById(`limit-${cat}`);
      const msg = document.getElementById(`limit-msg-${cat}`);
      const value = Number(input.value);
      if (!input.value || value < 0) {
        msg.textContent = 'Masukkan limit Rp0 atau lebih.';
        return;
      }
      setLimit(cat, value);
      // Render ulang dulu (membangun ulang DOM), lalu tulis pesan ke simpul baru.
      renderPage('#/anggaran');
      const freshMsg = document.getElementById(`limit-msg-${cat}`);
      if (freshMsg) freshMsg.textContent = `✓ Limit ${categoryById(cat).label} diubah menjadi ${rupiah(value)}.`;
    });
  });
}

/* ---------- Tujuan Menabung ---------- */

export function tujuanView() {
  const goals = activeGoals();
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalMonthly = goals.reduce((s, g) => s + g.monthly, 0);

  const cards = goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const done = g.saved >= g.target;
    const remain = Math.max(0, g.target - g.saved);
    const monthsLeft = remain > 0 ? Math.ceil(remain / g.monthly) : 0;
    return `<div class="card goal-card">
      <div class="goal-top"><span class="name">${done ? '🎉 ' : ''}${esc(g.name)}</span><span class="pct">${pct}%</span></div>
      <p class="note">${esc(g.note)}</p>
      <div class="progress"><i class="ok" style="width:${pct}%"></i></div>
      <div class="goal-figures">
        <span>Terkumpul <b>${rupiah(g.saved)}</b></span>
        <span>Target <b>${rupiah(g.target)}</b></span>
      </div>
      <div class="goal-figures">
        <span>Sisa <b>${rupiah(remain)}</b></span>
        <span>${done ? 'Tercapai! 🎉' : `± ${monthsLeft} bulan lagi · ${rupiah(g.monthly)}/bulan`}</span>
      </div>
      <div class="goal-add">
        <input type="number" id="goal-${g.id}" min="1000" step="10000" placeholder="Jumlah (Rp)" aria-label="Jumlah tabungan untuk ${esc(g.name)}">
        <button class="small" data-goal-add="${g.id}">+ Tambah Tabungan</button>
        <span class="saved-note" id="goal-msg-${g.id}"></span>
      </div>
    </div>`;
  }).join('');

  return `
    <h1>Tujuan Menabung</h1>
    <p class="subtitle">Empat tujuan keluarga: total terkumpul <b>${rupiah(totalSaved)}</b> dari target <b>${rupiah(totalTarget)}</b> (${Math.round((totalSaved / totalTarget) * 100)}%), dengan setoran rutin <b>${rupiah(totalMonthly)} per bulan</b>.</p>
    <div class="grid grid-2">${cards}</div>
    <div class="card" style="margin-top:16px">
      <h2>Kenapa menabung di muka?</h2>
      <p style="font-size:14px;margin:0">Setoran tujuan dipotong di awal gajian, sebelum uang belanja dipakai. Dana Darurat jadi prioritas pertama karena melindungi keluarga saat penghasilan terganggu; DP Rumah disetor paling besar karena targetnya paling jauh. Setiap rupiah yang ditambahkan di halaman ini langsung memperbarui progres dan tersimpan di perangkat ini.</p>
    </div>`;
}

/** Mengikat tombol tambah tabungan di halaman tujuan. */
export function bindTujuan() {
  document.querySelectorAll('[data-goal-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-goal-add');
      const input = document.getElementById(`goal-${id}`);
      const msg = document.getElementById(`goal-msg-${id}`);
      const value = Number(input.value);
      if (!input.value || value <= 0) {
        msg.textContent = 'Masukkan jumlah lebih dari Rp0.';
        return;
      }
      addToGoal(id, value);
      const goal = activeGoals().find((g) => g.id === id);
      const label = goal.name;
      const saved = goal.saved;
      input.value = '';
      // Render ulang dulu (membangun ulang DOM), lalu tulis pesan ke simpul baru.
      renderPage('#/tujuan');
      const freshMsg = document.getElementById(`goal-msg-${id}`);
      if (freshMsg) freshMsg.textContent = `✓ ${rupiah(value)} ditambahkan. Saldo ${label} kini ${rupiah(saved)}.`;
    });
  });
}

/* ---------- Tagihan Rutin ---------- */

export function tagihanView() {
  const bills = activeBills();
  const month = monthById(appState.month);
  const paid = bills.filter((b) => b.paid);
  const unpaid = bills.filter((b) => !b.paid);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const total = paidTotal + unpaidTotal;

  const icons = { listrik: '⚡', air: '💧', internet: '🌐', bpjs: '🏥', spp: '🎒', motor: '🛵' };
  const rows = bills.slice().sort((a, b) => a.due - b.due).map((b) => {
    const status = b.paid
      ? '<span class="status-pill paid">Lunas</span>'
      : '<span class="status-pill unpaid">Belum bayar</span>';
    const btn = b.paid
      ? `<button class="small ghost" data-bill="${b.id}" data-paid="false">Batalkan Lunas</button>`
      : `<button class="small" data-bill="${b.id}" data-paid="true">Tandai Lunas</button>`;
    return `<div class="bill-row ${b.paid ? '' : 'unpaid'}">
      <div class="bill-icon">${icons[b.id] || '🧾'}</div>
      <div class="bill-info">
        <div class="name">${esc(b.name)} ${status}</div>
        <div class="meta">${esc(b.note)}</div>
      </div>
      <div class="bill-due">Jatuh tempo<br><b>tgl ${b.due} ${month.label}</b></div>
      <div class="bill-amount">${rupiah(b.amount)}</div>
      ${btn}
    </div>`;
  }).join('');

  return `
    <h1>Tagihan Rutin — ${esc(month.label)}</h1>
    <p class="subtitle">Enam tagihan tetap keluarga setiap bulan. Tandai lunas begitu dibayar — total di bawah ikut berubah.</p>
    <div class="grid grid-3">
      <div class="card summary-card"><div class="label">Total Tagihan</div><div class="amount">${rupiah(total)}</div><div class="sub">${bills.length} tagihan rutin</div></div>
      <div class="card summary-card income"><div class="label">Sudah Dibayar</div><div class="amount">${rupiah(paidTotal)}</div><div class="sub">${paid.length} dari ${bills.length} tagihan lunas</div></div>
      <div class="card summary-card spent"><div class="label">Belum Dibayar</div><div class="amount">${rupiah(unpaidTotal)}</div><div class="sub">${unpaid.length} tagihan menunggu</div></div>
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Daftar Tagihan</h2>
      <p class="hint">Diurutkan berdasarkan tanggal jatuh tempo. Tagihan yang belum dibayar diberi latar merah muda.</p>
      ${rows}
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Tips Anti Telat</h2>
      <p style="font-size:14px;margin:0">Semua tagihan dijadwalkan autodebet tanggal 1–5, kecuali Cicilan Motor yang dibayar manual tanggal 20. Denda telat listrik dan internet bisa mencapai Rp25.000 per bulan — lebih mahal dari segelas kopi, jadi tandai lunas segera setelah membayar.</p>
    </div>`;
}

/** Mengikat tombol tandai lunas / batalkan lunas di halaman tagihan. */
export function bindTagihan() {
  document.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setBillPaid(btn.getAttribute('data-bill'), btn.getAttribute('data-paid') === 'true');
      renderPage('#/tagihan');
    });
  });
}

/* ---------- Laporan ---------- */

export function laporanView() {
  const nov = monthById('2026-11');
  const okt = monthById('2026-10');
  const novTx = monthTransactions('2026-11');
  const oktTx = monthTransactions('2026-10');
  const novTotals = totalsOf(novTx);
  const oktTotals = totalsOf(oktTx);
  const novCat = spentByCategory(novTx);
  const oktCat = spentByCategory(oktTx);

  const pctChange = (a, b) => (b === 0 ? 0 : Math.round(((a - b) / b) * 100));
  const rows = CATEGORIES.map((c) => {
    const n = novCat[c.id] || 0;
    const o = oktCat[c.id] || 0;
    const d = pctChange(n, o);
    const cls = d > 0 ? 'up' : 'down';
    const sign = d > 0 ? '+' : '';
    return `<tr>
      <td><span class="cat-chip">${c.icon} ${c.label}</span></td>
      <td class="num">${rupiah(o)}</td><td class="num">${rupiah(n)}</td>
      <td class="num"><span class="kpi-delta ${cls}">${sign}${d}%</span></td>
    </tr>`;
  }).join('');

  const topNov = CATEGORIES
    .map((c) => ({ ...c, value: novCat[c.id] || 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);
  const topList = topNov.map((c, i) => `<li><span class="swatch" style="background:${c.color}"></span>${i + 1}. ${c.label}<span class="amt">${rupiah(c.value)} (${Math.round((c.value / novTotals.spent) * 100)}%)</span></li>`).join('');

  const limits = activeLimits();
  const overCount = BUDGETS.filter((b) => (novCat[b.category] || 0) >= limits[b.category]).length;
  const saveRateNov = Math.round((novTotals.remaining / novTotals.income) * 100);
  const saveRateOkt = Math.round((oktTotals.remaining / oktTotals.income) * 100);
  const biggestJump = CATEGORIES
    .map((c) => ({ label: c.label, d: pctChange(novCat[c.id] || 0, oktCat[c.id] || 0) }))
    .sort((a, b) => b.d - a.d)[0];

  const insights = [
    `<div class="insight"><b>Tabungan naik.</b> Sisa uang November ${rupiah(novTotals.remaining)} (${saveRateNov}% dari pemasukan), naik dari ${saveRateOkt}% di Oktober — karena belanja Oktober tertahan servis AC yang sudah selesai.</div>`,
    `<div class="insight warn"><b>Kenaikan terbesar: ${esc(biggestJump.label)} (${biggestJump.d > 0 ? '+' : ''}${biggestJump.d}%).</b> Periksa apakah kenaikan ini sekali saja atau jadi pola baru bulan depan.</div>`,
    overCount > 0
      ? `<div class="insight bad"><b>${overCount} kategori lewat limit.</b> Belanja Harian dan Tagihan melewati amplopnya — pertimbangkan menaikkan limit atau memindahkan sisa dari amplop Hiburan dan Lainnya.</div>`
      : '<div class="insight"><b>Semua anggaran aman.</b> Tidak ada kategori yang melewati limit bulan ini.</div>',
  ].join('');

  return `
    <h1>Laporan — Oktober vs November 2026</h1>
    <p class="subtitle">Perbandingan dua bulan terakhir: ke mana uang pergi, apa yang berubah, dan apa yang sebaiknya dilakukan bulan depan.</p>
    <div class="grid grid-2">
      <div class="card">
        <h2>Perbandingan per Kategori</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>Kategori</th><th class="num">Oktober</th><th class="num">November</th><th class="num">Perubahan</th></tr></thead>
          <tbody>${rows}
            <tr><td><b>Total Pengeluaran</b></td><td class="num"><b>${rupiah(oktTotals.spent)}</b></td><td class="num"><b>${rupiah(novTotals.spent)}</b></td><td class="num"><b><span class="kpi-delta ${novTotals.spent > oktTotals.spent ? 'up' : 'down'}">${pctChange(novTotals.spent, oktTotals.spent) > 0 ? '+' : ''}${pctChange(novTotals.spent, oktTotals.spent)}%</span></b></td></tr>
            <tr><td><b>Total Pemasukan</b></td><td class="num"><b>${rupiah(oktTotals.income)}</b></td><td class="num"><b>${rupiah(novTotals.income)}</b></td><td class="num"><b><span class="kpi-delta ${novTotals.income > oktTotals.income ? 'down' : 'up'}">${pctChange(novTotals.income, oktTotals.income) > 0 ? '+' : ''}${pctChange(novTotals.income, oktTotals.income)}%</span></b></td></tr>
            <tr><td><b>Sisa Uang</b></td><td class="num"><b>${rupiah(oktTotals.remaining)}</b></td><td class="num"><b>${rupiah(novTotals.remaining)}</b></td><td class="num"><b><span class="kpi-delta ${novTotals.remaining > oktTotals.remaining ? 'down' : 'up'}">${pctChange(novTotals.remaining, oktTotals.remaining) > 0 ? '+' : ''}${pctChange(novTotals.remaining, oktTotals.remaining)}%</span></b></td></tr>
          </tbody>
        </table></div>
      </div>
      <div class="grid" style="gap:16px">
        <div class="card">
          <h2>3 Pengeluaran Terbesar November</h2>
          <ul class="legend">${topList}</ul>
          <p class="hint" style="margin:12px 0 0">Ketiganya menyerap <b>${Math.round(((topNov[0].value + topNov[1].value + topNov[2].value) / novTotals.spent) * 100)}%</b> dari seluruh pengeluaran bulan ini.</p>
        </div>
        <div class="card">
          <h2>Ringkasan untuk Dicetak</h2>
          <div class="kpi-row">
            <div class="kpi"><div class="kpi-label">Pemasukan Nov</div><div class="kpi-value">${rupiah(novTotals.income)}</div></div>
            <div class="kpi"><div class="kpi-label">Pengeluaran Nov</div><div class="kpi-value">${rupiah(novTotals.spent)}</div></div>
            <div class="kpi"><div class="kpi-label">Sisa Nov</div><div class="kpi-value">${rupiah(novTotals.remaining)}</div></div>
          </div>
          <p class="hint" style="margin:12px 0">Keluarga Santoso · November 2026 · ${novTx.length} transaksi tercatat.</p>
          <button class="ghost" id="print-btn">🖨️ Cetak Laporan</button>
        </div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Yang Bisa Dipetik</h2>
      ${insights}
    </div>`;
}

/** Mengikat tombol cetak di halaman laporan. */
export function bindLaporan() {
  const btn = document.getElementById('print-btn');
  if (btn) btn.addEventListener('click', () => window.print());
}

/* ---------- Dispatcher ---------- */

const ROUTES = {
  '#/': { title: 'Dashboard', render: dashboardView, bind: null },
  '#/transaksi': { title: 'Transaksi', render: transaksiView, bind: bindTransaksi },
  '#/anggaran': { title: 'Anggaran', render: anggaranView, bind: bindAnggaran },
  '#/tujuan': { title: 'Tujuan Menabung', render: tujuanView, bind: bindTujuan },
  '#/tagihan': { title: 'Tagihan Rutin', render: tagihanView, bind: bindTagihan },
  '#/laporan': { title: 'Laporan', render: laporanView, bind: bindLaporan },
};

/** Merender satu rute ke dalam elemen #app dan mengikat kontrolnya. */
export function renderPage(hash) {
  const route = ROUTES[hash] || ROUTES['#/'];
  const root = document.getElementById('app');
  if (!root) return;
  root.innerHTML = route.render();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === hash || (hash === '#/' && a.getAttribute('href') === '#/'));
  });
  if (route.bind) route.bind();
  window.scrollTo(0, 0);
}
