/* Funciones compartidas: tema claro u oscuro, avisos breves y copia al portapapeles. */
(function(){
  var root = document.documentElement;
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  var themeBtn = document.getElementById("th");
  function syncThemeColor() {
    var dark = isDark();
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#0B0A08" : "#15120F");
    if (themeBtn) {
      var label = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
      themeBtn.setAttribute("aria-label", label);
      themeBtn.setAttribute("title", label);
    }
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function() {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("cbpm-theme", next); } catch (e) {}
      syncThemeColor();
    });
  }
  syncThemeColor();
  // Si cambia el tema del sistema, actualizar la etiqueta del botón
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", syncThemeColor);
    else if (mq.addListener) mq.addListener(syncThemeColor);
  }

  var toast = document.getElementById("ts");
  var toastTimer = null;
  function showToast(html) {
    if (!toast) return;
    toast.innerHTML = html;
    toast.className = "toast on";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { toast.className = "toast"; }, 1700);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function(resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? resolve() : reject();
      } catch (err) { reject(err); }
    });
  }

  function esc(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }


  /* ---- Avance de estudio: se guarda solo en este equipo ---- */
  var pag = location.pathname.split("/").pop() || "./";
  function avance() { try { return JSON.parse(localStorage.getItem("cbpm-avance")) || {}; } catch (e) { return {}; } }
  function anota(fn) { var d = avance(); fn(d); try { localStorage.setItem("cbpm-avance", JSON.stringify(d)); } catch (e) {} }
  function resultado(ok, total) {
    anota(function(d) { var m = d[pag] && d[pag].m; if (!m || ok / total > m[0] / m[1]) d[pag] = { m: [ok, total] }; });
  }
  /* Dirección de una sección: la propia o una armada con su título */
  function idSeccion(s, usados) {
    if (s.id) return s.id;
    var b = s.querySelector("h2").textContent.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/).slice(0, 4).join("-"), id = b, n = 2;
    while (usados[id]) id = b + "-" + n++;
    usados[id] = 1; s.id = id; return id;
  }

  /* ---- Menú de secciones: queda a la vista mientras se lee ---- */
  (function menu() {
    var main = document.getElementById("contenido"); if (!main || document.body.classList.contains("gre-pag") || document.getElementById("bq")) return;
    var secs = Array.prototype.filter.call(main.querySelectorAll(".sec, .lesson"), function(s) { return s.querySelector("h2") && !s.querySelector(".temas"); });
    if (secs.length < 3) return;
    var usados = {}; secs.forEach(function(s) { idSeccion(s, usados); });
    var nav = main.querySelector(".ira");
    if (!nav) {
      nav = document.createElement("nav"); nav.className = "ira"; nav.setAttribute("aria-label", "En esta página");
      nav.innerHTML = secs.map(function(s) { return '<a href="#' + s.id + '">' + esc(s.getAttribute("data-t") || s.querySelector("h2").textContent) + "</a>"; }).join("");
      var ml = document.getElementById("mtoc"), pr = main.querySelector(".lead");
      if (ml) { nav.classList.add("movil"); ml.after(nav); } else if (pr) pr.after(nav); else main.prepend(nav);
    }
    nav.classList.add("fija");
    var links = nav.querySelectorAll("a"), act = null, espera = false;
    var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function mide() { root.style.setProperty("--ira-h", (nav.offsetHeight || 0) + "px"); borde(); }
    function borde() { nav.classList.toggle("mas", nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4); }
    function mira() {
      espera = false; var cur = null, alto = nav.offsetHeight + 60;
      for (var i = 0; i < links.length; i++) { var s = document.getElementById(links[i].getAttribute("href").slice(1)); if (s && s.getBoundingClientRect().top <= alto) cur = links[i]; }
      if (window.innerHeight + window.pageYOffset > root.scrollHeight - 4 && !cur) cur = links[links.length - 1];
      if (cur === act) return; act = cur;
      for (i = 0; i < links.length; i++) { if (links[i] === cur) links[i].setAttribute("aria-current", "true"); else links[i].removeAttribute("aria-current"); }
      if (!cur) return;
      nav.scrollTo({ left: cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2, behavior: quieto ? "auto" : "smooth" });
      anota(function(d) { d._u = { p: pag, h: cur.getAttribute("href").slice(1), s: cur.textContent }; });
    }
    window.addEventListener("scroll", function() { if (!espera) { espera = true; requestAnimationFrame(mira); } }, { passive: true });
    nav.addEventListener("scroll", borde, { passive: true });
    window.addEventListener("resize", mide);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mide);
    mide(); mira();
    /* Las direcciones armadas recién existen ahora: ir a la que pide el enlace */
    if (location.hash.length > 1) { var s = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (s) requestAnimationFrame(function() { s.scrollIntoView(); }); }
  })();

  /* ---- Copia sin señal ---- */
  if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost" && "serviceWorker" in navigator) {
    window.addEventListener("load", function() { navigator.serviceWorker.register("sw.js").catch(function() {}); });
  }
  window.addEventListener("offline", function() { showToast("Sin señal: ves la copia guardada en este equipo"); });

  window.CBPMUI = { showToast: showToast, copyText: copyText, esc: esc, avance: avance, resultado: resultado, idSeccion: idSeccion };
})();
