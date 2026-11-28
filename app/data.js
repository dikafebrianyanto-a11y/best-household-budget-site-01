// data.js — Semua data "Dompet Keluarga" tinggal di sini.
// Keluarga Santoso (Jakarta): ayah Budi, ibu Sari, dua anak. Angka dalam Rupiah.
// Bulan aktif: November 2026, dengan Oktober 2026 sebagai pembanding.

/** Daftar kategori pengeluaran beserta warna dan ikonnya. */
export const CATEGORIES = [
  { id: 'belanja',   label: 'Belanja Harian',  color: '#2e7d5b', icon: '🛒' },
  { id: 'makan',     label: 'Makan di Luar',   color: '#d96c3f', icon: '🍽️' },
  { id: 'transport', label: 'Transport',       color: '#3a6ea5', icon: '🛵' },
  { id: 'tagihan',   label: 'Tagihan',         color: '#7a5fb5', icon: '🧾' },
  { id: 'pendidikan',label: 'Pendidikan',      color: '#b5892e', icon: '🎒' },
  { id: 'hiburan',   label: 'Hiburan',         color: '#c94f7c', icon: '🎬' },
  { id: 'kesehatan', label: 'Kesehatan',       color: '#3f9d8f', icon: '💊' },
  { id: 'lainnya',   label: 'Lainnya',         color: '#8a7f70', icon: '📦' },
];

/** Mencari definisi kategori berdasarkan id; jatuh ke Lainnya bila tidak dikenal. */
export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

/** Satu transaksi: tanggal ISO, keterangan, kategori, jenis, jumlah (Rp). */
export const MONTHS = [
  {
    id: '2026-11',
    label: 'November 2026',
    transactions: [
      { date: '2026-11-01', desc: 'Gaji Budi Santoso', category: 'lainnya', type: 'masuk', amount: 12500000 },
      { date: '2026-11-01', desc: 'Gaji Sari Santoso', category: 'lainnya', type: 'masuk', amount: 7000000 },
      { date: '2026-11-01', desc: 'Belanja pasar minggu pertama', category: 'belanja', type: 'keluar', amount: 485000 },
      { date: '2026-11-02', desc: 'Bensin motor', category: 'transport', type: 'keluar', amount: 45000 },
      { date: '2026-11-02', desc: 'Makan siang keluarga di luar', category: 'makan', type: 'keluar', amount: 185000 },
      { date: '2026-11-03', desc: 'SPP Sekolah Andi', category: 'pendidikan', type: 'keluar', amount: 1200000 },
      { date: '2026-11-03', desc: 'Token listrik', category: 'tagihan', type: 'keluar', amount: 350000 },
      { date: '2026-11-04', desc: 'Sayur dan buah di pasar', category: 'belanja', type: 'keluar', amount: 210000 },
      { date: '2026-11-05', desc: 'Internet IndiHome', category: 'tagihan', type: 'keluar', amount: 350000 },
      { date: '2026-11-05', desc: 'Jualan kue online', category: 'lainnya', type: 'masuk', amount: 1500000 },
      { date: '2026-11-05', desc: 'Kopi dan jajan sore', category: 'makan', type: 'keluar', amount: 65000 },
      { date: '2026-11-06', desc: 'Parkir dan tol', category: 'transport', type: 'keluar', amount: 85000 },
      { date: '2026-11-07', desc: 'Belanja mingguan supermarket', category: 'belanja', type: 'keluar', amount: 720000 },
      { date: '2026-11-07', desc: 'Nonton bioskop bersama', category: 'hiburan', type: 'keluar', amount: 240000 },
      { date: '2026-11-08', desc: 'Les piano anak', category: 'pendidikan', type: 'keluar', amount: 450000 },
      { date: '2026-11-09', desc: 'Bensin mobil', category: 'transport', type: 'keluar', amount: 300000 },
      { date: '2026-11-10', desc: 'Listrik PLN', category: 'tagihan', type: 'keluar', amount: 650000 },
      { date: '2026-11-10', desc: 'Obat dan vitamin', category: 'kesehatan', type: 'keluar', amount: 185000 },
      { date: '2026-11-11', desc: 'Belanja pasar', category: 'belanja', type: 'keluar', amount: 395000 },
      { date: '2026-11-12', desc: 'Ojek online', category: 'transport', type: 'keluar', amount: 120000 },
      { date: '2026-11-13', desc: 'Makan malam di restoran', category: 'makan', type: 'keluar', amount: 320000 },
      { date: '2026-11-14', desc: 'Buku dan alat tulis', category: 'pendidikan', type: 'keluar', amount: 275000 },
      { date: '2026-11-15', desc: 'Air PDAM', category: 'tagihan', type: 'keluar', amount: 180000 },
      { date: '2026-11-15', desc: 'Belanja bulanan', category: 'belanja', type: 'keluar', amount: 1150000 },
      { date: '2026-11-16', desc: 'Servis motor', category: 'transport', type: 'keluar', amount: 280000 },
      { date: '2026-11-17', desc: 'Donasi dan sedekah', category: 'lainnya', type: 'keluar', amount: 150000 },
      { date: '2026-11-18', desc: 'Belanja pasar', category: 'belanja', type: 'keluar', amount: 340000 },
      { date: '2026-11-19', desc: 'Langganan streaming film', category: 'hiburan', type: 'keluar', amount: 89000 },
      { date: '2026-11-20', desc: 'Cicilan motor', category: 'tagihan', type: 'keluar', amount: 950000 },
      { date: '2026-11-21', desc: 'Makan siang kantor', category: 'makan', type: 'keluar', amount: 95000 },
      { date: '2026-11-21', desc: 'Belanja pasar', category: 'belanja', type: 'keluar', amount: 410000 },
      { date: '2026-11-22', desc: 'Periksa gigi anak', category: 'kesehatan', type: 'keluar', amount: 350000 },
      { date: '2026-11-23', desc: 'Bensin motor', category: 'transport', type: 'keluar', amount: 50000 },
      { date: '2026-11-24', desc: 'Belanja mingguan', category: 'belanja', type: 'keluar', amount: 685000 },
      { date: '2026-11-25', desc: 'Kado ulang tahun', category: 'lainnya', type: 'keluar', amount: 250000 },
      { date: '2026-11-25', desc: 'Makan di luar', category: 'makan', type: 'keluar', amount: 210000 },
      { date: '2026-11-26', desc: 'Les renang anak', category: 'pendidikan', type: 'keluar', amount: 300000 },
      { date: '2026-11-27', desc: 'Belanja pasar', category: 'belanja', type: 'keluar', amount: 375000 },
      { date: '2026-11-28', desc: 'BPJS Kesehatan', category: 'tagihan', type: 'keluar', amount: 280000 },
      { date: '2026-11-28', desc: 'Mainan anak', category: 'hiburan', type: 'keluar', amount: 175000 },
      { date: '2026-11-29', desc: 'Ojek dan parkir', category: 'transport', type: 'keluar', amount: 95000 },
      { date: '2026-11-30', desc: 'Belanja akhir bulan', category: 'belanja', type: 'keluar', amount: 520000 },
    ],
  },
  {
    id: '2026-10',
    label: 'Oktober 2026',
    transactions: [
      { date: '2026-10-01', desc: 'Gaji Budi Santoso', category: 'lainnya', type: 'masuk', amount: 12500000 },
      { date: '2026-10-01', desc: 'Gaji Sari Santoso', category: 'lainnya', type: 'masuk', amount: 7000000 },
      { date: '2026-10-03', desc: 'Belanja pasar', category: 'belanja', type: 'keluar', amount: 480000 },
      { date: '2026-10-05', desc: 'Jualan kue online', category: 'lainnya', type: 'masuk', amount: 1000000 },
      { date: '2026-10-06', desc: 'Makan di luar', category: 'makan', type: 'keluar', amount: 240000 },
      { date: '2026-10-08', desc: 'Bensin mobil', category: 'transport', type: 'keluar', amount: 300000 },
      { date: '2026-10-10', desc: 'Listrik PLN', category: 'tagihan', type: 'keluar', amount: 620000 },
      { date: '2026-10-12', desc: 'Belanja mingguan supermarket', category: 'belanja', type: 'keluar', amount: 690000 },
      { date: '2026-10-14', desc: 'SPP Sekolah Andi', category: 'pendidikan', type: 'keluar', amount: 1200000 },
      { date: '2026-10-15', desc: 'Internet IndiHome', category: 'tagihan', type: 'keluar', amount: 350000 },
      { date: '2026-10-17', desc: 'Servis AC', category: 'lainnya', type: 'keluar', amount: 450000 },
      { date: '2026-10-19', desc: 'Belanja bulanan', category: 'belanja', type: 'keluar', amount: 1050000 },
      { date: '2026-10-20', desc: 'Cicilan motor', category: 'tagihan', type: 'keluar', amount: 950000 },
      { date: '2026-10-21', desc: 'Les piano anak', category: 'pendidikan', type: 'keluar', amount: 450000 },
      { date: '2026-10-22', desc: 'Obat dan vitamin', category: 'kesehatan', type: 'keluar', amount: 220000 },
      { date: '2026-10-24', desc: 'Nonton bioskop', category: 'hiburan', type: 'keluar', amount: 200000 },
      { date: '2026-10-25', desc: 'Belanja pasar', category: 'belanja', type: 'keluar', amount: 390000 },
      { date: '2026-10-26', desc: 'Ojek online', category: 'transport', type: 'keluar', amount: 140000 },
      { date: '2026-10-27', desc: 'Air PDAM', category: 'tagihan', type: 'keluar', amount: 175000 },
      { date: '2026-10-28', desc: 'BPJS Kesehatan', category: 'tagihan', type: 'keluar', amount: 280000 },
      { date: '2026-10-29', desc: 'Langganan streaming film', category: 'hiburan', type: 'keluar', amount: 89000 },
      { date: '2026-10-30', desc: 'Belanja mingguan', category: 'belanja', type: 'keluar', amount: 720000 },
      { date: '2026-10-31', desc: 'Tol dan parkir', category: 'transport', type: 'keluar', amount: 90000 },
    ],
  },
];

/** Ringkasan arus kas lima bulan terakhir untuk grafik batang di dashboard. */
export const CASH_FLOW = [
  { month: 'Jul', income: 20000000, spent: 12800000 },
  { month: 'Agu', income: 20500000, spent: 13900000 },
  { month: 'Sep', income: 21000000, spent: 14200000 },
  { month: 'Okt', income: 20500000, spent: 9234000 },
  { month: 'Nov', income: 21000000, spent: 13564000 },
];

/** Amplop anggaran bulanan per kategori (limit dalam Rupiah). */
export const BUDGETS = [
  { category: 'belanja',    limit: 4000000 },
  { category: 'makan',      limit: 1500000 },
  { category: 'transport',  limit: 1800000 },
  { category: 'tagihan',    limit: 2500000 },
  { category: 'pendidikan', limit: 2200000 },
  { category: 'hiburan',    limit: 800000 },
  { category: 'kesehatan',  limit: 700000 },
  { category: 'lainnya',    limit: 1000000 },
];

/** Tujuan menabung keluarga. */
export const GOALS = [
  { id: 'darurat',  name: 'Dana Darurat',     target: 30000000,  saved: 18500000, monthly: 1500000, note: 'Cadangan 3 bulan pengeluaran pokok' },
  { id: 'liburan',  name: 'Liburan Keluarga', target: 12000000,  saved: 7200000,  monthly: 1000000, note: 'Liburan ke Yogyakarta, Juni 2027' },
  { id: 'rumah',    name: 'DP Rumah',         target: 100000000, saved: 42000000, monthly: 3000000, note: 'Target DP 20% rumah di Bekasi' },
  { id: 'laptop',   name: 'Laptop Anak',      target: 9000000,   saved: 5400000,  monthly: 500000,  note: 'Untuk Andi masuk SMP tahun depan' },
];

/** Tagihan rutin bulanan. */
export const BILLS = [
  { id: 'listrik',  name: 'Listrik PLN',      amount: 650000,  due: 10, paid: true,  note: 'Daya 2.200 VA' },
  { id: 'air',      name: 'Air PDAM',         amount: 180000,  due: 15, paid: true,  note: 'Pemakaian rata-rata 18 m³' },
  { id: 'internet', name: 'Internet IndiHome',amount: 350000,  due: 5,  paid: true,  note: 'Paket 50 Mbps' },
  { id: 'bpjs',     name: 'BPJS Kesehatan',   amount: 280000,  due: 10, paid: true,  note: '4 anggota keluarga' },
  { id: 'spp',      name: 'SPP Sekolah',      amount: 1200000, due: 1,  paid: true,  note: 'Andi, kelas 5 SD' },
  { id: 'motor',    name: 'Cicilan Motor',    amount: 950000,  due: 20, paid: false, note: 'Sisa 8 kali angsuran' },
];

/** Mengambil data bulan berdasarkan id; bulan pertama (November) jadi default. */
export function monthById(id) {
  return MONTHS.find((m) => m.id === id) || MONTHS[0];
}

/** Total pemasukan dan pengeluaran dari satu daftar transaksi. */
export function totalsOf(transactions) {
  let income = 0;
  let spent = 0;
  for (const t of transactions) {
    if (t.type === 'masuk') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, remaining: income - spent };
}

/** Total pengeluaran per kategori dari satu daftar transaksi. */
export function spentByCategory(transactions) {
  const map = {};
  for (const c of CATEGORIES) map[c.id] = 0;
  for (const t of transactions) {
    if (t.type === 'keluar') map[t.category] = (map[t.category] || 0) + t.amount;
  }
  return map;
}

/** Memformat angka menjadi Rupiah, contoh: Rp12.500.000 */
export function rupiah(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

/** Memformat tanggal ISO menjadi "1 Nov 2026". */
export function shortDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}
