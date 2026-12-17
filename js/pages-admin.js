/**
 * pages-admin.js — Panel Panitia & Admin PMBM MTsN 8 Tulungagung.
 * - #/admin/dashboard (5 KPI + 4 Grafik SVG Interaktif + 5 Pendaftar Terbaru)
 * - #/admin/pendaftar (Master Data + Multi-Filter + Paginasi + Ekspor Excel/CSV & Laporan PDF Resmi)
 * - #/admin/verifikasi (Split-Screen 55/45 Pratinjau Berkas Drive + Zoom + Keputusan + WA)
 * - #/admin/dokumen (GAS Doc Engine: Scan Template Google Docs + Terbitkan Surat Resmi Ber-QR)
 * - #/admin/notifikasi (Notifikasi WA Fonnte, Matriks Kejadian, Antrean Non-Blocking, Blast Batch & CRM Kontak)
 * - #/admin/pengaturan (Tahun Ajaran, Buka/Tutup, Jalur & Kuota, Akun Panitia, Keamanan & Migrasi Database)
 */
(function (w) {
  'use strict';

  function bootCfg() {
    return (Sesi.boot && Sesi.boot.pengaturan) || { NAMA_INSTITUSI: 'MTsN 8 Tulungagung', TAHUN_AJARAN_AKTIF: '2026/2027', DAFTAR_JALUR: [] };
  }

  // ============================================
  // 1. DASHBOARD ANALITIK (#/admin/dashboard)
  // ============================================
  Router.daftar('admin-dashboard', {
    judul: 'Dashboard Analitik',
    admin: true,
    muat: function () { return [['dash.data', {}]]; },
    render: function (ctx) {
      var st = w.HST['admin-dashboard'] || { tahun: '' };
      w.HST['admin-dashboard'] = st;
      var payload = st.tahun ? { tahun: st.tahun } : {};

      return Q('dash.data', payload, { paksa: ctx.paksa }).then(function (d) {
        if (ctx.basi()) return;
        var k = d.kpi || {};
        var tahunList = (Sesi.boot && Sesi.boot.tahunList) || [d.tahun];

        ctx.el.innerHTML = '<div class="stack">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '  <div><h2 style="font-size:22px">Ringkasan Statistik PMBM</h2><p class="text-sm text-muted" style="margin:2px 0 0">Pantauan pendaftar real-time Tahun Ajaran ' + esc(d.tahun) + ' · respons ' + (API.lastMs || 0) + ' ms</p></div>' +
          '  <div class="flex items-center gap-2">' +
          '    <select id="dash-tahun" class="select" style="width:auto;min-height:38px">' +
                 tahunList.map(function (t) { return '<option value="' + esc(t) + '"' + (t === d.tahun ? ' selected' : '') + '>TA ' + esc(t) + '</option>'; }).join('') +
          '    </select>' +
          '    <button type="button" class="btn btn-sm" id="btn-segarkan-dash">' + IKON('refresh', 'ic-sm') + ' Segarkan</button>' +
          '  </div>' +
          '</div>' +

          // 5 KPI Cards
          '<div class="grid-5">' +
          '  <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Total Pendaftar</span><span class="kpi-ic" style="background:var(--surface-muted);color:var(--ink)">' + IKON('users', 'ic-sm') + '</span></div>' +
          '    <div class="flex items-center justify-between"><span class="kpi-val tabular">' + (k.total || 0) + '</span><span class="badge badge-neutral">Semua</span></div></div>' +
          '  <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Menunggu Verifikasi</span><span class="kpi-ic" style="background:var(--pending-bg);color:var(--pending-text)">' + IKON('clock', 'ic-sm') + '</span></div>' +
          '    <div class="flex items-center justify-between"><span class="kpi-val tabular" style="color:var(--pending-text)">' + (k.menunggu || 0) + '</span><span class="badge badge-pending">Antrean</span></div></div>' +
          '  <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Berkas Lengkap</span><span class="kpi-ic" style="background:var(--primary-tint);color:var(--primary)">' + IKON('file-check', 'ic-sm') + '</span></div>' +
          '    <div class="flex items-center justify-between"><span class="kpi-val tabular" style="color:var(--primary)">' + (k.lengkap || 0) + '</span><span class="badge badge-primary">Valid</span></div></div>' +
          '  <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Perlu Perbaikan</span><span class="kpi-ic" style="background:var(--warn-bg);color:var(--warn-text)">' + IKON('alert', 'ic-sm') + '</span></div>' +
          '    <div class="flex items-center justify-between"><span class="kpi-val tabular" style="color:var(--warn-text)">' + (k.perbaikan || 0) + '</span><span class="badge badge-warn">Revisi</span></div></div>' +
          '  <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Diterima</span><span class="kpi-ic" style="background:var(--ok-bg);color:var(--ok-text)">' + IKON('check-circle', 'ic-sm') + '</span></div>' +
          '    <div class="flex items-center justify-between"><span class="kpi-val tabular" style="color:var(--ok-text)">' + (k.diterima || 0) + '</span><span class="badge badge-ok">Lulus</span></div></div>' +
          '</div>' +

          // 2x2 Charts Grid
          '<div class="grid-2">' +
          '  <div class="card"><div class="card-head"><div><h3 class="card-title">Pendaftar vs Kuota per Jalur</h3><p class="card-sub">Perbandingan daya tampung masing-masing jalur</p></div><span class="badge badge-primary">TA ' + esc(d.tahun) + '</span></div><div id="ch-jalur" class="chart-box"></div></div>' +
          '  <div class="card"><div class="card-head"><div><h3 class="card-title">Top Sekolah Asal (SD/MI)</h3><p class="card-sub">Sebaran pendaftar berdasarkan sekolah asal terbanyak</p></div><span class="badge badge-neutral">Teratas</span></div><div id="ch-sekolah" class="chart-box"></div></div>' +
          '  <div class="card"><div class="card-head"><div><h3 class="card-title">Tren Pendaftar Harian</h3><p class="card-sub">Aktivitas masuk pendaftar terbaru</p></div><span class="badge badge-ok">Aktif</span></div><div id="ch-tren" class="chart-box"></div></div>' +
          '  <div class="card"><div class="card-head"><div><h3 class="card-title">Distribusi Status &amp; Gender</h3><p class="card-sub">Proporsi hasil verifikasi seluruh pendaftar</p></div><span class="badge badge-neutral tabular">' + (k.total || 0) + ' Total</span></div><div id="ch-status" class="chart-box"></div></div>' +
          '</div>' +

          // Recent 5 Applicants
          '<div class="card" style="padding:0;overflow:hidden">' +
          '  <div style="padding:18px 22px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
          '    <div><h3 class="card-title">Pendaftar Terbaru</h3><p class="card-sub">5 calon murid terakhir yang masuk ke sistem</p></div>' +
          '    <a href="#/admin/pendaftar" class="btn btn-sm">Lihat Semua Pendaftar ' + IKON('arrow-right', 'ic-sm') + '</a>' +
          '  </div>' +
          '  <div class="table-wrap"><table class="table"><thead><tr><th>No. Daftar</th><th>Nama Lengkap</th><th>Asal Sekolah</th><th>Jalur</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
               ((d.terbaru && d.terbaru.length)
                 ? d.terbaru.map(function (r) {
                     return '<tr><td class="tabular" style="font-weight:600">' + esc(r.ID_Pendaftaran) + '</td>' +
                       '<td style="font-weight:600">' + esc(r.Nama_Lengkap) + '</td>' +
                       '<td class="text-muted">' + esc(r.Asal_Sekolah) + '</td>' +
                       '<td>' + esc(r.Jalur_Pendaftaran) + '</td>' +
                       '<td>' + badgeStatus(r.Status_Verifikasi) + '</td>' +
                       '<td style="text-align:right"><a href="#/admin/verifikasi?id=' + encodeURIComponent(r.id) + '" class="btn btn-xs">Periksa</a></td></tr>';
                   }).join('')
                 : '<tr><td colspan="6"><div class="empty-state"><p>Belum ada pendaftar masuk pada Tahun Ajaran ini.</p></div></td></tr>') +
          '  </tbody></table></div>' +
          '</div>' +
        '</div>';

        ctx.nanti(function (root) {
          GRAFIK.barJalur(root.querySelector('#ch-jalur'), d.chartJalur);
          GRAFIK.barSekolah(root.querySelector('#ch-sekolah'), d.chartSekolah);
          GRAFIK.areaTren(root.querySelector('#ch-tren'), d.chartTren);
          GRAFIK.donatStatus(root.querySelector('#ch-status'), k);

          root.querySelector('#dash-tahun').addEventListener('change', function () {
            st.tahun = this.value;
            Router.muatUlang(false);
          });
          root.querySelector('#btn-segarkan-dash').addEventListener('click', function () {
            Router.muatUlang(true);
            toast('Memuat ulang data terbaru dari server...');
          });
        });
      });
    }
  });

  // ============================================
  // 2. DATA MASTER PENDAFTAR & EKSPOR (#/admin/pendaftar)
  // ============================================
  Router.daftar('admin-pendaftar', {
    judul: 'Data Pendaftar',
    admin: true,
    muat: function () { return [['pendaftar.list', {}]]; },
    render: function (ctx) {
      var cfg = bootCfg();
      var st = w.HST['admin-pendaftar'] || { tahun: cfg.TAHUN_AJARAN_AKTIF || '2026/2027', jalur: '', status: '', gender: '', cari: '', hal: 1 };
      w.HST['admin-pendaftar'] = st;

      return Q('pendaftar.list', { tahun: st.tahun === 'SEMUA' ? 'SEMUA' : st.tahun }, { paksa: ctx.paksa }).then(function (res) {
        if (ctx.basi()) return;
        var semua = res.items || [];
        var tahunList = (Sesi.boot && Sesi.boot.tahunList) || [cfg.TAHUN_AJARAN_AKTIF];
        var jalurList = (cfg.DAFTAR_JALUR || []).map(function (j) { return j.nama; });

        function saring() {
          var q = (st.cari || '').trim().toLowerCase();
          return semua.filter(function (r) {
            if (st.jalur && r.Jalur_Pendaftaran !== st.jalur) return false;
            if (st.status && r.Status_Verifikasi !== st.status) return false;
            if (st.gender && r.Jenis_Kelamin !== st.gender) return false;
            if (q && (r.ID_Pendaftaran + ' ' + r.NISN + ' ' + r.Nama_Lengkap + ' ' + r.Asal_Sekolah + ' ' + r.No_WA_Aktif).toLowerCase().indexOf(q) === -1) return false;
            return true;
          });
        }

        function gambarTabel(root) {
          var filtered = saring();
          var perHal = 15;
          var totalHal = Math.max(1, Math.ceil(filtered.length / perHal));
          if (st.hal > totalHal) st.hal = 1;
          var slice = filtered.slice((st.hal - 1) * perHal, st.hal * perHal);

          root.querySelector('#tbl-count').textContent = 'Menampilkan ' + slice.length + ' dari ' + filtered.length + ' pendaftar';
          var tbody = root.querySelector('#tbl-body');
          tbody.innerHTML = slice.length
            ? slice.map(function (r) {
                var pesanWa = 'Assalamu\'alaikum ' + r.Nama_Lengkap + ', informasi dari Panitia PMBM ' + cfg.NAMA_INSTITUSI + ' terkait pendaftaran No. ' + r.ID_Pendaftaran + ' (Status: ' + r.Status_Verifikasi + ').';
                return '<tr>' +
                  '<td class="tabular" style="font-weight:600">' + esc(r.ID_Pendaftaran) + '</td>' +
                  '<td class="tabular">' + esc(r.NISN) + '</td>' +
                  '<td><div style="font-weight:600">' + esc(r.Nama_Lengkap) + '</div><div class="text-xs text-muted tabular">' + esc(r.No_WA_Aktif) + '</div></td>' +
                  '<td class="text-muted">' + esc(r.Asal_Sekolah) + '</td>' +
                  '<td><span class="badge badge-neutral">' + esc(r.Jalur_Pendaftaran) + '</span></td>' +
                  '<td>' + esc(r.Jenis_Kelamin) + '</td>' +
                  '<td>' + badgeStatus(r.Status_Verifikasi) + '</td>' +
                  '<td style="text-align:right;white-space:nowrap">' +
                  '  <a href="#/admin/verifikasi?id=' + encodeURIComponent(r.id) + '" class="btn btn-primary btn-xs">Verifikasi</a> ' +
                  '  <a href="' + waUrl(r.No_WA_Aktif, pesanWa) + '" target="_blank" rel="noopener" class="btn btn-xs" title="Chat WhatsApp">' + IKON('message', 'ic-sm') + '</a>' +
                  '</td></tr>';
              }).join('')
            : '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">' + IKON('search') + '</div><h3>Tidak Ada Data Sesuai Filter</h3><p>Coba ubah kata kunci pencarian atau tekan tombol Reset.</p></div></td></tr>';

          root.querySelector('#tbl-pag').innerHTML =
            '<button type="button" class="btn btn-xs" id="pg-prev"' + (st.hal <= 1 ? ' disabled' : '') + '>‹ Sebelumnya</button>' +
            '<span class="text-xs text-muted tabular">Hal ' + st.hal + ' / ' + totalHal + '</span>' +
            '<button type="button" class="btn btn-xs" id="pg-next"' + (st.hal >= totalHal ? ' disabled' : '') + '>Berikutnya ›</button>';

          var bp = root.querySelector('#pg-prev'), bn = root.querySelector('#pg-next');
          if (bp) bp.onclick = function () { st.hal--; gambarTabel(root); };
          if (bn) bn.onclick = function () { st.hal++; gambarTabel(root); };
        }

        ctx.el.innerHTML = '<div class="stack">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '  <div><h2 style="font-size:22px">Data Master Pendaftar</h2><p class="text-sm text-muted" style="margin:2px 0 0">Kelola, filter, verifikasi, dan ekspor data calon murid baru.</p></div>' +
          '  <div class="flex flex-wrap gap-2">' +
          '    <button type="button" class="btn btn-sm" id="btn-exp-csv">' + IKON('table', 'ic-sm') + ' Unduh Excel / CSV</button>' +
          '    <button type="button" class="btn btn-sm" id="btn-exp-pdf">' + IKON('print', 'ic-sm') + ' Unduh Laporan PDF Resmi</button>' +
          '  </div>' +
          '</div>' +

          '<div class="card" style="padding:14px"><div class="filter-bar">' +
          '  <input id="fl-cari" class="input" placeholder="Cari nama, NISN, nomor, atau asal sekolah..." value="' + esc(st.cari) + '">' +
          '  <select id="fl-tahun" class="select"><option value="SEMUA"' + (st.tahun === 'SEMUA' ? ' selected' : '') + '>Semua Tahun</option>' +
               tahunList.map(function (t) { return '<option value="' + esc(t) + '"' + (st.tahun === t ? ' selected' : '') + '>TA ' + esc(t) + '</option>'; }).join('') +
          '  </select>' +
          '  <select id="fl-jalur" class="select"><option value="">Semua Jalur</option>' +
               jalurList.map(function (j) { return '<option value="' + esc(j) + '"' + (st.jalur === j ? ' selected' : '') + '>' + esc(j) + '</option>'; }).join('') +
          '  </select>' +
          '  <select id="fl-status" class="select"><option value="">Semua Status</option>' +
               ['Menunggu Verifikasi', 'Berkas Lengkap', 'Perlu Perbaikan', 'Diterima', 'Tidak Diterima'].map(function (s) {
                 return '<option value="' + s + '"' + (st.status === s ? ' selected' : '') + '>' + s + '</option>';
               }).join('') +
          '  </select>' +
          '  <select id="fl-gender" class="select"><option value="">L / P</option><option value="L"' + (st.gender === 'L' ? ' selected' : '') + '>Laki-laki</option><option value="P"' + (st.gender === 'P' ? ' selected' : '') + '>Perempuan</option></select>' +
          '  <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-fl">Reset</button>' +
          '</div></div>' +

          '<div class="card" style="padding:0;overflow:hidden">' +
          '  <div class="table-wrap"><table class="table"><thead><tr><th>No. Pendaftaran</th><th>NISN</th><th>Nama &amp; WA</th><th>Asal Sekolah</th><th>Jalur</th><th>L/P</th><th>Status</th><th style="text-align:right">Aksi</th></tr></thead><tbody id="tbl-body"></tbody></table></div>' +
          '  <div style="padding:12px 16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
          '    <span id="tbl-count" class="text-xs text-muted"></span>' +
          '    <div id="tbl-pag" class="flex items-center gap-2"></div>' +
          '  </div>' +
          '</div>' +
        '</div>';

        ctx.nanti(function (root) {
          gambarTabel(root);
          root.querySelector('#fl-cari').addEventListener('input', debounce(function (e) { st.cari = e.target.value; st.hal = 1; gambarTabel(root); }, 150));
          root.querySelector('#fl-jalur').addEventListener('change', function () { st.jalur = this.value; st.hal = 1; gambarTabel(root); });
          root.querySelector('#fl-status').addEventListener('change', function () { st.status = this.value; st.hal = 1; gambarTabel(root); });
          root.querySelector('#fl-gender').addEventListener('change', function () { st.gender = this.value; st.hal = 1; gambarTabel(root); });
          root.querySelector('#fl-tahun').addEventListener('change', function () { st.tahun = this.value; st.hal = 1; Router.muatUlang(false); });
          root.querySelector('#btn-reset-fl').addEventListener('click', function () {
            st.cari = ''; st.jalur = ''; st.status = ''; st.gender = ''; st.hal = 1;
            root.querySelector('#fl-cari').value = '';
            root.querySelector('#fl-jalur').value = '';
            root.querySelector('#fl-status').value = '';
            root.querySelector('#fl-gender').value = '';
            gambarTabel(root);
          });

          // Ekspor Excel/CSV sesuai filter aktif
          root.querySelector('#btn-exp-csv').addEventListener('click', function () {
            var rows = saring();
            if (!rows.length) { toast('Tidak ada data untuk diunduh.', 'warn'); return; }
            var heads = ['No_Pendaftaran', 'Tanggal_Daftar', 'Tahun_Ajaran', 'Jalur', 'NISN', 'NIK', 'Nama_Lengkap', 'TTL', 'JK', 'Asal_Sekolah', 'Alamat', 'Nama_Ayah', 'Nama_Ibu', 'No_WA', 'Email', 'Status_Verifikasi', 'Catatan_Panitia'];
            var body = rows.map(function (r) {
              return [r.ID_Pendaftaran, r.Timestamp, r.Tahun_Ajaran, r.Jalur_Pendaftaran, r.NISN, r.NIK, r.Nama_Lengkap, (r.Tempat_Lahir || '') + ', ' + (r.Tanggal_Lahir || ''), r.Jenis_Kelamin, r.Asal_Sekolah, r.Alamat_Lengkap, r.Nama_Ayah, r.Nama_Ibu, r.No_WA_Aktif, r.Email_Opsional, r.Status_Verifikasi, r.Catatan_Panitia];
            });
            eksporCsvExcel('Rekap_PMBM_' + String(st.tahun).replace(/\//g, '-') + '.csv', heads, body);
            toast('Rekap Excel/CSV (' + rows.length + ' data) berhasil diunduh.');
          });

          // Cetak Laporan PDF Resmi Berkop Surat MTsN 8 Tulungagung
          root.querySelector('#btn-exp-pdf').addEventListener('click', function () {
            var rows = saring();
            var tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            var htmlPdf =
              '<div class="kop-surat"><div>' +
              '  <p style="font-weight:700">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>' +
              '  <h2>' + esc(cfg.NAMA_INSTITUSI || 'MTsN 8 TULUNGAGUNG') + '</h2>' +
              '  <p>' + esc(cfg.ALAMAT_INSTITUSI || 'Kabupaten Tulungagung, Jawa Timur') + '</p>' +
              '</div></div>' +
              '<h3 style="text-align:center;margin-bottom:4px">LAPORAN REKAPITULASI PENERIMAAN MURID BARU (PMBM)</h3>' +
              '<p style="text-align:center;font-size:10pt;margin-top:0">Tahun Ajaran: ' + esc(st.tahun) + ' · Jalur: ' + esc(st.jalur || 'Semua') + ' · Status: ' + esc(st.status || 'Semua') + ' · Total: ' + rows.length + ' Calon Murid</p>' +
              '<table class="print-table"><thead><tr><th>No</th><th>No. Daftar</th><th>NISN</th><th>Nama Lengkap</th><th>L/P</th><th>Asal Sekolah</th><th>Jalur</th><th>Status</th></tr></thead><tbody>' +
              rows.map(function (r, idx) {
                return '<tr><td>' + (idx + 1) + '</td><td>' + esc(r.ID_Pendaftaran) + '</td><td>' + esc(r.NISN) + '</td><td>' + esc(r.Nama_Lengkap) + '</td><td>' + esc(r.Jenis_Kelamin) + '</td><td>' + esc(r.Asal_Sekolah) + '</td><td>' + esc(r.Jalur_Pendaftaran) + '</td><td>' + esc(r.Status_Verifikasi) + '</td></tr>';
              }).join('') +
              '</tbody></table>' +
              '<div class="ttd-row"><div class="ttd-box"><p>Mengetahui,<br>Kepala Madrasah</p><div style="height:64px"></div><p><strong>( ........................................ )</strong></p></div>' +
              '<div class="ttd-box"><p>Tulungagung, ' + esc(tgl) + '<br>Ketua Panitia PMBM</p><div style="height:64px"></div><p><strong>' + esc((Sesi.me && Sesi.me.nama) || 'Panitia PMBM') + '</strong></p></div></div>';
            cetakHtml(htmlPdf);
          });
        });
      });
    }
  });

  // ============================================
  // 3. SPLIT-SCREEN VERIFIKASI BERKAS (#/admin/verifikasi?id=...)
  // ============================================
  Router.daftar('admin-verifikasi', {
    judul: 'Verifikasi Berkas',
    admin: true,
    muat: function (q) { return q.id ? [['pendaftar.detail', { id: q.id }]] : [['pendaftar.list', {}]]; },
    render: function (ctx) {
      var idTarget = ctx.q.id;
      var pr = idTarget
        ? Q('pendaftar.detail', { id: idTarget }, { paksa: ctx.paksa })
        : Q('pendaftar.list', {}).then(function (list) {
            var antre = (list.items || []).find(function (x) { return x.Status_Verifikasi === 'Menunggu Verifikasi' || x.Status_Verifikasi === 'Perlu Perbaikan'; }) || (list.items || [])[0];
            if (!antre) return null;
            return Q('pendaftar.detail', { id: antre.id });
          });

      return pr.then(function (d) {
        if (ctx.basi()) return;
        if (!d) {
          ctx.el.innerHTML = '<div class="card"><div class="empty-state"><div class="empty-icon">' + IKON('file-check') + '</div><h3>Belum Ada Pendaftar untuk Diverifikasi</h3><p>Data pendaftar akan tampil di sini secara otomatis saat calon murid mendaftar.</p><a href="#/admin/pendaftar" class="btn btn-primary">Ke Data Pendaftar</a></div></div>';
          return;
        }

        var berkas = d.Berkas || {};
        var tabList = [
          { k: 'pasFoto', label: 'Pas Foto' },
          { k: 'kk', label: 'Kartu Keluarga' },
          { k: 'akta', label: 'Akta Kelahiran' },
          { k: 'rapor', label: 'Rapor / SKL' },
          { k: 'pendukung', label: 'Sertifikat / KIP' }
        ];
        var aktifTab = tabList.find(function (t) { return !!berkas[t.k]; }) || tabList[0];
        var selectedStatus = d.Status_Verifikasi;
        var zoom = 100;

        function renderViewer(root) {
          var b = berkas[aktifTab.k];
          root.querySelector('#vw-title').textContent = aktifTab.label + ' — ' + d.Nama_Lengkap;
          var stage = root.querySelector('#vw-stage');
          if (!b) {
            stage.innerHTML = '<div class="empty-state"><div class="empty-icon">' + IKON('file') + '</div><h3>Berkas Tidak Diunggah</h3><p>Calon murid belum mengunggah dokumen ' + esc(aktifTab.label) + '.</p></div>';
          } else if (b.mimeType === 'application/pdf' && b.previewUrl && b.previewUrl.indexOf('drive.google.com') > -1) {
            stage.innerHTML = '<iframe src="' + esc(b.previewUrl) + '" style="width:100%;height:460px;border:0;border-radius:8px;background:#fff" title="Pratinjau PDF"></iframe>';
          } else {
            stage.innerHTML = '<img id="vw-img" src="' + esc(b.thumbUrl || b.previewUrl || '') + '" alt="Pratinjau ' + esc(aktifTab.label) + '" style="max-height:460px;border-radius:8px;border:1px solid var(--border);background:#fff;transition:transform 150ms;transform:scale(' + (zoom / 100) + ')">';
          }
          root.querySelector('#vw-zoom-lbl').textContent = zoom + '%';
        }

        ctx.el.innerHTML = '<div class="stack">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '  <div class="flex items-center gap-3"><a href="#/admin/pendaftar" class="btn btn-ghost btn-sm">' + IKON('arrow-left', 'ic-sm') + ' Kembali</a>' +
          '  <div><h2 class="tabular" style="font-size:19px">' + esc(d.ID_Pendaftaran) + ' — ' + esc(d.Nama_Lengkap) + '</h2>' +
          '  <span class="text-xs text-muted">Jalur ' + esc(d.Jalur_Pendaftaran) + ' · ' + esc(d.Asal_Sekolah) + '</span></div></div>' +
          '  <div id="verif-badge-top">' + badgeStatus(d.Status_Verifikasi) + '</div>' +
          '</div>' +

          '<div class="split-verify">' +
          // Panel Kiri 55%: Pratinjau Berkas Drive
          '  <div class="card" style="padding:0;overflow:hidden">' +
          '    <div class="doc-tabs">' +
                 tabList.map(function (t) {
                   return '<button type="button" class="doc-tab' + (t.k === aktifTab.k ? ' active' : '') + '" data-dtab="' + t.k + '">' + esc(t.label) + (berkas[t.k] ? ' ✓' : '') + '</button>';
                 }).join('') +
          '    </div>' +
          '    <div style="padding:10px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff">' +
          '      <span id="vw-title" class="text-sm" style="font-weight:600"></span>' +
          '      <div class="flex items-center gap-2">' +
          '        <button type="button" class="btn btn-ghost btn-xs" id="z-out" title="Perkecil">' + IKON('zoom-out', 'ic-sm') + '</button>' +
          '        <span id="vw-zoom-lbl" class="text-xs tabular text-muted">100%</span>' +
          '        <button type="button" class="btn btn-ghost btn-xs" id="z-in" title="Perbesar">' + IKON('zoom-in', 'ic-sm') + '</button>' +
          '      </div>' +
          '    </div>' +
          '    <div id="vw-stage" class="viewer-stage"></div>' +
          '    <div style="padding:12px 16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px">' +
          '      <span class="text-xs text-muted">Diunggah: ' + esc(d.Timestamp) + '</span>' +
                 (d.URL_Folder_Drive && d.URL_Folder_Drive !== '#'
                   ? '<a href="' + esc(d.URL_Folder_Drive) + '" target="_blank" rel="noopener" class="btn btn-xs">' + IKON('folder', 'ic-sm') + ' Buka Folder Drive</a>'
                   : '<span class="text-xs text-muted">Folder Drive tersinkron saat deploy</span>') +
          '    </div>' +
          '  </div>' +

          // Panel Kanan 45%: Biodata & Keputusan Verifikasi
          '  <div class="stack">' +
          '    <div class="card">' +
          '      <div class="card-head"><h3 class="card-title">Ringkasan Biodata</h3><span class="badge badge-primary">' + esc(d.Jalur_Pendaftaran) + '</span></div>' +
          '      <div class="grid-2 text-sm">' +
          '        <div><span class="text-xs text-muted">NISN</span><div class="tabular" style="font-weight:600">' + esc(d.NISN) + '</div></div>' +
          '        <div><span class="text-xs text-muted">NIK</span><div class="tabular">' + esc(d.NIK) + '</div></div>' +
          '        <div><span class="text-xs text-muted">Tempat, Tgl Lahir</span><div>' + esc(d.Tempat_Lahir) + ', ' + esc(d.Tanggal_Lahir) + '</div></div>' +
          '        <div><span class="text-xs text-muted">Jenis Kelamin</span><div>' + (d.Jenis_Kelamin === 'P' ? 'Perempuan' : 'Laki-laki') + '</div></div>' +
          '        <div><span class="text-xs text-muted">Orang Tua / Wali</span><div>' + esc(d.Nama_Ayah) + ' / ' + esc(d.Nama_Ibu) + '</div></div>' +
          '        <div><span class="text-xs text-muted">No. WhatsApp</span><div class="tabular" style="font-weight:600;color:var(--primary)">' + esc(d.No_WA_Aktif) + '</div></div>' +
          '      </div>' +
          '      <div class="mt-3 text-sm"><span class="text-xs text-muted">Alamat</span><div>' + esc(d.Alamat_Lengkap) + '</div></div>' +
          '    </div>' +

          '    <div class="card stack">' +
          '      <div><h3 class="card-title">Keputusan Verifikasi</h3><p class="card-sub">Status yang disimpan otomatis mengantrekan notifikasi WA/Email (jika aktif).</p></div>' +
          '      <div class="status-grid">' +
                   ['Berkas Lengkap', 'Perlu Perbaikan', 'Diterima', 'Tidak Diterima'].map(function (s) {
                     return '<button type="button" class="status-choice' + (selectedStatus === s ? ' selected' : '') + '" data-st-pick="' + s + '"><span class="badge-dot" style="color:' + (s === 'Diterima' ? '#166534' : s === 'Berkas Lengkap' ? '#1B6B4F' : s === 'Perlu Perbaikan' ? '#9A3412' : '#991B1B') + '"></span>' + s + '</button>';
                   }).join('') +
          '      </div>' +
          '      <div class="field"><label for="v-catatan">Catatan Panitia (Wajib jika Perlu Perbaikan)</label>' +
          '      <textarea id="v-catatan" class="textarea" placeholder="Tuliskan hasil pemeriksaan atau instruksi perbaikan berkas...">' + esc(d.Catatan_Panitia || '') + '</textarea></div>' +
          '      <button type="button" class="btn btn-primary btn-block" id="btn-simpan-verif">' + IKON('check-circle', 'ic-sm') + ' Simpan Status Verifikasi</button>' +
          '      <button type="button" class="btn btn-block" id="btn-kirim-wa">' + IKON('message', 'ic-sm') + ' Kirim Pesan WhatsApp Langsung (wa.me)</button>' +
          '    </div>' +
          '  </div>' +
          '</div>' +
        '</div>';

        ctx.nanti(function (root) {
          renderViewer(root);
          root.querySelectorAll('[data-dtab]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              root.querySelectorAll('[data-dtab]').forEach(function (b) { b.classList.remove('active'); });
              btn.classList.add('active');
              var k = btn.getAttribute('data-dtab');
              aktifTab = tabList.find(function (t) { return t.k === k; }) || tabList[0];
              zoom = 100;
              renderViewer(root);
            });
          });
          root.querySelector('#z-in').onclick = function () { if (zoom < 175) { zoom += 15; renderViewer(root); } };
          root.querySelector('#z-out').onclick = function () { if (zoom > 70) { zoom -= 15; renderViewer(root); } };

          root.querySelectorAll('[data-st-pick]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              root.querySelectorAll('[data-st-pick]').forEach(function (b) { b.classList.remove('selected'); });
              btn.classList.add('selected');
              selectedStatus = btn.getAttribute('data-st-pick');
            });
          });

          root.querySelector('#btn-simpan-verif').addEventListener('click', function () {
            var catatan = root.querySelector('#v-catatan').value.trim();
            if (selectedStatus === 'Perlu Perbaikan' && !catatan) {
              toast('Catatan panitia wajib diisi untuk status Perlu Perbaikan.', 'warn'); return;
            }
            var btn = this;
            btn.disabled = true; btn.textContent = 'Menyimpan...';
            // Simpan + perbarui dash.data & auth.boot dalam 1 panggilan tunggal (_sesudah)!
            T('pendaftar.verifikasi', { id: d.id, status: selectedStatus, catatan: catatan }, {
              lengkap: true,
              sesudah: [['auth.boot', {}], ['dash.data', {}], ['pendaftar.list', {}]]
            }).then(function (resFull) {
              var updated = resFull.data;
              btn.disabled = false; btn.innerHTML = IKON('check-circle', 'ic-sm') + ' Simpan Status Verifikasi';
              d = updated;
              root.querySelector('#verif-badge-top').innerHTML = badgeStatus(updated.Status_Verifikasi);
              if (resFull.sesudah && resFull.sesudah[0] && resFull.sesudah[0].ok) {
                Sesi.terapkanBoot(resFull.sesudah[0].data);
                Shell.gambarMenuAdmin('admin-verifikasi');
              }
              toast('Status "' + updated.Status_Verifikasi + '" berhasil disimpan.');
            }).catch(function (err) {
              btn.disabled = false; btn.innerHTML = IKON('check-circle', 'ic-sm') + ' Simpan Status Verifikasi';
              toast(err.message || 'Gagal menyimpan status.', 'error');
            });
          });

          root.querySelector('#btn-kirim-wa').addEventListener('click', function () {
            var cat = root.querySelector('#v-catatan').value.trim();
            var pesan = 'Assalamu\'alaikum *' + d.Nama_Lengkap + '*,\n\nInformasi dari Panitia PMBM MTsN 8 Tulungagung untuk No. Pendaftaran *' + d.ID_Pendaftaran + '*:\nStatus Verifikasi: *' + selectedStatus + '*\n' +
              (cat ? 'Catatan: ' + cat + '\n' : '') +
              '\nPantau detail melalui halaman Cek Status:\n' + location.origin + location.pathname + '#/cek-status';
            window.open(waUrl(d.No_WA_Aktif, pesan), '_blank', 'noopener');
          });
        });
      });
    }
  });

  // ============================================
  // 4. MESIN DOKUMEN RESMI BER-QR (GAS DOC ENGINE — #/admin/dokumen)
  // ============================================
  Router.daftar('admin-dokumen', {
    judul: 'Dokumen Resmi & QR',
    admin: true,
    muat: function () { return [['doc.listTemplate', {}], ['doc.listDokumen', {}]]; },
    render: function (ctx) {
      return Promise.all([
        Q('doc.listTemplate', {}, { paksa: ctx.paksa }),
        Q('doc.listDokumen', {}, { paksa: ctx.paksa })
      ]).then(function (res) {
        if (ctx.basi()) return;
        var templates = res[0] || [];
        var docs = res[1] || [];
        var cfg = bootCfg();

        ctx.el.innerHTML = '<div class="stack">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '  <div><h2 style="font-size:22px">Mesin Dokumen Resmi Ber-QR</h2><p class="text-sm text-muted" style="margin:2px 0 0">Terbitkan Surat Keterangan Diterima, Berita Acara, atau pindai template Google Docs ber-placeholder <code>{{...}}</code>.</p></div>' +
          '  <button type="button" class="btn btn-primary btn-sm" id="btn-tpl-baru">' + IKON('plus', 'ic-sm') + ' Tambah Template Google Docs</button>' +
          '</div>' +

          '<div class="grid-2">' +
             templates.map(function (t) {
               return '<div class="card flex" style="flex-direction:column;justify-content:space-between;gap:12px">' +
                 '<div><div class="flex items-center justify-between gap-2 mb-3"><span class="badge badge-primary">' + esc(t.kode) + '</span><span class="badge badge-neutral">' + esc(String(t.engine || 'html').toUpperCase()) + ' · v' + (t.versi || 1) + '</span></div>' +
                 '<h3 style="font-size:16px">' + esc(t.nama) + '</h3>' +
                 '<p class="text-xs text-muted mt-2">Bidang otomatis: ' + ((t.bidang || []).map(function (b) { return b.label; }).join(', ') || 'Standar') + '</p></div>' +
                 '<button type="button" class="btn btn-primary btn-sm" data-terbit-tpl="' + esc(t.id) + '">' + IKON('award', 'ic-sm') + ' Terbitkan Dokumen Ber-QR</button>' +
               '</div>';
             }).join('') +
          '</div>' +

          '<div class="card" style="padding:0;overflow:hidden">' +
          '  <div style="padding:16px 20px;border-bottom:1px solid var(--border)"><h3 class="card-title">Arsip Dokumen Terbit (Beku &amp; Terverifikasi HMAC)</h3></div>' +
          '  <div class="table-wrap"><table class="table"><thead><tr><th>Nomor Surat</th><th>Status</th><th>Kode Verifikasi QR</th><th>Terbit</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
               (docs.length
                 ? docs.map(function (d, idx) {
                     return '<tr><td class="tabular" style="font-weight:600">' + esc(d.nomor) + '</td>' +
                       '<td><span class="badge badge-ok">' + esc(d.status) + '</span></td>' +
                       '<td class="tabular text-xs">' + esc(d.kodeVerifikasi) + '</td>' +
                       '<td class="tabular text-xs text-muted">' + esc(d.terbit) + '</td>' +
                       '<td style="text-align:right;white-space:nowrap">' +
                         (d.berkas && d.berkas.pdfUrl ? '<a href="' + esc(d.berkas.pdfUrl) + '" target="_blank" rel="noopener" class="btn btn-xs">PDF Drive</a> ' : '') +
                         '<button type="button" class="btn btn-xs" data-cetak-doc="' + idx + '">' + IKON('print', 'ic-sm') + ' Cetak</button> ' +
                         '<a href="#/verifikasi-qr?kode=' + encodeURIComponent(d.kodeVerifikasi) + '" class="btn btn-xs">Cek QR</a>' +
                       '</td></tr>';
                   }).join('')
                 : '<tr><td colspan="5"><div class="empty-state"><p>Belum ada dokumen resmi diterbitkan.</p></div></td></tr>') +
          '  </tbody></table></div>' +
          '</div>' +
        '</div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('[data-terbit-tpl]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var tpl = templates.find(function (x) { return x.id === btn.getAttribute('data-terbit-tpl'); });
              if (!tpl) return;
              var formHtml = '<form id="f-doc-terbit" class="stack-sm">' +
                (tpl.bidang || []).map(function (b) {
                  return '<div class="field"><label>' + esc(b.label) + (b.wajib ? ' <span class="req">*</span>' : '') + '</label>' +
                    (b.tipe === 'textarea'
                      ? '<textarea class="textarea" name="' + esc(b.kunci) + '"' + (b.wajib ? ' required' : '') + '></textarea>'
                      : '<input class="input" type="' + (b.tipe === 'number' ? 'number' : b.tipe === 'date' ? 'date' : 'text') + '" name="' + esc(b.kunci) + '"' + (b.wajib ? ' required' : '') + '>') +
                    '</div>';
                }).join('') + '</form>';
              Modal.buka('Terbitkan: ' + tpl.nama, formHtml,
                '<button type="button" class="btn" data-close-modal="1">Batal</button>' +
                '<button type="button" class="btn btn-primary" id="btn-go-terbit">Terbitkan &amp; Generate QR</button>');
              document.getElementById('btn-go-terbit').onclick = function () {
                var fd = new FormData(document.getElementById('f-doc-terbit'));
                var dataIsian = {};
                fd.forEach(function (v, k) { dataIsian[k] = v; });
                this.disabled = true; this.textContent = 'Menerbitkan...';
                T('doc.terbitkan', { templateId: tpl.id, dataIsian: dataIsian }, { sesudah: [['doc.listDokumen', {}]] }).then(function (out) {
                  Modal.tutup();
                  toast('Dokumen terbit dengan Nomor: ' + out.nomor);
                  Router.muatUlang(false);
                }).catch(function (err) {
                  toast(err.message || 'Gagal menerbitkan dokumen.', 'error');
                });
              };
            });
          });

          root.querySelector('#btn-tpl-baru').addEventListener('click', function () {
            Modal.buka('Tambah Template Dokumen (Google Docs / HTML)',
              '<form id="f-tpl-baru" class="stack-sm">' +
              '<div class="grid-2"><div class="field"><label>Kode Surat</label><input class="input" name="kode" placeholder="SK-PMBM" required></div>' +
              '<div class="field"><label>Engine</label><select class="select" name="engine"><option value="docs">Google Docs Template (makeCopy)</option><option value="html">HTML Cetak Langsung</option></select></div></div>' +
              '<div class="field"><label>Nama Template</label><input class="input" name="nama" placeholder="Surat Keterangan Diterima" required></div>' +
              '<div class="field"><label>ID / URL Google Docs Template (untuk engine Docs)</label><input class="input" name="fileId" placeholder="https://docs.google.com/document/d/..."><span class="field-help">Sistem otomatis memindai placeholder seperti {{NAMA_SISWA}}, {{NOMOR}}, {{QR}}.</span></div>' +
              '</form>',
              '<button type="button" class="btn" data-close-modal="1">Batal</button>' +
              '<button type="button" class="btn btn-primary" id="btn-save-tpl">Pindai &amp; Simpan Template</button>');
            document.getElementById('btn-save-tpl').onclick = function () {
              var f = document.getElementById('f-tpl-baru');
              var p = { kode: f.kode.value, nama: f.nama.value, engine: f.engine.value, fileId: f.fileId.value };
              T('doc.simpanTemplate', p, { sesudah: [['doc.listTemplate', {}]] }).then(function () {
                Modal.tutup(); toast('Template berhasil disimpan.'); Router.muatUlang(false);
              }).catch(function (err) { toast(err.message || 'Gagal menyimpan template.', 'error'); });
            };
          });

          root.querySelectorAll('[data-cetak-doc]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var doc = docs[Number(btn.getAttribute('data-cetak-doc'))];
              if (!doc) return;
              var isian = doc.dataIsian || {};
              var qrUrl = location.origin + location.pathname + '#/verifikasi-qr?kode=' + encodeURIComponent(doc.kodeVerifikasi);
              var baris = Object.keys(isian).filter(function (k) { return !/^(NOMOR|TANGGAL|TAHUN|BULAN|INSTITUSI|KODE_VERIFIKASI|URL_VERIFIKASI)/.test(k); }).map(function (k) {
                return '<tr><td style="width:200px;font-weight:600">' + esc(k.replace(/_/g, ' ')) + '</td><td>' + esc(isian[k]) + '</td></tr>';
              }).join('');
              cetakHtml(
                '<div class="kop-surat"><div><p style="font-weight:700">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p><h2>' + esc(cfg.NAMA_INSTITUSI) + '</h2><p>' + esc(cfg.ALAMAT_INSTITUSI) + '</p></div></div>' +
                '<h3 style="text-align:center;margin-bottom:2px">SURAT KETERANGAN RESMI PMBM</h3>' +
                '<p style="text-align:center;margin-top:0;font-size:10pt">Nomor: ' + esc(doc.nomor) + '</p>' +
                '<table class="print-table"><tbody>' + baris + '</tbody></table>' +
                '<div class="ttd-row"><div style="font-size:9pt"><div>' + QR_SVG(qrUrl, 96) + '</div><div>Kode: ' + esc(doc.kodeVerifikasi) + '</div></div>' +
                '<div class="ttd-box"><p>Tulungagung, ' + esc(isian.TANGGAL || doc.terbit.slice(0, 10)) + '<br>Panitia PMBM ' + esc(cfg.NAMA_INSTITUSI) + '</p><div style="height:56px"></div><p><strong>Ditandatangani Secara Elektronik</strong></p></div></div>'
              );
            });
          });
        });
      });
    }
  });

  // ============================================
  // 5. NOTIFIKASI WA (FONNTE), BLAST & CRM KONTAK (#/admin/notifikasi)
  // ============================================
  Router.daftar('admin-notifikasi', {
    judul: 'Notifikasi WA & CRM',
    admin: true,
    muat: function () { return [['notif.status', {}], ['crm.list', {}]]; },
    render: function (ctx) {
      return Promise.all([
        Q('notif.status', {}, { paksa: ctx.paksa }),
        Q('crm.list', {}, { paksa: ctx.paksa })
      ]).then(function (res) {
        if (ctx.basi()) return;
        var ns = res[0] || {};
        var crm = (res[1] && res[1].items) || [];
        var isAdmin = Sesi.me && Sesi.me.role === 'Admin';
        var matriks = ns.matriks || {};

        ctx.el.innerHTML = '<div class="stack">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '  <div><h2 style="font-size:22px">Notifikasi WhatsApp (Fonnte) &amp; CRM Kontak</h2><p class="text-sm text-muted" style="margin:2px 0 0">Antrean non-blocking, blast ber-batch anti-banned, dan manajemen kontak pendaftar.</p></div>' +
          '  <div class="flex gap-2">' +
          '    <button type="button" class="btn btn-sm" id="btn-crm-sync">' + IKON('refresh', 'ic-sm') + ' Sinkronkan CRM</button>' +
          '    <button type="button" class="btn btn-primary btn-sm" id="btn-proses-antrean">' + IKON('send', 'ic-sm') + ' Proses Antrean (' + ((ns.ringkasan && ns.ringkasan.antri) || 0) + ')</button>' +
          '  </div>' +
          '</div>' +

          '<div class="grid-3">' +
          '  <div class="kpi-card"><span class="kpi-label">Antrean Menunggu</span><span class="kpi-val tabular" style="color:var(--pending-text)">' + ((ns.ringkasan && ns.ringkasan.antri) || 0) + '</span></div>' +
          '  <div class="kpi-card"><span class="kpi-label">Pesan Terkirim</span><span class="kpi-val tabular" style="color:var(--ok-text)">' + ((ns.ringkasan && ns.ringkasan.terkirim) || 0) + '</span></div>' +
          '  <div class="kpi-card"><span class="kpi-label">Total Kontak CRM</span><span class="kpi-val tabular" style="color:var(--primary)">' + crm.length + '</span></div>' +
          '</div>' +

          '<div class="grid-2">' +
          // Pengaturan Kanal & Token Fonnte
          '  <div class="card stack">' +
          '    <div class="card-head"><div><h3 class="card-title">Saklar Kanal &amp; Token Fonnte</h3><p class="card-sub">Token disimpan aman di Script Properties (R5/R6).</p></div><span class="badge ' + (ns.fonnteAda ? 'badge-ok' : 'badge-neutral') + '">' + (ns.fonnteAda ? 'Token Tersimpan: ' + esc(ns.fonnteTersamar) : 'Token Belum Diatur') + '</span></div>' +
          '    <div class="flex items-center justify-between"><span>Aktifkan WhatsApp Gateway (Fonnte)</span><input type="checkbox" id="nf-wa" style="width:18px;height:18px;accent-color:var(--primary)"' + (ns.waAktif ? ' checked' : '') + (isAdmin ? '' : ' disabled') + '></div>' +
          '    <div class="flex items-center justify-between"><span>Aktifkan Email Otomatis (MailApp)</span><input type="checkbox" id="nf-em" style="width:18px;height:18px;accent-color:var(--primary)"' + (ns.emailAktif ? ' checked' : '') + (isAdmin ? '' : ' disabled') + '></div>' +
               (isAdmin
                 ? '<div class="field"><label for="nf-token">Token Fonnte Baru (kosongkan jika tidak mengubah)</label><input id="nf-token" type="password" class="input" placeholder="Masukkan token API Fonnte..."></div>'
                 : '') +
          '    <div style="border-top:1px solid var(--border);padding-top:12px" class="stack-sm"><strong class="text-sm">Matriks Kejadian Otomatis</strong>' +
                 Object.keys(matriks).map(function (ev) {
                   var m = matriks[ev];
                   return '<div class="flex items-center justify-between text-xs"><span>' + esc(m.label || ev) + '</span>' +
                     '<div class="flex gap-3"><label><input type="checkbox" data-mat-wa="' + ev + '"' + (m.wa ? ' checked' : '') + (isAdmin ? '' : ' disabled') + '> WA</label>' +
                     '<label><input type="checkbox" data-mat-em="' + ev + '"' + (m.email ? ' checked' : '') + (isAdmin ? '' : ' disabled') + '> Email</label></div></div>';
                 }).join('') +
          '    </div>' +
               (isAdmin ? '<button type="button" class="btn btn-primary btn-sm" id="btn-simpan-notif">Simpan Pengaturan Notifikasi</button>' : '') +
          '  </div>' +

          // Blast WA Ber-Batch
          '  <div class="card stack">' +
          '    <div class="card-head"><div><h3 class="card-title">Blast WhatsApp Massal Ber-Batch</h3><p class="card-sub">Otomatis melewati kontak Opt-Out dan menggunakan jeda aman.</p></div></div>' +
          '    <form id="f-blast" class="stack-sm">' +
          '      <div class="field"><label>Judul Kampanye / Pengumuman</label><input name="judul" class="input" placeholder="Misal: Undangan Daftar Ulang Gelombang 1" required></div>' +
          '      <div class="grid-2"><div class="field"><label>Sasaran Segmen / Jalur</label><select name="sasaran" class="select"><option value="SEMUA">Semua Kontak Aktif</option><option value="Calon Murid">Calon Murid</option><option value="Murid Diterima">Murid Diterima</option><option value="Reguler">Jalur Reguler</option><option value="Prestasi">Jalur Prestasi</option><option value="Tahfidz">Jalur Tahfidz</option><option value="Afirmasi">Jalur Afirmasi</option></select></div>' +
          '      <div class="field"><label>Ukuran Batch &amp; Jeda</label><select name="batch" class="select"><option value="10">10 pesan/batch (jeda 5 dtk)</option><option value="20" selected>20 pesan/batch (jeda 5 dtk)</option><option value="50">50 pesan/batch (jeda 8 dtk)</option></select></div></div>' +
          '      <div class="field"><label>Isi Pesan (pakai <code>{nama}</code> &amp; <code>{institusi}</code>)</label><textarea name="pesan" class="textarea" placeholder="Assalamu\'alaikum {nama}, kami menginformasikan..." required></textarea></div>' +
          '      <button type="submit" class="btn btn-primary btn-sm">' + IKON('send', 'ic-sm') + ' Antrekan Blast WhatsApp</button>' +
          '    </form>' +
          '  </div>' +
          '</div>' +

          // Tabel CRM Kontak
          '<div class="card" style="padding:0;overflow:hidden">' +
          '  <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '    <div><h3 class="card-title">Direktori CRM Kontak</h3><p class="card-sub">Kontak tersinkronisasi dari pendaftar dengan kontrol Tag &amp; Opt-Out.</p></div>' +
          '    <button type="button" class="btn btn-xs" id="btn-cek-wa">Validasi Nomor WA (Fonnte)</button>' +
          '  </div>' +
          '  <div class="table-wrap"><table class="table"><thead><tr><th>Nama</th><th>No. WA</th><th>Segmen &amp; Tag</th><th>Status WA</th><th>Opt-Out</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
               (crm.length
                 ? crm.slice(0, 30).map(function (c) {
                     return '<tr><td><div style="font-weight:600">' + esc(c.Nama) + '</div><div class="text-xs text-muted">' + esc(c.Info) + '</div></td>' +
                       '<td class="tabular">' + esc(c.NoWA) + '</td>' +
                       '<td><span class="badge badge-primary">' + esc(c.Segmen) + '</span> ' + (c.Tag ? '<span class="badge badge-neutral">' + esc(c.Tag) + '</span>' : '') + '</td>' +
                       '<td><span class="badge ' + (c.StatusWA === 'Terdaftar' ? 'badge-ok' : 'badge-neutral') + '">' + esc(c.StatusWA || 'Belum Dicek') + '</span></td>' +
                       '<td><span class="badge ' + (c.OptOut === 'YA' ? 'badge-danger' : 'badge-ok') + '">' + esc(c.OptOut || 'TIDAK') + '</span></td>' +
                       '<td style="text-align:right"><button type="button" class="btn btn-xs" data-optout="' + esc(c.id) + '" data-cur="' + esc(c.OptOut || 'TIDAK') + '">' + (c.OptOut === 'YA' ? 'Aktifkan' : 'Opt-Out') + '</button></td></tr>';
                   }).join('')
                 : '<tr><td colspan="6"><div class="empty-state"><p>Klik Sinkronkan CRM untuk menarik kontak dari data Pendaftar.</p></div></td></tr>') +
          '  </tbody></table></div>' +
          '</div>' +
        '</div>';

        ctx.nanti(function (root) {
          var bSave = root.querySelector('#btn-simpan-notif');
          if (bSave) {
            bSave.onclick = function () {
              var matBaru = {};
              Object.keys(matriks).forEach(function (ev) {
                matBaru[ev] = {
                  wa: !!root.querySelector('[data-mat-wa="' + ev + '"]').checked,
                  email: !!root.querySelector('[data-mat-em="' + ev + '"]').checked
                };
              });
              var tokEl = root.querySelector('#nf-token');
              T('notif.simpanPengaturan', {
                waAktif: root.querySelector('#nf-wa').checked,
                emailAktif: root.querySelector('#nf-em').checked,
                matriks: matBaru,
                fonnteToken: tokEl ? tokEl.value.trim() : ''
              }, { sesudah: [['notif.status', {}]] }).then(function (r) {
                toast(r.pesan || 'Pengaturan notifikasi disimpan.');
                Router.muatUlang(false);
              }).catch(function (e) { toast(e.message, 'error'); });
            };
          }

          root.querySelector('#f-blast').addEventListener('submit', function (e) {
            e.preventDefault();
            var f = this;
            T('blast.buat', {
              judul: f.judul.value, sasaran: f.sasaran.value, pesan: f.pesan.value,
              ukuranBatch: Number(f.batch.value), jedaDetik: 5
            }, { sesudah: [['notif.status', {}]] }).then(function (r) {
              f.reset();
              toast(r.pesan || 'Blast masuk antrean.');
              Router.muatUlang(false);
            }).catch(function (err) { toast(err.message, 'error'); });
          });

          root.querySelector('#btn-crm-sync').onclick = function () {
            T('crm.sync', {}, { sesudah: [['crm.list', {}]] }).then(function (r) {
              toast(r.pesan); Router.muatUlang(false);
            }).catch(function (e) { toast(e.message, 'error'); });
          };
          root.querySelector('#btn-proses-antrean').onclick = function () {
            T('notif.prosesSekarang', {}, { sesudah: [['notif.status', {}]] }).then(function (r) {
              toast('Diproses: ' + (r.diproses || 0) + ' (terkirim: ' + (r.terkirim || 0) + ').');
              Router.muatUlang(false);
            }).catch(function (e) { toast(e.message, 'error'); });
          };
          root.querySelector('#btn-cek-wa').onclick = function () {
            T('crm.cekWa', {}, { sesudah: [['crm.list', {}]] }).then(function (r) {
              toast('Validasi selesai: ' + (r.dicek || 0) + ' nomor dicek.'); Router.muatUlang(false);
            }).catch(function (e) { toast(e.message, 'warn'); });
          };
          root.querySelectorAll('[data-optout]').forEach(function (b) {
            b.onclick = function () {
              var next = b.getAttribute('data-cur') === 'YA' ? 'TIDAK' : 'YA';
              var row = crm.find(function (x) { return x.id === b.getAttribute('data-optout'); });
              T('crm.simpan', { id: row.id, Tag: row.Tag, Catatan: row.Catatan, OptOut: next }, { sesudah: [['crm.list', {}]] }).then(function () {
                toast('Status Opt-Out diperbarui.'); Router.muatUlang(false);
              });
            };
          });
        });
      });
    }
  });

  // ============================================
  // 6. PENGATURAN SISTEM, TAHUN AJARAN, PANITIA & MIGRASI (#/admin/pengaturan)
  // ============================================
  Router.daftar('admin-pengaturan', {
    judul: 'Pengaturan Sistem',
    admin: true,
    roles: ['Admin'],
    muat: function () { return [['pengaturan.get', {}], ['panitia.list', {}], ['log.list', { limit: 20 }]]; },
    render: function (ctx) {
      return Promise.all([
        Q('pengaturan.get', {}, { paksa: ctx.paksa }),
        Q('panitia.list', {}, { paksa: ctx.paksa }),
        Q('log.list', { limit: 20 }, { paksa: ctx.paksa })
      ]).then(function (res) {
        if (ctx.basi()) return;
        var cfg = res[0] || {};
        var panitia = res[1] || [];
        var logs = res[2] || [];
        var jalurArr = (cfg.DAFTAR_JALUR || []).map(function (j) { return Object.assign({}, j); });
        var statusBuka = cfg.STATUS_PENDAFTARAN === 'BUKA';

        function renderJalurRows(root) {
          root.querySelector('#jalur-tbody').innerHTML = jalurArr.map(function (j, i) {
            return '<tr>' +
              '<td><input class="input" style="min-height:36px" data-j-nama="' + i + '" value="' + esc(j.nama) + '"></td>' +
              '<td style="width:96px"><input type="number" class="input tabular" style="min-height:36px" data-j-kuota="' + i + '" value="' + esc(j.kuota) + '"></td>' +
              '<td><input class="input" style="min-height:36px" data-j-jadwal="' + i + '" value="' + esc(j.jadwal || '') + '"></td>' +
              '<td style="text-align:right"><button type="button" class="btn btn-danger btn-xs" data-j-del="' + i + '">' + IKON('trash', 'ic-sm') + '</button></td></tr>';
          }).join('');
          root.querySelectorAll('[data-j-del]').forEach(function (b) {
            b.onclick = function () { jalurArr.splice(Number(b.getAttribute('data-j-del')), 1); renderJalurRows(root); };
          });
        }

        ctx.el.innerHTML = '<div class="stack">' +
          '<div class="flex flex-wrap items-center justify-between gap-3">' +
          '  <div><h2 style="font-size:22px">Pengaturan Sistem &amp; Tahun Ajaran</h2><p class="text-sm text-muted" style="margin:2px 0 0">Siap digunakan berkelanjutan setiap tahun ajaran baru tanpa ubah kode.</p></div>' +
          '  <button type="button" class="btn btn-primary" id="btn-save-all">' + IKON('check-circle', 'ic-sm') + ' Simpan Semua Pengaturan</button>' +
          '</div>' +

          '<div class="grid-2">' +
          // Card 1: Tahun Ajaran & Status
          '  <div class="card stack">' +
          '    <div class="card-head"><div><h3 class="card-title">Tahun Ajaran &amp; Status PMBM</h3><p class="card-sub">Kontrol periode aktif, prefix nomor, dan layanan WA.</p></div></div>' +
          '    <div class="grid-2">' +
          '      <div class="field"><label for="s-tahun">Tahun Ajaran Aktif</label><input id="s-tahun" class="input tabular" value="' + esc(cfg.TAHUN_AJARAN_AKTIF || '2026/2027') + '"></div>' +
          '      <div class="field"><label for="s-prefix">Prefix No. Pendaftaran</label><input id="s-prefix" class="input tabular" value="' + esc(cfg.PREFIX_NOMOR || 'PMBM26-') + '"></div>' +
          '    </div>' +
          '    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;background:var(--bg);border:1px solid var(--border)">' +
          '      <div><strong class="text-sm">Status Pendaftaran Publik</strong><div id="s-st-txt" class="text-xs text-muted">' + (statusBuka ? 'Portal terbuka untuk pendaftaran calon murid baru.' : 'Portal pendaftaran sedang ditutup.') + '</div></div>' +
          '      <button type="button" id="s-toggle" class="switch' + (statusBuka ? ' on' : '') + '" role="switch" aria-checked="' + statusBuka + '"><span id="s-tog-lbl">' + (statusBuka ? 'BUKA' : 'TUTUP') + '</span><i class="knob"></i></button>' +
          '    </div>' +
          '    <div class="grid-2">' +
          '      <div class="field"><label for="s-wa">No. WhatsApp Panitia</label><input id="s-wa" class="input tabular" value="' + esc(cfg.KONTAK_PANITIA_WA || '') + '"></div>' +
          '      <div class="field"><label for="s-url">URL Frontend (GitHub Pages)</label><input id="s-url" class="input" placeholder="https://username.github.io/pmbm" value="' + esc(cfg.APP_URL || '') + '"></div>' +
          '    </div>' +
          '    <div class="field"><label for="s-pengumuman">Teks Pengumuman Beranda</label><textarea id="s-pengumuman" class="textarea">' + esc(cfg.TEKS_PENGUMUMAN || '') + '</textarea></div>' +
          '  </div>' +

          // Card 2: Manajemen Jalur & Kuota
          '  <div class="card stack">' +
          '    <div class="card-head"><div><h3 class="card-title">Manajemen Jalur &amp; Kuota</h3><p class="card-sub">Daya tampung otomatis dihitung di Beranda &amp; Grafik.</p></div>' +
          '    <button type="button" class="btn btn-xs" id="btn-add-jalur">' + IKON('plus', 'ic-sm') + ' Tambah Jalur</button></div>' +
          '    <div class="table-wrap"><table class="table"><thead><tr><th>Nama Jalur</th><th>Kuota</th><th>Jadwal</th><th></th></tr></thead><tbody id="jalur-tbody"></tbody></table></div>' +
          '    <div class="field"><label for="s-syarat">Syarat Umum Pendaftaran</label><textarea id="s-syarat" class="textarea">' + esc(cfg.SYARAT_UMUM || '') + '</textarea></div>' +
          '  </div>' +
          '</div>' +

          '<div class="grid-2">' +
          // Card 3: Akun Panitia
          '  <div class="card stack">' +
          '    <div class="card-head"><div><h3 class="card-title">Akun Panitia &amp; Hak Akses</h3><p class="card-sub">Sandi disimpan sebagai hash iteratif + salt (R4).</p></div>' +
          '    <button type="button" class="btn btn-xs btn-primary" id="btn-add-panitia">' + IKON('user-plus', 'ic-sm') + ' Tambah Panitia</button></div>' +
          '    <div class="table-wrap"><table class="table"><thead><tr><th>Username</th><th>Nama</th><th>Peran</th><th>Status</th></tr></thead><tbody>' +
                 panitia.map(function (u) {
                   return '<tr><td class="tabular" style="font-weight:600">' + esc(u.Username) + '</td><td>' + esc(u.Nama_Lengkap) + '</td>' +
                     '<td><span class="badge ' + (u.Role === 'Admin' ? 'badge-primary' : 'badge-pending') + '">' + esc(u.Role) + '</span></td>' +
                     '<td><span class="badge ' + (u.Status_Aktif === 'NONAKTIF' ? 'badge-danger' : 'badge-ok') + '">' + esc(u.Status_Aktif || 'AKTIF') + '</span></td></tr>';
                 }).join('') +
          '    </tbody></table></div>' +
          '  </div>' +

          // Card 4: Migrasi Database Antar-Spreadsheet (gas-migrasi-database)
          '  <div class="card stack">' +
          '    <div class="card-head"><div><h3 class="card-title">Migrasi Database (Spreadsheet Lama / GForm)</h3><p class="card-sub">Baca saja tanpa menyentuh file lama, pencocokan header, dry-run &amp; upsert idempoten.</p></div><span class="badge badge-gold">' + IKON('database', 'ic-sm') + ' Aman</span></div>' +
          '    <div class="field"><label for="mig-id">ID atau URL Spreadsheet Sumber</label><input id="mig-id" class="input" placeholder="https://docs.google.com/spreadsheets/d/..."></div>' +
          '    <div class="field"><label for="mig-sheet">Nama Tab / Sheet Sumber</label><input id="mig-sheet" class="input" value="Pendaftar"></div>' +
          '    <div class="flex gap-2">' +
          '      <button type="button" class="btn btn-sm" id="btn-mig-pindai">1. Pindai (Dry-Run)</button>' +
          '      <button type="button" class="btn btn-primary btn-sm" id="btn-mig-run">2. Jalankan Impor Idempoten</button>' +
          '    </div>' +
          '    <div id="mig-hasil" class="text-xs text-muted"></div>' +
          '  </div>' +
          '</div>' +

          // Audit Log Ringkas
          '<div class="card" style="padding:0;overflow:hidden">' +
          '  <div style="padding:14px 20px;border-bottom:1px solid var(--border)"><h3 class="card-title">Log Aktivitas Terbaru (Teredaksi Otomatis)</h3></div>' +
          '  <div class="table-wrap"><table class="table"><thead><tr><th>Waktu</th><th>Petugas</th><th>Aksi</th><th>Target</th><th>Keterangan</th></tr></thead><tbody>' +
               logs.map(function (l) {
                 return '<tr><td class="tabular text-xs text-muted">' + esc(l.Timestamp) + '</td><td style="font-weight:600">' + esc(l.Username) + '</td>' +
                   '<td><span class="badge badge-neutral">' + esc(l.Aksi) + '</span></td><td class="tabular text-xs">' + esc(l.ID_Target) + '</td><td class="text-xs text-muted">' + esc(l.Keterangan) + '</td></tr>';
               }).join('') +
          '  </tbody></table></div>' +
          '</div>' +
        '</div>';

        ctx.nanti(function (root) {
          renderJalurRows(root);
          root.querySelector('#s-toggle').onclick = function () {
            statusBuka = !statusBuka;
            this.classList.toggle('on', statusBuka);
            this.setAttribute('aria-checked', String(statusBuka));
            root.querySelector('#s-tog-lbl').textContent = statusBuka ? 'BUKA' : 'TUTUP';
            root.querySelector('#s-st-txt').textContent = statusBuka ? 'Portal terbuka untuk pendaftaran calon murid baru.' : 'Portal pendaftaran sedang ditutup.';
          };
          root.querySelector('#btn-add-jalur').onclick = function () {
            jalurArr.push({ nama: 'Jalur Baru', kuota: 30, jadwal: '', aktif: true, syarat: '' });
            renderJalurRows(root);
          };

          root.querySelector('#btn-save-all').onclick = function () {
            var jalurFinal = jalurArr.map(function (j, i) {
              return {
                nama: (root.querySelector('[data-j-nama="' + i + '"]') || {}).value || j.nama,
                kuota: Number((root.querySelector('[data-j-kuota="' + i + '"]') || {}).value) || 0,
                jadwal: (root.querySelector('[data-j-jadwal="' + i + '"]') || {}).value || '',
                aktif: true, syarat: j.syarat || ''
              };
            });
            T('pengaturan.simpan', {
              TAHUN_AJARAN_AKTIF: root.querySelector('#s-tahun').value.trim(),
              PREFIX_NOMOR: root.querySelector('#s-prefix').value.trim(),
              STATUS_PENDAFTARAN: statusBuka ? 'BUKA' : 'TUTUP',
              KONTAK_PANITIA_WA: root.querySelector('#s-wa').value.trim(),
              APP_URL: root.querySelector('#s-url').value.trim(),
              TEKS_PENGUMUMAN: root.querySelector('#s-pengumuman').value.trim(),
              SYARAT_UMUM: root.querySelector('#s-syarat').value.trim(),
              DAFTAR_JALUR: jalurFinal
            }, { sesudah: [['auth.boot', {}], ['pengaturan.get', {}], ['publik.beranda', {}]] }).then(function (r) {
              toast(r.pesan || 'Pengaturan disimpan.');
              Router.muatUlang(false);
            }).catch(function (e) { toast(e.message, 'error'); });
          };

          root.querySelector('#btn-add-panitia').onclick = function () {
            Modal.buka('Tambah Akun Panitia',
              '<form id="f-pnt" class="stack-sm">' +
              '<div class="grid-2"><div class="field"><label>Username</label><input name="Username" class="input" placeholder="verifikator2" required></div>' +
              '<div class="field"><label>Peran</label><select name="Role" class="select"><option value="Verifikator">Verifikator</option><option value="Admin">Admin</option></select></div></div>' +
              '<div class="field"><label>Nama Lengkap</label><input name="Nama_Lengkap" class="input" required></div>' +
              '<div class="field"><label>Jabatan</label><input name="Jabatan" class="input" placeholder="Staf Verifikasi PMBM"></div>' +
              '<div class="field"><label>Kata Sandi Awal (min. 6 karakter)</label><input name="Password" type="password" class="input" minlength="6" required></div>' +
              '</form>',
              '<button type="button" class="btn" data-close-modal="1">Batal</button>' +
              '<button type="button" class="btn btn-primary" id="btn-save-pnt">Simpan Akun</button>');
            document.getElementById('btn-save-pnt').onclick = function () {
              var f = document.getElementById('f-pnt');
              T('panitia.simpan', {
                Username: f.Username.value, Nama_Lengkap: f.Nama_Lengkap.value,
                Jabatan: f.Jabatan.value, Role: f.Role.value, Password: f.Password.value
              }, { sesudah: [['panitia.list', {}]] }).then(function (r) {
                Modal.tutup(); toast(r.pesan); Router.muatUlang(false);
              }).catch(function (e) { toast(e.message, 'error'); });
            };
          };

          function runMigrasi(aksi) {
            var sid = root.querySelector('#mig-id').value.trim();
            var sh = root.querySelector('#mig-sheet').value.trim() || 'Pendaftar';
            var out = root.querySelector('#mig-hasil');
            out.innerHTML = 'Memproses...';
            T(aksi, { sourceId: sid, sheetName: sh }).then(function (r) {
              out.innerHTML = '<div class="alert alert-ok"><span><strong>' + (aksi === 'migrasi.pindai' ? 'Hasil Dry-Run (Belum Ditulis):' : 'Impor Selesai:') + '</strong> Sumber ' + r.totalSumber + ' baris · Tambah baru: <strong>' + r.inserted + '</strong> · Perbarui: <strong>' + r.updated + '</strong> · Dilewati: <strong>' + r.skipped + '</strong>.</span></div>';
            }).catch(function (e) {
              out.innerHTML = '<div class="alert alert-danger"><span>' + esc(e.message) + '</span></div>';
            });
          }
          root.querySelector('#btn-mig-pindai').onclick = function () { runMigrasi('migrasi.pindai'); };
          root.querySelector('#btn-mig-run').onclick = function () { runMigrasi('migrasi.jalankan'); };
        });
      });
    }
  });
})(window);
