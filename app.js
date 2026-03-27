'use strict';

// ===== Tab Navigation =====
function goToTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.tab-content').forEach(el => {
    el.classList.toggle('active', el.id === `tab-${tabId}`);
  });
  if (tabId === 'result') runSimulation();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => goToTab(btn.dataset.tab));
});

// ===== Spouse Toggle =====
function toggleSpouse() {
  const hasSpouse = document.getElementById('has-spouse').value === 'yes';
  document.getElementById('spouse-fields').style.display = hasSpouse ? 'block' : 'none';
  document.getElementById('spouse-income-card').style.display = hasSpouse ? 'block' : 'none';
  document.getElementById('spouse-pension-group').style.display = hasSpouse ? 'block' : 'none';
}

// ===== Children Fields =====
function updateChildrenFields() {
  const count = parseInt(document.getElementById('children-count').value);
  const container = document.getElementById('children-fields');
  container.innerHTML = '';
  for (let i = 1; i <= count; i++) {
    const div = document.createElement('div');
    div.className = 'form-group';
    div.innerHTML = `
      <label>第${i}子の現在年齢（-は未生まれ）</label>
      <div class="input-row">
        <input type="number" id="child-age-${i}" value="${i === 1 ? 0 : -3 * (i-1)}" min="-20" max="30">
        <span class="unit">歳</span>
      </div>`;
    container.appendChild(div);
  }
}

// ===== Housing Toggle =====
function toggleHousing() {
  const type = document.getElementById('housing-type').value;
  document.getElementById('rent-fields').style.display = type === 'rent' ? 'block' : 'none';
}

// ===== Asset Summary =====
function updateAssetSummary() {
  const cash = parseFloat(document.getElementById('cash').value) || 0;
  const stocks = parseFloat(document.getElementById('stocks').value) || 0;
  const ideco = parseFloat(document.getElementById('ideco').value) || 0;
  const otherAssets = parseFloat(document.getElementById('other-assets').value) || 0;
  const propValue = parseFloat(document.getElementById('property-value').value) || 0;
  const otherProp = parseFloat(document.getElementById('other-property').value) || 0;
  const mortgage = parseFloat(document.getElementById('mortgage').value) || 0;
  const otherLoan = parseFloat(document.getElementById('other-loan').value) || 0;

  const total = cash + stocks + ideco + otherAssets + propValue + otherProp;
  const liabilities = mortgage + otherLoan;
  const netWorth = total - liabilities;

  document.getElementById('total-assets-disp').textContent = fmt(total);
  document.getElementById('total-liabilities-disp').textContent = fmt(liabilities);
  document.getElementById('net-worth-disp').textContent = fmt(netWorth);
  document.getElementById('net-worth-disp').style.color =
    netWorth >= 0 ? 'var(--success)' : 'var(--danger)';
}

// ===== Life Event Presets =====
let eventCounter = 0;

const PRESETS = {
  marriage: { icon: '💍', name: '結婚', cost: 3000000, years: 1, note: '結婚式・新婚旅行・引越し' },
  child: { icon: '👶', name: '出産・育児', cost: 600000, years: 1, note: '出産費用・ベビー用品' },
  house: { icon: '🏠', name: '住宅購入（頭金）', cost: 6000000, years: 1, note: '物件頭金・諸費用' },
  education: { icon: '🎓', name: '子供の教育（大学）', cost: 5000000, years: 1, note: '入学金・授業料・仕送り' },
  car: { icon: '🚗', name: '車の購入', cost: 2500000, years: 1, note: '車両代・諸費用' },
  travel: { icon: '✈️', name: '旅行・趣味', cost: 500000, years: 1, note: '海外旅行など' },
  renovation: { icon: '🔨', name: 'リフォーム', cost: 3000000, years: 1, note: '住宅リフォーム費用' },
  care: { icon: '🏥', name: '介護費用', cost: 2000000, years: 1, note: '親の介護・施設費' },
  custom: { icon: '📌', name: 'カスタムイベント', cost: 1000000, years: 1, note: '' },
};

function addPreset(type) {
  const preset = PRESETS[type];
  const id = ++eventCounter;
  const currentAge = parseInt(document.getElementById('age').value) || 30;

  const div = document.createElement('div');
  div.className = 'event-item';
  div.id = `event-${id}`;
  div.innerHTML = `
    <div class="event-header">
      <span class="event-icon">${preset.icon}</span>
      <input class="event-name-input" type="text" value="${preset.name}" id="ev-name-${id}">
      <button class="btn-remove" onclick="removeEvent(${id})">削除</button>
    </div>
    <div class="event-fields">
      <div class="event-field">
        <label>発生年齢（本人）</label>
        <input type="number" id="ev-age-${id}" value="${currentAge + 2}" min="18" max="100">
      </div>
      <div class="event-field">
        <label>費用（万円）</label>
        <input type="number" id="ev-cost-${id}" value="${preset.cost / 10000}" step="10" min="0">
      </div>
      <div class="event-field">
        <label>費用の種類</label>
        <select id="ev-type-${id}">
          <option value="one-time">一時払い</option>
          <option value="annual">毎年（追加支出）</option>
        </select>
      </div>
      <div class="event-field" id="ev-years-field-${id}">
        <label>継続年数（毎年の場合）</label>
        <input type="number" id="ev-years-${id}" value="${preset.years}" min="1" max="30">
      </div>
      <div class="event-field" style="grid-column: 1/-1;">
        <label>メモ</label>
        <input type="text" id="ev-note-${id}" value="${preset.note}" placeholder="備考">
      </div>
    </div>`;
  document.getElementById('events-list').appendChild(div);

  // Show/hide years field based on type
  const typeSelect = document.getElementById(`ev-type-${id}`);
  typeSelect.addEventListener('change', () => {
    document.getElementById(`ev-years-field-${id}`).style.display =
      typeSelect.value === 'annual' ? 'block' : 'none';
  });
  document.getElementById(`ev-years-field-${id}`).style.display = 'none';
}

function removeEvent(id) {
  const el = document.getElementById(`event-${id}`);
  if (el) el.remove();
}

// ===== Helper: Format number =====
function fmt(n, short = false) {
  if (n === null || n === undefined || isNaN(n)) return '－';
  if (short) {
    if (Math.abs(n) >= 100000000) return (n / 100000000).toFixed(1) + '億円';
    if (Math.abs(n) >= 10000) return Math.round(n / 10000) + '万円';
    return n.toLocaleString() + '円';
  }
  return n.toLocaleString() + '円';
}

function fmtShort(n) { return fmt(n, true); }

// ===== Tax Calculation (simplified) =====
function calcTax(grossIncome, type) {
  if (grossIncome <= 0) return 0;
  // Simplified income deduction
  let deduction = 0;
  if (grossIncome <= 1625000) deduction = 550000;
  else if (grossIncome <= 1800000) deduction = grossIncome * 0.4 - 100000;
  else if (grossIncome <= 3600000) deduction = grossIncome * 0.3 + 80000;
  else if (grossIncome <= 6600000) deduction = grossIncome * 0.2 + 440000;
  else if (grossIncome <= 8500000) deduction = grossIncome * 0.1 + 1100000;
  else deduction = 1950000;
  const taxableIncome = Math.max(0, grossIncome - deduction - 480000); // basic deduction
  // Simplified income tax + resident tax (approx 20-30%)
  let incomeTax = 0;
  if (taxableIncome <= 1950000) incomeTax = taxableIncome * 0.05;
  else if (taxableIncome <= 3300000) incomeTax = 97500 + (taxableIncome - 1950000) * 0.10;
  else if (taxableIncome <= 6950000) incomeTax = 232500 + (taxableIncome - 3300000) * 0.20;
  else if (taxableIncome <= 9000000) incomeTax = 962500 + (taxableIncome - 6950000) * 0.23;
  else if (taxableIncome <= 18000000) incomeTax = 1434000 + (taxableIncome - 9000000) * 0.33;
  else incomeTax = 4404000 + (taxableIncome - 18000000) * 0.40;
  const residentTax = taxableIncome * 0.10;
  // Social insurance (approx 15% for employee)
  const socialInsurance = type === 'employee' ? grossIncome * 0.15 : grossIncome * 0.20;
  return Math.round(incomeTax + residentTax + socialInsurance);
}

// ===== Simulation Engine =====
let assetsChartInst = null;
let cashflowChartInst = null;

function runSimulation() {
  // Collect inputs
  const currentAge = parseInt(document.getElementById('age').value) || 30;
  const retirementAge = parseInt(document.getElementById('retirement-age').value) || 65;
  const lifespan = parseInt(document.getElementById('lifespan').value) || 90;
  const hasSpouse = document.getElementById('has-spouse').value === 'yes';
  const spouseAge = hasSpouse ? (parseInt(document.getElementById('spouse-age').value) || 28) : null;
  const spouseRetirementAge = hasSpouse ? (parseInt(document.getElementById('spouse-retirement-age').value) || 60) : null;

  // Income
  let annualIncome = parseFloat(document.getElementById('annual-income').value) || 5000000;
  const incomeGrowth = (parseFloat(document.getElementById('income-growth').value) || 1.5) / 100;
  const incomeType = document.getElementById('income-type').value;
  let spouseIncome = hasSpouse ? (parseFloat(document.getElementById('spouse-income').value) || 0) : 0;
  const spouseIncomeGrowth = hasSpouse ? (parseFloat(document.getElementById('spouse-income-growth').value) || 1.0) / 100 : 0;
  const spouseIncomeType = hasSpouse ? document.getElementById('spouse-income-type').value : 'employee';

  // Pension
  const pensionMonthly = parseFloat(document.getElementById('pension').value) || 150000;
  const pensionStartAge = parseInt(document.getElementById('pension-start-age').value) || 65;
  const spousePensionMonthly = hasSpouse ? (parseFloat(document.getElementById('spouse-pension').value) || 0) : 0;

  // Expenses
  const monthlyExpense = parseFloat(document.getElementById('monthly-expense').value) || 200000;
  const inflation = (parseFloat(document.getElementById('inflation').value) || 1.0) / 100;
  const retirementExpenseRatio = (parseFloat(document.getElementById('retirement-expense-ratio').value) || 70) / 100;
  const insurance = parseFloat(document.getElementById('insurance').value) || 20000;
  const otherFixed = parseFloat(document.getElementById('other-fixed').value) || 30000;
  const housingType = document.getElementById('housing-type').value;
  const rent = housingType === 'rent' ? (parseFloat(document.getElementById('rent').value) || 0) : 0;
  const mortgagePayment = parseFloat(document.getElementById('mortgage-payment').value) || 0;
  const mortgageEndAge = parseInt(document.getElementById('mortgage-end-age').value) || 65;
  const otherLoanPayment = parseFloat(document.getElementById('other-loan-payment').value) || 0;

  // Savings / Investment
  const monthlySaving = parseFloat(document.getElementById('monthly-saving').value) || 50000;
  const investmentReturn = (parseFloat(document.getElementById('investment-return').value) || 3.0) / 100;

  // Initial assets
  const initAssets =
    (parseFloat(document.getElementById('cash').value) || 0) +
    (parseFloat(document.getElementById('stocks').value) || 0) +
    (parseFloat(document.getElementById('ideco').value) || 0) +
    (parseFloat(document.getElementById('other-assets').value) || 0);
  const initMortgage = parseFloat(document.getElementById('mortgage').value) || 0;
  const initOtherLoan = parseFloat(document.getElementById('other-loan').value) || 0;
  const initNetAssets = initAssets - initMortgage - initOtherLoan;

  // Life events
  const events = [];
  document.querySelectorAll('.event-item').forEach(el => {
    const id = el.id.split('-')[1];
    const evAge = parseInt(document.getElementById(`ev-age-${id}`).value) || currentAge + 2;
    const evCost = (parseFloat(document.getElementById(`ev-cost-${id}`).value) || 0) * 10000;
    const evType = document.getElementById(`ev-type-${id}`).value;
    const evYears = parseInt(document.getElementById(`ev-years-${id}`).value) || 1;
    const evName = document.getElementById(`ev-name-${id}`).value;
    events.push({ age: evAge, cost: evCost, type: evType, years: evYears, name: evName });
  });

  // ===== Year-by-year simulation =====
  const rows = [];
  let assets = initNetAssets;
  const startYear = new Date().getFullYear();
  let fireAge = null;

  for (let age = currentAge; age <= lifespan; age++) {
    const year = startYear + (age - currentAge);
    const isRetired = age >= retirementAge;
    const yearsFromNow = age - currentAge;

    // --- Income ---
    let incomeGross = 0;
    let spouseIncomeGross = 0;
    if (!isRetired) {
      incomeGross = annualIncome * Math.pow(1 + incomeGrowth, yearsFromNow);
    }
    if (hasSpouse && spouseAge !== null) {
      const spouseCurrentAge = spouseAge + yearsFromNow;
      if (spouseCurrentAge < spouseRetirementAge) {
        spouseIncomeGross = spouseIncome * Math.pow(1 + spouseIncomeGrowth, yearsFromNow);
      }
    }

    // Pension income
    let pensionIncome = 0;
    if (age >= pensionStartAge) {
      pensionIncome += pensionMonthly * 12;
    }
    if (hasSpouse && spouseAge !== null) {
      const spouseCurrentAge = spouseAge + yearsFromNow;
      if (spouseCurrentAge >= (pensionStartAge)) {
        pensionIncome += spousePensionMonthly * 12;
      }
    }

    const incomeTax = isRetired ? 0 : calcTax(incomeGross + spouseIncomeGross, incomeType);
    const netIncome = incomeGross + spouseIncomeGross - incomeTax + pensionIncome;

    // --- Expenses ---
    const inflFactor = Math.pow(1 + inflation, yearsFromNow);
    const baseExpense = monthlyExpense * 12 * inflFactor * (isRetired ? retirementExpenseRatio : 1);
    const rentAnnual = housingType === 'rent' ? rent * 12 * inflFactor : 0;
    const mortgageAnnual = (!isRetired && age < mortgageEndAge) ? mortgagePayment * 12 : 0;
    const otherLoanAnnual = yearsFromNow < 5 ? otherLoanPayment * 12 : 0; // assume 5yr term
    const fixedExpense = (insurance + otherFixed) * 12 * inflFactor;

    // Life event costs this year
    let eventCost = 0;
    const eventNames = [];
    events.forEach(ev => {
      if (ev.type === 'one-time' && ev.age === age) {
        eventCost += ev.cost;
        eventNames.push(ev.name);
      } else if (ev.type === 'annual' && age >= ev.age && age < ev.age + ev.years) {
        eventCost += ev.cost;
        eventNames.push(ev.name);
      }
    });

    const totalExpense = baseExpense + rentAnnual + mortgageAnnual + otherLoanAnnual + fixedExpense + eventCost;
    const saving = isRetired ? 0 : monthlySaving * 12;
    const annualCashflow = netIncome - totalExpense - saving;

    // Asset calculation
    const prevAssets = assets;
    assets = assets * (1 + investmentReturn) + saving + annualCashflow;

    // FIRE: assets can cover expenses via 4% rule
    if (!fireAge && assets * 0.04 >= (baseExpense + rentAnnual + fixedExpense)) {
      fireAge = age;
    }

    rows.push({
      age,
      year,
      incomeGross: Math.round(incomeGross + spouseIncomeGross),
      pension: Math.round(pensionIncome),
      netIncome: Math.round(netIncome),
      baseExpense: Math.round(baseExpense),
      totalExpense: Math.round(totalExpense),
      eventCost: Math.round(eventCost),
      cashflow: Math.round(annualCashflow),
      assets: Math.round(assets),
      isRetired,
      eventNames,
    });
  }

  // ===== Display Results =====
  const retirementRow = rows.find(r => r.age === retirementAge) || rows[rows.length - 1];
  const finalRow = rows[rows.length - 1];

  document.getElementById('result-summary').style.display = 'grid';
  document.getElementById('val-retirement-assets').textContent = fmtShort(retirementRow.assets);
  document.getElementById('val-final-assets').textContent = fmtShort(finalRow.assets);

  const shortfallEl = document.getElementById('val-shortfall');
  const summaryShortfall = document.getElementById('summary-shortfall');
  const postRetirementRows = rows.filter(r => r.isRetired);
  const totalPostExpense = postRetirementRows.reduce((s, r) => s + r.totalExpense, 0);
  const totalPension = postRetirementRows.reduce((s, r) => s + r.pension, 0);
  const shortfall = totalPostExpense - totalPension - retirementRow.assets;

  if (finalRow.assets >= 0) {
    shortfallEl.textContent = '充足';
    summaryShortfall.className = 'summary-card good';
  } else {
    shortfallEl.textContent = fmtShort(Math.abs(finalRow.assets)) + ' 不足';
    summaryShortfall.className = 'summary-card bad';
  }

  const fireEl = document.getElementById('val-fire');
  const summaryFire = document.getElementById('summary-fire');
  if (fireAge) {
    fireEl.textContent = `${fireAge}歳`;
    summaryFire.className = fireAge <= retirementAge ? 'summary-card good' : 'summary-card warn';
  } else {
    fireEl.textContent = '未達成';
    summaryFire.className = 'summary-card bad';
  }

  // Retirement asset color
  const summaryRetirement = document.getElementById('summary-retirement');
  summaryRetirement.className = retirementRow.assets > 0 ? 'summary-card good' : 'summary-card bad';
  const summaryFinal = document.getElementById('summary-final');
  summaryFinal.className = finalRow.assets > 0 ? 'summary-card good' : 'summary-card bad';

  // Alert
  const alertBox = document.getElementById('alert-box');
  alertBox.style.display = 'block';
  if (finalRow.assets > 0) {
    alertBox.innerHTML = `<div class="alert alert-success">
      ✅ <strong>老後資金は充足しています。</strong><br>
      想定寿命（${lifespan}歳）時点での予想資産残高は <strong>${fmtShort(finalRow.assets)}</strong> です。
      ${fireAge ? `FIRE達成の目安は <strong>${fireAge}歳</strong> です。` : ''}
    </div>`;
  } else {
    const deficitAge = rows.find(r => r.assets < 0);
    alertBox.innerHTML = `<div class="alert alert-danger">
      ⚠️ <strong>老後資金が不足する可能性があります。</strong><br>
      ${deficitAge ? `<strong>${deficitAge.age}歳</strong> 頃に資産がマイナスになる見込みです。` : ''}
      現在の計画を見直し、支出の削減・収入の増加・運用利回りの改善を検討してください。
    </div>`;
  }

  // Charts
  renderCharts(rows, retirementAge);

  // Table
  renderTable(rows);

  document.getElementById('chart-section').style.display = 'grid';
  document.getElementById('table-section').style.display = 'block';

  goToTab('result');
}

// ===== Charts =====
function renderCharts(rows, retirementAge) {
  const labels = rows.map(r => `${r.age}歳`);
  const assetsData = rows.map(r => Math.round(r.assets / 10000));
  const cashflowData = rows.map(r => Math.round(r.cashflow / 10000));
  const retirementIdx = rows.findIndex(r => r.age === retirementAge);

  // Assets Chart
  if (assetsChartInst) assetsChartInst.destroy();
  const ctx1 = document.getElementById('assets-chart').getContext('2d');
  assetsChartInst = new Chart(ctx1, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: '資産残高（万円）',
        data: assetsData,
        borderColor: '#1a6b8a',
        backgroundColor: 'rgba(26,107,138,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointHoverRadius: 5,
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top' },
        annotation: retirementIdx >= 0 ? {
          annotations: {
            retireLine: {
              type: 'line',
              xMin: retirementIdx,
              xMax: retirementIdx,
              borderColor: 'rgba(230,126,34,0.7)',
              borderWidth: 2,
              borderDash: [6, 3],
              label: { content: '退職', enabled: true, position: 'start' }
            }
          }
        } : {},
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()}万円`
          }
        }
      },
      scales: {
        y: {
          ticks: { callback: v => v.toLocaleString() + '万' },
          grid: { color: 'rgba(0,0,0,0.06)' }
        }
      }
    }
  });

  // Cashflow Chart
  if (cashflowChartInst) cashflowChartInst.destroy();
  const ctx2 = document.getElementById('cashflow-chart').getContext('2d');
  cashflowChartInst = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: '収入（万円）',
          data: rows.map(r => Math.round((r.netIncome) / 10000)),
          backgroundColor: 'rgba(39,174,96,0.75)',
          borderRadius: 2,
        },
        {
          label: '支出（万円）',
          data: rows.map(r => -Math.round(r.totalExpense / 10000)),
          backgroundColor: 'rgba(231,76,60,0.65)',
          borderRadius: 2,
        },
      ]
    },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${Math.abs(ctx.parsed.y).toLocaleString()}万円`
          }
        }
      },
      scales: {
        y: {
          stacked: false,
          ticks: { callback: v => Math.abs(v).toLocaleString() + '万' },
          grid: { color: 'rgba(0,0,0,0.06)' }
        }
      }
    }
  });
}

// ===== Table =====
function renderTable(rows) {
  const tbody = document.getElementById('result-tbody');
  tbody.innerHTML = '';
  rows.forEach(r => {
    const tr = document.createElement('tr');
    if (r.isRetired) tr.classList.add('retired-row');
    if (r.assets < 0) tr.classList.add('negative-row');

    const notes = [];
    if (r.age === parseInt(document.getElementById('age').value)) notes.push('現在');
    if (r.isRetired && r.age === parseInt(document.getElementById('retirement-age').value)) notes.push('退職');
    if (r.pension > 0 && r.age === parseInt(document.getElementById('pension-start-age').value)) notes.push('年金開始');
    r.eventNames.forEach(n => notes.push(n));

    const badgesHtml = notes.map(n => `<span class="event-badge">${n}</span>`).join('');

    tr.innerHTML = `
      <td>${r.age}歳</td>
      <td>${r.year}</td>
      <td class="${r.netIncome > 0 ? 'positive' : ''}">${fmtShort(r.netIncome)}</td>
      <td>${fmtShort(r.totalExpense)}</td>
      <td class="${r.cashflow >= 0 ? 'positive' : 'negative'}">${fmtShort(r.cashflow)}</td>
      <td>${r.eventCost > 0 ? `<span class="negative">${fmtShort(r.eventCost)}</span>` : '－'}</td>
      <td class="${r.assets >= 0 ? 'positive' : 'negative'}">${fmtShort(r.assets)}</td>
      <td>${badgesHtml}</td>`;
    tbody.appendChild(tr);
  });
}

// ===== Init =====
updateAssetSummary();
