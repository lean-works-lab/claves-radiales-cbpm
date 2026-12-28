/* Visor 3D de los equipos (grifo, pitones, equipo de respiración y puntal). Se compila a js/visor3d.js con:
   npx esbuild js/src/visor3d.mjs --bundle --minify --format=esm --outfile=js/visor3d.js   (requiere three@0.170.0) */
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, EquirectangularReflectionMapping, NeutralToneMapping, Mesh, PlaneGeometry, ShadowMaterial,
  MeshPhysicalMaterial, DirectionalLight, PCFSoftShadowMap, PCFShadowMap, Raycaster, Vector2, Vector3, Color, DoubleSide, Box3, Plane, Points, BufferGeometry, BufferAttribute, ShaderMaterial, MeshBasicMaterial, TextureLoader, SRGBColorSpace
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

// Un registro por equipo. sep: cuánto se mueve cada pieza; at: a dónde va su centro al desarmar (x derecha, y arriba, z hacia quien mira).
// big: las piezas chicas se ven más grandes al desarmar. tag: lado del número (1 derecha, -1 izquierda) y altura respecto del centro.
// fit: alto, ancho y centro del encuadre [armado, desarmado].
const CFG = {
  grifo: { n: 21, fit: { h: [13.6, 14.2], w: [5, 11.6], y: [2.45, 6.1], x: [0, 0] }, yaw: .62, pitch: .16, sep: {
  1: [0, 2.75, 0], 2: [2.7, 2.3, 0], 3: [2.7, 3.9, 0], 4: [2.7, 3.45, 0], 5: [0, 1.95, 0], 6: [0, 1.95, 2.9], 7: [1.0, 1.95, .5],
  8: [0, 1.95, 1.5], 9: [0, 1.4, 0], 10: [.7, .75, 1.1], 11: [0, .1, 1.5], 12: [0, .95, 0], 13: [0, 0, 0], 14: [0, .62, 0], 15: [-3.2, 3.92, 0],
  16: [0, .55, 0], 17: [4.7, .1, 0], 18: [4.7, 1.5, 0], 19: [4.7, 2.7, 0], 20: [4.7, 3.95, 0], 21: [4.7, 5.3, 0]
},
    big: { 3: 2, 4: 2, 7: 3, 17: 1.9, 18: 1.7, 19: 3, 20: 1.5, 21: 1.5 }, tag: { 5: [1, .95], 7: [1, 0], 10: [-1, .25], 11: [-1, -.3], 12: [1, -.7], 16: [1, .1], 6: [-1, 0], 8: [-1, .75], 15: [-1, 0] } },
  turbojet: { n: 21, mov: 19, dx: .5, fit: { h: [13.4, 28], w: [14.2, 28], y: [-1.2, .1], x: [5.6, 0] }, yaw: .5, pitch: .2, axis: 1,
    at: { 1: [-10.6, 10], 2: [-7, 10], 3: [-3, 10], 4: [.6, 10], 5: [4.6, 10], 6: [9.4, 10], 7: [-9.6, 3.6], 8: [-3.2, 3.6], 9: [2.2, 2.6], 10: [6.2, 4], 11: [10, 4],
      12: [-9.2, -3.4], 13: [-4.4, -3.4], 14: [0, -3.4], 15: [4, -3.4], 16: [9, -3.4], 17: [-9.8, -9.2], 18: [-5.4, -9.2], 19: [-.4, -9.2], 20: [4.8, -9.2], 21: [9.6, -9.2] },
    big: { 1: 1.15, 3: 1.15, 5: 1.35, 6: 1.15, 10: 1.1, 15: 2.4, 17: 1.6, 4: 1.15 }, tag: { 9: [1, .6], 7: [1, -1.4] } },
  espuma: { n: 12, fit: { h: [9, 33], w: [38, 33], y: [0, .8], x: [15.5, 0] }, yaw: .45, pitch: .18, axis: 1,
    at: { 1: [-11.4, 12], 2: [-5.6, 12], 3: [-.4, 12], 4: [8.6, 12], 5: [-4.4, 5], 8: [10.4, 5], 6: [-8, -1.4], 7: [1.2, -1.4], 12: [9.4, -1.4], 9: [-9.6, -9], 10: [.4, -9], 11: [9.6, -9] },
    big: { 1: 1.35, 2: 1.35, 3: 1.7, 8: 1.4, 7: 1.7, 12: .85, 10: 1.1 }, tag: {} },
  era: { n: 25, v: "?v=4", blanda: true, vuelta: { 4: 2.7, 19: 3 }, luz: .004, foco: { 13: [-2.75, 4.1, 3.9, 6], 14: [3.6, 3.6, 4.6, 8], 16: [7.35, 1.75, 5.5, 4] }, fit: { h: [18.8, 38], w: [16.4, 28.5], y: [5.8, 5.7], x: [1.9, 0], z: 1.6 }, yaw: .42, pitch: .14,
    at: { 24: [-10.4, 20.6], 20: [-5, 20.6], 21: [.6, 20.6], 22: [6, 20.6], 23: [11, 20.6], 16: [-11, 15.4], 17: [-7.4, 15.4], 18: [-4, 15.4], 19: [-.2, 15.4], 4: [3.4, 15.4], 3: [6.6, 15.4], 2: [11, 15.4],
      1: [-11.4, 7.6], 6: [-5.7, 7.6], 7: [1.2, 7.8], 14: [7, 8.4], 13: [11.6, 8], 10: [-10.4, -1], 11: [-5.8, -1], 12: [-2, -1], 15: [1.8, -1], 8: [5.4, -1], 5: [10.4, -.6], 9: [-5.4, -6], 25: [6.6, -6] },
    big: { 22: 1.35, 16: 1.35, 17: 2.2, 18: 1.9, 19: 1.7, 4: 3.4, 3: 1.6, 2: 1.35, 11: 1.35, 12: 1.6, 15: 1.4, 8: 1.3, 14: .62, 13: .82, 23: .95, 25: .8 }, tag: {} },
  puntal: { n: 12, fit: { h: [24.5, 26.5], w: [21.5, 25.5], y: [10.2, 9], x: [4, 0] }, yaw: .5, pitch: .14,
    at: { 2: [-10, 15], 3: [-7, 15], 4: [-3.6, 15], 5: [0, 15], 11: [3.4, 15], 1: [8, 18.4], 6: [8, 12], 7: [-8.6, 5.4], 8: [-1, 5.4], 10: [6, 5.4], 9: [-3.6, 0], 12: [7, 0] },
    big: { 5: 1.2, 7: 1.5, 8: 1.35, 10: 1.8, 12: 1.6, 1: 1.3, 6: 1.2 }, tag: { 2: [1, 0], 3: [1, 0], 4: [1, 0], 11: [1, 0] } },
  eductor: { n: 14, fit: { h: [24, 31], w: [25, 29], y: [-2.6, -1.4], x: [10.4, 0] }, ff: { w: 32, x: 8.4 }, yaw: .4, pitch: .16,
    at: { 1: [-10.6, 9.6], 2: [-6, 9.6], 3: [-1.4, 9.6], 4: [4.2, 9.6], 5: [10, 9.6], 6: [-10.6, 2.2], 7: [-5.8, 2.2], 8: [-.4, 2.6], 9: [4.6, 2.2], 10: [9, 2.2], 11: [12.6, 2.2], 12: [-10.8, -4], 13: [-1.4, -6.4], 14: [9, -8] },
    big: { 1: 1.15, 3: 1.2, 6: 2.6, 7: 1.15, 9: 1.3, 11: 1.15, 12: 4, 10: 1.1 }, tag: {},
    flujo: [{ n: 1500, v: .3, p: [[-5, 0, 0, .8, 0], [1.6, 0, 0, .8, 0], [3.9, 0, 0, .28, 0], [5, 0, 0, .34, 2], [7.3, 0, 0, .4, 2], [10, 0, 0, .85, 2], [18, 0, 0, .95, 2]] },
      { n: 900, v: .2, p: [[21.6, -13, 0, .4, 1], [18.4, -2.3, 0, .5, 1], [17.6, .7, 0, .55, 1], [15.9, 3.3, 0, .55, 1], [13, 4.8, 0, .55, 1], [10, 5.25, 0, .55, 1], [7.9, 5.2, 0, .5, 1], [4.9, 5.2, 0, .3, 1], [4.9, 2.4, 0, .28, 1], [4.9, .4, 0, .25, 1]] }] },
  media: { n: 10, fit: { h: [15.5, 34], w: [37, 30], y: [.9, 1.2], x: [15.4, 0] }, ff: { w: 50, x: 22 }, yaw: .5, pitch: .18,
    at: { 1: [-11, 12.4], 2: [-5.6, 12.4], 3: [.4, 12.4], 5: [6, 12.4], 6: [11, 12.4], 4: [-9.4, 3], 7: [.2, 3.4], 10: [9.4, 3], 8: [-4, -8.6], 9: [10, -8.6] }, big: { 5: 1.5, 6: 1.5, 3: 1.05 }, tag: {},
    flujo: [{ n: 1700, v: .24, p: [[-6, 0, 0, .9, 2], [9, 0, 0, .8, 2], [11, 0, 0, .45, 2], [14, 0, 0, 2.4, 2], [18, 0, 0, 4.4, 4], [29, 0, 0, 4.7, 4, 2.6], [36, -.5, 0, 5, 4, 3.4], [44, -2.6, 0, 6, 4, 4.2]] },
      { n: 700, v: .22, aro: 1, p: [[5, 0, 0, 7.5, 3], [10.8, 0, 0, 4.7, 3], [14, 0, 0, 4, 3], [18, 0, 0, 4, 4], [29, 0, 0, 4.6, 4, 2.6], [36, -.5, 0, 5, 4, 3.4], [44, -2.6, 0, 6, 4, 4.2]] }] },
  alta: { n: 11, fit: { h: [23, 50], w: [21, 45], y: [-1.8, .2], x: [4, 0] }, ff: { w: 40, x: 10 }, gira: { 5: ["x", 9] }, yaw: -.9, pitch: .14, m: 1.6,
    at: { 8: [-14, 15.4], 5: [-3.4, 15.4], 4: [6.4, 15.4], 6: [15, 15.4], 9: [-11, .2], 7: [2.4, .2], 10: [13.6, 4.6], 2: [13.6, -3], 11: [-11, -14.6], 1: [3, -13.6], 3: [13, -13.6] }, big: { 10: 1.7, 2: 2.6, 6: 1.2, 1: 1.1 }, tag: {},
    flujo: [...[[1.75, 2.4], [1.75, -2.4], [-1.75, 2.4], [-1.75, -2.4]].map(([y, z]) => ({ n: 420, v: .24, p: [[3.75, -4.4, 9.5, .3, 0], [3.75, -4.4, 6, .3, 2], [3.75, -4.3, 1.4, .3, 2], [3.75, -1.6, 0, .3, 2], [3.4, 0, 0, .5, 2], [4.7, 0, 0, .3, 2], [4.9, y * .3, z * .9, .2, 2], [5, y, z, .15, 2], [8.1, y * 1.5, z * 1.3, 2.2, 2, 1.4], [8.8, y * 1.6, z * 1.4, 2.4, 4, 3], [15, y * 1.7, z * 1.5, 3, 4, 5], [23, y * 1.7 - 2.4, z * 1.6, 3.6, 4, 6]] })),
      { n: 260, v: .26, p: [[8.4, -11.2, 8.4, .3, 1], [6, -10, 7.5, .3, 1], [4.4, -7.4, 6.2, .3, 1], [3.75, -5.9, 5.7, .3, 1], [3.75, -4.6, 5.6, .25, 1]] },
      { n: 700, v: .3, p: [[-9, 0, 0, 7.6, 3, 1.4], [0, 0, 0, 6, 3, 1.4], [8, 0, 0, 6, 3, 1.4], [8.8, 0, 0, 6.2, 4, 3], [15, 0, 0, 6.6, 4, 5], [23, -2.4, 0, 7, 4, 6]] }] },
  casco: { n: 10, abajo: -1.4, fit: { h: [22.8, 45], w: [25, 43], y: [-2, -.6], x: [.8, 0] }, yaw: .55, pitch: .16, m: 1.2,
    at: { 1: [-9.5, 14.5], 4: [10.5, 14.5], 3: [-15.6, 3.6], 2: [-6.6, 4.4], 5: [10.5, 8], 10: [9.6, 2], 6: [-11.4, -5.4], 7: [-1, -5.4], 9: [11.6, -9.4], 8: [-4.8, -15.2] }, big: { 3: 1.2, 10: 1.1 }, tag: {} },
  bota: { n: 10, fit: { h: [22, 40], w: [18.5, 37], y: [9.6, 0], x: [7.4, 0] }, yaw: .5, pitch: .22, m: 1.2,
    at: { 1: [-9.6, 9.6], 6: [9.2, 9.8], 7: [-9.4, -9.4], 9: [3.6, -3], 10: [12, -3], 2: [4, -7.4], 4: [12.4, -7.4], 8: [8.6, -10.6], 3: [8.6, -13.4], 5: [8.6, -16.6] }, big: { 2: 1.25, 4: 1.25 }, tag: {} },
  capas: { n: 5, fit: { h: [17.4, 35], w: [18, 37], y: [7.2, .4], x: [0, 0] }, yaw: .4, pitch: .12, m: 1.2,
    at: { 1: [-12.4, 9], 2: [-.8, 9], 3: [11, 9], 4: [-7.4, -8.4], 5: [8, -8.4] }, big: {}, tag: {} },
  dosificador: { n: 13, fit: { h: [14.5, 31], w: [26.6, 32], y: [.7, 1.4], x: [-3.4, 0] }, ff: { w: 32, x: -3 }, gira: { 2: ["x", 5] }, yaw: .62, pitch: .3,
    at: { 1: [-8.5, 8.6], 2: [3.2, 9.4], 3: [11.2, 8.8], 4: [-12.4, .8], 5: [-7.6, .8], 8: [-2.4, .8], 12: [2.2, .8], 10: [6.4, .8], 6: [11, .8], 9: [-9.2, -7], 11: [.4, -7], 7: [7, -7], 13: [12, -7] }, big: { 1: .62, 2: .62, 3: .8, 6: 1.9, 8: 1.2, 9: .5, 11: .62, 12: 1.4, 10: 1.3 }, tag: {},
    flujo: [{ n: 1500, v: .26, p: [[5.2, 0, 10, .8, 0], [5.2, 0, 3.4, .8, 0], [5.2, 1.5, 0, .8, 0], [5.2, 0, -3.4, .8, 0], [5.2, 0, -4.4, .8, 2], [5.2, 0, -11, .9, 2]] },
      { n: 1000, v: .13, p: [[-15, -3.7, 0, .3, 1], [-15, -.2, 0, .24, 1], [-14.6, .75, 0, .24, 1], [-13.6, .7, 0, .24, 1], [-12.7, -.4, 0, .24, 1], [-12, -1.15, 0, .24, 1], [-10.1, -1.2, 0, .24, 1], [-7.3, -1.2, 0, .24, 1], [-5.9, -.6, 0, .5, 1], [-5.2, 1.5, -.6, .22, 1], [-5.2, 5.1, -.6, .22, 1], [-5.2, 5.2, -4.3, .22, 1], [5.1, 5.2, -4.35, .22, 1], [5.2, 1.2, -4.35, .22, 1]] }] }
};
// Sombra de piso ya calculada para cada modelo: lado del cuadro y centro. El lado da también la escala del equipo
const PISO = {
  era: [40, 1.6, 1.4],
  alta: [46.83, 4.8, 1.48],
  bota: [45.18, 7.34, 0.8],
  capas: [36.97, -0.1, 0.8],
  casco: [54.9, 1.53, 1.05],
  dosificador: [52.58, -3.9, 0.93],
  eductor: [52.83, 10.99, 0.93],
  espuma: [55.24, 15.6, 0.97],
  grifo: [22.9, 0.0, 0.57],
  media: [61.35, 15.31, 1.08],
  puntal: [46.68, 5.47, 0.82],
  turbojet: [29.44, 5.72, 0.52],
};
const VER = "4";
const TINTE = [[.16, .5, .82], [.95, .62, .1], [.12, .68, .62], [.93, .45, .12], [1, 1, 1]]; // agua, concentrado, premezcla, aire y espuma
const MAT = {
  y: { color: "#F3AF00", roughness: .42, clearcoat: .45, clearcoatRoughness: .35 },
  br: { color: "#C08A3A", roughness: .3, metalness: 1 }, ss: { color: "#C3C7CA", roughness: .26, metalness: 1 },
  ru: { color: "#1E1E20", roughness: .75 }, kk: { color: "#101010", roughness: .6 }, pr: { color: "#C4120F", roughness: .3, clearcoat: .7, clearcoatRoughness: .2 }, po: { color: "#B5121B", roughness: .28, metalness: .8 },
  cf: { color: "#5B6059", roughness: .32, clearcoat: 1, clearcoatRoughness: .12, fibra: 1 }, gl: { color: "#DDE8EA", roughness: .04, clearcoat: 1, clearcoatRoughness: .03, vidrio: .24 }, jg: { color: "#E4E9EB", roughness: .35, vidrio: .55 }, ga: { color: "#8F969B", roughness: .5, metalness: .85 }
};
// Desgaste sutil: variación de brillo y suciedad calculada en el propio material
const cut = { value: 0 }, EJE = new Vector3(0, 1, 0);
function wear(m, k, fibra, tela) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uCut = cut;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp=(modelMatrix*vec4(position,1.)).xyz*.0+position*" + k.toFixed(3) + ";");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vOp; uniform float uCut;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.27+n3(p*4.3)*.15+n3(p*9.)*.08;}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nfloat wn=fb(vOp*1.6);roughnessFactor=clamp(roughnessFactor+(fb(vOp*6.)-.5)*.1,.08,1.);diffuseColor.rgb*=1.-" + ".05" + "*smoothstep(.52,.8,wn);" + (fibra ? "{float an=atan(vOp.z+1.96,vOp.x);float f1=n3(vec3(an*7.+vOp.y*2.6,vOp.y*.5-an,1.)*3.),f2=n3(vec3(an*7.-vOp.y*2.6,vOp.y*.5+an,7.)*3.);diffuseColor.rgb*=.55+.8*max(f1,f2);}" : ""))
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\nif(uCut>.5&&!gl_FrontFacing){float ln=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)*.09));gl_FragColor=vec4(mix(vec3(.93,.36,.12),vec3(.99,.62,.42),ln),1.);}");
  };
}

// Detalle fino para modelos con sombra propia: poro del plástico y rincones oscurecidos.
// El color de vértice trae dos sombras: rojo, la pieza sola; verde, el equipo armado.
const PORO = { x_pk: [85, .018], x_pd: [90, .02], x_gr: [70, .035], x_ru: [75, .035], x_y: [46, .02], x_ga: [40, .05], x_hf: [30, .05], x_caf: [60, .006], x_ne: [80, .03], x_pl: [90, .008], x_pm: [80, .022], x_go: [75, .03], x_cop: [80, .02] };
function detalle(m, nombre) {
  if (nombre === "gl") { // vidrio: casi invisible de frente y opaco solo donde refleja una luz
    const antes = m.onBeforeCompile; m.color.set("#0E1214"); m.userData.o = .1; m.envMapIntensity = 1.3;
    m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "#include <opaque_fragment>\nfloat br=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));gl_FragColor.a=clamp(gl_FragColor.a+br*.55*smoothstep(0.,.1,opacity),0.,1.);"); };
    m.customProgramCacheKey = () => "vidrio"; m.vertexColors = false; return;
  }
  const antes = m.onBeforeCompile, [fr, am] = PORO[nombre] || [0, 0]; m.userData.ex = { value: 0 };
  m.onBeforeCompile = (s) => {
    antes(s); s.uniforms.uEx = m.userData.ex;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uEx;").replace("#include <color_fragment>", "")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + (am ? `{vec3 q=vOp*${fr}.;float ve=clamp(1.3-length(fwidth(q))*1.1,0.,1.);if(ve>0.){float a0=n3(q);vec3 gr=vec3(n3(q+vec3(.3,0,0))-a0,n3(q+vec3(0,.3,0))-a0,n3(q+vec3(0,0,.3))-a0)/.3;gr=(viewMatrix*vec4(gr,0.)).xyz;normal=normalize(normal-ve*${am}*(gr-normal*dot(gr,normal))*4.);}}` : ""))
      .replace("#include <aomap_fragment>", `
      #ifdef USE_COLOR
      { float ao=min(vColor.r,mix(vColor.g,1.,uEx)); float nv=saturate(dot(geometryNormal,geometryViewDir)); float so=saturate(pow(nv+ao,exp2(-16.*material.roughness-1.))-1.+ao);
        reflectedLight.indirectDiffuse*=ao; reflectedLight.directDiffuse*=mix(1.,ao,.5); reflectedLight.indirectSpecular*=so; reflectedLight.directSpecular*=mix(1.,ao,.6);
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect*=so;
        #endif
        #ifdef USE_SHEEN
        sheenSpecularIndirect*=ao;
        #endif
      }
      #endif`);
  };
  m.customProgramCacheKey = () => "detalle" + (am ? nombre : "");
}
// Estudio fotográfico: paneles de luz grandes, para que metal, plástico y visor reflejen como en una foto de producto
function estudio() {
  const e = new Scene(), caja = (w, h, p, i, c = "#FFFFFF") => { const q = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); q.position.set(...p); q.lookAt(0, 0, 0); e.add(q); };
  e.background = new Color("#8B8884").multiplyScalar(.42);
  caja(60, 60, [0, -9, 0], .62, "#E9E4DC"); caja(16, 11, [-3, 16, 6], 7.5, "#FFF8EE"); caja(7, 17, [-17, 5, 7], 5.5, "#FFFDF8"); caja(3, 18, [17, 4, 5], 6.5, "#F4F8FF"); caja(3.4, 16, [13, 5, -14], 6, "#FFFFFF"); caja(3.4, 16, [-13, 5, -14], 5, "#FFFFFF"); caja(9, 5, [0, 9, 18], 2.2, "#FFFFFF");
  return e;
}

// Materiales con textura propia. t_ es tela (brillo rasante) y n_ es malla calada
function delArchivo(g, r) {
  if (g.name.startsWith("hu")) return { color: "#1B1D1F", roughness: .14, clearcoat: 1, clearcoatRoughness: .08, vidrio: .6 };
  if (g.name.startsWith("jg")) return { color: "#E4E9EB", roughness: .3, vidrio: .5 };
  if (g.name.startsWith("gl")) return { color: "#DDE8EA", roughness: .04, clearcoat: 1, clearcoatRoughness: .03, vidrio: .24 };
  const q = { color: g.color, roughness: g.roughness, metalness: g.metalness, emissive: g.emissive };
  if (g.map) { q.map = g.map; g.map.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); }
  if (g.normalMap) { q.normalMap = g.normalMap; q.normalScale = g.normalScale; g.normalMap.anisotropy = 4; }
  if (g.clearcoat) { q.clearcoat = g.clearcoat; q.clearcoatRoughness = g.clearcoatRoughness; }
  if (g.name.startsWith("t_")) Object.assign(q, { sheen: .35, sheenRoughness: .6, sheenColor: new Color("#8C919C") });
  if (g.name.startsWith("n_")) q.alphaToCoverage = true;
  return q;
}

export async function start(box, names, onPick, id = "grifo") {
  const C = CFG[id], [LADO, PX, PZ] = PISO[id], DIAG = id === "era" ? 22 : LADO / 1.7, N = C.n, BIG = C.big, TAG = C.tag;
  const canvas = box.querySelector("canvas"), tags = box.querySelector(".g3-tags"), quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true }); r.localClippingEnabled = true;
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .5, 200);
  const base = new URL("../modelos/", import.meta.url).href;
  const [gl, som] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + id + ".glb" + (C.v || "?v=" + VER)), new TextureLoader().loadAsync(base + id + "-sombra.webp?v=" + VER)]);
  const pm = new PMREMGenerator(r);
  { const e = estudio(); scene.environment = pm.fromScene(e, .012).texture; e.traverse((o) => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); }
  pm.dispose();
  const sun = new DirectionalLight("#FFF1DC", 1.9); sun.position.set(PX - 7 * DIAG / 22, DIAG, PZ + 11 * DIAG / 22); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .0014 * DIAG; sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -.62 * DIAG, right: .62 * DIAG, top: .62 * DIAG, bottom: -.62 * DIAG, near: DIAG * .05, far: DIAG * 2.4 }); scene.add(sun); sun.target.position.set(PX, 0, PZ); scene.add(sun.target);
  const rim = new DirectionalLight("#FFF6EA", .7); rim.position.set(12, 9, -12); scene.add(rim);

  const parts = {}, meshes = [], knife = new Plane(new Vector3(0, 0, -1), 0);
  gl.scene.updateMatrixWorld(true);
  for (let n = 1; n <= N; n++) {
    const o = gl.scene.getObjectByName("p" + String(n).padStart(2, "0")), bx = new Box3().setFromObject(o), c = bx.getCenter(new Vector3()), sz = bx.getSize(new Vector3());
    const p = parts[n] = { o, home: o.position.clone(), hs: o.scale.clone(), c, half: Math.max(sz.x, sz.z) / 2, len: sz.length(), hy: sz.y / 2, sep: C.sep ? new Vector3(...C.sep[n]) : new Vector3(C.at[n][0], C.at[n][1], C.at[n][2] || 0).sub(c), mats: [], a: 1, w: C.sep ? 0 : (n - 1) / (N - 1) };
    const k = o.scale.x;
    o.traverse((m) => {
      if (!m.isMesh) return;
      const g = m.material, { fibra, vidrio, ...q } = delArchivo(g, r);
      const d = new MeshPhysicalMaterial({ side: DoubleSide, envMapIntensity: 1.15, ...q }); d.userData.o = vidrio || 1; if (g.emissiveIntensity && g.emissive && g.emissive.getHex()) d.userData.e = g.emissive.clone();
      wear(d, k * 22 / DIAG); d.vertexColors = !!m.geometry.attributes.color; d.envMapIntensity = 1; detalle(d, g.name.split(".")[0]); m.material = d; p.mats.push(d); m.castShadow = !vidrio; m.receiveShadow = true; m.userData.v = !!vidrio; m.userData.n = n; meshes.push(m);
    });
    const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.onclick = () => onPick(n); tags.appendChild(b); p.tag = b;
  }
  scene.add(gl.scene);
  // Mesón: recibe la sombra del equipo armado y se desvanece al desarmar
  const piso = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: .42 })); piso.rotation.x = -Math.PI / 2; piso.position.y = new Box3().setFromObject(gl.scene).min.y - .01; piso.receiveShadow = true; scene.add(piso);
  { som.colorSpace = SRGBColorSpace; piso.receiveShadow = false; piso.geometry.dispose(); piso.geometry = new PlaneGeometry(LADO, LADO); piso.material.dispose(); piso.material = new MeshBasicMaterial({ map: som, transparent: true, depthWrite: false, toneMapped: false }); piso.position.x = PX; piso.position.z = PZ; }
  if (C.mov) parts[C.mov].hx = parts[C.mov].home.x;
  const water = C.flujo ? caudal(C.flujo, C.m || 1) : C.axis ? agua(id) : null; if (water) { water.visible = false; scene.add(water); }

  const s = { t: 0, tt: 0, yaw: C.yaw, pitch: C.pitch, zoom: 1, zt: 1, sel: 0, spin: false, plain: false, cut: false, flow: 0, ft: 0, fog: 0 };
  let W = 0, H = 0, dirty = true, raf = 0, last = 0; const v = new Vector3(), right = new Vector3(), hot = new Color("#FF4713");
  const ease = (x) => x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;
  function size() { W = canvas.clientWidth; H = canvas.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H, false); cam.aspect = W / H; ask(); }
  function ask() { dirty = true; if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let more = s.spin;
    if (Math.abs(s.tt - s.t) > .001) { s.t = quiet ? s.tt : s.t + (s.tt - s.t) * Math.min(1, dt * 5); more = true; } else s.t = s.tt;
    if (Math.abs(s.zt - s.zoom) > .004) { s.zoom = quiet ? s.zt : s.zoom + (s.zt - s.zoom) * Math.min(1, dt * 5); more = true; } else s.zoom = s.zt;
    if (s.spin) s.yaw += dt * .5;
    if (Math.abs(s.flow - s.ft) > .004) { s.flow = quiet ? s.flow = s.ft : s.flow + (s.ft - s.flow) * Math.min(1, dt * 4); more = true; } else s.flow = s.ft;
    if (water) { water.visible = s.flow > .01; if (water.visible) { water.material.uniforms.t.value += quiet ? 0 : dt; water.material.uniforms.fog.value = s.fog; water.material.uniforms.a.value = s.flow; water.material.uniforms.px.value = H * r.getPixelRatio(); if (water.userData.paso) water.userData.paso(water.material.uniforms.t.value); for (const k in C.gira) parts[k].o.rotation[C.gira[k][0]] += quiet ? 0 : dt * C.gira[k][1] * s.flow; more = more || !quiet; } }
    const e = ease(s.t);
    for (let n = 1; n <= N; n++) {
      const p = parts[n], e = C.sep ? ease(s.t) : ease(Math.max(0, Math.min(1, s.t * 1.5 - .5 * p.w))); p.e = e; const g = 1 + ((BIG[n] || 1) - 1) * e; p.o.scale.copy(p.hs).multiplyScalar(g); p.o.position.copy(p.home).sub(p.c).multiplyScalar(g).add(p.c); if (C.vuelta && C.vuelta[n]) { p.o.rotation.y = C.vuelta[n] * e; p.o.position.sub(p.c).applyAxisAngle(EJE, C.vuelta[n] * e).add(p.c); } p.o.position.addScaledVector(p.sep, e); p.g = g;
      const want = s.sel && s.sel !== n ? (s.t > .75 ? 1 : .13) : C.flujo && s.ft && !s.cut ? .24 : 1; if (Math.abs(want - p.a) > .01) { p.a = quiet ? want : p.a + (want - p.a) * Math.min(1, dt * 9); more = true; } else p.a = want;
      for (const m of p.mats) { const o = m.userData.o, tr = p.a * o < .99; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = p.a * o; m.depthWrite = !tr; if (m.userData.ex) m.userData.ex.value = s.cut ? 1 : e; const lit = m.userData.e && s.sel !== n; m.emissive.copy(lit ? m.userData.e : hot); m.emissiveIntensity = lit ? .9 * p.a : s.sel === n ? C.luz || .16 : 0; const cp = s.cut ? [knife] : null; if (m.clippingPlanes !== cp && !!m.clippingPlanes !== s.cut) { m.clippingPlanes = cp; m.needsUpdate = true; } }
      p.o.traverse((m) => { if (m.isMesh) m.castShadow = p.a > .5 && !s.cut && !m.userData.v; });
    }
    piso.material.opacity = .95 * (1 - e); piso.visible = e < .98 && !s.cut && !s.sel; box.classList.toggle("ex", s.t > .3 || s.cut || !!s.sel);
    const F = C.fit, fl = s.flow * (1 - e), h = mix(F.h[0], F.h[1], e), w = mix(C.ff ? mix(F.w[0], C.ff.w, fl) : F.w[0] * (1 + .75 * fl), F.w[1], e), f = Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / 2 / f, w / 2 / f / cam.aspect) / s.zoom;
    if (C.sep) v.set(mix(0, .75, e) * Math.cos(s.yaw), mix(F.y[0], F.y[1], e), -mix(0, .75, e) * Math.sin(s.yaw)); else v.set(C.ff ? mix(mix(F.x[0], C.ff.x, fl), F.x[1], e) : mix(F.x[0], F.x[1], e) + fl * F.w[0] * .38, mix(F.y[0], F.y[1], e), mix(F.z || 0, 0, e));
    right.set(Math.cos(s.yaw), 0, -Math.sin(s.yaw));
    if (s.zoom > 1.05 && s.sel) v.lerp((C.foco && C.foco[s.sel] && s.t < .5 ? new Vector3(...C.foco[s.sel]) : parts[s.sel].c.clone()).addScaledVector(parts[s.sel].sep, parts[s.sel].e), Math.min(1, (s.zoom - 1) * 1.2));
    if (s.mira) v.set(...s.mira);
    cam.position.set(v.x + d * Math.sin(s.yaw) * Math.cos(s.pitch), v.y + d * Math.sin(s.pitch), v.z + d * Math.cos(s.yaw) * Math.cos(s.pitch)); cam.lookAt(v); cam.updateProjectionMatrix();
    r.render(scene, cam);
    const show = !s.plain && s.t > .75;
    for (let n = 1; n <= N; n++) {
      const p = parts[n], on = s.sel ? s.sel === n : show, [side, up] = C.sep ? TAG[n] || [1, 0] : [0, 0]; p.tag.style.display = on ? "" : "none"; p.tag.className = s.sel === n ? "on" : "";
      if (on) { p.tag.textContent = s.sel === n && !s.plain ? n + ". " + names[n - 1] : n; v.copy(p.c).addScaledVector(p.sep, p.e).addScaledVector(right, side * p.half * p.g * .92); v.y += C.sep ? up : -p.hy * p.g - (C.foco && C.foco[n] && s.t < .5 ? .9 : 0); v.project(cam); const half = p.tag.offsetWidth / 2 + 4; p.tag.style.transform = `translate(-50%,-50%) translate(${Math.max(half, Math.min(W - half, (v.x + 1) / 2 * W + side * (half - 2))).toFixed(1)}px,${Math.min(H - 16, (1 - v.y) / 2 * H + (C.sep ? 0 : 15)).toFixed(1)}px)`; }
    }
    dirty = false; if (more) ask();
  }
  // Girar con un dedo (el desplazamiento vertical sigue moviendo la página) y acercar con dos
  const pts = new Map(), ray = new Raycaster(); let moved = 0, gap = 0;
  canvas.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); moved = 0; s.spin = false; api.onspin && api.onspin(false); });
  canvas.addEventListener("pointermove", (e) => {
    const q = pts.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) s.zoom = s.zt = Math.max(.8, Math.min(5, s.zoom * g / gap)); gap = g; }
    else { s.yaw -= dx * .009; s.pitch = Math.max(C.abajo || -.5, Math.min(1.2, s.pitch + dy * .006)); }
    ask();
  });
  const end = (e) => {
    const was = pts.delete(e.pointerId); gap = 0; if (!was || moved > 8 || e.type !== "pointerup") return;
    const b = canvas.getBoundingClientRect(); ray.setFromCamera(new Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam);
    const hit = ray.intersectObjects(meshes)[0]; onPick(hit ? hit.object.userData.n : 0);
  };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  const ro = new ResizeObserver(size); ro.observe(box); size();
  const api = {
    destroy() { cancelAnimationFrame(raf); raf = -1; ro.disconnect(); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); scene.environment.dispose(); r.dispose(); r.forceContextLoss(); },
    explode(x) { s.tt = x; ask(); }, select(n) { s.sel = n; s.zt = n ? Math.max(1.15, Math.min(3, (C.sep ? 5 : C.fit.w[1] * .42) / ((C.foco && C.foco[n] && s.tt < .5 ? C.foco[n][3] : parts[n].len) * (s.tt > .5 ? BIG[n] || 1 : 1)))) : 1; ask(); }, spin(b) { s.spin = b; ask(); }, cut(b) { s.cut = b; cut.value = b ? 1 : 0; if (b) { s.yaw = .18; s.pitch = .12; } ask(); }, flow(b) { s.ft = b ? 1 : 0; ask(); }, fog(x) { s.fog = x; const p = parts[C.mov]; if (p) { p.home.x = p.hx - x * C.dx; } ask(); }, plain(b) { s.plain = b; ask(); },
    zoom(f) { s.zt = Math.max(.8, Math.min(5, s.zt * f)); ask(); }, turn(a, b) { s.yaw += a; s.pitch = Math.max(C.abajo || -.5, Math.min(1.2, s.pitch + b)); ask(); }, mira(p) { s.mira = p; ask(); }, get state() { return { ...s }; }
  };
  return api;
}

/* Agua (y aire o espuma) como partículas: cada una recorre el interior del pitón y sale con el ángulo del chorro */
function agua(id) {
  const foam = id === "espuma", n = foam ? 4200 : 5200, a = new Float32Array(n * 4), pos = new Float32Array(n * 3), g = new BufferGeometry();
  for (let i = 0; i < n; i++) a.set([Math.random(), Math.random() * 6.2832, Math.sqrt(Math.random()), foam && i % 5 === 0 ? 1 : 0], i * 4);
  g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("q", new BufferAttribute(a, 4));
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, fog: { value: 0 }, a: { value: 1 }, px: { value: 800 } },
    vertexShader: `attribute vec4 q; uniform float t,fog,px; varying vec3 c; varying float o;
      void main(){ float u=fract(q.x+t*${foam ? ".16" : ".34"}),x,r,an=q.y,s=.13; c=${foam ? "vec3(.12,.68,.62)" : "vec3(.2,.55,.82)"}; o=.6; ${foam ? `
        x=-1.5+u*48.; r=1.2*q.z;
        if(q.w>.5){ float k=clamp(u/.18,0.,1.); an=floor(q.y/1.2566)*1.2566+1.5708+(q.z-.5)*.35; x=u<.18?4.15+(q.z-.5)*1.1+k*1.6:4.95+(u-.18)*52.; r=u<.18?mix(5.2,.9,k):1.05*q.z; c=vec3(.93,.45,.12); if(x>8.){c=vec3(1.);s=.34;} }
        else { if(x>2.6&&x<5.2) r*=mix(1.,.5,(x-2.6)/2.6); if(x>=5.2&&x<8.) r*=mix(.5,1.05,(x-5.2)/2.8); if(x>7.){ c=mix(c,vec3(.98),smoothstep(7.,12.,x)); s=mix(.16,.36,smoothstep(7.,12.,x)); } }
        if(x>30.6){ float d=x-30.6; r=mix(1.2*q.z,r,.2)+d*(.03+fog*.42)*(.35+.65*q.z); s=.4+d*.03; o=.85*(1.-smoothstep(9.,16.5,d)); }` : `
        x=-1.5+u*28.; r=.62*q.z;
        if(x>4.4) r=mix(.62*q.z,.46+.24*q.z,smoothstep(4.4,6.2,x));
        if(x>10.1){ float d=x-10.1; float sp=mix(.012,1.15,fog); r=.74+.16*q.z+d*sp*(fog<.05?.5:.55+.45*q.z); s=.13+d*.012+fog*d*.02; c=mix(c,vec3(.62,.82,.95),smoothstep(0.,7.,d)*.7); o=.8*(1.-smoothstep(mix(12.,5.,fog),mix(16.,9.5,fog),d)); if(fog>.5) x=10.1+d*mix(1.,.72,fog); }`}
        vec4 p=modelViewMatrix*vec4(x,r*cos(an)-max(0.,x-${foam ? "30.6" : "12."})*max(0.,x-${foam ? "30.6" : "12."})*.004,r*sin(an),1.); gl_Position=projectionMatrix*p; gl_PointSize=s*px*2.1/-p.z*${foam ? "1.15" : "1."}; }`,
    fragmentShader: "uniform float a; varying vec3 c; varying float o; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(c,o*a*.8*smoothstep(.5,.05,d)); }"
  });
  const p = new Points(g, m); p.frustumCulled = false; return p;
}

/* Recorridos con varias corrientes (agua, concentrado, premezcla, aire y espuma). Cada punto es [x, y, z, radio, color, tamaño]. */
function caudal(R, escala) {
  const n = R.reduce((a, q) => a + q.n, 0), pos = new Float32Array(n * 3), col = new Float32Array(n * 4), sz = new Float32Array(n), Q = [], U = new Vector3(), V = new Vector3(), T = new Vector3();
  R.forEach((q) => {
    const P = q.p.map((a) => new Vector3(a[0], a[1], a[2])), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
    const E = P.map((_, i) => { T.copy(P[Math.min(i + 1, P.length - 1)]).sub(P[Math.max(i - 1, 0)]).normalize(); U.set(0, 0, 1); if (Math.abs(T.z) > .8) U.set(0, 1, 0); V.crossVectors(T, U).normalize(); U.crossVectors(V, T).normalize(); return [U.clone(), V.clone()]; });
    for (let i = 0; i < q.n; i++) Q.push({ q, P, L, E, u: Math.random(), a: Math.random() * 6.2832, r: q.aro ? .86 + Math.random() * .14 : Math.sqrt(Math.random()) });
  });
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("col", new BufferAttribute(col, 4)); g.setAttribute("sz", new BufferAttribute(sz, 1));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, fog: { value: 0 }, a: { value: 1 }, px: { value: 800 } },
    vertexShader: "attribute vec4 col; attribute float sz; uniform float px; varying vec4 c; void main(){ c=col; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=sz*px*2.1/-p.z; }",
    fragmentShader: "uniform float a; varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(c.rgb,c.a*a*smoothstep(.5,.05,d)); }" });
  const w = new Points(g, m), k = (a, b, t) => a + (b - a) * t; w.frustumCulled = false;
  w.userData.paso = (t) => {
    for (let i = 0; i < n; i++) {
      const o = Q[i], p = o.q.p, u = (o.u + t * o.q.v) % 1, d = u * o.L[o.L.length - 1]; let j = 1; while (j < o.L.length - 1 && o.L[j] < d) j++;
      const f = (d - o.L[j - 1]) / (o.L[j] - o.L[j - 1]), A = p[j - 1], B = p[j], r = k(A[3], B[3], f) * o.r, c = Math.cos(o.a) * r, s = Math.sin(o.a) * r, e = o.E[f < .5 ? j - 1 : j], x = TINTE[A[4]], y = TINTE[B[4]];
      pos[i * 3] = k(A[0], B[0], f) + e[0].x * c + e[1].x * s; pos[i * 3 + 1] = k(A[1], B[1], f) + e[0].y * c + e[1].y * s; pos[i * 3 + 2] = k(A[2], B[2], f) + e[0].z * c + e[1].z * s;
      col[i * 4] = k(x[0], y[0], f); col[i * 4 + 1] = k(x[1], y[1], f); col[i * 4 + 2] = k(x[2], y[2], f); col[i * 4 + 3] = .75 * Math.min(1, u * 14, (1 - u) * 7); sz[i] = .16 * escala * k(A[5] || 1, B[5] || 1, f);
    }
    g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = g.attributes.sz.needsUpdate = true;
  };
  return w;
}
