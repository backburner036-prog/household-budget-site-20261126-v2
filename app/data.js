// Data contoh Rumah Tangga Hemat — angka keluarga Indonesia, November 2026.
// File ini hanya berisi data; semua logika ada di main.js dan views.js.
'use strict';

const RTH_DATA = {
  // Pemasukan bulanan: gaji + penghasilan sampingan.
  pemasukan: [
    { nama: 'Gaji bulanan', jumlah: 10000000 },
    { nama: 'Penghasilan sampingan', jumlah: 2500000 }
  ],

  // Delapan kategori pengeluaran bulanan. "golongan" dipakai untuk
  // perbandingan aturan 50/30/20: pokok = kebutuhan, gaya = keinginan.
  belanja: [
    { nama: 'Hunian', rincian: 'Sewa, listrik, air', jumlah: 3000000, golongan: 'pokok' },
    { nama: 'Makanan', rincian: 'Belanja dapur & pasar', jumlah: 2800000, golongan: 'pokok' },
    { nama: 'Transport', rincian: 'BBM, ojek, tol', jumlah: 1200000, golongan: 'pokok' },
    { nama: 'Tagihan', rincian: 'Internet, HP, langganan', jumlah: 900000, golongan: 'pokok' },
    { nama: 'Pendidikan', rincian: 'SPP & les anak', jumlah: 1000000, golongan: 'pokok' },
    { nama: 'Hiburan', rincian: 'Makan di luar & rekreasi', jumlah: 600000, golongan: 'gaya' },
    { nama: 'Kesehatan', rincian: 'Obat & berobat', jumlah: 400000, golongan: 'pokok' },
    { nama: 'Lain-lain', rincian: 'Keperluan tak terduga', jumlah: 500000, golongan: 'gaya' }
  ],

  // Target tabungan: 20% dari pemasukan.
  persenTabungan: 20,

  // Aturan acuan 50/30/20 (persen dari pemasukan).
  acuan: { pokok: 50, gaya: 30, tabungan: 20 },

  // Transaksi contoh bulan November 2026 (12 baris).
  // jenis: 'masuk' atau 'keluar'. tanggal dalam format ISO.
  transaksi: [
    { tanggal: '2026-11-01', keterangan: 'Gaji bulan November', kategori: 'Gaji', jumlah: 10000000, jenis: 'masuk' },
    { tanggal: '2026-11-02', keterangan: 'Sewa rumah bulan November', kategori: 'Hunian', jumlah: 3000000, jenis: 'keluar' },
    { tanggal: '2026-11-03', keterangan: 'Belanja pasar mingguan', kategori: 'Makanan', jumlah: 450000, jenis: 'keluar' },
    { tanggal: '2026-11-05', keterangan: 'Order sampingan selesai', kategori: 'Gaji', jumlah: 2500000, jenis: 'masuk' },
    { tanggal: '2026-11-06', keterangan: 'Isi BBM motor & mobil', kategori: 'Transport', jumlah: 300000, jenis: 'keluar' },
    { tanggal: '2026-11-08', keterangan: 'Bayar listrik & air', kategori: 'Hunian', jumlah: 350000, jenis: 'keluar' },
    { tanggal: '2026-11-10', keterangan: 'SPP anak bulan November', kategori: 'Pendidikan', jumlah: 1000000, jenis: 'keluar' },
    { tanggal: '2026-11-12', keterangan: 'Paket internet rumah', kategori: 'Tagihan', jumlah: 300000, jenis: 'keluar' },
    { tanggal: '2026-11-15', keterangan: 'Makan malam keluarga di luar', kategori: 'Hiburan', jumlah: 180000, jenis: 'keluar' },
    { tanggal: '2026-11-18', keterangan: 'Beli obat & vitamin', kategori: 'Kesehatan', jumlah: 120000, jenis: 'keluar' },
    { tanggal: '2026-11-20', keterangan: 'Ojek online seminggu', kategori: 'Transport', jumlah: 150000, jenis: 'keluar' },
    { tanggal: '2026-11-22', keterangan: 'Langganan streaming bulanan', kategori: 'Tagihan', jumlah: 99000, jenis: 'keluar' }
  ],

  // Tiga target tabungan keluarga. setoranDefault = setoran bulanan awal
  // yang dipakai simulasi "kapan tercapai" di halaman Target Tabungan.
  target: [
    { nama: 'Dana darurat', tujuan: 30000000, terkumpul: 12500000, setoranDefault: 500000, catatan: 'Cadangan 3 bulan pengeluaran pokok' },
    { nama: 'DP rumah', tujuan: 75000000, terkumpul: 18000000, setoranDefault: 1000000, catatan: 'Uang muka rumah pertama keluarga' },
    { nama: 'Liburan keluarga', tujuan: 8000000, terkumpul: 5200000, setoranDefault: 500000, catatan: 'Liburan akhir tahun ke pantai' }
  ],

  // Delapan tips hemat. Total potensi: Rp 1.150.000/bulan.
  tips: [
    { id: 'masak', judul: 'Masak di rumah 5 hari seminggu', hemat: 300000, detail: 'Ganti 5 kali makan di luar dengan masakan rumah.' },
    { id: 'bekal', judul: 'Bawa bekal kerja & sekolah', hemat: 150000, detail: 'Bekal harian lebih murah daripada jajan di kantin.' },
    { id: 'luar', judul: 'Batasi makan di luar 2 kali sebulan', hemat: 200000, detail: 'Jadikan makan di luar acara khusus, bukan kebiasaan.' },
    { id: 'listrik', judul: 'Hemat listrik & air', hemat: 120000, detail: 'Matikan lampu siang hari, cabut colokan tak terpakai.' },
    { id: 'umum', judul: 'Naik transportasi umum 3 hari seminggu', hemat: 150000, detail: 'Ganti ojek harian dengan bus atau kereta di hari tertentu.' },
    { id: 'langganan', judul: 'Audit semua langganan bulanan', hemat: 100000, detail: 'Berhentikan langganan yang tidak dipakai sebulan terakhir.' },
    { id: 'grosir', judul: 'Belanja grosir & manfaatkan promo', hemat: 80000, detail: 'Beli kebutuhan pokok sekaligus saat ada diskon.' },
    { id: 'kopi', judul: 'Seduh kopi sendiri di rumah', hemat: 50000, detail: 'Satu gelas kopi kafe setara seminggu kopi rumahan.' }
  ]
};
