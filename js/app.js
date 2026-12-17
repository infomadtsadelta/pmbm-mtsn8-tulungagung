/**
 * app.js — Bootstrapper Shell (Publik & Admin), Registrasi Aksi Baca, Zero-Wait F5 Boot,
 * Intent Prefetch (mouseover/touchstart/focusin), Polling Adaptif, dan Service Worker.
 */
(function (w) {
  'use strict';

  // Daftarkan seluruh aksi BACA (boleh digabung ke batch & retry aman saat jaringan gangguan)
  aksiBaca([
    'publik.beranda publik.cekNisn publik.cekStatus publik.verifikasiQr',
    'auth.boot dash.data pendaftar.list pendaftar.detail',
    'pengaturan.get rahasia.status panitia.list log.list',
    'doc.listTemplate doc.listDokumen notif.status crm.list migrasi.pindai'
  ].join(' '));

  // ============================================
  // SHELL LAYOUT (PUBLIK vs ADMIN)
  // ============================================
  var Shell = {
    mode: '',
    siapkan: function (mode, routeId, judul) {
      var app = document.getElementById('app');
      if (this.mode !== mode) {
        this.mode = mode;
        if (mode === 'admin') {
          app.innerHTML = this.tplAdmin();
          this.bindAdmin();
        } else {
          app.innerHTML = this.tplPublik();
        }
      }
      if (mode === 'admin') {
        this.gambarMenuAdmin(routeId);
        var tj = app.querySelector('#admin-judul');
        if (tj) tj.textContent = judul || 'Panel Panitia';
        // Tutup drawer mobile setelah klik menu
        var sb = app.querySelector('#sidebar'), bd = app.querySelector('#side-backdrop');
        if (sb) sb.classList.remove('open');
        if (bd) bd.classList.remove('open');
      } else {
        this.tandaiNavPublik(routeId);
      }
      return app;
    },
    tplPublik: function () {
      return '<header class="pub-header no-print"><div class="container pub-nav-inner">' +
        '  <a href="#/" class="brand"><span class="brand-mark">' + IKON('school') + '</span>' +
        '    <span class="brand-name">PMBM MTsN 8 Tulungagung</span></a>' +
        '  <nav class="pub-links" aria-label="Navigasi Portal">' +
        '    <a href="#/" data-pnav="beranda">Beranda</a>' +
        '    <a href="#/daftar" data-pnav="daftar">Formulir Daftar</a>' +
        '    <a href="#/cek-status" data-pnav="cek-status">Cek Status</a>' +
        '    <a href="#/kartu" data-pnav="kartu">Kartu QR</a>' +
        '  </nav>' +
        '  <div class="pub-actions">' +
        '    <a href="#/login" class="btn btn-ghost btn-sm hide-mobile">Login Panitia</a>' +
        '    <a href="#/daftar" class="btn btn-primary btn-sm">Daftar Sekarang</a>' +
        '  </div>' +
        '</div></header>' +
        '<main id="konten-utama"><div id="isi"></div></main>' +
        '<footer class="pub-footer no-print"><div class="container">' +
        '  <div class="footer-grid">' +
        '    <div><div class="brand mb-3"><span class="brand-mark">' + IKON('school') + '</span><span class="brand-name">MTsN 8 Tulungagung</span></div>' +
        '    <p class="text-sm text-muted" style="margin:0">Jl. Raya Kalidawir No. 45, Kec. Kalidawir, Kab. Tulungagung, Jawa Timur 66281.</p></div>' +
        '    <div><h4 style="font-size:14px;margin-bottom:10px">Tautan Cepat</h4><div class="stack-sm text-sm text-muted">' +
        '      <a href="#/">Portal Informasi PMBM</a><a href="#/daftar">Formulir Pendaftaran</a><a href="#/cek-status">Cek Status &amp; Cetak Kartu</a><a href="#/login">Portal Panitia / Admin</a>' +
        '    </div></div>' +
        '    <div><h4 style="font-size:14px;margin-bottom:10px">Layanan Informasi</h4><p class="text-sm text-muted" style="margin:0 0 12px">Senin–Sabtu, 08.00–14.00 WIB.</p>' +
        '    <a href="#/cek-status" class="btn btn-sm">' + IKON('search', 'ic-sm') + ' Cek Status Mandiri</a></div>' +
        '  </div>' +
        '  <div class="footer-copy"><span>© 2026 Panitia PMBM MTsN 8 Tulungagung · Kementerian Agama Republik Indonesia.</span><span>Versi 1.0.0</span></div>' +
        '</div></footer>' +
        '<nav class="mobile-nav no-print" aria-label="Menu Ponsel">' +
        '  <a href="#/" data-pnav="beranda">' + IKON('home') + '<span>Beranda</span></a>' +
        '  <a href="#/daftar" data-pnav="daftar">' + IKON('edit') + '<span>Daftar</span></a>' +
        '  <a href="#/cek-status" data-pnav="cek-status">' + IKON('search') + '<span>Cek Status</span></a>' +
        '  <a href="#/login" data-pnav="login">' + IKON('lock') + '<span>Panitia</span></a>' +
        '</nav>';
    },
    tandaiNavPublik: function (routeId) {
      document.querySelectorAll('[data-pnav]').forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('data-pnav') === routeId);
      });
    },
    tplAdmin: function () {
      var me = Sesi.me || { nama: 'Panitia', role: 'Admin' };
      var inisial = String(me.nama || 'P').split(/\s+/).slice(0, 2).map(function (s) { return s[0] || ''; }).join('').toUpperCase();
      var th = (Sesi.boot && Sesi.boot.pengaturan && Sesi.boot.pengaturan.TAHUN_AJARAN_AKTIF) || '2026/2027';

      return '<div class="admin-shell">' +
        '<div id="side-backdrop" class="side-backdrop"></div>' +
        '<aside id="sidebar" class="sidebar no-print">' +
        '  <div>' +
        '    <div class="side-brand"><div class="side-brand-mark">' + IKON('school') + '</div><div><h3>PMBM MTsN 8</h3><span>Panel Panitia</span></div></div>' +
        '    <div class="side-year"><i></i><span id="side-tahun">TA ' + esc(th) + '</span></div>' +
        '    <nav id="side-nav" class="side-nav" aria-label="Navigasi Panitia"></nav>' +
        '  </div>' +
        '  <div class="side-foot">' +
        '    <a href="#/" class="btn btn-ghost btn-sm" style="color:var(--sidebar-text);justify-content:flex-start">' + IKON('home', 'ic-sm') + ' Lihat Portal Publik</a>' +
        '    <button type="button" id="btn-logout" class="side-logout">' + IKON('logout', 'ic-sm') + ' Keluar</button>' +
        '  </div>' +
        '</aside>' +
        '<div class="admin-main">' +
        '  <header class="admin-topbar no-print">' +
        '    <div class="flex items-center gap-3">' +
        '      <button type="button" id="btn-mob-menu" class="btn btn-ghost btn-icon only-mobile" aria-label="Buka menu">' + IKON('menu') + '</button>' +
        '      <h2 id="admin-judul" style="font-size:17px">Dashboard</h2>' +
        '    </div>' +
        '    <div class="user-chip">' +
        '      <span class="user-avatar">' + esc(inisial) + '</span>' +
        '      <div class="hide-mobile" style="flex-direction:column;line-height:1.2">' +
        '        <strong style="font-size:12.5px">' + esc(me.nama) + '</strong>' +
        '        <span class="text-xs text-muted">' + esc(me.role) + '</span>' +
        '      </div>' +
        '    </div>' +
        '  </header>' +
        '  <main id="konten-utama" class="admin-body"><div id="isi"></div></main>' +
        '</div></div>';
    },
    gambarMenuAdmin: function (routeId) {
      var nav = document.getElementById('side-nav');
      if (!nav) return;
      var menu = (Sesi.boot && Sesi.boot.menu) || [
        { id: 'admin-dashboard', hash: '#/admin/dashboard', label: 'Dashboard', ikon: 'dashboard' },
        { id: 'admin-pendaftar', hash: '#/admin/pendaftar', label: 'Data Pendaftar', ikon: 'users' },
        { id: 'admin-verifikasi', hash: '#/admin/verifikasi', label: 'Verifikasi Berkas', ikon: 'file-check' },
        { id: 'admin-dokumen', hash: '#/admin/dokumen', label: 'Dokumen & QR', ikon: 'award' },
        { id: 'admin-notifikasi', hash: '#/admin/notifikasi', label: 'Notifikasi WA & CRM', ikon: 'message' },
        { id: 'admin-pengaturan', hash: '#/admin/pengaturan', label: 'Pengaturan Sistem', ikon: 'settings' }
      ];
      nav.innerHTML = menu.map(function (m) {
        return '<a href="' + m.hash + '" class="' + (m.id === routeId ? 'active' : '') + '">' +
          '<span class="side-nav-left">' + IKON(m.ikon) + '<span>' + esc(m.label) + '</span></span>' +
          (m.badge > 0 ? '<span class="side-badge">' + m.badge + '</span>' : '') +
        '</a>';
      }).join('');
      var thEl = document.getElementById('side-tahun');
      if (thEl && Sesi.boot && Sesi.boot.pengaturan) {
        thEl.textContent = 'TA ' + (Sesi.boot.pengaturan.TAHUN_AJARAN_AKTIF || '2026/2027');
      }
    },
    bindAdmin: function () {
      var sb = document.getElementById('sidebar'), bd = document.getElementById('side-backdrop'), bm = document.getElementById('btn-mob-menu');
      if (bm) bm.onclick = function () { sb.classList.toggle('open'); bd.classList.toggle('open'); };
      if (bd) bd.onclick = function () { sb.classList.remove('open'); bd.classList.remove('open'); };
      var lo = document.getElementById('btn-logout');
      if (lo) lo.onclick = function () {
        T('auth.logout', {}, { diam: true }).catch(function () {});
        Sesi.hapus();
        toast('Anda telah keluar dari Panel Panitia.');
        location.hash = '#/login';
      };
    }
  };
  w.Shell = Shell;

  // ============================================
  // PREFETCH PER NIAT (KURSOR / SENTUH / FOKUS — §4.4)
  // ============================================
  var niatTerakhir = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#/"]') : null;
      if (!a) return;
      var raw = a.getAttribute('href').slice(2).split('?')[0].replace(/\/+$/, '');
      var id = raw ? raw.replace(/\//g, '-') : 'beranda';
      var def = Halaman[id];
      if (!def || !def.muat) return;
      if (def.admin && !Sesi.me) return;
      if (Date.now() - (niatTerakhir[id] || 0) < 30000) return;
      niatTerakhir[id] = Date.now();
      Data.prefetch(def.muat({}), true);
    }, { passive: true });
  });

  // ============================================
  // POLLING ADAPTIF (60 dtk aktif / 180 dtk diam, jeda saat tab tersembunyi — §4.6)
  // ============================================
  var lastAktif = Date.now();
  ['click', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { lastAktif = Date.now(); }, { passive: true });
  });
  function jadwalkanPoll() {
    var diam = Date.now() - lastAktif > 120000;
    setTimeout(function () {
      if (!document.hidden && Sesi.me) {
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
          if (Sesi.boot && hashData(b) !== hashData(Sesi.boot)) {
            Sesi.terapkanBoot(b);
            if (Router.aktif) Shell.gambarMenuAdmin(Router.aktif.id);
          }
        }).catch(function () {});
      }
      jadwalkanPoll();
    }, diam ? 180000 : 60000);
  }

  // ============================================
  // INISIALISASI (F5 TANPA MENUNGGU — §4.3)
  // ============================================
  function mulaiApp() {
    if (isDemoMode()) {
      var bDemo = document.getElementById('banner-demo');
      if (bDemo) {
        bDemo.hidden = false;
        bDemo.innerHTML = '<strong>Mode Pratinjau Demo Lokal</strong> · <span>URL backend GAS belum diisi di <code>js/config.js</code>. Anda dapat langsung mencoba Formulir Daftar, Cek Status (PMBM26-0001 / 2013-05-14), &amp; Login Panitia (<code>admin</code>).</span>';
      }
    } else {
      API.hangatkan('publik');
    }

    var punyaSesi = Sesi.muatDariStorage();
    Data.pulihkanSesi();

    if (punyaSesi && Sesi.boot) {
      // 0 menunggu: langsung tampilkan dari sessionStorage, revalidasi diam-diam!
      Router.tampilkan();
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (hashData(b) !== hashData(Sesi.boot)) {
          Sesi.terapkanBoot(b);
          if (Router.aktif && Router.aktif.def.admin) Shell.gambarMenuAdmin(Router.aktif.id);
        }
      }).catch(function (er) {
        if (er && er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message);
      });
    } else {
      Router.tampilkan();
    }

    window.addEventListener('hashchange', function () { Router.tampilkan(); });
    jadwalkanPoll();

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulaiApp);
  else mulaiApp();
})(window);
