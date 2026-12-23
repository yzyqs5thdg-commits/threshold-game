/* The turtle race on the Lake in Central Park.
   The two of them take a rowing boat each out from the Boathouse: Jana's green one, which is rowed from here (touch the water and it
   rows there), and Meher's blue one, which rows itself. Twelve turtles live on the Lake, of the five kinds the park really has:
   red-eared sliders sunning on logs, painted turtles, musk turtles that only put a nose up, one snapping turtle under the bridge, one
   box turtle on the bank. A glint shows where each is. Whichever boat gets to a turtle first has spotted it, and it swims along behind
   that boat from then on; when all twelve are spotted, the boat with more of them has won. There is a cormorant drying its wings on a
   snag, a heron, ducks, a frog, other boats out, dragonflies over the lilies. The Lake is modelled in world/rooms/lake.py; this
   script makes its sky and its water, rows the boats and runs the race. It is a 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, PI = Math.PI, BS = 1.22;                 /* their boats, a little larger than life */
const KIND = { slider: 'red-eared slider', painted: 'painted turtle', musk: 'musk turtle', snapper: 'snapping turtle', box: 'box turtle' };
let U = null, R3 = null, active = false, keys = {};
const NOISE = `float hsh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hsh(i), hsh(i + vec2(1., 0.)), f.x), mix(hsh(i + vec2(0., 1.)), hsh(i + vec2(1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int k = 0; k < 4; k++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;
/* the park's sky, for any room out of doors that is looked at from the ground: blue overhead, pale and warm at the horizon, the sun
   where the room's light comes from, clouds drifting; and the air between here and the far trees, which takes the horizon's colour */
G.parkSky = (R, o) => { o = o || {}; const T3 = R.T3, k3 = G.k3; if (R.my.sky) return R.my.sky;
  const Us = { uTime: k3.TIME, top: { value: k3.C(o.top || '#4a8ad2') }, mid: { value: k3.C(o.mid || '#a4cdee') }, low: { value: k3.C(o.low || '#f3e8d4') }, sunDir: { value: R.sun.position.clone().setY(R.sun.position.y - k3.GROUND).normalize() }, sunCol: { value: k3.C(o.sun || '#ffe0a8') }, cover: { value: o.cover == null ? .5 : o.cover } };
  const m = new T3.ShaderMaterial({ uniforms: Us, side: T3.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 top, mid, low, sunDir, sunCol; uniform float uTime, cover;
      ${NOISE}
      void main() { vec3 d = normalize(vD); float h = max(0., d.y); vec3 c = mix(low, mid, smoothstep(0., .2, h)); c = mix(c, top, smoothstep(.12, .75, h));
        float s = max(0., dot(d, sunDir)); c += sunCol * (pow(s, 18.) * .3 + pow(s, 500.) * 3.);
        vec2 q = d.xz / (h + .1) * 1.5 + uTime * vec2(.012, .004); float n = fbm(q), n2 = fbm(q * 2.7 + 9.);
        float cl = smoothstep(1. - cover - .05, 1. - cover + .22, n * .8 + n2 * .2) * smoothstep(.0, .1, h) * (1. - smoothstep(.75, 1., h) * .5);
        vec3 cc = mix(vec3(1.), sunCol, .3 + .4 * s) * (.78 + .22 * smoothstep(.45, .8, n2)); c = mix(c, cc, cl * .9); c = mix(low, c, smoothstep(-.01, .05, d.y));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });
  const dome = new T3.Mesh(new T3.SphereGeometry(1, 24, 16), m); dome.frustumCulled = false; dome.renderOrder = -10; R.scene.add(dome);
  R.scene.fog = new T3.Fog(k3.C(o.fog || o.low || '#f3e8d4'), (o.near == null ? 110 : o.near) * R.K, (o.far || 620) * R.K);
  return R.my.sky = { dome, U: Us }; };
/* the park's water, for this room and the others with a pond in them: the sky in it, the sun glittering on it. Where the room says
   how far it is to the bank everywhere (data.shore), the shallows show their bed, the trees on the bank lie in the water in front of
   them, and the water is stiller in under them; and rings spread from whatever touches it (the returned ring(x, z, strength)). */
G.parkWater = (R, body, o) => { o = o || {}; const T3 = R.T3, k3 = G.k3, lake = R.named.lake; if (!lake) return null; const sh = R.data.shore || null, fog = R.scene.fog; let tex = null;
  if (sh) { tex = new T3.DataTexture(new Uint8Array(sh.d), sh.nx, sh.ny, T3.LuminanceFormat); tex.magFilter = tex.minFilter = T3.LinearFilter; tex.needsUpdate = true; }
  const rings = []; for (let i = 0; i < 6; i++) rings.push(new T3.Vector4(0, 0, 99, 0)); let next = 0;
  const m = new T3.ShaderMaterial({ extensions: { derivatives: true }, uniforms: { uGrain: k3.GRAIN, uTime: k3.TIME, skyT: { value: k3.C(o.skyT || '#6fb0e8') }, skyB: { value: k3.C(o.skyB || '#e4f2f4') }, body: { value: k3.C(body || '#2e6f78') }, sunDir: { value: R.sun.position.clone().setY(R.sun.position.y - k3.GROUND).normalize() },
      shore: { value: tex }, box: { value: new T3.Vector4(sh ? sh.x0 : 0, sh ? sh.y0 : 0, sh ? sh.nx * sh.s : 1, sh ? sh.ny * sh.s : 1) }, tx: { value: new T3.Vector2(sh ? .5 / sh.nx : 0, sh ? .5 / sh.ny : 0) }, uK: { value: R.K }, has: { value: sh ? 1 : 0 }, rings: { value: rings },
      shal: { value: k3.C(o.shallow || '#8fae86') }, bank: { value: k3.C(o.bank || '#2f5a34') }, fogC: { value: fog ? fog.color : new T3.Color(1, 1, 1) }, fogN: { value: fog ? fog.near : 1e5 }, fogF: { value: fog ? fog.far : 1e6 } },
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D uGrain, shore; uniform float uTime, uK, has, fogN, fogF; uniform vec3 skyT, skyB, body, sunDir, shal, bank, fogC; uniform vec4 box, rings[6]; uniform vec2 tx;
        void main() { vec3 v = normalize(cameraPosition - vW); vec2 p = vW.xz; float dep = 30.;
          if (has > .5) dep = (texture2D(shore, (vec2(vW.x, -vW.z) / uK - box.xy) / box.zw + tx).r * 255. - 128.) / 8.;
          vec2 a = texture2D(uGrain, p * .33 + uTime * vec2(.012, .008)).rg - .5, b = texture2D(uGrain, p * .9 - uTime * vec2(.02, .014)).rg - .5, c = texture2D(uGrain, p * 2.4 + uTime * vec2(.03, -.024)).rg - .5;
          vec2 rp = vec2(0.); for (int i = 0; i < 6; i++) { vec2 dd = (p - rings[i].xy) / uK; float r = length(dd), age = rings[i].z, ph = r - age * 4.6; rp += dd / max(r, .01) * sin(ph * 2.4) * exp(-ph * ph * .22) * rings[i].w * exp(-age * .55); }
          float calm = .4 + .6 * smoothstep(0., 7., dep);
          vec3 n = normalize(vec3((a.x + b.x * .7 + c.x * .4) * .5 * calm + rp.x * .6, 1., (a.y + b.y * .7 + c.y * .4) * .5 * calm + rp.y * .6)); float cs = max(0., dot(n, v)), F = .04 + .96 * pow(max(.0001, 1. - cs), 5.); vec3 r = reflect(-v, n); r.y = abs(r.y);
          vec3 sky = mix(skyB, skyT, smoothstep(0., .6, r.y)); sky = mix(sky, body * .6, (1. - smoothstep(.1, .3, r.y)) * .75);
          float bk = (1. - smoothstep(.5, 15., dep)) * (1. - smoothstep(.12, .62, r.y)); sky = mix(sky, bank * (.62 + .5 * texture2D(uGrain, vec2(p.x * .7 + n.x * 1.5, p.y * .7 + n.z * 1.5)).g), bk * .9);
          float s = max(.0001, dot(r, sunDir)); vec3 glit = vec3(1., .95, .82) * (pow(s, 300.) * 4. + pow(s, 30.) * .14);
          vec3 under = mix(shal * (.8 + .3 * texture2D(uGrain, p * .6).r), body * (.75 + .5 * texture2D(uGrain, p * .13).b), smoothstep(-.2, 4.2, dep));
          vec3 col = mix(under, sky, clamp(F * 1.5 + .14, 0., 1.) * (.5 + .5 * smoothstep(0., 2.4, dep))) + glit;
          col = mix(col, fogC, smoothstep(fogN, fogF, length(cameraPosition - vW)) * step(.5, has)); gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` });
  lake.traverse(q => { if (q.isMesh) { q.material = m; q.castShadow = false; q.receiveShadow = false; } });
  return { m, ring(x, z, w) { const q = rings[next]; next = (next + 1) % 6; q.set(x, z, 0, w == null ? 1 : w); }, tick(dt) { for (const q of rings) q.z += dt; } }; };
/* the outing is kept while the page is open: leave half-way and the same turtles are still following when you come back */
const START = [[-2, 40], [-9, 32]], S = { found: [], x: START[0][0], z: START[0][1], a: PI, v: 0, tx: null, tz: 0, ph: 0, t: 0, idle: 0, endT: -1, tur: null, trail: [], gone: 0, fish: 3, go: false,
  m: { x: START[1][0], z: START[1][1], a: PI, v: 0, ph: 1.3, trail: [], gone: 0, goal: null, think: 0, wait: 2.5 } };                 /* S is Jana's boat (the one that is rowed); S.m is Meher's, which rows itself */
const got = k => S.found.filter(i => S.tur[i].by === k), score = () => 'Jana ' + got(0).length + ' · Meher ' + got(1).length;
const LILIES = [[36, 55], [40, -53], [-50, 9], [56, 8], [-58, 52], [-20, 52], [24, -56], [-30, 44], [60, 44]];

function setStep() {
  const n = S.found.length, N = S.tur ? S.tur.length : 12;
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Untying the boat…' : 'This game needs 3D, which is not available here.') : n || S.go ? score() : 'Touch the water to row.';
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* how far it is to the bank from here (more than nought is open water), from the model's table */
function depth(x, z) { const g = R3.data.shore; if (!g) return 9; const fx = clamp((x - g.x0) / g.s, 0, g.nx - 1.001), fy = clamp((-z - g.y0) / g.s, 0, g.ny - 1.001), i = fx | 0, j = fy | 0, u = fx - i, w = fy - j, d = g.d, k = j * g.nx + i;
  return (lerp(lerp(d[k], d[k + 1], u), lerp(d[k + g.nx], d[k + g.nx + 1], u), w) - 128) / 8; }

/* ------------------------------------------------------------------ what moves: the boat, its oars, the turtles, and everything else alive on the Lake */
function set3() {
  const R = R3, my = R.my, T3 = R.T3;
  R.tap = name => { const m = /^t(\d+)$/.exec(name); if (m) { const q = S.tur[+m[1]]; if (S.endT < 0) { S.tx = q.x; S.tz = q.z; S.go = true; } } else if (/^duck/.test(name)) { tone(520, .08, 'square', .03); tone(440, .1, 'square', .03, .1); R.say(R.named[name], 'quack', 1.2); }
    else if (name === 'frog') { my.frogT = 1; tone(180, .12, 'square', .04); tone(240, .1, 'square', .03, .12); R.say(R.named.frog, 'ribbit', 1.2); }
    else if (name === 'heron') { my.heronT = 1; tone(700, .2, 'sine', .03); R.say(R.named.heron, 'a heron', 1.4); } else if (name === 'cormorant') { my.cormT = 1; tone(330, .14, 'triangle', .03); R.say(R.named.cormorant, 'a cormorant', 1.6); }
    else if (name === 'shellrock') { tone(160, .1, 'triangle', .05); R.say(R.named.shellrock, 'just a rock', 1.4); } };
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.q = {};
  G.parkSky(R, { cover: .46 }); my.water = G.parkWater(R, '#2c6a70');
  for (const m of R.mats) if (m.userData.kind === 'leaf') (m.userData.sway || (m.userData.sway = { value: 0 })).value = G.RM ? 0 : .07;
  my.B = R.data.boat;
  /* two boats, one each: Jana's green one, which is rowed from here, and Meher's blue one, which goes after the turtles by itself */
  const mk = (hull, oars, who) => { const rig = new T3.Group(); rig.scale.setScalar(BS); R.root.add(rig); const boat = R.named[hull]; rig.add(boat); boat.position.set(0, 0, 0);
    const k = { rig, wake: 0, oars: oars.map((n, i) => { const side = i ? 1 : -1, o = R.named[n], piv = new T3.Group(); piv.rotation.order = 'YZX'; piv.position.set(my.B.lock[0], my.B.lock[2], side * my.B.lock[1]); rig.add(piv); piv.add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); return { piv, side, hand: new T3.Vector3() }; }) };
    k.doll = R.person(who, { at: [0, 0, 0], h: 9, state: { outfit: 'skirt', sit: 1, seat: 1.17 * BS, tuck: .2, expr: 'happy' } }); k.doll.state.reach = { R: () => k.oars[0].hand, L: () => k.oars[1].hand }; return k; };
  my.kj = mk('boat', ['oar_l', 'oar_r'], 'j'); my.kf = mk('boat2', ['oar2_l', 'oar2_r'], 'f'); my.rig = my.kj.rig; my.j = my.kj.doll; my.f = my.kf.doll;
  /* the water as squares, for Meher's boat to find its way over: which squares a boat fits on, and how much it would rather not (close in to a bank) */
  { const g = R.data.shore, n = g.nx * g.ny, pass = new Uint8Array(n), cost = new Float32Array(n); for (let k = 0; k < n; k++) { const d = (g.d[k] - 128) / 8; pass[k] = d >= 3.3 ? 1 : 0; cost[k] = 1 + Math.max(0, 7 - d) * .3; } /* and which of them can be reached from the Boathouse at all: a cove behind a footbridge cannot */
    const ok = new Uint8Array(n), todo = [Math.round((-START[0][1] - g.y0) / g.s) * g.nx + Math.round((START[0][0] - g.x0) / g.s)]; ok[todo[0]] = 1; while (todo.length) { const k = todo.pop(), i = k % g.nx, j = (k / g.nx) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, c = b * g.nx + a; if (a >= 0 && b >= 0 && a < g.nx && b < g.ny && pass[c] && !ok[c]) { ok[c] = 1; todo.push(c); } } }
    my.grid = { nx: g.nx, ny: g.ny, s: g.s, x0: g.x0, y0: g.y0, pass: ok, cost }; }
  /* touching the water (or holding, and moving the finger) says where to row; a ring lies on the water there */
  const pad = new T3.Mesh(new T3.BoxGeometry(216, .2, 150), new T3.MeshBasicMaterial({ visible: false })); pad.position.set(0, -.1, -4); R.root.add(pad);
  const aim = (h, p) => { if (p && S.endT < 0) { S.tx = p.x; S.tz = p.z; if (!S.go) { S.go = true; setStep(); } } }; my.pad = R.hot(pad, { name: '', free: true, pad: 0, drag: { y: 0, start: aim, move: aim } });
  my.mark = new T3.Mesh(new T3.RingGeometry(1.1, 1.5, 32).rotateX(-PI / 2), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false, toneMapped: false })); my.mark.renderOrder = 3; my.mark.visible = false; R.root.add(my.mark);
  /* the turtles: each where the model put it, with something unseen and generous round it to tap */
  if (!S.tur) S.tur = R.data.turtles.map((d, i) => ({ i, d, found: false, join: 0, up: d.mode === 'peek' ? 0 : 1, ph: i * 2.1 }));
  for (const q of S.tur) { q.o = R.named[q.d.n]; q.x0 = q.o.position.x; q.y0 = q.o.position.y; q.z0 = q.o.position.z; q.a0 = q.d.rz; q.x = q.x0; q.y = q.y0; q.z = q.z0; q.a = q.a0; q.hot = R.hot(q.o, { name: 't' + q.i, pad: q.d.kind === 'snapper' ? 1.5 : 2.3 }); if (q.found) q.join = 1; if (q.by == null) q.by = 0; way(q); }
  /* a glint over each turtle not yet spotted, to row for */
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,246,190,.9)'); gr.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const tex = new T3.CanvasTexture(c); for (const q of S.tur) { q.glint = new T3.Sprite(new T3.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false, fog: false })); q.glint.renderOrder = 4; R.root.add(q.glint); } }
  my.ducks = [0, 1, 2, 3].map(i => { const o = R.named['duck' + i]; R.hot(o, { name: 'duck' + i, pad: 2 }); return { o, x: o.position.x, z: o.position.z, y: o.position.y, r: 2.5 + i * 1.2, w: (.16 + i * .03) * (i % 2 ? -1 : 1), ph: i * 1.9 }; });
  for (const n of ['frog', 'heron', 'shellrock', 'cormorant']) if (R.named[n]) { R.hot(R.named[n], { name: n, pad: n === 'frog' ? 2.4 : 1.4 }); my[n + '0'] = R.named[n].position.clone(); }
  my.frogT = my.heronT = my.cormT = 0; my.wake = 0; my.th = null;
  /* the other boats out, each going slowly round its own piece of water */
  my.rows = [0, 1].map(i => { const o = R.named['row' + i]; return o ? { o, x: o.position.x, z: o.position.z, r: 7 + i * 2.5, w: (.11 - i * .03) * (i ? -1 : 1), ph: i * 2.4 } : null; }).filter(Boolean);
  /* birds going over, a few at a time; dragonflies over the lilies */
  const wingG = new T3.BufferGeometry(); wingG.setAttribute('position', new T3.BufferAttribute(new Float32Array([0, 0, .35, 0, 0, -.35, 0, 1.5, -.1]), 3)); wingG.computeVertexNormals(); const birdM = new T3.MeshBasicMaterial({ color: 0x343842, side: T3.DoubleSide });
  my.flock = new T3.Group(); my.flock.visible = false; R.root.add(my.flock); my.birds = []; for (let i = 0; i < 6; i++) { const b = new T3.Group(), l = new T3.Mesh(wingG, birdM), r = new T3.Mesh(wingG, birdM); l.rotation.x = PI / 2; r.rotation.x = -PI / 2; b.add(l, r); b.position.set(-(i + 1 >> 1) * 2.6, ((i * 7) % 3) * .5, (i % 2 ? 1 : -1) * (i + 1 >> 1) * 2.3); my.flock.add(b); my.birds.push({ l, r, ph: i * 1.3 }); }
  my.flockT = 4;
  const bodyG = new T3.CylinderGeometry(.05, .03, 1., 5).rotateZ(PI / 2), wG = new T3.PlaneGeometry(.26, 1.25).rotateX(-PI / 2), wM = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, side: T3.DoubleSide, depthWrite: false });
  my.flies = LILIES.map((c, i) => { const g = new T3.Group(), body = new T3.Mesh(bodyG, new T3.MeshBasicMaterial({ color: [0x2aa0d8, 0x38c070, 0xd84a3a][i % 3] })), w1 = new T3.Mesh(wG, wM), w2 = new T3.Mesh(wG, wM); w1.position.x = .22; w2.position.x = -.02; g.add(body, w1, w2); g.scale.setScalar(1.25); R.root.add(g); return { g, w1, w2, c, x: c[0], y: 1.4, z: -c[1], gx: c[0], gy: 1.4, gz: -c[1], t: i * .4 }; });
}
function splash(x, z, n) { const R = R3; if (R.my.water) R.my.water.ring(x * R.K, z * R.K, 1); if (G.RM) return; const p = R.world(R.my.v.set(x, .25, z)); R.fx.burst('crumb', p, n || 12, .12, { c: [.86, .96, 1], s: .8 }); R.fx.burst('bubble', p, 3, .15, { s: .6 }); }
/* how far it is over the water from every square of it to somewhere a turtle can be seen from (q.F), and how near that is (q.reach) */
function way(q) {
  const g = R3.my.grid, nx = g.nx, ny = g.ny, n = nx * ny, F = new Float64Array(n).fill(1e9), heap = [];
  const push = (k, d) => { F[k] = d; heap.push([d, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; const h = heap[p]; heap[p] = heap[i]; heap[i] = h; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; const h = heap[m]; heap[m] = heap[i]; heap[i] = h; i = m; } } return top; };
  let rad = 7; for (; rad <= 47 && !heap.length; rad += 4) for (let k = 0; k < n; k++) if (g.pass[k] && Math.hypot(g.x0 + (k % nx) * g.s - q.x, -(g.y0 + ((k / nx) | 0) * g.s) - q.z) < rad) push(k, 0);
  while (heap.length) { const [d, k] = pop(); if (d > F[k]) continue; const i = k % nx, j = (k / nx) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj, c = b * nx + a; if ((!di && !dj) || a < 0 || b < 0 || a >= nx || b >= ny || !g.pass[c]) continue; const nd = d + g.s * (di && dj ? 1.414 : 1) * g.cost[c]; if (nd < F[c]) push(c, nd); } }
  q.F = F; q.reach = Math.max(q.reach || 0, rad + 1);
}
function far(F, x, z) { const g = R3.my.grid, i = Math.round((x - g.x0) / g.s), j = Math.round((-z - g.y0) / g.s); return i < 0 || j < 0 || i >= g.nx || j >= g.ny ? 1e9 : F[j * g.nx + i]; }
/* a turtle is spotted by whichever boat gets near it first (k: 0 Jana's, 1 Meher's), and from then on it follows that boat */
function spot(i, k) {
  const R = R3, q = S.tur[i]; if (!q || q.found || q.up < .4) return; q.found = true; q.by = k || 0; q.join = 0; q.fx = q.x; q.fy = q.y; q.fz = q.z; q.fa = q.a; q.wet = false; S.found.push(i); S.idle = 0; S.go = true;
  R.say(q.o, KIND[q.d.kind], 1.8); R.fx.burst('heart', R.world(R.my.v.set(q.x, q.y + 1.6, q.z)), 5, .3); if (q.by) [392, 330].forEach((f, n) => tone(f, .16, 'triangle', .04, n * .1)); else [659, 784, 988].forEach((f, n) => tone(f, .16, 'sine', .06, n * .09));
  if (S.found.length >= S.tur.length) { S.endT = 3.2; S.tx = null; endText(); [523, 659, 784, 1047, 1319].forEach((f, n) => tone(f, .34, 'sine', .06, .5 + n * .13)); }
  setStep();
}
function endText() { const a = got(0).length, b = got(1).length; U.end.h.textContent = a > b ? 'Jana wins' : b > a ? 'Meher wins' : 'A tie'; U.end.p.textContent = score(); }
function again() { for (const q of S.tur) { q.found = false; q.join = 0; q.x = q.x0; q.y = q.y0; q.z = q.z0; q.a = q.a0; } S.found = []; S.endT = -1; S.idle = 0; S.go = false; S.tx = null;
  [S, S.m].forEach((B, k) => { B.x = START[k][0]; B.z = START[k][1]; B.a = PI; B.v = 0; B.trail = []; B.gone = 0; }); S.m.goal = null; S.m.wait = 2.5;
  R3.my.out = false; U.end.root.hidden = true; view(true); tone(523, .12, 'sine', .05); tone(659, .16, 'sine', .05, .1); setStep(); }
/* the view: from just behind the boat and a little above it, looking where it is going */
function follow(snap) { const R = R3, my = R.my, tall = G.H > G.W * 1.05, ca = Math.cos(S.a), sa = Math.sin(S.a), want = Math.atan2(-ca, sa); if (my.th == null || snap) my.th = want; my.th += wrap(want - my.th) * (snap ? 1 : my.k || 0);
  R.base.th = my.th; R.zoomed = true; R.goal.th = my.th; const up = my.out ? 1 : 0, ph0 = (tall ? 1.28 : 1.3) - .28 * up; let cd = my.fit * (tall ? .085 : .19) * (1 + .45 * up);
  /* the camera keeps over the water: close in to a bank it climbs and looks down on the boat, not back among the trees */
  { const ct = Math.cos(my.th), sn = Math.sin(my.th), h = Math.sin(ph0) / R.K; let k = 1; for (; k > .4; k -= .06) { const r = cd * k * h; if (depth(S.x + ca * 9 + sn * r, S.z - sa * 9 + ct * r) > 1.2) break; } my.ck = lerp(my.ck == null || snap ? k : my.ck, k, snap ? 1 : .05);
    const dk = .6 + .4 * my.ck; R.goal.ph = Math.asin(clamp(my.ck * Math.sin(ph0) / dk, .3, 1)); cd *= dk; }
  R.goal.d = cd; R.goal.t.copy(R.world(my.v.set(S.x + ca * 9, tall ? 6.5 : 6.4, S.z - sa * 9))); if (snap) R.snap(); }
/* at the end the camera lifts a little way off the boat (follow does it, once my.out is set), to see the turtles strung out behind */
function liftCam() { follow(); }
function view(snap) { const R = R3; if (!R) return; R.base.th = 0; R.home(); R.my.fit = R.goal.d; boatAt(); follow(snap); }
function boatAt() { const my = R3.my; my.kj.rig.position.set(S.x, -.3, S.z); my.kj.rig.rotation.y = S.a; my.kf.rig.position.set(S.m.x, -.3, S.m.z); my.kf.rig.rotation.y = S.m.a; return S; }

/* one boat rowed for a moment: B is where it is and how it is going, K its hull, oars and rower */
function row(B, K, turn, want, vmax, dt, mine) {
  const R = R3, my = R.my, t = S.t, still = G.RM ? 0 : 1;
  B.a += turn * dt * 1.15; B.v = lerp(B.v, want * vmax, 1 - Math.exp(-dt * (want ? 1.3 : .8))); const rowing = want > 0 || B.v > 1.2; if (rowing) B.ph += dt * 2.7 * clamp(B.v / 6, .55, 1.2);
  const drive = Math.sin(B.ph), pull = rowing ? 1 + .3 * drive * still : 1, ca = Math.cos(B.a), sa = Math.sin(B.a); let nx = B.x + ca * B.v * pull * dt, nz = B.z - sa * B.v * pull * dt;
  /* the boat stays on the water: wherever bow, middle or stern comes too near the bank (or a log, or the dock) it is turned along it */
  for (const off of [5.4, 0, -5.4]) { const px = nx + ca * off, pz = nz - sa * off, d = depth(px, pz); if (d < 2.1) { const gx = depth(px + 1, pz) - depth(px - 1, pz), gz = depth(px, pz + 1) - depth(px, pz - 1), gl = Math.hypot(gx, gz) || 1, push = (2.1 - d) * .55; nx += gx / gl * push; nz += gz / gl * push; B.v *= 1 - Math.min(.5, dt * 3);
      if (off) B.a += clamp((ca * gz / gl + sa * gx / gl) * Math.sign(off), -1, 1) * dt * 1.4; if (mine && off > 0 && d < .8 && B.tx != null && B.v < 1.5) B.tx = null; } }
  const moved = Math.hypot(nx - B.x, nz - B.z); B.x = nx; B.z = nz; B.gone += moved; if (B.gone > 1.2 || !B.trail.length) { B.gone = 0; B.trail.unshift([B.x, B.z]); if (B.trail.length > 110) B.trail.pop(); }
  K.rig.position.set(B.x, -.3 + Math.sin(t * 1.3 + (mine ? 0 : 2)) * .05 * still, B.z); K.rig.rotation.set(Math.sin(t * .9 + (mine ? 1 : 2.4)) * .02 * still, B.a, Math.sin(t * 1.1 + (mine ? 0 : 1.7)) * .015 * still - turn * B.v * .004);
  const sw = rowing ? -Math.cos(B.ph) * .5 : .1, dip = rowing ? .2 + .17 * clamp(drive * 2, -1, 1) : .12;
  for (const o of K.oars) { o.piv.rotation.set(0, -o.side * (PI / 2 + sw), -dip); o.piv.updateWorldMatrix(true, false); R.root.worldToLocal(o.piv.localToWorld(o.hand.set(-2.1, 0, 0))); }
  if (rowing && drive > .5 && K.wake <= 0) { K.wake = .5; for (const o of K.oars) { const p = o.piv.localToWorld(my.v.set(6.6, 0, 0)); if (my.water) my.water.ring(p.x, p.z, .7); if (!G.RM) R.fx.burst('crumb', p, 5, .08, { c: [.86, .96, 1], s: .7 }); } if (mine) tone(150 + Math.random() * 30, .16, 'sine', .012); } K.wake -= dt;
  /* she sits on the middle thwart with her back to the bow, the way a boat is rowed */
  const xs = (my.B.f[0] + .5) * BS, st = K.doll.state; K.doll.mesh.position.set(B.x + xs * ca, K.rig.position.y + .35 * BS, B.z - xs * sa); st.yaw = Math.atan2(-ca, sa); st.lean = rowing ? .12 - .14 * Math.cos(B.ph) : .06;
}

/* ------------------------------------------------------------------ every frame */
function update(dt) {
  S.t += dt; const R = R3, my = R.my, t = S.t, still = G.RM ? 0 : 1, N = S.tur.length, done = S.found.length >= N; S.idle += dt; if (my.water) my.water.tick(dt);
  /* where to: the arrow keys steer and row; otherwise towards wherever the water was last touched */
  let turn = 0, want = 0; const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = keys.ArrowUp || keys.w ? 1 : 0;
  if (!done && (kx || ky)) { S.tx = null; turn = -kx; want = ky ? 1 : .25; }
  else if (!done && S.tx != null) { const dx = S.tx - S.x, dz = S.tz - S.z, far = Math.hypot(dx, dz); if (far < 3.2) S.tx = null; else { const da = wrap(Math.atan2(-dz, dx) - S.a); turn = clamp(da * 2.2, -1, 1); want = Math.abs(da) < 1.1 ? Math.min(1, far / 9 + .3) : .3; } }
  if ((turn || want) && !S.go) { S.go = true; setStep(); }
  row(S, my.kj, turn, want, 9, dt, true);
  /* Meher's boat: it picks the turtle it can get to soonest (leaving alone one Jana is plainly nearer to), and rows the way the water lets it. It eases off when ahead and pulls harder when behind. */
  const M = S.m; let mt = 0, mw = 0;
  if (S.go && !done) { M.wait -= dt; M.think -= dt; const A = got(0).length, Bn = got(1).length, lead = Bn - A;
    if (M.wait <= 0 && (M.goal == null || S.tur[M.goal].found || M.think <= 0)) { let best = null, bv = 1e9; for (const q of S.tur) if (!q.found) { if (q.d.mode === 'cruise' || q.d.mode === 'walk') way(q); let dm = far(q.F, M.x, M.z); if (dm > 1e8) dm = 400 + Math.hypot(q.x - M.x, q.z - M.z); const dj = far(q.F, S.x, S.z), v = dm + (dj < dm ? 45 : 0) + (q.i === M.goal ? -6 : 0); if (v < bv) { bv = v; best = q.i; } } M.goal = best; M.think = 2.5; }
    const q = M.goal != null ? S.tur[M.goal] : null;
    if (q && M.wait <= 0) { const here = far(q.F, M.x, M.z); let ba = null;
      let bg = 0; if (here > .5 && here < 1e8) for (let k = 0; k < 24; k++) { const an = k * TAU / 24, c = Math.cos(an), s2 = Math.sin(an); for (const r of [7.5, 5, 2.6]) { const v = far(q.F, M.x + c * r, M.z - s2 * r); if (v > 1e8) continue; if (r > 6 && far(q.F, M.x + c * 3.6, M.z - s2 * 3.6) > 1e8) continue; const gain = (here - v) / r; if (gain > bg) { bg = gain; ba = an; } } }   /* whichever way the water gets it nearer soonest */
      if (ba == null && here >= 1e8) { const gx = depth(M.x + 1, M.z) - depth(M.x - 1, M.z), gz = depth(M.x, M.z + 1) - depth(M.x, M.z - 1); ba = Math.atan2(-gz, gx); }   /* off the squares it knows: straight out from the bank */
      if (ba != null) { const da = wrap(ba - M.a); mt = clamp(da * 2.2, -1, 1); mw = Math.abs(da) < 1.1 ? 1 : .3; } }
    row(M, my.kf, mt, mw, lead >= 2 ? 2.2 : lead === 1 ? 3 : lead === 0 ? 3.8 : lead === -1 ? 4.8 : 5.8, dt, false);
  } else row(M, my.kf, 0, 0, 7, dt, false);
  { const dx = M.x - S.x, dz = M.z - S.z, dd = Math.hypot(dx, dz); if (dd < 9.6 && dd > .01) { const p = (9.6 - dd) * .5; S.x -= dx / dd * p; S.z -= dz / dd * p; M.x += dx / dd * p; M.z += dz / dd * p; S.v *= .97; M.v *= .97; } }   /* the two boats do not pass through each other */
  const b = S, rowing = want > 0 || S.v > 1.2;
  my.mark.visible = S.tx != null && !done; if (my.mark.visible) { my.mark.position.set(S.tx, .12, S.tz); my.mark.scale.setScalar(1 + Math.sin(t * 5) * .08 * still); }
  /* whichever boat is first within sight of a turtle that is up has spotted it */
  if (!done) for (const q of S.tur) if (!q.found && q.up > .4) { const r = Math.max(12, q.reach || 0), dj = Math.hypot(q.x - S.x, q.z - S.z), dm = Math.hypot(q.x - M.x, q.z - M.z); const cj = S.go && dj < r && !(S.cool > 0), cm = S.go && dm < r && !(M.cool > 0); if (cj || cm) { const k = cj && (!cm || dj <= dm) ? 0 : 1; spot(q.i, k); (k ? M : S).cool = 1.5; if (k) { M.wait = 3; M.goal = null; } break; } }
  S.cool = Math.max(0, (S.cool || 0) - dt); M.cool = Math.max(0, (M.cool || 0) - dt);   /* one turtle at a time: a moment between each, so a log of three is not all gone to whoever touches it first */
  /* the turtles */
  for (const q of S.tur) { const d = q.d, o = q.o;
    if (!q.found) {
      if (d.mode === 'peek') { const c = (t * .16 + q.ph) % 1; q.up = sm(clamp(c < .5 ? c * 8 : (.62 - c) * 8, 0, 1)); q.y = lerp(-1.5, q.y0 + .12, q.up); if (c < .02 && !q.pop) { q.pop = true; if (my.water) my.water.ring(q.x * R.K, q.z * R.K, .6); if (!G.RM) R.fx.burst('bubble', R.world(my.v.set(q.x, .2, q.z)), 3, .12, { s: .6 }); } if (c > .5) q.pop = false; q.a = q.a0 + Math.sin(t * .5 + q.ph) * .4 * still; }
      else if (d.mode === 'cruise') { const k = .5 - .5 * Math.cos(t * .13 + 1), dir = Math.sin(t * .13 + 1) > 0 ? 1 : -1; q.x = lerp(d.a[0], d.b[0], k); q.z = -lerp(d.a[1], d.b[1], k); q.a = lerp(q.a, Math.atan2((d.b[1] - d.a[1]) * dir, (d.b[0] - d.a[0]) * dir), 1 - Math.exp(-dt * 2)); q.y = q.y0 + Math.sin(t * .8) * .08 * still; }
      else if (d.mode === 'walk') { const k = .5 - .5 * Math.cos(t * .1), dir = Math.sin(t * .1) > 0 ? 1 : -1; q.x = lerp(d.a[0], d.b[0], k); q.z = -lerp(d.a[1], d.b[1], k); q.y = lerp(d.a[2], d.b[2], k) + .02 + Math.abs(Math.sin(t * 3)) * .06 * still; q.a = lerp(q.a, Math.atan2((d.b[1] - d.a[1]) * dir, (d.b[0] - d.a[0]) * dir), 1 - Math.exp(-dt * 2)); }
      else { q.y = q.y0; }
      q.hot.on = q.up > .4;
    } else {
      /* spotted: it slips into the water and swims after the boat, in line, the way the boat went (the box turtle, no swimmer, gets a lift on the bow) */
      q.join = Math.min(1, q.join + dt / 2.6); const u = sm(q.join); let gx, gy, gz, ga;
      const Bq = q.by ? S.m : S, Kq = q.by ? my.kf : my.kj, ca = Math.cos(Bq.a), sa = Math.sin(Bq.a);
      if (d.kind === 'box') { gx = Bq.x + my.B.bow[0] * BS * ca; gz = Bq.z - my.B.bow[0] * BS * sa; gy = Kq.rig.position.y + 1.56 * BS; ga = Bq.a; }
      else { const line = got(q.by).filter(i => S.tur[i].d.kind !== 'box').indexOf(q.i), T = Bq.trail.length ? Bq.trail : [[Bq.x, Bq.z]], k = Math.min(T.length - 1, Math.round((11 + line * 4.4) / 1.2)), p = T[k], p2 = T[Math.max(0, k - 1)], lag = (11 + line * 4.4) - k * 1.2, w = Math.sin(t * 1.7 + q.ph) * .5 * still;
        const ha = k > 0 ? Math.atan2(-(p2[1] - p[1]), p2[0] - p[0]) : Bq.a; gx = p[0] - Math.cos(ha) * lag + Math.sin(ha) * w; gz = p[1] + Math.sin(ha) * lag + Math.cos(ha) * w; gy = -.42 * d.s + Math.sin(t * 2.1 + q.ph) * .05 * still; ga = ha + Math.sin(t * 2.3 + q.ph) * .14 * still; }
      q.x = lerp(q.fx, gx, u); q.z = lerp(q.fz, gz, u); q.y = lerp(q.fy, gy, u) + Math.sin(Math.min(1, q.join * (d.kind === 'box' ? 1 : 3)) * PI) * (d.kind === 'box' ? 7 : 1.6); q.a = q.join < 1 ? q.fa + wrap(ga - q.fa) * u : q.a + wrap(ga - q.a) * (1 - Math.exp(-dt * 4));
      if (!q.wet && q.join > .34 && d.kind !== 'box') { q.wet = true; splash(q.x, q.z, 14); tone(300, .1, 'sine', .04); } q.hot.on = false; q.up = 1;
    }
    o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.a, 0);
    const gl = q.glint; gl.visible = !q.found && !done; if (gl.visible) { const far2 = Math.hypot(q.x - S.x, q.z - S.z); gl.position.set(q.x, Math.max(q.y, 0) + 2.6, q.z); gl.scale.setScalar(clamp(far2 * .05, 2.2, 7) * (1 + Math.sin(t * 4 + q.ph) * .18 * still)); gl.material.opacity = .45 + .45 * q.up; }
  }
  /* everything else alive: ducks, the frog, the heron, the cormorant shaking out its wings, the other boats, birds over, dragonflies, a fish rising */
  for (const k of my.ducks) { const a = t * k.w + k.ph; k.o.position.set(k.x + Math.cos(a) * k.r * still, k.y + Math.sin(t * 2 + k.ph) * .03 * still, k.z + Math.sin(a) * k.r * still); k.o.rotation.y = -a - Math.sign(k.w) * PI / 2; }
  my.frogT = Math.max(0, my.frogT - dt * 1.6); my.heronT = Math.max(0, my.heronT - dt * 1.2); my.cormT = Math.max(0, my.cormT - dt * .8);
  if (R.named.frog) R.named.frog.position.y = my.frog0.y + Math.sin(my.frogT * PI) * 1.6; if (R.named.heron) R.named.heron.position.y = my.heron0.y + Math.sin(my.heronT * PI) * 1.1;
  if (R.named.cormorant) { const c = R.named.cormorant, k = my.cormT; c.scale.set(1.5, 1.5 + Math.sin(k * 30) * .1 * k, 1.5 + (Math.sin(t * .7) * .04 * still + Math.sin(k * 22) * .16 * k)); }
  for (const k of my.rows) { const a = t * k.w * still + k.ph; k.o.position.set(k.x + Math.cos(a) * k.r, -.3 + Math.sin(t * 1.2 + k.ph) * .05 * still, k.z + Math.sin(a) * k.r); k.o.rotation.y = Math.atan2(-Math.cos(a) * Math.sign(k.w), -Math.sin(a) * Math.sign(k.w)); }
  my.flockT -= dt; if (my.flockT <= 0 && !my.flock.visible && !G.RM) { const a = Math.random() * TAU; my.fa = a; my.fs = -170; my.fo = (Math.random() - .5) * 90; my.fh = 34 + Math.random() * 22; my.flock.visible = true; my.flock.rotation.y = -a; }
  if (my.flock.visible) { my.fs += dt * 17; const c = Math.cos(my.fa), s2 = Math.sin(my.fa); my.flock.position.set(c * my.fs - s2 * my.fo, my.fh, s2 * my.fs + c * my.fo); for (const q of my.birds) { const f = Math.sin(t * 7 + q.ph) * .55; q.l.rotation.x = PI / 2 + f; q.r.rotation.x = -PI / 2 - f; } if (my.fs > 170) { my.flock.visible = false; my.flockT = 9 + Math.random() * 16; } }
  for (const q of my.flies) { q.t -= dt; if (q.t <= 0) { q.t = .5 + Math.random() * 2.2; q.gx = q.c[0] + (Math.random() - .5) * 12; q.gz = -q.c[1] + (Math.random() - .5) * 9; q.gy = .7 + Math.random() * 1.8; q.g.rotation.y = Math.atan2(-(q.gz - q.z), q.gx - q.x); }
    const k = 1 - Math.exp(-dt * 7); q.x = lerp(q.x, q.gx, k); q.y = lerp(q.y, q.gy, k); q.z = lerp(q.z, q.gz, k); q.g.position.set(q.x, q.y + Math.sin(t * 9 + q.c[0]) * .05 * still, q.z); const fl = .5 + .5 * Math.sin(t * 60 + q.c[1]); q.w1.rotation.x = (fl - .5) * .5 * still; q.w2.rotation.x = -(fl - .5) * .5 * still; }
  S.fish -= dt; if (S.fish <= 0 && my.water) { S.fish = 2.5 + Math.random() * 5; const a = Math.random() * TAU, r = 10 + Math.random() * 26, fx = b.x + Math.cos(a) * r, fz = b.z + Math.sin(a) * r; if (depth(fx, fz) > 3.5) { my.water.ring(fx * R.K, fz * R.K, .9); if (!G.RM) R.fx.burst('crumb', R.world(my.v.set(fx, .2, fz)), 3, .05, { c: [.9, .97, 1], s: .5 }); } }
  /* the camera goes with the boat; at the end it rises to show the whole Lake */
  my.k = 1 - Math.exp(-dt * 1.7); if (!S.free) follow();
  if (S.endT > 0) { S.endT -= dt; if (S.endT <= 2.2 && !my.out) { my.out = true; liftCam(); } if (!G.RM && Math.random() < dt * 9) R.fx.burst('confetti', R.world(my.v.set(b.x + (Math.random() - .5) * 30, 12, b.z + (Math.random() - .5) * 30)), 5, .5, { s: 1.3 });
    if (S.endT <= 0) { S.endT = 0; U.end.root.hidden = false; U.end.again.focus(); } }
  my.j.state.expr = 'happy'; my.f.state.expr = 'happy';
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 20 }; R3.camera.fov = G.H > G.W * 1.05 ? 58 : 30; R3.size();   /* on a tall screen a wider lens, so the camera can sit close behind the boat and still show the Lake */ const out = R3.my.out; R3.base.th = 0; R3.home(); R3.my.fit = R3.goal.d; if (!out) follow(true); else { liftCam(); R3.snap(); } } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#bfe6f6'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('lake')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('lake', 'The Lake in Central Park from a rowing boat, with a second boat alongside. Touch the water to row there; the first boat to reach a turtle spots it.') : null; if (R3) { set3(); R3.my.out = false; layout(); view(true); if (S.tur && S.found.length >= S.tur.length) { R3.my.out = true; liftCam(); R3.snap(); endText(); } } setStep(); }
function build() {
  U = G.stage.ui('lk', { out: 'park', end: [['again', 'Race again'], ['park', 'Back to the park', true], ['back', 'Back to the map', true]] });
  U.end.again.addEventListener('click', again); U.end.park.addEventListener('click', () => G.go(G.scenes.park ? 'park' : 'garden')); U.end.back.addEventListener('click', () => G.go('map'));
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey) return; if (/^Arrow|^[wasd]$/.test(e.key)) { keys[e.key] = true; e.preventDefault(); } });
  addEventListener('keyup', e => { delete keys[e.key]; });
}
G.scenes.lake = {
  frame, resize: layout,
  enter() { active = true; keys = {}; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (R3 && S.tur && S.found.length >= S.tur.length && S.endT === 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, spot, got, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); }, to(x, y) { S.tx = x; S.tz = -y; }, depth }
};
})();
