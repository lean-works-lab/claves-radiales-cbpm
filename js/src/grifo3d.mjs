/* Visor 3D del grifo (lección 5 de Aprende). Se compila a js/grifo3d.js con:
   npx esbuild js/src/grifo3d.mjs --bundle --minify --format=esm --outfile=js/grifo3d.js   (requiere three@0.170.0) */
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, EquirectangularReflectionMapping, ACESFilmicToneMapping,
  MeshPhysicalMaterial, DirectionalLight, PCFSoftShadowMap, Raycaster, Vector2, Vector3, Color, DoubleSide, Box3
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

// Hacia dónde se separa cada pieza (x: derecha, y: arriba, z: hacia la boca)
const SEP = {
  1: [0, 2.75, 0], 2: [2.7, 2.3, 0], 3: [2.7, 3.9, 0], 4: [2.7, 3.45, 0], 5: [0, 1.95, 0], 6: [0, 1.95, 2.9], 7: [1.0, 1.95, .5],
  8: [0, 1.95, 1.5], 9: [0, 1.4, 0], 10: [.7, .75, 1.1], 11: [0, .1, 1.5], 12: [0, .95, 0], 13: [0, 0, 0], 14: [0, .62, 0], 15: [-3.2, 3.92, 0],
  16: [0, .55, 0], 17: [4.7, .1, 0], 18: [4.7, 1.5, 0], 19: [4.7, 2.7, 0], 20: [4.7, 3.95, 0], 21: [4.7, 5.3, 0]
};
// Las piezas chicas se ven más grandes al desarmar
const BIG = { 3: 2, 4: 2, 7: 3, 17: 1.9, 18: 1.7, 19: 3, 20: 1.5, 21: 1.5 };
// Dónde va el número: lado (1 derecha, -1 izquierda) y altura respecto del centro
const TAG = { 5: [1, .95], 7: [1, 0], 10: [-1, .25], 11: [-1, -.3], 12: [1, -.7], 16: [1, .1], 6: [-1, 0], 8: [-1, .75], 15: [-1, 0] };
const MAT = {
  y: { color: "#F3AF00", roughness: .42, clearcoat: .45, clearcoatRoughness: .35 },
  br: { color: "#C08A3A", roughness: .3, metalness: 1 }, ss: { color: "#C3C7CA", roughness: .26, metalness: 1 },
  ru: { color: "#1E1E20", roughness: .75 }, kk: { color: "#101010", roughness: .6 }, ga: { color: "#8F969B", roughness: .5, metalness: .85 }
};
// Desgaste sutil: variación de brillo y suciedad calculada en el propio material
function wear(m, k) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp=(modelMatrix*vec4(position,1.)).xyz*.0+position*" + k.toFixed(3) + ";");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vOp;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.27+n3(p*4.3)*.15+n3(p*9.)*.08;}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nfloat wn=fb(vOp*1.6);roughnessFactor=clamp(roughnessFactor+(fb(vOp*6.)-.5)*.5,.08,1.);diffuseColor.rgb*=1.-.38*smoothstep(.52,.8,wn);");
  };
}

export async function start(box, names, onPick) {
  const canvas = box.querySelector("canvas"), tags = box.querySelector(".g3-tags"), quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .5, 200);
  const base = new URL("../modelos/", import.meta.url).href;
  const [env, gl] = await Promise.all([new RGBELoader().loadAsync(base + "entorno.hdr"), new GLTFLoader().loadAsync(base + "grifo.glb")]);
  env.mapping = EquirectangularReflectionMapping;
  const pm = new PMREMGenerator(r); scene.environment = pm.fromEquirectangular(env).texture; env.dispose(); pm.dispose();
  const sun = new DirectionalLight("#FFF1DC", 2.6); sun.position.set(-9, 16, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 12, bottom: -10, near: 1, far: 50 }); scene.add(sun); sun.target.position.y = 4; scene.add(sun.target);

  const parts = {}, meshes = [];
  gl.scene.updateMatrixWorld(true);
  for (let n = 1; n <= 21; n++) {
    const o = gl.scene.getObjectByName("p" + String(n).padStart(2, "0")), bx = new Box3().setFromObject(o), c = bx.getCenter(new Vector3()), sz = bx.getSize(new Vector3());
    const p = parts[n] = { o, home: o.position.clone(), hs: o.scale.clone(), c, half: Math.max(sz.x, sz.z) / 2, len: sz.length(), sep: new Vector3(...SEP[n]), mats: [], a: 1 };
    const k = o.scale.x;
    o.traverse((m) => {
      if (!m.isMesh) return;
      const d = new MeshPhysicalMaterial({ side: DoubleSide, envMapIntensity: 1.15, ...MAT[m.material.name.split(".")[0]] });
      wear(d, k); m.material = d; p.mats.push(d); m.castShadow = m.receiveShadow = true; m.userData.n = n; meshes.push(m);
    });
    const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.onclick = () => onPick(n); tags.appendChild(b); p.tag = b;
  }
  scene.add(gl.scene);

  const s = { t: 0, tt: 0, yaw: .62, pitch: .16, zoom: 1, zt: 1, sel: 0, spin: false, plain: false };
  let W = 0, H = 0, dirty = true, raf = 0, last = 0; const v = new Vector3(), right = new Vector3(), hot = new Color("#FF4713");
  const ease = (x) => x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;
  function size() { W = box.clientWidth; H = box.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H, false); cam.aspect = W / H; ask(); }
  function ask() { dirty = true; if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let more = s.spin;
    if (Math.abs(s.tt - s.t) > .001) { s.t = quiet ? s.tt : s.t + (s.tt - s.t) * Math.min(1, dt * 5); more = true; } else s.t = s.tt;
    if (Math.abs(s.zt - s.zoom) > .004) { s.zoom = quiet ? s.zt : s.zoom + (s.zt - s.zoom) * Math.min(1, dt * 5); more = true; } else s.zoom = s.zt;
    if (s.spin) s.yaw += dt * .5;
    const e = ease(s.t);
    for (let n = 1; n <= 21; n++) {
      const p = parts[n]; const g = 1 + ((BIG[n] || 1) - 1) * e; p.o.scale.copy(p.hs).multiplyScalar(g); p.o.position.copy(p.home).sub(p.c).multiplyScalar(g).add(p.c).addScaledVector(p.sep, e); p.g = g;
      const want = s.sel && s.sel !== n ? .13 : 1; if (Math.abs(want - p.a) > .01) { p.a = quiet ? want : p.a + (want - p.a) * Math.min(1, dt * 9); more = true; } else p.a = want;
      for (const m of p.mats) { const tr = p.a < .99; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = p.a; m.depthWrite = !tr; m.emissive.copy(hot); m.emissiveIntensity = s.sel === n ? .16 : 0; }
      p.o.traverse((m) => { if (m.isMesh) m.castShadow = p.a > .5; });
    }
    const h = mix(13.6, 14.2, e), w = mix(5, 11.6, e), f = Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / 2 / f, w / 2 / f / cam.aspect) / s.zoom;
    v.set(mix(0, .75, e) * Math.cos(s.yaw), mix(2.45, 6.1, e), -mix(0, .75, e) * Math.sin(s.yaw));
    right.set(Math.cos(s.yaw), 0, -Math.sin(s.yaw));
    if (s.zoom > 1.05 && s.sel) v.lerp(parts[s.sel].c.clone().addScaledVector(parts[s.sel].sep, e), Math.min(1, (s.zoom - 1) * 1.2));
    cam.position.set(v.x + d * Math.sin(s.yaw) * Math.cos(s.pitch), v.y + d * Math.sin(s.pitch), v.z + d * Math.cos(s.yaw) * Math.cos(s.pitch)); cam.lookAt(v); cam.updateProjectionMatrix();
    r.render(scene, cam);
    const show = !s.plain && s.t > .75;
    for (let n = 1; n <= 21; n++) {
      const p = parts[n], on = s.sel ? s.sel === n : show, [side, up] = TAG[n] || [1, 0]; p.tag.style.display = on ? "" : "none"; p.tag.className = s.sel === n ? "on" : "";
      if (on) { p.tag.textContent = s.sel === n && !s.plain ? n + ". " + names[n - 1] : n; v.copy(p.c).addScaledVector(p.sep, e).addScaledVector(right, side * p.half * p.g * .92); v.y += up; v.project(cam); const half = p.tag.offsetWidth / 2 + 4; p.tag.style.transform = `translate(-50%,-50%) translate(${Math.max(half, Math.min(W - half, (v.x + 1) / 2 * W + side * (half - 2))).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; }
    }
    dirty = false; if (more) ask();
  }
  // Girar con un dedo (el desplazamiento vertical sigue moviendo la página) y acercar con dos
  const pts = new Map(), ray = new Raycaster(); let moved = 0, gap = 0;
  canvas.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); moved = 0; s.spin = false; api.onspin && api.onspin(false); });
  canvas.addEventListener("pointermove", (e) => {
    const q = pts.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) s.zoom = s.zt = Math.max(.8, Math.min(5, s.zoom * g / gap)); gap = g; }
    else { s.yaw -= dx * .009; s.pitch = Math.max(-.5, Math.min(1.2, s.pitch + dy * .006)); }
    ask();
  });
  const end = (e) => {
    const was = pts.delete(e.pointerId); gap = 0; if (!was || moved > 8 || e.type !== "pointerup") return;
    const b = canvas.getBoundingClientRect(); ray.setFromCamera(new Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam);
    const hit = ray.intersectObjects(meshes)[0]; onPick(hit ? hit.object.userData.n : 0);
  };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  new ResizeObserver(size).observe(box); size();
  const api = {
    explode(x) { s.tt = x; ask(); }, select(n) { s.sel = n; s.zt = n ? Math.max(1.15, Math.min(3, 5 / (parts[n].len * (s.tt > .5 ? BIG[n] || 1 : 1)))) : 1; ask(); }, spin(b) { s.spin = b; ask(); }, plain(b) { s.plain = b; ask(); },
    zoom(f) { s.zt = Math.max(.8, Math.min(5, s.zt * f)); ask(); }, turn(a, b) { s.yaw += a; s.pitch = Math.max(-.5, Math.min(1.2, s.pitch + b)); ask(); }, get state() { return { ...s }; }
  };
  return api;
}
