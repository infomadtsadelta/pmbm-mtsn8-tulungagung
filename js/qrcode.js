/**
 * qrcode.js — Generator QR Code SVG standar (ISO/IEC 18004 Byte Mode, ECC-L, Versi 1–6) murni Vanilla JS tanpa CDN.
 * Menghasilkan QR Code nyata yang dapat dipindai kamera ponsel untuk verifikasi Kartu PMBM & Dokumen Resmi.
 */
(function (w) {
  'use strict';

  var GF_EXP = new Array(512);
  var GF_LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(deg) {
    var poly = [1];
    for (var i = 0; i < deg; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsCompute(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var res = data.concat(new Array(ecLen).fill(0));
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Tabel kapasitas ECC Level L (Versi 1..6): [size, dataCodewords, ecPerBlock, blocks, alignPositions]
  var VERS = [
    null,
    [21, 19, 7, 1, []],
    [25, 34, 10, 1, [6, 18]],
    [29, 55, 15, 1, [6, 22]],
    [33, 80, 20, 1, [6, 26]],
    [37, 108, 26, 1, [6, 30]],
    [41, 136, 18, 2, [6, 34]]
  ];

  function toUtf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function buildMatrix(text) {
    var bytes = toUtf8Bytes(String(text || 'PMBM-MTSN8'));
    var ver = 1;
    for (var v = 1; v < VERS.length; v++) {
      if (bytes.length + 2 <= VERS[v][1]) { ver = v; break; }
      ver = v;
    }
    var spec = VERS[ver];
    var size = spec[0], dataCap = spec[1], ecLen = spec[2], blocks = spec[3], align = spec[4];
    if (bytes.length > dataCap - 2) bytes = bytes.slice(0, dataCap - 2);

    // Bit buffer: Mode 0100 (Byte), 8-bit length, payload, terminator, pad bytes
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    pushBits(4, 4);
    pushBits(bytes.length, 8);
    bytes.forEach(function (b) { pushBits(b, 8); });
    var maxBits = dataCap * 8;
    for (var t = 0; t < 4 && bits.length < maxBits; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var codewords = [];
    for (var bi = 0; bi < bits.length; bi += 8) {
      var cw = 0;
      for (var k = 0; k < 8; k++) cw = (cw << 1) | bits[bi + k];
      codewords.push(cw);
    }
    var pads = [0xec, 0x11], pi = 0;
    while (codewords.length < dataCap) codewords.push(pads[(pi++) & 1]);

    // Split blocks & interleave ECC
    var bSize = Math.floor(dataCap / blocks);
    var dBlocks = [], eBlocks = [];
    for (var b = 0; b < blocks; b++) {
      var slice = codewords.slice(b * bSize, (b + 1) * bSize);
      dBlocks.push(slice);
      eBlocks.push(rsCompute(slice, ecLen));
    }
    var allCW = [];
    for (var ci = 0; ci < bSize; ci++) for (var b1 = 0; b1 < blocks; b1++) allCW.push(dBlocks[b1][ci]);
    for (var ei = 0; ei < ecLen; ei++) for (var b2 = 0; b2 < blocks; b2++) allCW.push(eBlocks[b2][ei]);

    var m = [];
    var fixed = [];
    for (var r = 0; r < size; r++) {
      m.push(new Array(size).fill(0));
      fixed.push(new Array(size).fill(false));
    }

    function setMod(r, c, val) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      m[r][c] = val ? 1 : 0;
      fixed[r][c] = true;
    }

    // Finder patterns + separators
    function drawFinder(rr, cc) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var r = rr + dr, c = cc + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          var on = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, on);
        }
      }
    }
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (var a1 = 0; a1 < align.length; a1++) {
      for (var a2 = 0; a2 < align.length; a2++) {
        var ar = align[a1], ac = align[a2];
        if (fixed[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
          }
        }
      }
    }

    // Reserve format info + dark module
    for (var fi = 0; fi < 9; fi++) {
      if (fi !== 6) { setMod(8, fi, 0); setMod(fi, 8, 0); }
    }
    for (var fi2 = 0; fi2 < 8; fi2++) {
      setMod(8, size - 1 - fi2, 0);
      setMod(size - 1 - fi2, 8, 0);
    }
    setMod(size - 8, 8, 1);

    // Place data bits zigzag with mask 0 ((r + c) % 2 === 0)
    var bitIdx = 0, totalBits = allCW.length * 8, up = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var row = up ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc2 = col - dx;
          if (!fixed[row][cc2]) {
            var bit = 0;
            if (bitIdx < totalBits) {
              bit = (allCW[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            m[row][cc2] = ((row + cc2) % 2 === 0) ? (bit ^ 1) : bit;
          }
        }
      }
      up = !up;
    }

    // Format info for ECC-L (01) + Mask 0 (000) => 0x77C4 (15 bits)
    var fmt = 0x77c4;
    var fBits = [];
    for (var fb = 14; fb >= 0; fb--) fBits.push((fmt >> fb) & 1);
    var coords1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    for (var f1 = 0; f1 < 15; f1++) m[coords1[f1][0]][coords1[f1][1]] = fBits[f1];
    for (var f2 = 0; f2 < 7; f2++) m[size - 1 - f2][8] = fBits[f2];
    for (var f3 = 7; f3 < 15; f3++) m[8][size - 15 + f3] = fBits[f3];

    return m;
  }

  w.QR_SVG = function (text, px) {
    px = px || 112;
    var mat = buildMatrix(text);
    var n = mat.length;
    var q = 2;
    var vb = n + q * 2;
    var path = '';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) path += 'M' + (c + q) + ',' + (r + q) + 'h1v1h-1z';
      }
    }
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 ' + vb + ' ' + vb + '" role="img" aria-label="QR Code Verifikasi" shape-rendering="crispEdges">' +
      '<rect width="' + vb + '" height="' + vb + '" fill="#FFFFFF"/>' +
      '<path d="' + path + '" fill="#18221E"/></svg>';
  };
})(window);
