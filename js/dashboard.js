// ============================
// DASHBOARD CHARTS
// ============================
function initDashboardCharts() {
  const weeks = ['M1','M2','M3','M4','M5','M6','M7','M8','M9','M10','M11','M12'];
  const biayaData = [14200,13800,14100,14500,13900,14300,14800,15100,14600,14200,13800,14100];
  const giziData  = [82,84,83,86,85,87,86,89,88,87,86,87];

  // Chart Tren
  const ctx1 = document.getElementById('chartTren');
  if(!ctx1) return;
  if(state.charts.tren) state.charts.tren.destroy();
  state.charts.tren = new Chart(ctx1, {
    type: 'line',
    data: {
      labels: weeks,
      datasets: [
        {
          label: 'Biaya (Rp×100)',
          data: biayaData.map(v => v/100),
          borderColor: '#14b8a6',
          backgroundColor: 'rgba(20,184,166,0.08)',
          fill: true, tension: 0.4,
          pointRadius: 3, pointBackgroundColor: '#14b8a6',
        },
        {
          label: 'Skor Gizi',
          data: giziData,
          borderColor: '#22c55e',
          backgroundColor: 'rgba(34,197,94,0.08)',
          fill: true, tension: 0.4,
          pointRadius: 3, pointBackgroundColor: '#22c55e',
          yAxisID: 'y2',
        }
      ]
    },
    options: chartDefaults({
      scales: {
        x:  { ticks: { color: '#475569', font:{ size:10 } }, grid: { color:'rgba(255,255,255,0.03)' } },
        y:  { ticks: { color: '#475569', font:{ size:10 } }, grid: { color:'rgba(255,255,255,0.03)' } },
        y2: { position:'right', ticks:{ color:'#475569', font:{ size:10 } }, grid:{ display:false } }
      }
    })
  });

  // Chart Bahan
  const ctx2 = document.getElementById('chartBahan');
  if(!ctx2) return;
  if(state.charts.bahan) state.charts.bahan.destroy();
  state.charts.bahan = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: bahanData.map(b => b.name),
      datasets: [{
        label: 'Stok (%)',
        data: bahanData.map(b => b.stok),
        backgroundColor: bahanData.map(b =>
          b.stok >= 85 ? 'rgba(34,197,94,0.65)' :
          b.stok >= 65 ? 'rgba(245,158,11,0.65)' : 'rgba(239,68,68,0.65)'
        ),
        borderRadius: 4,
      }]
    },
    options: chartDefaults({
      plugins: { legend:{ display:false } },
      scales: {
        x: { ticks:{ color:'#475569', font:{ size:8 }, maxRotation:45 }, grid:{ display:false } },
        y: { ticks:{ color:'#475569', font:{ size:10 } }, grid:{ color:'rgba(255,255,255,0.03)' }, max:100 }
      }
    })
  });
}


function chartDefaults(extra = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 800,
      easing: 'easeOutQuart'
    },
    plugins: {
      legend: { labels:{ color:'#94a3b8', font:{ size:11 } } },
      ...( extra.plugins || {} )
    },
    scales: extra.scales || {},
    ...Object.fromEntries(Object.entries(extra).filter(([k]) => !['plugins','scales'].includes(k)))
  };
}

function animatePageEnter(page) {
  if(!page || !window.gsap) return;

  const targets = page.querySelectorAll('.card, .grid-4 > div, .grid-3 > div, .grid-2 > div, .chart-frame');
  gsap.killTweensOf(targets);

  gsap.fromTo(targets,
    { opacity: 0, y: 16 },
    {
      opacity: 1,
      y: 0,
      duration: 0.45,
      ease: 'power2.out',
      stagger: 0.04,
      clearProps: 'transform'
    }
  );
}

function bindMicroInteractions(root = document) {
  if(!window.gsap) return;
  const elements = root.querySelectorAll('.btn-primary, .btn-secondary, .btn-danger, .btn-warning, .nav-item, .ing-chip, .menu-card, .card, .chart-frame');
  elements.forEach(el => {
    if(el.dataset.motionBound === '1') return;
    el.dataset.motionBound = '1';
    el.addEventListener('mouseenter', () => {
      gsap.to(el, { y: -2, scale: 1.01, duration: 0.18, ease: 'power2.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { y: 0, scale: 1, duration: 0.2, ease: 'power2.out' });
    });
  });
}

function resizeVisibleCharts() {
  Object.values(state.charts).forEach(chart => {
    if(chart && typeof chart.resize === 'function') {
      chart.resize();
      chart.update('none');
    }
  });

  if(state.leafletMap) {
    setTimeout(() => {
      try {
        state.leafletMap.invalidateSize(true);
      } catch (e) {}
    }, 80);
  }
}
