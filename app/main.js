// Router hash + state untuk Rumah Tangga Hemat v2.
// State disimpan di localStorage (kunci 'rth-v2'); tanpa itu, angka contoh
// dari data.js dipakai. Semua halaman dirender dari state — tidak ada angka
// hasil hitung yang di-hardcode di markup.
import { CATEGORIES, DEFAULT_EXPENSES, DEFAULT_GOALS, DEFAULT_INCOME, DEFAULT_TRANSACTIONS, TIPS, fmtRp } from './data.js';
import { renderCalculator, renderDashboard, renderSavings, renderTips, renderTracker, summarize } from './views.js';

const KEY = 'rth-v2';

function blankState() {
  return {
    income: DEFAULT_INCOME.map((x) => ({ ...x })),
    expenses: { ...DEFAULT_EXPENSES },
    transactions: DEFAULT_TRANSACTIONS.map((x) => ({ ...x })),
    goals: DEFAULT_GOALS.map((x) => ({ ...x })),
    checkedTips: [],
  };
}

function restoreState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blankState();
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.income) || typeof saved.expenses !== 'object') return blankState();
    return { ...blankState(), ...saved };
  } catch {
    return blankState();
  }
}

let state = restoreState();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh/nonaktif: situs tetap jalan di memori.
  }
}

const app = document.getElementById('app');

function showPage() {
  const hash = location.hash || '#/';
  const page = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  if (page === 'kalkulator') {
    app.innerHTML = renderCalculator(state);
    wireCalculator();
  } else if (page === 'tracker') {
    app.innerHTML = renderTracker(state);
    wireTracker();
  } else if (page === 'tabungan') {
    app.innerHTML = renderSavings(state);
    wireSavings();
  } else if (page === 'tips') {
    app.innerHTML = renderTips(state);
    wireTips();
  } else {
    app.innerHTML = renderDashboard(state);
  }
  window.scrollTo(0, 0);
}

/** Terapkan saran hemat dari kalkulator: potong hiburan dulu, sisanya makanan. */
function applySavingSuggestion() {
  const sum = summarize(state);
  const gap = sum.saveTarget - sum.remaining;
  if (gap <= 0) return;
  const cutFun = Math.min(gap, state.expenses.hiburan);
  state.expenses.hiburan -= cutFun;
  state.expenses.makanan = Math.max(0, state.expenses.makanan - (gap - cutFun));
  persist();
  showPage();
}

/** Hitung ulang angka hasil kalkulator tanpa merender ulang halaman. */
function refreshCalcResults() {
  const sum = summarize(state);
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  setText('calc-income', fmtRp(sum.income));
  setText('calc-expense', fmtRp(sum.expenses));
  setText('calc-remaining', fmtRp(sum.remaining));
  setText('calc-rate', (Math.round(sum.saveRate * 1000) / 10).toLocaleString('id-ID') + '%');
  const rem = document.getElementById('calc-remaining');
  if (rem) rem.className = 'big ' + (sum.remaining >= 0 ? 'good' : 'bad');
  const slot = document.getElementById('calc-suggestion');
  if (!slot) return;
  const gap = sum.saveTarget - sum.remaining;
  if (gap > 0) {
    const cutFun = Math.min(gap, state.expenses.hiburan);
    const cutFood = Math.max(0, gap - cutFun);
    slot.innerHTML = `<div class="callout warn"><strong>Saran hemat:</strong> Anda kurang ${fmtRp(gap)} dari target tabungan 20%.
      Coba potong Hiburan &amp; makan di luar ${fmtRp(cutFun)} dan Makanan ${fmtRp(cutFood)}.
      <br><button class="btn small" id="apply-suggestion" type="button">Terapkan saran ini</button></div>`;
  } else {
    slot.innerHTML = `<div class="callout"><strong>Bagus!</strong> Sisa ${fmtRp(sum.remaining)} sudah mencapai target tabungan 20% (${fmtRp(sum.saveTarget)}). Pertahankan ritme ini.</div>`;
  }
  const btn = document.getElementById('apply-suggestion');
  if (btn) btn.addEventListener('click', applySavingSuggestion);
}

function wireCalculator() {
  document.querySelectorAll('[data-income]').forEach((el) => {
    el.addEventListener('input', () => {
      const row = state.income.find((x) => x.id === el.dataset.income);
      if (row) row.amount = Math.max(0, Number(el.value) || 0);
      persist();
      refreshCalcResults();
    });
  });
  document.querySelectorAll('[data-expense]').forEach((el) => {
    el.addEventListener('input', () => {
      state.expenses[el.dataset.expense] = Math.max(0, Number(el.value) || 0);
      persist();
      refreshCalcResults();
    });
  });
  const reset = document.getElementById('reset-budget');
  if (reset) {
    reset.addEventListener('click', () => {
      state.income = DEFAULT_INCOME.map((x) => ({ ...x }));
      state.expenses = { ...DEFAULT_EXPENSES };
      persist();
      showPage();
    });
  }
  const apply = document.getElementById('apply-suggestion');
  if (apply) apply.addEventListener('click', applySavingSuggestion);
}

function wireTracker() {
  const filter = document.getElementById('filter-cat');
  const body = document.getElementById('tx-body');
  const drawRows = () => {
    const chosen = filter ? filter.value : '';
    const rows = [...state.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((x) => !chosen || (chosen === '__income' ? x.type === 'masuk' : x.category === chosen));
    body.innerHTML = rows.map((x) => {
      const sign = x.type === 'masuk' ? '+' : '−';
      const tone = x.type === 'masuk' ? 'good' : 'bad';
      const label = x.category ? categoryName(x.category) : 'Pemasukan';
      return `<tr><td>${x.date}</td><td>${x.desc}</td><td>${label}</td>
        <td class="num ${tone}">${sign} ${fmtRp(x.amount)}</td>
        <td><button class="btn small danger" data-del="${x.id}" type="button">Hapus</button></td></tr>`;
    }).join('') || '<tr><td colspan="5">Tidak ada transaksi untuk filter ini.</td></tr>';
  };
  if (filter) filter.addEventListener('change', drawRows);
  body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    state.transactions = state.transactions.filter((x) => x.id !== btn.dataset.del);
    persist();
    showPage();
  });
  const form = document.getElementById('tx-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = document.getElementById('tx-error');
    const amount = Number(document.getElementById('tx-amount').value);
    const desc = document.getElementById('tx-desc').value.trim();
    if (!desc || !Number.isFinite(amount) || amount <= 0) {
      err.textContent = 'Isi keterangan dan jumlah lebih dari Rp 0.';
      return;
    }
    const type = document.getElementById('tx-type').value;
    state.transactions.push({
      id: 'x' + Date.now().toString(36),
      date: document.getElementById('tx-date').value || '2026-11-26',
      desc,
      category: type === 'masuk' ? null : document.getElementById('tx-cat').value,
      type,
      amount: Math.round(amount),
    });
    persist();
    showPage();
  });
}

function wireSavings() {
  document.querySelectorAll('.add-save').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const goal = state.goals.find((x) => x.id === form.dataset.goal);
      const add = Number(form.querySelector('input[type="number"]').value);
      if (!goal || !Number.isFinite(add) || add <= 0) return;
      goal.saved = Math.min(goal.target, goal.saved + Math.round(add));
      persist();
      showPage();
    });
  });
  const sim = document.getElementById('sim-monthly');
  const out = document.getElementById('sim-result');
  const updateSim = () => {
    const monthly = Number(sim.value) || 0;
    const left = 30000000 - 12500000;
    if (monthly <= 0) {
      out.textContent = 'Isi setoran per bulan lebih dari Rp 0 untuk melihat perkiraan.';
      return;
    }
    const months = Math.ceil(left / monthly);
    const eta = new Date(2026, 10 + months, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    out.innerHTML = `Dengan setoran <strong>${fmtRp(monthly)}/bulan</strong>, dana darurat penuh dalam <strong>${months} bulan</strong> — sekitar <strong>${eta}</strong>.`;
  };
  if (sim) {
    sim.addEventListener('input', updateSim);
    updateSim();
  }
}

function wireTips() {
  document.querySelectorAll('[data-tip]').forEach((box) => {
    box.addEventListener('change', () => {
      state.checkedTips = [...document.querySelectorAll('[data-tip]:checked')].map((x) => x.dataset.tip);
      persist();
      showPage();
    });
  });
  const apply = document.getElementById('apply-tips');
  if (apply) {
    apply.addEventListener('click', () => {
      const saveAmt = TIPS.filter((x) => state.checkedTips.includes(x.id)).reduce((s, x) => s + x.save, 0);
      const msg = document.getElementById('tips-msg');
      if (saveAmt <= 0) {
        msg.textContent = 'Centang minimal satu tips dulu.';
        return;
      }
      let rest = saveAmt;
      const cutFun = Math.min(rest, state.expenses.hiburan);
      state.expenses.hiburan -= cutFun;
      rest -= cutFun;
      state.expenses.makanan = Math.max(0, state.expenses.makanan - rest);
      persist();
      msg.textContent = `Hemat ${fmtRp(saveAmt)}/bulan diterapkan ke kalkulator — cek Dashboard.`;
    });
  }
}

function categoryName(id) {
  return (CATEGORIES.find((c) => c.id === id) || {}).label || id;
}

window.addEventListener('hashchange', showPage);
showPage();
