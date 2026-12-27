/* Guía GRE 2024: buscador, fichas por material, guías naranjas, tablas y práctica.
   Los datos vienen de gre-datos.js y el texto de gre-texto.js. */
(function(){
  "use strict";
  var D = window.GRED, T = window.GRET, esc = window.CBPMUI.esc;
  var $ = function(s, c) { return (c || document).querySelector(s); };
  var $$ = function(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var norm = function(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  var inicio = $("#inicio"), vista = $("#vista"), TIT = document.title;

  var SEC = {}, GUI = {}, UN = {}, NM = D.M.map(function(m) { return norm(m[2]); });
  T.S.forEach(function(s, i) { SEC[s.id] = s; s.i = i; if (s.id === "contraportada") s.c = "b"; });
  T.G.forEach(function(g, i) { GUI[g.n] = g; g.i = i; });
  D.M.forEach(function(m, i) { if (m[0]) (UN[m[0]] = UN[m[0]] || []).push(i); });
  var COL = { b: "Blancas", y: "Amarilla", z: "Azul", o: "Naranja", v: "Verde" };
  var GAS = { Br2: "Bromo", Cl2: "Cloro", HBr: "Bromuro de hidrógeno", HCl: "Cloruro de hidrógeno", HCN: "Cianuro de hidrógeno", HF: "Fluoruro de hidrógeno", HI: "Yoduro de hidrógeno", H2S: "Sulfuro de hidrógeno", NH3: "Amoniaco", NO2: "Dióxido de nitrógeno", PH3: "Fosfano", SO2: "Dióxido de azufre" };
  var sub = function(f) { return f.replace(/\d/g, "<sub>$&</sub>"); };
  var gn = function(g) { return '<a class="ng" href="#guia-' + g.slice(0, 3) + '" aria-label="Guía ' + g + '">' + g + "</a>"; };
  var pag = function(p) { return /^\d/.test(p) ? (/[ay] /.test(p) ? "Páginas " : "Página ") + p + " de la guía" : p + " de la guía"; };

  /* ---------- Índice del libro ---------- */
  function grupos() {
    var out = [];
    T.S.forEach(function(s) { var u = out[out.length - 1]; if (!u || u.c !== s.c) out.push(u = { c: s.c, s: [] }); u.s.push(s); });
    return out;
  }
  function listaSec(g) {
    return '<ul>' + g.s.map(function(s) { return '<li><a href="#' + s.id + '"><span>' + s.t + "</span><small>" + s.p.replace("Interior de la portada", "portada").replace("388 e interior de la contraportada", "388") .replace("Contraportada", "final") + "</small></a></li>"; }).join("") + "</ul>";
  }
  $("#indice").innerHTML = grupos().map(function(g) {
    return '<section class="lb ' + g.c + '"><h3>' + (g.c === "b" ? "Páginas blancas" : "Sección " + COL[g.c].toLowerCase()) + "</h3>" + listaSec(g) + "</section>";
  }).join("");

  /* ---------- Buscador ---------- */
  var q = $("#q"), qx = $("#qx"), res = $("#res"), st = $("#q-st"), sin = $("#sin"), idxTexto = null, resaltar = "";
  function modo(m) {
    $$(".modo button").forEach(function(b) { b.setAttribute("aria-pressed", String(b.dataset.m === m)); });
    q.setAttribute("inputmode", m === "num" ? "numeric" : "text");
    q.placeholder = m === "num" ? "1005" : "Amoniaco";
    q.classList.toggle("nom", m === "nom");
  }
  $$(".modo button").forEach(function(b) { b.addEventListener("click", function() { q.value = ""; modo(b.dataset.m); buscar(); q.focus(); }); });
  function filaMat(i, k) {
    var m = D.M[i], h = m[0] ? "#un-" + m[0] : "#guia-" + m[1].slice(0, 3);
    return '<li class="' + (m[3] ? "ve" : "") + '"><a href="' + h + '"><b class="n">' + (m[0] || "sin ID") + "</b><span>" + marca(m[2], k) + '</span><em>Guía ' + m[1] + "</em></a></li>";
  }
  function marca(t, k) {
    if (!k) return esc(t);
    var n = norm(t); if (n.length !== t.length) return esc(t);
    var i = n.indexOf(k); return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + k.length)) + "</mark>" + esc(t.slice(i + k.length));
  }
  function hallar(s) {
    var n = norm(s).trim(), out = [], i;
    if (!n) return out;
    var un = n.replace(/^(un|na|onu|id)\s*(?=\d)/, "");
    if (/^\d+$/.test(un)) { for (i = 0; i < D.M.length; i++) if (D.M[i][0].indexOf(un) === 0) out.push(i); return out; }
    var w = n.split(/\s+/);
    for (i = 0; i < D.A.length; i++) { var x = NM[D.A[i]]; if (w.every(function(p) { return x.indexOf(p) >= 0; })) out.push(D.A[i]); }
    return out.map(function(e, j) { return [NM[e].indexOf(n) === 0 ? 0 : (" " + NM[e]).indexOf(" " + n) >= 0 ? 1 : 2, j, e]; }).sort(function(a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function(e) { return e[2]; });
  }
  function textos() {
    if (idxTexto) return idxTexto;
    idxTexto = [];
    function mete(h, tit, ref) {
      h.replace(/<br>|<\/(p|li|h\d|dt|dd|td|th|div)>|<(ul|ol)[^>]*>/g, "\n").replace(/<[^>]+>/g, "").split("\n").forEach(function(l) {
        l = l.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
        if (l.length > 3) idxTexto.push([norm(l), l, tit, ref]);
      });
    }
    T.S.forEach(function(s) { mete(s.t + "<br>" + s.h, s.t, s.id); });
    T.G.forEach(function(g) { mete(g.t + "<br>" + g.h, "Guía " + g.n + ", " + g.t, "guia-" + g.n); });
    return idxTexto;
  }
  function buscar() {
    var v = q.value, n = norm(v).trim(), h = "";
    qx.hidden = !v; sin.classList.toggle("ab-q", !!n);
    q.classList.toggle("largo", v.length > 8); q.classList.toggle("xl", v.length > 16);
    if (!n) { res.innerHTML = ""; st.textContent = ""; return; }
    var m = hallar(v), num = /^\D{0,4}\d+$/.test(n), dig = n.replace(/\D/g, "");
    if (num && dig.length === 3 && GUI[dig]) h += '<h2>Guía naranja</h2><ul class="rs"><li class="or"><a href="#guia-' + dig + '"><b class="n">' + dig + "</b><span>" + esc(GUI[dig].t) + "</span></a></li></ul>";
    if (m.length) {
      h += "<h2>Materiales</h2><ul class=\"rs\">" + m.slice(0, 30).map(function(i) { return filaMat(i, num ? "" : n); }).join("") + "</ul>";
      if (m.length > 30) h += '<p><button type="button" class="bt2" id="mas">Mostrar los ' + m.length + " materiales</button></p>";
    }
    var tx = [], nt = 0;
    if (!num && n.length > 3) {
      textos().forEach(function(l) { if (l[0].indexOf(n) >= 0) { nt++; if (tx.length < 12 && tx.filter(function(e) { return e[3] === l[3]; }).length < 2) tx.push(l); } });
      if (tx.length) h += "<h2>En el texto de la guía</h2><ul class=\"rt\">" + tx.map(function(l) {
        var i = l[0].indexOf(n), a = Math.max(0, i - 60), t = l[1].slice(a, i + n.length + 90);
        return '<li><a href="#' + l[3] + '" data-r="' + esc(n) + '"><b>' + esc(l[2]) + "</b><span>" + (a ? "… " : "") + marca(t, n) + (a + t.length < l[1].length ? " …" : "") + "</span></a></li>";
      }).join("") + "</ul>";
    }
    res.innerHTML = h || '<p class="nada">No aparece en la guía. Revisa que el número tenga cuatro cifras o prueba con parte del nombre. Si no logras identificarlo, la guía indica usar la <a href="#guia-111">Guía 111</a>.</p>';
    st.textContent = m.length ? m.length + (m.length === 1 ? " material" : " materiales") : (h ? "" : "Sin resultados");
    var b = $("#mas"); if (b) b.addEventListener("click", function() { $$(".rs", res).pop().innerHTML = m.map(function(i) { return filaMat(i, num ? "" : n); }).join(""); b.parentNode.remove(); });
  }
  q.addEventListener("input", function() { if (/^[a-záéíóúñ]/i.test(q.value) && !q.classList.contains("nom")) modo("nom"); else if (/^\d/.test(q.value) && q.classList.contains("nom")) modo("num"); buscar(); });
  q.addEventListener("keydown", function(e) { if (e.key === "Enter") { var a = $("#res a"); if (a) location.hash = a.getAttribute("href"); } if (e.key === "Escape") { q.value = ""; buscar(); } });
  qx.addEventListener("click", function() { q.value = ""; buscar(); q.focus(); });
  res.addEventListener("click", function(e) { var a = e.target.closest("a[data-r]"); if (a) resaltar = a.dataset.r; });

  /* ---------- Guía naranja ---------- */
  function hoja(g, nivel) {
    var c = g.h.split(/(?=<h3>RESPUESTA DE EMERGENCIA<\/h3>)/), hh = "h" + (nivel || 1);
    var cuerpo = c.length > 1 ? '<div class="hj-c"><div class="hj-p">' + c[0] + '</div><div class="hj-p">' + c[1] + "</div></div>" : '<div class="hj-p">' + g.h + "</div>";
    return '<article class="hoja"><header><' + hh + '><span class="hj-n"><span>Guía</span> ' + g.n + "</span> <span>" + esc(g.t || "Intencionalmente dejada en blanco") + "</span></" + hh + "></header>" + cuerpo + '<p class="hj-pie">Páginas ' + g.p + " y " + (g.p + 1) + " de la guía</p></article>";
  }
  function vGuia(n) {
    var g = GUI[n], a = T.G[g.i - 1], b = T.G[g.i + 1], u = [];
    D.A.forEach(function(i) { if (D.M[i][1].slice(0, 3) === n) u.push(i); });
    return { t: "Guía " + n, c: "o", h: nota() + hoja(g) +
      (u.length ? '<details class="usa"><summary>Materiales que usan esta guía: ' + u.length + '</summary><ul class="rs">' + u.map(function(i) { return filaMat(i); }).join("") + "</ul></details>" : "") +
      paso(a && ["guia-" + a.n, "Guía " + a.n], b && ["guia-" + b.n, "Guía " + b.n]) };
  }
  function nota() { return '<p class="cl911">En Chile, Bomberos es el <a href="tel:132">132</a> y CITUC Químico el <a href="tel:+56222473600">+56 2 2247 3600</a>. Nota de esta página.</p>'; }
  function paso(a, b) {
    return '<nav class="paso" aria-label="Anterior y siguiente">' + (a ? '<a href="#' + a[0] + '"><small>Anterior</small>' + a[1] + "</a>" : "<span></span>") + (b ? '<a class="sg" href="#' + b[0] + '"><small>Siguiente</small>' + b[1] + "</a>" : "") + "</nav>";
  }

  /* ---------- Distancias ---------- */
  var kmi = function(k, m) { return "<b>" + k + " km</b> <small>(" + m + " mi)</small>"; };
  var mpi = function(m, p) { return "<b>" + m + " m</b> <small>(" + p + " pies)</small>"; };
  function t1Fila(g) {
    var P = g[1], G = g[2];
    return '<tr><th scope="row">' + g[0].map(function(n) { return '<span class="t1n"><a href="#un-' + n[0] + '">' + n[0] + "</a> " + gn(n[1]) + " <span>" + esc(n[2]) + "</span></span>"; }).join("") + "</th>" +
      '<td data-g="Derrame pequeño" data-l="Aislar a la redonda">' + mpi(P[0], P[1]) + '</td><td data-l="Proteger de día">' + kmi(P[2], P[3]) + '</td><td data-l="Proteger de noche">' + kmi(P[4], P[5]) + "</td>" +
      (G === 3 ? '<td class="c3" colspan="3" data-g="Derrame grande"><a href="#tabla-3">Consulte la Tabla 3</a></td>' :
        '<td data-g="Derrame grande" data-l="Aislar a la redonda">' + mpi(G[0], G[1]) + '</td><td data-l="Proteger de día">' + kmi(G[2], G[3]) + '</td><td data-l="Proteger de noche">' + kmi(G[4], G[5]) + "</td>") + "</tr>";
  }
  function t1Tabla(gs) {
    return '<div class="gt t1"><table><thead><tr><th rowspan="2" scope="col">Nro. ID, guía y nombre del material</th><th colspan="3" scope="colgroup">Derrames pequeños<br><small>(De un envase pequeño o una fuga pequeña de un envase grande)</small></th><th colspan="3" scope="colgroup">Derrames grandes<br><small>(De un envase grande o de muchos envases pequeños)</small></th></tr><tr>' +
      ['Primero aislar a la redonda', 'Luego proteger de día', 'Luego proteger de noche', 'Primero aislar a la redonda', 'Luego proteger de día', 'Luego proteger de noche'].map(function(x) { return '<th scope="col">' + x + "</th>"; }).join("") + "</tr></thead><tbody>" + gs.map(t1Fila).join("") + "</tbody></table></div>";
  }
  function t3Html(g) {
    var o = [], V = ["viento leve", "viento moderado", "viento fuerte"];
    return '<div class="gt t3"><table><caption>' + esc(g.n.join(" y ")) + '</caption><thead><tr><th rowspan="2" scope="col">Contenedor de transporte</th><th rowspan="2" scope="col">Primero aislar a la redonda</th><th colspan="3" scope="colgroup">Luego proteger de día</th><th colspan="3" scope="colgroup">Luego proteger de noche</th></tr><tr>' +
      [0, 1].map(function() { return '<th scope="col">Viento leve<br><small>(&lt; 6 mph = &lt; 10 km/h)</small></th><th scope="col">Viento moderado<br><small>(6 - 12 mph = 10 - 20 km/h)</small></th><th scope="col">Viento fuerte<br><small>(&gt; 12 mph = &gt; 20 km/h)</small></th>'; }).join("") + "</tr></thead><tbody>" +
      g.r.map(function(r) { var v = r[1], s = '<tr><th scope="row">' + r[0] + '</th><td data-l="Aislar a la redonda">' + mpi(v[0], v[1]) + "</td>"; for (var i = 0; i < 6; i++) s += '<td data-l="' + (i < 3 ? "Día, " : "Noche, ") + V[i % 3] + '">' + kmi(v[2 + i * 2], v[3 + i * 2]) + "</td>"; return s + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  var T3 = []; D.T3.forEach(function(x) { var u = T3[T3.length - 1]; if (u && !u.r.length) { u.n.push(x[0]); u.r = x[1]; } else T3.push({ n: [x[0]], r: x[1] }); });
  T3.forEach(function(g) { g.id = g.n.map(function(n) { return n.slice(2, 6); }); });
  function t2Fila(t) { return '<tr><th scope="row"><a href="#un-' + t[0] + '">' + t[0] + "</a> " + gn(t[1]) + "</th><td>" + esc(t[2]) + "</td><td class=\"gs\">" + t[3].map(function(f) { return '<span><b>' + sub(f) + "</b> " + GAS[f] + "</span>"; }).join("") + "</td></tr>"; }

  /* Dibujo a escala de la zona de aislamiento y la de acción protectora */
  function escala(v) {
    var r = +v[0] / 1000, dd = parseFloat(v[2]), mas = /\+/.test(v[2]);
    var W = 640, H = 380, mx = Math.max(r, .02), k = Math.min((W - 70) / (mx + Math.max(dd, mx)), (H - 60) / Math.max(dd, 2 * mx));
    var cx = 30 + mx * k, cy = H / 2 + 6, s = dd * k, R = Math.max(r * k, 3);
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" class="diagrama-escala" aria-label="Diagrama a escala: aislar ' + v[0] + " metros a la redonda y proteger " + v[2] + ' kilómetros en dirección del viento">' +
      '<rect class="zp" x="' + cx + '" y="' + (cy - s / 2) + '" width="' + s + '" height="' + s + '"/>' +
      '<circle class="za" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/><circle class="pt" cx="' + cx + '" cy="' + cy + '" r="4"/>' +
      '<path class="ej" d="M' + cx + " " + cy + "H" + (cx + s) + '"/><text x="' + Math.min(W - 12, cx + s - 10) + '" y="' + (cy - 12) + '" text-anchor="end">' + v[2] + " km" + (mas ? " o más" : "") + "</text>" +
      '<text class="rr" x="' + cx + '" y="' + Math.min(H - 6, cy + R + 24) + '" text-anchor="middle">' + v[0] + " m</text>" +
      '<g class="vt"><path d="M14 22h64m-14-9l14 9-14 9"/><text x="90" y="29">Viento</text></g></svg>';
  }

  /* ---------- Ficha de un material ---------- */
  function vUN(id) {
    var ms = UN[id], gs = [], ver = false, p = false;
    ms.forEach(function(i) { var m = D.M[i]; if (gs.indexOf(m[1]) < 0) gs.push(m[1]); if (m[3]) ver = true; if (/P$/.test(m[1])) p = true; });
    var t1 = D.T1.filter(function(g) { return g[0].some(function(n) { return n[0] === id; }); });
    var t2 = D.T2.filter(function(t) { return t[0] === id; }), t3 = T3.filter(function(g) { return g.id.indexOf(id) >= 0; });
    var h = '<header class="fm"><p class="placa fija" aria-hidden="true">' + id + '</p><div><h1><span class="vh">ONU ' + id + ": </span>" + (ms.length === 1 ? esc(D.M[ms[0]][2]) : ms.length + " materiales con el número " + id) + '</h1><ul class="nms">' + ms.map(function(i) { var m = D.M[i]; return "<li" + (m[3] ? ' class="ve"' : "") + "><span>" + (ms.length > 1 ? esc(m[2]) : "Usa la guía") + "</span> " + gn(m[1]) + "</li>"; }).join("") + "</ul>" +
      (p ? '<p class="pol"><b>Si el número de Guía tiene una “P” a su lado, el material puede sufrir una polimerización violenta.</b></p>' : "") + "</div></header>" + nota();
    if (t1.length) {
      h += '<section class="fz"><h2>¿El material está involucrado en un incendio?</h2><p>Está resaltado en verde, así que tiene distancias propias en la Tabla 1.</p><div class="sn" role="group" aria-label="¿Está en un incendio?"><button type="button" data-f="s" aria-pressed="false">Sí, hay fuego</button><button type="button" data-f="n" aria-pressed="false">No hay fuego</button></div><div id="fr" aria-live="polite"></div></section>';
      h += '<section class="ds" id="ds"><h2>Distancias de la Tabla 1</h2>' + (t1.length > 1 ? '<div class="sel"><label for="dn">Material exacto</label><select id="dn">' + t1.map(function(g, i) { return '<option value="' + i + '">' + esc(g[0].filter(function(n) { return n[0] === id; }).map(function(n) { return n[2]; }).join(" / ")) + "</option>"; }).join("") + "</select></div>" : "") +
        '<div class="ds-g"><div><div class="sg2" role="group" aria-label="Tamaño del derrame"><button type="button" data-t="1" aria-pressed="true">Derrame pequeño</button><button type="button" data-t="2" aria-pressed="false">Derrame grande</button></div><div class="sg2" role="group" aria-label="Hora"><button type="button" data-h="0" aria-pressed="true">De día</button><button type="button" data-h="1" aria-pressed="false">De noche</button></div><div id="dv" aria-live="polite"></div></div><div id="dd"></div></div>' +
        '<p class="ay">Derrame pequeño: 208 litros (55 galones EE.UU) o menos. Derrame grande: más de 208 litros. El dibujo está a escala y lo genera esta página con los valores de la tabla.</p></section>';
    }
    if (t2.length) h += '<section class="gt2"><h2>Si cae al agua: Tabla 2</h2><p>Este material reacciona con el agua y produce gases tóxicos. La lista de gases es solo informativa. No utilice agua como agente extintor.</p><div class="gt t2"><table><tbody>' + t2.map(t2Fila).join("") + "</tbody></table></div></section>";
    if (t3.length) h += '<section id="tb3"><h2>Derrames grandes: Tabla 3</h2><p>Distancias según el contenedor, la hora y el viento.</p>' + t3.map(t3Html).join("") + "</section>";
    var vis = []; gs.forEach(function(g) { var n = g.slice(0, 3); if (vis.indexOf(n) < 0) { vis.push(n); h += '<section class="fg">' + hoja(GUI[n], 2) + "</section>"; } });
    return { t: "ONU " + id, c: "k", h: h, f: function() { if (t1.length) distancias(id, t1, vis[0], !!t2.length); } };
  }
  function distancias(id, t1, guia, agua) {
    var e = { n: 0, t: 1, h: 0 };
    function pinta() {
      var g = t1[e.n], v = g[e.t], out = $("#dv"), dib = $("#dd");
      if (v === 3) { out.innerHTML = '<p>Para derrames grandes de este material la guía dice: <a href="#tabla-3">Consulte la Tabla 3</a>. Está completa más abajo en esta ficha.</p>'; dib.innerHTML = ""; return; }
      var x = e.h ? 4 : 2;
      out.innerHTML = '<dl class="dist"><div><dt>Primero, aislar a la redonda</dt><dd>' + mpi(v[0], v[1]) + '</dd></div><div><dt>Luego, proteger a las personas en la dirección del viento</dt><dd>' + kmi(v[x], v[x + 1]) + "</dd></div></dl>" + (/\+/.test(v[x]) ? '<p class="ay">"+" Significa que la distancia puede ser mayor en ciertas condiciones atmosféricas.</p>' : "");
      dib.innerHTML = escala([v[0], v[1], v[x], v[x + 1]]);
    }
    $("#ds").addEventListener("click", function(ev) {
      var b = ev.target.closest("button"); if (!b) return;
      $$("button", b.parentNode).forEach(function(o) { o.setAttribute("aria-pressed", String(o === b)); });
      if (b.dataset.t) e.t = +b.dataset.t; if (b.dataset.h) e.h = +b.dataset.h; pinta();
    });
    var s = $("#dn"); if (s) s.addEventListener("change", function() { e.n = +s.value; pinta(); });
    var ev = GUI[guia].h.match(/<h4>EVACUACIÓN<\/h4>([\s\S]*?)(?=<h[34]>|$)/);
    $(".fz .sn").addEventListener("click", function(x) {
      var b = x.target.closest("button"); if (!b) return;
      $$("button", b.parentNode).forEach(function(o) { o.setAttribute("aria-pressed", String(o === b)); });
      $("#fr").innerHTML = (b.dataset.f === "s" ? '<p class="r-o"><b>UTILICE la Guía Naranja para EVACUACIÓN, y luego</b></p>' + (ev ? '<div class="ev"><h3>Evacuación, Guía ' + guia + "</h3>" + ev[1] + "</div>" : "") + '<p class="r-v">PROTEJA en dirección del viento de acuerdo con la TABLA 1 por la liberación de material residual</p>' :
        '<p class="r-v"><b>USE TABLA 1 para las Distancias de Aislamiento y Acciones de Protección, Y</b></p><p class="r-o">CONSULTE la Guía Naranja correspondiente</p>') +
        (agua ? '<p class="r-a">Si el material incluye la referencia <b>(cuando es derramado en agua)</b>, consulte la TABLA 2 para la lista de gases generados (sólo a modo de información), Y no utilice agua cómo agente extintor.</p>' : "");
    });
    pinta();
  }

  /* ---------- Listas largas ---------- */
  function filtro(id, eti, ej, extra) { return '<div class="filtro"><div><label for="' + id + '">' + eti + '</label><input id="' + id + '" autocomplete="off" spellcheck="false" placeholder="' + ej + '"></div>' + (extra || "") + "</div>"; }
  function lista(s) {
    var num = s.lista === "num", orden = num ? D.M.map(function(_, i) { return i; }) : D.A, saltos = [];
    var letra = function(i) { var m = D.M[i]; return num ? (m[0] ? m[0].charAt(0) + "000" : "") : norm(m[2]).replace(/^[^a-z]+/, "").replace(/^(n|o|m|p|t|terc|sec)-/, "").charAt(0).toUpperCase(); };
    /* Se salta donde la letra ya es la habitual: nombres como «n-Butil» van mezclados en el índice */
    var L = orden.map(letra), firme = function(k, j) { return L.slice(j, j + 5).filter(function(x) { return x === k; }).length > 3; };
    L.filter(function(k, j) { return k && L.indexOf(k) === j; }).sort().forEach(function(k) { var p = L.indexOf(k); for (var j = p; j < L.length; j++) if (L[j] === k && firme(k, j)) { p = j; break; } saltos.push([k, p]); });
    var h = '<details class="instr"><summary>Instrucciones de esta sección</summary><div>' + s.h + "</div></details>" +
      filtro("lf", num ? "Filtrar por número o nombre" : "Filtrar por nombre o número", num ? "1203" : "Gasolina", '<label class="chk"><input type="checkbox" id="lv"> Solo resaltados en verde</label>') +
      '<div class="saltos" role="group" aria-label="Saltar a">' + saltos.map(function(x) { return '<button type="button" data-j="' + x[1] + '">' + x[0] + "</button>"; }).join("") + '</div><p class="cta" id="lc" role="status"></p><div class="lst ' + s.lista + '" id="ll"></div>';
    function fila(i, j) {
      var m = D.M[i], n = '<b class="n">' + (m[0] || "sin ID") + "</b>", nm = "<span>" + esc(m[2]) + "</span>", g = "<em>" + m[1] + "</em>";
      return '<a id="f' + j + '" class="' + (m[3] ? "ve" : "") + '" href="' + (m[0] ? "#un-" + m[0] : "#guia-" + m[1].slice(0, 3)) + '">' + (num ? n + g + nm : nm + g + n) + "</a>";
    }
    return { h: h, f: function() {
      var f = $("#lf"), c = $("#lv"), l = $("#ll"), t;
      function pinta() {
        if (!l.isConnected) return;
        var hay = f.value.trim() ? {} : null; if (hay) hallar(f.value).forEach(function(i) { hay[i] = 1; });
        var r = [], n = 0, bl = "";
        orden.forEach(function(i, j) { if ((hay && !hay[i]) || (c.checked && !D.M[i][3])) return; bl += fila(i, j); n++; if (n % 80 === 0) { r.push(bl); bl = ""; } }); if (bl) r.push(bl);
        l.innerHTML = (n ? '<div class="lh" aria-hidden="true">' + (num ? "<b>Nro. ID</b><em>Guía</em><span>Nombre del material</span>" : "<span>Nombre del material</span><em>Guía</em><b>Nro. ID</b>") + "</div>" : '<p class="nada">Ningún material calza con ese filtro.</p>') + r.map(function(x) { return '<div class="bq">' + x + "</div>"; }).join("");
        $("#lc").textContent = n + " de " + orden.length + " entradas";
        $(".saltos").hidden = !!hay || c.checked;
      }
      f.addEventListener("input", function() { clearTimeout(t); t = setTimeout(pinta, 90); }); c.addEventListener("change", pinta);
      $(".saltos").addEventListener("click", function(e) { var b = e.target.closest("button"); if (!b) return; var a = $("#f" + b.dataset.j); a.scrollIntoView({ block: "start" }); a.scrollIntoView({ block: "start" }); a.focus({ preventScroll: true }); });
      pinta();
    } };
  }
  function tablaFiltrada(gs, dibuja, txt, eti, ej) {
    return { h: filtro("tf", eti, ej) + '<p class="cta" id="tc" role="status"></p><div id="tt"></div>', f: function() {
      var f = $("#tf"), t, N = gs.map(function(g) { return norm(txt(g)); });
      function pinta() { if (!f.isConnected) return; var w = norm(f.value).trim().split(/\s+/), r = gs.filter(function(_, i) { return w.every(function(p) { return N[i].indexOf(p) >= 0; }); }); $("#tt").innerHTML = r.length ? dibuja(r) : '<p class="nada">Ningún material de esta tabla calza con ese filtro.</p>'; $("#tc").textContent = r.length + " de " + gs.length + " entradas"; }
      f.addEventListener("input", function() { clearTimeout(t); t = setTimeout(pinta, 90); }); pinta();
    } };
  }

  /* ---------- Secciones ---------- */
  function vSec(id) {
    var s = SEC[id], x = { h: "" }, cuerpo = s.h;
    if (s.lista === "num" || s.lista === "nom") { x = lista(s); cuerpo = ""; }
    else if (s.lista === "guias") x.h = '<ul class="gl">' + T.G.map(function(g) { return '<li><a href="#guia-' + g.n + '"><b>' + g.n + "</b><span>" + esc(g.t || "Intencionalmente dejada en blanco") + "</span></a></li>"; }).join("") + "</ul>";
    else if (s.lista === "t1") { x = tablaFiltrada(D.T1, t1Tabla, function(g) { return g[0].map(function(n) { return n.join(" "); }).join(" "); }, "Filtrar la Tabla 1", "Cloro o 1017"); x.h = "<h2>Tabla 1</h2>" + x.h + '<p class="ay">"+" Significa que la distancia puede ser mayor en ciertas condiciones atmosféricas.</p>'; }
    else if (s.lista === "t2") { x = tablaFiltrada(D.T2, function(r) { return '<div class="gt t2"><table><thead><tr><th scope="col">Nro. ID y guía</th><th scope="col">Nombre del material</th><th scope="col">Gases PTI producidos</th></tr></thead><tbody>' + r.map(t2Fila).join("") + "</tbody></table></div>"; }, function(t) { return t.slice(0, 3).join(" ") + " " + t[3].join(" ") + " " + t[3].map(function(f) { return GAS[f]; }).join(" "); }, "Filtrar la Tabla 2", "Silano o HCl"); x.h = "<h2>Tabla 2</h2>" + x.h + '<h3>Símbolos químicos de los gases PTI</h3><dl class="gd corta">' + Object.keys(GAS).map(function(k) { return "<div><dt>" + sub(k) + "</dt><dd>" + GAS[k] + "</dd></div>"; }).join("") + "</dl>"; }
    else if (s.lista === "t3") x.h = "<h2>Tabla 3</h2>" + T3.map(t3Html).join("") + '<p class="ay">"+" Significa que la distancia puede ser mayor en ciertas condiciones atmosféricas.</p>';
    if (s.lista === "t1" || s.lista === "t2") cuerpo = '<details class="instr"><summary>Cómo usar esta tabla</summary><div>' + cuerpo + "</div></details>";
    var a = T.S[s.i - 1], b = T.S[s.i + 1];
    return { t: s.t, c: s.c, h: '<header class="cb ' + s.c + '"><h1>' + s.t + "</h1><p>" + pag(s.p) + '</p></header><div class="gc s-' + id + '">' + cuerpo + x.h + "</div>" + paso(a && [a.id, a.t], b && [b.id, b.t]), f: function() { if (x.f) x.f(); activa(id); } };
  }
  function activa(id) {
    /* Índice lateral en pantallas anchas, para secciones con varios subtítulos */
    var gc = $(".gc", vista), tt = $$("h2,h3,h4", gc);
    if (tt.length > 2 && ["clases", "remolques", "ferrocarril", "sga"].indexOf(id) < 0) {
      var nv = document.createElement("nav"); nv.className = "aqui"; nv.setAttribute("aria-label", "En esta sección");
      nv.innerHTML = "<p>En esta sección</p>" + tt.slice(0, 18).map(function(h, i) { return '<button type="button" data-i="' + i + '">' + esc(h.textContent) + "</button>"; }).join("");
      nv.addEventListener("click", function(e) { var b = e.target.closest("button"); if (b) { var h = tt[+b.dataset.i], d = h.closest("details"); if (d) d.open = true; h.scrollIntoView({ block: "start" }); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } });
      gc.classList.add("con-aqui"); gc.parentNode.insertBefore(nv, gc);
    }
    /* En teléfono, las tablas anchas se leen como fichas con el nombre de cada columna */
    if (id === "terrorismo") $$(".gt table", vista).forEach(function(t) {
      var c = $$("thead th", t).map(function(h) { return h.firstChild.textContent; });
      t.parentNode.classList.add("fichas");
      $$("tbody tr", t).forEach(function(f) { $$("td", f).forEach(function(d, i) { d.setAttribute("data-l", c[i + 1] || ""); }); });
    });
    if (id === "como-usar") flujo();
    if (id === "telefonos-locales") telefonos();
    [["fnip", "nip"], ["fglo", "glo"]].forEach(function(p) {
      var f = $("#" + p[0]), c = $("#" + p[1]); if (!f) return;
      var d = $$("dl > div", c), aviso = document.createElement("p"); aviso.className = "nada"; aviso.hidden = true; aviso.textContent = "Nada calza con esa búsqueda."; c.appendChild(aviso);
      f.addEventListener("input", function() { var n = norm(f.value).trim(), v = 0; d.forEach(function(e) { var ok = p[0] === "fnip" ? norm($("dt", e).textContent).indexOf(n) === 0 : norm($("dt", e).textContent).indexOf(n) >= 0 || (n.length > 3 && norm(e.textContent).indexOf(n) >= 0); e.hidden = !ok; if (ok) v++; }); aviso.hidden = !!v; });
    });
  }

  /* ---------- Diagrama de flujo paso a paso ---------- */
  function flujo() {
    var c = $("#flujo"), hist = [];
    var P = {
      1: ["¿Usted vé una placa/cartel o etiqueta de un explosivo?", "exp", 2], 2: ["¿Usted conoce el número de identificación?", "am", 3], 3: ["¿Usted conoce el nombre del material?", "az", 4],
      4: ["¿Usted vé una placa/cartel o etiqueta?", "pl", 5], 5: ["¿Usted vé un remolque o carro tanque de ferrocarril?", "re", "g111"]
    };
    var vol = '<p class="nt">Vuelva a utilizar el diagrama de flujo cuando pueda identificar el nombre del material o el número de identificación</p>';
    var luego = "<p>Determine el Número de Guía. La ficha del material avisa si el número lleva una “P”, si está resaltado en verde y qué hacer según haya o no fuego.</p>";
    var F = {
      exp: '<div class="r-o"><p><b>Para las Divisiones 1.1, 1.2, 1.3 y 1.5: <a href="#guia-112">Use la GUÍA 112</a></b></p><p><b>Para las Divisiones 1.4 y 1.6: <a href="#guia-114">Use la GUÍA 114</a></b></p></div>',
      am: '<div class="r-y"><p><b>Busque el número de identificación en las Páginas Amarillas</b></p></div>' + luego + '<p><a class="bt" href="#amarilla">Abrir las amarillas</a></p>',
      az: '<div class="r-z"><p><b>Busque el nombre del material en las Páginas Azules</b></p></div>' + luego + '<p><a class="bt" href="#azul">Abrir las azules</a></p>',
      pl: '<div class="nt0"><p><b>Diríjase a las Páginas 8-9</b></p></div><p><a class="bt" href="#carteles">Ver los carteles</a></p>' + vol,
      re: '<div class="nt0"><p><b>Diríjase a las Páginas 10-15</b></p></div><p class="dosb"><a class="bt" href="#remolques">Ver remolques</a> <a class="bt" href="#ferrocarril">Ver carros de ferrocarril</a></p>' + vol,
      g111: '<div class="r-o"><p><b><a href="#guia-111">Use GUÍA 111</a></b></p></div>' + vol
    };
    function pinta(k, foco) {
      var q = P[k];
      c.innerHTML = (q ? '<p class="fq" tabindex="-1">' + q[0] + '</p><div class="sn"><button type="button" data-k="' + q[1] + '">Sí</button><button type="button" data-k="' + q[2] + '">No</button></div>' : '<div class="ff" tabindex="-1">' + F[k] + "</div>") + (hist.length ? '<p><button type="button" class="bt2" data-k="atras">Volver a la pregunta anterior</button></p>' : "");
      if (foco) $(".fq,.ff", c).focus({ preventScroll: true });
    }
    var act = 1;
    c.addEventListener("click", function(e) { var b = e.target.closest("button"); if (!b) return; var k = b.dataset.k; if (k === "atras") act = hist.pop(); else { hist.push(act); act = P[k] ? +k : k; } pinta(act, true); });
    pinta(1);
  }

  /* ---------- Teléfonos locales (se guardan solo en este equipo) ---------- */
  function telefonos() {
    var c = $("#telloc"), K = "cbpm-gre-tel", d = {};
    try { d = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
    c.innerHTML = ["CONTRATISTAS EN MATERIALES PELIGROSOS / MERCANCÍAS PELIGROSAS", "COMPAÑÍAS DE FERROCARRIL", "AGENCIAS FEDERALES / ESTATALES / PROVINCIALES", "OTROS"].map(function(t, i) { return '<div class="tl"><label for="tl' + i + '">' + t + '</label><textarea id="tl' + i + '" rows="4">' + esc(d[i] || "") + "</textarea></div>"; }).join("") + '<p class="ay" id="tlm" role="status">Lo que escribas queda guardado solo en este equipo y navegador.</p>';
    c.addEventListener("input", function(e) { d[e.target.id.slice(2)] = e.target.value; try { localStorage.setItem(K, JSON.stringify(d)); $("#tlm").textContent = "Guardado en este equipo."; } catch (x) { $("#tlm").textContent = "Este navegador no permite guardar. Anota los números en otro lugar."; } });
  }

  /* ---------- Práctica ---------- */
  function vPrac() {
    var az = function(a) { return a[Math.floor(Math.random() * a.length)]; };
    var mez = function(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var unico = D.M.filter(function(m) { return m[0] && UN[m[0]].length === 1 && m[2].length < 60; });
    var t1u = D.T1.filter(function(g) { return g[0].length === 1 && g[2] !== 3 && g[0][0][2].length < 60; });
    var t1x = t1u.filter(function(g) { return t1u.filter(function(o) { return o[0][0][0] === g[0][0][0]; }).length === 1; });
    var gu = T.G.filter(function(g) { return g.t; }).map(function(g) { return g.n; });
    function ops(ok, f) { var o = [ok], n = 0; while (o.length < 4 && n++ < 400) { var x = f(); if (o.indexOf(x) < 0) o.push(x); } return mez(o); }
    function preg(k) {
      var m, g, ok;
      if (k === 0) { m = az(unico); ok = m[1].slice(0, 3); return { q: "En la placa se lee " + m[0] + ". ¿Qué guía naranja corresponde?", ok: ok, o: ops(ok, function() { return az(gu); }), e: m[0] + " es " + m[2] + ". Guía " + m[1] + ".", l: "#un-" + m[0] }; }
      if (k === 1) { m = az(unico); ok = m[0]; return { q: "¿Cuál es el número de identificación de «" + m[2] + "»?", ok: ok, o: ops(ok, function() { return az(unico)[0]; }), e: "Se busca por nombre en la sección azul: " + m[0] + ", Guía " + m[1] + ".", l: "#un-" + m[0] }; }
      if (k === 2) { g = az(t1x); m = g[0][0]; ok = g[2][0] + " m"; return { q: "Derrame grande de " + m[2] + " (" + m[0] + "), sin fuego. ¿Cuánto se aísla primero a la redonda?", ok: ok, o: ops(ok, function() { return az(t1u)[2][0] + " m"; }), e: "Tabla 1, derrames grandes: " + g[2][0] + " metros (" + g[2][1] + " pies).", l: "#un-" + m[0] }; }
      if (k === 3) { g = az(t1x); m = g[0][0]; ok = g[1][4] + " km"; return { q: "Derrame pequeño de " + m[2] + " (" + m[0] + "), de noche. ¿Qué distancia se protege en la dirección del viento?", ok: ok, o: ops(ok, function() { return az(t1u)[1][4] + " km"; }), e: "Tabla 1, derrames pequeños, noche: " + g[1][4] + " km (" + g[1][5] + " mi).", l: "#un-" + m[0] }; }
      if (k === 4) { m = az(unico); ok = m[3] ? "Sí" : "No"; return { q: "Según el índice, ¿" + m[2] + " (" + m[0] + ") está resaltado en verde?", ok: ok, o: ["Sí", "No"], e: m[3] ? "Está en verde: se usa la Tabla 1 junto con la Guía " + m[1] + "." : "No está en verde: se usa directamente la Guía " + m[1] + ".", l: "#un-" + m[0] }; }
      ok = az(gu); return { q: "¿Cuál es el título de la Guía " + ok + "?", ok: GUI[ok].t, o: ops(GUI[ok].t, function() { return GUI[az(gu)].t; }), e: "Guía " + ok + ": " + GUI[ok].t + ".", l: "#guia-" + ok };
    }
    return { t: "Practica con la guía", c: "k", h: '<div class="gc pr"><h1>Practica con la guía</h1><p>Usa la guía mientras respondes, igual que en una emergencia. Las preguntas las arma esta página con datos de la GRE 2024.</p><div id="pq"></div></div>', f: function() {
      var L = mez([0, 1, 2, 3, 4, 5, 0, 2]).map(preg), n = 0, b = 0, c = $("#pq");
      function pinta(foco) {
        if (n === L.length) {
          var p = b / L.length, nt = p < .6 ? 1 + 3 * p / .6 : 4 + 3 * (p - .6) / .4;
          c.innerHTML = '<div class="fin" tabindex="-1"><p class="nota-g">' + nt.toFixed(1).replace(".", ",") + "</p><p>" + b + " de " + L.length + " correctas. Nota de 1,0 a 7,0 con 60 % de exigencia.</p><p><button type=\"button\" class=\"bt\">Otras ocho preguntas</button></p></div>";
          $("button", c).addEventListener("click", function() { L = mez([0, 1, 2, 3, 4, 5, 1, 3]).map(preg); n = b = 0; pinta(true); }); $(".fin", c).focus({ preventScroll: true }); return;
        }
        var x = L[n];
        c.innerHTML = '<p class="cta">Pregunta ' + (n + 1) + " de " + L.length + '</p><p class="fq" tabindex="-1">' + esc(x.q) + '</p><div class="op">' + x.o.map(function(o) { return '<button type="button">' + esc(o) + "</button>"; }).join("") + '</div><div class="rp" role="status"></div>';
        $(".op", c).addEventListener("click", function(e) {
          var u = e.target.closest("button"); if (!u || u.disabled) return; var ok = u.textContent === x.ok; if (ok) b++;
          $$(".op button", c).forEach(function(o) { o.disabled = true; if (o.textContent === x.ok) o.className = "ok"; else if (o === u) o.className = "mal"; });
          $(".rp", c).innerHTML = "<p><b>" + (ok ? "Correcto." : "No. La respuesta es " + esc(x.ok) + ".") + "</b> " + esc(x.e) + ' <a href="' + x.l + '" target="_blank" rel="noopener">Verlo en la guía</a></p><p><button type="button" class="bt">' + (n + 1 < L.length ? "Siguiente pregunta" : "Ver mi nota") + "</button></p>";
          $(".rp button", c).addEventListener("click", function() { n++; pinta(true); });
        });
        if (foco) $(".fq", c).focus({ preventScroll: true });
      }
      pinta();
    } };
  }
  function vBlancas() { return { t: "Páginas blancas", c: "b", h: '<header class="cb b"><h1>Páginas blancas</h1><p>Al comienzo y al final de la guía</p></header><div class="libro solo">' + grupos().filter(function(g) { return g.c === "b"; }).map(function(g, i) { return '<section class="lb b"><h2>' + (i ? "Al final" : "Al comienzo") + "</h2>" + listaSec(g) + "</section>"; }).join("") + "</div>" }; }

  /* ---------- Navegación ---------- */
  var pos = {}, previo = null, atras = false, pila = [], actual = "";
  /* Volver: a la vista anterior de la guía; desde la portada, a los temas de estudio */
  function volver(dentro) {
    var u = pila[pila.length - 1], a = $("#volver"), b = $("#atras");
    var txt = !dentro ? "Todos los temas" : u ? "Volver a " + u[1] : "Volver a la portada";
    a.querySelector("span").textContent = txt; b.setAttribute("aria-label", dentro ? txt : "Volver a todos los temas");
    a.href = b.href = dentro ? "#" + (u ? u[0] : "inicio") : "estudio.html";
    $("#aportada").hidden = !dentro || !u || u[0] === "inicio";
  }
  [$("#volver"), $("#atras")].forEach(function(a) { a.addEventListener("click", function(e) { if (!inicio.hidden || !pila.length) return; e.preventDefault(); e.stopPropagation(); history.back(); }); });
  /* Al bajar, la flecha para volver sigue a la vista junto a los colores */
  if (window.IntersectionObserver) new IntersectionObserver(function(e) { document.body.classList.toggle("bajo", !e[0].isIntersecting); }, { rootMargin: "-48px 0px 0px" }).observe($(".volver"));
  /* En el teléfono, al escribir, la placa sube para dejar ver los resultados sobre el teclado */
  q.addEventListener("focus", function() { if (window.innerWidth < 900) setTimeout(function() { $("#tapa-b").scrollIntoView({ block: "start" }); }, 60); });
  window.addEventListener("popstate", function() { atras = true; });
  function ir() {
    var h = decodeURIComponent(location.hash.slice(1)) || "inicio", v = null, m;
    if (previo !== null) pos[previo] = window.scrollY;
    if ((m = /^un-(\d{4})$/.exec(h)) && UN[m[1]]) v = vUN(m[1]);
    else if ((m = /^guia-(\d{3})$/.exec(h)) && GUI[m[1]]) v = vGuia(m[1]);
    else if (SEC[h]) v = vSec(h);
    else if (h === "practica") v = vPrac(); else if (h === "blancas") v = vBlancas();
    else if (h === "contenido") return;
    if ((m = /^buscar=(.+)$/.exec(h))) { q.value = m[1]; modo(/^\d/.test(m[1]) ? "num" : "nom"); buscar(); }
    var c = v ? v.c : "k", primera = previo === null;
    var ult = pila[pila.length - 1];
    if (ult && ult[0] === h) pila.pop(); else if (!primera && previo !== h) pila.push([previo, actual]);
    actual = v ? v.t : "la portada"; volver(!!v);
    inicio.hidden = !!v; vista.hidden = !v; vista.innerHTML = v ? v.h : "";
    document.title = v ? v.t + ", " + TIT : TIT;
    $$(".canto a").forEach(function(a) { if (a.classList.contains(c)) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (v && v.f) v.f();
    if (resaltar && v) {
      var n = resaltar, e = $$("p,li,dt,dd,td,h2,h3,h4,h5", vista).filter(function(x) { return norm(x.textContent).indexOf(n) >= 0; }).pop(), t = $$("p,li,dt,dd,td,h2,h3,h4,h5", vista).filter(function(x) { return norm(x.textContent).indexOf(n) >= 0 && !x.querySelector("p,li"); })[0] || e;
      if (t) { var d = t.closest("details"); if (d) d.open = true; t.classList.add("hallado"); t.scrollIntoView({ block: "center" }); }
    } else if (!primera || v) window.scrollTo(0, atras ? pos[h] || 0 : 0);
    if (!primera && !atras) { var f = $("h1", v ? vista : inicio); if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); } }
    resaltar = ""; atras = false; previo = h;
  }
  document.addEventListener("click", function(e) { var a = e.target.closest('a[href^="#"]'); if (a) setTimeout(function() { atras = false; }, 0); if (a) enlace = true; }, true);
  var enlace = false;
  window.addEventListener("hashchange", function() { if (enlace) atras = false; enlace = false; ir(); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  ir();
})();
