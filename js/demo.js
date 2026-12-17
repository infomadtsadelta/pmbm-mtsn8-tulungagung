/**
 * demo.js — Simulator Backend Lokal (Mode Pratinjau Demo saat GAS_API_URL belum diisi).
 * Meniru kontrak REST API persis seperti Kode.gs / Core.gs (termasuk batch, _sesudah, ms, v, cached)
 * sehingga seluruh fitur publik & panitia dapat diuji langsung di browser tanpa server.
 */
(function (w) {
  'use strict';

  var STORE_KEY = 'pmbm_mtsn8_demo_v1';
  var SVG_PHOTO = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><rect width="120" height="150" fill="#EAF4F0"/>' +
    '<circle cx="60" cy="54" r="24" fill="#1B6B4F" opacity="0.85"/><path d="M22 142c4-30 22-44 38-44s34 14 38 44z" fill="#1B6B4F" opacity="0.85"/></svg>'
  );
  var SVG_DOC = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280"><rect width="420" height="280" fill="#FFFFFF" stroke="#E2E8E5" stroke-width="2"/>' +
    '<rect x="0" y="0" width="420" height="44" fill="#1B6B4F"/><text x="20" y="27" font-family="sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF">PRATINJAU BERKAS DIGITAL (MODE DEMO)</text>' +
    '<rect x="24" y="66" width="180" height="14" rx="4" fill="#E2E8E5"/><rect x="24" y="92" width="320" height="10" rx="4" fill="#F1F5F3"/>' +
    '<rect x="24" y="114" width="290" height="10" rx="4" fill="#F1F5F3"/><rect x="24" y="136" width="350" height="10" rx="4" fill="#F1F5F3"/>' +
    '<rect x="24" y="176" width="140" height="72" rx="8" fill="#EAF4F0" stroke="#CBE4D9"/><text x="42" y="216" font-family="sans-serif" font-size="12" fill="#1B6B4F">Terbaca Jelas</text></svg>'
  );

  function buatSeed() {
    var jalur = [
      { nama: 'Reguler', kuota: 120, jadwal: '12 Mei – 20 Juni 2026', aktif: true, syarat: 'Rapor kelas 4–6 (semester 1–5) atau SKL, KK, Akta Kelahiran, Pas Foto 3x4.' },
      { nama: 'Prestasi', kuota: 60, jadwal: '12 Mei – 10 Juni 2026', aktif: true, syarat: 'Sertifikat/Piagam kejuaraan akademik/non-akademik minimal tingkat kecamatan/kabupaten + berkas umum.' },
      { nama: 'Tahfidz', kuota: 40, jadwal: '12 Mei – 10 Juni 2026', aktif: true, syarat: 'Sertifikat/Surat Keterangan hafalan Al-Qur\'an minimal 1 juz + berkas umum.' },
      { nama: 'Afirmasi', kuota: 30, jadwal: '12 Mei – 15 Juni 2026', aktif: true, syarat: 'Kartu Indonesia Pintar (KIP) / PKH / KKS / SKTM aktif + berkas umum.' }
    ];
    var berkasDemo = {
      pasFoto: { namaFile: 'pas_foto_3x4.jpg', mimeType: 'image/jpeg', ukuran: 245000, thumbUrl: SVG_PHOTO, previewUrl: SVG_PHOTO },
      kk: { namaFile: 'kartu_keluarga.jpg', mimeType: 'image/jpeg', ukuran: 412000, thumbUrl: SVG_DOC, previewUrl: SVG_DOC },
      akta: { namaFile: 'akta_kelahiran.jpg', mimeType: 'image/jpeg', ukuran: 380000, thumbUrl: SVG_DOC, previewUrl: SVG_DOC },
      rapor: { namaFile: 'rapor_semester_1_5.pdf', mimeType: 'image/jpeg', ukuran: 640000, thumbUrl: SVG_DOC, previewUrl: SVG_DOC }
    };
    var pendaftar = [
      {
        id: 'PMBM26-0001', ID_Pendaftaran: 'PMBM26-0001', Timestamp: '2026-05-12 08:25:00', Tahun_Ajaran: '2026/2027',
        Jalur_Pendaftaran: 'Prestasi', NISN: '0134567890', NIK: '3504123456780001', Nama_Lengkap: 'Ahmad Fauzan Pratama',
        Tempat_Lahir: 'Tulungagung', Tanggal_Lahir: '2013-05-14', Jenis_Kelamin: 'L', Asal_Sekolah: 'MIN 1 Tulungagung',
        NPSN_Sekolah: '60714401', Alamat_Lengkap: 'Ds. Kalidawir RT 02/RW 01, Kec. Kalidawir, Tulungagung',
        Nama_Ayah: 'Budi Santoso', Nama_Ibu: 'Sri Wahyuni', Nama_Wali: '', No_WA_Aktif: '081234567891', Email_Opsional: 'fauzan@contoh.id',
        URL_Folder_Drive: '#', URL_Pas_Foto: SVG_PHOTO, Berkas: berkasDemo, Status_Verifikasi: 'Perlu Perbaikan',
        Catatan_Panitia: 'Scan Kartu Keluarga bagian bawah sedikit terpotong, mohon unggah ulang yang terbaca utuh.',
        Diverifikasi_Oleh: 'Siti Aminah, S.Pd', Waktu_Verifikasi: '2026-05-12 10:15:00', Kode_Verifikasi: 'PMBM8TA2026FAUZAN001'
      },
      {
        id: 'PMBM26-0002', ID_Pendaftaran: 'PMBM26-0002', Timestamp: '2026-05-13 09:10:00', Tahun_Ajaran: '2026/2027',
        Jalur_Pendaftaran: 'Reguler', NISN: '0134567891', NIK: '3504123456780002', Nama_Lengkap: 'Nabila Putri Az-Zahra',
        Tempat_Lahir: 'Tulungagung', Tanggal_Lahir: '2013-08-22', Jenis_Kelamin: 'P', Asal_Sekolah: 'SDN 1 Kampungdalem',
        NPSN_Sekolah: '20515201', Alamat_Lengkap: 'Jl. Pahlawan No. 12, Kedungwaru, Tulungagung',
        Nama_Ayah: 'Hendra Wijaya', Nama_Ibu: 'Lestari', Nama_Wali: '', No_WA_Aktif: '085612345678', Email_Opsional: 'nabila@contoh.id',
        URL_Folder_Drive: '#', URL_Pas_Foto: SVG_PHOTO, Berkas: berkasDemo, Status_Verifikasi: 'Diterima',
        Catatan_Panitia: 'Seluruh berkas valid dan memenuhi syarat penerimaan.',
        Diverifikasi_Oleh: 'Siti Aminah, S.Pd', Waktu_Verifikasi: '2026-05-13 11:00:00', Kode_Verifikasi: 'PMBM8TA2026NABILA002'
      },
      {
        id: 'PMBM26-0003', ID_Pendaftaran: 'PMBM26-0003', Timestamp: '2026-05-14 10:40:00', Tahun_Ajaran: '2026/2027',
        Jalur_Pendaftaran: 'Tahfidz', NISN: '0134567892', NIK: '3504123456780003', Nama_Lengkap: 'Siti Khadijah Nuraini',
        Tempat_Lahir: 'Blitar', Tanggal_Lahir: '2013-03-11', Jenis_Kelamin: 'P', Asal_Sekolah: 'SDIT Al-Asror Tulungagung',
        NPSN_Sekolah: '20554321', Alamat_Lengkap: 'Ds. Karangtalun RT 04/RW 02, Kalidawir, Tulungagung',
        Nama_Ayah: 'Muhammad Arif', Nama_Ibu: 'Nur Hidayah', Nama_Wali: '', No_WA_Aktif: '082198765432', Email_Opsional: '',
        URL_Folder_Drive: '#', URL_Pas_Foto: SVG_PHOTO, Berkas: berkasDemo, Status_Verifikasi: 'Berkas Lengkap',
        Catatan_Panitia: 'Sertifikat hafalan 2 juz telah diverifikasi.',
        Diverifikasi_Oleh: 'Ahmad Fauzi, S.Pd', Waktu_Verifikasi: '2026-05-14 13:20:00', Kode_Verifikasi: 'PMBM8TA2026KHADIJ003'
      },
      {
        id: 'PMBM26-0004', ID_Pendaftaran: 'PMBM26-0004', Timestamp: '2026-05-15 08:05:00', Tahun_Ajaran: '2026/2027',
        Jalur_Pendaftaran: 'Afirmasi', NISN: '0134567893', NIK: '3504123456780004', Nama_Lengkap: 'Muhammad Rizky Pratama',
        Tempat_Lahir: 'Tulungagung', Tanggal_Lahir: '2013-11-05', Jenis_Kelamin: 'L', Asal_Sekolah: 'MI Al-Hidayah Boyolangu',
        NPSN_Sekolah: '60714415', Alamat_Lengkap: 'Ds. Tunggangri RT 01/RW 03, Kalidawir, Tulungagung',
        Nama_Ayah: 'Slamet Riyadi', Nama_Ibu: 'Siti Aminah', Nama_Wali: '', No_WA_Aktif: '081355443322', Email_Opsional: '',
        URL_Folder_Drive: '#', URL_Pas_Foto: SVG_PHOTO, Berkas: berkasDemo, Status_Verifikasi: 'Menunggu Verifikasi',
        Catatan_Panitia: '', Diverifikasi_Oleh: '', Waktu_Verifikasi: '', Kode_Verifikasi: 'PMBM8TA2026RIZKY0004'
      },
      {
        id: 'PMBM26-0005', ID_Pendaftaran: 'PMBM26-0005', Timestamp: '2026-05-15 11:30:00', Tahun_Ajaran: '2026/2027',
        Jalur_Pendaftaran: 'Reguler', NISN: '0134567894', NIK: '3504123456780005', Nama_Lengkap: 'Dimas Arya Wijaya',
        Tempat_Lahir: 'Tulungagung', Tanggal_Lahir: '2013-02-19', Jenis_Kelamin: 'L', Asal_Sekolah: 'MIN 1 Tulungagung',
        NPSN_Sekolah: '60714401', Alamat_Lengkap: 'Ds. Tanjung RT 03/RW 02, Kalidawir, Tulungagung',
        Nama_Ayah: 'Agus Salim', Nama_Ibu: 'Rina Kusuma', Nama_Wali: '', No_WA_Aktif: '087811223344', Email_Opsional: 'dimas@contoh.id',
        URL_Folder_Drive: '#', URL_Pas_Foto: SVG_PHOTO, Berkas: berkasDemo, Status_Verifikasi: 'Menunggu Verifikasi',
        Catatan_Panitia: '', Diverifikasi_Oleh: '', Waktu_Verifikasi: '', Kode_Verifikasi: 'PMBM8TA2026DIMAS0005'
      }
    ];

    return {
      pengaturan: {
        NAMA_INSTITUSI: 'MTsN 8 Tulungagung',
        ALAMAT_INSTITUSI: 'Jl. Raya Kalidawir No. 45, Kec. Kalidawir, Kab. Tulungagung, Jawa Timur 66281',
        TAHUN_AJARAN_AKTIF: '2026/2027',
        STATUS_PENDAFTARAN: 'BUKA',
        PREFIX_NOMOR: 'PMBM26-',
        KONTAK_PANITIA_WA: '081234567890',
        JAM_LAYANAN: 'Senin–Sabtu, 08.00–14.00 WIB',
        TEKS_PENGUMUMAN: 'Pendaftaran Murid Baru Madrasah (PMBM) Tahun Ajaran 2026/2027 telah dibuka secara daring. Siapkan berkas pindaian KK, Akta Kelahiran, Pas Foto 3x4, dan Rapor/SKL sebelum mendaftar.',
        SYARAT_UMUM: '1. Lulusan SD/MI atau sederajat.\n2. Berusia maksimal 15 tahun pada 1 Juli tahun berjalan.\n3. Mengunggah Pas Foto 3x4, Scan KK, Scan Akta Kelahiran, dan Rapor Semester 1–5 / SKL.\n4. Jalur Prestasi/Afirmasi/Tahfidz melampirkan sertifikat/kartu pendukung.',
        APP_URL: location.origin + location.pathname,
        KEEP_WARM: 'on',
        DAFTAR_JALUR: jalur
      },
      pendaftar: pendaftar,
      panitia: [
        { id: 'PNT-0001', Username: 'admin', Nama_Lengkap: 'Ahmad Fauzi, S.Pd', Jabatan: 'Ketua Panitia PMBM', Role: 'Admin', Status_Aktif: 'AKTIF', Last_Login: '2026-05-15 08:00:00' },
        { id: 'PNT-0002', Username: 'verifikator', Nama_Lengkap: 'Siti Aminah, S.Pd', Jabatan: 'Staf Verifikasi', Role: 'Verifikator', Status_Aktif: 'AKTIF', Last_Login: '2026-05-15 09:30:00' }
      ],
      templates: [
        {
          id: 'TPL-0001', kode: 'SKL-PMBM', nama: 'Surat Keterangan Diterima PMBM', modul: 'PMBM', engine: 'html', fileId: '',
          bidang: [
            { kunci: 'NAMA_SISWA', label: 'Nama Siswa', tipe: 'text', wajib: true },
            { kunci: 'NO_PENDAFTARAN', label: 'No. Pendaftaran', tipe: 'text', wajib: true },
            { kunci: 'NISN', label: 'NISN', tipe: 'text', wajib: true },
            { kunci: 'JALUR', label: 'Jalur Pendaftaran', tipe: 'text', wajib: true },
            { kunci: 'ASAL_SEKOLAH', label: 'Asal Sekolah', tipe: 'text', wajib: true },
            { kunci: 'TANGGAL_DAFTAR_ULANG', label: 'Jadwal Daftar Ulang', tipe: 'text', wajib: false }
          ],
          versi: 1, aktif: true, diperbarui: '2026-05-10 08:00:00'
        },
        {
          id: 'TPL-0002', kode: 'BA-PMBM', nama: 'Berita Acara Verifikasi PMBM', modul: 'PMBM', engine: 'html', fileId: '',
          bidang: [
            { kunci: 'PERIODE', label: 'Periode / Gelombang', tipe: 'text', wajib: true },
            { kunci: 'TOTAL_PENDAFTAR', label: 'Total Pendaftar', tipe: 'number', wajib: true },
            { kunci: 'TOTAL_DITERIMA', label: 'Total Diterima', tipe: 'number', wajib: true },
            { kunci: 'CATATAN', label: 'Catatan Rapat Panitia', tipe: 'textarea', wajib: false }
          ],
          versi: 1, aktif: true, diperbarui: '2026-05-10 08:00:00'
        }
      ],
      dokumen: [
        {
          id: 'DOC-0001', templateId: 'TPL-0001', nomor: '001/MTs.13.04.08/PP.00.5/V/2026', status: 'TERBIT',
          dataIsian: { NAMA_SISWA: 'Nabila Putri Az-Zahra', NO_PENDAFTARAN: 'PMBM26-0002', NISN: '0134567891', JALUR: 'Reguler', ASAL_SEKOLAH: 'SDN 1 Kampungdalem', TANGGAL_DAFTAR_ULANG: '22–25 Juni 2026', INSTITUSI_NAMA: 'MTsN 8 Tulungagung', NOMOR: '001/MTs.13.04.08/PP.00.5/V/2026', TANGGAL: '15 Mei 2026' },
          kodeVerifikasi: 'DOC8TA2026SKL0000001', hashPdf: 'e3b0c44298fc1c149afbf4c8996fb924', berkas: {}, dibuat: '2026-05-15 10:00:00', terbit: '2026-05-15 10:00:00', oleh: 'admin'
        }
      ],
      notif: {
        waAktif: false, emailAktif: false, fonnteAda: false, fonnteTersamar: '',
        matriks: {
          PENDAFTARAN_MASUK: { label: 'Pendaftaran Baru Diterima Sistem', wa: true, email: true },
          BERKAS_LENGKAP: { label: 'Berkas Dinyatakan Lengkap', wa: true, email: false },
          PERLU_PERBAIKAN: { label: 'Berkas Perlu Perbaikan', wa: true, email: true },
          DITERIMA: { label: 'Pengumuman Diterima', wa: true, email: true },
          TIDAK_DITERIMA: { label: 'Pengumuman Tidak Diterima', wa: false, email: false }
        },
        antrian: [
          { AntrianID: 'ANT-0001', Kanal: 'WA', Tujuan: '6285612345678', NamaPenerima: 'Nabila Putri Az-Zahra', Event: 'DITERIMA', Status: 'Terkirim', DibuatPada: '2026-05-13 11:00:00', DikirimPada: '2026-05-13 11:01:00' }
        ],
        blast: []
      },
      crm: pendaftar.map(function (r, idx) {
        return {
          id: 'KTK-000' + (idx + 1), KontakID: 'KTK-000' + (idx + 1), Nama: r.Nama_Lengkap, Email: r.Email_Opsional,
          NoWA: r.No_WA_Aktif, Segmen: r.Status_Verifikasi === 'Diterima' ? 'Murid Diterima' : 'Calon Murid',
          Sumber: 'pendaftar', RefID: r.ID_Pendaftaran, Tag: r.Jalur_Pendaftaran, StatusWA: 'Terdaftar',
          OptOut: 'TIDAK', Catatan: '', Info: r.NISN + ' · ' + r.Asal_Sekolah
        };
      }),
      logs: [
        { Timestamp: '2026-05-15 09:30:00', Username: 'verifikator', Aksi: 'LOGIN', ID_Target: 'PNT-0002', Keterangan: 'Masuk ke Panel Panitia' },
        { Timestamp: '2026-05-13 11:00:00', Username: 'verifikator', Aksi: 'VERIFIKASI', ID_Target: 'PMBM26-0002', Keterangan: 'Diterima — Berkas valid' }
      ]
    };
  }

  function load() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var d = buatSeed();
    save(d);
    return d;
  }

  function save(d) {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  function execOne(action, payload, token) {
    var db = load();
    var p = payload || {};
    var now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    if (action === 'publik.beranda') {
      var th = db.pengaturan.TAHUN_AJARAN_AKTIF;
      var aktifRows = db.pendaftar.filter(function (r) { return r.Tahun_Ajaran === th && r.Status_Verifikasi !== 'Tidak Diterima'; });
      var jalur = db.pengaturan.DAFTAR_JALUR.filter(function (j) { return j.aktif !== false; }).map(function (j) {
        var terisi = aktifRows.filter(function (r) { return r.Jalur_Pendaftaran === j.nama; }).length;
        return Object.assign({}, j, { terisi: terisi, persen: j.kuota ? Math.min(100, Math.round(terisi / j.kuota * 100)) : 0 });
      });
      return { ok: true, data: { pengaturan: db.pengaturan, jalur: jalur, totalPendaftarAktif: aktifRows.length } };
    }

    if (action === 'publik.cekNisn') {
      var nisn = String(p.nisn || '').replace(/\D/g, '');
      if (nisn.length !== 10) return { ok: true, data: { valid: false, duplikat: false, pesan: 'NISN harus tepat 10 digit angka.' } };
      var ada = db.pendaftar.some(function (r) { return r.NISN === nisn && r.Tahun_Ajaran === db.pengaturan.TAHUN_AJARAN_AKTIF; });
      return { ok: true, data: { valid: !ada, duplikat: ada, pesan: ada ? 'NISN sudah terdaftar pada tahun ajaran ini.' : 'NISN tersedia dan dapat digunakan.' } };
    }

    if (action === 'publik.unggahBerkas') {
      var url = p.mimeType === 'application/pdf' ? SVG_DOC : ('data:' + (p.mimeType || 'image/jpeg') + ';base64,' + p.base64);
      return {
        ok: true,
        data: {
          jenis: p.jenis, fileId: 'DEMO-' + Date.now(), namaFile: p.namaFile, mimeType: p.mimeType,
          ukuran: p.ukuran || 120000, folderId: 'DEMO-FOLDER', folderUrl: '#', thumbUrl: url, previewUrl: url, diunggahPada: now
        }
      };
    }

    if (action === 'publik.daftar') {
      if (db.pengaturan.STATUS_PENDAFTARAN !== 'BUKA') return { ok: false, error: { code: 'CLOSED', message: 'Pendaftaran sedang ditutup.' } };
      var nisnD = String(p.NISN || '').replace(/\D/g, '');
      if (db.pendaftar.some(function (r) { return r.NISN === nisnD && r.Tahun_Ajaran === db.pengaturan.TAHUN_AJARAN_AKTIF; })) {
        return { ok: false, error: { code: 'DUPLICATE', message: 'NISN sudah terdaftar pada tahun ajaran aktif.', fields: { NISN: 'NISN duplikat' } } };
      }
      var idBaru = (db.pengaturan.PREFIX_NOMOR || 'PMBM26-') + ('0000' + (db.pendaftar.length + 1)).slice(-4);
      var berkasObj = p.Berkas || {};
      var row = Object.assign({
        id: idBaru, ID_Pendaftaran: idBaru, Timestamp: now, Tahun_Ajaran: db.pengaturan.TAHUN_AJARAN_AKTIF,
        URL_Folder_Drive: '#', URL_Pas_Foto: (berkasObj.pasFoto && berkasObj.pasFoto.thumbUrl) || SVG_PHOTO,
        Berkas: berkasObj, Status_Verifikasi: 'Menunggu Verifikasi', Catatan_Panitia: '',
        Diverifikasi_Oleh: '', Waktu_Verifikasi: '', Kode_Verifikasi: 'PMBM8TA' + idBaru.replace(/\W/g, '') + nisnD.slice(-4)
      }, p, { id: idBaru, ID_Pendaftaran: idBaru });
      db.pendaftar.push(row);
      db.crm.push({
        id: 'KTK-' + ('0000' + (db.crm.length + 1)).slice(-4), KontakID: 'KTK-' + ('0000' + (db.crm.length + 1)).slice(-4),
        Nama: row.Nama_Lengkap, Email: row.Email_Opsional || '', NoWA: row.No_WA_Aktif, Segmen: 'Calon Murid',
        Sumber: 'pendaftar', RefID: idBaru, Tag: row.Jalur_Pendaftaran, StatusWA: 'Belum Dicek', OptOut: 'TIDAK', Catatan: '', Info: row.NISN + ' · ' + row.Asal_Sekolah
      });
      save(db);
      return { ok: true, data: row };
    }

    if (action === 'publik.cekStatus') {
      var k = String(p.kode || '').trim().toUpperCase(), t = String(p.tanggalLahir || '').slice(0, 10);
      var found = db.pendaftar.find(function (r) {
        return (r.ID_Pendaftaran.toUpperCase() === k || r.NISN === k) && String(r.Tanggal_Lahir).slice(0, 10) === t;
      });
      if (!found) return { ok: false, error: { code: 'NOT_FOUND', message: 'Data pendaftaran tidak ditemukan. Periksa Nomor Pendaftaran/NISN dan Tanggal Lahir.' } };
      return { ok: true, data: found };
    }

    if (action === 'publik.kirimPerbaikan') {
      var rP = db.pendaftar.find(function (r) { return r.ID_Pendaftaran === p.ID_Pendaftaran; });
      if (!rP) return { ok: false, error: { code: 'NOT_FOUND', message: 'Data tidak ditemukan.' } };
      rP.Berkas = Object.assign({}, rP.Berkas, p.berkasBaru || {});
      rP.Status_Verifikasi = 'Menunggu Verifikasi';
      rP.Catatan_Panitia = (rP.Catatan_Panitia ? rP.Catatan_Panitia + '\n' : '') + '[Berkas perbaikan diunggah ulang pada ' + now + ']';
      save(db);
      return { ok: true, data: rP };
    }

    if (action === 'publik.verifikasiQr') {
      var qk = String(p.kode || '').trim().toUpperCase();
      var rp = db.pendaftar.find(function (r) { return r.Kode_Verifikasi === qk || r.ID_Pendaftaran === qk; });
      if (rp) {
        return {
          ok: true, data: {
            jenis: 'KARTU_PMBM', valid: true, institusi: db.pengaturan.NAMA_INSTITUSI,
            nomor: rp.ID_Pendaftaran, nama: rp.Nama_Lengkap, nisn: rp.NISN, jalur: rp.Jalur_Pendaftaran,
            asalSekolah: rp.Asal_Sekolah, tahunAjaran: rp.Tahun_Ajaran, status: rp.Status_Verifikasi,
            tanggalDaftar: rp.Timestamp, kodeVerifikasi: rp.Kode_Verifikasi
          }
        };
      }
      var rd = db.dokumen.find(function (d) { return d.kodeVerifikasi === qk; });
      if (rd) {
        return {
          ok: true, data: {
            jenis: 'DOKUMEN_RESMI', valid: rd.status === 'TERBIT', institusi: db.pengaturan.NAMA_INSTITUSI,
            nomor: rd.nomor, status: rd.status, tanggalTerbit: rd.terbit, hashPdf: rd.hashPdf, kodeVerifikasi: rd.kodeVerifikasi
          }
        };
      }
      return { ok: true, data: { valid: false, pesan: 'Kode QR tidak terdaftar.' } };
    }

    if (action === 'auth.login') {
      var u = String(p.username || '').trim().toLowerCase();
      var pw = String(p.password || '');
      if (!u || !pw) return { ok: false, error: { code: 'VALIDATION', message: 'Username dan kata sandi wajib diisi.' } };
      // Mode Demo: menerima username admin/verifikator/darurat dengan sandi apa pun min 4 karakter
      var akun = db.panitia.find(function (x) { return x.Username === u; }) ||
        (u === 'darurat' ? { id: 'USR-DARURAT', Username: 'darurat', Nama_Lengkap: 'Admin Darurat (Demo)', Jabatan: 'Administrator Sistem', Role: 'Admin' } : null);
      if (!akun || pw.length < 4) {
        return { ok: false, error: { code: 'AUTH_FAILED', message: 'Mode Demo: gunakan username "admin" atau "verifikator" (sandi bebas min. 4 karakter).' } };
      }
      var me = { id: akun.id, username: akun.Username, nama: akun.Nama_Lengkap, jabatan: akun.Jabatan, role: akun.Role };
      return { ok: true, data: { token: 'DEMO:' + akun.Username + ':' + akun.Role, me: me } };
    }

    // Validasi token untuk aksi admin/panitia
    var tokParts = String(token || '').split(':');
    var role = tokParts[2] || 'Admin';
    var uname = tokParts[1] || 'admin';
    var meBoot = db.panitia.find(function (x) { return x.Username === uname; }) || { id: 'USR-DARURAT', Username: uname, Nama_Lengkap: 'Admin Panitia', Jabatan: 'Admin', Role: role };

    if (action === 'auth.boot') {
      var thB = db.pengaturan.TAHUN_AJARAN_AKTIF;
      var pend = db.pendaftar.filter(function (r) { return r.Tahun_Ajaran === thB && r.Status_Verifikasi === 'Menunggu Verifikasi'; }).length;
      var rev = db.pendaftar.filter(function (r) { return r.Tahun_Ajaran === thB && r.Status_Verifikasi === 'Perlu Perbaikan'; }).length;
      var menu = [
        { id: 'admin-dashboard', hash: '#/admin/dashboard', label: 'Dashboard', ikon: 'dashboard' },
        { id: 'admin-pendaftar', hash: '#/admin/pendaftar', label: 'Data Pendaftar', ikon: 'users', badge: pend },
        { id: 'admin-verifikasi', hash: '#/admin/verifikasi', label: 'Verifikasi Berkas', ikon: 'file-check', badge: rev },
        { id: 'admin-dokumen', hash: '#/admin/dokumen', label: 'Dokumen & QR', ikon: 'award' },
        { id: 'admin-notifikasi', hash: '#/admin/notifikasi', label: 'Notifikasi WA & CRM', ikon: 'message', badge: db.notif.antrian.filter(function (a) { return a.Status === 'Antri'; }).length }
      ];
      if (role === 'Admin') menu.push({ id: 'admin-pengaturan', hash: '#/admin/pengaturan', label: 'Pengaturan Sistem', ikon: 'settings' });
      return {
        ok: true,
        data: {
          me: { id: meBoot.id, username: meBoot.Username, nama: meBoot.Nama_Lengkap, jabatan: meBoot.Jabatan, role: role },
          menu: menu, badge: { pending: pend, perbaikan: rev }, tahunList: [thB, '2025/2026'], pengaturan: db.pengaturan
        }
      };
    }

    if (action === 'auth.logout') return { ok: true, data: { keluar: true } };

    if (action === 'dash.data') {
      var thD = p.tahun || db.pengaturan.TAHUN_AJARAN_AKTIF;
      var rows = db.pendaftar.filter(function (r) { return r.Tahun_Ajaran === thD; });
      var kpi = { total: rows.length, menunggu: 0, lengkap: 0, perbaikan: 0, diterima: 0, ditolak: 0, laki: 0, perempuan: 0 };
      var perS = {}, perH = {};
      rows.forEach(function (r) {
        if (r.Status_Verifikasi === 'Menunggu Verifikasi') kpi.menunggu++;
        else if (r.Status_Verifikasi === 'Berkas Lengkap') kpi.lengkap++;
        else if (r.Status_Verifikasi === 'Perlu Perbaikan') kpi.perbaikan++;
        else if (r.Status_Verifikasi === 'Diterima') kpi.diterima++;
        else if (r.Status_Verifikasi === 'Tidak Diterima') kpi.ditolak++;
        if (r.Jenis_Kelamin === 'P') kpi.perempuan++; else kpi.laki++;
        perS[r.Asal_Sekolah] = (perS[r.Asal_Sekolah] || 0) + 1;
        var d0 = String(r.Timestamp).slice(0, 10);
        perH[d0] = (perH[d0] || 0) + 1;
      });
      return {
        ok: true,
        data: {
          tahun: thD, kpi: kpi,
          chartJalur: db.pengaturan.DAFTAR_JALUR.map(function (j) {
            return { nama: j.nama, kuota: j.kuota, pendaftar: rows.filter(function (r) { return r.Jalur_Pendaftaran === j.nama; }).length };
          }),
          chartSekolah: Object.keys(perS).map(function (s) { return { nama: s, jumlah: perS[s] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }),
          chartTren: Object.keys(perH).sort().map(function (t0) { return { tanggal: t0, jumlah: perH[t0] }; }),
          terbaru: rows.slice(-5).reverse()
        }
      };
    }

    if (action === 'pendaftar.list') {
      var items = db.pendaftar.filter(function (r) {
        if (p.tahun && p.tahun !== 'SEMUA' && r.Tahun_Ajaran !== p.tahun) return false;
        if (p.jalur && r.Jalur_Pendaftaran !== p.jalur) return false;
        if (p.status && r.Status_Verifikasi !== p.status) return false;
        if (p.gender && r.Jenis_Kelamin !== p.gender) return false;
        if (p.cari) {
          var q = p.cari.toLowerCase();
          if ((r.ID_Pendaftaran + ' ' + r.NISN + ' ' + r.Nama_Lengkap + ' ' + r.Asal_Sekolah).toLowerCase().indexOf(q) === -1) return false;
        }
        return true;
      }).reverse();
      return { ok: true, data: { total: items.length, items: items } };
    }

    if (action === 'pendaftar.detail') {
      var det = db.pendaftar.find(function (r) { return r.id === p.id; }) || db.pendaftar[0];
      if (!det) return { ok: false, error: { code: 'NOT_FOUND', message: 'Data tidak ditemukan.' } };
      return { ok: true, data: det };
    }

    if (action === 'pendaftar.verifikasi') {
      var dv = db.pendaftar.find(function (r) { return r.id === p.id; });
      if (!dv) return { ok: false, error: { code: 'NOT_FOUND', message: 'Data tidak ditemukan.' } };
      dv.Status_Verifikasi = p.status;
      dv.Catatan_Panitia = p.catatan || '';
      dv.Diverifikasi_Oleh = meBoot.Nama_Lengkap;
      dv.Waktu_Verifikasi = now;
      db.logs.unshift({ Timestamp: now, Username: uname, Aksi: 'VERIFIKASI', ID_Target: dv.id, Keterangan: p.status + (p.catatan ? ' — ' + p.catatan : '') });
      save(db);
      return { ok: true, data: dv };
    }

    if (action === 'pengaturan.get') return { ok: true, data: db.pengaturan };
    if (action === 'pengaturan.simpan') {
      db.pengaturan = Object.assign({}, db.pengaturan, p);
      save(db);
      return { ok: true, data: { pesan: 'Pengaturan berhasil disimpan (Mode Demo).' } };
    }
    if (action === 'rahasia.status') {
      return {
        ok: true, data: {
          FONNTE_TOKEN: { label: 'Token API Fonnte (WhatsApp Gateway)', ada: db.notif.fonnteAda, tersamar: db.notif.fonnteTersamar },
          DOC_HMAC_SECRET: { label: 'Kunci HMAC Verifikasi Dokumen Resmi', ada: true, tersamar: 'DEMO••••••9A2' }
        }
      };
    }
    if (action === 'rahasia.simpan') {
      if (p.kunci === 'FONNTE_TOKEN') {
        db.notif.fonnteAda = p.nilai !== '__HAPUS__';
        db.notif.fonnteTersamar = db.notif.fonnteAda ? (p.nilai.slice(0, 4) + '••••••' + p.nilai.slice(-3)) : '';
        save(db);
      }
      return { ok: true, data: { pesan: 'Rahasia disimpan di simulasi Script Properties.' } };
    }
    if (action === 'panitia.list') return { ok: true, data: db.panitia };
    if (action === 'panitia.simpan') {
      if (p.id) {
        var pe = db.panitia.find(function (x) { return x.id === p.id; });
        if (pe) Object.assign(pe, { Nama_Lengkap: p.Nama_Lengkap, Jabatan: p.Jabatan, Role: p.Role, Status_Aktif: p.Status_Aktif });
      } else {
        db.panitia.push({ id: 'PNT-000' + (db.panitia.length + 1), Username: p.Username, Nama_Lengkap: p.Nama_Lengkap, Jabatan: p.Jabatan, Role: p.Role, Status_Aktif: 'AKTIF', Last_Login: '' });
      }
      save(db);
      return { ok: true, data: { pesan: 'Akun panitia disimpan.' } };
    }
    if (action === 'log.list') return { ok: true, data: db.logs };

    if (action === 'doc.listTemplate') return { ok: true, data: db.templates };
    if (action === 'doc.listDokumen') return { ok: true, data: db.dokumen };
    if (action === 'doc.simpanTemplate') {
      var tid = 'TPL-000' + (db.templates.length + 1);
      db.templates.push({ id: tid, kode: p.kode, nama: p.nama, engine: p.engine || 'html', fileId: p.fileId || '', bidang: p.bidang || [{ kunci: 'PERIHAL', label: 'Perihal', tipe: 'text', wajib: true }], versi: 1, aktif: true, diperbarui: now });
      save(db);
      return { ok: true, data: { id: tid } };
    }
    if (action === 'doc.terbitkan') {
      var docId = 'DOC-' + ('0000' + (db.dokumen.length + 1)).slice(-4);
      var nomor = ('000' + (db.dokumen.length + 1)).slice(-3) + '/MTs.13.04.08/PP.00.5/V/2026';
      var kodeV = 'DOC8TA' + Date.now().toString(36).toUpperCase();
      var docObj = {
        id: docId, templateId: p.templateId, nomor: nomor, status: 'TERBIT',
        dataIsian: Object.assign({ NOMOR: nomor, TANGGAL: now.slice(0, 10), INSTITUSI_NAMA: db.pengaturan.NAMA_INSTITUSI }, p.dataIsian || {}),
        kodeVerifikasi: kodeV, hashPdf: 'sha256demo' + Date.now().toString(16), berkas: {}, dibuat: now, terbit: now, oleh: uname
      };
      db.dokumen.unshift(docObj);
      save(db);
      return { ok: true, data: docObj };
    }

    if (action === 'notif.status') {
      var an = db.notif.antrian;
      return {
        ok: true, data: {
          waAktif: db.notif.waAktif, emailAktif: db.notif.emailAktif,
          fonnteAda: db.notif.fonnteAda, fonnteTersamar: db.notif.fonnteTersamar,
          matriks: db.notif.matriks,
          ringkasan: {
            antri: an.filter(function (a) { return a.Status === 'Antri'; }).length,
            terkirim: an.filter(function (a) { return a.Status === 'Terkirim'; }).length,
            gagal: an.filter(function (a) { return a.Status === 'Gagal'; }).length
          },
          antrianTerbaru: an, blastTerbaru: db.notif.blast
        }
      };
    }
    if (action === 'notif.simpanPengaturan') {
      db.notif.waAktif = !!p.waAktif; db.notif.emailAktif = !!p.emailAktif;
      if (p.matriks) db.notif.matriks = p.matriks;
      if (p.fonnteToken) { db.notif.fonnteAda = true; db.notif.fonnteTersamar = p.fonnteToken.slice(0, 4) + '••••••' + p.fonnteToken.slice(-3); }
      save(db);
      return { ok: true, data: { pesan: 'Pengaturan notifikasi disimpan.' } };
    }
    if (action === 'notif.prosesSekarang' || action === 'notif.kuras') {
      var n = 0;
      db.notif.antrian.forEach(function (a) { if (a.Status === 'Antri') { a.Status = 'Terkirim'; a.DikirimPada = now; n++; } });
      save(db);
      return { ok: true, data: { diproses: n, terkirim: n, gagal: 0, sisaAntrean: 0 } };
    }
    if (action === 'blast.buat') {
      var target = db.crm.filter(function (c) { return c.OptOut !== 'YA' && (p.sasaran === 'SEMUA' || c.Segmen === p.sasaran || c.Tag === p.sasaran); });
      var bid = 'BLW-000' + (db.notif.blast.length + 1);
      db.notif.blast.unshift({ BlastID: bid, Judul: p.judul, Sasaran: p.sasaran, Total: target.length, Terkirim: target.length, Gagal: 0, Status: 'Selesai', Tanggal: now });
      save(db);
      return { ok: true, data: { blastId: bid, total: target.length, pesan: 'Simulasi blast dikirim ke ' + target.length + ' kontak aktif.' } };
    }
    if (action === 'crm.list') {
      var cr = db.crm.filter(function (c) {
        if (p.segmen && c.Segmen !== p.segmen) return false;
        if (p.cari && (c.Nama + ' ' + c.NoWA + ' ' + c.Tag + ' ' + c.Info).toLowerCase().indexOf(p.cari.toLowerCase()) === -1) return false;
        return true;
      });
      return { ok: true, data: { total: cr.length, items: cr } };
    }
    if (action === 'crm.sync') return { ok: true, data: { synced: db.crm.length, pesan: db.crm.length + ' kontak tersinkronisasi.' } };
    if (action === 'crm.simpan') {
      var ck = db.crm.find(function (c) { return c.id === p.id; });
      if (ck) { ck.Tag = p.Tag; ck.OptOut = p.OptOut; ck.Catatan = p.Catatan; save(db); }
      return { ok: true, data: { pesan: 'Kontak diperbarui.' } };
    }
    if (action === 'migrasi.pindai' || action === 'migrasi.jalankan') {
      return { ok: true, data: { totalSumber: 12, inserted: 10, updated: 1, skipped: 1, contoh: [{ ID_Pendaftaran: 'PMBM26-0099', NISN: '0139990001', Nama_Lengkap: 'Contoh Data Migrasi', Jalur: 'Reguler' }] } };
    }
    return { ok: false, error: { code: 'NOT_FOUND', message: 'Aksi demo belum dikenal: ' + action } };
  }

  w.DEMO_BACKEND = {
    handle: function (req) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          var t0 = Date.now();
          if (req.action === 'batch') {
            var calls = (req.payload && req.payload.calls) || [];
            resolve({
              ok: true, v: '1.0.0-demo', ms: Date.now() - t0 + 18,
              data: calls.map(function (c) { return execOne(c.action, c.payload, req.token); })
            });
            return;
          }
          var p = Object.assign({}, req.payload || {});
          var sesudah = p._sesudah;
          delete p._sesudah;
          var res = execOne(req.action, p, req.token);
          if (res.ok && sesudah) {
            var tok = (res.data && res.data.token) || req.token;
            res.sesudah = sesudah.map(function (s) { return execOne(s[0], s[1], tok); });
          }
          res.ms = Date.now() - t0 + 16;
          res.v = '1.0.0-demo';
          resolve(res);
        }, 35);
      });
    }
  };
})(window);
