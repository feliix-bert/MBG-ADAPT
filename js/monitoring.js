// ============================
// MONITORING — LEAFLET MAP
// ============================
function initMonitoringMap() {
  if(state.mapInitialized) {
    setTimeout(() => {
      try {
        state.leafletMap && state.leafletMap.invalidateSize(true);
      } catch (e) {}
    }, 90);
    return;
  }
  state.mapInitialized = true;

  const map = L.map('leaflet-map', {
    center: [-2.5, 118],
    zoom: 5,
    zoomControl: true,
    attributionControl: false,
  });
  state.leafletMap = map;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 10,
    opacity: 0.45,
    className: 'map-tiles',
  }).addTo(map);

  L.control.attribution({ prefix: false }).addTo(map);

  const statusColors = {
    optimal: '#22c55e',
    normal:  '#14b8a6',
    waspada: '#f59e0b',
    krisis:  '#ef4444',
  };

  const statusLabels = { optimal:'✅ Optimal', normal:'🟢 Normal', waspada:'⚠️ Waspada', krisis:'🔴 Krisis' };

  provinsiData.forEach(p => {
    const color  = statusColors[p.status] || '#14b8a6';
    const radius = Math.max(6, Math.min(14, 6 + Math.sqrt(p.penerima / 180000)));
    const capaian = Math.round((p.sppg / p.targetSppg) * 100);

    const marker = L.circleMarker([p.lat, p.lng], {
      radius,
      fillColor: color,
      color: '#08111f',
      weight: 1.5,
      opacity: 0.95,
      fillOpacity: 0.88,
      interactive: true,
    }).addTo(map);

    if(p.status === 'krisis') {
      L.circleMarker([p.lat, p.lng], {
        radius: radius + 5,
        fillColor: 'transparent',
        color: color,
        weight: 1.2,
        opacity: 0.35,
        fillOpacity: 0,
        interactive: false,
      }).addTo(map);
    }

    const bar = `<div style="width:100%;height:4px;background:rgba(255,255,255,0.15);border-radius:2px;margin-top:4px;overflow:hidden;">
      <div style="height:100%;width:${capaian}%;background:${capaian>=80?'#22c55e':capaian>=60?'#14b8a6':'#f59e0b'};border-radius:2px;"></div>
    </div>`;

    const popupContent = `
      <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:200px;">
        <div style="font-family:'Sora',sans-serif;font-weight:700;font-size:0.9rem;color:#14b8a6;margin-bottom:0.5rem;">📍 ${p.name}</div>
        <div style="display:flex;justify-content:space-between;margin-bottom:3px;font-size:0.78rem;"><span style="color:#94a3b8;">Status MBG</span><span style="font-weight:600;">${statusLabels[p.status]}</span></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:3px;font-size:0.78rem;"><span style="color:#94a3b8;">Penerima</span><span style="font-weight:600;">${p.penerima.toLocaleString('id-ID')}</span></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:3px;font-size:0.78rem;"><span style="color:#94a3b8;">SPPG Aktif</span><span style="font-weight:600;">${p.sppg} / ${p.targetSppg}</span></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:3px;font-size:0.78rem;"><span style="color:#94a3b8;">Capaian SPPG</span><span style="font-weight:600;">${capaian}%</span></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:0.78rem;">
          <span style="color:#94a3b8;">Kasus Keracunan</span>
          <span style="font-weight:600;color:${p.keracunan>50?'#ef4444':'inherit'}">${p.keracunan>0 ? p.keracunan+' kasus' : '—'}</span>
        </div>
        ${bar}
      </div>`;

    marker.bindPopup(L.popup({
      className: 'map-tooltip-custom',
      closeButton: false,
      offset: [0, -5],
    }).setContent(popupContent));

    marker.on('mouseover', function() { this.openPopup(); });
    marker.on('click', function() { this.openPopup(); });
  });

  const style = document.createElement('style');
  style.textContent = `
    .leaflet-popup-content-wrapper {
      background: #162035 !important;
      border: 1px solid rgba(255,255,255,0.07) !important;
      border-radius: 10px !important;
      box-shadow: 0 8px 32px rgba(0,0,0,0.6) !important;
      color: #f0f6ff !important;
      padding: 0 !important;
    }
    .leaflet-popup-content { margin: 12px 14px !important; }
    .leaflet-popup-tip-container { display:none !important; }
    .leaflet-control-zoom a {
      background: #0d1525 !important; color: #94a3b8 !important;
      border-color: rgba(255,255,255,0.1) !important;
    }
    .leaflet-control-zoom a:hover { background: #162035 !important; color: #f0f6ff !important; }
    .leaflet-bar { border: 1px solid rgba(255,255,255,0.1) !important; }
  `;
  document.head.appendChild(style);

  renderProvinsiTable(provinsiData);

  setTimeout(() => {
    try {
      map.invalidateSize(true);
    } catch (e) {}
  }, 120);
}

function renderProvinsiTable(data) {
  const tbody = document.getElementById('provinsi-tbody');
  if(!tbody) return;
  const statusBadge = {
    optimal: '<span class="chip chip-green">✅ Optimal</span>',
    normal:  '<span class="chip chip-teal">🟢 Normal</span>',
    waspada: '<span class="chip chip-orange">⚠️ Waspada</span>',
    krisis:  '<span class="chip chip-red">🔴 Krisis</span>',
  };
  tbody.innerHTML = data.map(p => {
    const capaian = Math.round((p.sppg / p.targetSppg) * 100);
    return `<tr>
      <td>📍 ${p.name}</td>
      <td>${p.penerima.toLocaleString('id-ID')}</td>
      <td>${p.sppg.toLocaleString('id-ID')}</td>
      <td>${p.targetSppg.toLocaleString('id-ID')}</td>
      <td>
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <div style="width:55px;height:4px;background:rgba(255,255,255,0.07);border-radius:2px;overflow:hidden;">
            <div style="height:100%;width:${capaian}%;background:${capaian>=80?'var(--accent-green)':capaian>=60?'var(--accent-teal)':'var(--accent-orange)'};border-radius:2px;"></div>
          </div>
          <span style="font-size:0.72rem;font-weight:600;">${capaian}%</span>
        </div>
      </td>
      <td>${statusBadge[p.status] || statusBadge.normal}</td>
      <td style="color:${p.keracunan>50?'var(--accent-red)':p.keracunan>0?'var(--accent-orange)':'var(--text-muted)'};">
        ${p.keracunan>0 ? p.keracunan+' kasus' : '—'}
      </td>
    </tr>`;
  }).join('');
}

function filterProvinsi(q) {
  const filtered = provinsiData.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
  renderProvinsiTable(filtered);
}

function sortProvinsi(by) {
  const sorted = [...provinsiData].sort((a,b) => {
    if(by === 'penerima') return b.penerima - a.penerima;
    if(by === 'sppg')     return b.sppg - a.sppg;
    if(by === 'status') {
      const order = { optimal:0, normal:1, waspada:2, krisis:3 };
      return (order[a.status]??1) - (order[b.status]??1);
    }
    return 0;
  });
  renderProvinsiTable(sorted);
}
