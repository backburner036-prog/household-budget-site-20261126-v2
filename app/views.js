// Render halaman Rumah Tangga Hemat — tiap fungsi mengembalikan string HTML
// untuk satu rute. Semua angka diambil dari RTH_STATE (main.js).
'use strict';

/* ---------- pembantu tampilan ---------- */

// Format angka menjadi "Rp 12.500.000".
function rupiah(nilai) {
  return 'Rp ' + Math.round(nilai).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Donut SVG dari daftar {nama, jumlah, warna}. Mengembalikan string SVG.
function donatSVG(bagian) {
  const total = bagian.reduce((s, b) => s + b.jumlah, 0) || 1;
  const R = 80;
  const LINGKAR = 2 * Math.PI * R;
  let mulai = 0;
  let busur = '';
  for (const b of bagian) {
    const porsi = b.jumlah / total;
    const panjang = Math.max(porsi * LINGKAR - 3, 1);
    busur += '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + b.warna +
      '" stroke-width="34" stroke-dasharray="' + panjang.toFixed(1) + ' ' +
      (LINGKAR - panjang).toFixed(1) + '" stroke-dashoffset="' + (-mulai * LINGKAR).toFixed(1) + '"/>';
    mulai += porsi;
  }
  return '<svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="Diagram lingkaran pengeluaran">' +
    busur +
    '<text x="100" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="#1c1917">Total</text>' +
    '<text x="100" y="118" text-anchor="middle" font-size="13" fill="#57534e">' + rupiah(total) + '</text></svg>';
}

const WARNA_KATEGORI = ['#0f766e', '#f59e0b', '#0369a1', '#7c3aed', '#db2777', '#65a30d', '#ea580c', '#78716c'];

function barisKategori(item, i, total) {
  const persen = total ? (item.jumlah / total * 100) : 0;
  return '<tr><td><span class="titik" style="background:' + WARNA_KATEGORI[i % WARNA_KATEGORI.length] + '"></span> ' +
    item.nama + ' <span style="color:#57534e">(' + item.rincian + ')</span></td>' +
    '<td class="angka">' + rupiah(item.jumlah) + '</td>' +
    '<td class="angka">' + persen.toFixed(1).replace('.', ',') + '%</td></tr>';
}

/* ---------- Dashboard ---------- */

function tampilDashboard(st) {
  const masuk = st.pemasukan.reduce((s, p) => s + p.jumlah, 0);
  const keluar = st.belanja.reduce((s, b) => s + b.jumlah, 0);
  const sisa = masuk - keluar;
  const targetTabung = masuk * RTH_DATA.persenTabungan / 100;
  const gap = targetTabung - sisa;
  const pokok = st.belanja.filter(b => b.golongan === 'pokok').reduce((s, b) => s + b.jumlah, 0);
  const gaya = st.belanja.filter(b => b.golongan === 'gaya').reduce((s, b) => s + b.jumlah, 0);

  const bagian = st.belanja.map((b, i) => ({ nama: b.nama, jumlah: b.jumlah, warna: WARNA_KATEGORI[i % WARNA_KATEGORI.length] }));
  const legenda = bagian.map(b =>
    '<li><span class="titik" style="background:' + b.warna + '"></span>' + b.nama +
    ' — <strong>' + rupiah(b.jumlah) + '</strong></li>').join('');

  const tigaTerakhir = st.transaksi.slice(-3).reverse().map(t =>
    '<tr><td>' + t.tanggal + '</td><td>' + t.keterangan + '</td>' +
    '<td><span class="lencana ' + (t.jenis === 'masuk' ? 'lencana-masuk' : 'lencana-keluar') + '">' +
    (t.jenis === 'masuk' ? 'Masuk' : 'Keluar') + '</span></td>' +
    '<td class="angka">' + rupiah(t.jumlah) + '</td></tr>').join('');

  const statusTabung = gap <= 0
    ? '<div class="status status-baik">Target tabungan ' + RTH_DATA.persenTabungan + '% tercapai — sisa ' + rupiah(sisa) + ' sudah di atas target ' + rupiah(targetTabung) + '.</div>'
    : '<div class="status status-waspada">Target tabungan ' + RTH_DATA.persenTabungan + '% (' + rupiah(targetTabung) + ') belum tercapai — kurang ' + rupiah(gap) + '. Coba saran hemat di Kalkulator Anggaran.</div>';

  return '<h1 class="judul-halaman">Dashboard Anggaran Keluarga</h1>' +
    '<p class="subjudul">Ringkasan keuangan bulan November 2026 — semua angka contoh dan bisa diubah.</p>' +
    '<div class="grid-ringkas">' +
    '<div class="kartu-ringkas"><div class="label">Pemasukan / bulan</div><div class="angka angka-hijau">' + rupiah(masuk) + '</div><div class="catatan">Gaji + sampingan</div></div>' +
    '<div class="kartu-ringkas"><div class="label">Pengeluaran / bulan</div><div class="angka angka-merah">' + rupiah(keluar) + '</div><div class="catatan">8 kategori</div></div>' +
    '<div class="kartu-ringkas"><div class="label">Sisa / bulan</div><div class="angka">' + rupiah(sisa) + '</div><div class="catatan">' + (sisa / masuk * 100).toFixed(1).replace('.', ',') + '% dari pemasukan</div></div>' +
    '<div class="kartu-ringkas"><div class="label">Target tabungan ' + RTH_DATA.persenTabungan + '%</div><div class="angka">' + rupiah(targetTabung) + '</div><div class="catatan">' + (gap <= 0 ? 'Tercapai' : 'Kurang ' + rupiah(gap)) + '</div></div>' +
    '</div>' +
    '<div class="dua-kolom">' +
    '<section class="kartu"><h2>Pengeluaran per kategori</h2>' +
    '<div class="donat-bungkus">' + donatSVG(bagian) + '<ul class="legenda">' + legenda + '</ul></div></section>' +
    '<section class="kartu"><h2>Aturan 50/30/20</h2>' +
    '<p>Kebutuhan (pokok) <strong>' + rupiah(pokok) + '</strong> — ' + (pokok / masuk * 100).toFixed(1).replace('.', ',') + '% dari pemasukan, acuan 50%.</p>' +
    '<div class="bilah-luar"><div class="bilah-dalam" style="width:' + Math.min(pokok / masuk * 100, 100) + '%"></div></div>' +
    '<p>Keinginan (gaya) <strong>' + rupiah(gaya) + '</strong> — ' + (gaya / masuk * 100).toFixed(1).replace('.', ',') + '%, acuan 30%.</p>' +
    '<div class="bilah-luar"><div class="bilah-dalam kuning" style="width:' + Math.min(gaya / masuk * 100, 100) + '%"></div></div>' +
    '<p>Tabungan (sisa) <strong>' + rupiah(sisa) + '</strong> — ' + (sisa / masuk * 100).toFixed(1).replace('.', ',') + '%, acuan 20%.</p>' +
    '<div class="bilah-luar"><div class="bilah-dalam" style="width:' + Math.min(sisa / masuk * 100, 100) + '%"></div></div>' +
    statusTabung + '</section>' +
    '</div>' +
    '<section class="kartu"><h2>3 transaksi terakhir</h2>' +
    '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Tipe</th><th class="angka">Jumlah</th></tr></thead>' +
    '<tbody>' + tigaTerakhir + '</tbody></table>' +
    '<p><a href="#/tracker">Lihat semua transaksi di Tracker →</a></p></section>';
}

/* ---------- Kalkulator ---------- */

function tampilKalkulator(st) {
  const masukHtml = st.pemasukan.map((p, i) =>
    '<label for="msk-' + i + '">' + p.nama + ' (Rp/bulan)</label>' +
    '<input type="number" id="msk-' + i + '" min="0" step="50000" value="' + p.jumlah + '">').join('');
  const belanjaHtml = st.belanja.map((b, i) =>
    '<label for="blj-' + i + '">' + b.nama + ' — ' + b.rincian + ' (Rp/bulan)</label>' +
    '<input type="number" id="blj-' + i + '" min="0" step="50000" value="' + b.jumlah + '">').join('');

  return '<h1 class="judul-halaman">Kalkulator Anggaran</h1>' +
    '<p class="subjudul">Ubah angka di bawah — total, sisa, dan saran hemat dihitung ulang seketika.</p>' +
    '<div class="dua-kolom">' +
    '<section class="kartu"><h2>Pemasukan</h2>' + masukHtml +
    '<h2 style="margin-top:20px">Pengeluaran</h2>' + belanjaHtml +
    '<button class="tombol tombol-sekunder" id="btn-reset-contoh" type="button">Reset ke contoh</button></section>' +
    '<section class="kartu"><h2>Hasil hitungan</h2>' +
    '<table><tbody>' +
    '<tr><td>Total pemasukan</td><td class="angka" id="hit-total-masuk">—</td></tr>' +
    '<tr><td>Total pengeluaran</td><td class="angka" id="hit-total-keluar">—</td></tr>' +
    '<tr class="total"><td>Sisa per bulan</td><td class="angka" id="hit-sisa">—</td></tr>' +
    '<tr><td>Tabungan dari sisa</td><td class="angka" id="hit-persen-tabung">—</td></tr>' +
    '<tr><td>Target tabungan ' + RTH_DATA.persenTabungan + '%</td><td class="angka" id="hit-target-tabung">—</td></tr>' +
    '</tbody></table>' +
    '<div id="hit-status"></div>' +
    '<h3 style="margin-top:18px">Banding 50/30/20</h3>' +
    '<div id="hit-banding"></div>' +
    '<div id="hit-saran"></div>' +
    '<button class="tombol" id="btn-terapkan-saran" type="button">Terapkan saran hemat</button>' +
    '</section></div>';
}

// Hitung saran pemotongan saat sisa di bawah target tabungan.
// Prioritas potong: Hiburan, Lain-lain, lalu Makanan — secukupnya saja.
function hitungSaran(st, kurang) {
  const urutan = ['Hiburan', 'Lain-lain', 'Makanan'];
  const saran = [];
  let perlu = kurang;
  for (const nama of urutan) {
    if (perlu <= 0) break;
    const item = st.belanja.find(b => b.nama === nama);
    if (!item || item.jumlah <= 0) continue;
    const potong = Math.min(item.jumlah, perlu);
    saran.push({ nama, potong });
    perlu -= potong;
  }
  return { saran, tersisa: perlu };
}

/* ---------- Tracker ---------- */

function tampilTracker(st, saring) {
  const daftar = st.transaksi.filter(t => !saring || t.kategori === saring);
  const masuk = st.transaksi.filter(t => t.jenis === 'masuk').reduce((s, t) => s + t.jumlah, 0);
  const keluar = st.transaksi.filter(t => t.jenis === 'keluar').reduce((s, t) => s + t.jumlah, 0);
  const opsiKategori = ['Semua', ...new Set(st.transaksi.map(t => t.kategori))]
    .map(k => '<option value="' + (k === 'Semua' ? '' : k) + '"' + (saring === k || (k === 'Semua' && !saring) ? ' selected' : '') + '>' + k + '</option>').join('');

  const baris = daftar.map(t => {
    const idx = st.transaksi.indexOf(t);
    return '<tr><td>' + t.tanggal + '</td><td>' + t.keterangan + '</td><td>' + t.kategori + '</td>' +
      '<td><span class="lencana ' + (t.jenis === 'masuk' ? 'lencana-masuk' : 'lencana-keluar') + '">' +
      (t.jenis === 'masuk' ? 'Masuk' : 'Keluar') + '</span></td>' +
      '<td class="angka">' + rupiah(t.jumlah) + '</td>' +
      '<td><button class="tombol tombol-kecil btn-hapus" type="button" data-idx="' + idx + '">Hapus</button></td></tr>';
  }).join('');

  return '<h1 class="judul-halaman">Tracker Pengeluaran</h1>' +
    '<p class="subjudul">Catat setiap pemasukan dan pengeluaran November 2026. Transaksi baru ikut mengubah angka Dashboard.</p>' +
    '<div class="grid-ringkas">' +
    '<div class="kartu-ringkas"><div class="label">Total masuk</div><div class="angka angka-hijau" id="trx-masuk">' + rupiah(masuk) + '</div></div>' +
    '<div class="kartu-ringkas"><div class="label">Total keluar</div><div class="angka angka-merah" id="trx-keluar">' + rupiah(keluar) + '</div></div>' +
    '<div class="kartu-ringkas"><div class="label">Saldo bulan ini</div><div class="angka" id="trx-saldo">' + rupiah(masuk - keluar) + '</div></div>' +
    '<div class="kartu-ringkas"><div class="label">Jumlah transaksi</div><div class="angka">' + st.transaksi.length + '</div><div class="catatan">Ditampilkan: ' + daftar.length + '</div></div>' +
    '</div>' +
    '<div class="dua-kolom">' +
    '<section class="kartu"><h2>Tambah transaksi</h2>' +
    '<form id="form-trx"><div class="form-baris">' +
    '<div><label for="trx-tanggal">Tanggal</label><input type="date" id="trx-tanggal" value="2026-11-26" required></div>' +
    '<div><label for="trx-jenis">Tipe</label><select id="trx-jenis"><option value="keluar">Keluar</option><option value="masuk">Masuk</option></select></div>' +
    '<div><label for="trx-keterangan">Keterangan</label><input type="text" id="trx-keterangan" placeholder="cth. Belanja pasar" required></div>' +
    '<div><label for="trx-jumlah">Jumlah (Rp)</label><input type="number" id="trx-jumlah" min="0" step="1000" placeholder="100000" required></div>' +
    '</div><label for="trx-kategori">Kategori</label>' +
    '<select id="trx-kategori">' + st.belanja.map(b => '<option>' + b.nama + '</option>').join('') + '<option>Gaji</option></select>' +
    '<button class="tombol" type="submit">Tambah transaksi</button></form></section>' +
    '<section class="kartu"><h2>Daftar transaksi</h2>' +
    '<div class="pilihan-filter"><label for="trx-saring" style="margin:0">Saring kategori:</label>' +
    '<select id="trx-saring">' + opsiKategori + '</select></div>' +
    '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Tipe</th><th class="angka">Jumlah</th><th></th></tr></thead>' +
    '<tbody id="trx-badan">' + baris + '</tbody></table></section>' +
    '</div>';
}

/* ---------- Target Tabungan ---------- */

function tampilTabungan(st) {
  const kartu = st.target.map((g, i) => {
    const terkumpul = g.terkumpul + (st.setoran[i] || 0);
    const persen = Math.min(terkumpul / g.tujuan * 100, 100);
    const kurang = Math.max(g.tujuan - terkumpul, 0);
    return '<section class="kartu"><h2>' + g.nama + '</h2>' +
      '<p>' + g.catatan + '</p>' +
      '<p><strong>' + rupiah(terkumpul) + '</strong> dari <strong>' + rupiah(g.tujuan) + '</strong> — ' +
      persen.toFixed(1).replace('.', ',') + '% tercapai, kurang ' + rupiah(kurang) + '.</p>' +
      '<div class="bilah-luar"><div class="bilah-dalam" style="width:' + persen + '%"></div></div>' +
      '<div class="bilah-baris"><span>Terkumpul</span><span>Target</span></div>' +
      '<label for="setor-' + i + '">Tambah setoran (Rp)</label>' +
      '<input type="number" id="setor-' + i + '" min="0" step="50000" placeholder="500000">' +
      '<button class="tombol btn-setor" type="button" data-idx="' + i + '">Tambah ke tabungan</button>' +
      '<label for="sim-' + i + '" style="margin-top:18px">Simulasi: setoran per bulan (Rp)</label>' +
      '<input type="number" id="sim-' + i + '" min="0" step="50000" value="' + (g.setoranDefault || 500000) + '">' +
      '<button class="tombol tombol-sekunder btn-simulasi" type="button" data-idx="' + i + '">Hitung kapan tercapai</button>' +
      '<p id="sim-hasil-' + i + '" class="status status-baik" style="margin-top:12px"></p>' +
      '</section>';
  }).join('');

  return '<h1 class="judul-halaman">Target Tabungan</h1>' +
    '<p class="subjudul">Tiga target keluarga — tambah setoran untuk melihat progres naik, atau simulasikan setoran bulanan.</p>' +
    '<div class="tiga-kolom">' + kartu + '</div>';
}

// Hitung bulan sampai target tercapai dari setoran bulanan.
// Mengembalikan teks hasil, memakai tanggal awal 26 November 2026.
function teksSimulasi(goal, tambahan, setoranBulan) {
  const terkumpul = goal.terkumpul + tambahan;
  const kurang = goal.tujuan - terkumpul;
  if (kurang <= 0) return 'Target ' + goal.nama + ' sudah tercapai!';
  if (!setoranBulan || setoranBulan <= 0) return 'Isi setoran per bulan lebih dari Rp 0 untuk menghitung.';
  const bulan = Math.ceil(kurang / setoranBulan);
  const selesai = new Date(2026, 10, 26);
  selesai.setMonth(selesai.getMonth() + bulan);
  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return 'Dengan setoran ' + rupiah(setoranBulan) + '/bulan, target ' + goal.nama +
    ' tercapai dalam ' + bulan + ' bulan — sekitar ' + namaBulan[selesai.getMonth()] + ' ' + selesai.getFullYear() + '.';
}

/* ---------- Tips Hemat ---------- */

function tampilTips(st) {
  const totalSemua = RTH_DATA.tips.reduce((s, t) => s + t.hemat, 0);
  const item = RTH_DATA.tips.map(t => {
    const aktif = st.tipsDipilih.has(t.id);
    return '<li><input type="checkbox" class="cek-tip" id="tip-' + t.id + '" data-id="' + t.id + '"' + (aktif ? ' checked' : '') + '>' +
      '<label for="tip-' + t.id + '" style="margin:0;flex:1"><span class="judul-tip">' + t.judul + '</span><br>' +
      '<span class="detail-tip">' + t.detail + '</span></label>' +
      '<span class="hemat-tip">' + rupiah(t.hemat) + '/bln</span></li>';
  }).join('');

  return '<h1 class="judul-halaman">Tips Hemat</h1>' +
    '<p class="subjudul">Delapan kebiasaan kecil yang bila dijumlahkan menghemat sampai ' + rupiah(totalSemua) + ' per bulan. Centang yang mau kamu jalankan.</p>' +
    '<section class="kartu"><h2>Potensi hemat total: ' + rupiah(totalSemua) + '/bulan</h2>' +
    '<p>Yang kamu centang: <span class="total-potensi" id="tips-total-terpilih">Rp 0</span> per bulan.</p>' +
    '<ul class="daftar-tips">' + item + '</ul>' +
    '<button class="tombol" id="btn-terapkan-tips" type="button">Terapkan tips tercentang ke Kalkulator</button>' +
    '<p id="tips-pesan" style="margin-top:12px"></p></section>';
}

const RTH_TAMPIL = {
  tampilDashboard,
  tampilKalkulator,
  tampilTracker,
  tampilTabungan,
  tampilTips,
  hitungSaran,
  teksSimulasi
};
