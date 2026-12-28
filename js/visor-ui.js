/* Interfaz del visor 3D en las páginas de temas: lista de piezas, desarmar, ver por dentro, ver el agua y practicar. */
const $ = (i) => document.getElementById(i), box = $("g3"), info = $("g3i"), range = $("g3r"), M = JSON.parse($("d-g3").textContent), T = $("g3w") ? [...$("g3w").children] : [];
let D = M.m ? M.m[0] : M, P = D.p, list = [...$("g3l").querySelectorAll("button")];
const press = (b, on) => b && b.setAttribute("aria-pressed", on);
let v = null, sel = 0, quiz = null, turno = 0;
const say = (t, d) => { info.textContent = ""; const b = document.createElement("b"), p = document.createElement("p"); b.textContent = t; p.textContent = d; info.append(b, p); };
const intro = () => say("Toca una pieza", D.intro);
function mode(name) {
  const cut = name === "cut", flow = name === "flow";
  press($("g3c"), cut); press($("g3f"), flow); if ($("g3j")) $("g3j").hidden = !flow || (M.m && D.id !== "espuma"); if ($("g3k")) $("g3k").hidden = !flow;
  if (v) { v.cut(cut); v.flow(flow); if (!flow && $("g3n")) { $("g3n").value = 0; v.fog(0); } }
}
function explode(x) { range.value = x; $("g3x").textContent = x > 50 ? "Armar" : "Desarmar"; if (v) v.explode(x / 100); }
function select(n) {
  if (quiz) return answer(n);
  sel = n === sel ? 0 : n; list.forEach((b, i) => press(b, i + 1 === sel)); if (v) v.select(sel);
  if (sel) say(sel + ". " + P[sel - 1][0], P[sel - 1][1]); else intro();
}
function next() {
  if (quiz.i === quiz.q.length) { say(quiz.ok + " de " + quiz.q.length + " correctas", quiz.ok === quiz.q.length ? "Conoces bien las piezas." : "Repasa las piezas en la lista y vuelve a intentarlo."); stop(true); return; }
  quiz.wait = false; v.select(0); say("Toca: " + P[quiz.q[quiz.i] - 1][0], "Pieza " + (quiz.i + 1) + " de " + quiz.q.length + ". Llevas " + quiz.ok + " correctas.");
}
function answer(n) {
  if (!n || quiz.wait) return; const c = quiz.q[quiz.i], ok = n === c; quiz.wait = true; if (ok) quiz.ok++; v.select(c);
  say(ok ? "Correcto" : "Era la " + c, ok ? P[c - 1][1] : "Tocaste: " + P[n - 1][0] + ". La pieza " + c + " es: " + P[c - 1][0] + "."); quiz.i++; quiz.tm = setTimeout(next, ok ? 1500 : 3000);
}
function stop(keep) { clearTimeout(quiz.tm); quiz = null; sel = 0; box.classList.remove("quiz3"); $("g3q").textContent = "Practicar"; press($("g3q"), false); if (v) v.select(0); if (!keep) intro(); }
/* Páginas con varios equipos: cada botón cambia el modelo, la lista de piezas y los textos */
function change(k) {
  if (quiz) stop(); D = M.m[k]; P = D.p; sel = 0; turno++; if (v) { v.destroy(); v = null; window.visor3d = null; } box.dataset.id = D.id; box.classList.remove("on"); press($("g3s"), false); press($("g3c"), false); if ($("g3c")) $("g3c").hidden = !D.cut; press($("g3f"), false); $("g3k").hidden = true;
  T.forEach((b, i) => press(b, i === k)); const c = $("g3v").querySelector("canvas"), n = c.cloneNode(false), im = $("g3v").querySelector("img"); n.setAttribute("aria-label", "Modelo 3D de " + D.nom + ". Las piezas también se pueden elegir en la lista."); c.replaceWith(n); $("g3v").querySelector(".g3-tags").textContent = "";
  im.src = D.im; im.alt = D.alt; var mm = document.querySelector(".g3-view .mm"); if (mm) mm.textContent = D.mm; $("g3m").textContent = "Cargando el modelo 3D…"; $("g3u").textContent = D.src; range.value = 0; $("g3x").textContent = "Desarmar"; range.setAttribute("aria-label", "Desarmar " + D.nom);
  $("g3l").textContent = ""; list = P.map((p, i) => { const li = document.createElement("li"), b = document.createElement("button"), t = document.createElement("b"); b.type = "button"; press(b, false); t.textContent = i + 1; b.append(t, p[0]); b.onclick = () => select(i + 1); li.append(b); $("g3l").append(li); return b; });
  chips(); intro(); foto(false); load();
}
function chips() { if (!$("g3k")) return; $("g3k").textContent = ""; (D.ley || []).forEach((x) => { const s = document.createElement("span"); s.className = "c" + x; s.textContent = ["Agua", "Concentrado", "Premezcla", "Aire", "Espuma"][x]; $("g3k").append(s); }); }
T.forEach((b, i) => b.onclick = () => { if (M.m[i] !== D) change(i); }); chips();
range.oninput = () => { mode(""); explode(+range.value); };
$("g3x").onclick = () => { mode(""); explode(range.value > 50 ? 0 : 100); };
$("g3s").onclick = (e) => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; press(e.currentTarget, on); if (v) v.spin(on); };
$("g3a").onclick = () => v && v.zoom(1.3); $("g3b").onclick = () => v && v.zoom(1 / 1.3);
[["g3c", "cut"], ["g3f", "flow"]].forEach(([id, m]) => { const b = $(id); if (b) b.onclick = () => {
  if (quiz) stop(); const on = b.getAttribute("aria-pressed") !== "true"; if (sel) select(sel); if (on) explode(0); mode(on ? m : ""); if (on) say(...D[m]); else intro();
}; });
if ($("g3n")) $("g3n").oninput = (e) => v && v.fog(e.target.value / 100);
$("g3q").onclick = () => {
  if (quiz) return stop(); if (!v) return; if (sel) select(sel); mode(""); quiz = { q: P.map((_, i) => i + 1).sort(() => Math.random() - .5).slice(0, 8), i: 0, ok: 0 };
  box.classList.add("quiz3"); $("g3q").textContent = "Salir"; press($("g3q"), true); explode(100); next();
};
/* Barra bajo el equipo: elegir entre el modelo 3D y la foto, y acercar o alejar */
let ft = null;
function foto(on) { box.classList.toggle("foto", on); if (ft) { press(ft[0], !on); press(ft[1], on); ft[1].textContent = D.gen ? "Imagen" : "Foto real"; } }
{
  const barra = document.createElement("div"), modo = document.createElement("div"); barra.className = "g3-barra"; modo.className = "g3-modo"; modo.setAttribute("role", "group"); modo.setAttribute("aria-label", "Qué mostrar");
  ft = ["Modelo 3D", "Foto real"].map((t, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = t; b.onclick = () => foto(!!i); modo.append(b); return b; });
  barra.append(modo, box.querySelector(".g3-zoom")); $("g3v").append(barra); foto(false);
  const vuelve = (e) => { if (!modo.contains(e.target) && !T.includes(e.target)) foto(false); };
  box.addEventListener("pointerdown", vuelve); box.addEventListener("click", vuelve); range.addEventListener("input", () => foto(false));
}
list.forEach((b, i) => b.onclick = () => select(i + 1)); intro();
async function load() {
  const t = turno;
  try { const n = await (await import("./visor3d.js?v=2027010100")).start($("g3v"), P.map((p) => p[0]), select, box.dataset.id); if (t !== turno) return n.destroy(); v = n; v.onspin = (b) => press($("g3s"), b); box.classList.add("on"); v.explode(range.value / 100); if (sel) v.select(sel); window.visor3d = v; }
  catch (e) { if (t === turno) $("g3m").textContent = "Este equipo no pudo mostrar el modelo 3D. Puedes usar la lista de piezas."; }
}
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: "700px" }).observe(box);
