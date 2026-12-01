/* The map as a small world you can turn and zoom: the same island, built in Blender and lit for real.
   Drag to look around, scroll to zoom, tap a place and the two of them walk the roads there (or take the boat).
   The painted map stays underneath as a fallback, shown while the model loads or wherever 3D is not available. */
(() => {
'use strict';
const G = window.G, T3 = window.THREE, W = window.WORLD;
if (!G || !G.scenes.map || !T3 || !T3.GLTFLoader || !W) return;
const { lerp, clamp, sm, TAU, tone } = G;
const $ = id => document.getElementById(id);
const flat = G.scenes.map, NAMES = Object.fromEntries(flat.debug.PLACES.map(p => [p.id, p.name])), visited = flat.debug.visited;
const K = .1, OX = -W.size[0] * K / 2, OZ = W.size[1] * K / 2;                 // millimetres in the model to units in the world
const V = (x, y, h) => new T3.Vector3(x * K + OX, (h == null ? W.top : h) * K, -y * K + OZ);
const NODE = Object.assign({}, W.places, W.nodes), isle = id => W.crossings[id], C = hex => new T3.Color(hex).convertSRGBToLinear();
let renderer = null, scene = null, camera = null, world = null, ready = false, failed = false, active = false, outer = false, usingFlat = false;
let cur = 'frontdoor', trip = null, hover = null, night = 0, nightGoal = 0, intro = 0, wasIntro = false;
const places = {}, mats = new Set(), cam = { th: .0, ph: .86, d: 44, t: new T3.Vector3(0, 0, 0) }, goal = { th: 0, ph: .86, d: 44, t: new T3.Vector3(0, 0, 0) }, home = { th: 0, ph: .86, d: 44, t: new T3.Vector3(0, 0, 0) };
const X = { ocean: null, far: null, deep: null, clouds: [], gulls: [], boats: [], boat: null, stars: null, dome: null, beam: null, glows: [], hemi: null, sun: null, movers: [], who: {} };

/* ------------------------------------------------------------------ the page around it */
const cv3 = document.createElement('canvas'); cv3.id = 'scene3d'; cv3.hidden = true; cv3.setAttribute('aria-label', 'A map of the island in three dimensions. Each place is also a button.');
const labels = document.createElement('div'); labels.id = 'm3labels'; labels.hidden = true;
G.cv.after(cv3, labels);

/* ------------------------------------------------------------------ roads: the shortest way between two places, walked around the buildings and not through them */
const adj = {}, plen = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
for (const e of W.edges) { (adj[e.a] = adj[e.a] || []).push({ to: e.b, pts: e.pts, len: plen(e.pts) }); (adj[e.b] = adj[e.b] || []).push({ to: e.a, pts: e.pts.slice().reverse(), len: plen(e.pts) }); }
function landRoute(a, b) {
  const dist = { [a]: 0 }, prev = {}, done = new Set();
  for (;;) { let u = null; for (const k in dist) if (!done.has(k) && (u === null || dist[k] < dist[u])) u = k; if (u === null) return null; if (u === b) break; done.add(u);
    for (const e of adj[u] || []) { const d = dist[u] + e.len; if (dist[e.to] === undefined || d < dist[e.to]) { dist[e.to] = d; prev[e.to] = { from: u, e }; } } }
  const legs = []; for (let k = b; k !== a; k = prev[k].from) legs.unshift({ from: prev[k].from, to: k, pts: prev[k].e.pts }); return legs;
}
const rad = id => (places[id] ? places[id].r : 0), stand = id => [NODE[id][0], NODE[id][1] - rad(id)];
function trim(pts, c, r) {                                                        /* drop the start of a line that lies inside a circle */
  const out = p => Math.hypot(p[0] - c[0], p[1] - c[1]) > r, i = pts.findIndex(out); if (i < 0) return []; if (i === 0) return pts;
  let a = pts[i - 1], b = pts[i]; for (let k = 0; k < 12; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (out(m)) b = m; else a = m; } return [b, ...pts.slice(i)];
}
function walkLine(legs, a, b) {
  const out = [], push = p => { const q = out[out.length - 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > .3) out.push(p); };
  const arc = (c, r, a0, a1) => { let d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const n = Math.max(1, Math.ceil(Math.abs(d) / .2)); for (let i = 1; i <= n; i++) { const an = a0 + d * i / n; push([c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r]); } };
  let ang = -Math.PI / 2; if (places[a]) push(stand(a));
  for (const leg of legs) { const ra = rad(leg.from), rb = rad(leg.to), ca = NODE[leg.from], cb = NODE[leg.to]; let pts = leg.pts.map(p => p.slice());
    if (ra) pts = trim(pts, ca, ra); if (rb) pts = trim(pts.reverse(), cb, rb).reverse();
    if (ra && pts.length) arc(ca, ra, ang, Math.atan2(pts[0][1] - ca[1], pts[0][0] - ca[0])); pts.forEach(push);
    if (rb) { const p = out[out.length - 1]; ang = Math.atan2(p[1] - cb[1], p[0] - cb[0]); } }
  if (places[b] && legs.length) arc(NODE[b], rad(b), ang, -Math.PI / 2); return out;
}
function route(a, b) {
  const segs = [], add = (mode, pts, h0, h1) => { if (pts.length > 1) { const len = plen(pts); segs.push({ mode, pts, len, cost: mode === 'hop' ? Math.max(len, 46) : len, h0, h1 }); } }, deck = W.sea + 1.5, ashore = id => { const c = NODE[id], r = rad(id); return [W.crossings[id].shore, [c[0] - r, c[1] - r - 1], stand(id)]; };
  if (!isle(a) && !isle(b)) { add('walk', walkLine(landRoute(a, b), a, b), W.top, W.top); return segs; }
  if (isle(a)) { const tr = W.crossings[a].track; add('walk', ashore(a).reverse(), W.top, W.top); add('hop', [W.crossings[a].shore, tr[tr.length - 1]], W.top, deck); add('boat', tr.slice().reverse(), deck, deck); }
  else { add('walk', walkLine(landRoute(a, 'pier'), a, 'pier'), W.top, W.top); add('hop', [NODE.pier, W.rest], W.top - .6, deck); }
  if (isle(b)) { const tr = W.crossings[b].track; add('boat', tr, deck, deck); add('hop', [tr[tr.length - 1], W.crossings[b].shore], deck, W.top); add('walk', ashore(b), W.top, W.top); }
  else { add('hop', [W.rest, NODE.pier], deck, W.top - .6); add('walk', walkLine(landRoute('pier', b), 'pier', b), W.top, W.top); }
  return segs;
}
function along(seg, u) {                                                          /* a point and a heading part-way along a segment */
  let d = clamp(u, 0, 1) * seg.len; const p = seg.pts;
  for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l || i === p.length - 1) { const k = l ? clamp(d / l, 0, 1) : 0; return { x: lerp(p[i - 1][0], p[i][0], k), y: lerp(p[i - 1][1], p[i][1], k), tx: l ? (p[i][0] - p[i - 1][0]) / l : 1, ty: l ? (p[i][1] - p[i - 1][1]) / l : 0 }; } d -= l; }
  return { x: p[0][0], y: p[0][1], tx: 1, ty: 0 };
}

/* ------------------------------------------------------------------ shading
   Normals that run smoothly over anything curved and break cleanly at a real corner. */
function creased(geo, deg) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, nv = p.length / 3, nf = nv / 3, fn = new Float32Array(nf * 3), fu = new Float32Array(nf * 3), cosT = Math.cos(deg * Math.PI / 180), at = new Map(), lists = new Array(nv), out = new Float32Array(nv * 3);
  for (let f = 0; f < nf; f++) { const i = f * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1;
    fn[f * 3] = x; fn[f * 3 + 1] = y; fn[f * 3 + 2] = z; fu[f * 3] = x / l; fu[f * 3 + 1] = y / l; fu[f * 3 + 2] = z / l;
    for (let k = 0; k < 3; k++) { const key = Math.round(p[i + k * 3] * 40) + ',' + Math.round(p[i + k * 3 + 1] * 40) + ',' + Math.round(p[i + k * 3 + 2] * 40); let a = at.get(key); if (!a) at.set(key, a = []); a.push(f); lists[f * 3 + k] = a; } }
  for (let v = 0; v < nv; v++) { const f = (v / 3) | 0; let x = 0, y = 0, z = 0; for (const q of lists[v]) if (fu[f * 3] * fu[q * 3] + fu[f * 3 + 1] * fu[q * 3 + 1] + fu[f * 3 + 2] * fu[q * 3 + 2] >= cosT) { x += fn[q * 3]; y += fn[q * 3 + 1]; z += fn[q * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; out[v * 3] = x / l; out[v * 3 + 1] = y / l; out[v * 3 + 2] = z / l; }
  g.setAttribute('normal', new T3.BufferAttribute(out, 3)); return g;
}
/* Paint for the surfaces, worked out from where each point is in the world: grain everywhere, shade gathering towards the ground,
   and courses of brick, roof tiles, planks and stone where the material calls for them. */
const LOOK = { brick: 'Brick', red: 'Tile', roof: 'Tile', roofblue: 'Tile', roofteal: 'Tile', roofgold: 'Tile', rust: 'Tile', wood: 'Plank', bamboo: 'Plank', trunk: 'Plank', stone: 'Stone', jailwall: 'Stone', land: 'Land', leafA: 'Leaf', leafB: 'Leaf', leafC: 'Leaf', blossom: 'Leaf', autumn: 'Leaf', pine: 'Leaf', green: 'Leaf', dkgreen: 'Plain' };
const GLSL = `
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
vec3 faceN(vec3 p){ return abs(normalize(cross(dFdx(p), dFdy(p)))); }
float ground(vec3 p){ return mix(.7, 1., smoothstep(GROUND, GROUND + 1.25, p.y)); }
float lookPlain(vec3 p){ return (.94 + .1 * vn(p.xz * 8. + p.y * 6.)) * ground(p); }
float lookBrick(vec3 p){ vec3 n = faceN(p); if (n.y > .7) return lookPlain(p); float u = n.x > n.z ? p.z : p.x, row = floor(p.y / .14), bx = fract(u / .36 + mod(row, 2.) * .5), by = fract(p.y / .14);
  float mortar = clamp(step(bx, .06) + step(by, .15), 0., 1.), tone = .88 + .22 * h21(vec2(floor(u / .36 + mod(row, 2.) * .5), row)); return mix(tone, .7, mortar) * ground(p); }
float lookTile(vec3 p){ vec3 n = faceN(p); if (n.y < .2 || n.y > .97) return lookPlain(p); float u = n.x > n.z ? p.z : p.x, row = floor(p.y / .1), ty = fract(p.y / .1), tx = fract(u / .17 + mod(row, 2.) * .5);
  return mix(.7, 1.06, smoothstep(0., .3, ty)) * (1. - .2 * step(tx, .09)) * (.95 + .1 * h21(vec2(floor(u / .17 + mod(row, 2.) * .5), row))); }
float lookPlank(vec3 p){ vec3 n = faceN(p); float u = n.y > .7 ? p.x : p.y; return mix(.76, 1., smoothstep(0., .14, fract(u / .16))) * (.93 + .12 * vn(p.xz * 3. + p.y * 20.)) * ground(p); }
float lookStone(vec3 p){ vec3 n = faceN(p); if (n.y > .7) return lookPlain(p); float u = n.x > n.z ? p.z : p.x, row = floor(p.y / .24), bx = fract(u / .5 + mod(row, 2.) * .5), by = fract(p.y / .24);
  return mix(.93 + .1 * h21(vec2(floor(u / .5 + mod(row, 2.) * .5), row)), .8, clamp(step(bx, .04) + step(by, .08), 0., 1.)) * ground(p); }
float lookLeaf(vec3 p){ return (.86 + .26 * vn(p.xz * 5. + p.y * 4.)) * mix(.72, 1.06, smoothstep(GROUND + .2, GROUND + 1.1, p.y)); }
float lookLand(vec3 p){ return (.9 + .14 * vn(p.xz * 13.)) * (.95 + .1 * vn(p.xz * 2.1)); }`;
function dress(m) {
  const kind = LOOK[m.name] || 'Plain'; m.extensions = { derivatives: true };
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n#define GROUND ' + (W.top * K).toFixed(3) + '\n' + GLSL).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= look' + kind + '(vWp);'); };
  m.customProgramCacheKey = () => 'look' + kind;
}

/* ------------------------------------------------------------------ building the world once the model has arrived */
function gradient(stops) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; }
function person(who) {
  const c = document.createElement('canvas'); c.width = 200; c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.minFilter = T3.LinearFilter;
  const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, alphaTest: .02 })); sp.center.set(.5, 12 / 256); const hgt = 4.1; sp.scale.set(hgt * 200 / 256, hgt, 1); scene.add(sp);
  return { who, c, g: c.getContext('2d'), tex, sp, dir: 1, phase: who === 'f' ? 1.4 : 0, walk: 0, pos: new T3.Vector3(), last: new T3.Vector3(), tick: 0 };
}
function build(gltf) {
  scene = new T3.Scene(); scene.fog = new T3.Fog(0xdfeaf0, 80, 300);
  camera = new T3.PerspectiveCamera(34, 1, .5, 900);
  world = new T3.Group(); world.scale.setScalar(K); world.position.set(OX, 0, OZ); scene.add(world); world.add(gltf.scene); scene.updateMatrixWorld(true);
  gltf.scene.traverse(o => { if (!o.isMesh) return; const land = o.material.name === 'land'; if (land) o.geometry.computeVertexNormals(); else o.geometry = creased(o.geometry, 42); o.castShadow = !land; o.receiveShadow = true; mats.add(o.material); });
  for (const m of mats) { m.flatShading = false; m.roughness = /^(glass|silver|pane|window)$/.test(m.name) ? .2 : m.name === 'land' ? .95 : .8; m.metalness = m.name === 'silver' || m.name === 'gold' ? .35 : 0; if (m.name === 'glass') { m.emissive.copy(C(0x2a6a8a)); m.emissiveIntensity = .3; } dress(m); m.needsUpdate = true; }
  /* each place becomes one group with its moving parts, so it can be picked, lifted and labelled as a whole */
  const kids = gltf.scene.children.slice();
  for (const id in W.places) { const base = kids.find(o => o.name === 'place_' + id); if (!base) continue;
    const grp = new T3.Group(); grp.position.copy(base.position); gltf.scene.add(grp); grp.updateMatrixWorld(true);
    for (const o of kids) if (o === base || o.name.startsWith('place_' + id + '_') || (id === 'rooftop' && o.name === 'pin')) { grp.attach(o); if (o !== base) X.movers.push({ o, id, key: o.name.replace('place_' + id + '_', ''), p0: o.position.clone(), q0: o.quaternion.clone(), a: 0 }); }
    grp.traverse(o => { o.userData.pid = id; });
    const size = new T3.Box3().setFromObject(base).getSize(new T3.Vector3()), all = new T3.Box3().setFromObject(grp);
    places[id] = { id, name: NAMES[id] || id, grp, pos: V(W.places[id][0], W.places[id][1]), top: all.max.y + .55, r: Math.max(size.x, size.z) / K * .56 + 4, h: 0 }; }
  X.boat = kids.find(o => o.name === 'boat'); X.boat.scale.setScalar(.62);
  /* the sea: clear enough to show the sand shelving away beneath it, rolling near the island and still out to the horizon */
  const og = new T3.PlaneGeometry(190, 130, 152, 104); og.rotateX(-Math.PI / 2); X.ocean = new T3.Mesh(og, new T3.MeshPhongMaterial({ color: C(0x2f9ec4), specular: C(0xcfeef6), shininess: 110, flatShading: true, transparent: true, opacity: .74 })); X.ocean.position.y = (W.sea + .6) * K; X.ocean.renderOrder = -1; X.ocean.userData.base = og.attributes.position.array.slice(); scene.add(X.ocean);
  const ring = new T3.Shape(); ring.moveTo(-1200, -1200); ring.lineTo(1200, -1200); ring.lineTo(1200, 1200); ring.lineTo(-1200, 1200); const hole = new T3.Path(); hole.moveTo(-94.6, -64.6); hole.lineTo(-94.6, 64.6); hole.lineTo(94.6, 64.6); hole.lineTo(94.6, -64.6); ring.holes.push(hole);
  X.far = new T3.Mesh(new T3.ShapeGeometry(ring).rotateX(-Math.PI / 2), new T3.MeshPhongMaterial({ color: C(0x2f9ec4), specular: C(0x6fb0c8), shininess: 30 })); X.far.position.y = (W.sea + .6) * K; scene.add(X.far);
  { const dm = new T3.MeshStandardMaterial({ color: C(0x1f6a94), roughness: .95 }); dm.name = 'land'; dress(dm); X.deep = new T3.Mesh(new T3.PlaneGeometry(190, 130).rotateX(-Math.PI / 2), dm); X.deep.position.y = (W.sea - 6.5) * K - .004; X.deep.receiveShadow = true; scene.add(X.deep); }
  /* soft shade on the ground under every place, so nothing looks set down on top of the map */
  const shade = gradient([[0, 'rgba(10,20,10,.75)'], [.55, 'rgba(10,20,10,.4)'], [1, 'rgba(10,20,10,0)']]);
  for (const id in places) { const m = new T3.Mesh(new T3.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ map: shade, transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.copy(places[id].pos).y += .015; m.scale.setScalar(places[id].r * K * 3); m.renderOrder = -2; scene.add(m); }
  /* light: a sky that fills the shadows and a sun that casts them */
  X.hemi = new T3.HemisphereLight(0xffffff, 0xffffff, .8); scene.add(X.hemi);
  X.sun = new T3.DirectionalLight(0xffffff, 1.2); X.sun.position.set(-26, 46, 30); X.sun.castShadow = true; const sh = X.sun.shadow; sh.mapSize.set(2048, 2048); sh.camera.left = -34; sh.camera.right = 34; sh.camera.top = 30; sh.camera.bottom = -30; sh.camera.near = 5; sh.camera.far = 150; sh.bias = -.0005; sh.normalBias = .05; sh.radius = 4; scene.add(X.sun, X.sun.target);
  /* the sky: a dome shaded from horizon to zenith, and stars for the night */
  const dg = new T3.SphereGeometry(600, 24, 14); dg.setAttribute('color', new T3.BufferAttribute(new Float32Array(dg.attributes.position.count * 3), 3)); X.dome = new T3.Mesh(dg, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide, fog: false, depthWrite: false })); scene.add(X.dome);
  { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.asin(.06 + Math.random() * .94), r = 560; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; } const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.BufferAttribute(p, 3)); X.stars = new T3.Points(sg, new T3.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(X.stars); }
  /* clouds that drift and drop their shadows on the island */
  X.cloudMat = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .93 });
  for (let i = 0; i < 7; i++) { const c = new T3.Group(), n = 4 + (i % 3), cm = X.cloudMat.clone(); c.userData.m = cm; for (let k = 0; k < n; k++) { const s = new T3.Mesh(new T3.IcosahedronGeometry(.9 + ((i * 7 + k * 3) % 5) * .2, 2), cm); s.position.set((k - n / 2) * 1.2, ((k * 5 + i) % 3) * .25, ((k * 3 + i) % 4 - 1.5) * .5); s.scale.y = .62; c.add(s); } Object.assign(c.userData, { a: i / 7 * TAU, v: .012 + (i % 3) * .004, h: 8.5 + (i % 3) * 1.5, k: 1 + (i % 2) * .12 }); scene.add(c); X.clouds.push(c); }
  /* gulls, and two sailing boats that are not ours */
  const gm = new T3.MeshBasicMaterial({ color: 0xffffff, side: T3.DoubleSide }), wing = () => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array([0, 0, -.12, 0, 0, .12, .7, 0, 0]), 3)); return g; };
  for (let i = 0; i < 6; i++) { const b = new T3.Group(), l = new T3.Mesh(wing(), gm), r = new T3.Mesh(wing(), gm); r.scale.x = -1; b.add(l, r); b.userData = { l, r, a: i * 1.1, rad: 9 + i * 3.4, cx: -8 + (i % 3) * 12, cz: -3 + (i % 2) * 7, h: 6 + (i % 3) * 1.4, v: .22 + (i % 3) * .05 }; scene.add(b); X.gulls.push(b); }
  for (let i = 0; i < 2; i++) { const b = new T3.Group(), hull = new T3.Mesh(new T3.BoxGeometry(1.5, .3, .56), new T3.MeshStandardMaterial({ color: C([0x8a5c38, 0xc8463a][i]), flatShading: true })), sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.BufferAttribute(new Float32Array([0, .2, 0, 0, 2, 0, .9, .3, 0]), 3)); sg.computeVertexNormals(); const sail = new T3.Mesh(sg, new T3.MeshStandardMaterial({ color: 0xfbfaf4, side: T3.DoubleSide, flatShading: true })); hull.castShadow = sail.castShadow = true; b.add(hull, sail); b.userData = { a: i * 3, rad: [34, 30][i], cz: [16, -14][i], v: [.035, -.028][i] }; scene.add(b); X.boats.push(b); }
  /* night: a beam from the lighthouse and a warm glow at every place */
  const lh = V(W.lighthouse[0], W.lighthouse[1], W.sea + 26.4); X.beam = new T3.Group(); X.beam.position.copy(lh); for (const d of [0, Math.PI]) { const cone = new T3.Mesh(new T3.ConeGeometry(1.5, 24, 16, 1, true).rotateZ(Math.PI / 2).translate(12, 0, 0), new T3.MeshBasicMaterial({ color: C(0xffe9a6), transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, fog: false })); cone.rotation.y = d; X.beam.add(cone); } scene.add(X.beam);
  const gt = gradient([[0, 'rgba(255,214,140,.9)'], [.4, 'rgba(255,190,110,.35)'], [1, 'rgba(255,180,100,0)']]);
  for (const id in places) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: gt, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); s.position.copy(places[id].pos).y += 1.3; s.scale.setScalar(7.5); scene.add(s); X.glows.push(s); }
  X.who.j = person('j'); X.who.f = person('f');
  /* a label for every place: a real button, so the map also works from the keyboard */
  for (const id in places) { const b = document.createElement('button'); b.type = 'button'; b.className = 'm3l'; b.addEventListener('click', () => travel(id)); b.addEventListener('pointerenter', () => { if (!trip) setHover(id); }); b.addEventListener('pointerleave', () => { if (hover === id) setHover(null); }); b.addEventListener('focus', () => { if (!trip) setHover(id); }); labels.append(b); places[id].label = b; }
  sky(); frameHome(); placePair(); ready = true;
}
function sky() {
  const n = night, mix = (a, b) => C(a).lerp(C(b), n), top = mix(0x4f9fe0, 0x0a1030), hor = mix(0xdcecf2, 0x2a3668), pos = X.dome.geometry.attributes.position, col = X.dome.geometry.attributes.color, c = new T3.Color();
  for (let i = 0; i < pos.count; i++) { const k = clamp(pos.getY(i) / 600, 0, 1); c.copy(hor).lerp(top, Math.pow(k, .55)); col.setXYZ(i, c.r, c.g, c.b); } col.needsUpdate = true;
  scene.fog.color.copy(hor); X.hemi.color.copy(mix(0xdcecff, 0x45569a)); X.hemi.groundColor.copy(mix(0xb8a888, 0x1c1c30)); X.hemi.intensity = lerp(.52, .42, n); X.sun.color.copy(mix(0xfff0d8, 0x9fb8ff)); X.sun.intensity = lerp(1.55, .5, n);
  X.sun.position.set(lerp(-34, 26, n), lerp(34, 40, n), lerp(26, 18, n));
  X.ocean.material.color.copy(mix(0x2f9ec4, 0x16305e)); X.deep.material.color.copy(mix(0x1f6a94, 0x0e2248)); X.far.material.color.copy(X.ocean.material.color).lerp(X.deep.material.color, .26); X.ocean.material.specular.copy(mix(0xcfeef6, 0x000000)); X.ocean.material.shininess = lerp(110, 5, n); X.far.material.specular.copy(mix(0x6fb0c8, 0x101a34)); X.stars.material.opacity = n; X.cloudMat.color.copy(mix(0xffffff, 0x7c88b8));
  for (const m of mats) { if (/^(gold|yellow|lamp|police)$/.test(m.name)) { m.emissive.copy(m.color); m.emissiveIntensity = n * (m.name === 'lamp' ? 1.6 : .9); } else if (m.name === 'pane' || m.name === 'window') { m.color.copy(mix(0xa8d0e0, 0xffd98a)); m.emissive.copy(mix(0x7fb0cc, 0xffc86a)); m.emissiveIntensity = lerp(.22, 1.5, n); } }
  for (const s of X.glows) s.material.opacity = n * .5; for (const cn of X.beam.children) cn.material.opacity = n * .13;
  const tint = mix(0xffffff, 0x97a2d6); for (const k in X.who) X.who[k].sp.material.color.copy(tint);
}
function frameHome() {                                                            /* far enough back to see the whole island, whatever the window's shape */
  const asp = G.W / G.H, half = Math.tan(camera.fov * Math.PI / 360), d = clamp(Math.max(25.5 / (half * asp), 15 / half) * .93, 30, 120);
  if (asp < .9) { home.d = clamp(13 / (half * asp) * .95, 30, 110); home.th = Math.PI / 2; home.ph = .5; home.t.set(-2, 0, 0); return; }
  home.d = d; home.th = 0; home.ph = .84; home.t.set(0, 0, 1.2);
}

/* ------------------------------------------------------------------ the two of them, the boat, and getting from place to place */
function placePair() {
  const s = stand(cur), a = V(s[0], s[1]); X.who.j.pos.copy(a); X.who.f.pos.copy(V(s[0] - 9, s[1] + 2)); for (const k in X.who) X.who[k].last.copy(X.who[k].pos);
  const tr = isle(cur) ? W.crossings[cur].track : null, bp = tr ? tr[tr.length - 1] : W.rest; X.boat.position.set(bp[0], W.sea - .9, -bp[1]); X.boat.rotation.set(0, tr ? Math.atan2(tr[tr.length - 1][1] - tr[tr.length - 2][1], tr[tr.length - 1][0] - tr[tr.length - 2][0]) : 0, 0); X.boat.userData.y = W.sea - .9;
}
function travel(id) {
  if (!ready || !active || trip || !places[id]) return; if (!G.started) G.begin();
  if (id === cur) { arrive(id); return; }
  const segs = route(cur, id); if (!segs.length) { arrive(id); return; } let total = 0; for (const s of segs) { s.at = total; total += s.cost; }
  trip = { id, segs, total, s: 0, dur: clamp(total / 105, .9, 5), done: false }; setHover(null); say(); tone(660, .1, 'sine', .06); tone(880, .16, 'sine', .05, .1);
}
function arrive(id) { trip = { id, segs: [], total: 0, s: 0, dur: 0, done: true, wait: .75 }; cur = id; visited.add(id); goal.t.copy(places[id].pos); goal.t.y = 1.2; goal.d = Math.min(goal.d, 15); goal.ph = Math.max(goal.ph, .95); say(); }
function movePair(dt, t) {
  const J = X.who.j, F = X.who.f; let moving = 0, onBoat = false;
  if (trip && !trip.done) {
    trip.s = Math.min(trip.total, trip.s + trip.total / trip.dur * dt); const seg = trip.segs.find(q => trip.s <= q.at + q.cost) || trip.segs[trip.segs.length - 1], u = (trip.s - seg.at) / seg.cost, p = along(seg, seg.mode === 'hop' ? sm(u) : u);
    const h = lerp(seg.h0, seg.h1, u) + (seg.mode === 'hop' ? Math.sin(u * Math.PI) * 9 : 0), back = seg.mode === 'boat' ? 6 : 9; moving = seg.mode === 'boat' ? 0 : 1; onBoat = seg.mode === 'boat';
    if (onBoat) { X.boat.position.set(p.x, X.boat.userData.y, -p.y); X.boat.rotation.y = Math.atan2(p.ty, p.tx); J.pos.copy(V(p.x + p.tx * 5, p.y + p.ty * 5, h)); F.pos.copy(V(p.x - p.tx * 5, p.y - p.ty * 5, h)); }
    else { J.pos.copy(V(p.x, p.y, h)); const q = seg.mode === 'walk' && trip.s - seg.at > back ? along(seg, (trip.s - seg.at - back) / seg.cost) : { x: p.x - p.tx * back, y: p.y - p.ty * back }; F.pos.lerp(V(q.x, q.y, h), 1 - Math.exp(-dt * 14)); }
    goal.t.lerp(new T3.Vector3(J.pos.x, 1.2, J.pos.z), 1 - Math.exp(-dt * 1.1));
    if (trip.s >= trip.total) arrive(trip.id);
  } else if (trip && trip.done) { trip.wait -= dt; if (trip.wait <= 0 && !trip.sent) { trip.sent = true; G.go(trip.id); } }
  const right = new T3.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  for (const P of [J, F]) { const dx = P.pos.clone().sub(P.last), side = dx.dot(right); if (Math.abs(side) > .004) P.dir = side > 0 ? 1 : -1; P.last.copy(P.pos); P.walk = lerp(P.walk, moving, 1 - Math.exp(-dt * 10)); if (moving) P.phase += dt * 10.5;
    P.sp.position.copy(P.pos); if (onBoat) P.sp.position.y += Math.sin(t * 1.7) * .03;
    if (P.walk > .02 || (P.tick = (P.tick + 1) % 4) === 0) { const g = P.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 200, 256); G.figure(g, 100, 244, P.who, { dir: P.dir, phase: P.phase, walk: P.walk, sc: 1.86, outfit: 'coat' }); P.tex.needsUpdate = true; } }
  if (!trip && !G.RM) { const f = X.who.f, j = X.who.j; if (Math.abs(f.pos.x - j.pos.x) > .2) { f.dir = j.pos.clone().sub(f.pos).dot(right) > 0 ? 1 : -1; j.dir = -f.dir; } }
  X.boat.position.y = X.boat.userData.y + Math.sin(t * 1.7) * .25; X.boat.rotation.z = Math.sin(t * 1.3) * .03;
}

/* ------------------------------------------------------------------ looking around */
let ptrs = new Map(), drag = null;
function setHover(id) { if (hover === id) return; hover = id; cv3.style.cursor = id ? 'pointer' : 'grab'; say(); }
function say() { $('mapstep').textContent = trip ? `Off to ${places[trip.id].name}.` : hover ? places[hover].name : 'Drag to look around, scroll or pinch to zoom. Tap a place to go there.'; }
const ray = new T3.Raycaster(), ndc = new T3.Vector2();
function pick(e) { const r = cv3.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(Object.values(places).map(p => p.grp), true)[0]; return hit ? hit.object.userData.pid : null; }
function clampGoal() { goal.ph = clamp(goal.ph, .28, 1.3); goal.d = clamp(goal.d, 9, Math.max(70, home.d * 1.25)); goal.t.x = clamp(goal.t.x, -24, 24); goal.t.z = clamp(goal.t.z, -13, 13); }
let touched = false; const keep = () => { touched = true; if (!trip) { home.th = goal.th; home.ph = goal.ph; home.d = goal.d; home.t.copy(goal.t); } };
cv3.addEventListener('pointerdown', e => { if (!active) return; if (!G.started) { G.begin(); return; } cv3.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, moved: 0, pan: e.button === 2 || e.shiftKey, pinch: 0 }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag.pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
cv3.addEventListener('pointermove', e => {
  if (!active || !ready) return; const p = ptrs.get(e.pointerId);
  if (!p || !drag) { if (e.pointerType === 'mouse' && !trip && G.started) setHover(pick(e)); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (drag.pinch) goal.d *= drag.pinch / d; drag.pinch = d; }
  if (drag.moved > 6 && !trip) { cv3.style.cursor = 'grabbing';
    if (drag.pan || ptrs.size === 2) { const k = goal.d * .0016, c = Math.cos(goal.th), s = Math.sin(goal.th); goal.t.x -= (dx * c + dy * s) * k; goal.t.z -= (-dx * s + dy * c) * k; } else { goal.th -= dx * .0055; goal.ph -= dy * .004; }
    clampGoal(); keep(); }
});
const lift = e => { const was = drag; ptrs.delete(e.pointerId); if (!ptrs.size) drag = null; if (!active || !ready || !was) return; cv3.style.cursor = hover ? 'pointer' : 'grab'; if (was.moved <= 6 && e.type === 'pointerup' && !trip) { const id = pick(e); if (id) travel(id); } };
cv3.addEventListener('pointerup', lift); cv3.addEventListener('pointercancel', lift);
cv3.addEventListener('contextmenu', e => e.preventDefault());
cv3.addEventListener('wheel', e => { if (!active || !ready || trip) return; e.preventDefault(); goal.d *= Math.exp(clamp(e.deltaY, -120, 120) * .0016); clampGoal(); keep(); }, { passive: false });
addEventListener('keydown', e => {
  if (!active || !ready || trip || e.metaKey || e.ctrlKey || (e.target && /^(BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName) && !/^Arrow/.test(e.key))) return;
  const k = e.key; if (k === 'ArrowLeft') goal.th -= .22; else if (k === 'ArrowRight') goal.th += .22; else if (k === 'ArrowUp') goal.ph -= .1; else if (k === 'ArrowDown') goal.ph += .1; else if (k === '+' || k === '=') goal.d *= .88; else if (k === '-' || k === '_') goal.d *= 1.14; else return;
  if (!G.started) G.begin(); e.preventDefault(); clampGoal(); keep();
});

/* ------------------------------------------------------------------ every frame */
const SEASON = [0, Math.PI / 2, Math.PI, Math.PI * 1.5], qa = new T3.Quaternion(), ax = { x: new T3.Vector3(1, 0, 0), y: new T3.Vector3(0, 1, 0), z: new T3.Vector3(0, 0, 1) };
let slow = { ms: 16, n: 0, last: 0, step: 0 };
function pace() {                                                                 /* if the machine is struggling, give up sharpness first and soft shadows second */
  const now = performance.now(); if (slow.last) slow.ms = lerp(slow.ms, Math.min(200, now - slow.last), .05); slow.last = now; if (++slow.n < 120 || slow.ms < 30 || slow.step > 1) return;
  slow.n = 0; slow.step++; if (slow.step === 1) { ratio = 1; size(); } else { X.sun.shadow.mapSize.set(1024, 1024); if (X.sun.shadow.map) { X.sun.shadow.map.dispose(); X.sun.shadow.map = null; } renderer.shadowMap.type = T3.PCFShadowMap; for (const m of mats) m.needsUpdate = true; }
}
function frame3(dt) {
  const t = G.time, still = G.RM ? 0 : 1; dt = Math.min(dt, .1); pace();
  if (Math.abs(night - nightGoal) > .001) { night = lerp(night, nightGoal, 1 - Math.exp(-dt * 2.2)); if (Math.abs(night - nightGoal) < .004) night = nightGoal; sky(); }
  /* before she begins, the island turns slowly behind the title */
  if (!G.started) { wasIntro = true; intro += dt * still; goal.th = Math.sin(intro * .11) * .5; goal.ph = .98; goal.d = home.d * .8; goal.t.set(0, 0, 0); cam.th = goal.th; }
  else if (wasIntro) { wasIntro = false; goal.th = home.th; goal.ph = home.ph; goal.d = home.d; goal.t.copy(home.t); }
  movePair(dt, t);
  const k = 1 - Math.exp(-dt * (trip ? 4 : 7)); cam.th = lerp(cam.th, goal.th, k); cam.ph = lerp(cam.ph, goal.ph, k); cam.d = lerp(cam.d, goal.d, k); cam.t.lerp(goal.t, k);
  camera.position.set(cam.t.x + Math.sin(cam.th) * Math.sin(cam.ph) * cam.d, cam.t.y + Math.cos(cam.ph) * cam.d, cam.t.z + Math.cos(cam.th) * Math.sin(cam.ph) * cam.d); camera.lookAt(cam.t); camera.updateMatrixWorld();
  X.sun.target.position.set(0, 0, 0);
  /* water, foam, clouds, birds and boats */
  { const p = X.ocean.geometry.attributes.position, b = X.ocean.userData.base, tt = t * still; for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2], edge = clamp(Math.min(95 - Math.abs(x), 65 - Math.abs(z)) / 14, 0, 1); p.setY(i, (Math.sin(x * 1.05 + tt * 1.3) * .024 + Math.cos(z * 1.3 + tt) * .02 + Math.sin((x * .7 - z) * .9 + tt * .8) * .016) * edge); } p.needsUpdate = true; }
  for (const c of X.clouds) { const u = c.userData; u.a += u.v * dt * still; c.position.set(Math.cos(u.a) * 37 * u.k, u.h, Math.sin(u.a) * 25 * u.k); c.rotation.y = -u.a; u.m.opacity = .93 * sm(clamp((c.position.distanceTo(camera.position) - 20) / 14, 0, 1)); c.visible = u.m.opacity > .01; u.m.color.copy(X.cloudMat.color); }
  for (const b of X.gulls) { const u = b.userData; u.a += u.v * dt * still; b.position.set(u.cx + Math.cos(u.a) * u.rad, u.h + Math.sin(u.a * 3) * .5, u.cz + Math.sin(u.a) * u.rad * .6); b.rotation.y = -u.a - Math.PI / 2 + Math.PI / 2; const fl = Math.sin(t * 9 + u.rad) * .7 * still; u.l.rotation.z = fl; u.r.rotation.z = -fl; }
  for (const b of X.boats) { const u = b.userData; u.a += u.v * dt * still; b.position.set(Math.cos(u.a) * u.rad, W.sea * K + .12 + Math.sin(t * 1.4 + u.rad) * .03, u.cz + Math.sin(u.a) * 5); b.rotation.set(0, -u.a + (u.v > 0 ? -Math.PI / 2 : Math.PI / 2), Math.sin(t * 1.2 + u.rad) * .05); }
  X.beam.rotation.y = t * .7 * still;
  /* the places: whichever is under the pointer rises a little, and its own small machine comes to life */
  for (const id in places) { const P = places[id], want = hover === id || (trip && trip.id === id) ? 1 : 0; P.h = lerp(P.h, want, 1 - Math.exp(-dt * 9)); const s = 1 + P.h * .07; P.grp.scale.set(s, s, s); P.grp.position.y = W.top + P.h * 1.6; }
  for (const m of X.movers) { const h = places[m.id].h, o = m.o; o.position.copy(m.p0); o.quaternion.copy(m.q0);
    if (m.key === 'sign') { m.a += dt * (.7 + h * 3) * still; o.quaternion.multiply(qa.setFromAxisAngle(ax.y, m.a)); }
    else if (m.key === 'ring') { const step = Math.floor(t / 7), u = sm(clamp((t / 7 - step) * 4, 0, 1)); o.quaternion.multiply(qa.setFromAxisAngle(ax.y, (SEASON[step % 4] + u * Math.PI / 2) * still)); }
    else if (m.key === 'car') o.position.x += Math.sin(t * .7) * 5.5 * still;
    else if (m.key === 'wheel' || o.name === 'pin') { m.a = lerp(m.a, nightGoal * Math.PI, 1 - Math.exp(-dt * 2)); o.quaternion.multiply(qa.setFromAxisAngle(ax.y, m.a)); }
    else if (m.key === 'medal') o.quaternion.multiply(qa.setFromAxisAngle(ax.y, Math.sin(t * 2.2) * .22 * still));
    else if (m.key === 'lid') o.position.y += h * 9; else if (m.key === 'cloche') o.position.y += h * 8; else if (m.key === 'door') o.position.y += h * 13; else if (m.key === 'strip') o.position.z += h * 9 + Math.sin(t * 1.6) * 1.2 * still;
    else if (/^card/.test(m.key)) o.position.y += h * 3 + Math.sin(t * 2 + m.p0.x * .3) * .5 * still; }
  /* labels follow their places */
  const v = new T3.Vector3(), w = G.W, hh = G.H;
  for (const id in places) { const P = places[id], b = P.label; v.set(P.pos.x, P.top + P.h * .25, P.pos.z).project(camera); const on = v.z < 1 && G.started; b.style.display = on ? '' : 'none'; if (!on) continue;
    b.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * hh).toFixed(1)}px) translate(-50%,-100%)`; const star = visited.has(id), txt = (star ? '★ ' : '') + P.name; if (b.textContent !== txt) b.textContent = txt; b.classList.toggle('hot', hover === id || !!(trip && trip.id === id)); }
  renderer.render(scene, camera);
}
let ratio = 2;
function size() { if (!renderer) return; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio)); renderer.setSize(G.W, G.H, false); camera.aspect = G.W / G.H; camera.updateProjectionMatrix(); const th = !touched; if (th) { frameHome(); if (!trip) { goal.d = home.d; goal.ph = home.ph; goal.t.copy(home.t); } } }

/* ------------------------------------------------------------------ in and out */
function enter3(prev) {
  usingFlat = false; active = true; cv3.hidden = false; labels.hidden = false; G.cv.style.visibility = 'hidden'; $('mapui').hidden = false; $('title').hidden = G.started; $('mapsky').hidden = false; $('mapsound').textContent = G.sound ? 'Sound on' : 'Sound off';
  if (prev && places[prev]) cur = prev; trip = null; hover = null; drag = null; ptrs.clear(); size(); placePair();
  /* come back out of the place she was just in, then settle on the view she left */
  goal.th = home.th; goal.ph = home.ph; goal.d = home.d; goal.t.copy(home.t);
  if (prev && places[prev] && G.started) { cam.t.copy(places[cur].pos); cam.t.y = 1.2; cam.d = 14; cam.ph = 1; cam.th = home.th; } else { cam.th = goal.th; cam.ph = goal.ph; cam.d = goal.d; cam.t.copy(goal.t); }
  say();
}
function leave3() { slow.last = 0; active = false; cv3.hidden = true; labels.hidden = true; G.cv.style.visibility = ''; $('mapui').hidden = true; $('title').hidden = true; $('mapsky').hidden = true; trip = null; }
$('mapsky').addEventListener('click', () => { nightGoal = nightGoal ? 0 : 1; $('mapsky').textContent = nightGoal ? 'Day' : 'Night'; $('mapsky').setAttribute('aria-pressed', !!nightGoal); tone(nightGoal ? 440 : 660, .2, 'sine', .05); });
G.scenes.map = {
  frame(dt) { if (ready && !usingFlat) frame3(dt); else flat.frame(dt); },
  resize() { if (ready && !usingFlat) size(); else flat.resize(); },
  enter(o) { outer = true; const prev = location.hash.slice(1); if (ready) enter3(prev); else { usingFlat = true; flat.enter(o); } },
  leave() { outer = false; if (usingFlat) { usingFlat = false; flat.leave(); } else leave3(); },
  debug: { PLACES: flat.debug.PLACES, visited, places, travel, route, cam, goal, home, get ready() { return ready; }, get failed() { return failed; }, get cur() { return cur; }, get trip() { return trip; }, set night(v) { nightGoal = v ? 1 : 0; }, project(id) { const P = places[id], v = new T3.Vector3(P.pos.x, 2, P.pos.z).project(camera); return [(v.x + 1) / 2 * G.W, (1 - v.y) / 2 * G.H]; } }
};
try {
  renderer = new T3.WebGLRenderer({ canvas: cv3, antialias: true, powerPreference: 'high-performance' });
  renderer.outputEncoding = T3.sRGBEncoding; renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; failed = true; if (active) { leave3(); usingFlat = true; flat.enter({}); } });
  new T3.GLTFLoader().load('world/world.json', gltf => { try { build(gltf); } catch (err) { failed = true; console.warn('The 3D map could not be built; the painted map is used.', err); return; }
    if (outer && usingFlat) { usingFlat = false; flat.leave(); enter3(null); } }, undefined, () => { failed = true; });
} catch (err) { failed = true; }
})();
