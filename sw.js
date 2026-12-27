/* Copia sin señal. Con señal siempre se pide la versión nueva de cada página;
   la copia guardada solo se usa cuando la red falla o demora demasiado. */
var CAJA = "cbpm-1";
var BASE = ["./", "estudio.html", "aprende.html", "gre.html"];

function guardar(caja, url) {
  return fetch(url, { cache: "no-cache" }).then(function(r) { if (!r.ok) throw new Error(url); return caja.put(url, r.clone()).then(function() { return r; }); });
}
/* Guarda una página y los estilos, programas, fuentes e imágenes que nombra */
function guardarPagina(caja, url, conFotos) {
  return guardar(caja, url).then(function(r) { return r.text(); }).then(function(t) {
    var re = conFotos ? /(?:css|js|fonts|img)\/[\w.\/-]+\.(?:css|js|woff2|webp|png)(?:\?v=\w+)?/g : /(?:css|js|fonts)\/[\w.\/-]+\.(?:css|js|woff2)(?:\?v=\w+)?|img\/logo\.(?:png|webp)/g;
    var u = (t.match(re) || []).filter(function(x, i, a) { return a.indexOf(x) === i; });
    return Promise.all(u.map(function(x) { return caja.match(x).then(function(ya) { return ya || guardar(caja, x).catch(function() {}); }); }));
  });
}
self.addEventListener("install", function(e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then(function(c) { return Promise.all(BASE.map(function(u) { return guardarPagina(c, u, false); })); }));
});
self.addEventListener("activate", function(e) {
  e.waitUntil(caches.keys().then(function(ks) { return Promise.all(ks.map(function(k) { if (k.indexOf("cbpm-") === 0 && k !== CAJA) return caches.delete(k); })); }).then(function() { return self.clients.claim(); }));
});

function limpia(caja, req) { /* al llegar una versión nueva de un archivo, sale la anterior */
  var u = new URL(req.url);
  return caja.keys(req, { ignoreSearch: true }).then(function(ks) { return Promise.all(ks.map(function(k) { if (k.url !== u.href) return caja.delete(k); })); });
}
self.addEventListener("fetch", function(e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range") || /\.mp4$/.test(u.pathname)) return;
  var versionado = /\?v=/.test(u.search), foto = /\.(webp|png|jpg|woff2)$/.test(u.pathname), pagina = r.mode === "navigate" || /(\/|\.html)$/.test(u.pathname);
  e.respondWith(caches.open(CAJA).then(function(c) {
    var clave = pagina ? u.origin + u.pathname : r;
    function red() {
      return fetch(pagina ? new Request(clave, { cache: "no-cache", credentials: "same-origin" }) : r).then(function(x) {
        if (x.ok) { var y = x.clone(); e.waitUntil(c.put(clave, y).then(function() { if (versionado) return limpia(c, r); }).catch(function() {})); }
        return x;
      });
    }
    return c.match(clave).then(function(ya) {
      if (ya && versionado) return ya;
      if (ya && foto) { e.waitUntil(red().catch(function() {})); return ya; }
      if (!ya) return red().catch(function() { if (r.mode === "navigate") return c.match(new URL("estudio.html", location).href).then(function(x) { return x || Response.error(); }); return Response.error(); });
      return new Promise(function(ok) {
        var t = setTimeout(function() { ok(ya); }, 4000);
        red().then(function(x) { clearTimeout(t); ok(x.ok ? x : ya); }, function() { clearTimeout(t); ok(ya); });
      });
    });
  }));
});

self.addEventListener("message", function(e) {
  var d = e.data || {}, port = e.ports[0];
  if (!d.paginas && !d.archivos) return;
  e.waitUntil(caches.open(CAJA).then(function(c) {
    var lista = (d.paginas || []).map(function(p) { return function() { return guardarPagina(c, p, true); }; })
      .concat((d.archivos || []).map(function(a) { return function() { return c.match(a).then(function(ya) { return ya || guardar(c, a); }); }; }));
    var n = 0, mal = 0, i = 0;
    function sigue() { if (i >= lista.length) return; return lista[i++]().catch(function() { mal++; }).then(function() { n++; if (port) port.postMessage({ n: n, de: lista.length, mal: mal }); return sigue(); }); }
    return Promise.all([sigue(), sigue(), sigue()]);
  }));
});
