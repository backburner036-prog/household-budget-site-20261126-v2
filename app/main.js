// Rumah Tangga Hemat — state, router hash, dan wiring semua kontrol.
// Data awal disalin dari RTH_DATA supaya perubahan pengguna tidak merusak contoh.
'use strict';

// Salinan dalam dari struktur data contoh (JSON cukup: hanya angka & teks).
function salinContoh(obj) {
  return JSON.parse(JSON.stringify(obj));
}

const RTH_STATE = {
  pemasukan: salinContoh(RTH_DATA.pemasukan),
  belanja: salinContoh(RTH_DATA.belanja),
  transaksi: salinContoh(RTH_DATA.transaksi),
  target: salinContoh(RTH_DATA.target),
  setoran: [0, 0, 0],
  tipsDipilih: new Set(),
  saringKategori: ''
};

const wadah = document.getElementById('wadah');

// Baca angka dari input; kosong atau tidak valid dihitung 0.
function bacaAngka(el) {
  const n = Number(el && el.value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/* ---------- Kalkulator ---------- */

function hitungUlangKalkulator() {
  const masuk = RTH_STATE.pemasukan.reduce((s, p) => s + p.jumlah, 0);
  const keluar = RTH_STATE.belanja.reduce((s, b) => s + b.jumlah, 0);
  const sisa = masuk - keluar;
  const targetTabung = masuk * RTH_DATA.persenTabungan / 100;
  const persenSisa = masuk ? (sisa / masuk * 100) : 0;

  const el = id => document.getElementById(id);
  if (el('hit-total-masuk')) el('hit-total-masuk').textContent = rupiah(masuk);
  if (el('hit-total-keluar')) el('hit-total-keluar').textContent = rupiah(keluar);
  if (el('hit-sisa')) el('hit-sisa').textContent = rupiah(sisa);
  if (el('hit-persen-tabung')) el('hit-persen-tabung').textContent = persenSisa.toFixed(1).replace('.', ',') + '%';
  if (el('hit-target-tabung')) el('hit-target-tabung').textContent = rupiah(targetTabung);

  const status = el('hit-status');
  if (status) {
    if (sisa < 0) {
      status.className = 'status status-bahaya';
      status.textContent = 'Defisit! Pengeluaran melebihi pemasukan sebesar ' + rupiah(-sisa) + '. Kurangi pengeluaran di bawah.';
    } else if (sisa >= targetTabung) {
      status.className = 'status status-baik';
      status.textContent = 'Surplus sehat — sisa ' + rupiah(sisa) + ' sudah mencapai target tabungan ' + RTH_DATA.persenTabungan + '%.';
    } else {
      status.className = 'status status-waspada';
      status.textContent = 'Sisa ' + rupiah(sisa) + ' masih di bawah target tabungan ' + rupiah(targetTabung) + ' — kurang ' + rupiah(targetTabung - sisa) + '.';
    }
  }

  const banding = el('hit-banding');
  if (banding) {
    const pokok = RTH_STATE.belanja.filter(b => b.golongan === 'pokok').reduce((s, b) => s + b.jumlah, 0);
    const gaya = RTH_STATE.belanja.filter(b => b.golongan === 'gaya').reduce((s, b) => s + b.jumlah, 0);
    banding.innerHTML =
      '<p>Kebutuhan: <strong>' + (masuk ? (pokok / masuk * 100).toFixed(1).replace('.', ',') : '0') + '%</strong> (acuan 50%)</p>' +
      '<p>Keinginan: <strong>' + (masuk ? (gaya / masuk * 100).toFixed(1).replace('.', ',') : '0') + '%</strong> (acuan 30%)</p>' +
      '<p>Tabungan: <strong>' + persenSisa.toFixed(1).replace('.', ',') + '%</strong> (acuan 20%)</p>';
  }

  const saranEl = el('hit-saran');
  if (saranEl) {
    const kurang = targetTabung - sisa;
    if (kurang > 0) {
      const hasil = RTH_TAMPIL.hitungSaran(RTH_STATE, kurang);
      const daftar = hasil.saran.map(s => '<li>Kurangi <strong>' + s.nama + '</strong> sebesar ' + rupiah(s.potong) + '</li>').join('');
      saranEl.innerHTML = '<div class="saran"><strong>Saran hemat otomatis:</strong><ul>' + daftar + '</ul>' +
        (hasil.tersisa > 0 ? '<p>Masih kurang ' + rupiah(hasil.tersisa) + ' — coba naikkan pemasukan atau potong kategori lain.</p>' : '<p>Dengan pemotongan ini target tabungan tercapai.</p>') + '</div>';
    } else {
      saranEl.innerHTML = '';
    }
  }
}

function pasangKalkulator() {
  RTH_STATE.pemasukan.forEach((p, i) => {
    const input = document.getElementById('msk-' + i);
    if (input) input.addEventListener('input', () => { p.jumlah = bacaAngka(input); hitungUlangKalkulator(); });
  });
  RTH_STATE.belanja.forEach((b, i) => {
    const input = document.getElementById('blj-' + i);
    if (input) input.addEventListener('input', () => { b.jumlah = bacaAngka(input); hitungUlangKalkulator(); });
  });
  const reset = document.getElementById('btn-reset-contoh');
  if (reset) reset.addEventListener('click', () => {
    RTH_STATE.pemasukan = salinContoh(RTH_DATA.pemasukan);
    RTH_STATE.belanja = salinContoh(RTH_DATA.belanja);
    tampilRute('kalkulator');
  });
  const terapkan = document.getElementById('btn-terapkan-saran');
  if (terapkan) terapkan.addEventListener('click', () => {
    const masuk = RTH_STATE.pemasukan.reduce((s, p) => s + p.jumlah, 0);
    const keluar = RTH_STATE.belanja.reduce((s, b) => s + b.jumlah, 0);
    const kurang = masuk * RTH_DATA.persenTabungan / 100 - (masuk - keluar);
    if (kurang <= 0) return;
    const hasil = RTH_TAMPIL.hitungSaran(RTH_STATE, kurang);
    for (const s of hasil.saran) {
      const item = RTH_STATE.belanja.find(b => b.nama === s.nama);
      if (item) item.jumlah = Math.max(item.jumlah - s.potong, 0);
    }
    tampilRute('kalkulator');
  });
  hitungUlangKalkulator();
}

/* ---------- Tracker ---------- */

function pasangTracker() {
  const form = document.getElementById('form-trx');
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const jumlah = bacaAngka(document.getElementById('trx-jumlah'));
    const keterangan = document.getElementById('trx-keterangan').value.trim();
    if (jumlah <= 0 || !keterangan) return;
    RTH_STATE.transaksi.push({
      tanggal: document.getElementById('trx-tanggal').value || '2026-11-26',
      keterangan,
      kategori: document.getElementById('trx-kategori').value,
      jumlah,
      jenis: document.getElementById('trx-jenis').value
    });
    RTH_STATE.transaksi.sort((a, b) => a.tanggal < b.tanggal ? -1 : 1);
    tampilRute('tracker');
  });
  const saring = document.getElementById('trx-saring');
  if (saring) saring.addEventListener('change', () => {
    RTH_STATE.saringKategori = saring.value;
    tampilRute('tracker');
  });
  document.querySelectorAll('.btn-hapus').forEach(btn => {
    btn.addEventListener('click', () => {
      RTH_STATE.transaksi.splice(Number(btn.dataset.idx), 1);
      tampilRute('tracker');
    });
  });
}

/* ---------- Tabungan ---------- */

function pasangTabungan() {
  document.querySelectorAll('.btn-setor').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.idx);
      const input = document.getElementById('setor-' + i);
      const tambah = bacaAngka(input);
      if (tambah <= 0) return;
      RTH_STATE.setoran[i] = (RTH_STATE.setoran[i] || 0) + tambah;
      tampilRute('tabungan');
    });
  });
  document.querySelectorAll('.btn-simulasi').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.idx);
      const setoranBulan = bacaAngka(document.getElementById('sim-' + i));
      const hasil = document.getElementById('sim-hasil-' + i);
      if (hasil) hasil.textContent = RTH_TAMPIL.teksSimulasi(RTH_STATE.target[i], RTH_STATE.setoran[i] || 0, setoranBulan);
    });
  });
  // Isi hasil simulasi awal untuk tiap target, memakai setoran default data.
  RTH_STATE.target.forEach((g, i) => {
    const hasil = document.getElementById('sim-hasil-' + i);
    if (hasil) hasil.textContent = RTH_TAMPIL.teksSimulasi(g, RTH_STATE.setoran[i] || 0, g.setoranDefault || 500000);
  });
}

/* ---------- Tips ---------- */

function hitungTotalTips() {
  let total = 0;
  for (const t of RTH_DATA.tips) if (RTH_STATE.tipsDipilih.has(t.id)) total += t.hemat;
  const el = document.getElementById('tips-total-terpilih');
  if (el) el.textContent = rupiah(total);
  return total;
}

function pasangTips() {
  document.querySelectorAll('.cek-tip').forEach(cek => {
    cek.addEventListener('change', () => {
      if (cek.checked) RTH_STATE.tipsDipilih.add(cek.dataset.id);
      else RTH_STATE.tipsDipilih.delete(cek.dataset.id);
      hitungTotalTips();
    });
  });
  hitungTotalTips();
  const terapkan = document.getElementById('btn-terapkan-tips');
  if (terapkan) terapkan.addEventListener('click', () => {
    const total = hitungTotalTips();
    const pesan = document.getElementById('tips-pesan');
    if (total <= 0) {
      if (pesan) pesan.textContent = 'Centang dulu minimal satu tips.';
      return;
    }
    // Terapkan penghematan ke kalkulator: potong Hiburan, Lain-lain,
    // lalu Makanan, secukupnya dari total tips yang dicentang.
    let perlu = total;
    for (const nama of ['Hiburan', 'Lain-lain', 'Makanan']) {
      if (perlu <= 0) break;
      const item = RTH_STATE.belanja.find(b => b.nama === nama);
      if (!item) continue;
      const potong = Math.min(item.jumlah, perlu);
      item.jumlah -= potong;
      perlu -= potong;
    }
    if (pesan) pesan.textContent = 'Tips diterapkan: pengeluaran dipotong ' + rupiah(total - perlu) + '. Lihat hasilnya di Kalkulator Anggaran.';
  });
}

/* ---------- Router ---------- */

const RUTE = {
  '': () => RTH_TAMPIL.tampilDashboard(RTH_STATE),
  'kalkulator': () => RTH_TAMPIL.tampilKalkulator(RTH_STATE),
  'tracker': () => RTH_TAMPIL.tampilTracker(RTH_STATE, RTH_STATE.saringKategori),
  'tabungan': () => RTH_TAMPIL.tampilTabungan(RTH_STATE),
  'tips': () => RTH_TAMPIL.tampilTips(RTH_STATE)
};

function tampilRute(rute) {
  const render = RUTE[rute] || RUTE[''];
  wadah.innerHTML = render();
  document.querySelectorAll('.navigasi a').forEach(a => {
    a.classList.toggle('aktif', (a.dataset.rute || '') === rute);
  });
  if (rute === 'kalkulator') pasangKalkulator();
  else if (rute === 'tracker') pasangTracker();
  else if (rute === 'tabungan') pasangTabungan();
  else if (rute === 'tips') pasangTips();
  window.scrollTo(0, 0);
}

function ruteAktif() {
  return (window.location.hash || '#/').replace(/^#\/?/, '').split('?')[0];
}

window.addEventListener('hashchange', () => tampilRute(ruteAktif()));
tampilRute(ruteAktif());
