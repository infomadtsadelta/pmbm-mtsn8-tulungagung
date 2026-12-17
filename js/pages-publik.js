/**
 * pages-publik.js — Seluruh Halaman Portal Publik Calon Murid & Autentikasi Panitia.
 * Mengikuti desain Madrasah Editorial Minimalism (stitch_pmbm_mtsn_8_tulungagung):
 * - #/ (Beranda Informasi Publik Desktop + Mobile Bottom Nav)
 * - #/daftar (Formulir Multi-Step 1–5 + Validasi NISN + Kompresi Canvas + Unggah Drive)
 * - #/kartu (Sukses Pendaftaran & Kartu Bukti Resmi Ber-QR Code Siap Cetak PDF)
 * - #/cek-status (Cek Status Mandiri + Catatan Panitia + Unggah Perbaikan Berkas)
 * - #/verifikasi-qr (Verifikasi Publik Keaslian Kartu PMBM / Dokumen Resmi)
 * - #/login (Login Panitia / Admin — 1 panggilan langsung ke Dashboard via _sesudah)
 */
(function (w) {
  'use strict';

  var BERKAS_SPECS = [
    { key: 'pasFoto', label: 'Pas Foto 3x4', wajib: true, info: 'JPG/PNG, Maks 2 MB · Latar belakang merah atau biru' },
    { key: 'kk', label: 'Scan Kartu Keluarga (KK)', wajib: true, info: 'JPG/PNG/PDF, Maks 2 MB · Pastikan nama & NIK terbaca jelas' },
    { key: 'akta', label: 'Scan Akta Kelahiran', wajib: true, info: 'JPG/PNG/PDF, Maks 2 MB · Dokumen asli atau fotokopi legalisir' },
    { key: 'rapor', label: 'Scan Rapor Semester 1–5 / SKL', wajib: true, info: 'JPG/PNG/PDF, Maks 2 MB · Nilai kelas 4–6 SD/MI atau SKL' },
    { key: 'pendukung', label: 'Sertifikat Prestasi / Tahfidz / KIP', wajib: false, info: 'Opsional (Wajib untuk jalur Prestasi, Tahfidz, atau Afirmasi)' }
  ];

  // State sementara formulir multi-step (disimpan di sessionStorage agar aman saat rotasi layar HP)
  function muatDraft() {
    try { return JSON.parse(sessionStorage.getItem('pmbm_draft_form') || '{}'); } catch (e) { return {}; }
  }
  function simpanDraft(d) {
    try { sessionStorage.setItem('pmbm_draft_form', JSON.stringify(d)); } catch (e) {}
  }

  function kartuHtmlResmi(d, namaInstitusi) {
    var base = location.origin + location.pathname;
    var qrPayload = base + '#/verifikasi-qr?kode=' + encodeURIComponent(d.Kode_Verifikasi || d.ID_Pendaftaran);
    return '<article class="reg-card">' +
      '<div class="reg-card-gold"></div>' +
      '<div class="reg-card-body">' +
      '  <div class="reg-card-head">' +
      '    <div class="flex items-center gap-3">' +
      '      <div class="brand-mark">' + IKON('school') + '</div>' +
      '      <div>' +
      '        <div class="text-xs" style="font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:0.04em">Kementerian Agama Republik Indonesia</div>' +
      '        <div style="font-family:var(--f-head);font-weight:700;font-size:15px">KARTU BUKTI PENDAFTARAN PMBM ' + esc(d.Tahun_Ajaran || '') + '</div>' +
      '        <div class="text-xs text-muted">' + esc(namaInstitusi || 'MTsN 8 Tulungagung') + '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div>' + badgeStatus(d.Status_Verifikasi) + '</div>' +
      '  </div>' +
      '  <div style="display:grid;grid-template-columns:86px 1fr 122px;gap:18px;align-items:start;padding:20px 0" class="kartu-grid">' +
      '    <div style="text-align:center">' +
      '      <div class="avatar-box" style="width:84px;height:112px;margin:0 auto">' +
               (d.URL_Pas_Foto ? '<img src="' + esc(d.URL_Pas_Foto) + '" alt="Pas Foto Siswa">' : IKON('users', 'ic-lg')) +
      '      </div>' +
      '      <div class="text-xs text-muted mt-2">Pas Foto 3x4</div>' +
      '    </div>' +
      '    <div class="stack-sm">' +
      '      <div style="border-bottom:1px solid var(--border);padding-bottom:6px"><span class="text-xs text-muted">No. Pendaftaran</span><div class="tabular" style="font-family:var(--f-head);font-weight:700;font-size:16px;color:var(--primary)">' + esc(d.ID_Pendaftaran) + '</div></div>' +
      '      <div style="border-bottom:1px solid var(--border);padding-bottom:6px"><span class="text-xs text-muted">Nama Lengkap</span><div style="font-weight:600">' + esc(d.Nama_Lengkap) + '</div></div>' +
      '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;border-bottom:1px solid var(--border);padding-bottom:6px">' +
      '        <div><span class="text-xs text-muted">NISN</span><div class="tabular" style="font-weight:500">' + esc(d.NISN) + '</div></div>' +
      '        <div><span class="text-xs text-muted">Jalur</span><div style="font-weight:600">' + esc(d.Jalur_Pendaftaran) + '</div></div>' +
      '      </div>' +
      '      <div><span class="text-xs text-muted">Asal Sekolah</span><div>' + esc(d.Asal_Sekolah) + '</div></div>' +
      '    </div>' +
      '    <div style="text-align:center">' +
      '      <div style="display:inline-block;padding:6px;background:#fff;border:1px solid var(--border);border-radius:8px">' + QR_SVG(qrPayload, 102) + '</div>' +
      '      <div class="text-xs text-muted mt-2">Verifikasi QR</div>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div style="background:var(--bg);border-top:1px solid var(--border);padding:10px 22px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:12px;color:var(--ink-2)">' +
      '  <span>Dicetak otomatis oleh Sistem PMBM ' + esc(namaInstitusi || 'MTsN 8 Tulungagung') + '</span>' +
      '  <span class="tabular">Kode: ' + esc(d.Kode_Verifikasi || d.ID_Pendaftaran) + '</span>' +
      '</div>' +
      '</article>';
  }

  // ============================================
  // 1. PORTAL BERANDA PUBLIK (#/)
  // ============================================
  Router.daftar('beranda', {
    judul: 'Portal Informasi',
    muat: function () { return [['publik.beranda', {}]]; },
    render: function (ctx) {
      return Q('publik.beranda', {}, { paksa: ctx.paksa }).then(function (data) {
        if (ctx.basi()) return;
        var cfg = data.pengaturan || {};
        var jalur = data.jalur || [];
        var buka = cfg.STATUS_PENDAFTARAN === 'BUKA';
        var sampleQr = QR_SVG(location.origin + location.pathname + '#/verifikasi-qr?kode=PMBM8TA2026FAUZAN001', 64);

        ctx.el.innerHTML =
          '<div class="container pub-main-pad">' +
          // Hero Section
          '  <section class="hero">' +
          '    <div>' +
          '      <span class="badge ' + (buka ? 'badge-ok' : 'badge-danger') + '">' +
                   (buka ? '<span class="pulse-dot"></span> Pendaftaran Dibuka · TA ' + esc(cfg.TAHUN_AJARAN_AKTIF || '2026/2027') : 'Pendaftaran Sedang Ditutup') +
          '      </span>' +
          '      <h1>Penerimaan Murid Baru ' + esc(cfg.NAMA_INSTITUSI || 'MTsN 8 Tulungagung') + '</h1>' +
          '      <p class="hero-sub">' + esc(cfg.TEKS_PENGUMUMAN || 'Sistem pendaftaran digital terpadu bagi calon peserta didik lulusan SD/MI. Lengkapi biodata, unggah berkas secara daring, dan dapatkan Kartu Bukti QR instan.') + '</p>' +
          '      <div class="hero-cta">' +
                   (buka
                     ? '<a href="#/daftar" class="btn btn-primary btn-lg">Mulai Pendaftaran ' + IKON('arrow-right') + '</a>'
                     : '<button type="button" class="btn btn-lg" disabled>Pendaftaran Ditutup</button>') +
          '        <a href="#/cek-status" class="btn btn-lg">' + IKON('search') + ' Cek Status Pendaftaran</a>' +
          '      </div>' +
          '    </div>' +
          '    <div>' +
          '      <div class="reg-card">' +
          '        <div class="reg-card-gold"></div>' +
          '        <div class="reg-card-body">' +
          '          <div class="reg-card-head">' +
          '            <div class="flex items-center gap-2">' +
          '              <div class="brand-mark" style="width:32px;height:32px">' + IKON('shield', 'ic-sm') + '</div>' +
          '              <div><div class="text-xs text-muted" style="font-weight:700;text-transform:uppercase">Kartu Registrasi Resmi</div>' +
          '              <div style="font-family:var(--f-head);font-weight:700;font-size:14px">PMBM ' + esc(cfg.NAMA_INSTITUSI || 'MTsN 8 Tulungagung') + '</div></div>' +
          '            </div>' +
          '            <span class="badge badge-ok">QR Valid</span>' +
          '          </div>' +
          '          <div class="reg-card-meta">' +
          '            <div class="avatar-box">' + IKON('school', 'ic-lg') + '</div>' +
          '            <div style="min-width:0;flex:1">' +
          '              <div class="text-xs text-muted">Nomor Pendaftaran</div>' +
          '              <div class="tabular" style="font-weight:700;color:var(--primary);margin-bottom:4px">' + esc(cfg.PREFIX_NOMOR || 'PMBM26-') + '0001</div>' +
          '              <div style="font-family:var(--f-head);font-weight:700;font-size:15px">Kartu Bukti Instan</div>' +
          '              <div class="text-xs text-muted">Terbit otomatis setelah unggah berkas</div>' +
          '            </div>' +
          '          </div>' +
          '          <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;align-items:center;justify-content:space-between;gap:12px">' +
          '            <div><div style="font-family:var(--f-head);font-weight:600;font-size:13px">Pindai QR Verifikasi</div>' +
          '            <div class="text-xs text-muted">Tunjukkan kartu ini saat daftar ulang di madrasah.</div></div>' +
          '            <div style="padding:4px;border:1px solid var(--border);border-radius:8px;background:#fff;flex-shrink:0">' + sampleQr + '</div>' +
          '          </div>' +
          '        </div>' +
          '      </div>' +
          '    </div>' +
          '  </section>' +

          // 4-Step Timeline
          '  <section class="pub-section" id="sec-alur">' +
          '    <div class="sec-head">' +
          '      <div><span class="sec-eyebrow">Alur Pendaftaran</span><h2>4 Langkah Mudah Mendaftar</h2></div>' +
          '      <p>Proses pendaftaran dirancang ringkas, transparan, dan ramah ponsel agar dapat diselesaikan dari rumah.</p>' +
          '    </div>' +
          '    <div class="grid-4">' +
                 [
                   ['1', 'Isi Formulir', 'Lengkapi jalur pendaftaran, biodata calon murid (NISN/NIK), sekolah asal, dan kontak WhatsApp aktif.'],
                   ['2', 'Unggah Berkas', 'Unggah foto/scan Pas Foto 3x4, KK, Akta Kelahiran, Rapor/SKL, dan sertifikat pendukung secara daring.'],
                   ['3', 'Unduh Kartu QR', 'Sistem otomatis menerbitkan Nomor Pendaftaran unik dan Kartu Bukti ber-QR Code siap cetak PDF.'],
                   ['4', 'Verifikasi Panitia', 'Panitia memeriksa berkas Anda; pantau status atau unggah perbaikan mandiri di menu Cek Status.']
                 ].map(function (st) {
                   return '<div class="card card-hover"><div class="step-num">' + st[0] + '</div>' +
                     '<h3 style="font-size:15.5px;margin-bottom:6px">' + st[0] + '. ' + st[1] + '</h3>' +
                     '<p class="text-sm text-muted" style="margin:0">' + st[2] + '</p></div>';
                 }).join('') +
          '    </div>' +
          '  </section>' +

          // Tracks & Quotas
          '  <section class="pub-section" id="sec-jalur">' +
          '    <div class="sec-head">' +
          '      <div><span class="sec-eyebrow">Jalur &amp; Kuota</span><h2>Pilihan Jalur Penerimaan</h2></div>' +
          '      <p>Total pendaftar tercatat saat ini: <strong class="tabular" style="color:var(--primary)">' + (data.totalPendaftarAktif || 0) + ' calon murid</strong>.</p>' +
          '    </div>' +
          '    <div class="grid-4">' +
                 (jalur.length ? jalur.map(function (j, idx) {
                   return '<div class="card card-hover flex" style="flex-direction:column;justify-content:space-between;gap:14px">' +
                     '<div>' +
                     '  <div class="flex items-center justify-between mb-3"><h3 style="font-size:16px">' + esc(j.nama) + '</h3>' +
                     '  <span class="badge badge-primary">' + (j.persen || 0) + '%</span></div>' +
                     '  <div class="flex items-center justify-between text-xs mb-3" style="margin-bottom:6px"><span class="text-muted">Kuota Terisi</span><strong class="tabular">' + j.terisi + ' / ' + j.kuota + '</strong></div>' +
                     '  <div class="progress-track"><div class="progress-fill" style="width:' + (j.persen || 0) + '%"></div></div>' +
                     '  <p class="text-xs text-muted mt-3" style="margin-bottom:0">' + esc(j.jadwal || 'Sesuai jadwal madrasah') + '</p>' +
                     '</div>' +
                     '<button type="button" class="btn btn-sm btn-block" data-lihat-syarat="' + idx + '">Lihat Syarat</button>' +
                   '</div>';
                 }).join('') : '<div class="card"><p class="text-muted">Belum ada jalur aktif.</p></div>') +
          '    </div>' +
          '  </section>' +

          // Syarat Umum
          '  <section class="pub-section">' +
          '    <div class="card">' +
          '      <div class="card-head"><div><h3 class="card-title">Ketentuan &amp; Persyaratan Umum</h3><p class="card-sub">Pastikan berkas pindaian disiapkan sebelum mengisi formulir (JPG/PNG/PDF maks. 2 MB per berkas).</p></div>' +
          '      <a href="' + waUrl(cfg.KONTAK_PANITIA_WA, 'Assalamu\'alaikum Panitia PMBM MTsN 8 Tulungagung, saya ingin bertanya mengenai pendaftaran murid baru.') + '" target="_blank" rel="noopener" class="btn btn-sm">' + IKON('phone', 'ic-sm') + ' Tanya Panitia</a></div>' +
          '      <div class="text-sm" style="white-space:pre-line;color:var(--ink-2)">' + esc(cfg.SYARAT_UMUM || '') + '</div>' +
          '    </div>' +
          '  </section>' +
          '</div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('[data-lihat-syarat]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var j = jalur[Number(btn.getAttribute('data-lihat-syarat'))];
              if (!j) return;
              Modal.buka('Syarat Jalur ' + j.nama,
                '<div class="stack-sm">' +
                '<div class="flex items-center justify-between"><span class="badge badge-primary">Kuota: ' + j.terisi + ' / ' + j.kuota + '</span><span class="text-xs text-muted">' + esc(j.jadwal) + '</span></div>' +
                '<p style="margin:6px 0 0;line-height:1.6">' + esc(j.syarat || 'Mengikuti persyaratan umum PMBM MTsN 8 Tulungagung.') + '</p>' +
                '</div>',
                '<button type="button" class="btn" data-close-modal="1">Tutup</button>' +
                (buka ? '<a href="#/daftar?jalur=' + encodeURIComponent(j.nama) + '" class="btn btn-primary" onclick="Modal.tutup()">Daftar Jalur ' + esc(j.nama) + '</a>' : '')
              );
            });
          });
        });
      });
    }
  });

  // ============================================
  // 2. FORMULIR MULTI-STEP 1–5 (#/daftar)
  // ============================================
  Router.daftar('daftar', {
    judul: 'Formulir Pendaftaran',
    muat: function () { return [['publik.beranda', {}]]; },
    render: function (ctx) {
      return Q('publik.beranda', {}).then(function (home) {
        if (ctx.basi()) return;
        var cfg = home.pengaturan || {};
        if (cfg.STATUS_PENDAFTARAN !== 'BUKA') {
          ctx.el.innerHTML = '<div class="wizard-wrap"><div class="card"><div class="empty-state">' +
            '<div class="empty-icon">' + IKON('lock') + '</div><h3>Pendaftaran Sedang Ditutup</h3>' +
            '<p>Saat ini portal pendaftaran PMBM ' + esc(cfg.NAMA_INSTITUSI) + ' belum dibuka atau sudah berakhir.</p>' +
            '<a href="#/" class="btn btn-primary">Kembali ke Beranda</a></div></div></div>';
          return;
        }

        var draft = muatDraft();
        if (ctx.q.jalur && !draft.Jalur_Pendaftaran) draft.Jalur_Pendaftaran = ctx.q.jalur;
        draft.Berkas = draft.Berkas || {};
        var step = Number(draft._step) || 1;
        var jalurList = home.jalur || [];

        function gambarWizard() {
          var stepsMeta = ['Identitas', 'Sekolah & Alamat', 'Orang Tua & WA', 'Unggah Berkas', 'Konfirmasi'];
          var stepperHtml = '<nav class="stepper" aria-label="Tahap pendaftaran">' +
            stepsMeta.map(function (lb, i) {
              var n = i + 1;
              var cls = n === step ? 'active' : (n < step ? 'done' : '');
              return (i > 0 ? '<div class="step-line"></div>' : '') +
                '<div class="step-item ' + cls + '"><span class="dot">' + (n < step ? '✓' : n) + '</span><span>' + n + '. ' + lb + '</span></div>';
            }).join('') + '</nav>';

          var bodyHtml = '';
          if (step === 1) {
            bodyHtml = '<div class="card stack">' +
              '<div class="card-head"><div><span class="sec-eyebrow">Langkah 1 dari 5</span><h3 class="card-title mt-2" style="margin-top:4px">Jalur &amp; Identitas Calon Murid</h3></div><span class="badge badge-pending">Wajib Diisi</span></div>' +
              '<div class="field"><label for="f-jalur">Jalur Pendaftaran <span class="req">*</span></label>' +
              '<select id="f-jalur" class="select">' +
                jalurList.map(function (j) {
                  return '<option value="' + esc(j.nama) + '"' + (draft.Jalur_Pendaftaran === j.nama ? ' selected' : '') + '>' + esc(j.nama) + ' (Terisi ' + j.terisi + '/' + j.kuota + ')</option>';
                }).join('') +
              '</select></div>' +
              '<div class="field"><label for="f-nisn">NISN (10 Digit) <span class="req">*</span></label>' +
              '<input id="f-nisn" class="input tabular" maxlength="10" inputmode="numeric" placeholder="Masukkan 10 digit NISN" value="' + esc(draft.NISN || '') + '">' +
              '<div id="nisn-status" class="field-help">Sistem akan memeriksa ketersediaan NISN secara otomatis.</div></div>' +
              '<div class="grid-2">' +
              '  <div class="field"><label for="f-nik">NIK (16 Digit) <span class="req">*</span></label><input id="f-nik" class="input tabular" maxlength="16" inputmode="numeric" placeholder="3504xxxxxxxxxxxx" value="' + esc(draft.NIK || '') + '"></div>' +
              '  <div class="field"><label for="f-jk">Jenis Kelamin <span class="req">*</span></label><select id="f-jk" class="select"><option value="L"' + (draft.Jenis_Kelamin !== 'P' ? ' selected' : '') + '>Laki-laki</option><option value="P"' + (draft.Jenis_Kelamin === 'P' ? ' selected' : '') + '>Perempuan</option></select></div>' +
              '</div>' +
              '<div class="field"><label for="f-nama">Nama Lengkap Sesuai Akta/Ijazah <span class="req">*</span></label><input id="f-nama" class="input" placeholder="Contoh: Ahmad Fauzan Pratama" value="' + esc(draft.Nama_Lengkap || '') + '"></div>' +
              '<div class="grid-2">' +
              '  <div class="field"><label for="f-tmp">Tempat Lahir <span class="req">*</span></label><input id="f-tmp" class="input" placeholder="Contoh: Tulungagung" value="' + esc(draft.Tempat_Lahir || '') + '"></div>' +
              '  <div class="field"><label for="f-tgl">Tanggal Lahir <span class="req">*</span></label><input id="f-tgl" type="date" class="input tabular" value="' + esc(draft.Tanggal_Lahir || '') + '"></div>' +
              '</div></div>';
          } else if (step === 2) {
            bodyHtml = '<div class="card stack">' +
              '<div class="card-head"><div><span class="sec-eyebrow">Langkah 2 dari 5</span><h3 class="card-title" style="margin-top:4px">Asal Sekolah &amp; Alamat Tinggal</h3></div></div>' +
              '<div class="grid-2">' +
              '  <div class="field"><label for="f-asal">Nama SD / MI Asal <span class="req">*</span></label><input id="f-asal" class="input" placeholder="Contoh: MIN 1 Tulungagung" value="' + esc(draft.Asal_Sekolah || '') + '"></div>' +
              '  <div class="field"><label for="f-npsn">NPSN Sekolah (Opsional)</label><input id="f-npsn" class="input tabular" maxlength="8" inputmode="numeric" placeholder="8 digit NPSN" value="' + esc(draft.NPSN_Sekolah || '') + '"></div>' +
              '</div>' +
              '<div class="field"><label for="f-alamat">Alamat Lengkap <span class="req">*</span></label>' +
              '<textarea id="f-alamat" class="textarea" placeholder="Jalan/Dusun, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten">' + esc(draft.Alamat_Lengkap || '') + '</textarea></div>' +
              '</div>';
          } else if (step === 3) {
            bodyHtml = '<div class="card stack">' +
              '<div class="card-head"><div><span class="sec-eyebrow">Langkah 3 dari 5</span><h3 class="card-title" style="margin-top:4px">Data Orang Tua / Wali &amp; WhatsApp Aktif</h3></div></div>' +
              '<div class="grid-2">' +
              '  <div class="field"><label for="f-ayah">Nama Ayah Kandung <span class="req">*</span></label><input id="f-ayah" class="input" value="' + esc(draft.Nama_Ayah || '') + '"></div>' +
              '  <div class="field"><label for="f-ibu">Nama Ibu Kandung <span class="req">*</span></label><input id="f-ibu" class="input" value="' + esc(draft.Nama_Ibu || '') + '"></div>' +
              '</div>' +
              '<div class="field"><label for="f-wali">Nama Wali (Kosongkan jika tinggal bersama orang tua)</label><input id="f-wali" class="input" value="' + esc(draft.Nama_Wali || '') + '"></div>' +
              '<div class="grid-2">' +
              '  <div class="field"><label for="f-wa">No. WhatsApp Aktif <span class="req">*</span></label><input id="f-wa" class="input tabular" inputmode="tel" placeholder="0812xxxxxxxx" value="' + esc(draft.No_WA_Aktif || '') + '"><span class="field-help">Digunakan untuk notifikasi status verifikasi.</span></div>' +
              '  <div class="field"><label for="f-email">Email (Opsional)</label><input id="f-email" type="email" class="input" placeholder="nama@email.com" value="' + esc(draft.Email_Opsional || '') + '"></div>' +
              '</div></div>';
          } else if (step === 4) {
            bodyHtml = '<div class="stack">' +
              '<div class="alert alert-info">' + IKON('upload', 'ic-sm') + '<span>Foto dari HP akan <strong>dikompresi otomatis</strong> agar proses unggah cepat dan hemat kuota. Format: JPG, PNG, atau PDF (maks. 2 MB).</span></div>' +
              BERKAS_SPECS.map(function (sp) {
                var u = draft.Berkas[sp.key];
                return '<div class="card" data-upload-card="' + sp.key + '">' +
                  '<div class="flex items-center justify-between gap-2 mb-3">' +
                  '  <div><div class="flex items-center gap-2"><strong style="font-family:var(--f-head)">' + esc(sp.label) + (sp.wajib ? ' <span class="req">*</span>' : '') + '</strong>' +
                       (u ? '<span class="badge badge-ok">Terunggah</span>' : '<span class="badge badge-neutral">' + (sp.wajib ? 'Wajib' : 'Opsional') + '</span>') +
                  '  </div><div class="text-xs text-muted mt-2" style="margin-top:3px">' + esc(sp.info) + '</div></div>' +
                     (u ? '<label class="btn btn-xs" style="cursor:pointer">Ganti<input type="file" class="sr-only" accept=".jpg,.jpeg,.png,.pdf" data-up-key="' + sp.key + '"></label>' : '') +
                  '</div>' +
                  (u
                    ? '<div class="file-preview-row">' +
                        (u.mimeType === 'application/pdf'
                          ? '<div class="avatar-box" style="width:48px;height:56px">' + IKON('file') + '</div>'
                          : '<img class="file-thumb" src="' + esc(u.thumbUrl || '') + '" alt="Pratinjau ' + esc(sp.label) + '">') +
                      '  <div style="min-width:0;flex:1"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.namaFile) + '</div>' +
                      '  <div class="text-xs text-muted tabular">' + Math.round((u.ukuran || 0) / 1024) + ' KB · Siap dikirim</div></div>' +
                      '  <span style="color:var(--ok-text)">' + IKON('check-circle') + '</span>' +
                      '</div>'
                    : '<label class="dropzone"><div class="brand-mark" style="border-radius:50%">' + IKON('upload') + '</div>' +
                      '<strong style="font-family:var(--f-head);font-size:13.5px">Ketuk untuk pilih berkas</strong>' +
                      '<span class="text-xs text-muted">JPG, PNG, atau PDF (Maks. 2 MB)</span>' +
                      '<input type="file" class="sr-only" accept=".jpg,.jpeg,.png,.pdf" data-up-key="' + sp.key + '"></label>') +
                  '<div class="up-prog mt-2" data-prog="' + sp.key + '" hidden>' +
                  '  <div class="progress-track"><div class="progress-fill" style="width:55%"></div></div>' +
                  '  <div class="text-xs text-muted mt-2">Mengompresi &amp; mengunggah berkas ke Google Drive...</div>' +
                  '</div>' +
                '</div>';
              }).join('') +
              '</div>';
          } else {
            var jmlBerkas = Object.keys(draft.Berkas || {}).length;
            bodyHtml = '<div class="card stack">' +
              '<div class="card-head"><div><span class="sec-eyebrow">Langkah 5 dari 5</span><h3 class="card-title" style="margin-top:4px">Tinjau Data &amp; Kirim Pendaftaran</h3></div><span class="badge badge-primary">' + jmlBerkas + ' Berkas Siap</span></div>' +
              '<div class="grid-2 text-sm">' +
              '  <div><span class="text-xs text-muted">Jalur Pendaftaran</span><div style="font-weight:700;color:var(--primary)">' + esc(draft.Jalur_Pendaftaran) + '</div></div>' +
              '  <div><span class="text-xs text-muted">Nama Lengkap</span><div style="font-weight:700">' + esc(draft.Nama_Lengkap) + '</div></div>' +
              '  <div><span class="text-xs text-muted">NISN / NIK</span><div class="tabular">' + esc(draft.NISN) + ' / ' + esc(draft.NIK) + '</div></div>' +
              '  <div><span class="text-xs text-muted">TTL &amp; Gender</span><div>' + esc(draft.Tempat_Lahir) + ', ' + esc(draft.Tanggal_Lahir) + ' (' + esc(draft.Jenis_Kelamin) + ')</div></div>' +
              '  <div><span class="text-xs text-muted">Asal Sekolah</span><div>' + esc(draft.Asal_Sekolah) + '</div></div>' +
              '  <div><span class="text-xs text-muted">Orang Tua &amp; WA</span><div class="tabular">' + esc(draft.Nama_Ayah) + ' · ' + esc(draft.No_WA_Aktif) + '</div></div>' +
              '</div>' +
              '<div style="border-top:1px solid var(--border);padding-top:14px">' +
              '  <label class="flex items-center gap-3" style="cursor:pointer">' +
              '    <input type="checkbox" id="f-setuju" style="width:18px;height:18px;accent-color:var(--primary)">' +
              '    <span class="text-sm">Saya menyatakan seluruh data dan berkas yang diunggah adalah benar dan dapat dipertanggungjawabkan.</span>' +
              '  </label>' +
              '</div></div>';
          }

          ctx.el.innerHTML = '<div class="wizard-wrap">' +
            '<div class="flex items-center justify-between mb-3">' +
            '  <a href="#/" class="btn btn-ghost btn-sm">' + IKON('arrow-left', 'ic-sm') + ' Kembali ke Beranda</a>' +
            '  <span class="badge badge-primary">TA ' + esc(cfg.TAHUN_AJARAN_AKTIF || '2026/2027') + '</span>' +
            '</div>' +
            '<h2 style="font-size:24px;margin-bottom:16px">Formulir Pendaftaran Murid Baru</h2>' +
            stepperHtml +
            '<div id="wiz-body">' + bodyHtml + '</div>' +
            '<div class="sticky-bar"><div class="sticky-bar-inner">' +
              (step > 1 ? '<button type="button" class="btn" id="btn-prev">' + IKON('arrow-left', 'ic-sm') + ' Sebelumnya</button>' : '<a href="#/" class="btn btn-ghost">Batal</a>') +
              (step < 5
                ? '<button type="button" class="btn btn-primary" id="btn-next">Lanjut ' + IKON('arrow-right', 'ic-sm') + '</button>'
                : '<button type="button" class="btn btn-primary" id="btn-submit">' + IKON('send', 'ic-sm') + ' Kirim Pendaftaran</button>') +
            '</div></div></div>';

          pasangEventWizard();
        }

        function simpanStepAktif() {
          var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
          if (step === 1) {
            draft.Jalur_Pendaftaran = v('f-jalur') || (jalurList[0] && jalurList[0].nama) || 'Reguler';
            draft.NISN = v('f-nisn').replace(/\D/g, '');
            draft.NIK = v('f-nik').replace(/\D/g, '');
            draft.Jenis_Kelamin = v('f-jk') || 'L';
            draft.Nama_Lengkap = v('f-nama');
            draft.Tempat_Lahir = v('f-tmp');
            draft.Tanggal_Lahir = v('f-tgl');
          } else if (step === 2) {
            draft.Asal_Sekolah = v('f-asal');
            draft.NPSN_Sekolah = v('f-npsn').replace(/\D/g, '');
            draft.Alamat_Lengkap = v('f-alamat');
          } else if (step === 3) {
            draft.Nama_Ayah = v('f-ayah');
            draft.Nama_Ibu = v('f-ibu');
            draft.Nama_Wali = v('f-wali');
            draft.No_WA_Aktif = v('f-wa');
            draft.Email_Opsional = v('f-email');
          }
          draft._step = step;
          simpanDraft(draft);
        }

        function validasiStep() {
          simpanStepAktif();
          if (step === 1) {
            if (draft.NISN.length !== 10) { toast('NISN wajib tepat 10 digit angka.', 'error'); return false; }
            if (draft._nisnDuplikat) { toast('NISN sudah terdaftar pada tahun ajaran ini.', 'error'); return false; }
            if (draft.NIK.length !== 16) { toast('NIK wajib tepat 16 digit angka.', 'error'); return false; }
            if (draft.Nama_Lengkap.length < 3) { toast('Nama lengkap minimal 3 karakter.', 'error'); return false; }
            if (!draft.Tempat_Lahir || !draft.Tanggal_Lahir) { toast('Tempat dan tanggal lahir wajib diisi.', 'error'); return false; }
          } else if (step === 2) {
            if (!draft.Asal_Sekolah || !draft.Alamat_Lengkap) { toast('Asal sekolah dan alamat lengkap wajib diisi.', 'error'); return false; }
          } else if (step === 3) {
            if (!draft.Nama_Ayah || !draft.Nama_Ibu) { toast('Nama ayah dan ibu wajib diisi.', 'error'); return false; }
            if (!/^(08|628|\+628)\d{7,12}$/.test(draft.No_WA_Aktif.replace(/[^\d+]/g, ''))) {
              toast('Nomor WhatsApp aktif tidak valid (contoh: 081234567890).', 'error'); return false;
            }
          } else if (step === 4) {
            var kurang = BERKAS_SPECS.filter(function (s) { return s.wajib && !draft.Berkas[s.key]; });
            if (kurang.length) { toast('Mohon unggah berkas wajib: ' + kurang[0].label, 'error'); return false; }
          }
          return true;
        }

        function pasangEventWizard() {
          var nisnEl = document.getElementById('f-nisn');
          if (nisnEl) {
            var cekNisnDb = debounce(function () {
              var val = nisnEl.value.replace(/\D/g, '');
              var stEl = document.getElementById('nisn-status');
              if (val.length !== 10) {
                draft._nisnDuplikat = false;
                if (stEl) { stEl.className = 'field-help'; stEl.textContent = 'Masukkan 10 digit angka NISN.'; }
                return;
              }
              T('publik.cekNisn', { nisn: val }, { diam: true }).then(function (r) {
                draft._nisnDuplikat = !!r.duplikat;
                if (stEl) {
                  stEl.className = r.duplikat ? 'field-err' : 'field-help';
                  stEl.style.color = r.duplikat ? 'var(--danger-text)' : 'var(--ok-text)';
                  stEl.textContent = (r.duplikat ? '✗ ' : '✓ ') + r.pesan;
                }
              }).catch(function () {});
            }, 350);
            nisnEl.addEventListener('input', cekNisnDb);
          }

          ctx.el.querySelectorAll('[data-up-key]').forEach(function (inp) {
            inp.addEventListener('change', function () {
              var key = inp.getAttribute('data-up-key');
              var file = inp.files && inp.files[0];
              if (!file) return;
              var prog = ctx.el.querySelector('[data-prog="' + key + '"]');
              if (prog) prog.hidden = false;
              kompresBerkas(file).then(function (ready) {
                return T('publik.unggahBerkas', {
                  jenis: key, namaFile: ready.namaFile, mimeType: ready.mimeType,
                  base64: ready.base64, ukuran: ready.ukuran,
                  nisn: draft.NISN, namaSiswa: draft.Nama_Lengkap,
                  folderId: draft.ID_Folder_Drive || ''
                });
              }).then(function (resUp) {
                draft.Berkas[key] = resUp;
                if (resUp.folderId) {
                  draft.ID_Folder_Drive = resUp.folderId;
                  draft.URL_Folder_Drive = resUp.folderUrl || '';
                }
                simpanDraft(draft);
                toast('Berkas berhasil diunggah.');
                gambarWizard();
              }).catch(function (err) {
                if (prog) prog.hidden = true;
                toast(err.message || 'Gagal mengunggah berkas.', 'error');
              });
            });
          });

          var prev = document.getElementById('btn-prev');
          if (prev) prev.onclick = function () { simpanStepAktif(); step--; draft._step = step; simpanDraft(draft); gambarWizard(); window.scrollTo(0, 0); };

          var next = document.getElementById('btn-next');
          if (next) next.onclick = function () { if (!validasiStep()) return; step++; draft._step = step; simpanDraft(draft); gambarWizard(); window.scrollTo(0, 0); };

          var sub = document.getElementById('btn-submit');
          if (sub) sub.onclick = function () {
            var chk = document.getElementById('f-setuju');
            if (!chk || !chk.checked) { toast('Centang pernyataan kebenaran data terlebih dahulu.', 'warn'); return; }
            sub.disabled = true;
            sub.textContent = 'Menyimpan Pendaftaran...';
            T('publik.daftar', draft).then(function (hasil) {
              sessionStorage.removeItem('pmbm_draft_form');
              sessionStorage.setItem('pmbm_last_card', JSON.stringify(hasil));
              toast('Pendaftaran berhasil! Nomor Anda: ' + hasil.ID_Pendaftaran);
              location.hash = '#/kartu';
            }).catch(function (err) {
              sub.disabled = false;
              sub.innerHTML = IKON('send', 'ic-sm') + ' Kirim Pendaftaran';
              toast(err.message || 'Gagal mengirim pendaftaran.', 'error');
            });
          };
        }

        gambarWizard();
      });
    }
  });

  // ============================================
  // 3. SUKSES & KARTU BUKTI QR (#/kartu)
  // ============================================
  Router.daftar('kartu', {
    judul: 'Kartu Bukti Pendaftaran',
    render: function (ctx) {
      var data = null;
      try { data = JSON.parse(sessionStorage.getItem('pmbm_last_card') || 'null'); } catch (e) {}
      if (!data) {
        ctx.el.innerHTML = '<div class="wizard-wrap"><div class="card"><div class="empty-state">' +
          '<div class="empty-icon">' + IKON('qr') + '</div><h3>Belum Ada Kartu Pendaftaran Terpilih</h3>' +
          '<p>Silakan daftar terlebih dahulu atau cari data Anda melalui halaman Cek Status untuk mencetak ulang kartu.</p>' +
          '<div class="flex gap-2"><a href="#/cek-status" class="btn btn-primary">Cek Status &amp; Cetak Kartu</a><a href="#/" class="btn">Beranda</a></div>' +
          '</div></div></div>';
        return;
      }

      ctx.el.innerHTML = '<div class="wizard-wrap" style="max-width:680px">' +
        '<div class="card no-print mb-4" style="background:var(--primary-tint);border-color:var(--primary-tint-border);text-align:center">' +
        '  <div style="width:46px;height:46px;border-radius:50%;background:var(--primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px">' + IKON('check') + '</div>' +
        '  <h2 style="font-size:22px">Pendaftaran Berhasil Disimpan!</h2>' +
        '  <p class="text-sm text-muted" style="margin:6px auto 14px;max-width:460px">Simpan Nomor Pendaftaran di bawah ini untuk memantau hasil verifikasi panitia dan daftar ulang.</p>' +
        '  <div style="display:inline-flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--border);border-radius:10px;padding:8px 14px">' +
        '    <div style="text-align:left;padding-right:10px;border-right:1px solid var(--border)"><div class="text-xs text-muted">Nomor Pendaftaran</div><strong class="tabular" style="font-size:17px;color:var(--primary)">' + esc(data.ID_Pendaftaran) + '</strong></div>' +
        '    <button type="button" class="btn btn-ghost btn-sm" id="btn-salin-id">' + IKON('copy', 'ic-sm') + ' Salin</button>' +
        '  </div>' +
        '</div>' +
        kartuHtmlResmi(data, 'MTsN 8 Tulungagung') +
        '<div class="no-print flex flex-wrap gap-3 mt-4" style="justify-content:center">' +
        '  <button type="button" class="btn btn-primary btn-lg" id="btn-cetak-kartu">' + IKON('print') + ' Unduh / Cetak Kartu (PDF)</button>' +
        '  <a href="#/cek-status" class="btn btn-lg">' + IKON('search') + ' Cek Status Pendaftaran</a>' +
        '  <a href="#/" class="btn btn-ghost btn-lg">Kembali ke Beranda</a>' +
        '</div>' +
        '</div>';

      ctx.nanti(function (root) {
        var bSalin = root.querySelector('#btn-salin-id');
        if (bSalin) bSalin.onclick = function () { salinTeks(data.ID_Pendaftaran, 'Nomor Pendaftaran'); };
        var bCetak = root.querySelector('#btn-cetak-kartu');
        if (bCetak) bCetak.onclick = function () { window.print(); };
      });
    }
  });

  // ============================================
  // 4. CEK STATUS MANDIRI & PERBAIKAN BERKAS (#/cek-status)
  // ============================================
  Router.daftar('cek-status', {
    judul: 'Cek Status Pendaftaran',
    render: function (ctx) {
      var stState = w.HST['cek-status'] || { kode: ctx.q.kode || '', tgl: '', hasil: null };
      w.HST['cek-status'] = stState;

      function renderHasil(d) {
        if (!d) return '';
        var st = d.Status_Verifikasi;
        var s2Done = st === 'Berkas Lengkap' || st === 'Diterima' || st === 'Tidak Diterima';
        var s2Warn = st === 'Perlu Perbaikan';
        var s3Done = st === 'Diterima' || st === 'Tidak Diterima';

        return '<div class="card stack mt-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-3" style="padding-bottom:14px;border-bottom:1px solid var(--border)">' +
          '  <div><h3 style="font-size:19px">' + esc(d.Nama_Lengkap) + '</h3>' +
          '  <div class="text-sm text-muted tabular">No. Pendaftaran: <strong>' + esc(d.ID_Pendaftaran) + '</strong> · NISN: ' + esc(d.NISN) + ' · Jalur ' + esc(d.Jalur_Pendaftaran) + '</div></div>' +
          '  ' + badgeStatus(st) +
          '</div>' +
          '<div class="grid-3">' +
          '  <div class="alert alert-ok"><span><strong>1. Pendaftaran Masuk</strong><br><span class="text-xs">Tercatat ' + esc(String(d.Timestamp || '').slice(0, 10)) + '</span></span></div>' +
          '  <div class="alert ' + (s2Warn ? 'alert-warn' : (s2Done ? 'alert-ok' : 'alert-info')) + '"><span><strong>2. Verifikasi Berkas</strong><br><span class="text-xs">' + esc(s2Warn ? 'Perlu Perbaikan' : (s2Done ? 'Berkas Valid' : 'Dalam Antrean')) + '</span></span></div>' +
          '  <div class="alert ' + (st === 'Diterima' ? 'alert-ok' : (st === 'Tidak Diterima' ? 'alert-danger' : 'alert-info')) + '"><span><strong>3. Keputusan Seleksi</strong><br><span class="text-xs">' + esc(s3Done ? st : 'Menunggu Pengumuman') + '</span></span></div>' +
          '</div>' +
          (d.Catatan_Panitia
            ? '<div class="alert ' + (s2Warn ? 'alert-warn' : 'alert-info') + '">' + IKON('alert', 'ic-sm') + '<div><strong>Catatan Panitia:</strong><div style="white-space:pre-line;margin-top:2px">' + esc(d.Catatan_Panitia) + '</div></div></div>'
            : '') +
          (s2Warn
            ? '<div class="card" style="background:var(--bg)">' +
              '  <h4 style="font-size:14.5px;margin-bottom:8px">Unggah Ulang Berkas Perbaikan</h4>' +
              '  <div class="grid-2 mb-3"><div class="field"><label for="rev-jenis">Jenis Berkas yang Diperbaiki</label>' +
              '  <select id="rev-jenis" class="select">' + BERKAS_SPECS.map(function (b) { return '<option value="' + b.key + '">' + esc(b.label) + '</option>'; }).join('') + '</select></div>' +
              '  <div class="field"><label for="rev-file">Pilih Berkas Baru (JPG/PNG/PDF, Maks 2 MB)</label><input id="rev-file" type="file" accept=".jpg,.jpeg,.png,.pdf" class="input" style="padding-top:9px"></div></div>' +
              '  <button type="button" class="btn btn-primary" id="btn-kirim-rev">' + IKON('upload', 'ic-sm') + ' Kirim Berkas Perbaikan</button>' +
              '</div>'
            : '') +
          '<div class="flex flex-wrap gap-2">' +
          '  <button type="button" class="btn btn-primary" id="btn-buka-kartu">' + IKON('print', 'ic-sm') + ' Cetak Ulang Kartu Pendaftaran (PDF)</button>' +
          '</div>' +
        '</div>';
      }

      ctx.el.innerHTML = '<div class="wizard-wrap" style="max-width:760px">' +
        '<div class="card">' +
        '  <div class="card-head"><div><h2 style="font-size:22px">Cek Status Pendaftaran</h2><p class="card-sub">Masukkan Nomor Pendaftaran atau NISN beserta Tanggal Lahir untuk menjaga privasi data siswa.</p></div></div>' +
        '  <form id="form-cek" class="stack">' +
        '    <div class="grid-2">' +
        '      <div class="field"><label for="cek-kode">No. Pendaftaran atau NISN <span class="req">*</span></label><input id="cek-kode" class="input tabular" placeholder="Contoh: PMBM26-0001 atau 0134567890" value="' + esc(stState.kode || (isDemoMode() ? 'PMBM26-0001' : '')) + '" required></div>' +
        '      <div class="field"><label for="cek-tgl">Tanggal Lahir <span class="req">*</span></label><input id="cek-tgl" type="date" class="input tabular" value="' + esc(stState.tgl || (isDemoMode() ? '2013-05-14' : '')) + '" required></div>' +
        '    </div>' +
        '    <div class="flex justify-between items-center flex-wrap gap-2">' +
        '      <span class="text-xs text-muted">' + (isDemoMode() ? 'Mode Demo: coba PMBM26-0001 / 2013-05-14' : 'Pastikan tanggal lahir sesuai saat pendaftaran.') + '</span>' +
        '      <button type="submit" class="btn btn-primary" id="btn-cari-st">' + IKON('search', 'ic-sm') + ' Cari Data</button>' +
        '    </div>' +
        '  </form>' +
        '</div>' +
        '<div id="hasil-cek">' + renderHasil(stState.hasil) + '</div>' +
      '</div>';

      ctx.nanti(function (root) {
        function bindResultActions() {
          var bKartu = root.querySelector('#btn-buka-kartu');
          if (bKartu && stState.hasil) {
            bKartu.onclick = function () {
              sessionStorage.setItem('pmbm_last_card', JSON.stringify(stState.hasil));
              location.hash = '#/kartu';
            };
          }
          var bRev = root.querySelector('#btn-kirim-rev');
          if (bRev && stState.hasil) {
            bRev.onclick = function () {
              var fEl = root.querySelector('#rev-file');
              var jEl = root.querySelector('#rev-jenis');
              if (!fEl || !fEl.files || !fEl.files[0]) { toast('Pilih berkas perbaikan terlebih dahulu.', 'warn'); return; }
              bRev.disabled = true; bRev.textContent = 'Mengunggah...';
              kompresBerkas(fEl.files[0]).then(function (ready) {
                return T('publik.unggahBerkas', {
                  jenis: jEl.value, namaFile: ready.namaFile, mimeType: ready.mimeType,
                  base64: ready.base64, ukuran: ready.ukuran,
                  nisn: stState.hasil.NISN, namaSiswa: stState.hasil.Nama_Lengkap
                });
              }).then(function (up) {
                var mapB = {}; mapB[jEl.value] = up;
                return T('publik.kirimPerbaikan', {
                  ID_Pendaftaran: stState.hasil.ID_Pendaftaran,
                  Tanggal_Lahir: stState.hasil.Tanggal_Lahir,
                  berkasBaru: mapB
                });
              }).then(function (updated) {
                stState.hasil = updated;
                root.querySelector('#hasil-cek').innerHTML = renderHasil(updated);
                bindResultActions();
                toast('Berkas perbaikan terkirim! Status kembali ke Menunggu Verifikasi.');
              }).catch(function (err) {
                bRev.disabled = false; bRev.innerHTML = IKON('upload', 'ic-sm') + ' Kirim Berkas Perbaikan';
                toast(err.message || 'Gagal mengunggah perbaikan.', 'error');
              });
            };
          }
        }
        bindResultActions();

        root.querySelector('#form-cek').addEventListener('submit', function (e) {
          e.preventDefault();
          var kode = root.querySelector('#cek-kode').value.trim();
          var tgl = root.querySelector('#cek-tgl').value.trim();
          stState.kode = kode; stState.tgl = tgl;
          var btn = root.querySelector('#btn-cari-st');
          btn.disabled = true; btn.textContent = 'Mencari...';
          T('publik.cekStatus', { kode: kode, tanggalLahir: tgl }).then(function (res) {
            btn.disabled = false; btn.innerHTML = IKON('search', 'ic-sm') + ' Cari Data';
            stState.hasil = res;
            root.querySelector('#hasil-cek').innerHTML = renderHasil(res);
            bindResultActions();
          }).catch(function (err) {
            btn.disabled = false; btn.innerHTML = IKON('search', 'ic-sm') + ' Cari Data';
            stState.hasil = null;
            root.querySelector('#hasil-cek').innerHTML = '<div class="card mt-4"><div class="empty-state">' +
              '<div class="empty-icon">' + IKON('search') + '</div><h3>Data Tidak Ditemukan</h3><p>' + esc(err.message) + '</p></div></div>';
          });
        });
      });
    }
  });

  // ============================================
  // 5. VERIFIKASI QR PUBLIK (#/verifikasi-qr?kode=...)
  // ============================================
  Router.daftar('verifikasi-qr', {
    judul: 'Verifikasi Keaslian QR',
    render: function (ctx) {
      var kode = ctx.q.kode || '';
      if (!kode) {
        ctx.el.innerHTML = '<div class="wizard-wrap" style="max-width:540px"><div class="card"><div class="empty-state">' +
          '<div class="empty-icon">' + IKON('qr') + '</div><h3>Verifikasi Keaslian Dokumen &amp; Kartu</h3>' +
          '<p>Pindai QR Code pada Kartu Bukti Pendaftaran atau Surat Resmi MTsN 8 Tulungagung untuk memvalidasi keasliannya.</p>' +
          '<a href="#/" class="btn btn-primary">Kembali ke Beranda</a></div></div></div>';
        return;
      }
      return T('publik.verifikasiQr', { kode: kode }).then(function (res) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = '<div class="wizard-wrap" style="max-width:580px"><div class="card stack">' +
          '<div style="text-align:center">' +
          '  <div class="empty-icon" style="margin:0 auto 10px;background:' + (res.valid ? 'var(--ok-bg);color:var(--ok-text)' : 'var(--danger-bg);color:var(--danger-text)') + '">' + IKON(res.valid ? 'shield' : 'alert') + '</div>' +
          '  <span class="badge ' + (res.valid ? 'badge-ok' : 'badge-danger') + '">' + (res.valid ? 'DOKUMEN TERVERIFIKASI ASLI' : 'TIDAK VALID / TIDAK TERDAFTAR') + '</span>' +
          '  <h2 style="font-size:21px;margin-top:10px">' + esc(res.institusi || 'MTsN 8 Tulungagung') + '</h2>' +
          '</div>' +
          (res.valid
            ? '<div class="grid-2 text-sm" style="border-top:1px solid var(--border);padding-top:16px">' +
              '  <div><span class="text-xs text-muted">Nomor</span><div class="tabular" style="font-weight:700">' + esc(res.nomor) + '</div></div>' +
              '  <div><span class="text-xs text-muted">Status</span><div>' + badgeStatus(res.status) + '</div></div>' +
                 (res.nama ? '<div><span class="text-xs text-muted">Nama Murid</span><div style="font-weight:600">' + esc(res.nama) + '</div></div>' : '') +
                 (res.jalur ? '<div><span class="text-xs text-muted">Jalur / Tahun</span><div>' + esc(res.jalur + ' · ' + res.tahunAjaran) + '</div></div>' : '') +
                 (res.asalSekolah ? '<div><span class="text-xs text-muted">Asal Sekolah</span><div>' + esc(res.asalSekolah) + '</div></div>' : '') +
              '  <div><span class="text-xs text-muted">Kode Verifikasi</span><div class="tabular text-xs">' + esc(res.kodeVerifikasi) + '</div></div>' +
              '</div>'
            : '<p class="text-center text-muted">' + esc(res.pesan || 'Kode verifikasi tidak cocok dengan catatan sistem.') + '</p>') +
          '<div style="text-align:center;padding-top:8px"><a href="#/" class="btn">Kembali ke Portal PMBM</a></div>' +
        '</div></div>';
      });
    }
  });

  // ============================================
  // 6. LOGIN PANITIA / ADMIN (#/login — 1 panggilan via _sesudah!)
  // ============================================
  Router.daftar('login', {
    judul: 'Login Panitia',
    render: function (ctx) {
      if (Sesi.me) { location.hash = '#/admin/dashboard'; return; }
      API.hangatkan('admin'); // Bangunkan mesin GAS selagi petugas mengetik (§4.7)

      ctx.el.innerHTML = '<div style="min-height:calc(100vh - 120px);display:flex;align-items:center;justify-content:center;padding:24px 16px">' +
        '<div class="card" style="width:min(420px,100%);padding:28px">' +
        '  <div style="text-align:center;margin-bottom:22px">' +
        '    <div class="brand-mark" style="width:48px;height:48px;margin:0 auto 12px">' + IKON('school', 'ic-lg') + '</div>' +
        '    <h2 style="font-size:21px">Portal Panitia PMBM</h2>' +
        '    <p class="text-sm text-muted" style="margin:4px 0 0">MTsN 8 Tulungagung — Masuk untuk verifikasi &amp; laporan</p>' +
        '  </div>' +
           (isDemoMode()
             ? '<div class="alert alert-info mb-4 text-xs">' + IKON('shield', 'ic-sm') + '<span><strong>Mode Demo Aktif:</strong> Masuk dengan username <code>admin</code> atau <code>verifikator</code> (kata sandi bebas min. 4 karakter).</span></div>'
             : '') +
        '  <form id="form-login" class="stack">' +
        '    <div class="field"><label for="lg-user">Username Panitia</label><input id="lg-user" class="input" autocomplete="username" placeholder="Masukkan username" value="' + (isDemoMode() ? 'admin' : '') + '" required></div>' +
        '    <div class="field"><label for="lg-pass">Kata Sandi</label><input id="lg-pass" type="password" class="input" autocomplete="current-password" placeholder="••••••••" value="' + (isDemoMode() ? 'demo1234' : '') + '" required></div>' +
        '    <div id="lg-err" class="field-err" hidden></div>' +
        '    <button type="submit" class="btn btn-primary btn-block btn-lg" id="btn-login">' + IKON('lock', 'ic-sm') + ' Masuk ke Dashboard</button>' +
        '  </form>' +
        '  <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);text-align:center">' +
        '    <a href="#/" class="btn btn-ghost btn-sm">' + IKON('arrow-left', 'ic-sm') + ' Kembali ke Portal Publik</a>' +
        '  </div>' +
        '</div></div>';

      ctx.nanti(function (root) {
        root.querySelector('#form-login').addEventListener('submit', function (e) {
          e.preventDefault();
          var u = root.querySelector('#lg-user').value.trim();
          var p = root.querySelector('#lg-pass').value;
          var errEl = root.querySelector('#lg-err');
          var btn = root.querySelector('#btn-login');
          errEl.hidden = true;
          btn.disabled = true; btn.textContent = 'Memverifikasi...';

          Data.hapusSemua();
          // Login + auth.boot + dash.data dalam 1 panggilan jaringan tunggal (§4.3)!
          T('auth.login', { username: u, password: p }, {
            lengkap: true,
            sesudah: [['auth.boot', {}], ['dash.data', {}]]
          }).then(function (res) {
            Sesi.simpan(res.data.token, res.data.me);
            var bootRes = res.sesudah && res.sesudah[0];
            if (bootRes && bootRes.ok) {
              Sesi.terapkanBoot(bootRes.data);
              toast('Selamat datang, ' + res.data.me.nama + '!');
              location.hash = '#/admin/dashboard';
              // Prefetch menu teratas saat idle
              Data.prefetch([['pendaftar.list', {}], ['notif.status', {}]]);
            } else {
              return Q('auth.boot', {}).then(function (b) {
                Sesi.terapkanBoot(b);
                location.hash = '#/admin/dashboard';
              });
            }
          }).catch(function (err) {
            btn.disabled = false; btn.innerHTML = IKON('lock', 'ic-sm') + ' Masuk ke Dashboard';
            errEl.textContent = err.message || 'Gagal login.';
            errEl.hidden = false;
          });
        });
      });
    }
  });

  w.kartuHtmlResmi = kartuHtmlResmi;
})(window);
