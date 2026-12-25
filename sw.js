// Mude o número a CADA publicação que altere algum arquivo do jogo.
var CACHE = 'chablau-v12';
var PREFIX = 'chablau-';
var FILES = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './css/style.css', './fonts/lilita.woff2', './fonts/LICENSE.txt', './js/main.js', './js/temporadas/gerenciador.js', './js/temporadas/festa-junina.js', './js/util.js', './js/dados.js', './js/estado.js', './js/salvamento.js', './js/audio.js', './js/efeitos.js', './js/progresso.js', './js/jogo.js', './js/desenho.js', './js/entrada.js'];

// Baixa o conjunto completo da rede; se um arquivo falhar, a versão nova não é instalada.
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }));
});

// Só roda quando o app antigo já foi fechado (ou na primeira instalação).
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Cache primeiro, sem atualizar arquivos soltos: assim versões diferentes não se misturam.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(caches.open(CACHE).then(function (c) {
    if (req.mode === 'navigate') {
      var root = new URL('./', self.location.href).pathname;
      if (url.pathname === root || url.pathname === root + 'index.html') {
        return c.match('./').then(function (hit) { return hit || fetch(req); });
      }
      return c.match(req).then(function (hit) {
        return hit || fetch(req).catch(function () { return c.match('./'); });
      });
    }
    return c.match(req).then(function (hit) { return hit || fetch(req); });
  }));
});
