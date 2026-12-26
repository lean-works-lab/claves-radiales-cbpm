/* Funciones compartidas: tema claro u oscuro, crédito de imágenes, avisos breves y copia al portapapeles. */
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

  // Las imágenes "n-" son propias y están mejoradas con IA: se avisa al pie de cada página que las usa
  var footText = document.querySelector(".foot > div");
  if (footText && !document.querySelector(".credits") && document.querySelector('img[src*="img/estudio/n-"]')) {
    var aviso = document.createElement("p");
    aviso.className = "foot-img";
    aviso.textContent = "Parte de las imágenes de esta página viene de modelos 3D propios mejorados con inteligencia artificial (Gemini). Esas son referenciales, no fotografías.";
    footText.appendChild(aviso);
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

  window.CBPMUI = { showToast: showToast, copyText: copyText, esc: esc };
})();
