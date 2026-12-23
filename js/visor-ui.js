/* Interfaz del visor 3D en las páginas de temas: lista de piezas, desarmar, ver por dentro, ver el agua y practicar. */
const $ = (i) => document.getElementById(i), box = $("g3"), info = $("g3i"), range = $("g3r"), D = JSON.parse($("d-g3").textContent), P = D.p;
const list = [...$("g3l").querySelectorAll("button")], press = (b, on) => b && b.setAttribute("aria-pressed", on);
let v = null, sel = 0, quiz = null;
const say = (t, d) => { info.textContent = ""; const b = document.createElement("b"), p = document.createElement("p"); b.textContent = t; p.textContent = d; info.append(b, p); };
const intro = () => say("Toca una pieza", D.intro);
function mode(name) {
  const cut = name === "cut", flow = name === "flow";
  press($("g3c"), cut); press($("g3f"), flow); if ($("g3j")) $("g3j").hidden = !flow;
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
list.forEach((b, i) => b.onclick = () => select(i + 1)); intro();
async function load() {
  try { v = await (await import("./visor3d.js?v=20261223c")).start($("g3v"), P.map((p) => p[0]), select, box.dataset.id); v.onspin = (b) => press($("g3s"), b); box.classList.add("on"); v.explode(range.value / 100); if (sel) v.select(sel); window.visor3d = v; }
  catch (e) { $("g3m").textContent = "Este equipo no pudo mostrar el modelo 3D. Puedes usar la lista de piezas."; }
}
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: "700px" }).observe(box);
