// ============================
// GIZI CHARTS
// ============================
function initGiziCharts() {
  const ctx1 = document.getElementById('chartGiziComp');
  if(state.charts.giziComp) state.charts.giziComp.destroy();
  state.charts.giziComp = new Chart(ctx1, {
    type: 'doughnut',
    data: {
      labels: ['Karbohidrat', 'Protein', 'Lemak', 'Serat'],
      datasets: [{
        data: [55, 20, 18, 7],
        backgroundColor: [
          'rgba(59,130,246,0.8)','rgba(34,197,94,0.8)',
          'rgba(245,158,11,0.8)','rgba(20,184,166,0.8)'
        ],
        borderWidth: 0,
      }]
    },
    options: chartDefaults({
      plugins: { legend:{ position:'right', labels:{ color:'#94a3b8', font:{ size:11 } } } },
      cutout: '65%',
    })
  });

  const ctx2 = document.getElementById('chartGiziRadar');
  if(state.charts.giziRadar) state.charts.giziRadar.destroy();
  state.charts.giziRadar = new Chart(ctx2, {
    type: 'radar',
    data: {
      labels: ['Kalori', 'Protein', 'Karbo', 'Vitamin', 'Mineral', 'Serat'],
      datasets: [
        {
          label: 'Menu Normal',
          data: [85,88,90,72,68,75],
          borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)',
          pointBackgroundColor: '#22c55e',
        },
        {
          label: 'Standar AKG',
          data: [100,100,100,100,100,100],
          borderColor: 'rgba(255,255,255,0.15)', backgroundColor: 'rgba(255,255,255,0.02)',
          borderDash:[5,5], pointBackgroundColor:'rgba(255,255,255,0.25)',
        }
      ]
    },
    options: chartDefaults({
      scales: {
        r: {
          min:0, max:100,
          ticks:{ color:'#475569', backdropColor:'transparent', stepSize:25 },
          grid:{ color:'rgba(255,255,255,0.05)' },
          pointLabels:{ color:'#94a3b8', font:{ size:10 } }
        }
      }
    })
  });

  // Gizi table
  const tbody = document.getElementById('gizi-tabel-tbody');
  if(!tbody) return;
  const sorted = [...bahanData].sort((a,b) => {
    const sa = (a.kalori + a.protein * 4) / a.harga * 1000;
    const sb = (b.kalori + b.protein * 4) / b.harga * 1000;
    return sb - sa;
  });
  tbody.innerHTML = sorted.map((b,i) => {
    const score = ((b.kalori + b.protein * 4) / b.harga * 1000).toFixed(2);
    const eff   = parseFloat(score);
    const effColor = eff > 15 ? 'var(--accent-green)' : eff > 8 ? 'var(--accent-teal)' : 'var(--accent-orange)';
    const effLabel = i === 0
      ? '<span class="chip chip-green">✓ Terbaik</span>'
      : i === sorted.length - 1
        ? '<span class="chip chip-red">✗ Terboros</span>'
        : '—';
    return `<tr>
      <td>${b.emoji} ${b.name}</td>
      <td>${b.kalori} kkal</td>
      <td>${b.protein}g</td>
      <td>Rp ${b.harga.toLocaleString('id-ID')}</td>
      <td style="color:${effColor};font-weight:700;">${score}</td>
      <td>
        <div style="width:80px;height:4px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;display:inline-block;vertical-align:middle;">
          <div style="height:100%;width:${Math.min(100, eff*4)}%;background:${effColor};border-radius:2px;"></div>
        </div>
      </td>
      <td>${effLabel}</td>
    </tr>`;
  }).join('');
}
// ============================
// COMPARISON
// ============================
function generateComparison() {
  const normalMenu = { bahan:'Nasi Putih 150g · Ayam Goreng 80g · Bayam Tumis 60g · Pisang 100g', biaya:12800, kalori:512, protein:22, karbo:65, lemak:14, gizi:87 };
  const krisisMenu = { bahan:'Nasi Putih 150g · Tempe 70g · Tahu 50g · Kangkung 80g · Pepaya 80g', biaya:8900, kalori:475, protein:18, karbo:72, lemak:9,  gizi:79 };

  const statCard = (label, val, color) => `
    <div style="background:rgba(255,255,255,0.04);border-radius:7px;padding:0.5rem;text-align:center;">
      <div style="font-size:0.6rem;color:var(--text-muted);margin-bottom:2px;">${label}</div>
      <div style="font-size:0.85rem;font-weight:700;color:${color};">${val}</div>
    </div>`;

  const nm = document.getElementById('compare-normal-menu');
  if(nm) nm.innerHTML = normalMenu.bahan.replace(/·/g, '<br>·');
  const ns = document.getElementById('compare-normal-stats');
  if(ns) ns.innerHTML =
    statCard('Biaya',   `Rp ${normalMenu.biaya.toLocaleString('id-ID')}`, 'var(--accent-teal)') +
    statCard('Gizi',    `${normalMenu.gizi}/100`, 'var(--accent-green)') +
    statCard('Kalori',  `${normalMenu.kalori} kkal`, 'var(--accent-orange)') +
    statCard('Protein', `${normalMenu.protein}g`,  'var(--accent-blue)');

  const km = document.getElementById('compare-krisis-menu');
  if(km) km.innerHTML = krisisMenu.bahan.replace(/·/g, '<br>·');
  const ks = document.getElementById('compare-krisis-stats');
  if(ks) ks.innerHTML =
    statCard('Biaya',   `Rp ${krisisMenu.biaya.toLocaleString('id-ID')}`, 'var(--accent-orange)') +
    statCard('Gizi',    `${krisisMenu.gizi}/100`, 'var(--accent-orange)') +
    statCard('Kalori',  `${krisisMenu.kalori} kkal`, 'var(--text-secondary)') +
    statCard('Protein', `${krisisMenu.protein}g`,  'var(--text-secondary)');

  const tbody = document.getElementById('compare-diff-tbody');
  const rows = [
    ['Biaya per Porsi',    `Rp ${normalMenu.biaya.toLocaleString('id-ID')}`, `Rp ${krisisMenu.biaya.toLocaleString('id-ID')}`, '-Rp 3.900', 'Hemat 30%', false],
    ['Skor Gizi',          `${normalMenu.gizi}/100`,    `${krisisMenu.gizi}/100`,    '-8 poin',    'Turun sedikit',       true],
    ['Kalori',             `${normalMenu.kalori} kkal`, `${krisisMenu.kalori} kkal`, '-37 kkal',   'Masih memadai',       false],
    ['Protein',            `${normalMenu.protein}g`,    `${krisisMenu.protein}g`,    '-4g',        'Perlu suplementasi',  true],
    ['Lemak Total',        `${normalMenu.lemak}g`,      `${krisisMenu.lemak}g`,      '-5g',        'Lebih sehat',         false],
    ['Karbohidrat',        `${normalMenu.karbo}g`,      `${krisisMenu.karbo}g`,      '+7g',        'Sedikit meningkat',   false],
    ['Ayam → Tempe+Tahu',  '✓ Tersedia',                '⟳ Substitusi',              'Diganti',    'Hemat Rp 2.400',      false],
    ['Pisang → Pepaya',    '✓ Tersedia',                '⟳ Substitusi',              'Diganti',    'Hemat Rp 400',        false],
  ];
  if(tbody) tbody.innerHTML = rows.map(([p,n,k,d,note,worse]) => `
    <tr>
      <td>${p}</td>
      <td style="color:var(--accent-green);">${n}</td>
      <td style="color:${worse ? 'var(--accent-red)' : 'var(--accent-teal)'};">${k}</td>
      <td class="${worse ? 'diff-worse' : 'diff-better'}">${d}</td>
      <td style="font-size:0.7rem;color:var(--text-muted);">${note}</td>
    </tr>
  `).join('');

  // Chart
  const ctx = document.getElementById('chartCompare');
  if(!ctx) return;
  if(state.charts.compare) state.charts.compare.destroy();
  state.charts.compare = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Biaya (÷100)', 'Skor Gizi', 'Kalori (÷10)', 'Protein ×4', 'Lemak ×5'],
      datasets: [
        { label:'Menu Normal', data:[normalMenu.biaya/100, normalMenu.gizi, normalMenu.kalori/10, normalMenu.protein*4, normalMenu.lemak*5], backgroundColor:'rgba(34,197,94,0.65)', borderRadius:4 },
        { label:'Menu Krisis', data:[krisisMenu.biaya/100, krisisMenu.gizi, krisisMenu.kalori/10, krisisMenu.protein*4, krisisMenu.lemak*5], backgroundColor:'rgba(239,68,68,0.55)', borderRadius:4 },
      ]
    },
    options: chartDefaults({
      scales:{
        x:{ ticks:{color:'#475569'}, grid:{display:false} },
        y:{ ticks:{color:'#475569'}, grid:{color:'rgba(255,255,255,0.03)'} }
      }
    })
  });
}
// ============================
// RESILIENCE
// ============================
function initResilienceCharts() {
  renderResilBreakdown(75);

  const ctx = document.getElementById('chartResilHistory');
  if(!ctx) return;
  if(state.charts.resilHistory) state.charts.resilHistory.destroy();
  state.charts.resilHistory = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['M1','M2','M3','M4','M5','M6','M7','M8'],
      datasets: [{
        label: 'Resilience Score',
        data: [82,79,75,80,77,73,76,75],
        borderColor: '#14b8a6',
        backgroundColor: 'rgba(20,184,166,0.1)',
        fill: true, tension: 0.4,
        pointRadius: 4, pointBackgroundColor: '#14b8a6',
      }]
    },
    options: chartDefaults({
      plugins:{ legend:{ display:false } },
      scales:{
        x:{ ticks:{color:'#475569', font:{size:10}}, grid:{color:'rgba(255,255,255,0.03)'} },
        y:{ min:50, max:100, ticks:{color:'#475569', font:{size:10}}, grid:{color:'rgba(255,255,255,0.03)'} }
      }
    })
  });
}

function updateResilience(priceVal) {
  const el = document.getElementById('resil-price-label');
  if(el) el.textContent = priceVal + '%';
  const missing = parseInt(document.getElementById('resil-missing-slider').value);
  calcResilScore(parseInt(priceVal), missing);
}

function updateResilience2(missingVal) {
  const el = document.getElementById('resil-missing-label');
  if(el) el.textContent = missingVal + ' bahan';
  const price = parseInt(document.getElementById('resil-price-slider').value);
  calcResilScore(price, parseInt(missingVal));
}

function calcResilScore(priceIncrease, missingItems) {
  const score = Math.max(15, Math.round(100 - priceIncrease * 0.6 - missingItems * 8));

  const arc    = document.getElementById('resil-arc');
  const textEl = document.getElementById('resil-score-text');
  const labelEl= document.getElementById('resil-label');
  const interpretEl = document.getElementById('resil-interpret');

  if(arc)    arc.style.strokeDashoffset = 427 - (score / 100) * 427;
  if(textEl) textEl.textContent = score;

  const labelMap = [
    { min:80, label:'RESILIENT', color:'#22c55e',  text:'Menu memiliki ketahanan tinggi. Dapat bertahan hingga kenaikan harga 40% tanpa mengorbankan standar gizi.' },
    { min:60, label:'MODERAT',   color:'#14b8a6',  text:'Menu cukup tahan terhadap krisis. Perlu substitusi beberapa bahan jika harga naik >25%.' },
    { min:40, label:'RENTAN',    color:'#f59e0b',  text:'Menu rentan terhadap krisis. Diperlukan reformulasi menu dan diversifikasi bahan pangan lokal.' },
    { min:0,  label:'KRITIS',    color:'#ef4444',  text:'Menu dalam kondisi kritis. Perlu intervensi segera — substitusi masif dan revisi anggaran.' },
  ];
  const lm = labelMap.find(l => score >= l.min);

  if(labelEl)    { labelEl.textContent = lm.label; labelEl.setAttribute('fill', lm.color); }
  if(interpretEl)  interpretEl.textContent = lm.text;

  renderResilBreakdown(score);
}

function renderResilBreakdown(score) {
  const container = document.getElementById('resil-breakdown');
  if(!container) return;
  const dims = [
    { label:'Ketahanan Harga',    score: Math.min(100, Math.max(0, score + 5)),  color:'#14b8a6' },
    { label:'Ketersediaan Bahan', score: Math.min(100, Math.max(0, score - 5)),  color:'#22c55e' },
    { label:'Substitusi Menu',    score: Math.min(100, Math.max(0, score + 10)), color:'#3b82f6' },
    { label:'Kecukupan Gizi',     score: Math.min(100, Math.max(0, score - 2)),  color:'#f59e0b' },
    { label:'Efisiensi Biaya',    score: Math.min(100, Math.max(0, score + 8)),  color:'#14b8a6' },
  ];
  container.innerHTML = dims.map(d => `
    <div>
      <div style="display:flex;justify-content:space-between;margin-bottom:0.25rem;">
        <span style="font-size:0.73rem;color:var(--text-secondary);">${d.label}</span>
        <span style="font-size:0.73rem;font-weight:700;color:${d.color};">${d.score}/100</span>
      </div>
      <div class="resilience-bar">
        <div class="resilience-fill" style="width:${d.score}%;background:${d.color};"></div>
      </div>
    </div>
  `).join('');
}
