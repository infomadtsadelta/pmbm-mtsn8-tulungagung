/**
 * sw.js — Service Worker ringan untuk aset statis PWA PMBM MTsN 8 Tulungagung.
 * Aturan paten gas-scale-turbo2 §4.7:
 * - Aset statis cache-first + segarkan di latar.
 * - API Google Apps Script (script.google.com / googleusercontent.com) TIDAK PERNAH di-cache SW.
 */

var CACHE_NAME = 'pmbm-mtsn8-v1.0.0';
var ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=1.0.0',
  './js/config.js?v=1.0.0',
  './js/ikon.js?v=1.0.0',
  './js/qrcode.js?v=1.0.0',
  './js/grafik.js?v=1.0.0',
  './js/demo.js?v=1.0.0',
  './js/core.js?v=1.0.0',
  './js/pages-publik.js?v=1.0.0',
  './js/pages-admin.js?v=1.0.0',
  './js/app.js?v=1.0.0'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function (c) {
      return c.addAll(ASSETS).catch(function () {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url || '';
  // Jangan pernah cache panggilan API GAS atau Google Drive
  if (url.indexOf('script.google.com') > -1 || url.indexOf('googleusercontent.com') > -1 || url.indexOf('/exec') > -1) {
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(function () { return caches.match('./index.html'); })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function (cached) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, clone); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || net;
    })
  );
});
