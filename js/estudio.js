/* Temas de estudio: foto con herramientas, comparadores, cálculos, ordenar pasos y cuestionario. */
(function() {
  var $ = function(i) { return document.getElementById(i); };
  function data(id) { var e = $(id); return e ? JSON.parse(e.textContent) : null; }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* Foto: tocar una herramienta la identifica; «Practicar» pide encontrarlas */
  var T = data("d-tools");
  if (T) (function() {
    var info = $("pi"), btns = document.querySelectorAll(".pick-f button"), quiz = null, timer;
    function show(title, text, link, action) {
      info.textContent = ""; info.appendChild(el("b", title)); info.appendChild(el("p", text));
      var b = el("button", action || "Practicar", "btn pri"); b.type = "button"; b.onclick = quiz ? stop : start; info.appendChild(b);
      if (link) { var a = el("a", "Ver la ficha"); a.href = link; info.appendChild(a); }
    }
    function clear() { each(btns, function(b) { b.setAttribute("aria-pressed", "false"); b.classList.remove("ok", "no"); }); }
    function home() { show("Toca una herramienta", "Son siete: tres de corte, dos de golpe y dos de palanca."); }
    function start() { quiz = { q: shuffle([0, 1, 2, 3, 4, 5, 6]), i: 0, ok: 0 }; ask(); }
    function stop() { clearTimeout(timer); quiz = null; clear(); home(); }
    function ask() {
      clear(); quiz.wait = false;
      if (quiz.i === 7) { var n = quiz.ok; quiz = null; show(n + " de 7 correctas", n === 7 ? "Las reconoces todas." : "Repasa las fichas y vuelve a intentarlo.", "", "Repetir"); return; }
      show("Toca: " + T[quiz.q[quiz.i]].p, "Herramienta " + (quiz.i + 1) + " de 7. Llevas " + quiz.ok + " correctas.", "", "Salir");
    }
    each(btns, function(b, n) {
      b.onclick = function() {
        if (!quiz) { clear(); b.setAttribute("aria-pressed", "true"); show((n + 1) + ". " + T[n].n, T[n].d, "#h" + (n + 1)); return; }
        if (quiz.wait) return;
        var c = quiz.q[quiz.i], ok = n === c; quiz.wait = true; if (ok) quiz.ok++; else b.classList.add("no");
        btns[c].classList.add("ok"); show(ok ? "Correcto" : "Era la " + (c + 1), T[c].n + ". " + T[c].d, "", "Salir"); quiz.i++;
        timer = setTimeout(ask, ok ? 1700 : 3200);
      };
    });
    home();
  })();

  /* Mangueras: círculos a escala y lectura de datos */
  var H = data("d-hose");
  if (H) (function() {
    var circles = document.querySelectorAll(".dia g"), btns = document.querySelectorAll(".dn button");
    function set(i) {
      each(circles, function(c, k) { c.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      each(btns, function(c, k) { c.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      ["a", "l", "q", "s", "f", "u"].forEach(function(k) { $("m-" + k).textContent = H[i][k]; });
    }
    each(circles, function(c, i) { c.addEventListener("click", function() { set(i); }); });
    each(btns, function(c, i) { c.onclick = function() { set(i); }; });
    set(1);
  })();

  /* Presión en bomba: 100 PSI en el pitón más 24 PSI por cada 30 m */
  if ($("calc")) (function() {
    var n = 2;
    function draw() {
      var fr = 24 * n, t = 100 + fr;
      $("cn").textContent = n + (n === 1 ? " tira de 30 m" : " tiras de 30 m"); $("c-").disabled = n === 1; $("c+").disabled = n === 6;
      $("co").querySelector("b").textContent = t + " PSI";
      $("co").querySelector("span").textContent = "100 PSI en el pitón + " + fr + " PSI de fricción (" + n + " × 24) = " + t + " PSI, cerca de " + (t * 0.0689476).toFixed(1).replace(".", ",") + " bar en la salida del carro.";
    }
    $("c-").onclick = function() { n--; draw(); }; $("c+").onclick = function() { n++; draw(); }; draw();
  })();

  /* Videos: parten solos y sin sonido al verse en pantalla, salvo que el equipo pida menos movimiento o ahorro de datos */
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
  var ojo = !quieto && "IntersectionObserver" in window && new IntersectionObserver(function(es) {
    es.forEach(function(e) { var m = e.target; if (e.isIntersecting) { if (!m.dataset.no) { var r = m.play(); if (r) r.catch(function() {}); } } else if (!m.paused) { m.dataset.auto = 1; m.pause(); } });
  }, { threshold: .4 });
  function ver(m) {
    m.muted = true; if (!ojo) return;
    m.addEventListener("pause", function() { if (!m.dataset.auto) m.dataset.no = 1; delete m.dataset.auto; }); m.addEventListener("play", function() { delete m.dataset.no; }); ojo.observe(m);
  }
  each(document.querySelectorAll("video"), ver);

  /* Elegir una opción y ver su detalle (organigrama, instalaciones) */
  each(document.querySelectorAll("[data-ver]"), function(w) {
    var d = data(w.getAttribute("data-ver")), btns = w.querySelectorAll("button[data-i]"), out = w.querySelector(".ver-i");
    function set(i) {
      each(btns, function(b) { b.setAttribute("aria-pressed", +b.getAttribute("data-i") === i ? "true" : "false"); });
      out.textContent = ""; if (d[i].v) { var m = el("video"); m.controls = m.muted = m.loop = m.playsInline = true; m.preload = "none"; m.poster = d[i].v.replace("mp4", "webp"); m.src = d[i].v; m.setAttribute("aria-label", d[i].al || ""); out.appendChild(m); ver(m); } else if (d[i].im) { var g = el("img"); g.src = d[i].im; g.alt = d[i].al || ""; out.appendChild(g); } if (d[i].s) { var v = el("div", "", "esq"); v.innerHTML = d[i].s; out.appendChild(v); } if (d[i].mm) out.appendChild(el("span", d[i].mm, "mm")); out.appendChild(el("b", d[i].t)); if (d[i].r) out.appendChild(el("span", d[i].r));
      out.appendChild(el("p", d[i].d)); if (d[i].l) { var u = el("ul"); d[i].l.forEach(function(x) { u.appendChild(el("li", x)); }); out.appendChild(u); }
    }
    each(btns, function(b) { b.onclick = function() { set(+b.getAttribute("data-i")); }; }); set(0);
  });

  /* Cilindros: litros, presión y autonomía según lo que marca el manómetro */
  var C = data("d-cil");
  if (C) (function() {
    var k = 3, use = 40, r = $("cl-r"), num = function(x, n) { return x.toLocaleString("es-CL", { maximumFractionDigits: n || 0 }); };
    function draw() {
      var c = C[k], f = r.value / 100, l = c.l * f, psi = c.p * f, st;
      each($("cl-t").children, function(b, i) { b.setAttribute("aria-pressed", i === k ? "true" : "false"); });
      each($("cl-u").children, function(b) { b.setAttribute("aria-pressed", +b.value === use ? "true" : "false"); });
      $("cl-l").textContent = num(l) + " L"; $("cl-p").textContent = num(psi) + " PSI"; $("cl-b").textContent = "cerca de " + num(psi * 0.0689476) + " bar"; $("cl-c").textContent = "de " + num(c.l) + " L y " + num(c.p) + " PSI al estar lleno";
      $("cl-m").textContent = num(Math.floor(l / use)) + " min"; $("cl-v").textContent = f > .33 ? num(Math.floor((l - c.l * .33) / use)) + " min" : "0 min";
      $("cl-w").textContent = c.w; $("cl-n").textContent = "Aguja al " + r.value + " %";
      $("cl-a").setAttribute("transform", "rotate(" + (-120 + 240 * f).toFixed(1) + " 60 60)");
      st = f > .75 ? [2, "g", "Dos luces verdes: más de tres cuartos."] : f > .5 ? [1, "g", "Una luz verde: entre la mitad y tres cuartos."] : f > .33 ? [1, "a", "Luz amarilla que parpadea una vez por segundo: entre un tercio y la mitad."] : [1, "r", "Luz roja que parpadea rápido y Vibralert activo: abandona el área de inmediato."];
      each($("cl-h").children, function(x, i) { x.className = i < st[0] ? st[1] : ""; }); $("cl-s").textContent = st[2]; $("cil").classList.toggle("alarma", f <= .33);
    }
    C.forEach(function(c, i) { var b = el("button", c.n, "btn"); b.type = "button"; b.onclick = function() { k = i; draw(); }; $("cl-t").appendChild(b); });
    each($("cl-u").children, function(b) { b.onclick = function() { use = +b.value; draw(); }; });
    r.oninput = draw; draw();
  })();

  /* Puntal: carga de trabajo según el largo y los pasadores */
  var W = data("d-carga");
  if (W) (function() {
    var r = $("w-r"), two = false;
    function draw() {
      var x = W[r.value], k = two ? x[2] : x[1];
      $("w-l").textContent = x[0] + " cm de largo"; $("w-k").textContent = k.toLocaleString("es-CL") + " kg";
      $("w-n").textContent = x[1] === x[2] ? "A este largo, un segundo pasador no aumenta la carga." : two ? "Con doble pasador amarillo en cada unión y doble pasador en la base." : "Con un pasador en cada unión. Con pasadores dobles sube a " + x[2].toLocaleString("es-CL") + " kg.";
      each($("w-p").children, function(b, i) { b.setAttribute("aria-pressed", (i === 1) === two ? "true" : "false"); });
      $("w-b").style.width = (k / 8165 * 100).toFixed(1) + "%";
    }
    each($("w-p").children, function(b, i) { b.onclick = function() { two = i === 1; draw(); }; }); r.oninput = draw; draw();
  })();

  /* Espuma: agua y concentrado que se gastan */
  if ($("esp")) (function() {
    var q = 360, p = 3;
    function draw() {
      each($("e-q").children, function(b) { b.setAttribute("aria-pressed", +b.value === q ? "true" : "false"); }); each($("e-p").children, function(b) { b.setAttribute("aria-pressed", +b.value === p ? "true" : "false"); });
      var c = q * p / 100, t = 20 / c, m = Math.floor(t), s = Math.round((t - m) * 60); if (s === 60) { m++; s = 0; }
      $("e-o").querySelector("b").textContent = c.toFixed(1).replace(".", ",") + " L/min";
      $("e-o").querySelector("span").textContent = "de concentrado: " + q + " × " + p + " ÷ 100. Un bidón de 20 litros dura cerca de " + (m ? m + " min " : "") + s + " s. El resto, " + (q - c).toFixed(1).replace(".", ",") + " L/min, es agua.";
    }
    each($("e-q").children, function(b) { b.onclick = function() { q = +b.value; draw(); }; }); each($("e-p").children, function(b) { b.onclick = function() { p = +b.value; draw(); }; }); draw();
  })();

  /* Tipos de premezcladores: un esquema a la vez */
  each(document.querySelectorAll("[data-sis]"), function(w) {
    var b = w.querySelectorAll(".sis-b button"), p = w.querySelectorAll(".sis-p");
    each(b, function(x, i) { x.onclick = function() {
      each(b, function(y, k) { y.setAttribute("aria-pressed", k === i ? "true" : "false"); p[k].hidden = k !== i; });
      var v = w.querySelector(".sis-v"), t = v.getBoundingClientRect().top; if (t > innerHeight * .55 || t < 0) v.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }; });
  });

  /* Relación de expansión: de 2 a 1000 veces, en escala logarítmica */
  if ($("xp")) (function() {
    var r = $("x-r"), c = $("x-c"), g = c.getContext("2d"), pt = [], i, sd = 7, rnd = function() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (i = 0; i < 2600; i++) pt.push([rnd(), rnd(), .7 + rnd() * .6]);
    function draw() {
      var n = Math.round(2 * Math.pow(500, r.value / 100)), t = n <= 20 ? 0 : n <= 200 ? 1 : 2, f = r.value / 100, R = 5 + 34 * f * f, W = c.width, H = c.height, d = 1.55 * R, k = 0, x, y, q;
      n = n > 100 ? Math.round(n / 10) * 10 : n;
      $("x-o").querySelector("b").textContent = n + " a 1"; $("x-o").querySelector("span").textContent = ["Baja expansión", "Media expansión", "Alta expansión"][t] + ". Con 400 L/min de premezcla salen " + (n * 400).toLocaleString("es-CL") + " litros de espuma por minuto.";
      $("x-t").textContent = ["Burbujas chicas y mojadas: la espuma pesa, llega lejos y enfría.", "Burbujas medianas: más volumen y poco alcance. Tapa vapores y llena zanjas.", "Burbujas grandes y secas: casi puro aire. Llena recintos cerrados y el viento se la lleva."][t];
      g.fillStyle = "#1FAD9E"; g.fillRect(0, 0, W, H);
      for (y = 0; y < H + R * 1.5; y += d * .86) for (x = (Math.round(y / (d * .86)) % 2) * d / 2; x < W + R; x += d) {
        q = pt[k++ % pt.length]; var px = x + (q[0] - .5) * R * .5, py = y + (q[1] - .5) * R * .5, z = R * q[2] * (.8 + .22 * f);
        g.beginPath(); g.arc(px, py, z, 0, 7); g.fillStyle = "rgba(255,255,255," + (.86 - .3 * f) + ")"; g.fill(); g.lineWidth = 1 + (1 - f); g.strokeStyle = "rgba(21,95,88," + (.55 - .2 * f) + ")"; g.stroke();
        g.beginPath(); g.arc(px - z * .3, py - z * .32, z * .22, 0, 7); g.fillStyle = "rgba(255,255,255,.95)"; g.fill();
      }
    }
    r.oninput = draw; draw();
  })();

  /* Regla 30-30-30: cuántas de las tres condiciones se cumplen */
  if ($("t30")) (function() {
    var w = $("t30"), out = w.querySelector("output"), ids = ["t", "h", "v"], un = [" °C", " %", " km/h"];
    function draw() {
      var x = ids.map(function(k) { return +$("t-" + k).value; }), ok = [x[0] >= 30, x[1] < 30, x[2] > 30], n = ok.filter(Boolean).length;
      ids.forEach(function(k, i) { var b = w.querySelector('label[for="t-' + k + '"] b'); b.textContent = x[i] + un[i]; b.className = ok[i] ? "si" : ""; });
      out.querySelector("b").textContent = n + " de 3";
      out.querySelector("span").textContent = ["Ninguna condición crítica. Igual puede haber un incendio.", "Una condición crítica. El fuego se propaga con más facilidad.", "Dos condiciones críticas. Atento a cambios de viento.", "Las tres condiciones. El fuego puede avanzar muy rápido y lanzar focos secundarios."][n];
    }
    ids.forEach(function(k) { $("t-" + k).oninput = draw; }); draw();
  })();

  /* Ordenar pasos */
  var O = data("d-orden");
  if (O) (function() {
    var box = $("orden"), at, miss;
    function go() {
      at = 0; miss = 0; box.textContent = ""; var st = el("p", "Toca el paso 1.", "st"), ol = el("ol"), ops = el("div", "", "op"); st.setAttribute("role", "status"); box.appendChild(st); box.appendChild(ol); box.appendChild(ops);
      shuffle(O).forEach(function(t) {
        var b = el("button", t); b.type = "button"; b.onclick = function() {
          if (t !== O[at]) { miss++; b.className = "bad"; setTimeout(function() { b.className = ""; }, 700); st.textContent = "Ese todavía no. Busca el paso " + (at + 1) + "."; return; }
          ol.appendChild(el("li", t)); ops.removeChild(b); at++;
          if (at < O.length) { st.textContent = "Bien. Toca el paso " + (at + 1) + "."; return; }
          st.textContent = miss ? "Orden completo, con " + miss + (miss === 1 ? " error." : " errores.") : "Orden completo, sin errores."; var r = el("button", "Repetir", "btn pri"); r.type = "button"; r.onclick = go; box.appendChild(r);
        }; ops.appendChild(b);
      });
    }
    go();
  })();

  /* Cuestionario */
  var Q = data("d-quiz"), box = $("quiz");
  if (Q && box) (function() {
    var qs, i, ok;
    function go() { qs = shuffle(Q); i = 0; ok = 0; ask(); }
    function ask() {
      box.textContent = "";
      if (i === qs.length) {
        window.CBPMUI.resultado(ok, qs.length);
        box.appendChild(el("div", "Resultado", "st")); box.appendChild(el("div", ok + "/" + qs.length, "sc"));
        box.appendChild(el("p", ok === qs.length ? "Todas correctas." : "Repasa las fichas y vuelve a intentarlo.", "fb"));
        var r = el("button", "Repetir", "btn pri"); r.type = "button"; r.onclick = go; box.appendChild(r); return;
      }
      var q = qs[i], right = q.o[0], ops = el("div", "", "op"), fb = el("p", "", "fb"); fb.setAttribute("role", "status");
      box.appendChild(el("div", "Pregunta " + (i + 1) + " de " + qs.length, "st")); box.appendChild(el("h3", q.q));
      shuffle(q.o).forEach(function(t) {
        var b = el("button", t); b.type = "button";
        b.onclick = function() {
          each(ops.children, function(x) { x.disabled = true; if (x.textContent === right) x.className = "good"; });
          if (t === right) ok++; else b.className = "bad";
          fb.textContent = (t === right ? "Correcto. " : "La respuesta es: " + right + ". ") + (q.w || "");
          var nx = el("button", i === qs.length - 1 ? "Ver resultado" : "Siguiente", "btn pri"); nx.type = "button"; nx.onclick = function() { i++; ask(); }; box.appendChild(nx); nx.focus({ preventScroll: true });
        };
        ops.appendChild(b);
      });
      box.appendChild(ops); box.appendChild(fb);
    }
    go();
  })();
})();
