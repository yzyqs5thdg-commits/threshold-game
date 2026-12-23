/* The map as a small world you can turn and zoom: the same island, modelled in Blender (see world/) and lit for real.
   Drag to look around, scroll to zoom, tap a place and the two of them walk the roads there (or take the boat).
   Every place has parts that come to life under the pointer; a taxi and an ice-cream van keep to the roads; smoke, steam,
   petals and lamplight come from points the model marks. The painted map stays underneath as a fallback, shown while the
   model loads or wherever 3D is not available. */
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
let cur = 'frontdoor', trip = null, hover = null, night = 0, intro = 0, wasIntro = false;
const places = {}, mats = new Set(), cam = { th: .0, ph: .86, d: 44, t: new T3.Vector3(0, 0, 0) }, goal = { th: 0, ph: .86, d: 44, t: new T3.Vector3(0, 0, 0) }, home = { th: 0, ph: .86, d: 44, t: new T3.Vector3(0, 0, 0) };
const ANIM = W.anims || {}, X = { taps: [], named: {}, proxies: [], ocean: null, far: null, deep: null, clouds: [], gulls: [], boat: null, stars: null, dome: null, beam: null, glows: [], hemi: null, sun: null, movers: [], who: {} };

/* ------------------------------------------------------------------ the page around it */
const MAPLABEL = 'A map of the island in three dimensions. Each place is also a button.'; let lastMap = 0, lost = false;
const cv3 = document.createElement('canvas'); cv3.id = 'scene3d'; cv3.hidden = true; cv3.setAttribute('aria-label', MAPLABEL);
const labels = document.createElement('div'); labels.id = 'm3labels'; labels.hidden = true;
G.cv.after(cv3, labels);

/* games that live at a place: each has its own label there; tapping it walks the two of them over and straight into the game */
const GAMES = [{ id: 'lake', name: 'Turtle race on the Lake', at: 'garden' }, { id: 'cake', name: 'The cake counter', at: 'chai' }, { id: 'flat', name: 'The apartment', at: 'frontdoor' }, { id: 'sneak', name: 'The getaway', at: 'jail' }, { id: 'ring', name: 'The ring', at: 'medal' }, { id: 'reef', name: 'The reef', at: 'mexico' }, { id: 'walk', name: 'The sunset walk', at: 'road' }, { id: 'lib', name: 'The library, then the bar', at: 'tarot' }];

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
  const segs = [], add = (mode, pts, h0, h1) => { if (pts.length > 1) { const len = plen(pts); segs.push({ mode, pts, len, cost: mode === 'hop' ? Math.max(len, 46) : len, h0, h1 }); } }, deck = W.sea + 2.05, ashore = id => { const c = NODE[id], r = rad(id); return [W.crossings[id].shore, [c[0] - r, c[1] - r - 1], stand(id)]; };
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
    for (let k = 0; k < 3; k++) { const key = (Math.round(p[i + k * 3] * 40) + 32768) + (Math.round(p[i + k * 3 + 1] * 40) + 32768) * 65536 + (Math.round(p[i + k * 3 + 2] * 40) + 32768) * 4294967296; let a = at.get(key); if (!a) at.set(key, a = []); a.push(f); lists[f * 3 + k] = a; } }
  for (let v = 0; v < nv; v++) { const f = (v / 3) | 0; let x = 0, y = 0, z = 0; for (const q of lists[v]) if (fu[f * 3] * fu[q * 3] + fu[f * 3 + 1] * fu[q * 3 + 1] + fu[f * 3 + 2] * fu[q * 3 + 2] >= cosT) { x += fn[q * 3]; y += fn[q * 3 + 1]; z += fn[q * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; out[v * 3] = x / l; out[v * 3 + 1] = y / l; out[v * 3 + 2] = z / l; }
  g.setAttribute('normal', new T3.BufferAttribute(out, 3)); return g;
}
/* Paint for the surfaces, worked out from where each point is in the world: grain everywhere, shade gathering towards the ground,
   and courses of brick, roof tiles, planks, paving and thatch where the material calls for them. A material's name says what it is
   ('brick_a85a44'): the part before the underscore picks the paint, and for a few (glass, bulbs, neon, flags) how it behaves. */
const TIME = { value: 0 }, POP = { value: 1 }, NIGHT = { value: 0 }, GRAIN = { value: null }, LOOKO = { bloom: .16, th: .9, vig: .14, ao: .75, aor: .3, ink: 1 }; let ENV = null;
/* What the year does to the map: `SEASON` is how much of it is summer, fall, winter and spring. The islands across the water stay warm all year, and December's stays white. */
const FLAT = { value: 0 }, SEASON = { value: new T3.Vector4(1, 0, 0, 0) };
const YEAR = kind => `uniform vec4 uYear;
vec3 yearly(vec3 p, vec3 c) { vec3 n = normalize(cross(dFdx(p), dFdy(p))); if (dot(n, cameraPosition - p) < 0.) n = -n; float here = smoothstep(${(330 * K + OX).toFixed(2)}, ${(322 * K + OX).toFixed(2)}, p.x), blot = vn(p.xz * 1.1), fine = vn(p.xz * 7. + p.y * 5.), up = step(GROUND - .02, p.y); vec4 y = uYear * here;
` + (kind === 'leaf' ? `  float lum = dot(c, vec3(.3, .6, .1)) / .19, green = smoothstep(0., .04, c.g - c.r), fir = smoothstep(.36, .43, c.b / max(c.g, .01)), t = vn(p.xz * .62 + 3.) * .8 + fine * .2; float turn = green * (1. - fir);
  vec3 fall = mix(mix(vec3(.62, .07, .025), vec3(.86, .24, .03), smoothstep(.2, .45, t)), vec3(.9, .5, .07), smoothstep(.5, .75, t)); vec3 bloom = mix(vec3(.3, .52, .1), mix(vec3(1., .5, .68), vec3(1., .78, .86), fine), smoothstep(.44, .5, vn(p.xz * .55 + 9.)));
  c = mix(c, fall * (.45 + .6 * lum), y.y * turn); c = mix(c, bloom * (.5 + .5 * lum), y.w * turn); c = mix(c, mix(vec3(.3, .33, .31), vec3(.55, .6, .66), fine) * (.5 + .5 * lum), y.z * turn * .85);
  vec2 cq = vec2(p.x + p.z * .55, p.y * 1.15 - p.z * .4) * 6.5; float curl = smoothstep(.05, .015, abs(vn(cq) - .5)) * step(.46, vn(cq * .37 + 8.)); c = mix(c, c * .2, curl * .85); c *= mix(.86, 1.1, step(.5, vn(cq * .3 + 2.)));
` : kind === 'land' || kind === 'grass' ? `  float green = smoothstep(.02, .1, c.g - c.r) * up; vec2 q = p.xz / .13, id = floor(q); float pick = h21(id + 5.), spot = smoothstep(.3, .16, length(fract(q) - (.3 + .4 * vec2(h21(id + 3.1), h21(id + 7.7)))));
  vec2 tq = p.xz / .5, ti = floor(tq), tf = fract(tq) - vec2(h21(ti + 1.) * .6 + .2, h21(ti + 2.) * .5 + .25); float blade = step(abs(tf.y + .06), .1) * smoothstep(.022, .008, abs(abs(tf.x) - (.1 - tf.y) * .45)) * step(.62, h21(ti + 9.)); c = mix(c, c * .42, blade * green * .8); c *= 1. + green * .16 * (step(.52, vn(vec2(p.x * 1.4 + p.z, p.z * 4.2))) - .5);
  c = mix(c, c * mix(vec3(1.7, .84, .5), vec3(2.3, .66, .34), blot), y.y * green * .9); c = mix(c, pick > .8 ? vec3(.8, .16, .04) : pick > .62 ? vec3(.9, .44, .06) : vec3(.62, .3, .08), y.y * green * spot * step(.45, pick) * smoothstep(.25, .6, blot + .2));
  c = mix(c, c * vec3(.86, 1.16, .8), y.w * green); c = mix(c, pick > .9 ? vec3(1., .5, .7) : pick > .8 ? vec3(1.) : vec3(1., .84, .2), y.w * green * spot * step(.7, pick));
` : '') + `  float lie = smoothstep(.28, .6, n.y + (fine - .5) * .3)${kind === 'land' ? ' * smoothstep(SEALINE + .02, SEALINE + .16, p.y + (blot - .5) * .1) * (1. - .55 * smoothstep(.03, .1, c.r - c.g) * up * (.5 + .5 * fine))' : ' * step(SEALINE, p.y)'};
  float grown = smoothstep(1. - y.z * 1.15, 1.15 - y.z * 1.15, blot * .6 + fine * .4 + .12)${kind === 'land' ? '' : ` * mix(${kind === 'leaf' ? '.62, .2, smoothstep(.36, .43, c.b / max(c.g, .01))' : '.95, .25, smoothstep(.45, .7, vn(p.xz * 2.3 + p.y))'})`}; return mix(c, mix(vec3(.8, .87, .97), vec3(.97, .98, 1.), smoothstep(.2, .7, blot * .5 + fine * .5)), lie * grown * .96); }
`;
const LOOK = { metal: 'Metal', plain: 'Plain', brick: 'Brick', tile: 'Tile', plank: 'Plank', stone: 'Stone', leaf: 'Leaf', land: 'Land', shingle: 'Shingle', stucco: 'Stucco', pave: 'Pave', check: 'Check', thatch: 'Thatch', bark: 'Bark', grass: 'Grass', glass: 'Glass', glassd: 'Glass', curtain: 'Curtain', water: 'Water', sand: 'Stucco' };
const EMIS = { curtain: 'Curtain', bulb: 'Bulb', neon: 'Neon' };
const kindOf = m => (m.name === 'land' ? 'land' : m.name.split('_')[0] || 'plain');
const GLSL = `
uniform float uTime; uniform float uNight; uniform sampler2D uGrain; uniform float uDet;
float lkH = 0., lkR = 1.; vec3 lkB = vec3(0.);                 /* what a paint adds besides colour: how far the surface stands out, how dull or polished it is, and which way its grain tips it */
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
vec3 faceN(vec3 p){ return abs(normalize(cross(dFdx(p), dFdy(p)))); }
vec3 triW(vec3 p){ vec3 w = faceN(p); w *= w; w *= w; return w / (w.x + w.y + w.z); }
vec4 gtri(vec3 p, vec3 w, float s){ return texture2D(uGrain, p.zy * s) * w.x + texture2D(uGrain, p.xz * s) * w.y + texture2D(uGrain, p.xy * s) * w.z; }
vec3 gbump(vec3 p, vec3 w, float s){ vec2 a = texture2D(uGrain, p.zy * s).xy - .5, b = texture2D(uGrain, p.xz * s).xy - .5, c = texture2D(uGrain, p.xy * s).xy - .5; return vec3(0., a.y, a.x) * w.x + vec3(b.x, 0., b.y) * w.y + vec3(c.x, c.y, 0.) * w.z; }
float along(vec3 p, vec3 n){ return n.x > n.z ? p.z : p.x; }
float inset(float f, float e){ return smoothstep(0., e, f) * smoothstep(1., 1. - e, f); }
float ground(vec3 p){ return mix(.72, 1., smoothstep(GROUND, GROUND + 1.1, p.y)); }
vec3 lookPlain(vec3 p, vec3 c){ vec3 w = triW(p); float g = texture2D(uGrain, p.zy * .9, 2.).b * w.x + texture2D(uGrain, p.xz * .9, 2.).b * w.y + texture2D(uGrain, p.xy * .9, 2.).b * w.z; lkB = gbump(p, w, 2.3) * .13; lkR = .86 + .3 * g; return c * mix(1., .93 + .13 * g, uDet) * (.97 + .05 * vn(p.xz * 8. + p.y * 6.)) * ground(p); }
vec3 lookStucco(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 1.1), f = gtri(p, w, 5.); lkB = gbump(p, w, 1.1) * .5 + gbump(p, w, 5.) * .4; lkR = 1.1; return c * (.86 + .2 * g.b) * (.92 + .16 * f.b) * ground(p); }
vec3 lookBrick(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y > .7) return lookPlain(p, c); vec3 w = triW(p); float u = along(p, n), row = floor(p.y / .14), q = u / .36 + mod(row, 2.) * .5, face = inset(fract(q), .07) * inset(fract(p.y / .14), .15), id = h21(vec2(floor(q), row));
  vec4 g = gtri(p, w, 5.); lkH = face * (.011 + .005 * g.b); lkB = gbump(p, w, 5.) * .45; lkR = mix(1.15, .92 + .25 * g.b, face); return mix(c * .6 + .06, c * (.8 + .36 * id) * (.8 + .34 * g.b), face) * ground(p); }
vec3 lookTile(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y < .2 || n.y > .97) return lookPlain(p, c); vec3 w = triW(p); float u = along(p, n), row = floor(p.y / .1), ty = fract(p.y / .1), q = u / .17 + mod(row, 2.) * .5, tx = fract(q); vec4 g = gtri(p, w, 6.);
  lkH = smoothstep(0., .14, ty) * (1.2 - ty) * .016 * inset(tx, .1); lkB = gbump(p, w, 6.) * .3; lkR = .7 + .3 * g.b; return c * mix(.6, 1.06, smoothstep(0., .3, ty)) * (1. - .25 * (1. - inset(tx, .09))) * (.88 + .2 * h21(vec2(floor(q), row))) * (.88 + .22 * g.b); }
vec3 lookShingle(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y > .97) return lookPlain(p, c); vec3 w = triW(p); float u = along(p, n), row = floor(p.y / .12), ty = fract(p.y / .12), tx = fract(u / .2 + mod(row, 2.) * .5) - .5; vec4 g = gtri(p, w, 6.);
  float d = ty - (.5 - sqrt(max(0., .25 - tx * tx))) * .7; lkH = smoothstep(0., .2, d) * .012; lkB = gbump(p, w, 6.) * .35; return c * mix(.58, 1.05, smoothstep(0., .22, d)) * (.9 + .18 * h21(vec2(floor(u / .2 + mod(row, 2.) * .5), row))) * (.88 + .22 * g.b); }
vec3 lookPlank(vec3 p, vec3 c){ vec3 n = faceN(p); bool flat_ = n.y > .7; float u = flat_ ? p.x : p.y, l = flat_ ? p.z : along(p, n), id = floor(u / .16), f = fract(u / .16); vec3 a = flat_ ? vec3(1., 0., 0.) : vec3(0., 1., 0.), b = flat_ ? vec3(0., 0., 1.) : (n.x > n.z ? vec3(0., 0., 1.) : vec3(1., 0., 0.));
  vec4 g = texture2D(uGrain, vec2(u * 5.5 + h21(vec2(id, 3.)) * 7., l * .55 + h21(vec2(id, 9.)) * 5.)); float gap = inset(f, .07); lkH = gap * .006; lkB = (a * (g.r - .5) * 1.5 + b * (g.g - .5) * .2) * .55; lkR = .72 + .4 * g.b;
  return c * mix(.6, 1., gap) * (.83 + .3 * g.b) * mix(.9, 1.04, smoothstep(.3, .62, g.a)) * (.92 + .16 * h21(vec2(id, 1.))) * ground(p); }
vec3 lookStone(vec3 p, vec3 c){ vec3 n = faceN(p); vec3 w = triW(p); vec4 g = gtri(p, w, 2.), f = gtri(p, w, 7.); lkB = gbump(p, w, 2.) * .8 + gbump(p, w, 7.) * .5; lkR = 1.05; vec3 o = c * (.78 + .34 * g.b) * (.9 + .2 * f.b); if (n.y > .7) return o * ground(p);
  float u = along(p, n), row = floor(p.y / .24), q = u / .5 + mod(row, 2.) * .5, face = inset(fract(q), .045) * inset(fract(p.y / .24), .09); lkH = face * (.014 + .008 * g.b); return mix(o * .62, o * (.9 + .2 * h21(vec2(floor(q), row))), face) * ground(p); }
vec3 lookPave(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y < .7) return lookPlain(p, c * .9); vec2 q = p.xz / .21, f = fract(q); float face = inset(f.x, .07) * inset(f.y, .07); vec4 g = texture2D(uGrain, p.xz * 2.6); lkH = face * .008; lkB = vec3(g.r - .5, 0., g.g - .5) * .6; lkR = .85 + .3 * g.b;
  return c * mix(.62, .9 + .16 * h21(floor(q)), face) * (.84 + .3 * g.b); }
vec3 lookCheck(vec3 p, vec3 c){ vec3 n = faceN(p); vec2 q = (n.y > .7 ? p.xz : vec2(along(p, n), p.y)) / .1, f = fract(q); float face = inset(f.x, .05) * inset(f.y, .05); lkH = face * .003; lkR = .42; return mix(vec3(.94), c, mod(floor(q.x) + floor(q.y), 2.)) * mix(.7, 1., face) * (.96 + .06 * vn(p.xz * 20.)); }
vec3 lookThatch(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 6.); lkB = gbump(p, w, 6.) * 1.2; lkH = fract(p.y / .17) * .02; return c * (.74 + .3 * vn(vec2((p.x + p.z) * 26., p.y * 3.)) + .16 * g.b) * mix(.66, 1.06, smoothstep(0., .6, fract(p.y / .17))); }
vec3 lookBark(vec3 p, vec3 c){ vec3 n = faceN(p); float u = along(p, n); vec4 g = texture2D(uGrain, vec2(u * 5.5, p.y * .75)), f = texture2D(uGrain, vec2(u * 17., p.y * 3.1)); float ridge = smoothstep(.3, .68, g.b * .7 + f.b * .3);
  lkH = ridge * .012; lkB = vec3(g.r - .5, (g.g - .5) * .25, g.r - .5) * 1.5 + vec3(f.r - .5, 0., f.g - .5) * .6; lkR = 1.12; return c * mix(.5, 1.12, ridge) * (.84 + .3 * f.b) * mix(vec3(1.), vec3(.86, 1., .8), smoothstep(.6, .85, g.a) * .3) * ground(p); }
vec3 lookGrass(vec3 p, vec3 c){ vec4 g = texture2D(uGrain, p.xz * 1.7), g2 = texture2D(uGrain, p.xz * .29 + .37), f = texture2D(uGrain, vec2(p.x * 13. + p.z * 3., p.z * 4.6)); lkB = vec3(g.r - .5, 0., g.g - .5) * 1.1 + vec3(f.r - .5, 0., f.g - .5) * .8; lkR = 1.05;
  vec3 o = c * (.8 + .4 * g.b) * (.86 + .28 * g2.b) * (.88 + .24 * f.b); return mix(o, o * vec3(1.16, 1.05, .68), smoothstep(.5, .8, g2.a) * .32); }
vec3 lookLeaf(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 2.2), f = gtri(p, w, 8.); lkB = gbump(p, w, 2.2) * 1.3 + gbump(p, w, 8.) * .7; lkR = .8 + .3 * f.b; return mix(c, c * vec3(1.18, 1.06, .62), smoothstep(.45, .8, g.a) * .4) * (.68 + .5 * g.b) * (.86 + .26 * f.b) * mix(.72, 1.06, smoothstep(GROUND + .2, GROUND + 1.1, p.y)); }
vec3 lookGlass(vec3 p, vec3 c){ float d = (p.x + p.z) * 1.1 + p.y * 1.5, s = .5 + .5 * sin(d * 6.283); return c * mix(.86, 1.06, smoothstep(GROUND, GROUND + 3.4, p.y)) * (.94 + .1 * vn(p.xz * 5. + p.y * 5.)) + vec3(.1) * s * s * s * (1. - uNight); }
vec2 pane(vec3 p){ vec3 n = faceN(p); return vec2(along(p, n) / .115, p.y / .15); }
vec3 lookCurtain(vec3 p, vec3 c){ vec2 q = pane(p), f = fract(q); return mix(c * (.84 + .26 * h21(floor(q))), c * .5, clamp(step(f.x, .1) + step(f.y, .22), 0., 1.)); }
float emisCurtain(vec3 p){ vec2 q = pane(p), f = fract(q); return step(.1, f.x) * step(.22, f.y) * step(.5, h21(floor(q) + 7.)); }
float emisBulb(vec3 p){ return .62 + .38 * sin(uTime * 2.6 + h21(floor(p.xz * 11.)) * 6.283); }
float emisNeon(vec3 p){ return 1. - .35 * step(.94, fract(uTime * .31)) * step(.5, fract(uTime * 11.)); }
vec3 lookMetal(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 3.); lkB = gbump(p, w, 11.) * .08; lkR = .7 + .7 * g.b; return c * (.9 + .16 * g.b); }
vec3 lookWater(vec3 p, vec3 c){ vec2 a = texture2D(uGrain, p.xz * .8 + uTime * vec2(.02, .013)).rg - .5, b = texture2D(uGrain, p.xz * 2.1 - uTime * vec2(.03, .021)).rg - .5; lkB = vec3(a.x + b.x * .6, 0., a.y + b.y * .6) * 1.5; lkR = .5;
  float w = vn(p.xz * 9. + vec2(uTime * .5, uTime * .3)) + vn(p.xz * 17. - vec2(uTime * .4, 0.)); return c * (.84 + .18 * w) + vec3(.45) * smoothstep(1.5, 1.7, w); }
vec3 lookLand(vec3 p, vec3 c){
  vec4 g = texture2D(uGrain, p.xz * 1.9), g2 = texture2D(uGrain, p.xz * .31 + .4);
  vec3 o = c * (.9 + .14 * vn(p.xz * 13.)) * (.8 + .4 * g.b) * (.84 + .32 * g2.b); float up = step(GROUND - .004, p.y), warm = c.r - c.g; o = mix(o, o * vec3(1.16, 1.04, .7), smoothstep(.5, .8, g2.a) * .35 * smoothstep(.02, .1, -warm));
  lkB = vec3(g.r - .5, 0., g.g - .5) * .9;
  /* the paths are cobbled, with a darker kerb where they meet the grass */
  float road = smoothstep(.03, .1, warm) * up; vec2 q = p.xz / .1; q.x += mod(floor(q.y), 2.) * .5; vec2 f = fract(q) - .5;
  float cob = smoothstep(.5, .34, max(abs(f.x), abs(f.y)) + .1 * length(f)); o = mix(o, c * mix(.62, .9 + .2 * h21(floor(q)), cob) * (.84 + .3 * g.b), road); lkH = cob * road * .012;
  o = mix(o, c * .66, smoothstep(-.02, .03, warm) * (1. - smoothstep(.03, .09, warm)) * up * .7);
  /* flowers in the grass */
  vec2 gq = p.xz / .17, id = floor(gq); float pick = h21(id), spot = smoothstep(.17, .07, length(fract(gq) - (.25 + .5 * vec2(h21(id + 3.1), h21(id + 7.7)))));
  o = mix(o, pick > .975 ? vec3(1., .45, .62) : pick > .95 ? vec3(1., .86, .25) : vec3(1.), spot * step(.92, pick) * smoothstep(.02, .1, -warm) * up);
  /* and the tide coming and going on the sand */
  float tide = SEALINE + .007 * sin(uTime * .8 + p.x * .5 + p.z * .35); o = mix(o, vec3(1.), .55 * exp(-pow((p.y - tide) / .0045, 2.)));
  /* under the water the sand goes dark with the sea at night */
  return o * mix(vec3(1.), vec3(.32, .11, .22), uNight * smoothstep(SEALINE, SEALINE - .3, p.y)); }
/* the surface tipped by its grain and by whatever stands out of it (bricks from their mortar, planks from their gaps) */
vec3 relief(vec3 vpos, vec3 n, vec3 wp){ float keep = uDet * smoothstep(.09, .02, length(fwidth(wp))); n = normalize(n + (viewMatrix * vec4(lkB, 0.)).xyz * keep);
  vec2 dH = vec2(dFdx(lkH), dFdy(lkH)) * keep; vec3 sx = dFdx(vpos), sy = dFdy(vpos), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1) * (gl_FrontFacing ? 1. : -1.); return normalize(abs(det) * n - sign(det) * (dH.x * r1 + dH.y * r2)); }`;
function dress(m) {
  const kind = m.userData.kind || (m.userData.kind = kindOf(m)), look = LOOK[kind] || 'Plain', em = EMIS[kind], det = m.userData.det || (m.userData.det = { value: 1 });
  const cloth = kind === 'flag' ? 'transformed.z += sin(transformed.x * .9 - uTime * 5. + modelMatrix[3].x * 3.) * .1 * transformed.x;' : kind === 'hang' ? 'transformed.z += sin(transformed.x * .5 + uTime * 2.4 + modelMatrix[3].x) * .14 * max(0., -transformed.y);' : kind === 'sway' ? 'transformed.z += sin(transformed.x * .55 + uTime * 2.6 + modelMatrix[3].z) * .22;' : kind === 'leaf' ? 'float lw = uTime * 2.3 + dot(position, vec3(.83, .57, .71)) + modelMatrix[3].x * 7.; transformed += uSway * vec3(sin(lw) + .6 * sin(uTime * .9 + modelMatrix[3].x * 3. + position.y * .05), .5 * cos(lw * 1.31), cos(lw * .77));' : '';
  /* nothing on the map is quite straight: walls lean and roofs dip, a little, and everything that stands together leans together */
  const wonk = m.userData.year && !/^(land|leaf|flag|hang|sway)$/.test(kind) ? 'vec3 wq = modelMatrix[3].xyz; transformed.xz += transformed.y * vec2(sin(wq.x * 1.9 + wq.z * 2.3), sin(wq.z * 1.7 - wq.x * 2.9)) * .055;' : '';
  m.extensions = { derivatives: true };
  const year = m.userData.year && !/^(glass|glassd|curtain|bulb|neon|glow|water|clear|beam|lit|flag|hang|sway|ice|metal)$/.test(kind);          /* only what is out on the map knows what month it is */
  m.onBeforeCompile = sh => { sh.uniforms.uTime = TIME; sh.uniforms.uYear = SEASON; sh.uniforms.uNight = NIGHT; sh.uniforms.uGrain = GRAIN; sh.uniforms.uDet = det; sh.uniforms.uSway = m.userData.sway || (m.userData.sway = { value: 0 });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nuniform float uTime, uSway;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + cloth + wonk).replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n#define GROUND ' + (W.top * K).toFixed(3) + '\n#define SEALINE ' + ((W.sea + .62) * K).toFixed(4) + '\n' + GLSL + (year ? YEAR(kind) : '')).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = ' + (year && kind === 'leaf' ? 'diffuseColor.rgb * mix(.7, 1.04, smoothstep(GROUND + .2, GROUND + 1.1, vWp.y));' : 'look' + look + '(vWp, diffuseColor.rgb);') + (year ? '\ndiffuseColor.rgb = yearly(vWp, diffuseColor.rgb);' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * mix(1., lkR, uDet), .06, 1.);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = relief(-vViewPosition, normal, vWp);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (em ? 'totalEmissiveRadiance *= emis' + em + '(vWp);' : ''));
    if (m.userData.body) sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = .5;'); };
  m.customProgramCacheKey = () => 'look' + (m.userData.body ? 'body' : '') + look + (em || '') + (cloth ? kind : '') + (wonk ? 'wonk' : '') + (year ? 'year' + (/^(leaf|land|grass)$/.test(kind) ? kind : '') : '');
}

/* The sea: it takes its colour from the water and its light from the sky. Looked straight down into it is clear (the sand shows
   through near the shore); looked across, it mirrors the sky; and the sun lies on it in broken pieces, because the surface is
   never still. `solid` is the same water out beyond the sand, where there is nothing under it to see. */
function seaPaint(solid) {
  const m = new T3.ShaderMaterial({ transparent: !solid, extensions: { derivatives: true }, uniforms: { uGrain: GRAIN, uTime: TIME, uNight: NIGHT, low: { value: C(0xd1e6f2) }, high: { value: C(0x4c8ce6) }, sunCol: { value: C(0xfff2d1) }, body: { value: C(0x2f9ec4) }, sunDir: { value: new T3.Vector3(.4, .8, .3) }, solid: { value: solid ? 1 : 0 } },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform sampler2D uGrain; uniform float uTime, uNight, solid; uniform vec3 body, sunDir, low, high, sunCol;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
      void main() { vec3 v = normalize(cameraPosition - vW); vec2 p = vW.xz; float calm = smoothstep(.2, .02, length(fwidth(p)));
        vec2 a = texture2D(uGrain, p * .23 + uTime * vec2(.012, .008)).rg - .5, b = texture2D(uGrain, p * .61 - uTime * vec2(.02, .014)).rg - .5, c = texture2D(uGrain, p * 1.7 + uTime * vec2(.03, -.024)).rg - .5;
        vec3 n = normalize(vec3((a.x + b.x * .7 + c.x * .45) * 1.2 * calm, 1., (a.y + b.y * .7 + c.y * .45) * 1.2 * calm)); float cs = max(0., dot(n, v)), F = .03 + .97 * pow(1. - cs, 5.); vec3 r = reflect(-v, n); r.y = abs(r.y);
        vec3 sky = mix(low, high, smoothstep(0., .7, r.y));
        float s = max(0., dot(r, normalize(sunDir))); vec3 glit = sunCol * (pow(s, 260.) * 5. + pow(s, 24.) * .22);
        vec3 col = body * (.84 + .3 * texture2D(uGrain, p * .09 + 3.).b) * (.92 + .5 * (a.x + b.x)); { /* laid on in dabs: long flat strokes of a darker and a lighter blue, a few of the sky's own colour, and short white ones that come and go */
          float w = uTime * .16, s1 = vn(p * vec2(.24, .7) + vec2(w * .3, 0.)), s2 = vn(p * vec2(.8, 2.7) + vec2(-w, w * .4)), s3 = vn(p * vec2(1.5, 5.2) + vec2(w * 1.4, 4.)), aa = .02 + length(fwidth(p)) * .8;
          col = body * mix(.84, 1.02, smoothstep(.48 - aa, .48 + aa, s1 * .65 + s2 * .35)); col = mix(col, body * 1.16 + .03, smoothstep(.66 - aa, .66 + aa, s2 * .75 + s1 * .25) * .8); col = mix(col, mix(low, high, .35), smoothstep(.76 - aa, .76 + aa, s2) * .3); col = mix(col, body * .62, smoothstep(.75 - aa, .75 + aa, s3 * .8 + (1. - s1) * .2) * .55); col = mix(col, vec3(1.), smoothstep(.8 - aa, .8 + aa, s3 * .7 + s1 * .3) * .75); }
        col = mix(col, sky, F * .7) + glit * .6; gl_FragColor = vec4(col, mix(mix(.68, .98, F), 1., solid));
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });
  m.color = m.uniforms.body.value; m.specular = new T3.Color(); m.shininess = 0; return m;
}
/* What polished things reflect: a sky that pales to the horizon, a low sun, a window's worth of brightness to one side, and the
   dark of the ground below. Nothing in particular, but metal and glass need something to shine with. */
function surround() {
  try { const s = new T3.Scene(); s.add(new T3.Mesh(new T3.SphereGeometry(50, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; void main() { vec3 n = normalize(d); float h = n.y; vec3 c = h > 0. ? mix(vec3(.95, .93, .9), vec3(.42, .6, .9), smoothstep(0., .8, h)) : mix(vec3(.5, .46, .4), vec3(.15, .14, .13), smoothstep(0., -.7, h));
        c += vec3(1., .95, .85) * (pow(max(0., dot(n, normalize(vec3(.5, .7, .4)))), 40.) * 6. + smoothstep(.06, 0., abs(h - .02)) * .5) + vec3(2.5) * smoothstep(.93, .97, dot(n, normalize(vec3(-.6, .5, -.5)))); gl_FragColor = vec4(c, 1.);
        #include <encodings_fragment>
      }` })));
    const pm = new T3.PMREMGenerator(renderer), t = pm.fromScene(s, .02).texture; pm.dispose(); return t; } catch (err) { return null; }
}
/* Take a model in: smooth its normals, say what casts a shadow, and set every material up for its kind. */
/* Things that stand in many places (the trees, mostly) are in the model once, with a line for each place they stand. Here they are
   gathered into one piece for each kind of paint, so that drawing them is no more work than if they had all been modelled. */
function gather(root, cell) {                                               /* cell: also split by how far along x, so what is out of view is not drawn */
  const src = root.children.filter(o => o.name.startsWith('copy_')); if (!src.length) return; root.updateMatrixWorld(true);
  const inv = new T3.Matrix4().copy(root.matrixWorld).invert(), flat = new Map(), by = new Map();
  for (const o of src) o.traverse(c => { if (!c.isMesh) return; let g = flat.get(c.geometry); if (!g) flat.set(c.geometry, g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry).attributes.position.array);
    const m = new T3.Matrix4().multiplyMatrices(inv, c.matrixWorld).elements, key = cell ? c.material.uuid + '|' + Math.floor(m[12] / cell) : c.material; let e = by.get(key); if (!e) by.set(key, e = { n: 0, parts: [], mat: c.material }); e.parts.push([g, m]); e.n += g.length; });
  for (const e of by.values()) { const mat = e.mat, out = new Float32Array(e.n); let k = 0;
    for (const [g, m] of e.parts) for (let i = 0; i < g.length; i += 3) { const x = g[i], y = g[i + 1], z = g[i + 2]; out[k++] = m[0] * x + m[4] * y + m[8] * z + m[12]; out[k++] = m[1] * x + m[5] * y + m[9] * z + m[13]; out[k++] = m[2] * x + m[6] * y + m[10] * z + m[14]; }
    const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(out, 3)); const mesh = new T3.Mesh(geo, mat); mesh.name = 'deco_copies'; root.add(mesh); }
  for (const o of src) root.remove(o);
}
const CREASED = new WeakMap();                                              /* the same model stood in several places is smoothed once */
function adopt(root, mats) {
  root.traverse(o => { if (!o.isMesh) return; const land = o.material.name === 'land'; if (land) o.geometry.computeVertexNormals(); else { const g0 = o.geometry; let g1 = CREASED.get(g0); if (!g1) CREASED.set(g0, g1 = creased(g0, 42)); o.geometry = g1; } const k = kindOf(o.material); o.castShadow = !land && !/^(clear|beam|glass|glassd|glow|bulb|neon|water|flag|hang|sway|lit)$/.test(k); o.receiveShadow = k !== 'beam' && k !== 'lit'; if (k === 'clear' || k === 'beam') o.renderOrder = 2; mats.add(o.material); });
  for (const m of mats) { if (m.userData.kind) continue; const k = m.userData.kind = kindOf(m), c0 = m.userData.c0 = m.color.clone(); m.flatShading = false; m.metalness = k === 'metal' ? (ENV ? .88 : .3) : 0; m.side = T3.DoubleSide; const env = !ENV ? 0 : k === 'metal' ? 1 : k === 'clear' ? .9 : k === 'water' ? .55 : /^(glass|glassd)$/.test(k) ? .45 : 0; if (env) { m.envMap = ENV; m.envMapIntensity = m.userData.env = env; }
    m.roughness = k === 'metal' ? (ENV ? .3 : .38) : /^(glass|glassd|curtain|water|clear)$/.test(k) ? .18 : k === 'land' ? .95 : .82;
    if (k === 'clear') { m.transparent = true; m.opacity = .42; m.depthWrite = false; } if (k === 'beam') { m.transparent = true; m.opacity = .16; m.depthWrite = false; m.blending = T3.AdditiveBlending; m.emissive.copy(m.color); m.fog = false; }
    if (k === 'lit') { m.emissive.copy(c0); m.emissiveIntensity = .92; m.color.copy(c0).multiplyScalar(.12); }                      /* a screen, or the sky through a window: it shows its own colour whatever the light */
    dress(m); m.needsUpdate = true; }
  return mats;
}
/* How the lit kinds look for a given hour: n is 0 by day and 1 at night (indoors, how far the lamps are up). */
function mood(mats, n, lit = 0) {
  NIGHT.value = n;
  for (const m of mats) { const k = m.userData.kind, c0 = m.userData.c0; if (m.userData.env) m.envMapIntensity = m.userData.env * lerp(1, .4, n);
    if (k === 'glass') { const w = Math.max(n, lit); m.color.copy(c0).lerp(C(0xffd98a), w).lerp(C(0xe8862a), lit); m.emissive.copy(C(0x7fb0cc).lerp(C(0xffc86a), w).lerp(C(0xf08a28), lit)); m.emissiveIntensity = lerp(.22, 1.5, n) + lit * .35; }
    else if (k === 'glassd') { m.emissive.copy(C(0x6f9ac0)); m.emissiveIntensity = lerp(.2, .1, n); }
    else if (k === 'curtain') { m.emissive.copy(C(0xffd98a)); m.emissiveIntensity = n * 1.5; }
    else if (k === 'glow') { m.emissive.copy(c0); m.emissiveIntensity = .1 + n * 1.5; }
    else if (k === 'bulb') { m.emissive.copy(c0); m.emissiveIntensity = .3 + n * 1.5; }
    else if (k === 'neon') { m.emissive.copy(c0); m.emissiveIntensity = .75 + n * 1.5; }
    else if (k === 'water') { m.color.copy(c0).lerp(C(0x1c3a70), n * .7); }
    else if (k === 'beam') { m.opacity = .05 + n * .2; } }
}

/* ------------------------------------------------------------------ building the world once the model has arrived */
function gradient(stops) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; }
/* a cloud in thick white paint, blue in its folds, with the pen gone over it in a few curls */
function cloudPaint(k) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d'), r = G.toon && G.cast ? G.cast.rnd(31 + k * 7) : Math.random, B = []; for (let i = 0; i < 9; i++) { const u = i / 8, hgt = Math.sin(u * Math.PI); B.push([110 + u * 548, 275 - hgt * (70 + r() * 70), 46 + hgt * 58 + r() * 16]); }
  const shape = () => { g.beginPath(); for (const [x, y, q] of B) { g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.rect(110, 235, 548, 62); }; g.fillStyle = '#fffdf8'; shape(); g.fill(); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 120; i++) { const y = 200 + r() * 130; g.fillStyle = ['#cfe0ee', '#e4ecf4', '#f6dfe0', '#ffffff'][(r() * 4) | 0]; g.globalAlpha = .22 + .3 * r(); g.beginPath(); g.ellipse(90 + r() * 590, y, 30 + r() * 60, 5 + r() * 12, (r() - .5) * .3, 0, TAU); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#2a2430'; g.lineCap = 'round'; for (const [i, [x, y, q]] of B.entries()) { const a0 = Math.PI * (1.02 + r() * .12), a1 = Math.PI * (1.86 + r() * .1); for (let a = a0; a < a1; a += .09) { const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q; if (B.some((b, n) => n !== i && Math.hypot(px - b[0], py - b[1]) < b[2] - 2)) continue; g.lineWidth = 2.6 + 2.8 * Math.sin((a - a0) * 2.4) ** 2; g.beginPath(); g.arc(x, y, q, a, a + .1); g.stroke(); }
    if (i % 2) { g.lineWidth = 2.6; g.beginPath(); g.arc(x + 6, y + 18, q * .42, Math.PI * 1.1, Math.PI * 1.75); g.stroke(); } } g.lineWidth = 3.4; g.beginPath(); g.moveTo(96, 298); g.quadraticCurveTo(230, 306, 330, 298); g.moveTo(390, 300); g.quadraticCurveTo(540, 308, 664, 296); g.stroke();
  const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t;
}
function person(who) {
  const c = document.createElement('canvas'); c.width = 200; c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.minFilter = T3.LinearFilter;
  const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, alphaTest: .02 })); sp.center.set(.5, 12 / 256); const hgt = 2.9; sp.scale.set(hgt * 200 / 256, hgt, 1); if (G.k3.look) G.k3.look.clean(sp); scene.add(sp);
  return { who, c, g: c.getContext('2d'), tex, sp, dir: 1, phase: who === 'f' ? 1.4 : 0, walk: 0, pos: new T3.Vector3(), last: new T3.Vector3(), tick: 0 };
}
function build(gltf) {
  scene = new T3.Scene(); scene.fog = new T3.Fog(0xdfeaf0, 80, 300);
  camera = new T3.PerspectiveCamera(34, 1, .5, 900);
  world = new T3.Group(); world.scale.setScalar(K); world.position.set(OX, 0, OZ); scene.add(world); world.add(gltf.scene); scene.updateMatrixWorld(true);
  gather(gltf.scene); gltf.scene.traverse(o => { if (o.isMesh) Object.assign(o.material.userData, { year: 1, det: FLAT }); });
  adopt(gltf.scene, mats);
  /* each place becomes one group with its moving parts, so it can be picked, ringed and labelled as a whole */
  const kids = gltf.scene.children.slice(); for (const o of kids) X.named[o.name] = o;
  for (const id in W.places) { const base = X.named['place_' + id]; if (!base) continue;
    const grp = new T3.Group(); grp.position.copy(base.position); gltf.scene.add(grp); grp.updateMatrixWorld(true);
    for (const o of kids) if (o === base || o.name.startsWith('place_' + id + '_')) grp.attach(o);
    const all = new T3.Box3().setFromObject(grp), sz = all.getSize(new T3.Vector3()), mid = all.getCenter(new T3.Vector3());
    /* an unseen box around the whole place is what the pointer finds, so there is no need to hit a thin railing exactly */
    const proxy = new T3.Mesh(new T3.BoxGeometry(sz.x, sz.y, sz.z), new T3.MeshBasicMaterial({ visible: false })); proxy.position.copy(mid); proxy.userData.pid = id; scene.add(proxy); X.proxies.push(proxy);
    places[id] = { id, name: NAMES[id] || id, grp, pos: V(W.places[id][0], W.places[id][1]), top: all.max.y + .5, r: W.radii[id], h: 0, box: all }; }
  for (const o of kids) if (ANIM[o.name]) { const id = (/^place_([a-z]+)_/.exec(o.name) || [])[1], m = { o, id: places[id] ? id : null, a: ANIM[o.name], p0: o.position.clone(), q0: o.quaternion.clone(), ang: 0, kick: 0, boost: 0, u: 0, s: 0, th: 0 }; X.movers.push(m); if (m.a.orbit) m.u = m.a.orbit[6] || 0; if (m.a.tap) { X.taps.push(m); o.traverse(c => { c.userData.tap = m; }); } }
  { const tx = X.named.deco_taxi, L = Object.keys(W.places).filter(id => !isle(id) && landRoute('frontdoor', id)), town = L.filter(id => !/winter|globes|dream/.test(id));      /* more cabs, each on a round of its own */
    const bare = f => { const l = []; tx.traverse(c => { l.push([c, c.userData]); c.userData = {}; }); const o = f(); for (const [c, d] of l) c.userData = d; return o; };      /* a copy does not take what a tap on the first one does */
    if (tx) for (let i = 0; i < 4; i++) { const o = bare(() => tx.clone()); gltf.scene.add(o); const d = [0, 1, 2, 3].map(k => town[(i * 5 + k * (3 + i)) % town.length]).filter((q, k, a) => q !== a[k - 1]); if (d[0] !== d[d.length - 1]) d.push(d[0]); X.movers.push({ o, id: null, a: { drive: d, speed: 15 + i * 3 }, p0: o.position.clone(), q0: o.quaternion.clone(), ang: 0, kick: 0, boost: 0, u: 0, s: 40 + i * 90, th: 0 }); }
    /* and everybody else who lives here */
    if (G.k3.city) { const stand_ = [], free = {}; let sd = 5; const rr = () => { sd = (sd * 16807 + 11) % 2147483647; return (sd % 9973) / 9973; };
      for (const id of town) { const [x, y] = W.places[id], R0 = W.radii[id]; for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (rr() - .5) * 2, q = R0 * (.94 + rr() * .1); stand_.push([x + Math.cos(a) * q, y + Math.sin(a) * q, W.top + .45, null, null]); } }
      for (const id of ['bahamas', 'mexico', 'puntacana']) for (let k = 0; k < 7; k++) { const [x, y] = W.places[id], a = -Math.PI / 2 + (rr() - .5) * 2.6, q = W.radii[id] * (1 + rr() * .25); stand_.push([x + Math.cos(a) * q, y + Math.sin(a) * q, W.top + .1, 0, null]); }
      for (const id of ['winter', 'globes']) if (W.places[id]) for (let k = 0; k < 8; k++) { const [x, y] = W.places[id], a = -Math.PI / 2 + (rr() - .5) * 2.6, q = W.radii[id] * (.95 + rr() * .15); stand_.push([x + Math.cos(a) * q, y + Math.sin(a) * q, W.top + .1, 2, null]); }
      X.city = G.k3.city({ scene, V: (x, y, h) => V(x, y, h == null ? W.top + .35 : h), along, walkers: G.W < 700 ? 60 : 96, stand: stand_, path: (from, r) => { const pool = r() < .86 ? town : L, a = from || pool[Math.floor(r() * pool.length)]; let b = a; while (b === a) b = pool[Math.floor(r() * pool.length)]; const pts = walkLine(landRoute(a, b), a, b); return { pts, len: plen(pts), to: b }; } }); } }
  /* the roads the taxi and the van keep to: the same lines the two of them walk, joined into a loop */
  for (const m of X.movers) if (m.a.drive) { const pts = []; for (let i = 1; i < m.a.drive.length; i++) for (const q of walkLine(landRoute(m.a.drive[i - 1], m.a.drive[i]), m.a.drive[i - 1], m.a.drive[i])) { const l = pts[pts.length - 1]; if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > .5) pts.push(q); } m.path = { pts, len: plen(pts) }; m.s = Math.random() * m.path.len; }
  X.boat = X.named.boat;
  /* the sea: clear enough to show the sand shelving away beneath it, rolling near the island and still out to the horizon */
  const og = new T3.PlaneGeometry(190, 130, 152, 104); og.rotateX(-Math.PI / 2); X.ocean = new T3.Mesh(og, seaPaint(false)); X.ocean.position.y = (W.sea + .6) * K; X.ocean.renderOrder = -1; X.ocean.userData.base = og.attributes.position.array.slice(); scene.add(X.ocean);
  const ring = new T3.Shape(); ring.moveTo(-1200, -1200); ring.lineTo(1200, -1200); ring.lineTo(1200, 1200); ring.lineTo(-1200, 1200); const hole = new T3.Path(); hole.moveTo(-94.6, -64.6); hole.lineTo(-94.6, 64.6); hole.lineTo(94.6, 64.6); hole.lineTo(94.6, -64.6); ring.holes.push(hole);
  X.far = new T3.Mesh(new T3.ShapeGeometry(ring).rotateX(-Math.PI / 2), seaPaint(true)); X.far.position.y = (W.sea + .6) * K; scene.add(X.far);
  { const dm = new T3.MeshStandardMaterial({ color: C(0x1f6a94), roughness: .95 }); dm.name = 'land'; dress(dm); X.deep = new T3.Mesh(new T3.PlaneGeometry(190, 130).rotateX(-Math.PI / 2), dm); X.deep.position.y = (W.sea - 6.5) * K - .004; X.deep.receiveShadow = true; scene.add(X.deep); }
  /* soft shade on the ground under every place, so nothing looks set down on top of the map */
  const shade = gradient([[0, 'rgba(10,20,10,.75)'], [.55, 'rgba(10,20,10,.4)'], [1, 'rgba(10,20,10,0)']]);
  for (const id in places) { const m = new T3.Mesh(new T3.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ map: shade, transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.copy(places[id].pos).y += .015; m.scale.setScalar(places[id].r * K * 3); m.renderOrder = -2; scene.add(m); }
  /* light: a sky that fills the shadows and a sun that casts them */
  X.hemi = new T3.HemisphereLight(0xffffff, 0xffffff, .8); scene.add(X.hemi);
  X.sun = new T3.DirectionalLight(0xffffff, 1.2); X.sun.position.set(-26, 46, 30); X.sun.castShadow = true; const sh = X.sun.shadow; sh.mapSize.set(2048, 2048); sh.camera.left = -34; sh.camera.right = 34; sh.camera.top = 34; sh.camera.bottom = -34; sh.camera.near = 5; sh.camera.far = 150; sh.bias = -.0005; sh.normalBias = .05; sh.radius = 4; scene.add(X.sun, X.sun.target);
  /* the sky: a dome shaded from horizon to zenith, and stars for the night */
  const dg = new T3.SphereGeometry(600, 24, 14); dg.setAttribute('color', new T3.BufferAttribute(new Float32Array(dg.attributes.position.count * 3), 3)); X.dome = new T3.Mesh(dg, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide, fog: false, depthWrite: false })); scene.add(X.dome);
  { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.asin(.06 + Math.random() * .94), r = 560; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; } const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.BufferAttribute(p, 3)); X.stars = new T3.Points(sg, new T3.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(X.stars); }
  /* clouds that drift and drop their shadows on the island */
  X.cloudMat = { color: new T3.Color(1, 1, 1) }; const puffs = [0, 1, 2].map(cloudPaint);
  for (let i = 0; i < 8; i++) { const c = new T3.Sprite(new T3.SpriteMaterial({ map: puffs[i % 3], transparent: true, opacity: .95, depthWrite: false, fog: false, toneMapped: false })), w = 7 + (i * 5 % 4) * 1.5; c.scale.set(i % 2 ? w : -w, w * .5, 1); c.renderOrder = 7; Object.assign(c.userData, { m: c.material, a: i / 8 * TAU, v: .012 + (i % 3) * .004, h: 8.5 + (i % 3) * 1.5, k: 1 + (i % 2) * .12 }); if (G.k3.look) G.k3.look.clean(c); scene.add(c); X.clouds.push(c); }
  /* gulls */
  const gm = new T3.MeshBasicMaterial({ color: 0xffffff, side: T3.DoubleSide }), wing = () => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array([0, 0, -.12, 0, 0, .12, .7, 0, 0]), 3)); return g; };
  for (let i = 0; i < 6; i++) { const b = new T3.Group(), l = new T3.Mesh(wing(), gm), r = new T3.Mesh(wing(), gm); r.scale.x = -1; b.add(l, r); b.userData = { l, r, a: i * 1.1, rad: 9 + i * 3.4, cx: -8 + (i % 3) * 12, cz: -3 + (i % 2) * 7, h: 6 + (i % 3) * 1.4, v: .22 + (i % 3) * .05 }; scene.add(b); X.gulls.push(b); }
  /* night: a beam from the lighthouse and a warm glow at every place */
  const lh = V(W.lighthouse[0], W.lighthouse[1], W.sea + 26.4); X.beam = new T3.Group(); X.beam.position.copy(lh); for (const d of [0, Math.PI]) { const cone = new T3.Mesh(new T3.ConeGeometry(1.5, 24, 16, 1, true).rotateZ(Math.PI / 2).translate(12, 0, 0), new T3.MeshBasicMaterial({ color: C(0xffe9a6), transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide, fog: false })); cone.rotation.y = d; X.beam.add(cone); } scene.add(X.beam);
  const gt = gradient([[0, 'rgba(255,214,140,.9)'], [.4, 'rgba(255,190,110,.35)'], [1, 'rgba(255,180,100,0)']]);
  for (const id in places) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: gt, transparent: true, opacity: 0, blending: T3.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); s.position.copy(places[id].pos).y += 1.3; s.scale.setScalar(7.5); scene.add(s); X.glows.push(s); }
  X.who.j = person('j'); X.who.f = person('f');
  /* a label for every place: a real button, so the map also works from the keyboard */
  for (const id in places) { const b = document.createElement('button'); b.type = 'button'; b.className = 'm3l'; b.addEventListener('click', () => travel(id)); b.addEventListener('pointerenter', () => { if (!trip) setHover(id); }); b.addEventListener('pointerleave', () => { if (hover === id) setHover(null); }); b.addEventListener('focus', () => { if (!trip) setHover(id); }); labels.append(b); places[id].label = b; { const t = places[id].name.replace(/^The (?=\S)/, ''); places[id].short = t[0].toUpperCase() + t.slice(1); } }
  for (const g of GAMES) { if (!G.scenes[g.id] || !places[g.at]) continue; const b = document.createElement('button'); b.type = 'button'; b.className = 'm3l game'; { const t = document.createElement('span'); t.textContent = g.name; b.append(t); } b.setAttribute('aria-label', g.name); b.addEventListener('click', () => travel(g.at, g.id)); b.addEventListener('pointerenter', e => { if (!trip && e.pointerType === 'mouse') setHover(g.at); }); b.addEventListener('pointerleave', () => { if (hover === g.at) setHover(null); }); b.addEventListener('focus', () => { if (!trip) setHover(g.at); }); labels.append(b); g.label = b; }
  fxInit(); X.drift = []; { const main = [V(4, 0).x, V(328, 0).x, -10.6, 10.6];
    drift(1, 620, main, [6], [[.93, .55, .14], [.86, .3, .12], [.96, .76, .26], [.72, .2, .1]], .19, .5, .5); drift(2, 1300, main, [1], [[1, .98, .94]], .15, .7, .3); drift(3, 560, main, [3], [[1, .7, .82], [1, .84, .9], [1, 1, 1]], .16, .42, .6);
    if (W.snow) { const a = V(W.snow[0] - W.snow[2], W.snow[1] + W.snow[3] + 6), b = V(W.snow[0] + W.snow[2], W.snow[1] - W.snow[3] - 6); drift(null, 420, [a.x, b.x, a.z, b.z], [1], [[1, .98, .94]], .12, .4, .2, 3.6); } }
  X.disc = new T3.Sprite(new T3.SpriteMaterial({ map: gradient([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,1)'], [.27, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]), transparent: true, fog: false, depthWrite: false, toneMapped: false })); X.disc.scale.setScalar(150); X.disc.renderOrder = -5; scene.add(X.disc);
  sky(); frameHome(); placePair(); ready = true;
}
/* The day runs from sunrise (0) to sunset (1), and the year from summer (0) through fall and winter to spring (3). Each slider sets a goal and the map drifts to it. */
const tone0 = new T3.Color(), DUSK = new T3.Color(.93, .82, .8);
let day = .56, dayGoal = .56, year = 0, yearGoal = 0;
/*           hour  high in the sky  half way  at the horizon  the sun     how strong  the open light  the sea   lamps */
const DAY = [[0, 0x8a9ee0, 0xf3b9cf, 0xffc79a, 0xffb48c, 1.2, .56, 0x5a93bc, .62], [.14, 0x6fa8ea, 0xc9d8f0, 0xffe6c4, 0xffd9ae, 1.42, .54, 0x3c9cc4, .22], [.34, 0x4f9fe6, 0x9ccbee, 0xdcecf2, 0xfff0d8, 1.55, .52, 0x2f9ec4, 0], [.66, 0x4f9fe0, 0x9ccbee, 0xdcecf2, 0xfff0d8, 1.55, .52, 0x2f9ec4, 0], [.84, 0x5c90dc, 0xf2cfa8, 0xffd591, 0xffcb84, 1.5, .5, 0x3f8fb0, .3], [1, 0x5b56b0, 0xf0799a, 0xff9d58, 0xff9a5a, 1.3, .54, 0x55699e, .85]];
const tones = u => { let i = 0; while (i < DAY.length - 2 && u > DAY[i + 1][0]) i++; const a = DAY[i], b = DAY[i + 1], k = sm(clamp((u - a[0]) / (b[0] - a[0]), 0, 1)); return a.map((v, q) => (q && q !== 5 && q !== 6 && q !== 8 ? C(v).lerp(C(b[q]), k) : lerp(v, b[q], k))); };
function sky() {
  const u = day, i0 = Math.floor(year), f = sm(year - i0), w = [0, 0, 0, 0]; w[i0 % 4] = 1 - f; w[(i0 + 1) % 4] += f; SEASON.value.set(...w);
  const [, top, mid, hor, light, power, open, sea, lamps] = tones(u), n = night = lamps, pos = X.dome.geometry.attributes.position, col = X.dome.geometry.attributes.color, c = new T3.Color(), dull = w[2] * (1 - n) * .55;
  top.lerp(C(0xa9c4dc), dull); mid.lerp(C(0xcfdfea), dull); hor.lerp(C(0xeef4f8), dull * .7); sea.lerp(C(0x4f8ca6), dull); sea.lerp(mid, n * .38); light.lerp(C(0xf4f6ff), dull * .5).lerp(C(0xffd9a0), w[1] * .35);
  for (let i = 0; i < pos.count; i++) { const k = clamp(pos.getY(i) / 600, 0, 1); c.copy(hor).lerp(mid, sm(clamp(k / .22, 0, 1))).lerp(top, sm(clamp((k - .16) / .6, 0, 1))); col.setXYZ(i, c.r, c.g, c.b); } col.needsUpdate = true;
  scene.fog.color.copy(hor); X.hemi.color.copy(C(0xdcecff).lerp(mid, n * .6)); X.hemi.groundColor.copy(C(0xb8a888).lerp(C(0x8a6a8a), n * .7)); X.hemi.intensity = open + w[2] * .05; X.sun.color.copy(light); X.sun.intensity = power - w[2] * .2;
  const a = lerp(.24, Math.PI - .24, u); X.sun.position.set(Math.cos(a) * 46, 9 + Math.sin(a) * 34, 24); X.disc.position.set(Math.cos(a) * 520, -10 + Math.sin(a) * 330, -260); X.disc.material.color.copy(light).lerp(C(0xffffff), .35); X.disc.material.opacity = .5 + n * .5;
  X.ocean.material.color.copy(sea); X.deep.material.color.copy(C(0x1f6a94).lerp(sea, .25 + n * .3)); X.far.material.color.copy(sea).lerp(X.deep.material.color, .26);
  for (const m of [X.ocean.material, X.far.material]) { m.uniforms.low.value.copy(hor); m.uniforms.high.value.copy(top).lerp(mid, n * .6); m.uniforms.sunCol.value.copy(light); }
  X.stars.material.opacity = clamp((n - .55) * 1.6, 0, .6); X.cloudMat.color.copy(C(0xffffff).lerp(hor, .15 + n * .6));
  mood(mats, n, w[2] * .85);
  for (const s of X.glows) s.material.opacity = n * .16; for (const cn of X.beam.children) cn.material.opacity = n * .13;
  ['summer', 'fall', 'winter', 'spring'].forEach((name, i) => { const o = X.named['deco_season_' + name], k = sm(clamp(w[i] * 1.8 - .8, 0, 1)); if (o) { o.visible = k > .01; o.scale.y = Math.max(.01, k); } }); for (const d of X.drift) if (d.when != null) { d.pts.material.uniforms.a.value = w[d.when]; d.pts.visible = w[d.when] > .02; }
}
/* Leaves, snow and petals: each a cloud of small things forever falling through the same box of air, all of it worked out by the graphics card. */
function drift(when, n, box, cells, cols, size, fall, sway, top = 9) {
  const p = new Float32Array(n * 3), q = new Float32Array(n * 4), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p.set([lerp(box[0], box[1], Math.random()), Math.random(), lerp(box[2], box[3], Math.random())], i * 3); q.set([Math.random() * TAU, .7 + Math.random() * .6, cells[i % cells.length], .7 + Math.random() * .6], i * 4); c.set(cols[i % cols.length], i * 3); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(p, 3)); g.setAttribute('q', new T3.BufferAttribute(q, 4)); g.setAttribute('tint', new T3.BufferAttribute(c, 3));
  const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: fxSheet }, scale: FX.scale, uTime: TIME, a: { value: 1 } },
    vertexShader: `attribute vec4 q; attribute vec3 tint; varying vec4 vC; varying vec2 vQ; uniform float scale, uTime, a; void main() { float h = fract(position.y - uTime * ${(fall / 9).toFixed(3)} * q.y), s = uTime * .9 + q.x; vec3 p = vec3(position.x + sin(s) * ${sway.toFixed(2)}, GY + h * ${top.toFixed(1)}, position.z + cos(s * .8) * ${sway.toFixed(2)}); vC = vec4(tint, a * smoothstep(0., .05, h) * smoothstep(1., .8, h)); vQ = vec2(q.z, s * 1.7); vec4 v = viewMatrix * vec4(p, 1.); float far = -v.z; vC.a *= smoothstep(5., 9., far); gl_PointSize = min(${size.toFixed(2)} * q.w * scale / far, scale * .018); gl_Position = projectionMatrix * v; }`.replace('GY', (W.top * K).toFixed(2)),
    fragmentShader: 'uniform sampler2D map; varying vec4 vC; varying vec2 vQ; void main() { vec2 u = gl_PointCoord - .5; float c = cos(vQ.y), s = sin(vQ.y); u = mat2(c, -s, s, c) * u * 1.3; if (max(abs(u.x), abs(u.y)) > .49) discard; float al = texture2D(map, (vec2(mod(vQ.x, 4.), 3. - floor(vQ.x / 4.)) + .5 + vec2(u.x, -u.y)) / 4.).a * vC.a; if (al < .02) discard; gl_FragColor = vec4(vC.rgb, al); }' });
  const pts = new T3.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; if (G.k3.look) G.k3.look.clean(pts); scene.add(pts); X.drift.push({ when, pts });
}
function frameHome() {                                                            /* far enough back to see the whole island, whatever the window's shape */
  const asp = G.W / G.H, half = Math.tan(camera.fov * Math.PI / 360), d = clamp(Math.max(28.9 / (half * asp), 15 / half) * .93, 30, 120);
  if (asp < .9) { home.d = clamp(16.6 / (half * asp) * .95, 30, 125); home.th = Math.PI / 2; home.ph = .5; home.t.set(4.3, 0, 3.4); return; }
  home.d = d; home.th = 0; home.ph = .8; home.t.set(3.3, 0, 3.4);
}

/* ------------------------------------------------------------------ the two of them, the boat, and getting from place to place */
function placePair() {
  const s = stand(cur), a = V(s[0], s[1]); X.who.j.pos.copy(a); X.who.f.pos.copy(V(s[0] - 14, s[1] + 1)); for (const k in X.who) X.who[k].last.copy(X.who[k].pos);
  const tr = isle(cur) ? W.crossings[cur].track : null, bp = tr ? tr[tr.length - 1] : W.rest; X.boat.position.set(bp[0], W.sea - .9, -bp[1]); X.boat.rotation.set(0, tr ? Math.atan2(tr[tr.length - 1][1] - tr[tr.length - 2][1], tr[tr.length - 1][0] - tr[tr.length - 2][0]) : 0, 0); X.boat.userData.y = W.sea - .9;
}
function travel(id, scene) {
  if (!ready || !active || trip || !places[id]) return; if (!G.started) G.begin(); if (!G.scenes[scene || id]) { burst('spark', places[id].pos.clone().setY(places[id].top * .6), 16, 1.6); tone(1320, .2, 'sine', .05); return; }        /* a house with nobody home yet */
  if (id === cur) { arrive(id, scene); return; }
  const segs = route(cur, id); if (!segs.length) { arrive(id, scene); return; } let total = 0; for (const s of segs) { s.at = total; total += s.cost; }
  trip = { id, scene, segs, total, s: 0, dur: clamp(total / 105, .9, 5), done: false }; setHover(null); say(); if (G.room3) G.room3.want(scene || id); tone(660, .1, 'sine', .06); tone(880, .16, 'sine', .05, .1);
}
function arrive(id, scene) { if (G.room3) G.room3.want(scene || id); trip = { id, scene, segs: [], total: 0, s: 0, dur: 0, done: true, wait: .75 }; cur = id; visited.add(id); goal.t.copy(places[id].pos); goal.t.y = 1.2; goal.d = Math.min(goal.d, 12.5); goal.ph = Math.max(goal.ph, 1); say(); burst('spark', places[id].pos.clone().setY(places[id].top * .6), 16, 1.6); }
function movePair(dt, t) {
  const J = X.who.j, F = X.who.f; let moving = 0, onBoat = false;
  if (trip && !trip.done) {
    trip.s = Math.min(trip.total, trip.s + trip.total / trip.dur * dt); const seg = trip.segs.find(q => trip.s <= q.at + q.cost) || trip.segs[trip.segs.length - 1], u = (trip.s - seg.at) / seg.cost, p = along(seg, seg.mode === 'hop' ? sm(u) : u);
    const h = lerp(seg.h0, seg.h1, u) + (seg.mode === 'hop' ? Math.sin(u * Math.PI) * 9 : 0), back = seg.mode === 'boat' ? 6 : 6.6; moving = seg.mode === 'boat' ? 0 : 1; onBoat = seg.mode === 'boat';
    if (onBoat) { X.boat.position.set(p.x, X.boat.userData.y, -p.y); X.boat.rotation.y = Math.atan2(p.ty, p.tx); J.pos.copy(V(p.x + p.tx * 5, p.y + p.ty * 5, h)); F.pos.copy(V(p.x - p.tx * 5, p.y - p.ty * 5, h)); }
    else { J.pos.copy(V(p.x, p.y, h)); const q = seg.mode === 'walk' && trip.s - seg.at > back ? along(seg, (trip.s - seg.at - back) / seg.cost) : { x: p.x - p.tx * back, y: p.y - p.ty * back }; F.pos.lerp(V(q.x, q.y, h), 1 - Math.exp(-dt * 14)); }
    goal.t.lerp(new T3.Vector3(J.pos.x, 1.2, J.pos.z), 1 - Math.exp(-dt * 1.1));
    if (trip.s >= trip.total) arrive(trip.id, trip.scene);
  } else if (trip && trip.done) { trip.wait -= dt; if (trip.wait <= 0 && !trip.sent) { trip.sent = true; G.go(trip.scene || (trip.id === 'garden' && G.scenes.park ? 'park' : trip.id)); } }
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
function say() { $('mapstep').textContent = trip ? `Off to ${trip.scene ? GAMES.find(q => q.id === trip.scene).name.replace(/^T/, 't') : places[trip.id].name}.` : hover ? places[hover].name : 'Tap a place to visit.'; }
const ray = new T3.Raycaster(), ndc = new T3.Vector2();
function aim(e) { const r = cv3.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
function pick(e) { aim(e); const hit = ray.intersectObjects(X.proxies, false)[0]; return hit ? hit.object.userData.pid : null; }
function pickTap(e) { aim(e); const hit = ray.intersectObjects(X.taps.map(m => m.o), true)[0]; return hit ? hit.object.userData.tap : null; }
/* the small things that answer when tapped: the taxi hoots, the van plays its tune, the windmill spins up, the balloon and the whale jump */
function tap(m) {
  m.kick = 1; const p = m.o.getWorldPosition(new T3.Vector3()); burst('heart', p, 7, .5);
  if (m.a.tap === 'night') { set('day', dayGoal > .85 ? .5 : 1); return; }
  if (m.a.tap === 'honk') { tone(392, .12, 'square', .04); tone(392, .2, 'square', .04, .17); } else if (m.a.tap === 'jingle') [523, 659, 784, 659, 523, 784].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .15)); else if (m.a.tap === 'spin') { m.boost = 9; tone(330, .3, 'sine', .05); } else { tone(520, .12, 'sine', .06); tone(780, .2, 'sine', .05, .1); }
}
function clampGoal() { goal.ph = clamp(goal.ph, .28, 1.36); goal.d = clamp(goal.d, 5.5, Math.max(70, home.d * 1.25)); goal.t.x = clamp(goal.t.x, -24, 30); goal.t.z = clamp(goal.t.z, -13, 19); }
let touched = false; const keep = () => { touched = true; if (!trip) { home.th = goal.th; home.ph = goal.ph; home.d = goal.d; home.t.copy(goal.t); } };
cv3.addEventListener('pointerdown', e => { if (!active) return; if (!G.started) { G.begin(); return; } cv3.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, moved: 0, pinch: 0 }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag.pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
cv3.addEventListener('pointermove', e => {
  if (!active || !ready) return; const p = ptrs.get(e.pointerId);
  if (!p || !drag) { if (e.pointerType === 'mouse' && !trip && G.started) { const id = pick(e); setHover(id); if (!id) cv3.style.cursor = pickTap(e) ? 'pointer' : 'grab'; } return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (drag.pinch) goal.d *= drag.pinch / d; drag.pinch = d; }
  if (drag.moved > 6 && !trip) { cv3.style.cursor = 'grabbing';
    const k = goal.d * 2 * Math.tan(camera.fov * Math.PI / 360) / G.H; goal.t.x -= dx * k; goal.t.z -= dy * k / Math.cos(goal.ph);
    clampGoal(); keep(); }
});
const lift = e => { const was = drag; ptrs.delete(e.pointerId); if (!ptrs.size) drag = null; if (!active || !ready || !was) return; cv3.style.cursor = hover ? 'pointer' : 'grab'; if (was.moved <= 6 && e.type === 'pointerup' && !trip) { const m = pickTap(e), id = pick(e); if (m && (!id || m.id !== id)) tap(m); else if (id) travel(id); } };
cv3.addEventListener('pointerup', lift); cv3.addEventListener('pointercancel', lift);
cv3.addEventListener('contextmenu', e => e.preventDefault());
cv3.addEventListener('wheel', e => { if (!active || !ready || trip) return; e.preventDefault(); goal.d *= Math.exp(clamp(e.deltaY, -120, 120) * .0016); clampGoal(); keep(); }, { passive: false });
addEventListener('keydown', e => {
  if (!active || !ready || trip || e.metaKey || e.ctrlKey || (e.target && /^(BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName) && !/^Arrow/.test(e.key))) return;
  const k = e.key; if (k === 'ArrowLeft') goal.t.x -= goal.d * .06; else if (k === 'ArrowRight') goal.t.x += goal.d * .06; else if (k === 'ArrowUp') goal.t.z -= goal.d * .06; else if (k === 'ArrowDown') goal.t.z += goal.d * .06; else if (k === '+' || k === '=') goal.d *= .88; else if (k === '-' || k === '_') goal.d *= 1.14; else return;
  if (!G.started) G.begin(); e.preventDefault(); clampGoal(); keep();
});

/* ------------------------------------------------------------------ smoke, steam, petals, sparks and lamplight
   Two clouds of points (one that glows, one that does not), fed by emitters the model lists. The rooms have their own (rooms3d.js). */
const FXK = {
  smoke: { n: 2.2, life: [2.6, 3.6], v: [.06, .5, 0], jit: .05, s: [.24, .95], col: [.84, .84, .88], a: .5, cell: 0, dark: 1 },
  steam: { n: 3, life: [1.3, 2], v: [.03, .55, 0], jit: .06, s: [.16, .62], col: [1, 1, 1], a: .55, cell: 0, dark: 1 },
  jet: { n: 30, life: [.85, 1.15], v: [0, 1.55, 0], jit: .3, g: -3.6, s: [.075, .05], col: [.86, .95, 1], a: .9, cell: 1, dark: 1 },
  spout: { n: 18, life: [1, 1.4], v: [0, 1.5, 0], jit: .2, g: -2.6, s: [.1, .22], col: [1, 1, 1], a: .8, cell: 0, above: 1, dark: 1 },
  snow: { n: 6, life: [3, 4], v: [.02, -.3, 0], jit: .03, s: [.06, .06], col: [1, 1, 1], a: .95, cell: 1, sway: .12 },
  petal: { n: 5, life: [5, 7], v: [.12, -.2, .05], jit: .07, s: [.11, .11], col: [1, .76, .85], a: .95, cell: 3, sway: .25, dark: 1 },
  leaf: { n: 1.1, life: [4, 6], v: [.1, -.26, .04], jit: .08, s: [.13, .13], cols: [[.92, .6, .2], [.86, .42, .2], [.95, .76, .3]], a: .95, cell: 6, sway: .3, dark: 1 },
  confetti: { n: 6, life: [3, 4.5], v: [0, -.36, 0], jit: .16, s: [.08, .08], cols: [[1, .35, .4], [1, .82, .2], [.3, .75, .85], [.7, .85, .2], [1, 1, 1], [1, .55, .75]], a: 1, cell: 5, sway: .3, dark: 1 },
  bubble: { n: 2.5, life: [1.6, 2.4], v: [0, .3, 0], jit: .05, s: [.07, .13], col: [1, .96, .88], a: .85, cell: 7, sway: .12 },
  heart: { n: 1.6, life: [1.8, 2.6], v: [0, .34, 0], jit: .07, s: [.14, .26], col: [1, .38, .52], a: 1, cell: 2, sway: .12, hover: 1 },
  note: { n: .7, life: [2.2, 3], v: [.08, .34, 0], jit: .05, s: [.2, .27], col: [.16, .16, .22], a: .9, cell: 8, sway: .14 },
  pour: { n: 60, life: [.3, .42], v: [0, -.5, 0], jit: .025, g: -5, s: [.07, .05], col: [1, 1, 1], a: .95, cell: 1 },
  crumb: { n: 20, life: [.5, .8], v: [0, .5, 0], jit: .5, g: -4, s: [.05, .04], col: [1, 1, 1], a: 1, cell: 5 },
  spark: { add: 1, n: 2.5, life: [.5, .9], v: [0, .06, 0], jit: .03, s: [.06, .3], col: [1, .9, .5], a: 1, cell: 4 },
  flame: { add: 1, n: 10, life: [.3, .55], v: [0, .5, 0], jit: .05, s: [.3, .06], col: [1, .5, .14], a: .8, cell: 0 },
  fly: { add: 1, n: 2.5, life: [3, 5], v: [0, .02, 0], jit: .1, s: [.1, .1], col: [.9, 1, .4], a: 1, cell: 0, sway: .5, night: 1 }
};
function fxAtlas() {                                                             /* the shapes a particle can have, on one small sheet */
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), at = i => [(i % 4) * 64 + 32, ((i / 4) | 0) * 64 + 32]; g.fillStyle = g.strokeStyle = '#fff'; let x, y;
  [x, y] = at(0); { const gr = g.createRadialGradient(x, y, 0, x, y, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 32, y - 32, 64, 64); g.fillStyle = '#fff'; }
  [x, y] = at(1); g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill();
  [x, y] = at(2); g.beginPath(); g.moveTo(x, y + 22); g.bezierCurveTo(x - 34, y - 2, x - 20, y - 30, x, y - 10); g.bezierCurveTo(x + 20, y - 30, x + 34, y - 2, x, y + 22); g.fill();
  [x, y] = at(3); g.save(); g.translate(x, y); g.rotate(.6); g.beginPath(); g.ellipse(0, 0, 24, 12, 0, 0, TAU); g.fill(); g.restore();
  [x, y] = at(4); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 6 : 28; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill();
  [x, y] = at(5); g.fillRect(x - 18, y - 12, 36, 24);
  [x, y] = at(6); g.save(); g.translate(x, y); g.rotate(-.5); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -20, 26, 0); g.quadraticCurveTo(0, 20, -26, 0); g.fill(); g.restore();
  [x, y] = at(7); g.lineWidth = 5; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.stroke(); g.beginPath(); g.arc(x - 8, y - 8, 4, 0, TAU); g.fill();
  [x, y] = at(8); g.beginPath(); g.ellipse(x - 8, y + 16, 11, 8, -.4, 0, TAU); g.fill(); g.fillRect(x, y - 22, 5, 40); g.beginPath(); g.moveTo(x, y - 22); g.quadraticCurveTo(x + 22, y - 16, x + 20, y + 2); g.quadraticCurveTo(x + 14, y - 8, x, y - 8); g.fill();
  const t = new T3.CanvasTexture(c); t.minFilter = T3.LinearFilter; return t;
}
let fxSheet = null;
function makeFx(scene) {
  const F = { scale: { value: 1 }, em: [], glows: [] }; fxSheet = fxSheet || fxAtlas();
  const mat = add => new T3.ShaderMaterial({ uniforms: { map: { value: fxSheet }, scale: F.scale }, transparent: true, depthWrite: false, blending: add ? T3.AdditiveBlending : T3.NormalBlending,
    vertexShader: 'attribute float size; attribute vec4 col; attribute float cell; varying vec4 vCol; varying float vCell; uniform float scale; void main(){ vCol = col; vCell = cell; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec4 vCol; varying float vCell; void main(){ vec2 uv = (vec2(mod(vCell, 4.), 3. - floor(vCell / 4.)) + vec2(gl_PointCoord.x, 1. - gl_PointCoord.y)) / 4.; float a = texture2D(map, uv).a * vCol.a; if (a < .01) discard; gl_FragColor = vec4(vCol.rgb, a); }' });
  const points = (n, m, order) => { const geo = new T3.BufferGeometry(), a = { pos: new Float32Array(n * 3), col: new Float32Array(n * 4), size: new Float32Array(n), cell: new Float32Array(n) };
    geo.setAttribute('position', new T3.BufferAttribute(a.pos, 3)); geo.setAttribute('col', new T3.BufferAttribute(a.col, 4)); geo.setAttribute('size', new T3.BufferAttribute(a.size, 1)); geo.setAttribute('cell', new T3.BufferAttribute(a.cell, 1));
    const pts = new T3.Points(geo, m); pts.frustumCulled = false; pts.renderOrder = order; scene.add(pts); return { n, a, geo, pts, next: 0, st: new Float32Array(n * 12) }; };   /* per particle: velocity 3, age, life, size from and to, alpha, gravity, sway, seed, flag */
  F.sets = [points(1500, mat(false), 6), points(700, mat(true), 6)];
  F.spawn = (kind, p, o) => {
    const k = FXK[kind], set = F.sets[k.add ? 1 : 0], i = set.next; set.next = (i + 1) % set.n; const st = set.st, j = i * 12, sc = (o && o.s) || 1, r = (o && o.r) || 0, c = (o && o.c) || (k.cols ? k.cols[(Math.random() * k.cols.length) | 0] : k.col), an = Math.random() * TAU, rr = r * Math.sqrt(Math.random());
    set.a.pos[i * 3] = p.x + Math.cos(an) * rr; set.a.pos[i * 3 + 1] = p.y; set.a.pos[i * 3 + 2] = p.z + Math.sin(an) * rr;
    st[j] = (k.v[0] + (Math.random() - .5) * 2 * k.jit) * sc; st[j + 1] = (k.v[1] + (Math.random() - .5) * k.jit) * sc; st[j + 2] = (k.v[2] + (Math.random() - .5) * 2 * k.jit) * sc; st[j + 3] = 0; st[j + 4] = lerp(k.life[0], k.life[1], Math.random());
    st[j + 5] = k.s[0] * sc; st[j + 6] = k.s[1] * sc; st[j + 7] = k.a; st[j + 8] = (k.g || 0) * sc; st[j + 9] = (k.sway || 0) * sc; st[j + 10] = Math.random() * TAU; st[j + 11] = k.dark ? 1 : 0;
    set.a.col[i * 4] = c[0]; set.a.col[i * 4 + 1] = c[1]; set.a.col[i * 4 + 2] = c[2]; set.a.col[i * 4 + 3] = 0; set.a.cell[i] = k.cell; };
  F.burst = (kind, p, n, r, o) => { if (G.RM) return; for (let i = 0; i < n; i++) F.spawn(kind, p, Object.assign({ r: r == null ? .3 : r }, o)); };
  /* an emitter is fixed to an object and moves with it; `hov` (if given) says how awake that object is, for the kinds that only show then */
  F.add = (e, obj, hov) => { const it = { k: e.k, obj, hov, p: new T3.Vector3().fromArray(e.p), o: e, on: 1, acc: Math.random(), w: new T3.Vector3() }; (e.k === 'glow' ? F.glows : F.em).push(it); return it; };
  /* lamplight: one soft point of light at every lamp, lantern and candle */
  F.finish = () => { const n = F.glows.length; F.lit = points(Math.max(1, n), F.sets[1].pts.material, 5); F.glows.forEach((gl, i) => { const c = gl.o.c || [1, .86, .55]; F.lit.a.col.set([c[0], c[1], c[2], 0], i * 4); F.lit.a.size[i] = (gl.o.s || 6) * K * 2; }); F.lit.geo.attributes.size.needsUpdate = true; };
  F.frame = (dt, t, still, night, floor) => {
    const dim = 1 - .5 * night;
    for (const e of F.em) { const k = FXK[e.k]; if (!k) continue; let rate = k.n * (e.o.n || 1) * still * (typeof e.on === 'function' ? e.on() : e.on); if (k.night) rate *= night; if (k.hover) rate *= e.hov ? e.hov() : 0; if (rate < .01) continue;
      e.acc += rate * dt; if (e.acc < 1) continue; e.obj.localToWorld(e.w.copy(e.p)); if (k.above && e.w.y < floor + .2) { e.acc = 0; continue; } while (e.acc >= 1) { e.acc -= 1; F.spawn(e.k, e.w, e.o); } }
    for (const set of F.sets) { const st = set.st, P = set.a.pos, C = set.a.col, S = set.a.size;
      for (let i = 0; i < set.n; i++) { const j = i * 12, life = st[j + 4]; if (!life) continue; const age = (st[j + 3] += dt); if (age >= life) { st[j + 4] = 0; S[i] = 0; C[i * 4 + 3] = 0; continue; }
        const u = age / life; st[j + 1] += st[j + 8] * dt; const sw = st[j + 9] ? Math.sin(age * 2.6 + st[j + 10]) * st[j + 9] : 0; P[i * 3] += (st[j] + sw) * dt; P[i * 3 + 1] += st[j + 1] * dt; P[i * 3 + 2] += (st[j + 2] + sw * .6) * dt;
        S[i] = lerp(st[j + 5], st[j + 6], u); C[i * 4 + 3] = st[j + 7] * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5) * (st[j + 11] ? dim : 1); if (st[j + 8] && P[i * 3 + 1] < floor && st[j + 1] < 0) st[j + 4] = age; }
      set.geo.attributes.position.needsUpdate = set.geo.attributes.col.needsUpdate = set.geo.attributes.size.needsUpdate = set.geo.attributes.cell.needsUpdate = true; }
    if (!F.lit) return; F.lit.pts.visible = night > .02 && F.glows.length > 0; if (!F.lit.pts.visible) return;
    F.glows.forEach((gl, i) => { gl.obj.localToWorld(gl.w.copy(gl.p)); F.lit.a.pos[i * 3] = gl.w.x; F.lit.a.pos[i * 3 + 1] = gl.w.y; F.lit.a.pos[i * 3 + 2] = gl.w.z; F.lit.a.col[i * 4 + 3] = night * (.3 + .04 * Math.sin(t * 7 + i * 1.7) * still) * (typeof gl.on === 'function' ? gl.on() : gl.on); });
    F.lit.geo.attributes.position.needsUpdate = F.lit.geo.attributes.col.needsUpdate = true; };
  return F;
}
let FX = null;
const burst = (kind, p, n, r) => { if (FX) FX.burst(kind, p, n, r); };
function fxInit() { FX = makeFx(scene); for (const e of W.fx || []) { const obj = X.named[e.o]; if (!obj) continue; const id = (/^place_([a-z]+)/.exec(e.o) || [])[1]; FX.add(e, obj, places[id] ? () => places[id].h : null); } FX.finish(); }

/* ------------------------------------------------------------------ every frame */
const v3 = new T3.Vector3(), qa = new T3.Quaternion(), ax = { x: new T3.Vector3(1, 0, 0), y: new T3.Vector3(0, 1, 0), z: new T3.Vector3(0, 0, 1) };
const slow = { f: 0 };
/* the finish (look.js) decides how fine the picture is; when even that is not enough, the shadows are made coarser */
let coarse = false;
const level = n => { const c = n > 2; if (c === coarse || !X.sun) return; coarse = c; X.sun.shadow.mapSize.set(c ? 1024 : 2048, c ? 1024 : 2048); if (X.sun.shadow.map) { X.sun.shadow.map.dispose(); X.sun.shadow.map = null; } };
function frame3(dt) {
  const t = G.time, still = G.RM ? 0 : 1; dt = Math.min(dt, .1);
  const turning = Math.abs(day - dayGoal) + Math.abs(year - yearGoal) > .001; if (turning) { const k = G.RM ? 1 : 1 - Math.exp(-dt * 3.4); day = lerp(day, dayGoal, k); year = lerp(year, yearGoal, k); if (Math.abs(day - dayGoal) + Math.abs(year - yearGoal) < .004) { day = dayGoal; year = yearGoal; } sky(); }
  /* before she begins, the picture drifts slowly past behind the title */
  if (!G.started) { wasIntro = true; intro += dt * still; goal.th = home.th; goal.ph = home.ph; goal.d = home.d * .74; goal.t.set(Math.sin(intro * .09) * 5, 0, Math.cos(intro * .07) * 1.6); }
  else if (wasIntro) { wasIntro = false; goal.th = home.th; goal.ph = home.ph; goal.d = home.d; goal.t.copy(home.t); }
  movePair(dt, t);
  X.twos = (X.twos == null ? 1 : X.twos) + dt; const tick = X.twos >= 1 / 12; if (tick) { X.step = Math.min(.2, X.twos); X.twos = 0; }
  const k = 1 - Math.exp(-dt * (trip ? 4 : 7)); cam.th = lerp(cam.th, goal.th, k); cam.ph = lerp(cam.ph, goal.ph, k); cam.d = lerp(cam.d, goal.d, k); cam.t.lerp(goal.t, k);
  camera.position.set(cam.t.x + Math.sin(cam.th) * Math.sin(cam.ph) * cam.d, cam.t.y + Math.cos(cam.ph) * cam.d, cam.t.z + Math.cos(cam.th) * Math.sin(cam.ph) * cam.d); camera.lookAt(cam.t); camera.updateMatrixWorld(); scene.fog.near = cam.d + 34; scene.fog.far = cam.d + 330;      /* the air is clear as far as the island, however far back she stands */
  X.sun.target.position.set(0, 0, 2.5);
  /* water, foam, clouds, birds and boats */
  X.ocean.material.uniforms.sunDir.value.copy(X.sun.position).sub(X.sun.target.position).normalize(); X.far.material.uniforms.sunDir.value.copy(X.ocean.material.uniforms.sunDir.value);
  if (tick) { const p = X.ocean.geometry.attributes.position, b = X.ocean.userData.base, tt = t * still; for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2], edge = clamp(Math.min(95 - Math.abs(x), 65 - Math.abs(z)) / 14, 0, 1); p.setY(i, (Math.sin(x * 1.05 + tt * 1.3) * .024 + Math.cos(z * 1.3 + tt) * .02 + Math.sin((x * .7 - z) * .9 + tt * .8) * .016) * edge); } p.needsUpdate = true; }
  for (const c of X.clouds) { const u = c.userData; u.a += u.v * dt * still; c.position.set(Math.cos(u.a) * 40 * u.k, u.h, Math.sin(u.a) * 21 * u.k - 9); u.m.opacity = .93 * sm(clamp((c.position.distanceTo(camera.position) - Math.max(20, cam.d * .72)) / (cam.d * .22), 0, 1)); c.visible = u.m.opacity > .01; u.m.color.copy(X.cloudMat.color); }
  for (const b of X.gulls) { const u = b.userData; u.a += u.v * dt * still; b.position.set(u.cx + Math.cos(u.a) * u.rad, u.h + Math.sin(u.a * 3) * .5, u.cz + Math.sin(u.a) * u.rad * .6); b.rotation.y = -u.a - Math.PI / 2 + Math.PI / 2; const fl = Math.sin(t * 9 + u.rad) * .7 * still; u.l.rotation.z = fl; u.r.rotation.z = -fl; }
  if (X.city) { const w = SEASON.value; X.city.frame(dt, t, still, w.z > .5 ? 2 : w.x > .5 ? 0 : 1, tone0.setRGB(1, 1, 1).lerp(DUSK, sm(clamp((Math.abs(day - .5) - .3) / .2, 0, 1)))); }
  X.beam.rotation.y = t * .7 * still;
  /* the places: whichever is under the pointer is ringed in crayon, and its own small machine comes to life. What moves, moves as drawings do, a dozen times a second */
  for (const id in places) { const P = places[id], want = hover === id || (trip && trip.id === id) ? 1 : 0; P.h = lerp(P.h, want, 1 - Math.exp(-dt * 9)); }
  { const P = places[hover] || (trip && places[trip.id]) || null; if (G.k3.look && G.k3.look.ring) G.k3.look.ring(P ? P.h : 0, P && P.box, camera); }
  TIME.value = Math.floor(t * 10) / 10 * still;
  if (tick) { const dt = X.step;
  for (const m of X.movers) { const o = m.o, a = m.a, h = m.id ? places[m.id].h : 0; o.position.copy(m.p0); o.quaternion.copy(m.q0); m.kick = Math.max(0, m.kick - dt * 2); m.boost *= Math.exp(-dt * .9);
    if (a.orbit) { const [cx, cy, rx, ry, sp, hz] = a.orbit; m.u += dt * sp * still; const c = Math.cos(m.u), sn = Math.sin(m.u), d = sp < 0 ? -1 : 1; o.position.set(cx + c * rx, hz, -(cy + sn * ry)); o.quaternion.setFromAxisAngle(ax.y, Math.atan2(c * ry * d, -sn * rx * d)); }
    if (a.drive && m.path) { m.s = (m.s + dt * a.speed * still) % m.path.len; const q = along(m.path, m.s / m.path.len); let dth = Math.atan2(q.ty, q.tx) - m.th; while (dth > Math.PI) dth -= TAU; while (dth < -Math.PI) dth += TAU; m.th += dth * (1 - Math.exp(-dt * 8));
      o.position.set(q.x + q.ty * 1.6, W.top + .45, -(q.y - q.tx * 1.6)); o.quaternion.setFromAxisAngle(ax.y, m.th); }
    if (a.bob) o.position.y += Math.sin(t * a.bob[1] + a.bob[2]) * a.bob[0] * still;
    if (a.slide) o.position.addScaledVector(v3.fromArray(a.slide[0]), Math.sin(t * a.slide[2] + (a.slide[3] || 0)) * a.slide[1] * still);
    if (a.spin) { m.ang += dt * (a.spin[1] * still + h * a.spin[2] + m.boost); o.quaternion.multiply(qa.setFromAxisAngle(v3.fromArray(a.spin[0]), m.ang)); }
    if (a.swing) o.quaternion.multiply(qa.setFromAxisAngle(v3.fromArray(a.swing[0]), Math.sin(t * a.swing[2] + a.swing[3]) * (a.swing[1] * still + h * a.swing[4])));
    if (a.open) o.quaternion.multiply(qa.setFromAxisAngle(v3.fromArray(a.open[0]), a.open[1] * h)); } }
  FX.frame(dt, t, still, night, (W.sea + .6) * K);
  /* labels follow their places, and step aside for one another where they would overlap (the nearest keeps its spot) */
  const w = G.W, hh = G.H, shown = [], near = cam.d < home.d * .6;
  for (const id in places) { const P = places[id], b = P.label; v3.set(P.pos.x, P.top + P.h * .25, P.pos.z).project(camera); const on = v3.z < 1 && G.started && !!G.scenes[id]; b.style.display = on ? '' : 'none'; if (!on) continue;
    const star = visited.has(id), txt = (star ? '★ ' : '') + P.short; P.gw = 0; if (b.textContent !== txt) { b.textContent = txt; P.lw = 0; } if (!P.lw) P.lw = b.offsetWidth || 90;
    P.sx = (v3.x + 1) / 2 * w; P.sy = (1 - v3.y) / 2 * hh; P.sz = hover === id || (trip && trip.id === id) ? -1 : v3.z; shown.push(P); b.classList.toggle('hot', hover === id || !!(trip && trip.id === id)); }
  for (const g of GAMES) { if (!g.label) continue; const P = places[g.at], on = P.label.style.display !== 'none'; g.label.style.display = on ? '' : 'none'; if (!on) continue; const hot = !!(trip && trip.scene === g.id), open = near || hot || hover === g.at;
    if (g.open !== open) { g.open = open; g.label.classList.toggle('open', open); g.lw = 0; } if (!g.lw) g.lw = g.label.offsetWidth || 22; g.off = P.gw; P.gw += g.lw + 3; g.label.classList.toggle('hot', hot); }
  shown.sort((a, b) => a.sz - b.sz); const put = [];
  for (const P of shown) { const cx = P.sx + P.gw / 2, bw = P.lw + P.gw; let y = P.sy; for (let k = 0; k < 6; k++) { const hit = put.find(r => Math.abs(r.x - cx) < (r.w + bw) / 2 + 4 && Math.abs(r.y - y) < 25); if (!hit) break; y = hit.y - 26; }
    put.push({ x: cx, y, w: bw }); P.dy = lerp(P.dy || 0, y - P.sy, 1 - Math.exp(-dt * 12)); P.label.style.transform = `translate(${P.sx.toFixed(1)}px,${(P.sy + P.dy).toFixed(1)}px) translate(-50%,-100%)`; }
  for (const g of GAMES) { if (!g.label || g.label.style.display === 'none') continue; const P = places[g.at]; g.label.style.transform = `translate(${(P.sx + P.lw / 2 + 3 + g.off).toFixed(1)}px,${(P.sy + P.dy).toFixed(1)}px) translate(0,-100%)`; }
  /* shadows are redrawn every other frame: nothing here moves fast enough to show it, and it halves their cost */
  if ((slow.f = (slow.f || 0) + 1) % 2 === 0 || turning) renderer.shadowMap.needsUpdate = true;
  if (G.k3.look) { LOOKO.bloom = lerp(.14, .3, night); LOOKO.th = lerp(.92, .9, night); LOOKO.line = clamp(1.5 - cam.d / 42, .25, 1); G.k3.look.render(scene, camera, LOOKO); } else renderer.render(scene, camera);      /* by night the lamps and windows glow */
}
function size() { if (!renderer) return; renderer.setPixelRatio(G.k3.px ? G.k3.px() : Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(G.W, G.H, false); camera.aspect = G.W / G.H; camera.updateProjectionMatrix(); if (FX) FX.scale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); const th = !touched; if (th) { frameHome(); if (!trip) { goal.d = home.d; goal.ph = home.ph; goal.t.copy(home.t); } } }

/* ------------------------------------------------------------------ in and out */
function enter3(prev) {
  usingFlat = false; active = true; cv3.hidden = false; labels.hidden = false; NIGHT.value = night; cv3.setAttribute('aria-label', MAPLABEL); cv3.style.cursor = 'grab'; G.cv.style.visibility = 'hidden'; $('mapui').hidden = false; $('title').hidden = G.started; $('mapsky').hidden = false; $('mapsound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('mapsound').setAttribute('aria-pressed', G.sound);
  { const g = GAMES.find(q => q.id === prev); if (g) prev = g.at; } if (prev && places[prev]) cur = prev; trip = null; hover = null; drag = null; ptrs.clear(); size(); placePair();
  /* come back out of the place she was just in, then settle on the view she left */
  goal.th = home.th; goal.ph = home.ph; goal.d = home.d; goal.t.copy(home.t);
  if (prev && places[prev] && G.started) { cam.t.copy(places[cur].pos); cam.t.y = 1.2; cam.d = 14; cam.ph = 1; cam.th = home.th; } else { cam.th = goal.th; cam.ph = goal.ph; cam.d = goal.d; cam.t.copy(goal.t); }
  say();
}
function leave3() { active = false; lastMap = performance.now(); cv3.hidden = true; labels.hidden = true; G.cv.style.visibility = ''; $('mapui').hidden = true; $('title').hidden = true; $('mapsky').hidden = true; trip = null; }
/* the two sliders: the time of day, and the time of year */
const SLIDE = { day: [$('mapday'), v => (v < .2 ? 'Sunrise' : v < .4 ? 'Morning' : v < .62 ? 'Midday' : v < .82 ? 'Afternoon' : 'Sunset')], year: [$('mapyear'), v => ['Summer', 'Fall', 'Winter', 'Spring'][Math.round(v)]] };
function set(k, v) { if (k === 'day') dayGoal = v; else { if (v !== yearGoal) G.season = Math.round(v); yearGoal = v; } const [el, say] = SLIDE[k]; if (+el.value !== v) el.value = v; el.setAttribute('aria-valuetext', say(v)); el.style.setProperty('--at', v / +el.max); if (k === 'year') for (const b of $('mapsky').querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.y === Math.round(v)); }
for (const k in SLIDE) { let last = null; SLIDE[k][0].addEventListener('input', e => { if (!G.started) G.begin(); set(k, +e.target.value); const s = SLIDE[k][1](+e.target.value); if (s !== last) { last = s; tone({ Sunrise: 523, Morning: 587, Midday: 659, Afternoon: 784, Sunset: 440, Summer: 659, Fall: 494, Winter: 988, Spring: 784 }[s], .3, 'sine', .04); } }); set(k, k === 'day' ? day : year); }
$('mapsky').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set('year', +b.dataset.y); tone(700, .2, 'sine', .04); } });
G.scenes.map = {
  frame(dt) { if (ready && !usingFlat) frame3(dt); else flat.frame(dt); },
  resize() { if (ready && !usingFlat) size(); else flat.resize(); },
  enter(o) { outer = true; const prev = location.hash.slice(1); if (ready) enter3(prev); else { usingFlat = true; flat.enter(o); } },
  leave() { outer = false; if (usingFlat) { usingFlat = false; flat.leave(); } else leave3(); },
  debug: { PLACES: flat.debug.PLACES, visited, places, travel, route, cam, goal, home, X, tap, get info() { return renderer.info; }, get ready() { return ready; }, get failed() { return failed; }, get cur() { return cur; }, get trip() { return trip; }, weather(d, y) { set('day', d); set('year', y); day = dayGoal; year = yearGoal; sky(); }, project(id) { const P = places[id], v = new T3.Vector3(P.pos.x, 2, P.pos.z).project(camera); return [(v.x + 1) / 2 * G.W, (1 - v.y) / 2 * G.H]; } }
};
try {
  renderer = new T3.WebGLRenderer({ canvas: cv3, antialias: true, powerPreference: 'high-performance' });
  renderer.outputEncoding = T3.sRGBEncoding; renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  GRAIN.value = new T3.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1, T3.RGBAFormat); GRAIN.value.needsUpdate = true; ENV = surround();
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; failed = true; lost = true; if (active) { leave3(); usingFlat = true; flat.enter({}); } });
  new T3.GLTFLoader().load('world/world.json', gltf => { try { build(gltf); } catch (err) { failed = true; console.warn('The 3D map could not be built; the painted map is used.', err); return; }
    if (outer && usingFlat) { usingFlat = false; flat.leave(); enter3(null); } if (G.room3) G.room3.warm(); }, undefined, () => { failed = true; if (G.room3) G.room3.warm(); });
} catch (err) { failed = true; lost = true; }
/* what the rooms share with the map (rooms3d.js): the one renderer and canvas, the paint, and the particles */
G.k3 = { T3, K, C, W, GROUND: W.top * K, creased, adopt, dress, gather, mood, makeFx, TIME, POP, NIGHT, GRAIN, cv3, mapReady: () => ready || failed, get renderer() { return renderer; }, get ok() { return !!renderer && !lost; }, level };
})();
