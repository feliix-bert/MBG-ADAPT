// ============================
// INGREDIENT CHIPS
// ============================
function initIngredientChips() {
  bahanData.forEach(b => state.selectedIngredients.add(b.name));

  const container = document.getElementById('ing-chips');
  if(container) {
    container.innerHTML = bahanData.map(b => `
      <span class="ing-chip selected" id="chip-${b.name.replace(/\s/g,'-')}" onclick="toggleIngredient('${b.name}')">
        ${b.emoji} ${b.name}
      </span>
    `).join('');
  }

  const crisisContainer = document.getElementById('crisis-unavail-chips');
  if(crisisContainer) {
    crisisContainer.innerHTML = bahanData.map(b => `
      <span class="ing-chip" id="crisis-chip-${b.name.replace(/\s/g,'-')}" onclick="toggleUnavailable('${b.name}')">
        ${b.emoji} ${b.name}
      </span>
    `).join('');
  }
}

function toggleIngredient(name) {
  const chipId = 'chip-' + name.replace(/\s/g,'-');
  const chip = document.getElementById(chipId);
  if(!chip) return;
  if(state.selectedIngredients.has(name)) {
    state.selectedIngredients.delete(name);
    chip.classList.remove('selected');
  } else {
    state.selectedIngredients.add(name);
    chip.classList.add('selected');
  }
}

function toggleUnavailable(name) {
  const chipId = 'crisis-chip-' + name.replace(/\s/g,'-');
  const chip = document.getElementById(chipId);
  if(!chip) return;
  if(state.unavailableItems.has(name)) {
    state.unavailableItems.delete(name);
    chip.classList.remove('unavailable');
  } else {
    state.unavailableItems.add(name);
    chip.classList.add('unavailable');
  }
  renderBahanTable();
}

function renderPriceInputs() {
  const container = document.getElementById('price-inputs');
  if(!container) return;
  container.innerHTML = bahanData.map(b => `
    <div>
      <div class="form-label" style="font-size:0.62rem;">${b.emoji} ${b.name}</div>
      <input class="form-input" type="number" value="${b.harga}"
        oninput="updateBahanPrice('${b.name}', this.value)"
        style="padding:0.3rem 0.5rem;font-size:0.73rem;">
    </div>
  `).join('');
}

function updateBahanPrice(name, val) {
  const bahan = bahanData.find(b => b.name === name);
  if(bahan) bahan.harga = parseInt(val) || bahan.baseHarga;
}

function syncBudgetSlider(val) {
  const slider = document.getElementById('gen-budget-slider');
  if(slider) slider.value = val;
}
// ============================
// MENU GENERATOR
// ============================
function generateMenu() {
  const emptyEl = document.getElementById('gen-empty');
  const resultEl = document.getElementById('gen-result');
  const loadingEl = document.getElementById('gen-loading');
  const container = document.getElementById('menu-cards-container');

  if(emptyEl) emptyEl.style.display = 'none';
  if(resultEl) resultEl.style.display = 'none';
  if(loadingEl) loadingEl.style.display = 'block';

  setTimeout(() => {
    if(loadingEl) loadingEl.style.display = 'none';

    const budget     = Math.max(0, parseInt(document.getElementById('gen-budget')?.value)  || 15000);
    const minKalori  = Math.max(0, parseInt(document.getElementById('gen-kalori')?.value)   || 450);
    const minProtein = Math.max(0, parseInt(document.getElementById('gen-protein')?.value)  || 15);
    const prioritas  = document.getElementById('gen-prioritas')?.value || 'gizi';

    const selected = state.selectedIngredients.size ? state.selectedIngredients : new Set(bahanData.map(b => b.name));

    // Keep every menu that is not blocked by unavailable ingredients, then score by match quality.
    const scoredMenus = menuTemplates
      .filter(menu => menu.bahan.every(b => !state.unavailableItems.has(b)))
      .map(menu => {
        const selectedCount = menu.bahan.filter(b => selected.has(b)).length;
        const missingSelected = menu.bahan.filter(b => !selected.has(b));
        const selectedRatio = menu.bahan.length ? selectedCount / menu.bahan.length : 0;

        let totalCost = 0, totalKalori = 0, totalProtein = 0, totalKarbo = 0, totalLemak = 0;
        menu.bahan.forEach(bahanName => {
          const bahan = bahanData.find(b => b.name === bahanName);
          if(!bahan) return;
          const qtyGram = bahanName === 'Beras' ? 150 : 80;
          const costPerGram = bahan.harga / 1000;
          totalCost    += costPerGram * qtyGram;
          totalKalori  += (bahan.kalori  / 100) * qtyGram;
          totalProtein += (bahan.protein / 100) * qtyGram;
          totalKarbo   += (bahan.karbo   / 100) * qtyGram;
          totalLemak   += (bahan.lemak   / 100) * qtyGram;
        });

        const susu = bahanData.find(b => b.name === 'Susu UHT');
        if(susu && totalCost + susu.harga * 0.15 <= budget) {
          totalCost    += susu.harga * 0.15;
          totalKalori  += (susu.kalori  / 100) * 150;
          totalProtein += (susu.protein / 100) * 150;
        }

        totalCost = Math.round(totalCost);
        const giziScore = Math.min(100, Math.round(
          Math.min(1, totalKalori / Math.max(minKalori, 1)) * 45 +
          Math.min(1, totalProtein / Math.max(minProtein, 1)) * 35 +
          20
        ));

        const affordability = budget > 0 ? Math.max(0, 100 - ((totalCost / budget) * 100)) : 0;
        const priorityBoost = prioritas === 'biaya' ? affordability : prioritas === 'gizi' ? giziScore : prioritas === 'lokal' ? (selectedRatio * 100) : (giziScore * 0.6 + affordability * 0.4);
        const fitScore = Math.round((selectedRatio * 100) * 0.45 + giziScore * 0.4 + affordability * 0.15);

        return {
          ...menu,
          totalCost,
          totalKalori: Math.round(totalKalori),
          totalProtein: Math.round(totalProtein * 10) / 10,
          totalKarbo: Math.round(totalKarbo),
          totalLemak: Math.round(totalLemak * 10) / 10,
          giziScore,
          feasible: totalCost <= budget && totalKalori >= minKalori && totalProtein >= minProtein,
          selectedCount,
          missingSelected,
          selectedRatio,
          fitScore,
          priorityBoost
        };
      });

    const results = scoredMenus.length
      ? [...scoredMenus].sort((a, b) => {
          if(a.feasible !== b.feasible) return a.feasible ? -1 : 1;
          if(prioritas === 'biaya') return a.totalCost - b.totalCost || b.selectedRatio - a.selectedRatio;
          if(prioritas === 'gizi') return b.giziScore - a.giziScore || b.selectedRatio - a.selectedRatio;
          if(prioritas === 'lokal') return b.selectedRatio - a.selectedRatio || a.totalCost - b.totalCost;
          return b.fitScore - a.fitScore || b.priorityBoost - a.priorityBoost;
        })
      : [];

    if(container) {
      if(results.length === 0) {
        container.innerHTML = `
          <div class="card" style="grid-column:1/-1;text-align:center;padding:2rem 1.5rem;">
            <div style="font-size:2rem;margin-bottom:0.5rem;">🍽️</div>
            <div style="font-family:'Sora',sans-serif;font-weight:700;margin-bottom:0.25rem;">Tidak ada menu yang cocok</div>
            <div style="font-size:0.78rem;color:var(--text-muted);line-height:1.6;">
              Coba hilangkan bahan yang langka atau naikkan budget agar generator menemukan alternatif yang layak.
            </div>
          </div>`;
      } else {
        container.innerHTML = results.map(m => {
          const imgSrc = m.images && m.images[0] ? m.images[0] : '';
          const matchPct = Math.round(m.selectedRatio * 100);
          const missingText = m.missingSelected.length ? `Kurang: ${m.missingSelected.join(', ')}` : 'Semua bahan sesuai';
          return `
          <div class="menu-card lift-hover">
            <div class="menu-card-img">
              ${imgSrc
                ? `<img src="${imgSrc}" alt="${m.name}" loading="lazy" decoding="async"
                    onload="this.style.opacity=1"
                    onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
                    style="opacity:0;transition:opacity 0.4s;">`
                : ''}
              <div class="fallback-emoji" ${imgSrc ? '' : 'style="display:flex;"'}>${m.emoji}</div>
              <div style="position:absolute;inset:0;background:linear-gradient(to bottom,transparent 50%,rgba(0,0,0,0.55));pointer-events:none;"></div>
              <div style="position:absolute;bottom:0.6rem;left:0.75rem;">
                <span class="${m.feasible ? 'badge badge-optimal' : 'badge badge-waspada'}" style="font-size:0.6rem;">
                  ${m.feasible ? '✓ Dalam Budget' : '⚠ Melebihi Budget'}
                </span>
              </div>
            </div>
            <div class="menu-card-body">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem;">
                <div class="menu-card-name">${m.emoji} ${m.name}</div>
                <div style="background:linear-gradient(135deg,${m.color}22,${m.color}11);border:1px solid ${m.color}44;border-radius:6px;padding:0.2rem 0.5rem;font-size:0.72rem;font-weight:700;color:${m.color};white-space:nowrap;">
                  ${m.giziScore}/100
                </div>
              </div>
              <div class="menu-card-bahan">${m.bahan.join(' · ')}</div>
              <div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.75rem;">
                <span class="chip chip-teal">Kecocokan ${matchPct}%</span>
                <span class="chip ${m.feasible ? 'chip-green' : 'chip-orange'}">${m.feasible ? 'Layak' : 'Perlu revisi'}</span>
              </div>
              <div style="font-size:0.68rem;color:var(--text-muted);margin-bottom:0.75rem;line-height:1.5;">${missingText}</div>
              <div class="menu-card-stats">
                <div class="menu-stat">
                  <div class="menu-stat-label">Biaya</div>
                  <div class="menu-stat-value" style="color:${m.feasible ? 'var(--accent-teal)' : 'var(--accent-orange)'};">Rp ${m.totalCost.toLocaleString('id-ID')}</div>
                </div>
                <div class="menu-stat">
                  <div class="menu-stat-label">Kalori</div>
                  <div class="menu-stat-value">${m.totalKalori} kkal</div>
                </div>
                <div class="menu-stat">
                  <div class="menu-stat-label">Protein</div>
                  <div class="menu-stat-value">${m.totalProtein}g</div>
                </div>
                <div class="menu-stat">
                  <div class="menu-stat-label">Karbo</div>
                  <div class="menu-stat-value">${m.totalKarbo}g</div>
                </div>
                <div class="menu-stat">
                  <div class="menu-stat-label">Lemak</div>
                  <div class="menu-stat-value">${m.totalLemak}g</div>
                </div>
                <div class="menu-stat">
                  <div class="menu-stat-label">Sisa Budget</div>
                  <div class="menu-stat-value" style="color:${budget - m.totalCost >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'};">
                    ${budget - m.totalCost >= 0 ? '+' : ''}Rp ${(budget - m.totalCost).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            </div>
          </div>`;
        }).join('');
      }
    }

    const selOpt = document.getElementById('gen-prioritas');
    const selLabel = selOpt?.options?.[selOpt.selectedIndex]?.text || 'Gizi Optimal';
    const compatibleCount = results.filter(r => r.selectedRatio >= 0.5).length;
    const resultSub = document.getElementById('gen-result-sub');
    if(resultSub) {
      resultSub.textContent = results.length
        ? `${results.length} menu ditemukan — ${compatibleCount} menu cocok minimal 50% bahan yang dipilih`
        : 'Tidak ada menu yang cocok';
    }

    const badge = document.getElementById('gen-badge');
    if(badge) {
      const best = results[0];
      const allFeasible = results.length > 0 && results.every(m => m.feasible);
      badge.className = allFeasible ? 'badge badge-optimal' : best && best.feasible ? 'badge badge-optimal' : 'badge badge-waspada';
      badge.textContent = allFeasible ? 'Semua Optimal' : best && best.feasible ? 'Ada Menu Layak' : 'Perlu Penyesuaian';
    }

    if(resultEl) resultEl.style.display = 'block';

    bindMicroInteractions(container || document);
    if(window.gsap && container) {
      gsap.fromTo(container.querySelectorAll('.menu-card, .card'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.06, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, 520);
}
// ============================
// SIMULASI KRISIS
// ============================
function updateBudgetCut(slider) {
  state.budgetCut = parseInt(slider.value);
  const el = document.getElementById('budget-cut-label');
  if(el) el.textContent = state.budgetCut === 0 ? 'Normal' : `Turun ${state.budgetCut}%`;
}

function runSimulation() {
  document.getElementById('sim-empty').style.display = 'none';

  const priceIncrease = state.crisisLevel;
  const budgetCut     = state.budgetCut;
  const unavail       = [...state.unavailableItems];

  // Show conditions card
  const condCard = document.getElementById('crisis-conditions');
  condCard.style.display = 'block';
  const conditions = [];
  if(priceIncrease > 0) conditions.push({ label:`Kenaikan Harga`, value:`+${priceIncrease}%`, color:'orange' });
  if(budgetCut > 0)     conditions.push({ label:`Pemotongan Budget`, value:`-${budgetCut}%`, color:'red' });
  if(unavail.length > 0)conditions.push({ label:`Bahan Langka`, value:unavail.join(', '), color:'red' });
  if(conditions.length === 0) conditions.push({ label:'Mode', value:'Simulasi Normal', color:'teal' });

  document.getElementById('crisis-cond-list').innerHTML = conditions.map(c => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem;background:rgba(255,255,255,0.03);border-radius:6px;">
      <span style="font-size:0.76rem;color:var(--text-secondary);">${c.label}</span>
      <span class="chip chip-${c.color}">${c.value}</span>
    </div>
  `).join('');

  // Stats
  const normalBudget  = 15000;
  const normalKalori  = 512;
  const normalProtein = 18.5;
  const normalGizi    = 87;

  const crisisBudgetMax = Math.round(normalBudget * (1 - budgetCut / 100));
  const costMult        = 1 + priceIncrease / 100;
  const crisisKalori    = Math.max(300, Math.round(normalKalori  * (1 - priceIncrease * 0.004)));
  const crisisProtein   = +(Math.max(8, normalProtein * (1 - priceIncrease * 0.005))).toFixed(1);
  const crisisGizi      = Math.max(55, Math.round(normalGizi - priceIncrease * 0.4 - budgetCut * 0.3));
  const crisisCost      = Math.round(10000 * costMult);

  // Table
  const rows = [
    ['Budget Tersedia',  `Rp ${normalBudget.toLocaleString('id-ID')}`, `Rp ${crisisBudgetMax.toLocaleString('id-ID')}`, budgetCut > 0 ? `-${budgetCut}%`  : '—',  budgetCut > 0],
    ['Estimasi Biaya',   'Rp 10.000',  `Rp ${crisisCost.toLocaleString('id-ID')}`, `+${priceIncrease}%`, priceIncrease > 0],
    ['Skor Gizi',        `${normalGizi}/100`,    `${crisisGizi}/100`,    `${crisisGizi-normalGizi}`,             crisisGizi < normalGizi],
    ['Kalori',           `${normalKalori} kkal`, `${crisisKalori} kkal`, `${crisisKalori-normalKalori} kkal`,   crisisKalori < normalKalori],
    ['Protein',          `${normalProtein}g`,    `${crisisProtein}g`,    `${(crisisProtein-normalProtein).toFixed(1)}g`, crisisProtein < normalProtein],
    ['Bahan Langka',     '0 bahan',    `${unavail.length} bahan`,  unavail.length > 0 ? `+${unavail.length}` : '—', unavail.length > 0],
  ];

  document.getElementById('sim-compare-tbody').innerHTML = rows.map(([p,n,k,d,worse]) => `
    <tr>
      <td>${p}</td>
      <td style="color:var(--accent-green);font-weight:600;">${n}</td>
      <td style="color:${worse ? 'var(--accent-red)' : 'var(--accent-teal)'};font-weight:600;">${k}</td>
      <td class="${worse ? 'diff-worse' : 'diff-same'}">${d}</td>
    </tr>
  `).join('');

  // Alt menus
  const altMenus = priceIncrease >= 20 || unavail.includes('Ayam')
    ? [
        { name:'Nasi Tempe Telur (Alternatif)', emoji:'🥘', bahan:'Beras · Tempe · Telur · Kangkung', kalori:480, protein:22, biaya:9500,  color:'#14b8a6' },
        { name:'Nasi Ikan Sayur (Adaptif)',      emoji:'🐟', bahan:'Beras · Ikan · Tahu · Bayam · Pepaya', kalori:465, protein:20, biaya:10200, color:'#3b82f6' },
      ]
    : [
        { name:'Nasi Ayam Tahu (Optimasi)',    emoji:'🍱', bahan:'Beras · Ayam 50g · Tahu · Kangkung', kalori:495, protein:19, biaya:13800, color:'#22c55e' },
        { name:'Nasi Tempe Telur (Hemat)',     emoji:'🥚', bahan:'Beras · Tempe · Telur · Sayur',      kalori:510, protein:21, biaya:9200,  color:'#f59e0b' },
      ];

  document.getElementById('sim-alt-menu').innerHTML = altMenus.map(m => `
    <div class="card" style="border-left:3px solid ${m.color};">
      <div style="font-weight:700;font-size:0.85rem;margin-bottom:0.25rem;">${m.emoji} ${m.name}</div>
      <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:0.6rem;">${m.bahan}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.35rem;">
        <div style="text-align:center;background:rgba(255,255,255,0.04);border-radius:5px;padding:0.35rem;">
          <div style="font-size:0.6rem;color:var(--text-muted);">Biaya</div>
          <div style="font-size:0.77rem;font-weight:700;color:${m.color};">Rp ${m.biaya.toLocaleString('id-ID')}</div>
        </div>
        <div style="text-align:center;background:rgba(255,255,255,0.04);border-radius:5px;padding:0.35rem;">
          <div style="font-size:0.6rem;color:var(--text-muted);">Kalori</div>
          <div style="font-size:0.77rem;font-weight:700;">${m.kalori}</div>
        </div>
        <div style="text-align:center;background:rgba(255,255,255,0.04);border-radius:5px;padding:0.35rem;">
          <div style="font-size:0.6rem;color:var(--text-muted);">Protein</div>
          <div style="font-size:0.77rem;font-weight:700;">${m.protein}g</div>
        </div>
      </div>
    </div>
  `).join('');

  document.getElementById('sim-result-wrap').style.display = 'block';

  // Simulasi chart
  const ctx = document.getElementById('chartSimulasi');
  if(state.charts.simulasi) state.charts.simulasi.destroy();
  state.charts.simulasi = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Skor Gizi', 'Kalori (÷10)', 'Protein ×4', 'Bahan Tersedia'],
      datasets: [
        {
          label: 'Normal',
          data: [normalGizi, normalKalori/10, normalProtein*4, bahanData.length],
          backgroundColor: 'rgba(34,197,94,0.65)', borderRadius:4
        },
        {
          label: 'Pasca Krisis',
          data: [crisisGizi, crisisKalori/10, crisisProtein*4, bahanData.length - unavail.length],
          backgroundColor: 'rgba(239,68,68,0.65)', borderRadius:4
        }
      ]
    },
    options: chartDefaults({
      scales: {
        x: { ticks:{ color:'#475569', font:{ size:10 } }, grid:{ display:false } },
        y: { ticks:{ color:'#475569', font:{ size:10 } }, grid:{ color:'rgba(255,255,255,0.03)' } }
      }
    })
  });
}


// ============================
// MODERN UX OVERRIDES
// ============================
function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function syncIngredientChipStates() {
  document.querySelectorAll('#ing-chips .ing-chip').forEach(chip => {
    const raw = chip.id.replace(/^chip-/, '').replace(/-/g, ' ');
    chip.classList.toggle('selected', state.selectedIngredients.has(raw));
  });
}

function setIngredientPreset(mode) {
  const presets = {
    all: bahanData.map(b => b.name),
    hemat: ['Beras', 'Tempe', 'Tahu', 'Bayam', 'Kangkung', 'Wortel', 'Pepaya'],
    protein: ['Beras', 'Telur Ayam', 'Ayam', 'Ikan Laut', 'Tempe', 'Susu UHT', 'Bayam'],
    lokal: ['Beras', 'Tempe', 'Tahu', 'Bayam', 'Kangkung', 'Wortel', 'Pisang', 'Pepaya'],
  };

  const next = presets[mode] || presets.all;
  state.selectedIngredients = new Set(next);
  syncIngredientChipStates();

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.preset === mode);
  });
}

function initIngredientChips() {
  if(!state.selectedIngredients.size) {
    bahanData.forEach(b => state.selectedIngredients.add(b.name));
  }

  const container = document.getElementById('ing-chips');
  if(container) {
    container.innerHTML = `
      <div class="preset-bar">
        <button type="button" class="preset-btn active" data-preset="all" onclick="setIngredientPreset('all')">✨ Semua</button>
        <button type="button" class="preset-btn" data-preset="hemat" onclick="setIngredientPreset('hemat')">💸 Hemat</button>
        <button type="button" class="preset-btn" data-preset="protein" onclick="setIngredientPreset('protein')">💪 Protein</button>
        <button type="button" class="preset-btn" data-preset="lokal" onclick="setIngredientPreset('lokal')">🧺 Lokal</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
        ${bahanData.map(b => `
          <span class="ing-chip selected" id="chip-${b.name.replace(/\s/g,'-')}" onclick="toggleIngredient('${b.name}')">
            ${b.emoji} ${escapeHtml(b.name)}
          </span>
        `).join('')}
      </div>
    `;
  }

  const crisisContainer = document.getElementById('crisis-unavail-chips');
  if(crisisContainer) {
    crisisContainer.innerHTML = bahanData.map(b => `
      <span class="ing-chip" id="crisis-chip-${b.name.replace(/\s/g,'-')}" onclick="toggleUnavailable('${b.name}')">
        ${b.emoji} ${escapeHtml(b.name)}
      </span>
    `).join('');
  }

  syncIngredientChipStates();
}

function toggleIngredient(name) {
  const chipId = 'chip-' + name.replace(/\s/g,'-');
  const chip = document.getElementById(chipId);
  if(!chip) return;
  if(state.selectedIngredients.has(name)) {
    state.selectedIngredients.delete(name);
  } else {
    state.selectedIngredients.add(name);
  }
  chip.classList.toggle('selected');
}

function toggleUnavailable(name) {
  const chipId = 'crisis-chip-' + name.replace(/\s/g,'-');
  const chip = document.getElementById(chipId);
  if(!chip) return;
  if(state.unavailableItems.has(name)) {
    state.unavailableItems.delete(name);
    chip.classList.remove('unavailable');
  } else {
    state.unavailableItems.add(name);
    chip.classList.add('unavailable');
  }
  renderBahanTable();
}

function renderPriceInputs() {
  const container = document.getElementById('price-inputs');
  if(!container) return;
  container.innerHTML = bahanData.map(b => `
    <div class="card" style="padding:0.55rem; background:rgba(255,255,255,0.03);">
      <div class="form-label" style="font-size:0.62rem;margin-bottom:0.25rem;">${b.emoji} ${escapeHtml(b.name)}</div>
      <input class="form-input" type="number" value="${b.harga}"
        oninput="updateBahanPrice('${b.name}', this.value)"
        style="padding:0.4rem 0.55rem;font-size:0.73rem;">
    </div>
  `).join('');
}

function updateBahanPrice(name, val) {
  const bahan = bahanData.find(b => b.name === name);
  if(bahan) {
    bahan.harga = parseInt(val) || bahan.baseHarga;
  }
  renderBahanTable();
}

function syncBudgetSlider(val) {
  const slider = document.getElementById('gen-budget-slider');
  if(slider) slider.value = val;
}

function generateMenu() {
  const emptyEl = document.getElementById('gen-empty');
  const resultEl = document.getElementById('gen-result');
  const loadingEl = document.getElementById('gen-loading');
  const container = document.getElementById('menu-cards-container');

  if(emptyEl) emptyEl.style.display = 'none';
  if(resultEl) resultEl.style.display = 'none';
  if(loadingEl) loadingEl.style.display = 'block';

  setTimeout(() => {
    if(loadingEl) loadingEl.style.display = 'none';

    const budget     = Math.max(0, parseInt(document.getElementById('gen-budget')?.value)  || 15000);
    const minKalori  = Math.max(0, parseInt(document.getElementById('gen-kalori')?.value)   || 450);
    const minProtein = Math.max(0, parseInt(document.getElementById('gen-protein')?.value)  || 15);
    const prioritas   = document.getElementById('gen-prioritas')?.value || 'gizi';

    const selected = state.selectedIngredients.size ? state.selectedIngredients : new Set(bahanData.map(b => b.name));

    const scoredMenus = menuTemplates
      .filter(menu => menu.bahan.every(b => !state.unavailableItems.has(b)))
      .map(menu => {
        const selectedCount = menu.bahan.filter(b => selected.has(b)).length;
        const missingSelected = menu.bahan.filter(b => !selected.has(b));
        const selectedRatio = menu.bahan.length ? selectedCount / menu.bahan.length : 0;

        let totalCost = 0, totalKalori = 0, totalProtein = 0, totalKarbo = 0, totalLemak = 0;
        menu.bahan.forEach(bahanName => {
          const bahan = bahanData.find(b => b.name === bahanName);
          if(!bahan) return;
          const qtyGram = bahanName === 'Beras' ? 150 : 80;
          const costPerGram = bahan.harga / 1000;
          totalCost    += costPerGram * qtyGram;
          totalKalori  += (bahan.kalori  / 100) * qtyGram;
          totalProtein += (bahan.protein / 100) * qtyGram;
          totalKarbo   += (bahan.karbo   / 100) * qtyGram;
          totalLemak   += (bahan.lemak   / 100) * qtyGram;
        });

        const susu = bahanData.find(b => b.name === 'Susu UHT');
        if(susu && totalCost + susu.harga * 0.15 <= budget) {
          totalCost    += susu.harga * 0.15;
          totalKalori  += (susu.kalori  / 100) * 150;
          totalProtein += (susu.protein / 100) * 150;
        }

        totalCost = Math.round(totalCost);
        const giziScore = Math.min(100, Math.round(
          Math.min(1, totalKalori / Math.max(minKalori, 1)) * 45 +
          Math.min(1, totalProtein / Math.max(minProtein, 1)) * 35 +
          20
        ));

        const affordability = budget > 0 ? Math.max(0, 100 - ((totalCost / budget) * 100)) : 0;
        const priorityBoost = prioritas === 'biaya' ? affordability : prioritas === 'gizi' ? giziScore : prioritas === 'lokal' ? (selectedRatio * 100) : (giziScore * 0.6 + affordability * 0.4);
        const fitScore = Math.round((selectedRatio * 100) * 0.45 + giziScore * 0.4 + affordability * 0.15);

        return {
          ...menu,
          totalCost,
          totalKalori: Math.round(totalKalori),
          totalProtein: Math.round(totalProtein * 10) / 10,
          totalKarbo: Math.round(totalKarbo),
          totalLemak: Math.round(totalLemak * 10) / 10,
          giziScore,
          feasible: totalCost <= budget && totalKalori >= minKalori && totalProtein >= minProtein,
          selectedCount,
          missingSelected,
          selectedRatio,
          fitScore,
          priorityBoost
        };
      });

    const results = scoredMenus.length
      ? [...scoredMenus].sort((a, b) => {
          if(a.feasible !== b.feasible) return a.feasible ? -1 : 1;
          if(prioritas === 'biaya') return a.totalCost - b.totalCost || b.selectedRatio - a.selectedRatio;
          if(prioritas === 'gizi') return b.giziScore - a.giziScore || b.selectedRatio - a.selectedRatio;
          if(prioritas === 'lokal') return b.selectedRatio - a.selectedRatio || a.totalCost - b.totalCost;
          return b.fitScore - a.fitScore || b.priorityBoost - a.priorityBoost;
        })
      : [];

    if(container) {
      if(results.length === 0) {
        container.innerHTML = `
          <div class="card" style="grid-column:1/-1;text-align:center;padding:2rem 1.5rem;">
            <div style="font-size:2rem;margin-bottom:0.5rem;">🍽️</div>
            <div style="font-family:'Sora',sans-serif;font-weight:700;margin-bottom:0.25rem;">Tidak ada menu yang cocok</div>
            <div style="font-size:0.78rem;color:var(--text-muted);line-height:1.6;">
              Coba hilangkan bahan yang langka atau naikkan budget agar generator menemukan alternatif yang layak.
            </div>
          </div>`;
      } else {
        const top = results[0];
        const selectedLabel = document.getElementById('gen-prioritas')?.options?.[document.getElementById('gen-prioritas').selectedIndex]?.text || 'Gizi Optimal';
        const summary = `
          <div class="card" style="grid-column:1/-1;padding:0.95rem 1rem;background:linear-gradient(135deg, rgba(20,184,166,0.08), rgba(34,197,94,0.06));border:1px solid rgba(20,184,166,0.18);">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
              <div>
                <div class="section-title" style="font-size:0.9rem;margin-bottom:0.15rem;">Rekomendasi Terbaik</div>
                <div class="section-sub">${results.length} menu ditemukan • Prioritas ${escapeHtml(selectedLabel)} • Budget Rp ${budget.toLocaleString('id-ID')}</div>
              </div>
              <span class="badge ${top.feasible ? 'badge-optimal' : 'badge-waspada'}">${top.feasible ? 'Optimal' : 'Perlu Revisi'}</span>
            </div>
          </div>
        `;

        container.innerHTML = summary + results.map(m => {
          const imgSrc = m.images && m.images[0] ? m.images[0] : '';
          const matchPct = Math.round(m.selectedRatio * 100);
          const missingText = m.missingSelected.length ? `Kurang: ${m.missingSelected.join(', ')}` : 'Semua bahan sesuai';
          const tagMarkup = (m.tags || []).map(tag => `<span class="menu-tag">${escapeHtml(tag)}</span>`).join('');
          const extraScore = `${m.giziScore}/100`;

          return `
            <div class="menu-card lift-hover">
              <div class="menu-card-img">
                ${imgSrc
                  ? `<img src="${imgSrc}" alt="${escapeHtml(m.name)}" loading="lazy" decoding="async"
                      onload="this.style.opacity=1"
                      onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
                      style="opacity:0;transition:opacity 0.4s;">`
                  : ''}
                <div class="fallback-emoji" ${imgSrc ? '' : 'style="display:flex;"'}>${m.emoji}</div>
                <div style="position:absolute;inset:0;background:linear-gradient(to bottom,transparent 50%,rgba(0,0,0,0.55));pointer-events:none;"></div>
                <div style="position:absolute;top:0.75rem;left:0.75rem;display:flex;gap:0.35rem;flex-wrap:wrap;right:0.75rem;">
                  <span class="${m.feasible ? 'badge badge-optimal' : 'badge badge-waspada'}" style="font-size:0.6rem;">
                    ${m.feasible ? '✓ Dalam Budget' : '⚠ Melebihi Budget'}
                  </span>
                </div>
                <div style="position:absolute;bottom:0.6rem;left:0.75rem;">
                  <span class="badge" style="font-size:0.6rem;background:rgba(0,0,0,0.4);color:#fff;border:1px solid rgba(255,255,255,0.12);">
                    Skor ${extraScore}
                  </span>
                </div>
              </div>
              <div class="menu-card-body">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.5rem;margin-bottom:0.15rem;">
                  <div class="menu-card-name">${m.emoji} ${escapeHtml(m.name)}</div>
                  <div style="background:linear-gradient(135deg,${m.color}22,${m.color}11);border:1px solid ${m.color}44;border-radius:6px;padding:0.2rem 0.5rem;font-size:0.72rem;font-weight:700;color:${m.color};white-space:nowrap;">
                    ${m.giziScore}/100
                  </div>
                </div>

                ${m.tags && m.tags.length ? `<div class="menu-card-tags">${tagMarkup}</div>` : ''}

                <div class="menu-card-bahan">${m.bahan.join(' · ')}</div>
                <div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.5rem;">
                  <span class="chip chip-teal">Kecocokan ${matchPct}%</span>
                  <span class="chip ${m.feasible ? 'chip-green' : 'chip-orange'}">${m.feasible ? 'Layak' : 'Perlu revisi'}</span>
                </div>
                <div style="font-size:0.68rem;color:var(--text-muted);margin-bottom:0.75rem;line-height:1.5;">${escapeHtml(missingText)}</div>
                <div class="menu-card-stats">
                  <div class="menu-stat">
                    <div class="menu-stat-label">Biaya</div>
                    <div class="menu-stat-value" style="color:${m.feasible ? 'var(--accent-teal)' : 'var(--accent-orange)'};">Rp ${m.totalCost.toLocaleString('id-ID')}</div>
                  </div>
                  <div class="menu-stat">
                    <div class="menu-stat-label">Kalori</div>
                    <div class="menu-stat-value">${m.totalKalori} kkal</div>
                  </div>
                  <div class="menu-stat">
                    <div class="menu-stat-label">Protein</div>
                    <div class="menu-stat-value">${m.totalProtein}g</div>
                  </div>
                  <div class="menu-stat">
                    <div class="menu-stat-label">Karbo</div>
                    <div class="menu-stat-value">${m.totalKarbo}g</div>
                  </div>
                  <div class="menu-stat">
                    <div class="menu-stat-label">Lemak</div>
                    <div class="menu-stat-value">${m.totalLemak}g</div>
                  </div>
                  <div class="menu-stat">
                    <div class="menu-stat-label">Sisa Budget</div>
                    <div class="menu-stat-value" style="color:${budget - m.totalCost >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'};">
                      ${budget - m.totalCost >= 0 ? '+' : ''}Rp ${(budget - m.totalCost).toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              </div>
            </div>`;
        }).join('');
      }
    }

    const compatibleCount = results.filter(r => r.selectedRatio >= 0.5).length;
    const resultSub = document.getElementById('gen-result-sub');
    if(resultSub) {
      resultSub.textContent = results.length
        ? `${results.length} menu ditemukan — ${compatibleCount} menu cocok minimal 50% bahan yang dipilih`
        : 'Tidak ada menu yang cocok';
    }

    const badge = document.getElementById('gen-badge');
    if(badge) {
      const best = results[0];
      const allFeasible = results.length > 0 && results.every(m => m.feasible);
      badge.className = allFeasible ? 'badge badge-optimal' : best && best.feasible ? 'badge badge-optimal' : 'badge badge-waspada';
      badge.textContent = allFeasible ? 'Semua Optimal' : best && best.feasible ? 'Ada Menu Layak' : 'Perlu Penyesuaian';
    }

    if(resultEl) resultEl.style.display = 'block';

    bindMicroInteractions(container || document);
    if(window.gsap && container) {
      gsap.fromTo(container.querySelectorAll('.menu-card, .card'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.06, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, 420);
}
