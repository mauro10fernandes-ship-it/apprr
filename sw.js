/* R.R Castanhas & Cia — service worker
   Caminhos relativos ao escopo (pasta onde este arquivo está, ao lado do index.html).
   Cache básico: abre rápido e funciona offline depois da primeira visita. */
var CACHE_NAME = "rr-castanhas-v2";

var CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/banner.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/img/abacaxi.jpg",
  "./assets/img/ameixa.jpg",
  "./assets/img/amendoas.jpg",
  "./assets/img/amendoim.jpg",
  "./assets/img/avela.jpg",
  "./assets/img/banana.jpg",
  "./assets/img/barrinha-cacau.jpg",
  "./assets/img/biscoito-nata-coco.jpg",
  "./assets/img/biscoito-queijo.jpg",
  "./assets/img/baru.jpg",
  "./assets/img/castanha-caramelizada.jpg",
  "./assets/img/castanha-para.jpg",
  "./assets/img/castanha-sal.jpg",
  "./assets/img/castanha-sem-sal.jpg",
  "./assets/img/cupuacu.jpg",
  "./assets/img/damasco.jpg",
  "./assets/img/laranja.jpg",
  "./assets/img/mamao.jpg",
  "./assets/img/margaridas.jpg",
  "./assets/img/mel.jpg",
  "./assets/img/melado.jpg",
  "./assets/img/milho.jpg",
  "./assets/img/mix-frutas.jpg",
  "./assets/img/nozes.jpg",
  "./assets/img/rapadura.jpg",
  "./assets/img/tamara.jpg",
  "./assets/img/uva-passa.jpg",
  "./assets/img/pistache.jpg",
  "./assets/img/semente-abobora.jpg",
  "./assets/img/graberry.jpg",
  "./assets/img/mix-legumes.jpg",
  "./assets/img/mix-castanhas.jpg",
  "./assets/img/casadinho.jpg",
  "./assets/img/amendoas-laminadas.jpg",
  "./assets/img/granola-zero.jpg",
  "./assets/img/nozes-peca.jpg",
  "./assets/img/queijos-desidratados.jpg",
  "./assets/img/queijo-meia-cura.jpg",
  "./assets/img/queijo-minas-fresco.jpg",
  "./assets/img/requeijao.jpg",
  "./assets/img/requeijao-raspa.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // addAll falha inteiro se um arquivo faltar; adiciona um a um para o essencial sempre entrar.
      return Promise.all(
        CORE_ASSETS.map(function (url) {
          return cache.add(url).catch(function () { /* arquivo opcional ausente: ignora */ });
        })
      );
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url = new URL(request.url);

  // Navegação (abrir o catálogo): rede primeiro, cache como reserva offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put("./index.html", copy); });
        return response;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true });
      })
    );
    return;
  }

  // Arquivos do próprio site: cache primeiro, rede para completar/atualizar.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then(function (cached) {
        var network = fetch(request).then(function (response) {
          if (response && response.status === 200) {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        }).catch(function () { return cached; });
        return cached || network;
      })
    );
  }
  // Requisições externas (fontes, WhatsApp, Instagram) seguem direto para a rede.
});
