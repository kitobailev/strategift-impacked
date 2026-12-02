// Offline support. On first (online) visit this stores the game's files, Phaser and the pixel font. After that the game
// loads with no signal. Strategy: network first (so updates always arrive when online), cache as the fallback.
// Only registers on https:// or localhost?sw=1 (see index.html).
var CACHE = 'strategift-v1';
var CDN_JS = 'https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js';
var FONT_CSS = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap';

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE), files = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];
    try {                                                     // every game script is listed in index.html's loader
      var html = await (await fetch('index.html', { cache: 'no-store' })).text();
      (html.match(/'src\/[^']+\.js'/g) || []).forEach(function (m) { files.push(m.slice(1, -1)); });
    } catch (err) { /* offline install: nothing to do */ }
    await Promise.all(files.map(function (f) { return c.add(new Request(f, { cache: 'reload' })).catch(function () {}); }));

    try { var js = new Request(CDN_JS, { mode: 'no-cors' }); await c.put(js, await fetch(js)); } catch (err) { /* ignore */ }
    try {                                                     // the font stylesheet and the font files it points at
      var css = await fetch(FONT_CSS); var text = await css.clone().text();
      await c.put(FONT_CSS, css);
      var urls = (text.match(/url\((https:[^)]+)\)/g) || []).map(function (u) { return u.slice(4, -1); });
      await Promise.all(urls.map(function (u) { return fetch(u).then(function (r) { return c.put(u, r); }).catch(function () {}); }));
    } catch (err) { /* ignore */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async function () {
    try {
      var res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    } catch (err) {
      var hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match('index.html');
      throw err;
    }
  })());
});
