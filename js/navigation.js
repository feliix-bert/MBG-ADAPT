// ============================
// NAVIGATION
// ============================
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const page = document.getElementById('page-' + id);
  if(page) page.classList.add('active');

  const nav = document.getElementById('nav-' + id);
  if(nav) nav.classList.add('active');

  const titles = {
    dashboard:    ['Dashboard Utama', 'Ringkasan performa MBG & kondisi ekonomi'],
    generator:    ['Menu Generator Adaptif', 'Buat menu MBG optimal berdasarkan parameter'],
    simulasi:     ['Simulasi Krisis', 'Uji ketahanan menu terhadap tekanan ekonomi'],
    gizi:         ['Analisis Gizi & Efisiensi', 'Evaluasi kandungan gizi dan efisiensi biaya'],
    perbandingan: ['Perbandingan Menu', 'Bandingkan menu normal vs kondisi krisis'],
    resilience:   ['Menu Resilience Score', 'Skor ketahanan menu terhadap krisis'],
    monitoring:   ['MBG Monitoring', 'Peta real map & data persebaran MBG Indonesia'],
  };

  if(titles[id]) {
    document.getElementById('topbar-title').textContent = titles[id][0];
    document.getElementById('topbar-sub').textContent  = titles[id][1];
  }

  // Lazy init
  if(id === 'monitoring') initMonitoringMap();
  if(id === 'gizi') initGiziCharts();
  if(id === 'perbandingan') generateComparison();
  if(id === 'resilience') initResilienceCharts();

  // Motion + resize after the hidden page becomes visible
  setTimeout(() => {
    animatePageEnter(page);
    resizeVisibleCharts();
  }, 30);

  // Close mobile sidebar
  closeSidebar();
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const willOpen = !sidebar.classList.contains('open');

  sidebar.classList.toggle('open', willOpen);
  overlay.classList.toggle('show', willOpen);
  document.body.classList.toggle('sidebar-open', willOpen);
}
function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
  document.body.classList.remove('sidebar-open');
}
// ============================
// CRISIS MODE
// ============================
function toggleCrisisMode() {
  state.crisisMode = !state.crisisMode;
  const badge = document.getElementById('crisis-badge-topbar');
  if(state.crisisMode) {
    badge.className = 'badge badge-krisis';
    badge.textContent = '⚠ Krisis Aktif';
    state.crisisLevel = 20;
  } else {
    badge.className = 'badge badge-normal';
    badge.textContent = '● Normal';
    state.crisisLevel = 0;
  }
  applyPriceChanges();
  renderBahanTable();
}

function setCrisisLevel(level) {
  state.crisisLevel = level;
  // Reset all button states
  [0,10,20,40].forEach(l => {
    const btn = document.getElementById('cbtn-' + l);
    if(!btn) return;
    if(l === 0) btn.className = 'btn-secondary';
    else if(l <= 20) btn.className = 'btn-warning';
    else btn.className = 'btn-danger';
    btn.style.fontWeight = l === level ? '800' : '600';
    btn.style.outline = l === level ? '2px solid currentColor' : 'none';
  });

  const badge = document.getElementById('crisis-mode-badge');
  if(!badge) return;
  if(level === 0)       { badge.className='badge badge-normal';  badge.textContent='Nonaktif'; }
  else if(level <= 20)  { badge.className='badge badge-waspada'; badge.textContent='Waspada +'+level+'%'; }
  else                  { badge.className='badge badge-krisis';  badge.textContent='Krisis +'+level+'%'; }

  applyPriceChanges();
}

function applyPriceChanges() {
  const mult = 1 + state.crisisLevel / 100;
  bahanData.forEach(b => { b.harga = Math.round(b.baseHarga * mult); });
  renderBahanTable();
  renderPriceInputs();
}

function resetPrices() {
  bahanData.forEach(b => { b.harga = b.baseHarga; });
  renderBahanTable();
  renderPriceInputs();
}
// ============================
// BAHAN TABLE
// ============================
function renderBahanTable() {
  const tbody = document.getElementById('bahan-tbody');
  if(!tbody) return;
  tbody.innerHTML = bahanData.map(b => {
    const changePct = ((b.harga - b.baseHarga) / b.baseHarga * 100).toFixed(0);
    const changeEl = +changePct === 0
      ? '<span style="color:var(--text-muted)">—</span>'
      : +changePct > 0
        ? `<span class="change-down">▲ +${changePct}%</span>`
        : `<span class="change-up">▼ ${changePct}%</span>`;
    const stokColor = b.stok >= 85 ? 'var(--accent-green)' : b.stok >= 65 ? 'var(--accent-orange)' : 'var(--accent-red)';
    const avail = !state.unavailableItems.has(b.name);
    const statusEl = avail
      ? `<span class="chip chip-green">✓ Tersedia</span>`
      : `<span class="chip chip-red">✗ Langka</span>`;
    return `<tr>
      <td>${b.emoji} ${b.name}</td>
      <td style="font-weight:600;color:var(--text-primary);">Rp ${b.harga.toLocaleString('id-ID')}</td>
      <td>${changeEl}</td>
      <td>
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <div style="width:55px;height:4px;background:rgba(255,255,255,0.07);border-radius:2px;overflow:hidden;flex-shrink:0;">
            <div style="height:100%;width:${b.stok}%;background:${stokColor};border-radius:2px;"></div>
          </div>
          <span style="font-size:0.72rem;color:${stokColor};font-weight:600;">${b.stok}%</span>
        </div>
      </td>
      <td>${statusEl}</td>
    </tr>`;
  }).join('');
}

function refreshBahan() {
  bahanData.forEach(b => {
    const fluctuation = (Math.random() - 0.5) * 0.06;
    b.baseHarga = Math.max(1000, Math.round(b.baseHarga * (1 + fluctuation)));
    b.harga = Math.round(b.baseHarga * (1 + state.crisisLevel / 100));
    b.stok = Math.max(20, Math.min(100, b.stok + (Math.random() - 0.5) * 10));
  });
  renderBahanTable();
}
