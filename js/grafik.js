/**
 * grafik.js — Grafik analitik SVG interaktif murni tanpa pustaka eksternal/CDN (gas-scale-turbo2 §4.7).
 * 1) Bar Chart Berkelompok: Pendaftar vs Kuota per Jalur
 * 2) Horizontal Bar Chart: Top 10 Sekolah Asal (SD/MI)
 * 3) Smooth Area/Line Chart: Tren Pendaftar Harian
 * 4) Doughnut Chart: Proporsi Status Verifikasi & Gender
 */
(function (w) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function pasangTip(wrap) {
    var tip = wrap.querySelector('.chart-tip');
    if (!tip) return;
    wrap.addEventListener('mousemove', function (e) {
      var t = e.target.closest && e.target.closest('[data-tip]');
      if (!t) { tip.style.display = 'none'; return; }
      tip.textContent = t.getAttribute('data-tip');
      tip.style.display = 'block';
      var r = wrap.getBoundingClientRect();
      var x = Math.min(r.width - 140, Math.max(8, e.clientX - r.left + 10));
      var y = Math.max(8, e.clientY - r.top - 32);
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    });
    wrap.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
  }

  function barJalur(el, items) {
    if (!el) return;
    if (!items || !items.length) {
      el.innerHTML = '<div class="empty-state"><p>Belum ada data jalur untuk ditampilkan.</p></div>';
      return;
    }
    var W = 520, H = 225, padL = 38, padR = 16, padT = 22, padB = 34;
    var maxV = Math.max(10, Math.max.apply(null, items.map(function (i) { return Math.max(i.pendaftar, i.kuota); })));
    maxV = Math.ceil(maxV / 10) * 10;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var step = plotW / items.length;
    var bw = Math.min(28, step * 0.28);

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="225" role="img" aria-label="Grafik Pendaftar vs Kuota">';
    for (var g = 0; g <= 4; g++) {
      var y = padT + (plotH * g / 4);
      var val = Math.round(maxV - (maxV * g / 4));
      svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#E2E8E5" stroke-width="1"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#5B6B65">' + val + '</text>';
    }

    items.forEach(function (it, idx) {
      var cx = padL + step * idx + step / 2;
      var hP = (it.pendaftar / maxV) * plotH;
      var hK = (it.kuota / maxV) * plotH;
      svg += '<rect data-tip="' + esc(it.nama + ' — Pendaftar: ' + it.pendaftar) + '" x="' + (cx - bw - 3) + '" y="' + (padT + plotH - hP) + '" width="' + bw + '" height="' + Math.max(2, hP) + '" rx="4" fill="#1B6B4F"/>';
      svg += '<rect data-tip="' + esc(it.nama + ' — Kuota: ' + it.kuota) + '" x="' + (cx + 3) + '" y="' + (padT + plotH - hK) + '" width="' + bw + '" height="' + Math.max(2, hK) + '" rx="4" fill="#CBD5E1"/>';
      svg += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#18221E">' + esc(it.nama) + '</text>';
    });
    svg += '</svg>';
    var leg = '<div class="flex items-center gap-4 text-xs text-muted" style="justify-content:flex-end;margin-bottom:4px">' +
      '<span class="flex items-center gap-2"><i style="width:10px;height:10px;border-radius:3px;background:#1B6B4F;display:inline-block"></i>Pendaftar</span>' +
      '<span class="flex items-center gap-2"><i style="width:10px;height:10px;border-radius:3px;background:#CBD5E1;display:inline-block"></i>Kuota</span></div>';
    el.innerHTML = leg + svg + '<div class="chart-tip"></div>';
    pasangTip(el);
  }

  function barSekolah(el, items) {
    if (!el) return;
    if (!items || !items.length) {
      el.innerHTML = '<div class="empty-state"><p>Belum ada data asal sekolah.</p></div>';
      return;
    }
    var maxV = Math.max(1, items[0].jumlah);
    var html = '<div class="stack-sm" style="padding:4px 0">';
    items.slice(0, 8).forEach(function (it) {
      var pct = Math.max(6, Math.round((it.jumlah / maxV) * 100));
      html += '<div style="display:grid;grid-template-columns:150px 1fr 34px;gap:10px;align-items:center">' +
        '<span class="text-xs" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#18221E;font-weight:500" title="' + esc(it.nama) + '">' + esc(it.nama) + '</span>' +
        '<div class="progress-track" style="height:10px"><div class="progress-fill" data-tip="' + esc(it.nama + ': ' + it.jumlah + ' pendaftar') + '" style="width:' + pct + '%"></div></div>' +
        '<span class="text-xs tabular" style="text-align:right;font-weight:700;color:#1B6B4F">' + it.jumlah + '</span>' +
      '</div>';
    });
    html += '</div><div class="chart-tip"></div>';
    el.innerHTML = html;
    pasangTip(el);
  }

  function areaTren(el, items) {
    if (!el) return;
    if (!items || !items.length) {
      el.innerHTML = '<div class="empty-state"><p>Belum ada data tren harian.</p></div>';
      return;
    }
    var W = 520, H = 225, padL = 34, padR = 18, padT = 20, padB = 34;
    var maxV = Math.max(5, Math.max.apply(null, items.map(function (i) { return i.jumlah; })));
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var pts = items.map(function (it, idx) {
      var x = items.length === 1 ? (padL + plotW / 2) : (padL + (plotW * idx / (items.length - 1)));
      var y = padT + plotH - ((it.jumlah / maxV) * plotH);
      return { x: x, y: y, t: it.tanggal, v: it.jumlah };
    });

    var dLine = pts.map(function (p, i) { return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
    var dArea = dLine + ' L' + pts[pts.length - 1].x.toFixed(1) + ',' + (padT + plotH) + ' L' + pts[0].x.toFixed(1) + ',' + (padT + plotH) + ' Z';

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="225" role="img" aria-label="Tren Pendaftar Harian">' +
      '<defs><linearGradient id="gTren" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1B6B4F" stop-opacity="0.22"/><stop offset="100%" stop-color="#1B6B4F" stop-opacity="0.01"/></linearGradient></defs>';

    for (var g = 0; g <= 4; g++) {
      var gy = padT + (plotH * g / 4);
      var gv = Math.round(maxV - (maxV * g / 4));
      svg += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="#E2E8E5"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#5B6B65">' + gv + '</text>';
    }
    svg += '<path d="' + dArea + '" fill="url(#gTren)"/>';
    svg += '<path d="' + dLine + '" fill="none" stroke="#1B6B4F" stroke-width="2.5" stroke-linejoin="round"/>';
    pts.forEach(function (p, idx) {
      svg += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.5" fill="#FFFFFF" stroke="#1B6B4F" stroke-width="2.2" data-tip="' + esc(p.t + ': ' + p.v + ' pendaftar') + '"/>';
      if (items.length <= 7 || idx % 2 === 0 || idx === items.length - 1) {
        svg += '<text x="' + p.x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10.5" fill="#5B6B65">' + esc(p.t.slice(5)) + '</text>';
      }
    });
    svg += '</svg><div class="chart-tip"></div>';
    el.innerHTML = svg;
    pasangTip(el);
  }

  function donatStatus(el, kpi) {
    if (!el || !kpi) return;
    var segs = [
      { label: 'Diterima', val: kpi.diterima || 0, color: '#166534' },
      { label: 'Berkas Lengkap', val: kpi.lengkap || 0, color: '#1B6B4F' },
      { label: 'Menunggu Verifikasi', val: kpi.menunggu || 0, color: '#1E40AF' },
      { label: 'Perlu Perbaikan', val: kpi.perbaikan || 0, color: '#B45309' },
      { label: 'Tidak Diterima', val: kpi.ditolak || 0, color: '#991B1B' }
    ];
    var total = Math.max(1, kpi.total || 0);
    var r = 64, circ = 2 * Math.PI * r, offset = 0;

    var svg = '<svg width="164" height="164" viewBox="0 0 164 164" role="img" aria-label="Distribusi Status Verifikasi">';
    svg += '<circle cx="82" cy="82" r="' + r + '" fill="none" stroke="#E2E8E5" stroke-width="20"/>';
    segs.forEach(function (s) {
      if (!s.val) return;
      var len = (s.val / total) * circ;
      svg += '<circle cx="82" cy="82" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="20" ' +
        'stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) + '" ' +
        'stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 82 82)" ' +
        'data-tip="' + esc(s.label + ': ' + s.val + ' (' + Math.round((s.val / total) * 100) + '%)') + '"/>';
      offset += len;
    });
    svg += '<text x="82" y="78" text-anchor="middle" font-size="22" font-weight="700" fill="#18221E">' + (kpi.total || 0) + '</text>';
    svg += '<text x="82" y="96" text-anchor="middle" font-size="11" fill="#5B6B65">Pendaftar</text></svg>';

    var leg = '<div class="stack-sm" style="flex:1;min-width:160px">';
    segs.forEach(function (s) {
      leg += '<div class="flex items-center justify-between text-xs"><span class="flex items-center gap-2">' +
        '<i style="width:9px;height:9px;border-radius:50%;background:' + s.color + ';display:inline-block"></i>' + esc(s.label) + '</span>' +
        '<strong class="tabular">' + s.val + '</strong></div>';
    });
    leg += '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #E2E8E5" class="flex items-center justify-between text-xs text-muted">' +
      '<span>Laki-laki: <strong class="tabular" style="color:#18221E">' + (kpi.laki || 0) + '</strong></span>' +
      '<span>Perempuan: <strong class="tabular" style="color:#18221E">' + (kpi.perempuan || 0) + '</strong></span></div></div>';

    el.innerHTML = '<div class="flex items-center gap-4 flex-wrap" style="justify-content:center">' + svg + leg + '</div><div class="chart-tip"></div>';
    pasangTip(el);
  }

  w.GRAFIK = { barJalur: barJalur, barSekolah: barSekolah, areaTren: areaTren, donatStatus: donatStatus };
})(window);
