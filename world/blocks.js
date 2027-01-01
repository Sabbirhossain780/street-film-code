(()=>{
// THE LOOK. Draws whatever place.js, rules.js and story.js say. Change the style here only.
{
const none = {}, $ = i => document.getElementById(i) || (none[i] ||= document.createElement('input')), P = window.PLACE, M = window.MEASURED, S = window.STORY, T = THREE;
const CERT = { m: '#00877c', e: '#f2a900', i: '#d6246e' }, INK = 0x1b1a22;
const v3 = (x, y, z = 0) => new T.Vector3(x, z, -y);           // place (x, y, up) to screen space
const gl = new T.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: true }); gl.setPixelRatio(Math.min(devicePixelRatio, 1.5));
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 400), world = new T.Group(), life = new T.Group(); sc.add(world, life);
sc.fog = new T.Fog(0xdcd5c5, 45, 190);
const sunL = new T.DirectionalLight(0xfff0d0, 2.6), sky = new T.HemisphereLight(0xdfe9f5, 0xb9a98a, 1.5); sc.add(sunL, sunL.target, sky);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .05; Object.assign(sunL.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 220 });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mats = []; // every material remembers how certain its object is
const mat = (o, src = 'i') => { const m = new T.MeshLambertMaterial(o); m.userData = { src, color: m.color.clone(), map: m.map, tr: m.transparent, op: m.opacity }; mats.push(m); return m; };
const lineM = new T.LineBasicMaterial({ color: INK });
function put(g, m, parent = world, edges = 1) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (edges) o.add(new T.LineSegments(new T.EdgesGeometry(g, 30), lineM)); parent.add(o); return o; }
const box = (w, h, d, m, x, y, z, par, e) => { const o = put(new T.BoxGeometry(w, h, d), m, par, e); o.position.set(x, y, z); return o; };

// ---- painted walls
const PX = 22;
function paint(w, h, f) { const c = document.createElement('canvas'), k = Math.min(1, 1024 / (Math.max(w, h) * PX)) * PX; c.width = Math.max(8, w * k); c.height = Math.max(8, h * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(0, h); g.scale(1, -1); f(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const win = (g, x, y, w, h, c = '#3c5566') => { R(g, '#1b1a22', x - .08, y - .08, w + .16, h + .16); R(g, c, x, y, w, h); R(g, '#ffffff55', x, y + h * .55, w * .45, h * .4); R(g, '#f5efe0', x + w / 2 - .04, y, .08, h); };
const words = (g, s, x, y, w, h, bg, fg) => { R(g, bg, x, y, w, h); g.save(); g.translate(x + w / 2, y + h / 2); g.scale(1, -1); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * .72}px "Baloo Da 2"`; g.fillText(s, 0, 0, w * .92); g.restore(); };
const shutters = (g, w, top, cols) => { for (let x = .4, i = 0; x < w - 2.4; x += 3.1, i++) { R(g, '#1b1a22', x - .06, 0, 2.72, top - .9); R(g, cols[i % cols.length], x, 0, 2.6, top - .96); for (let y = .25; y < top - 1; y += .28) R(g, '#0002', x, y, 2.6, .05); } };
const STYLE = {
  glass(g, w, h, b, face) { R(g, '#1346c9', 0, 0, w, h); for (let x = 0; x < w; x += 1.25) for (let y = 4.3; y < h; y += 1.05) R(g, ['#1a55e0', '#184fd4', '#1c5aea', '#1a53da'][(x * 7 + y * 13 | 0) % 4], x, y, 1.2, 1); R(g, '#8d99a5', 0, 0, w, 4.1); for (const y of b.floors) R(g, '#35c3dc', 0, y - .1, w, .24);
    for (let x = 0; x < w; x += 2.9) { R(g, '#2b9fd0', x, 0, .4, 3.2); R(g, '#4d5661', x + .5, 1.8, 2.2, 1.2); } if (face === 0 && w > 10) { win(g, 1, 5.5, 3, 1.2); win(g, 16.4, 5.4, 1.4, 1.2); R(g, '#1b1a22', 10.3, .4, 5.2, 2.8); for (let x = 10.4; x < 15.4; x += .2) R(g, '#c2c8cc', x, .45, .1, 2.7); words(g, 'রঙিন ভবন', 10.2, 3.3, 5.5, .75, '#b3122a', '#fff8e6'); } },
  net(g, w, h) { R(g, '#1c3f7a', 0, 0, w, h); for (let x = 0; x < w; x += .5) R(g, x % 1 ? '#234c92' : '#17366b', x, 2.6, .3, h); for (let y = 3; y < h; y += 3.1) R(g, '#12294f', 0, y, w, .18); R(g, '#6c6258', 0, 0, w, 2.6); shutters(g, w, 3.4, ['#7b8791', '#a5543a']); },
  flats(g, w, h, b) { R(g, '#e2a93b', 0, 0, w, h); for (const y of b.floors) { R(g, '#b7791f', 0, y - .1, w, .16); for (let x = .8; x < w - 1; x += 2.5) { const bal = x > w * .3 && x < w * .68; if (bal) { R(g, '#e8661b', x - .5, y, 2.4, 1); R(g, '#3a2c25', x - .5, y + 1, 2.4, 1.5); for (let k = 0; k < 2.4; k += .2) R(g, '#c9b89a', x - .5 + k, y + 1, .05, 1.5); } else win(g, x, y + .9, 1.1, 1.3); } }
    R(g, '#7d6a55', 0, 0, w, 4.4); shutters(g, w, 3.6, ['#c33b2a', '#2d83b8', '#e7ddc4']); words(g, 'জোনাকি স্টোর', w * .25, 3.2, w * .6, 1.05, '#124fa0', '#fff'); },
  white(g, w, h, b) { R(g, '#ece8dd', 0, 0, w, h); for (const y of b.floors) { R(g, '#c9c3b3', 0, y - .1, w, .15); for (let x = .7; x < w - 1; x += 2.2) win(g, x, y + .8, 1.4, 1.5, '#4a6b80'); } shutters(g, w, 3.5, ['#8a949b', '#3b8f7c']); },
  balcony(g, w, h, b) { R(g, '#d8d4c8', 0, 0, w, h); for (const y of b.floors) { R(g, '#4b4f55', 0, y + 1.1, w, 1.5); R(g, '#f7f4ea', 0, y, w, 1.1); for (let x = .3; x < w; x += 3.2) R(g, '#cfcabd', x, y, .4, 3); } R(g, '#8f8a7e', 0, 0, w, 3.3); shutters(g, w, 3.3, ['#b9b1a0', '#4f7fa8']); },
  pink(g, w, h, b) { R(g, '#e7b3a6', 0, 0, w, h); for (const y of b.floors) { R(g, '#f5ead8', 0, y - .2, w, .5); for (let x = .8; x < w - 1; x += 2.8) win(g, x, y + .9, 1.6, 1.3); } R(g, '#b5283a', w * .8, 0, w * .12, h); },
  lilac(g, w, h, b) { R(g, '#cbbbe0', 0, 0, w, h); for (const y of b.floors) { R(g, '#a594c4', 0, y - .1, w, .2); for (let x = .8; x < w - 1; x += 2.4) win(g, x, y + .9, 1.2, 1.2); } },
  rib(g, w, h) { R(g, '#a9a7a8', 0, 0, w, h); for (let y = 3; y < h; y += 3.2) { R(g, '#efe9df', 0, y, w, .9); for (let x = 0; x < w; x += 6) R(g, '#9a5347', x, y + .9, 2.4, 2.3); } },
  frame(g, w, h, b) { R(g, '#57534d', 0, 0, w, h); for (const y of b.floors) R(g, '#b9ae9b', 0, y - .25, w, .5); for (let x = 0; x < w; x += 2.6) R(g, '#b9ae9b', x, 0, .45, h); },
  sky(g, w, h) { R(g, '#58b7e6', 0, 0, w, h); for (let i = 0; i < w * 1.6; i++) { const x = rnd() * w, y = h * .45 + rnd() * h * .5; for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#fff' : '#e6f4fb'; g.beginPath(); g.arc(x + (k - 2) * .28, y + rnd() * .15, .28, 0, 7); g.fill(); } } R(g, '#cfc3a6', 0, 0, w, 1.1); if (w > 5) { R(g, '#1b1a22', w * .52, 0, 2.6, 2.7); for (let x = 0; x < 2.5; x += .22) R(g, '#6b6f74', w * .52 + x + .05, 0, .08, 2.65); words(g, 'ফুলকুঁড়ি পাঠশালা', .4, 1.25, w * .45, .8, '#fff8e6', '#c8102e'); } },
  shed(g, w, h) { R(g, '#b8a78a', 0, 0, w, h); shutters(g, w, h, ['#6b4b36', '#3b6e8f', '#8b3a2b']); }
};
const pick = [];
for (const b of P.buildings) {
  const g = new T.Group(); world.add(g); const n = b.poly.length; let area = 0; b.poly.forEach((p, i) => { const q = b.poly[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
  b.poly.forEach((p, i) => { let q = b.poly[(i + 1) % n], a = p; if (area < 0) [a, q] = [q, p]; const w = Math.hypot(q[0] - a[0], q[1] - a[1]), ge = new T.PlaneGeometry(w, b.h), o = put(ge, mat({ map: paint(w, b.h, (c, ww, hh) => STYLE[b.style](c, ww, hh, b, i)), side: T.DoubleSide }, i === 0 || b.src !== 'm' ? b.src : 'i'), g); o.position.copy(v3((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, b.h / 2)); o.rotation.y = Math.atan2(q[1] - a[1], q[0] - a[0]); o.userData = b; o.castShadow = b.style !== 'rib'; pick.push(o); });
  const sh = new T.Shape(b.poly.map(p => new T.Vector2(...p))), top = put(new T.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: false }), mat({ color: '#b9ae98' }, b.src), g); top.rotation.x = -Math.PI / 2; top.position.y = b.h; top.castShadow = b.style !== 'rib';
}
// ---- ground, roads, kerbs
const ground = put(new T.PlaneGeometry(460, 460), mat({ color: '#cdbf9f' }, 'i'), world, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
function strip(line, w, m, z, h = 0) { const n = line.length, L = [], Rr = []; line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w / 2, ny = (b[0] - a[0]) / l * w / 2; L.push(new T.Vector2(p[0] + nx, p[1] + ny)); Rr.push(new T.Vector2(p[0] - nx, p[1] - ny)); }); const s = new T.Shape(L.concat(Rr.reverse())), o = put(h ? new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }) : new T.ShapeGeometry(s), m, world, !!h); o.rotation.x = -Math.PI / 2; o.position.y = z; if (!h) o.castShadow = false; return o; }
P.roads.forEach((r, i) => strip(r.line, r.w, mat({ color: i === 2 ? '#b0a68f' : '#9b9588' }, r.src), .02 + i * .012));
P.medians.forEach(r => strip(r.line, r.w, mat({ color: '#d8cfb6' }, r.src), 0, .28));
strip([[-17.4, 22.1], [.6, 17.1], [5.2, 21.2], [43, 56]], 2.2, mat({ color: '#c0664a' }, 'e'), 0, .16);
// ---- walls
for (const w of P.walls) for (let i = 1; i < w.pts.length; i++) { const a = w.pts[i - 1], b = w.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const t = paint(l, w.h, (g, W, H) => { if (w.style === 'net') { R(g, '#2f8f62', 0, 0, W, H); for (let x = 0; x < W; x += .25) R(g, '#57b585', x, 0, .06, H); } else if (w.style === 'tin') { R(g, '#a7a296', 0, 0, W, H); for (let x = 0; x < W; x += .4) R(g, '#8c8779', x, 0, .15, H); } else { R(g, '#ead9a0', 0, 0, W, H); R(g, '#3a3732', 0, 0, W, .3); for (let x = 0; x < W; x += 3) R(g, '#f2c230', x, 0, .45, H); if (w.style === 'drop') for (let x = 1.8; x < W; x += 3) { g.fillStyle = '#1565b8'; g.beginPath(); g.arc(x, .95, .24, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - .2, 1.05); g.lineTo(x, 1.55); g.lineTo(x + .2, 1.05); g.fill(); } else for (let x = .8; x < W - 1.6; x += 1.9) R(g, ['#f4f0e6', '#2c66b0', '#d8432f'][x * 3 % 3 | 0], x, 1, 1.5, 1); } });
  const o = put(new T.BoxGeometry(l, w.h, .22), mat({ map: t }, w.src)); o.position.copy(v3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w.h / 2)); o.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); o.userData = { name: w.name, src: w.src, note: 'Height is estimated.' }; pick.push(o); }
// ---- poles, wires, trees
const pole = {}; for (const p of P.poles) { const o = put(new T.CylinderGeometry(.12, .19, p.h, 8), mat({ color: '#b9b2a4' }, p.src), world, 0); o.position.copy(v3(...p.at, p.h / 2)); pole[p.id] = p; for (const k of [.9, 1.9]) { const c = box(1.9, .1, .1, mat({ color: '#4b443c' }, p.src), 0, 0, 0, world, 0); c.position.copy(v3(...p.at, p.h - k)); c.rotation.y = .5; } }
{ const [a, b] = [pole.p1.at, pole.p2.at], c = v3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 6.2); const t = box(1.1, 1.4, .8, mat({ color: '#7f8a8c' }, 'm'), c.x, c.y + .8, c.z); t.rotation.y = .28; const d = box(3.4, .18, .9, mat({ color: '#4b443c' }, 'm'), c.x, c.y, c.z); d.rotation.y = .28; }
{ const q = []; for (const [a, b] of P.wires) for (let k = 0; k < 4; k++) { const A = pole[a], B = pole[b], z = k * .35; let pr; for (let i = 0; i <= 14; i++) { const t = i / 14, c = v3(A.at[0] + (B.at[0] - A.at[0]) * t, A.at[1] + (B.at[1] - A.at[1]) * t, (A.h - .8 - z) * (1 - t) + (B.h - .8 - z) * t - Math.sin(t * Math.PI) * (.5 + k * .25)); if (pr) q.push(pr, c); pr = c; } } world.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(q), lineM)); }
for (const l of P.lamps) { const m = mat({ color: '#6b7378' }, l.src), o = put(new T.CylinderGeometry(.07, .1, l.h, 6), m, world, 0); o.position.copy(v3(...l.at, l.h / 2)); const b = box(1.6, .1, .2, m, 0, 0, 0, world, 0); b.position.copy(v3(l.at[0] + .7, l.at[1], l.h)); }
for (const t of P.trees) { const tr = put(new T.CylinderGeometry(.16, .32, t.h * .6, 7), mat({ color: '#6a4a32' }, t.src), world, 0); tr.position.copy(v3(...t.at, t.h * .3)); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = t.r * (i ? .55 : 0), s = t.r * (.42 + rnd() * .2), o = put(new T.IcosahedronGeometry(s, 1), mat({ color: ['#3d7a3a', '#5a9a3f', '#2f6638', '#7bb04a'][i % 4], flatShading: true }, t.src), world, 0); o.position.copy(v3(t.at[0] + Math.cos(a) * r, t.at[1] + Math.sin(a) * r, t.h - s - rnd() * t.h * .22)); } }
// ---- tea stall, sand, dog
{ const s = P.stall, g = new T.Group(), b = mat({ color: '#a8793f' }, 'e'); g.position.copy(v3(...s.at)); g.rotation.y = s.rot * Math.PI / 180; world.add(g); for (const x of [-1, 1]) for (const z of [-1, 1]) box(.1, s.h, .1, b, x * s.w / 2, s.h / 2, z * s.d / 2, g, 0); const r = box(s.w + .8, .1, s.d + .9, mat({ color: '#c98f45' }, 'e'), 0, s.h + .1, 0, g); r.rotation.x = .12; box(s.w - .6, .85, .6, mat({ color: '#b3342c' }, 'i'), 0, .42, .5, g); box(s.w, 1.9, .06, mat({ color: '#7a2f3a' }, 'i'), 0, 1.3, -s.d / 2 + .1, g); for (let i = 0; i < 7; i++) box(.16, .25, .16, mat({ color: ['#f2c230', '#d6246e', '#35c3dc'][i % 3] }, 'i'), -1.6 + i * .5, .98, .5, g, 0); }
{ const o = put(new T.ConeGeometry(P.sand.r, .9, 12), mat({ color: '#b9a888', flatShading: true }, 'e'), world, 0); o.position.copy(v3(...P.sand.at, .45)); }
const dog = new T.Group(), dm = mat({ color: '#d9ad72' }, 'm'), headG = new T.Group(); { box(.75, .2, .3, dm, 0, .12, 0, dog); headG.position.set(.42, .14, 0); dog.add(headG); box(.26, .17, .18, dm, .12, 0, 0, headG); box(.05, .1, .05, dm, .04, .12, .06, headG, 0); box(.05, .1, .05, dm, .04, .12, -.06, headG, 0); for (const x of [-.25, .2]) box(.08, .07, .42, dm, x, .05, .26, dog, 0); box(.35, .05, .05, dm, -.5, .06, .05, dog, 0); dog.position.copy(v3(...P.dog.at)); dog.rotation.y = .4; dog.traverse(o => { if (o.isMesh) { o.userData = { name: 'The sleeping dog', src: 'm', note: 'Its spot is measured. Walk something past and it lifts its head.' }; pick.push(o); } }); world.add(dog); }

// ---- moving things
const wheelG = new T.TorusGeometry(.33, .035, 5, 18), spoke = new T.CircleGeometry(.31, 10), dark = mat({ color: '#25232b' }), sp = mat({ color: '#b8bcc0', transparent: true, opacity: .35, side: T.DoubleSide });
const wheel = (x, z, g, r = 1) => { const w = new T.Group(); w.add(new T.Mesh(wheelG, dark), new T.Mesh(spoke, sp)); w.scale.setScalar(r); w.position.set(x, .34 * r, z); g.add(w); };
const artTex = [0, 1, 2].map(k => paint(1.1, .6, (g, w, h) => { R(g, ['#f7b32b', '#ff7f50', '#58b7e6'][k], 0, 0, w, h); g.fillStyle = '#e63946'; g.beginPath(); g.arc(.8, .42, .1, 0, 7); g.fill(); R(g, '#2a9d57', 0, 0, w, .2); R(g, '#fff3d0', .2, .17, .28, .16); g.fillStyle = '#b3122a'; g.beginPath(); g.moveTo(.14, .33); g.lineTo(.34, .48); g.lineTo(.54, .33); g.fill(); R(g, '#1b1a22', .68, .18, .03, .28); g.strokeStyle = '#1b1a22'; g.lineWidth = .03; g.strokeRect(.015, .015, w - .03, h - .03); }));
const hoodG = new T.CylinderGeometry(.62, .62, .95, 12, 1, true, Math.PI * .5, Math.PI * .95); hoodG.rotateX(Math.PI / 2);
const skins = ['#8a5a3b', '#75492f', '#a06c48'], shirts = ['#e9e4d6', '#c8102e', '#00786f', '#e8a317', '#5b4b9a', '#2b6cb0', '#d6246e', '#3b3f46'];
function human(k, sit) { const g = new T.Group(), c = mat({ color: shirts[k % 8] }), l = mat({ color: shirts[(k * 3 + 5) % 8] }), s = mat({ color: skins[k % 3] }); g.legs = []; const body = put(new T.CylinderGeometry(.15, .2, .58, 8), c, g, 0); body.position.y = sit ? .3 : 1.08; const h = put(new T.SphereGeometry(.125, 10, 8), s, g, 0); h.position.y = sit ? .74 : 1.53; const hair = put(new T.SphereGeometry(.132, 10, 6, 0, 7, 0, 1.5), dark, g, 0); hair.position.copy(h.position); for (const z of [-.09, .09]) { const q = new T.Group(); q.position.set(0, sit ? .05 : .82, z); const e = box(.13, sit ? .5 : .82, .13, l, 0, sit ? -.2 : -.41, 0, q, 0); if (sit) q.rotation.z = .9; g.add(q); g.legs.push(q); } return g; }
const hoods = ['#c8102e', '#00786f', '#1d5cf0', '#d6246e', '#e8661b'];
function make(kind, k) { const g = new T.Group(), c = hoods[k % 5];
  if (kind === 'rickshaw') { wheel(1.05, 0, g); wheel(-.55, .46, g); wheel(-.55, -.46, g); const red = mat({ color: c }), gold = mat({ color: '#f2c230' }); box(.75, .34, .86, red, -.5, .62, 0, g); box(.1, .5, .86, gold, -.84, .98, 0, g); box(.5, .1, .82, mat({ color: '#2b6cb0' }), -.45, .83, 0, g, 0); const a = put(new T.PlaneGeometry(1, .52), mat({ map: artTex[k % 3], side: T.DoubleSide }), g, 0); a.position.set(-.91, .6, 0); a.rotation.y = -Math.PI / 2; const h = put(hoodG, mat({ color: hoods[(k + 2) % 5], side: T.DoubleSide }), g); h.position.set(-.5, 1.18, 0); box(1.5, .05, .05, dark, .45, .62, 0, g, 0); box(.05, .6, .05, dark, .98, .72, 0, g, 0); box(.06, .05, .55, dark, .9, 1.02, 0, g, 0); return g; }
  if (kind === 'auto') { const b = mat({ color: '#12784a' }), y = mat({ color: '#0d5a39' }); box(2.3, .8, 1.2, b, 0, .72, 0, g); box(1.9, .12, 1.22, y, -.15, 1.72, 0, g); for (const x of [-1, .7]) for (const z of [-.55, .55]) box(.07, .6, .07, dark, x, 1.4, z, g, 0); box(.05, .5, 1.05, mat({ color: '#9fc3d1', transparent: true, opacity: .5 }), .85, 1.38, 0, g, 0); wheel(.9, 0, g, .75); wheel(-.8, .55, g, .75); wheel(-.8, -.55, g, .75); const d = human(k, 1); d.position.set(.3, .75, 0); g.add(d); return g; }
  const b = mat({ color: ['#eceae4', '#8d99a5', '#b3122a'][k % 3] }); box(4, .6, 1.65, b, 0, .62, 0, g); box(2.1, .55, 1.5, mat({ color: '#2c3b47' }), -.2, 1.18, 0, g); for (const x of [-1.25, 1.25]) for (const z of [-.75, .75]) wheel(x, z, g, .95); return g; }
const rickDriver = (g, k) => { const d = human(k, 1); d.position.set(.38, .95, 0); g.add(d); g.driver = d; };
const W = window.RULES.World({ ...S.everyday, ...window.PAGE, dog: P.dog }, rnd);
W.movers.forEach((m, i) => { m.g = make(m.kind, i); if (m.kind === 'rickshaw') { rickDriver(m.g, i); if (i % 2) { const p = human(i + 3, 1); p.position.set(-.5, .88, .2); m.g.add(p); } } life.add(m.g); });
W.walkers.forEach((w, i) => { w.g = human(i); w.g.scale.setScalar(.94 + w.skin * .1); life.add(w.g); });
P.stand.forEach((p, i) => { const g = make('rickshaw', i + 2); g.position.copy(v3(...p)); g.rotation.y = .72 + Math.PI / 2; life.add(g); });

// ---- measured points and camera spots
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), xyz = new Int16Array(bytes(M.xyz).buffer), rgb = bytes(M.rgb), pos = new Float32Array(M.n * 3), col = new Float32Array(M.n * 3), cc = new T.Color();
for (let i = 0; i < M.n; i++) { pos[i * 3] = xyz[i * 3] / 100; pos[i * 3 + 1] = xyz[i * 3 + 2] / 100; pos[i * 3 + 2] = -xyz[i * 3 + 1] / 100; cc.setRGB(rgb[i * 3] / 255, rgb[i * 3 + 1] / 255, rgb[i * 3 + 2] / 255, T.SRGBColorSpace); cc.toArray(col, i * 3); }
const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
const pts = new T.Group(); pts.add(new T.Points(pg, new T.PointsMaterial({ size: .3, vertexColors: true, fog: false }))); pts.visible = false; sc.add(pts);
for (const c of M.cams) { const o = new T.Mesh(new T.ConeGeometry(.22, .6, 4), new T.MeshBasicMaterial({ color: 0xc8102e })); o.position.copy(v3(...c.p)); o.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v3(...c.d).normalize()); pts.add(o); }

// ---- moving the viewer: drag turns, wheel or pinch zooms, right-drag or two fingers slide, WASD walks
const V = { t: v3(2, 12, 3), yaw: -.35, pitch: .5, r: 46, fov: 50 }; let eye = null; const keys = {}, ptr = new Map();
const VIEWS = [['Above the corner', null], ['Under the tea stall roof', 'v111405/00633'], ['By the sleeping dog', 'v111236/00000'], ['Facing the blue building', 'v111838/00286'], ['In the side lane', 'v111823/00409'], ['Looking down the west road', 'uw15/p06'], ['Corner photo', 'main24/p00']];
$('cam').innerHTML = VIEWS.map((v, i) => `<option value="${i}">${v[0]}</option>`).join('');
function stand(i) { const c = M.cams.find(c => c.id === VIEWS[i][1]); if (!c) { eye = null; Object.assign(V, { t: v3(2, 12, 3), yaw: -.35, pitch: .5, r: 46, fov: 50 }); return; } const d = v3(...c.d).normalize(); eye = v3(...c.p); V.yaw = Math.atan2(-d.x, -d.z); V.pitch = Math.asin(-d.y); V.fov = 2 * Math.atan(540 / c.f) * 180 / Math.PI; say('You are standing where the phone was', 'Same position, direction and lens as that frame. Drag to look around.'); }
const say = (a, b) => { $('tip').innerHTML = '<b></b><span></span>'; $('tip').firstChild.textContent = a; $('tip').lastChild.textContent = b; };
$('cam').onchange = e => stand(+e.target.value);
const slide = (dx, dz) => { const c = Math.cos(V.yaw), s = Math.sin(V.yaw), q = eye || V.t; q.x += dx * c + dz * s; q.z += -dx * s + dz * c; q.x = Math.max(-90, Math.min(90, q.x)); q.z = Math.max(-90, Math.min(90, q.z)); };
const zoom = k => { if (eye) V.fov = Math.max(20, Math.min(90, V.fov * k)); else V.r = Math.max(4, Math.min(140, V.r * k)); };
const C = $('c'); let moved = 0;
C.onpointerdown = e => { C.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; };
C.onpointermove = e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); if (ptr.size === 2) { const o = [...ptr.entries()].find(q => q[0] !== e.pointerId)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); zoom(a / Math.max(b, 1)); slide(-dx * V.r * .0008, -dy * V.r * .0008); } else if (e.buttons & 2) slide(-dx * V.r * .0016, -dy * V.r * .0016); else { V.yaw += dx * (eye ? .003 : -.005); V.pitch += dy * (eye ? .003 : .005); V.pitch = Math.max(eye ? -1.2 : .03, Math.min(1.5, V.pitch)); } p[0] = e.clientX; p[1] = e.clientY; };
const ray = new T.Raycaster();
C.onpointerup = C.onpointercancel = e => { ptr.delete(e.pointerId); if (moved < 6 && e.type === 'pointerup' && !pts.visible) { ray.setFromCamera(new T.Vector2(e.offsetX / C.clientWidth * 2 - 1, 1 - e.offsetY / C.clientHeight * 2), cam); const h = ray.intersectObjects(pick, false)[0]; if (h) say(h.object.userData.name + ', ' + { m: 'measured', e: 'estimated', i: 'invented' }[h.object.userData.src], h.object.userData.note || ''); } };
C.oncontextmenu = e => e.preventDefault(); C.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
addEventListener('keydown', e => { if (!/INPUT|SELECT/.test(e.target.tagName)) keys[e.key.toLowerCase()] = 1; if (e.key === 'Escape') $('how').classList.remove('on'); }); addEventListener('keyup', e => delete keys[e.key.toLowerCase()]); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
const press = (b, on) => b.setAttribute('aria-pressed', on);
function show(mode) { press($('b-world'), mode === 'world'); press($('b-pts'), mode === 'pts'); press($('b-sure'), mode === 'sure'); pts.visible = mode === 'pts'; $('key').style.display = mode === 'sure' ? 'flex' : 'none';
  for (const m of mats) { const s = mode === 'sure', u = m.userData; m.map = s ? null : u.map; if (s) m.color.set(CERT[u.src]); else m.color.copy(u.color); const gh = mode === 'pts'; m.transparent = gh || !!u.tr; m.opacity = gh ? .1 : u.op; m.depthWrite = !gh; m.needsUpdate = true; } life.visible = mode === 'world';
  say({ world: 'Tap any building to see how well it is known', pts: M.n.toLocaleString('en') + ' points found in your footage', sure: 'Colour shows how well each part is known' }[mode], { world: 'Drag to turn, scroll to zoom, W A S D to move.', pts: 'Red markers are where the phone was held. The faint walls are the built world, to show the fit.', sure: 'Backs of buildings are invented because no frame shows them.' }[mode]); }
$('b-world').onclick = () => show('world'); $('b-pts').onclick = () => show('pts'); $('b-sure').onclick = () => show('sure'); $('b-how').onclick = () => { $('how').classList.add('on'); $('x').focus(); }; $('x').onclick = () => { $('how').classList.remove('on'); $('b-how').focus(); };
// ---- the sun rule drives light, colour and haze
let storm = 0;
function light(H) { const h = H ?? +($('hour').value || 11.25), c = P.city, s = window.RULES.sun(c.lat, c.lon, c.utc, 1, h), a = (c.northAngle * Math.PI / 180) - s.az, e = Math.max(.03, s.elev), k = Math.min(1, e / .5); $('clock').textContent = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(h % 1 * 60 + .01)).padStart(2, '0'); sunL.target.position.copy(v3(4, 14)); sunL.position.copy(sunL.target.position).add(v3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)).multiplyScalar(100)); sunL.color.set('#ff9a4d').lerp(new T.Color('#fff1d6'), k); sunL.intensity = .7 + 2.1 * k; sky.intensity = .9 + 1.3 * k; const day = Math.max(.12, Math.min(1, (s.elev + .12) / .22)); sunL.intensity *= day * (1 - .85 * storm); sky.intensity *= (.5 + .5 * day) * (1 - .25 * storm); const f = new T.Color('#e9b48c').lerp(new T.Color('#dcd8cb'), k).multiplyScalar(.28 + .72 * day).lerp(new T.Color('#7f8b94').multiplyScalar(.35 + .65 * day), storm * .8); sc.fog.color.copy(f); sc.background = f; }
$('hour').oninput = () => light(); light(); show('world');
function size() { const w = C.clientWidth || 1, h = C.clientHeight || 1; gl.setSize(w, h, false); cam.aspect = w / h; } const fitO = new ResizeObserver(size); fitO.observe($('v')); size();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let last = 0;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; draw(calm ? 0 : dt, dt); requestAnimationFrame(frame); }
function draw(dt, kdt) {
  if (dt) W.step(dt); const sp = kdt * (eye ? 4 : 14), d = (a, b) => (keys[a] || keys[b] ? 1 : 0); slide((d('d', 'arrowright') - d('a', 'arrowleft')) * sp, (d('s', 'arrowdown') - d('w', 'arrowup')) * sp);
  for (const m of W.movers) { m.g.position.copy(v3(m.x, m.y)); m.g.rotation.y = m.h; if (m.g.driver) m.g.driver.legs.forEach((l, i) => l.rotation.z = .8 + .35 * Math.sin(m.s * 2.2 + i * Math.PI)); }
  for (const w of W.walkers) { w.g.position.copy(v3(w.x, w.y)); w.g.rotation.y = w.h; w.g.legs.forEach((l, i) => l.rotation.z = Math.sin(w.s * 4.2 + i * Math.PI) * .5 * Math.min(1, w.v)); }
  headG.rotation.z = W.dog.up * .9; headG.position.y = .14 + W.dog.up * .14;
  if (window.SET.tick) window.SET.tick(kdt);
  cam.fov = V.fov; cam.updateProjectionMatrix(); const cp = Math.cos(V.pitch), dir = new T.Vector3(Math.sin(V.yaw) * cp, Math.sin(V.pitch), Math.cos(V.yaw) * cp);
  if (eye) { cam.position.copy(eye); cam.lookAt(eye.clone().sub(dir)); } else { cam.position.copy(V.t).addScaledVector(dir, V.r); cam.position.y = Math.max(.4, cam.position.y); cam.lookAt(V.t); }
  if (window.HOOK) window.HOOK(cam, pts, W); gl.render(sc, cam);
}
window.SET = { light, set storm(v) { storm = v; }, v3, human, make, box, mat, put, say, life, world, tick: null, T, view(o) { eye = null; Object.assign(V, o); }, V, W, stand, show, draw, gl, sc, cam }; requestAnimationFrame(frame);
}
})()
