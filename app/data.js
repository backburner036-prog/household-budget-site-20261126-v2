// Angka contoh "Rumah Tangga Hemat" v2 — keluarga 4 orang di kota besar,
// November 2026. Semua nilai dalam rupiah dan bisa diubah lewat kalkulator
// atau tracker; tidak ada angka hasil hitung yang ditulis di file ini.

export const HOUSEHOLD = {
  name: 'Keluarga 4 orang',
  month: 'November 2026',
  members: '2 dewasa + 2 anak',
};

export const CATEGORIES = [
  { id: 'hunian',     label: 'Hunian',                  color: '#0b6e46', group: 'kebutuhan' },
  { id: 'makanan',    label: 'Makanan & dapur',         color: '#1d4ed8', group: 'kebutuhan' },
  { id: 'transport',  label: 'Transport',               color: '#6d28d9', group: 'kebutuhan' },
  { id: 'tagihan',    label: 'Tagihan & langganan',     color: '#047857', group: 'kebutuhan' },
  { id: 'pendidikan', label: 'Pendidikan anak',         color: '#b45309', group: 'kebutuhan' },
  { id: 'hiburan',    label: 'Hiburan & makan di luar', color: '#be123c', group: 'keinginan' },
  { id: 'kesehatan',  label: 'Kesehatan',               color: '#0369a1', group: 'kebutuhan' },
  { id: 'lainnya',    label: 'Lain-lain',               color: '#475569', group: 'keinginan' },
];

// Kelompok acuan 50/30/20: kebutuhan ≤50%, keinginan ≤30%, tabungan 20%.
export const RULE = { kebutuhan: 0.5, keinginan: 0.3, tabungan: 0.2 };
export const TARGET_SAVE_RATE = 0.2;

export const DEFAULT_INCOME = [
  { id: 'gaji',      label: 'Gaji pokok',            amount: 10000000 },
  { id: 'sampingan', label: 'Penghasilan sampingan', amount: 2500000 },
];

export const DEFAULT_EXPENSES = {
  hunian: 3000000,
  makanan: 2800000,
  transport: 1200000,
  tagihan: 900000,
  pendidikan: 1000000,
  hiburan: 600000,
  kesehatan: 400000,
  lainnya: 500000,
};

// 12 transaksi contoh November 2026 (masuk + keluar).
export const DEFAULT_TRANSACTIONS = [
  { id: 'x01', date: '2026-11-02', desc: 'Gaji November',             category: null,         type: 'masuk', amount: 10000000 },
  { id: 'x02', date: '2026-11-02', desc: 'Sewa rumah bulanan',        category: 'hunian',     type: 'keluar', amount: 2200000 },
  { id: 'x03', date: '2026-11-03', desc: 'Belanja pasar mingguan',    category: 'makanan',    type: 'keluar', amount: 650000 },
  { id: 'x04', date: '2026-11-05', desc: 'Listrik + air',             category: 'hunian',     type: 'keluar', amount: 480000 },
  { id: 'x05', date: '2026-11-06', desc: 'Freelance desain logo',     category: null,         type: 'masuk', amount: 1250000 },
  { id: 'x06', date: '2026-11-07', desc: 'BBM motor + mobil',         category: 'transport',  type: 'keluar', amount: 350000 },
  { id: 'x07', date: '2026-11-09', desc: 'SPP anak + les',            category: 'pendidikan', type: 'keluar', amount: 1000000 },
  { id: 'x08', date: '2026-11-10', desc: 'Internet + tagihan HP',     category: 'tagihan',    type: 'keluar', amount: 520000 },
  { id: 'x09', date: '2026-11-12', desc: 'Belanja pasar mingguan',    category: 'makanan',    type: 'keluar', amount: 610000 },
  { id: 'x10', date: '2026-11-14', desc: 'Makan malam keluarga',      category: 'hiburan',    type: 'keluar', amount: 285000 },
  { id: 'x11', date: '2026-11-16', desc: 'Jualan online (sampingan)', category: null,         type: 'masuk', amount: 1250000 },
  { id: 'x12', date: '2026-11-18', desc: 'Obat + vitamin',            category: 'kesehatan',  type: 'keluar', amount: 175000 },
];

export const DEFAULT_GOALS = [
  { id: 'darurat', name: 'Dana darurat 6 bulan',  target: 30000000, saved: 12500000, note: 'Pengaman kalau pemasukan berhenti — isi ini dulu sebelum yang lain.' },
  { id: 'rumah',   name: 'DP rumah',              target: 75000000, saved: 18000000, note: 'Target 3 tahun dengan setoran rutin Rp 1,5 jt per bulan.' },
  { id: 'liburan', name: 'Liburan keluarga',      target: 8000000,  saved: 5200000,  note: 'Liburan akhir tahun — kurang Rp 2,8 jt lagi.' },
];

// 8 tips hemat; total potensi Rp 1.150.000/bulan bila semua diterapkan.
export const TIPS = [
  { id: 'masak',     title: 'Masak di rumah 5 hari seminggu',          desc: 'Ganti 2× makan di luar dengan masak sendiri — penghematan paling besar untuk keluarga.', save: 400000 },
  { id: 'pasar',     title: 'Belanja mingguan di pasar tradisional',    desc: 'Sayur, buah, dan lauk di pasar pagi rata-rata 20–30% lebih murah daripada supermarket.', save: 250000 },
  { id: 'langganan', title: 'Audit langganan yang tidak dipakai',       desc: 'Streaming, aplikasi, dan membership yang jarang dibuka — cek tagihan 3 bulan terakhir.', save: 150000 },
  { id: 'listrik',   title: 'Matikan AC 1 jam lebih awal tiap malam',   desc: 'Ditambah ganti lampu ke LED dan cabut charger yang menganggur.', save: 100000 },
  { id: 'ojek',      title: 'Gabungkan perjalanan ojek dalam satu rute', desc: 'Satu perjalanan pulang-pergi untuk dua keperluan, bukan dua perjalanan terpisah.', save: 90000 },
  { id: 'promo',     title: 'Beli kebutuhan pokok saat promo bulanan',  desc: 'Beras, minyak, dan sabun dibeli saat diskon — stok 1 bulan, bukan menimbun.', save: 60000 },
  { id: 'bekal',     title: 'Bawa bekal minum dari rumah',              desc: 'Satu botol isi ulang per orang per hari menggantikan air kemasan.', save: 50000 },
  { id: 'tunda',     title: 'Tunda belanja impulsif 48 jam',            desc: 'Masukkan ke keranjang, tunggu 2 hari; yang masih diinginkan baru dibeli.', save: 50000 },
];

export const fmtRp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
export const fmtPct = (n) => (Math.round(n * 1000) / 10).toLocaleString('id-ID') + '%';
export const categoryName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || 'Pemasukan';
