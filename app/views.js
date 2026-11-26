// Render halaman dari state. Setiap fungsi mengembalikan string HTML;
// semua angka dihitung di sini dari data.js + perubahan pengguna.
import { CATEGORIES, RULE, TARGET_SAVE_RATE, TIPS, categoryName, fmtPct, fmtRp } from './data.js';

/** Ringkasan angka dari state: pemasukan, pengeluaran, sisa, kelompok 50/30/20. */
export function summarize(state) {
  const income = state.income.reduce((sum, row) => sum + row.amount, 0);
  let expenses = 0;
  const groups = { kebutuhan: 0, keinginan: 0 };
  for (const cat of CATEGORIES) {
    const value = state.expenses[cat.id] || 0;
    expenses += value;
    groups[cat.group] += value;
  }
  const remaining = income - expenses;
  return {
    income,
    expenses,
    remaining,
    groups,
    saveRate: income > 0 ? remaining / income : 0,
    saveTarget: Math.round(income * TARGET_SAVE_RATE),
  };
}

function statusPill(sum) {
  const gap = sum.saveTarget - sum.remaining;
  if (sum.remaining >= sum.saveTarget) {
    return '<span class="pill good">Target tabungan 20% tercapai</span>';
  }
  if (sum.remaining >= 0) {
    return `<span class="pill warn">Kurang ${fmtRp(gap)} lagi ke target 20%</span>`;
  }
  return `<span class="pill bad">Defisit ${fmtRp(-sum.remaining)} — pengeluaran melebihi pemasukan</span>`;
}

/** Donut chart SVG dari pembagian pengeluaran per kategori. */
export function donutChart(parts, size = 220) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const radius = 80;
  const cx = 110;
  const cy = 110;
  let angle = -Math.PI / 2;
  const slices = parts.map((p) => {
    const frac = p.value / total;
    const end = angle + frac * Math.PI * 2;
    const largeArc = frac > 0.5 ? 1 : 0;
    const x0 = cx + radius * Math.cos(angle);
    const y0 = cy + radius * Math.sin(angle);
    const x1 = cx + radius * Math.cos(end);
    const y1 = cy + radius * Math.sin(end);
    angle = end;
    if (frac <= 0) return '';
    if (frac >= 0.999) {
      return `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${p.color}" stroke-width="34"/>`;
    }
    return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${radius} ${radius} 0 ${largeArc} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${p.color}" stroke-width="34"/>`;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 220 220" role="img" aria-label="Donut chart pembagian pengeluaran per kategori">${slices}
    <text x="110" y="104" text-anchor="middle" font-size="15" fill="#5b6b60">Total/bulan</text>
    <text x="110" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#1a2e22">${fmtRp(total)}</text></svg>`;
}

function categoryBars(state, sum) {
  return CATEGORIES.map((cat) => {
    const value = state.expenses[cat.id] || 0;
    const pct = sum.income > 0 ? (value / sum.income) * 100 : 0;
    const level = pct > 25 ? 'over' : pct > 18 ? 'near' : '';
    return `<div class="bar-row"><span>${cat.label}</span>
      <div class="bar-track"><div class="bar-fill ${level}" style="width:${Math.min(100, pct * 2.5)}%"></div></div>
      <span class="bar-val">${fmtRp(value)} · ${fmtPct(pct / 100)}</span></div>`;
  }).join('');
}

function txRow(x) {
  const sign = x.type === 'masuk' ? '+' : '−';
  const tone = x.type === 'masuk' ? 'good' : 'bad';
  return `<tr><td>${x.date}</td><td>${x.desc}</td><td>${categoryName(x.category)}</td>
    <td class="num ${tone}">${sign} ${fmtRp(x.amount)}</td></tr>`;
}

function groupMeter(label, spent, limit, rate, accent) {
  const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
  return `<p style="margin-top:14px"><strong>${label}:</strong> ${fmtRp(spent)} (${fmtPct(rate)}) — batas ${fmtRp(limit)}</p>
    <div class="progress"><div style="width:${pct}%;${accent ? `background:${accent}` : ''}"></div></div>`;
}

export function renderDashboard(state) {
  const sum = summarize(state);
  const parts = CATEGORIES.map((c) => ({ label: c.label, value: state.expenses[c.id] || 0, color: c.color }));
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map(txRow)
    .join('');
  return `
  <h2>Dashboard Anggaran — November 2026</h2>
  <p class="sub">Ringkasan keluarga 4 orang bulan ini. Semua angka dihitung dari yang Anda isi di kalkulator &amp; tracker.</p>
  <div class="grid cards">
    <div class="card"><h3>Pemasukan</h3><div class="big good">${fmtRp(sum.income)}</div><div class="sub">per bulan · 2 sumber</div></div>
    <div class="card"><h3>Pengeluaran</h3><div class="big">${fmtRp(sum.expenses)}</div><div class="sub">per bulan · 8 kategori</div></div>
    <div class="card"><h3>Sisa (tabungan)</h3><div class="big ${sum.remaining >= 0 ? 'good' : 'bad'}">${fmtRp(sum.remaining)}</div><div class="sub">${fmtPct(sum.saveRate)} dari pemasukan</div></div>
    <div class="card"><h3>Target tabungan 20%</h3><div class="big">${fmtRp(sum.saveTarget)}</div><div class="sub">${statusPill(sum)}</div></div>
  </div>
  <div class="grid two" style="margin-top:16px">
    <div class="card">
      <h2 style="margin-top:0">Breakdown Pengeluaran</h2>
      <div class="donut-wrap">${donutChart(parts)}
        <ul class="legend">${parts.map((p) => `<li><span class="dot" style="background:${p.color}"></span>${p.label}<span class="amt">${fmtRp(p.value)}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="card">
      <h2 style="margin-top:0">Aturan 50 / 30 / 20</h2>
      <p>Kebutuhan ideal ≤50% pemasukan, keinginan ≤30%, tabungan 20%.</p>
      ${groupMeter('Kebutuhan', sum.groups.kebutuhan, sum.income * RULE.kebutuhan, sum.groups.kebutuhan / sum.income, '')}
      ${groupMeter('Keinginan', sum.groups.keinginan, sum.income * RULE.keinginan, sum.groups.keinginan / sum.income, '#be123c')}
      ${groupMeter('Tabungan', sum.remaining, sum.saveTarget, sum.saveRate, '#0b6e46')}
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2 style="margin-top:0">Per Kategori</h2>
    ${categoryBars(state, sum)}
  </div>
  <div class="card" style="margin-top:16px">
    <h2 style="margin-top:0">Transaksi Terakhir</h2>
    <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
    <tbody>${recent}</tbody></table>
    <p style="margin-top:12px"><a class="btn small" href="#/tracker">Lihat semua transaksi →</a>
    <a class="btn small" href="#/kalkulator">Ubah anggaran →</a></p>
  </div>`;
}

function suggestionBox(state, sum) {
  const gap = sum.saveTarget - sum.remaining;
  if (gap <= 0) {
    return `<div class="callout"><strong>Bagus!</strong> Sisa ${fmtRp(sum.remaining)} sudah mencapai target tabungan 20% (${fmtRp(sum.saveTarget)}). Pertahankan ritme ini.</div>`;
  }
  const cutFun = Math.min(gap, state.expenses.hiburan);
  const cutFood = Math.max(0, gap - cutFun);
  return `<div class="callout warn"><strong>Saran hemat:</strong> Anda kurang ${fmtRp(gap)} dari target tabungan 20%.
    Coba potong Hiburan &amp; makan di luar ${fmtRp(cutFun)} dan Makanan ${fmtRp(cutFood)}.
    <br><button class="btn small" id="apply-suggestion" type="button">Terapkan saran ini</button></div>`;
}

export function renderCalculator(state) {
  const sum = summarize(state);
  const incomeFields = state.income.map((src) => `
    <label for="inc-${src.id}">${src.label} (Rp/bulan)</label>
    <input type="number" id="inc-${src.id}" data-income="${src.id}" min="0" step="50000" value="${src.amount}">`).join('');
  const expenseFields = CATEGORIES.map((cat) => `
    <label for="exp-${cat.id}">${cat.label} (Rp/bulan)</label>
    <input type="number" id="exp-${cat.id}" data-expense="${cat.id}" min="0" step="50000" value="${state.expenses[cat.id] || 0}">`).join('');
  return `
  <h2>Kalkulator Anggaran Keluarga</h2>
  <p class="sub">Ubah angka di bawah — total, sisa, dan saran dihitung ulang seketika. Contoh awal: keluarga 4 orang, pemasukan Rp 12,5 jt/bulan.</p>
  <div class="grid calc">
    <div class="card">
      <h3 style="margin-top:0">Pemasukan</h3>${incomeFields}
      <h3 style="margin-top:18px">Pengeluaran per kategori</h3>${expenseFields}
      <p style="margin-top:16px"><button class="btn" id="reset-budget" type="button">Kembalikan ke angka contoh</button></p>
    </div>
    <div>
      <div class="card">
        <h3 style="margin-top:0">Hasil perhitungan</h3>
        <p>Total pemasukan<br><span class="big good" id="calc-income">${fmtRp(sum.income)}</span></p>
        <p>Total pengeluaran<br><span class="big" id="calc-expense">${fmtRp(sum.expenses)}</span></p>
        <p>Sisa untuk ditabung<br><span class="big ${sum.remaining >= 0 ? 'good' : 'bad'}" id="calc-remaining">${fmtRp(sum.remaining)}</span></p>
        <p>Persentase tabungan<br><span class="big" id="calc-rate">${fmtPct(sum.saveRate)}</span> <span class="sub">dari pemasukan</span></p>
        <p>Target tabungan 20%<br><span class="big">${fmtRp(sum.saveTarget)}</span></p>
        <div id="calc-suggestion">${suggestionBox(state, sum)}</div>
      </div>
      <div class="card" style="margin-top:16px">
        <h3 style="margin-top:0">Bandingkan dengan 50/30/20</h3>
        <p>Kebutuhan Anda <strong>${fmtPct(sum.groups.kebutuhan / sum.income)}</strong> (ideal ≤50%)</p>
        <p>Keinginan Anda <strong>${fmtPct(sum.groups.keinginan / sum.income)}</strong> (ideal ≤30%)</p>
        <p>Tabungan Anda <strong>${fmtPct(sum.saveRate)}</strong> (ideal 20%)</p>
        <p class="note">Bila kebutuhan di atas 50%, yang paling cepat terasa biasanya: masak di rumah, belanja pasar mingguan, dan audit langganan — lihat <a href="#/tips">Tips Hemat</a>.</p>
      </div>
    </div>
  </div>`;
}

export function renderTracker(state) {
  const tx = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  const masuk = tx.filter((x) => x.type === 'masuk').reduce((s, x) => s + x.amount, 0);
  const keluar = tx.filter((x) => x.type === 'keluar').reduce((s, x) => s + x.amount, 0);
  const opts = CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
  const rows = tx.map((x) => {
    const sign = x.type === 'masuk' ? '+' : '−';
    const tone = x.type === 'masuk' ? 'good' : 'bad';
    return `<tr><td>${x.date}</td><td>${x.desc}</td><td>${categoryName(x.category)}</td>
      <td class="num ${tone}">${sign} ${fmtRp(x.amount)}</td>
      <td><button class="btn small danger" data-del="${x.id}" type="button">Hapus</button></td></tr>`;
  }).join('');
  return `
  <h2>Tracker Pengeluaran — November 2026</h2>
  <p class="sub">Semua pemasukan dan pengeluaran bulan ini. Tambah transaksi baru dan total di bawah ikut berubah.</p>
  <div class="grid cards" style="grid-template-columns:repeat(3,1fr)">
    <div class="card"><h3>Total masuk</h3><div class="big good">${fmtRp(masuk)}</div></div>
    <div class="card"><h3>Total keluar</h3><div class="big">${fmtRp(keluar)}</div></div>
    <div class="card"><h3>Saldo tercatat</h3><div class="big ${masuk - keluar >= 0 ? 'good' : 'bad'}">${fmtRp(masuk - keluar)}</div></div>
  </div>
  <div class="grid calc" style="margin-top:16px">
    <div class="card">
      <h3 style="margin-top:0">Daftar transaksi (${tx.length})</h3>
      <label for="filter-cat">Filter kategori</label>
      <select id="filter-cat"><option value="">Semua kategori</option>${opts}<option value="__income">Pemasukan</option></select>
      <div style="overflow-x:auto;margin-top:8px">
      <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
      <tbody id="tx-body">${rows}</tbody></table></div>
    </div>
    <div class="card">
      <h3 style="margin-top:0">Tambah transaksi</h3>
      <form id="tx-form">
        <label for="tx-date">Tanggal</label>
        <input type="date" id="tx-date" value="2026-11-26" required>
        <label for="tx-desc">Keterangan</label>
        <input type="text" id="tx-desc" placeholder="cth. Belanja mingguan pasar" maxlength="60" required>
        <div class="form-row">
          <div><label for="tx-type">Tipe</label>
            <select id="tx-type"><option value="keluar">Pengeluaran</option><option value="masuk">Pemasukan</option></select></div>
          <div><label for="tx-amount">Jumlah (Rp)</label>
            <input type="number" id="tx-amount" min="1000" step="1000" placeholder="100000" required></div>
        </div>
        <label for="tx-cat">Kategori</label>
        <select id="tx-cat">${opts}</select>
        <p style="margin-top:14px"><button class="btn primary" type="submit">Tambah transaksi</button></p>
        <p class="hint" id="tx-error" role="alert"></p>
      </form>
      <p class="note">Transaksi tersimpan di browser Anda dan langsung mengubah saldo serta angka dashboard.</p>
    </div>
  </div>`;
}

function goalCard(goal, monthlySave) {
  const pct = Math.min(100, (goal.saved / goal.target) * 100);
  const left = Math.max(0, goal.target - goal.saved);
  let eta;
  if (left === 0) {
    eta = 'Tercapai ✓';
  } else if (monthlySave > 0) {
    const months = Math.ceil(left / monthlySave);
    const when = new Date(2026, 10 + months, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    eta = `±${months} bulan lagi (${when})`;
  } else {
    eta = 'Naikkan sisa bulanan dulu agar ada setoran';
  }
  return `<div class="card" style="margin-bottom:16px">
    <h3 style="color:var(--ink);font-size:1.1rem;text-transform:none;letter-spacing:0">${goal.name}</h3>
    <p>${goal.note}</p>
    <p><strong>${fmtRp(goal.saved)}</strong> dari <strong>${fmtRp(goal.target)}</strong> — ${fmtPct(pct / 100)} · kurang ${fmtRp(left)}</p>
    <div class="progress"><div style="width:${pct}%"></div></div>
    <p style="margin-top:10px">Dengan setoran ${fmtRp(monthlySave)}/bulan: <strong>${eta}</strong></p>
    <form class="add-save" data-goal="${goal.id}">
      <div class="form-row"><div>
        <label for="add-${goal.id}">Tambah setoran (Rp)</label>
        <input type="number" id="add-${goal.id}" min="10000" step="10000" placeholder="500000" required>
      </div><div><label>&nbsp;</label><button class="btn small" type="submit">Tambah ke tabungan</button></div></div>
    </form></div>`;
}

export function renderSavings(state) {
  const sum = summarize(state);
  const monthlySave = Math.max(0, sum.remaining);
  return `
  <h2>Target Tabungan</h2>
  <p class="sub">Sisa anggaran bulan ini <strong>${fmtRp(monthlySave)}</strong> dipakai sebagai setoran bulanan untuk simulasi di bawah. Ubah anggaran di <a href="#/kalkulator">kalkulator</a> dan tanggal tercapai ikut berubah.</p>
  ${state.goals.map((g) => goalCard(g, monthlySave)).join('')}
  <div class="card">
    <h3 style="margin-top:0">Simulasi: berapa lama sampai dana darurat penuh?</h3>
    <label for="sim-monthly">Setoran per bulan (Rp)</label>
    <input type="number" id="sim-monthly" min="0" step="100000" value="${monthlySave}">
    <p id="sim-result" style="margin-top:12px"></p>
    <p class="note">Dana darurat Rp 30 jt, sudah terkumpul Rp 12,5 jt — kurang Rp 17,5 jt.</p>
  </div>`;
}

export function renderTips(state) {
  const picked = new Set(state.checkedTips);
  const pickedSave = TIPS.filter((x) => picked.has(x.id)).reduce((s, x) => s + x.save, 0);
  const allSave = TIPS.reduce((s, x) => s + x.save, 0);
  const rest = Math.max(0, summarize(state).remaining);
  const items = TIPS.map((x) => `<div class="tip">
    <input type="checkbox" id="tip-${x.id}" data-tip="${x.id}" ${picked.has(x.id) ? 'checked' : ''}>
    <label for="tip-${x.id}" style="margin:0;font-weight:600">${x.title}<br><span style="font-weight:400;color:var(--muted)">${x.desc}</span></label>
    <span class="save">hemat ${fmtRp(x.save)}/bln</span></div>`).join('');
  return `
  <h2>Tips Hemat — Potensi Rp 1,15 Jt/Bulan</h2>
  <p class="sub">Centang tips yang sudah Anda lakukan. Total potensi hemat dihitung langsung — dan bila diterapkan, sisa tabungan Anda naik sebesar itu.</p>
  <div class="grid cards" style="grid-template-columns:repeat(2,1fr)">
    <div class="card"><h3>Potensi hemat terpilih</h3><div class="big good" id="tips-total">${fmtRp(pickedSave)}/bln</div><div class="sub">${picked.size} dari ${TIPS.length} tips dicentang</div></div>
    <div class="card"><h3>Bila semua tips diterapkan</h3><div class="big">${fmtRp(allSave)}/bln</div><div class="sub">Sisa tabungan bisa naik dari ${fmtRp(rest)} menjadi ${fmtRp(rest + allSave)}</div></div>
  </div>
  <div class="card" style="margin-top:16px">${items}
    <p style="margin-top:16px"><button class="btn primary" id="apply-tips" type="button">Terapkan hemat terpilih ke kalkulator</button>
    <span class="hint" id="tips-msg"></span></p>
  </div>`;
}
