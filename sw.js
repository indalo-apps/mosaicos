// © 2026 Carlos Moreno Otto. Todos los derechos reservados.
// Service worker de Mosaicos (Alcázar y Alhambra, Estrellas de Eric Broug y Rosetas de Samira Mian): permite usarla sin conexión.
// Al subir una versión nueva, cambia el nombre de la caché y se borra la anterior.
<<<<<<< HEAD
const CACHE = "mosaicos-5.6.1";
=======
const CACHE = "mosaicos-5.7";
>>>>>>> 9940fd6 (5.7 · Calcar en tres pestañas, método y orden para calcar, plantillas principales y «Para contraluz», hojas A4 con montaje, mesa de luz paso a paso, solo líneas finales, solo el centro y escala con tarjeta; Etsy y certificado a Obra)
const PAGINAS = ["index.html", "estrellas.html", "rosetas.html", "alicatados.html"];
// 3.16: PRECACHE lleva también las miniaturas de «Por familias» (miniaturas/, herramientas/miniaturas.js), para que salgan sin conexión
// 3.42: el código común de Estrellas, Rosetas y los alicatados va aparte (comun/), con ?r=versión: se guarda con esa dirección
// exacta, para que una página nueva nunca use el archivo común de la versión anterior
const COMUN = ["comun/cabeza.js", "comun/inicio.js", "comun/kit.js", "comun/motor.js", "comun/libro.js", "comun/ajustes.js", "comun/mapa.js", "comun/estilos.css"].map(f => f + "?r=" + CACHE.replace("mosaicos-", ""));
// 4.0 · Lo que no cambia de una versión a otra (letras, miniaturas e iconos) va en una caché aparte, «mosaicos-fijos-1», que no se
// borra al actualizar: así cada versión nueva baja solo las páginas y el código (antes, también unos 560 KB de letras y dibujos).
const FIJOS_CACHE = "mosaicos-fijos-3";  // 4.4: -2, miniaturas de Estrellas y Rosetas pintadas (antes, a tinta); 5.6.1: -3, icono nuevo (azulejo crema sobre cobalto)
const FIJOS = ["miniaturas/estrellas-abd-al-samad.webp", "miniaturas/estrellas-ak-medrese.webp", "miniaturas/estrellas-al-fahidi.webp", "miniaturas/estrellas-alcazar.webp", "miniaturas/estrellas-alhambra.webp", "miniaturas/estrellas-bagdad.webp", "miniaturas/estrellas-ben-yusuf.webp", "miniaturas/estrellas-cairo-hasan.webp", "miniaturas/estrellas-cairo-qaytbay.webp", "miniaturas/estrellas-chella.webp", "miniaturas/estrellas-cordoba.webp", "miniaturas/estrellas-damasco.webp", "miniaturas/estrellas-delhi.webp", "miniaturas/estrellas-esrefoglu.webp", "miniaturas/estrellas-fez.webp", "miniaturas/estrellas-herat.webp", "miniaturas/estrellas-ibn-tulun.webp", "miniaturas/estrellas-itimad.webp", "miniaturas/estrellas-jarraqan.webp", "miniaturas/estrellas-kairuan.webp", "miniaturas/estrellas-konya.webp", "miniaturas/estrellas-mustansiriya.webp", "miniaturas/estrellas-omeyas.webp", "miniaturas/estrellas-palatina.webp", "miniaturas/estrellas-shah-jahan.webp", "miniaturas/rosetas-alhambra-barca.webp", "miniaturas/rosetas-el-cairo.webp", "miniaturas/rosetas-karakhanid.webp", "miniaturas/rosetas-lisboa-rabat.webp", "miniaturas/rosetas-estrella-ocho.webp", "miniaturas/rosetas-bayt-kritliya.webp", "miniaturas/rosetas-magrebi.webp", "miniaturas/rosetas-malaga.webp", "miniaturas/rosetas-samarcanda.webp", "miniaturas/rosetas-thatta.webp", "estrellas-icono.svg", "rosetas-icono.svg", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-152.png", "icon-167.png", "icon-maskable-512.png", "favicon-32.png",
  "fonts/alegreya-latin-500-normal.woff2", "fonts/alegreya-latin-ext-500-normal.woff2", "fonts/alegreya-latin-500-italic.woff2", "fonts/alegreya-latin-ext-500-italic.woff2", "fonts/alegreya-sans-latin-400-normal.woff2", "fonts/alegreya-sans-latin-ext-400-normal.woff2", "fonts/alegreya-sans-latin-400-italic.woff2", "fonts/alegreya-sans-latin-ext-400-italic.woff2", "fonts/alegreya-sans-latin-500-normal.woff2", "fonts/alegreya-sans-latin-ext-500-normal.woff2", "fonts/alegreya-sans-latin-700-normal.woff2", "fonts/alegreya-sans-latin-ext-700-normal.woff2"];
// 3.97 · El diccionario de inglés (en-textos.js, 300 KB) ya no se baja para todos: solo se vuelve a guardar al actualizar
// si este dispositivo ya lo tenía (es decir, si usa la app en inglés). La primera vez lo guarda el «fetch» de abajo al pedirlo la página.
const PRECACHE = ["./", ...PAGINAS, ...COMUN, "manifest.webmanifest", "portada-estrellas.svg", "portada-rosetas.svg"];
const SI_YA_ESTABA = ["en-textos.js"];
self.addEventListener("install", e => {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(c => c.addAll(PRECACHE)),
    Promise.all(SI_YA_ESTABA.map(f => caches.match(f, { ignoreSearch: true }).then(h => h ? caches.open(CACHE).then(c => c.add(f)).catch(() => { }) : null))),
    caches.open(FIJOS_CACHE).then(c => Promise.all(FIJOS.map(f => c.match(f).then(h => h || c.add(f)))))
  ]).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith("laceria-") || k.startsWith("mosaicos-")) && k !== CACHE && k !== FIJOS_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  // 4.6 · El servidor de sincronización (y cualquier petición con clave) va siempre a la red, nunca a la caché
  if (req.headers.has("Authorization") || url.hostname.endsWith(".workers.dev")) return;
  // Comprobación de versión nueva: siempre a la red
  if (url.origin === location.origin && url.searchParams.has("v")) return;
  // La página: primero la red (lo último) y, sin conexión, la copia guardada
  // Cada página se guarda con su nombre (index.html, estrellas.html, rosetas.html): una no pisa a otra
  if (req.mode === "navigate") {
    const pag = PAGINAS.find(n => url.pathname.endsWith("/" + n)) || "index.html";
    e.respondWith(fetch(req, { cache: "no-store" }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(pag, cp)); } return r; })
      .catch(() => caches.match(pag).then(r => r || caches.match("./"))));
    return;
  }
  // El código común: la copia guardada solo si es de la misma versión (?r=); si no, la red
  if (url.origin === location.origin && url.pathname.includes("/comun/")) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })));
    return;
  }
  // Lo demás (letras, iconos): primero la copia guardada y, si no está, la red
  e.respondWith(caches.match(req, { ignoreSearch: url.origin === location.origin }).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
