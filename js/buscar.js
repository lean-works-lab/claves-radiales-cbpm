/* Aprende: buscador de temas, avance guardado en el equipo y copia sin señal.
   El texto se lee de las mismas páginas, así el buscador siempre está al día. */
(function() {
  var UI = window.CBPMUI, esc = UI.esc, $ = function(i) { return document.getElementById(i); };
  var q = $("bq"), out = $("bres"), st = $("bst"), lista = $("blista"), bx = $("bx");
  var norm = function(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  var temas = Array.prototype.map.call(document.querySelectorAll(".temas a"), function(a) {
    return { u: a.getAttribute("href"), t: a.querySelector("b").textContent, d: a.querySelector("span").textContent, a: a };
  });

  /* ---- Índice: cada subtítulo con el texto que lo sigue ---- */
  var idx = [], cargado = false, pidiendo = null;
  function leer(t, html) {
    var doc = new DOMParser().parseFromString(html, "text/html"), usados = {};
    doc.querySelectorAll(".sec .temas").forEach(function(e) { e.closest(".sec").remove(); });
    doc.querySelectorAll(".quiz,.temas,script,style,video,svg,.ira,.g3-list,nav,footer,button").forEach(function(e) { e.remove(); });
    doc.querySelectorAll("main .sec, main .lesson").forEach(function(s) {
      var h2 = s.querySelector("h2"); if (!h2) return;
      var id = UI.idSeccion(s, usados), act = null;
      var w = doc.createTreeWalker(s, 4), n;
      while ((n = w.nextNode())) {
        var h = n.parentElement.closest("h2,h3");
        if (h) { if (!act || act.h !== h) idx.push(act = { h: h, u: t.u + "#" + id, tema: t.t, t: h.textContent.trim(), x: "" }); }
        else if (act) act.x += (n.parentElement.closest("strong,em,a,b,i,sub,sup") ? "" : " ") + n.textContent;
      }
    });
  }
  function cargar() {
    return pidiendo || (pidiendo = Promise.all(temas.map(function(t) {
      return fetch(t.u).then(function(r) { if (!r.ok) throw 0; return r.text(); }).then(function(h) { leer(t, h); }).catch(function() {});
    })).then(function() {
      idx.forEach(function(e) { e.h = null; e.x = e.x.replace(/\s+/g, " ").trim(); e.nt = norm(e.t); e.nx = norm(e.x); });
      cargado = true; if (q.value) buscar();
    }));
  }
  function marca(t, w) {
    var n = norm(t); if (n.length !== t.length) return esc(t);
    var i = n.indexOf(w); return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + w.length)) + "</mark>" + esc(t.slice(i + w.length));
  }
  function buscar() {
    var v = q.value.trim(), n = norm(v), w = n.split(/\s+/), h = "", tot = 0;
    bx.hidden = !q.value; lista.hidden = !!n; out.hidden = !n;
    if (!n) { out.innerHTML = ""; st.textContent = ""; return; }
    var todas = function(s) { return w.every(function(p) { return s.indexOf(p) >= 0; }); };

    var dig = n.replace(/[^\d]/g, ""), num = /^[\d\s.\-]+$/.test(n) && dig.length, cl = [];
    window.CBPM.cats.forEach(function(c) { c.ds.forEach(function(d) { var s = d[0].replace(/\D/g, ""); if (num ? s.indexOf(dig) === 0 : n.length > 2 && todas(norm(d[0] + " " + d[1]))) cl.push([s === dig ? 0 : 1, d]); }); });
    cl.sort(function(a, b) { return a[0] - b[0]; });
    if (cl.length) {
      tot += cl.length;
      h += "<h2>Claves radiales</h2><ul class=\"bcl\">" + cl.slice(0, 6).map(function(c) { return '<li><a href="./#b=' + encodeURIComponent(c[1][0]) + '"><b>' + esc(c[1][0]) + "</b><span>" + marca(c[1][1], w[0]) + "</span></a></li>"; }).join("") + "</ul>" +
        (cl.length > 6 ? '<p class="bmas"><a href="./#b=' + encodeURIComponent(v) + '">Ver las ' + cl.length + " claves en la cartilla</a></p>" : "");
    }
    if (n.length > 1) {
      var tm = temas.filter(function(t) { return todas(norm(t.t + " " + t.d)); });
      if (tm.length) { tot += tm.length; h += "<h2>Temas</h2><ul class=\"btx\">" + tm.map(function(t) { return '<li><a href="' + t.u + '"><b>' + marca(t.t, w[0]) + "</b><span>" + marca(t.d, w[0]) + "</span></a></li>"; }).join("") + "</ul>"; }
      var r = [];
      idx.forEach(function(e, i) {
        if (!todas(e.nt + " " + e.nx)) return;
        var frase = e.nx.indexOf(n) >= 0;
        r.push([e.nt.indexOf(n) >= 0 ? 0 : todas(e.nt) ? 1 : frase ? 2 : 3, i, e]);
      });
      r.sort(function(a, b) { return a[0] - b[0] || a[1] - b[1]; });
      if (r.length) {
        tot += r.length;
        var fila = function(x) {
          var e = x[2], p = e.nx.indexOf(n), k = p < 0 ? w.filter(function(y) { return e.nx.indexOf(y) >= 0; })[0] : n; if (p < 0) p = k ? e.nx.indexOf(k) : 0;
          var a = Math.max(0, p - 50); if (a) a = e.x.indexOf(" ", a) + 1;
          var s = e.x.slice(a, a + 150);
          return '<li><a href="' + e.u + '"><b>' + marca(e.t, w[0]) + "</b><small>" + esc(e.tema) + "</small><span>" + (a ? "… " : "") + marca(s, k || n) + (a + 150 < e.x.length ? " …" : "") + "</span></a></li>";
        };
        h += "<h2>Dentro de los temas</h2><ul class=\"btx\">" + r.slice(0, 12).map(fila).join("") + "</ul>" + (r.length > 12 ? '<p><button type="button" class="btn" id="bmas">Mostrar los ' + r.length + " resultados</button></p>" : "");
      }
    }
    var gre = '<p class="bgre"><a href="gre.html#buscar=' + encodeURIComponent(v) + '">Buscar «' + esc(v) + "» en la Guía GRE</a></p>";
    if (!h) h = '<p class="bnada">' + (cargado || num ? "No aparece en las claves ni en los temas. Prueba con otra palabra." : "Leyendo los temas…") + "</p>";
    out.innerHTML = h + gre;
    st.textContent = tot ? tot + (tot === 1 ? " resultado" : " resultados") : cargado ? "Sin resultados" : "";
    var m = $("bmas"); if (m) m.addEventListener("click", function() { m.parentNode.previousElementSibling.innerHTML = r.map(fila).join(""); m.parentNode.remove(); });
  }
  q.addEventListener("focus", cargar);
  q.addEventListener("input", function() { cargar(); buscar(); });
  q.addEventListener("keydown", function(e) { if (e.key === "Escape") { q.value = ""; buscar(); } if (e.key === "Enter") { var a = out.querySelector("a"); if (a && q.value.trim()) location.href = a.href; } });
  bx.addEventListener("click", function() { q.value = ""; buscar(); q.focus(); });
  document.addEventListener("keydown", function(e) { if (e.key === "/" && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); q.focus(); } });
  var ini = /^#buscar=(.+)$/.exec(location.hash); if (ini) { try { q.value = decodeURIComponent(ini[1]); } catch (e) {} }
  /* Al volver atrás el navegador repone lo escrito */
  window.addEventListener("pageshow", function() { if (q.value) { cargar(); buscar(); } });

  /* ---- Avance ---- */
  function avance() {
    var d = UI.avance(), u = d._u;
    temas.forEach(function(t) {
      var m = d[t.u] && d[t.u].m, e = t.a.querySelector(".av");
      if (!m) return; if (!e) { e = document.createElement("span"); e.className = "av"; t.a.querySelector("div").appendChild(e); }
      e.textContent = "Tu mejor resultado: " + m[0] + " de " + m[1];
    });
    var s = $("seguir"), t = u && temas.filter(function(x) { return x.u === u.p; })[0];
    if (t) { s.hidden = false; s.href = u.p + "#" + u.h; s.querySelector("b").textContent = "Seguir en " + t.t; s.querySelector("span").textContent = u.s; }
  }
  window.addEventListener("pageshow", avance);

  /* ---- Guardar todo para usar sin señal ---- */
  var sb = $("sinb"), sm = $("sinm");
  if (!("serviceWorker" in navigator)) $("sin").hidden = true;
  else sb.addEventListener("click", function() {
    sb.disabled = true; sm.textContent = "Preparando la copia…";
    navigator.serviceWorker.ready.then(function(reg) {
      var ch = new MessageChannel();
      ch.port1.onmessage = function(e) {
        var x = e.data; sm.textContent = "Guardando " + x.n + " de " + x.de + " temas";
        if (x.n === x.de) { sb.disabled = false; if (x.mal) { sm.textContent = "Faltaron " + x.mal + " de " + x.de + " temas. Revisa la conexión y toca de nuevo: sigue desde donde quedó."; return; } sm.textContent = "Listo. Los temas quedaron guardados en este equipo, con sus fotos. Los videos necesitan señal."; sb.textContent = "Actualizar la copia"; try { localStorage.setItem("cbpm-copia", new Date().toLocaleDateString("es-CL")); } catch (y) {} }
      };
      reg.active.postMessage({ paginas: ["./", "estudio.html", "gre.html"].concat(temas.map(function(t) { return t.u; })) }, [ch.port2]);
    });
  });
  try { var f = localStorage.getItem("cbpm-copia"); if (f) { sm.textContent = "Copia guardada el " + f + "."; sb.textContent = "Actualizar la copia"; } } catch (e) {}
})();
