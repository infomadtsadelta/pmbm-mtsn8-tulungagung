/**
 * core.js — Mesin Performa Frontend (gas-scale-turbo2 §4.1–§4.6) + Utilitas UI/Kompresi/Ekspor.
 * - API: POST text/plain (tanpa preflight CORS), retry baca & SERVER_BUSY, sliding token, kurasNotif
 * - Data: SWR 30 dtk, in-flight dedupe, write epoch, batcher per tik (<=10), _sesudah hydration, prefetch, sessionStorage
 * - Sesi: Login 1 panggilan + F5 tanpa menunggu
 * - Router: seq guard, skeleton tertunda 90ms, segarkanDiam, muatUlang meredup, state halaman HST
 */
(function (w) {
  'use strict';

  var CFG = w.CONFIG || {};
  function isDemoMode() {
    var u = String((w.CONFIG && w.CONFIG.GAS_API_URL) || '').trim();
    if (w.CONFIG && w.CONFIG.USE_MOCK === true) return true;
    return !u || u.indexOf('TEMPEL_URL') > -1 || !/^https?:\/\//.test(u);
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, s = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(s, a); }, ms);
    };
  }

  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function hashData(d) {
    var s = JSON.stringify(d || null), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  // ============================================
  // BILAH MUAT, TOAST & MODAL
  // ============================================
  var Muat = {
    n: 0,
    mulai: function () {
      this.n++;
      var el = document.getElementById('bilah-muat');
      if (el) el.classList.add('aktif');
    },
    selesai: function () {
      this.n = Math.max(0, this.n - 1);
      if (this.n === 0) {
        var el = document.getElementById('bilah-muat');
        if (el) el.classList.remove('aktif');
      }
    }
  };

  function toast(msg, tipe) {
    var host = document.getElementById('toast-root');
    if (!host) return;
    var d = document.createElement('div');
    d.className = 'toast ' + (tipe === 'error' ? 'toast-error' : tipe === 'warn' ? 'toast-warn' : 'toast-ok');
    d.innerHTML = IKON(tipe === 'error' ? 'alert' : 'check-circle', 'ic-sm') + '<span>' + esc(msg) + '</span>';
    host.appendChild(d);
    setTimeout(function () { d.remove(); }, 3400);
  }

  var Modal = {
    buka: function (judul, isiHtml, footerHtml) {
      var root = document.getElementById('modal-root');
      if (!root) return;
      root.innerHTML = '<div class="modal-backdrop" data-close-modal="1">' +
        '<div class="modal-box" role="dialog" aria-modal="true" aria-label="' + esc(judul) + '">' +
        '<div class="modal-head"><h3>' + esc(judul) + '</h3>' +
        '<button type="button" class="btn btn-ghost btn-icon" data-close-modal="1" aria-label="Tutup">' + IKON('close') + '</button></div>' +
        '<div class="modal-body">' + isiHtml + '</div>' +
        (footerHtml ? '<div class="modal-foot">' + footerHtml + '</div>' : '') +
        '</div></div>';
      root.querySelector('.modal-backdrop').addEventListener('click', function (e) {
        if (e.target.getAttribute('data-close-modal') === '1' || e.target.closest('[data-close-modal="1"]')) {
          if (e.target.classList.contains('modal-backdrop') || e.target.closest('button[data-close-modal="1"]')) {
            Modal.tutup();
          }
        }
      });
    },
    tutup: function () {
      var root = document.getElementById('modal-root');
      if (root) root.innerHTML = '';
    }
  };

  // ============================================
  // KLIEN API (gas-scale-turbo2 §4.1)
  // ============================================
  var BACA = {};
  function aksiBaca(daftar) {
    daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; });
  }

  var API = {
    token: '',
    putus: false,
    lastMs: 0,
    versiServer: '',
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this;
      var pl = Object.assign({}, payload || {});
      if (o.sesudah) pl._sesudah = o.sesudah;
      var req = { action: action, token: this.token, payload: pl };
      if (!o.diam) Muat.mulai();

      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (res.nq > 0) kurasNotif();
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch' && action !== 'notif.kuras') {
          Data.setelahTulis(o.sesudah, res.sesudah);
        }
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      if (isDemoMode() && w.DEMO_BACKEND) {
        return w.DEMO_BACKEND.handle(req);
      }
      var self = this;
      var ctrl = w.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = !!BACA[req.action] || req.action === 'batch';
      return fetch(w.CONFIG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // simple request: TANPA CORS preflight
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (r) {
          clearTimeout(batas);
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        })
        .then(function (t) {
          try { return JSON.parse(t); }
          catch (e) { throw new Error('Respons server bukan JSON valid. Periksa URL /exec dan izin akses "Siapa saja".'); }
        })
        .then(function (res) {
          self.putus = false;
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
            return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          }
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) {
            return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          }
          self.putus = true;
          throw new ApiError('JARINGAN', err && err.name === 'AbortError'
            ? 'Server tidak merespons (batas waktu). Silakan coba lagi.'
            : 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
        });
    },
    hangatkan: function (lingkup) {
      if (isDemoMode()) return;
      try {
        var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
        fetch(w.CONFIG.GAS_API_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(function () {});
      } catch (e) {}
    }
  };

  var kurasNotif = debounce(function () {
    API.panggil('notif.kuras', {}, { diam: true }).catch(function () {});
  }, 600);

  // ============================================
  // LAPISAN DATA: SWR + DEDUPE + EPOCH + BATCHER + PREFETCH (§4.2)
  // ============================================
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {};
      var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      var pl = o.paksa ? Object.assign({}, p || {}, { _fresh: true }) : (p || {});
      return this._jaringan(a, pl, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
        return d;
      }, function (er) {
        delete self.inflight[k];
        if (latar) return null;
        throw er;
      });
      this.inflight[k] = pr;
      return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) {
          var j0 = paket[0];
          API.panggil(j0.a, j0.p, { diam: j0.diam }).then(j0.ok, j0.gagal);
          continue;
        }
        (function (pk) {
          API.panggil('batch', { calls: pk.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: pk.every(function (j) { return j.diam; }) })
            .then(function (hasil) {
              pk.forEach(function (j, i) {
                var r = hasil[i] || {};
                if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
                if (r.ok) j.ok(r.data);
                else {
                  if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message);
                  j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
                }
              });
            }, function (er) { pk.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++;
      var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && r.ok && q) {
          self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
        }
      });
      this.simpanSesi();
    },
    hapusSemua: function () {
      var uid = Sesi.uid || 'publik';
      this.c = {}; this.inflight = {}; this.epoch++;
      try { sessionStorage.removeItem('swr_' + uid); } catch (e) {}
    },
    prefetch: function (daftar, segera) {
      var self = this;
      var run = function () {
        (daftar || []).forEach(function (x) {
          var k = self.kunci(x[0], x[1] || {});
          if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
        });
      };
      if (segera) run();
      else if (w.requestIdleCallback) requestIdleCallback(run, { timeout: 2200 });
      else setTimeout(run, 700);
    },
    simpanSesi: debounce(function () {
      try {
        var uid = Sesi.uid || 'publik';
        var o = {};
        Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) {
          o[k] = Data.c[k];
        });
        sessionStorage.setItem('swr_' + uid, JSON.stringify(o));
      } catch (e) {}
    }, 1000),
    pulihkanSesi: function () {
      try {
        var uid = Sesi.uid || 'publik';
        var o = JSON.parse(sessionStorage.getItem('swr_' + uid) || '{}');
        Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) {}
    }
  };

  function Q(a, p, o) { return Data.ambil(a, p, o); }
  function T(a, p, o) { return API.panggil(a, p, o); }

  // ============================================
  // SESI PANITIA (Login 1 panggilan + F5 tanpa menunggu, §4.3)
  // ============================================
  var Sesi = {
    uid: 'publik',
    me: null,
    boot: null,
    muatDariStorage: function () {
      try {
        var tok = sessionStorage.getItem('pmbm_token') || '';
        var me = JSON.parse(sessionStorage.getItem('pmbm_me') || 'null');
        if (tok && me) {
          API.token = tok;
          this.me = me;
          this.uid = me.id || 'panitia';
          var b = JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null');
          if (b) this.boot = b;
          return true;
        }
      } catch (e) {}
      return false;
    },
    simpan: function (token, me) {
      API.token = token;
      this.me = me;
      this.uid = (me && me.id) || 'panitia';
      try {
        sessionStorage.setItem('pmbm_token', token);
        sessionStorage.setItem('pmbm_me', JSON.stringify(me));
      } catch (e) {}
    },
    simpanToken: function (token) {
      try { sessionStorage.setItem('pmbm_token', token); } catch (e) {}
    },
    terapkanBoot: function (b) {
      this.boot = b;
      if (b && b.me) {
        this.me = b.me;
        this.uid = b.me.id || this.uid;
        try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) {}
      }
    },
    hapus: function () {
      var uidLama = this.uid;
      Data.hapusSemua();
      API.token = '';
      this.me = null;
      this.boot = null;
      this.uid = 'publik';
      try {
        sessionStorage.removeItem('pmbm_token');
        sessionStorage.removeItem('pmbm_me');
        sessionStorage.removeItem('boot_' + uidLama);
      } catch (e) {}
      w.HST = {};
    },
    berakhir: function (pesan) {
      this.hapus();
      toast(pesan || 'Sesi berakhir. Silakan login kembali.', 'warn');
      location.hash = '#/login';
    }
  };

  // ============================================
  // ROUTER INSTAN (§4.5: seq guard, skeleton 90ms, segarkanDiam, muatUlang)
  // ============================================
  w.HST = {};
  var Halaman = {};
  var Router = {
    seq: 0,
    aktif: null,
    parseHash: function () {
      var raw = (location.hash || '#/').replace(/^#/, '');
      if (!raw || raw === '/') return { id: 'beranda', path: '/', q: {} };
      var parts = raw.split('?');
      var path = parts[0].replace(/\/+$/, '') || '/';
      var q = {};
      if (parts[1]) {
        parts[1].split('&').forEach(function (kv) {
          var p = kv.split('=');
          if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
        });
      }
      var id = path.replace(/^\//, '').replace(/\//g, '-') || 'beranda';
      return { id: id, path: path, q: q };
    },
    daftar: function (id, def) {
      Halaman[id] = def;
    },
    tampilkan: function (opsi) {
      opsi = opsi || {};
      var r = this.parseHash();
      var def = Halaman[r.id] || Halaman.beranda;
      if (!def) return;

      // Guard halaman admin
      if (def.admin && !Sesi.me) {
        location.hash = '#/login';
        return;
      }
      if (def.roles && Sesi.me && def.roles.indexOf(Sesi.me.role) === -1) {
        toast('Halaman ini khusus untuk peran Admin.', 'warn');
        location.hash = '#/admin/dashboard';
        return;
      }

      var mySeq = ++this.seq;
      var prevScroll = opsi.diam ? window.scrollY : 0;
      this.aktif = { id: r.id, def: def, q: r.q };
      Data.dipakai = {};

      var host = w.Shell ? w.Shell.siapkan(def.admin ? 'admin' : 'publik', r.id, def.judul) : document.getElementById('app');
      var container = host.querySelector('#isi') || host;

      // Skeleton tertunda 90ms agar data dari cache tampil 0ms tanpa kedip!
      var timerSkel = null;
      if (opsi.meredup && container.firstElementChild) {
        container.firstElementChild.classList.add('memuat-ulang');
      } else if (!opsi.diam) {
        timerSkel = setTimeout(function () {
          if (Router.seq !== mySeq) return;
          container.innerHTML = def.skeleton ? def.skeleton() : skeletonUmum();
        }, 90);
      }

      var frag = document.createElement('div');
      frag.className = 'isi-hal';
      var afterFns = [];
      var ctx = {
        id: r.id,
        q: r.q,
        el: frag,
        paksa: !!opsi.paksa,
        basi: function () { return Router.seq !== mySeq; },
        nanti: function (fn) { afterFns.push(fn); }
      };

      Promise.resolve().then(function () {
        return def.render(ctx);
      }).then(function () {
        if (timerSkel) clearTimeout(timerSkel);
        if (ctx.basi()) return;
        container.innerHTML = '';
        container.appendChild(frag);
        document.title = (def.judul ? def.judul + ' — ' : '') + 'PMBM MTsN 8 Tulungagung';
        afterFns.forEach(function (fn) { try { fn(frag); } catch (e) { console.error(e); } });
        if (opsi.diam) window.scrollTo(0, prevScroll);
        else if (!opsi.meredup) window.scrollTo(0, 0);
      }).catch(function (err) {
        if (timerSkel) clearTimeout(timerSkel);
        if (ctx.basi()) return;
        container.innerHTML = '<div class="container" style="padding:36px 20px"><div class="card">' +
          '<div class="empty-state"><div class="empty-icon">' + IKON('alert') + '</div>' +
          '<h3>Gagal Memuat Halaman</h3><p>' + esc(err.message || 'Terjadi gangguan jaringan.') + '</p>' +
          '<button type="button" class="btn btn-primary" onclick="Router.muatUlang(true)">Coba Lagi</button>' +
          '</div></div></div>';
      });
    },
    segarkanDiam: debounce(function () {
      Router.tampilkan({ diam: true });
    }, 120),
    muatUlang: function (paksa) {
      this.tampilkan({ meredup: true, paksa: !!paksa });
    }
  };

  function skeletonUmum() {
    return '<div class="stack"><div class="skel" style="height:28px;width:240px"></div>' +
      '<div class="grid-4"><div class="skel" style="height:104px"></div><div class="skel" style="height:104px"></div><div class="skel" style="height:104px"></div><div class="skel" style="height:104px"></div></div>' +
      '<div class="skel" style="height:260px"></div></div>';
  }

  // ============================================
  // UTILITAS KHUSUS PMBM (Kompresi Gambar, Badge, Ekspor Excel/CSV & PDF Resmi)
  // ============================================
  function badgeStatus(st) {
    var cls = 'badge-neutral';
    if (st === 'Diterima') cls = 'badge-ok';
    else if (st === 'Berkas Lengkap') cls = 'badge-primary';
    else if (st === 'Menunggu Verifikasi') cls = 'badge-pending';
    else if (st === 'Perlu Perbaikan') cls = 'badge-warn';
    else if (st === 'Tidak Diterima') cls = 'badge-danger';
    return '<span class="badge ' + cls + '"><span class="badge-dot"></span>' + esc(st || '-') + '</span>';
  }

  // Kompresi gambar otomatis di sisi klien (HTML5 Canvas) agar unggahan HP ringan & cepat
  function kompresBerkas(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('Berkas belum dipilih.'));
      var okTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (okTypes.indexOf(file.type) === -1) {
        return reject(new Error('Format tidak didukung. Gunakan JPG, PNG, WebP, atau PDF.'));
      }
      if (file.type === 'application/pdf') {
        if (file.size > 2 * 1024 * 1024) return reject(new Error('Ukuran PDF maksimal 2 MB.'));
        var fr = new FileReader();
        fr.onload = function () {
          var dataUrl = String(fr.result || '');
          resolve({ base64: dataUrl.split(',')[1] || '', dataUrl: dataUrl, mimeType: 'application/pdf', namaFile: file.name, ukuran: file.size });
        };
        fr.onerror = function () { reject(new Error('Gagal membaca berkas PDF.')); };
        fr.readAsDataURL(file);
        return;
      }

      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var maxDim = 1400;
          var w0 = img.width, h0 = img.height;
          if (w0 > maxDim || h0 > maxDim) {
            if (w0 >= h0) { h0 = Math.round(h0 * (maxDim / w0)); w0 = maxDim; }
            else { w0 = Math.round(w0 * (maxDim / h0)); h0 = maxDim; }
          }
          var canvas = document.createElement('canvas');
          canvas.width = w0; canvas.height = h0;
          canvas.getContext('2d').drawImage(img, 0, 0, w0, h0);
          var outUrl = canvas.toDataURL('image/jpeg', 0.82);
          var b64 = outUrl.split(',')[1] || '';
          var estBytes = Math.round(b64.length * 0.75);
          if (estBytes > 2 * 1024 * 1024) return reject(new Error('Ukuran foto masih melebihi 2 MB setelah kompresi.'));
          resolve({ base64: b64, dataUrl: outUrl, mimeType: 'image/jpeg', namaFile: file.name, ukuran: estBytes });
        };
        img.onerror = function () { reject(new Error('Berkas gambar rusak atau tidak valid.')); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Ekspor CSV UTF-8 BOM (terbuka rapi langsung di Microsoft Excel tanpa karakter rusak & nol NISN aman)
  function eksporCsvExcel(namaFile, headers, rows) {
    var escCsv = function (v) {
      var s = String(v == null ? '' : v).replace(/"/g, '""');
      if (/^0\d{7,}$/.test(s)) return '="' + s + '"'; // Jaga angka 0 depan NISN/NIK/WA di Excel
      return '"' + s + '"';
    };
    var lines = [headers.map(escCsv).join(',')];
    rows.forEach(function (r) { lines.push(r.map(escCsv).join(',')); });
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function cetakHtml(htmlContent) {
    var root = document.getElementById('print-root');
    if (!root) { window.print(); return; }
    root.innerHTML = htmlContent;
    document.body.classList.add('printing-custom');
    setTimeout(function () {
      window.print();
      setTimeout(function () {
        document.body.classList.remove('printing-custom');
        root.innerHTML = '';
      }, 300);
    }, 120);
  }

  function waUrl(noHp, pesan) {
    var s = String(noHp || '').replace(/\D/g, '');
    if (s.indexOf('0') === 0) s = '62' + s.slice(1);
    return 'https://wa.me/' + s + (pesan ? '?text=' + encodeURIComponent(pesan) : '');
  }

  function salinTeks(teks, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(teks).then(function () {
        toast((label || 'Teks') + ' berhasil disalin.');
      }, function () {
        toast('Salin manual: ' + teks, 'warn');
      });
    } else {
      toast('Salin manual: ' + teks, 'warn');
    }
  }

  w.isDemoMode = isDemoMode;
  w.debounce = debounce;
  w.hashData = hashData;
  w.esc = esc;
  w.ApiError = ApiError;
  w.Muat = Muat;
  w.toast = toast;
  w.Modal = Modal;
  w.BACA = BACA;
  w.aksiBaca = aksiBaca;
  w.API = API;
  w.Data = Data;
  w.Q = Q;
  w.T = T;
  w.Sesi = Sesi;
  w.Halaman = Halaman;
  w.Router = Router;
  w.badgeStatus = badgeStatus;
  w.kompresBerkas = kompresBerkas;
  w.eksporCsvExcel = eksporCsvExcel;
  w.cetakHtml = cetakHtml;
  w.waUrl = waUrl;
  w.salinTeks = salinTeks;
})(window);
