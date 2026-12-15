/* The reef: off the coast of Mexico, under the little boat, the two of them go for a swim. There is nothing to win. Hold (or W) to swim, slide (or
   drag, or A and D) to steer, and go and see: turtles, a manta ray, shoals of fish, jellyfish, an octopus, a clam with a pearl
   in it, and somebody's treasure. Seven things to find, counted as she comes near them. The other one swims alongside.
   The sea bed and everything on it is modelled in world/rooms/reef.py; look.js gives the water its haze and its shafts of sun,
   and gives everything under it the surfaces of the sea (sand in ripples, crusted rock, light that comes down in a moving net).
   A 3D-only place: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, NAME = { f: 'Meher', j: 'Jana' }, OTHER = { f: 'j', j: 'f' }, SIDE = { L: 1, R: -1 }, HIP = 4.4, NECK = 4.75, HEAD_C = 2.45, HEAD_R = 2.6, SURF = 130, SUN = [.2, -.42], BODYF = .4, BODYL = .5;
const FINDS = [['turtle', 'A sea turtle'], ['manta', 'A manta ray'], ['jelly', 'Jellyfish'], ['octo', 'An octopus'], ['clam', 'A pearl'], ['chest', 'Treasure'], ['star', 'A starfish']];
let U = null, R3 = null, active = false, me = 'j';
const S = { found: new Set(), endT: -1, ended: false, joy: 0 }, P = { yaw: 0, pitch: 0, sp: 0, held: false, boost: false, idle: 0 }, keys = new Set(), ptrs = new Map(), coarse = matchMedia('(pointer:coarse)').matches;
/* how high the bottom is, from the table that comes with the model */
let HM = null;
const floorY = (x, z) => { if (!HM) return 12; const n = HM.n, g = v => clamp((v / HM.s * .5 + .5) * (n - 1), 0, n - 1.001), u = g(x), v = g(-z), i = u | 0, j = v | 0, fx = u - i, fy = v - j, h = HM.h, a = h[j * n + i], b = h[j * n + i + 1], c = h[(j + 1) * n + i], d = h[(j + 1) * n + i + 1]; return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };

function setStep() {
  if (!U) return; U.pills.count.textContent = `Found ${S.found.size} of ${FINDS.length}`; U.btn.swap.hidden = !R3; U.btn.swap.textContent = G.W < 520 ? 'Swap' : `Swim as ${NAME[OTHER[me]]}`; U.btn.swap.setAttribute('aria-label', `Swim as ${NAME[OTHER[me]]}`);
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Diving…' : 'This place needs 3D, which is not available here.') : S.found.size >= FINDS.length ? 'Everything found. Stay as long as you like.' : coarse ? 'Hold to swim. Slide to steer. A second finger goes faster.' : 'Hold the mouse (or W) to swim. Drag (or A and D) to steer. Q and E go down and up; Shift is faster.';
}
function reset() { S.found.clear(); S.endT = -1; S.ended = false; S.joy = 0; Object.assign(P, { yaw: 0, pitch: -.08, sp: 0, held: false, boost: false, idle: 0 }); keys.clear(); ptrs.clear(); if (U) U.end.root.hidden = true; if (R3) { const my = R3.my; R3.hush(); if (my.made) { my.pos.copy(my.start); my.camL = null; my.mpos.copy(my.start).x += 12; my.mvel.set(0, 0, 0); } } setStep(); }

/* one of them, put together from her modelled parts (as in the ring) */
function rig(who) {
  const R = R3, T3 = R.T3, N = R.named, p = who + '_', root = new T3.Group(), hips = new T3.Group(), g = { root, hips, arm: {}, leg: {}, st: { phase: 0, wave: 0, look: 0 } };
  const put = (o, parent, x, y, z) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(0, 0, 0); return o; };
  R.root.add(root); hips.position.y = HIP; root.add(hips); g.body = put(N[p + 'body'], hips, 0, 0, 0); g.head = put(N[p + 'head'], g.body, 0, NECK, 0);
  for (const s of ['L', 'R']) { const up = put(N[p + 'arm' + s], g.body, SIDE[s] * 1.95, 3.4, 0), fo = put(N[p + 'fore' + s], up, 0, -2.2, 0); up.rotation.order = 'YXZ'; g.arm[s] = { up, fo }; g.leg[s] = put(N[p + 'leg' + s], root, SIDE[s] * .82, HIP, 0); }
  const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.anisotropy = 4;
  const face = new T3.Mesh(new T3.SphereGeometry(HEAD_R * 1.014, 28, 20, Math.PI / 2 - 1, 2, Math.PI / 2 - 1, 2), new T3.MeshStandardMaterial({ map: tex, transparent: true, roughness: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  if (R.my.wet) face.material = R.my.wet.mat(face.material, 'body', BODYF, BODYL); face.position.y = HEAD_C; face.scale.y = .97; face.renderOrder = 3; g.head.add(face); g.face = { g: c.getContext('2d'), tex, key: '' }; return g;
}
function paintFace(who, g, expr, blink) {
  const key = expr + (blink ? 'b' : '') + (who === 'j' ? JSON.stringify(G.look) : ''); if (g.face.key === key) return; g.face.key = key;
  const c = g.face.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.translate(128, 128); G.faceFeatures(c, who, { r: 112, expr, blink }); g.face.tex.needsUpdate = true;
}
/* how she holds herself: stretched out along the way she is going when she swims (a kick, and a slow breast-stroke), upright and
   treading water when she stops */
function swim(who, pos, fwd, sp, t, dt) {
  const my = R3.my, g = my.rig[who], st = g.st, T = my.T, p = sm(clamp(sp / 14, 0, 1)), still = G.RM ? 0 : 1; st.phase += dt * (2.2 + sp * .09) * still;
  T.r.crossVectors(fwd, T.up); if (T.r.lengthSq() < 1e-4) T.r.set(1, 0, 0); T.r.normalize();
  T.x.copy(T.r).negate(); T.z.crossVectors(fwd, T.r).normalize(); T.m.makeBasis(T.x, fwd, T.z); T.qp.setFromRotationMatrix(T.m);                 /* swimming: head first, belly down */
  T.h.set(fwd.x, 0, fwd.z); if (T.h.lengthSq() < 1e-4) T.h.set(0, 0, -1); T.h.normalize(); T.x.crossVectors(T.up, T.h); T.m.makeBasis(T.x, T.up, T.h); T.qu.setFromRotationMatrix(T.m);      /* stopped: upright, facing the way she was going */
  g.root.quaternion.copy(T.qu).slerp(T.qp, p); T.a.set(0, 6, 0).applyQuaternion(g.root.quaternion); g.root.position.copy(pos).sub(T.a); if (!p) g.root.position.y += Math.sin(t * 1.7 + (who === 'f' ? 1 : 0)) * .5 * still;
  const ph = st.phase, u = .5 + .5 * Math.sin(ph * .55), out = Math.sin(u * Math.PI), tr = Math.sin(t * 2.3 + (who === 'f' ? 1.2 : 0)) * still;
  g.hips.rotation.set(0, 0, Math.sin(ph) * .05 * p); g.head.rotation.set(lerp(-.04, -1.12, p), st.look * (1 - p * .5), 0);
  for (const s of ['L', 'R']) { const A = g.arm[s], k = SIDE[s], wave = st.wave * (s === 'R' ? 1 : 0) * (1 - p);
    A.up.rotation.set(lerp(lerp(-.35 + tr * .14, 0, wave), lerp(-2.9, -.55, u), p), 0, k * lerp(lerp(.95 + tr * .2 * k, 2.5 + Math.sin(t * 8) * .3 * still, wave), out * .95, p)); A.fo.rotation.set(lerp(lerp(-.7, -.3, wave), -out * .95, p), 0, 0);
    g.leg[s].rotation.set(k * lerp(Math.sin(t * 3.1) * .24 * still, Math.sin(ph) * .42, p), 0, k * .07); }
  paintFace(who, g, S.joy > 0 ? 'joy' : 'smile', !G.RM && ((t + (who === 'f' ? 1.7 : 0)) % 3.6) < .12);
}

function set3() {
  const R = R3, my = R.my, T3 = R.T3, N = R.named, col = c => new T3.Color(c).convertSRGBToLinear(), V = (x, y, z) => new T3.Vector3(x || 0, y || 0, z || 0), parts = o => (o.isMesh ? [o] : o.children.filter(c => c.isMesh));
  R.relight(1); R.tap = null; R.miss = null; HM = R.data.hmap || null;
  const wet = G.k3.look && G.k3.look.wet;
  /* every thing gets the surface of its kind (the bottom and the rocks are first smoothed over, so they read as worn stone) */
  if (wet && HM && !my.seaMats) { my.wet = wet; my.seaMats = []; wet.bottom(HM.n, HM.s, HM.h, HM.k); const made = new Map(), kindOf = name => name === 'seabed' ? 'seabed' : /^(rocks|ruin)$/.test(name) ? 'rock' : name === 'coral' ? 'coral' : name === 'soft' ? 'soft' : name === 'kelp' ? 'kelp' : /^fish_/.test(name) ? 'fish' : /^(turtle|manta|octo)/.test(name) ? 'beast' : /^[fj]_|^pearl$/.test(name) ? 'body' : name === 'jelly' ? '' : 'plain';
    for (const name in N) { const kind = kindOf(name); if (!kind) continue; for (const o of parts(N[name])) { const src = o.material, k = /^(metal|glow)_/.test(src.name) && kind === 'plain' ? 'body' : kind; if (/^glow_/.test(src.name) && name !== 'pearl') continue;
      if (name === 'seabed' || name === 'rocks') o.geometry = G.k3.creased(o.geometry, 78); let m = made.get(src.uuid + k); if (!m) { m = wet.mat(src, k, /^[fj]_/.test(name) ? BODYF : 1, /^[fj]_/.test(name) ? BODYL : 1); made.set(src.uuid + k, m); my.seaMats.push(m); } o.material = m; } } }
  for (const m of [...R.mats, ...(my.seaMats || [])]) { if (m.name === 'plain_dcab82' || m.name === 'plain_f7d7bf') { m.roughness = .8; m.emissive.copy(m.color).multiplyScalar(.1); }                 /* skin keeps its own colour in the shade */
    else if (/^plain_(17141d|241c24)$/.test(m.name)) { m.color.copy(col('#2c2735')); m.roughness = .34; m.emissive.copy(col('#17141d')).multiplyScalar(.5); }
    else if (/^plain_(4e4a66|5c3725|8a5632|b47a44|deaa70)$/.test(m.name)) { m.roughness = .4; m.emissive.copy(m.color).multiplyScalar(.3); }
    else if (m.name === 'plain_7a2a5b' || m.name === 'plain_5a1e44') { const c = G.janaTop(); m.color.copy(col(c ? (m.name === 'plain_7a2a5b' ? c.top : c.leg || c.dark || c.top) : '#' + m.name.slice(6))); }      /* Jana swims in whatever she chose in the wardrobe */
    else if (m.name === 'glow_ff9fd8') { m.transparent = true; m.opacity = .86; } }
  /* the picture's finish: clear blue water that thickens with distance, and shafts of sun (the light on things is their own affair) */
  R.look = { bloom: .42, th: .9, vig: .3, water: { y: R.root.position.y + SURF * R.K, shallow: '#2c94d6', deep: '#083f78', sunc: '#e2f2ff', dens: .058, caus: wet ? 0 : .5, shafts: .068, sun: SUN, far: 70 } };
  R.camera.near = .2; R.camera.far = 90; R.sun.shadow.radius = 4; R.hemi.intensity = wet ? .62 : .6; R.sun.intensity = wet ? 1.5 : .48; R.hemi.color.set(wet ? '#a4d2f2' : '#f6fbf8'); R.hemi.groundColor.set(wet ? '#4f84a0' : '#a9cccb'); R.sun.position.set(SUN[0], 1, SUN[1]).multiplyScalar(90).add(R.root.position);      /* the sun is ahead of where she starts, so its light comes down towards the view */
  if (my.made) return; my.made = true; const rnd = G.R(2718);
  my.T = { up: V(0, 1, 0), r: V(), x: V(), z: V(), h: V(), a: V(), b: V(), c: V(), m: new T3.Matrix4(), qp: new T3.Quaternion(), qu: new T3.Quaternion(), q: new T3.Quaternion(), e: new T3.Euler(0, 0, 0, 'YXZ'), s: V(1, 1, 1) };
  my.start = R.at('start'); my.pos = my.start.clone(); my.f = V(0, 0, -1); my.camL = null; my.lookL = V(); my.mpos = my.start.clone(); my.mpos.x += 12; my.mvel = V(); my.mf = V(0, 0, -1); my.rig = { f: rig('f'), j: rig('j') }; my.rocks = R.data.rocks || [];
  /* the surface from underneath, and the sun through it */
  const sea = new T3.Mesh(new T3.PlaneGeometry(4000, 4000).rotateX(Math.PI / 2), wet ? wet.sea({ sun: SUN, deep: '#084478', lit: '#2684c0' }) : new T3.MeshBasicMaterial({ color: col('#a6ecee'), toneMapped: false })); sea.position.y = SURF; R.root.add(sea);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; { const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,240,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const dot = new T3.CanvasTexture(sc); my.sun = new T3.Mesh(new T3.PlaneGeometry(150, 150).rotateX(Math.PI / 2), new T3.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); my.sun.position.y = SURF - .6; my.sun.renderOrder = 4; my.sun.visible = !wet; R.root.add(my.sun);
  /* specks adrift in the water, kept round wherever the view is */
  const n = 340, pa = new Float32Array(n * 3); my.snow0 = Array.from({ length: n * 3 }, () => rnd() * 120); const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.BufferAttribute(pa, 3));
  my.snow = new T3.Points(sg, new T3.PointsMaterial({ map: dot, size: .11, color: 0xe6fbff, transparent: true, opacity: .5, depthWrite: false })); my.snow.frustumCulled = false; my.snow.renderOrder = 5; R.root.add(my.snow);
  /* turtles: three, one of them small */
  const take = (name, fresh) => { const o = fresh ? N[name].clone() : N[name]; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); return o; };
  my.turtles = [{ c: [0, 58, -30], a: 78, b: 62, w: .09, ph: 0, s: 1.35 }, { c: [-70, 44, 10], a: 46, b: 60, w: -.12, ph: 2, s: 1.1 }, { c: [0, 54, -30], a: 70, b: 56, w: .09, ph: -.34, s: .55 }].map((o, i) => { const g = new T3.Group(); g.rotation.order = 'YXZ'; g.scale.setScalar(o.s); g.add(take('turtle_body', i));
    o.fl = ['L', 'R'].map(s => { const f = take('turtle_f' + s, i); f.position.set(SIDE[s] * 3.4, 0, 3); g.add(f); return f; }); o.hd = ['L', 'R'].map(s => { const f = take('turtle_h' + s, i); f.position.set(SIDE[s] * 3, -.2, -4); g.add(f); return f; }); R.root.add(g); o.g = g; return o; });
  { const g = new T3.Group(); g.rotation.order = 'YXZ'; g.scale.setScalar(1.7); g.add(take('manta_body')); my.manta = { g, w: ['L', 'R'].map(s => { const w = take('manta_w' + s); w.position.set(SIDE[s] * 3.2, 0, 0); g.add(w); return w; }) }; R.root.add(g); }
  /* jellyfish, each its own colour */
  my.jellies = ['#f4c4e6', '#c4d0ff', '#c4eee8', '#ffdcc4', '#dcc8ff', '#f4c4e6', '#c4d0ff', '#c4eee8', '#f6e6f0'].map((c, i) => { const o = take('jelly', i); for (const m of parts(o)) if (/^glow_/.test(m.material.name)) { m.material = m.material.clone(); m.material.color.copy(col(c)).multiplyScalar(.7); m.material.emissive.copy(col(c)); m.material.emissiveIntensity = .3; m.material.transparent = true; m.material.opacity = .72; }
    const a = rnd() * TAU, d = i < 5 ? 26 + rnd() * 30 : 60 + rnd() * 110; o.scale.setScalar(.9 + rnd() * .9); R.root.add(o); return { o, s: o.scale.x, at: i < 5 ? V(-20 + Math.cos(a) * d, 0, -130 + Math.sin(a) * d) : V(Math.cos(a) * d, 0, Math.sin(a) * d), y: 62 + rnd() * 40, ph: rnd() * 6 }; });
  /* fish, in shoals that circle a place and scatter a little when she comes through */
  my.shoals = [['fish_a', 34, [0, 58, -30], 46, 12], ['fish_b', 26, [-88, 34, -2], 26, 10], ['fish_c', 24, [98, 32, -74], 24, 8], ['fish_a', 26, [122, 60, 62], 28, 12], ['fish_c', 26, [-140, 50, -10], 30, 16], ['fish_b', 18, [-40, 30, 72], 18, 7], ['fish_d', 130, [18, 62, 70], 24, 9], ['fish_d', 110, [-74, 44, 98], 22, 8], ['fish_d', 90, [110, 50, -40], 22, 9], ['fish_e', 5, [10, 50, -24], 40, 6], ['fish_e', 3, [-120, 46, -126], 24, 5]].map(([kind, n, c, r, h], k) => {
    const meshes = parts(N[kind]).map(m => { const im = new T3.InstancedMesh(m.geometry, m.material, n); im.castShadow = true; im.frustumCulled = false; R.root.add(im); return im; }); N[kind].visible = false;
    return { meshes, n, c: V(...c), r, h, k, dir: k % 2 ? 1 : -1, open: 1, at: V(), fish: Array.from({ length: n }, () => ({ a: rnd() * TAU, rr: .45 + rnd() * .55, hh: rnd() - .5, sp: .75 + rnd() * .5, s: .8 + rnd() * .7, ph: rnd() * 6 })) }; });
  my.lid = N.chest_lid; my.lid0 = my.lid.quaternion.clone(); my.top = N.clam_top; my.open = { chest: 0, clam: 0 };
  my.spots = { octo: R.at('octo'), clam: R.at('clam'), chest: R.at('chest'), star: R.at('star') };
  /* the view is held from here: R.view is asked for the camera every frame */
  my.round = 0;
  R.view = (cam, dt) => { const T = my.T, tall = G.H > G.W * 1.05, k = 1 - Math.exp(-dt * 3.6); my.round = lerp(my.round, P.idle > 2.2 && !S.noturn ? 1 : 0, 1 - Math.exp(-dt * (P.idle > 2.2 ? .9 : 5)));
    const ya = P.yaw + sm(my.round) * 2.62, back = (tall ? 38 : 29) - my.round * 4; T.c.set(Math.sin(ya) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(ya) * Math.cos(P.pitch)); T.a.copy(my.pos).addScaledVector(T.c, -back).addScaledVector(T.r.crossVectors(T.c, T.up).normalize(), (tall ? -4 : -8) * (1 - my.round)); T.a.y += (11 + P.pitch * 6) * (1 - my.round * .75); T.a.y = clamp(T.a.y, floorY(T.a.x, T.a.z) + 4, SURF - 4); T.b.copy(my.pos).addScaledVector(my.f, 16 * (1 - my.round)).addScaledVector(T.r.crossVectors(my.f, T.up).normalize(), 6 * my.round); T.b.y += 3;
    if (!my.camL) { my.camL = T.a.clone(); my.lookL.copy(T.b); } else { my.camL.lerp(T.a, k); my.lookL.lerp(T.b, 1 - Math.exp(-dt * 6)); } my.camL.y = Math.max(my.camL.y, floorY(my.camL.x, my.camL.z) + 3);
    cam.position.copy(R.world(my.camL)); cam.lookAt(R.world(my.lookL)); };
  /* steering: hold to swim, slide to turn; a second finger (or Shift) goes faster */
  const cv = G.k3.cv3;
  R.down = e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); P.held = true; P.boost = ptrs.size > 1; };
  R.move = e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (ptrs.size > 1 && e.pointerId !== ptrs.keys().next().value) return; P.yaw += dx * .0052; P.pitch = clamp(P.pitch - dy * .0042, -1.15, 1.15); };
  R.up = e => { ptrs.delete(e.pointerId); P.held = ptrs.size > 0; P.boost = ptrs.size > 1; };
  R.wheel = e => { e.preventDefault(); };
}
function found(k, at) {
  if (S.found.has(k)) return; S.found.add(k); S.joy = 2.2; const R = R3, w = R.world(at), name = FINDS.find(f => f[0] === k)[1];
  [784, 988, 1175, 1568].forEach((n, i) => tone(n, .28, 'sine', .05, i * .09)); if (!G.RM) R.fx.burst('spark', w, 16, 1.1); R.say(w.clone(), name, 2.6); setStep();
  if (S.found.size >= FINDS.length) S.endT = 3.2;
}
function update(dt) {
  const R = R3, my = R.my, T = my.T, t = G.time, still = G.RM ? 0 : 1, K = k => keys.has(k);
  if (my.wet) my.wet.set(R.K, R.root.position, R.root.position.y + SURF * R.K, G.RM ? 0 : t, SUN);
  /* the swimmer */
  const turn = (K('d') || K('arrowright') ? 1 : 0) - (K('a') || K('arrowleft') ? 1 : 0), go = P.held || K('w') || K('arrowup') ? 1 : K('s') || K('arrowdown') ? -.45 : 0, rise = (K('e') || K(' ') ? 1 : 0) - (K('q') || K('c') ? 1 : 0), fast = P.boost || K('shift');
  P.yaw += turn * dt * 1.5; if (!go && !rise && !turn) { P.idle += dt; if (P.idle > 1.2 && !S.noturn) P.pitch = lerp(P.pitch, 0, 1 - Math.exp(-dt * 1.2)); } else P.idle = 0;
  my.f.set(Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch)); P.sp = lerp(P.sp, go * (fast ? 62 : 36), 1 - Math.exp(-dt * 2.4));
  const p = my.pos; p.addScaledVector(my.f, P.sp * dt); p.y += rise * 26 * dt;
  const r = Math.hypot(p.x, p.z); if (r > 196) { p.x *= 196 / r; p.z *= 196 / r; }
  for (const q of my.rocks) { const dx = p.x - q[0], dy = p.y - q[1], dz = p.z - q[2], d = Math.hypot(dx, dy, dz), m = q[3] + 4; if (d < m && d > .01) { const s = m / d; p.x = q[0] + dx * s; p.y = q[1] + dy * s; p.z = q[2] + dz * s; } }
  p.y = clamp(p.y, floorY(p.x, p.z) + 5.5, SURF - 7);
  swim(me, p, my.f, Math.abs(P.sp), t, dt);
  /* the other one keeps alongside, a little ahead and to the right; when the swimmer stops she turns round, and waves */
  const o = OTHER[me], idle = P.idle > 1.4; T.r.crossVectors(my.f, T.up).normalize(); T.b.copy(p).addScaledVector(T.r, idle ? 12 : G.H > G.W * 1.05 ? 9 : 14).addScaledVector(my.f, idle ? 1 : 9); T.b.y += 2 + Math.sin(t * .5) * 2.5 * still;
  T.c.copy(T.b).sub(my.mpos); const dist = T.c.length(), ms = Math.min(70, Math.max(0, dist - 1.5) * 1.7); if (dist > .01) T.c.multiplyScalar(ms / dist); my.mvel.lerp(T.c, 1 - Math.exp(-dt * 3)); my.mpos.addScaledVector(my.mvel, dt); my.mpos.y = clamp(my.mpos.y, floorY(my.mpos.x, my.mpos.z) + 5.5, SURF - 7);
  const msp = my.mvel.length(), st = my.rig[o].st; if (msp > 5) T.c.copy(my.mvel).normalize(); else if (my.camL && my.round > .3) T.c.copy(my.camL).sub(my.mpos).setY(0).normalize(); else T.c.copy(my.f).setY(0).normalize(); my.mf.lerp(T.c, 1 - Math.exp(-dt * 4)).normalize();
  st.wave = lerp(st.wave, my.round > .6 && msp < 5 ? 1 : 0, 1 - Math.exp(-dt * 4)); st.look = lerp(st.look, msp > 5 ? -.7 : 0, 1 - Math.exp(-dt * 3)); swim(o, my.mpos, my.mf, msp, t, dt);
  if (!G.RM && Math.random() < dt * 1.6) { const w = Math.random() < .5 ? me : o; R.fx.burst('bubble', my.rig[w].head.getWorldPosition(T.a), 1 + (Math.random() * 2 | 0), .05, { s: 1.5 }); }
  /* turtles on their rounds */
  my.turtles.forEach((q, i) => { const a = q.ph + t * q.w * still, g = q.g, x = q.c[0] + Math.cos(a) * q.a, z = q.c[2] + Math.sin(a) * q.b, y = Math.max(q.c[1] + Math.sin(a * 2 + i) * 7, floorY(x, z) + 9), dir = Math.sign(q.w), fl = Math.sin(t * 2.1 + i * 2) * still;
    g.position.set(x, y, z); g.rotation.set(-Math.cos(a * 2 + i) * .12, Math.atan2(-Math.sin(a) * q.a * dir, Math.cos(a) * q.b * dir), Math.sin(t * .7 + i) * .06 * still);
    q.fl[0].rotation.z = fl * .55; q.fl[1].rotation.z = -fl * .55; q.fl[0].rotation.y = -Math.cos(t * 2.1 + i * 2) * .2 * still; q.fl[1].rotation.y = -q.fl[0].rotation.y; q.hd[0].rotation.z = -fl * .2; q.hd[1].rotation.z = fl * .2; });
  { const a = t * .055 * still + 1, g = my.manta.g, fl = Math.sin(t * 1.5) * still; g.position.set(Math.cos(a) * 128, 86 + Math.sin(a * 3) * 10 + fl * 1.2, Math.sin(a) * 118); g.rotation.set(-Math.cos(a * 3) * .1, Math.atan2(-Math.sin(a) * 128, Math.cos(a) * 118), .18); my.manta.w[0].rotation.z = fl * .42; my.manta.w[1].rotation.z = -fl * .42; }
  for (const j of my.jellies) { const b = Math.sin(t * 1.6 + j.ph) * still, y = j.y + Math.sin(t * .23 + j.ph) * 9 * still; j.o.position.set(j.at.x + Math.sin(t * .1 + j.ph) * 6 * still, y, j.at.z + Math.cos(t * .13 + j.ph) * 6 * still); j.o.scale.set(j.s * (1 + b * .13), j.s * (1 - b * .12), j.s * (1 + b * .13)); j.o.rotation.z = Math.sin(t * .4 + j.ph) * .12 * still; }
  for (const s of my.shoals) { if (!s.fish) continue; const k = s.k; s.at.set(s.c.x + Math.sin(t * .11 + k) * 12 * still, s.c.y + Math.sin(t * .17 + k * 2) * 4 * still, s.c.z + Math.cos(t * .09 + k) * 12 * still); s.open = lerp(s.open, s.at.distanceTo(p) < s.r + 8 ? 1.7 : 1, 1 - Math.exp(-dt * 2));
    s.fish.forEach((f, i) => { const a = f.a + t * .5 * f.sp * s.dir * still, rr = s.r * f.rr * s.open, x = s.at.x + Math.cos(a) * rr, z = s.at.z + Math.sin(a) * rr * .8, y = Math.max(s.at.y + f.hh * s.h * s.open + Math.sin(t * 1.3 + f.ph) * 1.2 * still, floorY(x, z) + 3);
      T.a.set(x, y, z); T.e.set(0, Math.atan2(-Math.sin(a) * s.dir, Math.cos(a) * .8 * s.dir) + Math.sin(t * 9 * f.sp + f.ph) * .22 * still, 0); T.q.setFromEuler(T.e); T.s.setScalar(f.s); T.m.compose(T.a, T.q, T.s); for (const im of s.meshes) im.setMatrixAt(i, T.m); });
    for (const im of s.meshes) im.instanceMatrix.needsUpdate = true; }
  /* the lid and the shell lift as she comes near */
  const near = (at, d) => at.distanceTo(p) < d; my.open.chest = lerp(my.open.chest, near(my.spots.chest, 55) ? 1 : 0, 1 - Math.exp(-dt * 2)); my.open.clam = lerp(my.open.clam, near(my.spots.clam, 55) ? 1 : 0, 1 - Math.exp(-dt * 2));
  my.lid.quaternion.copy(my.lid0).multiply(T.q.setFromAxisAngle(T.x.set(1, 0, 0), -my.open.chest * 1.25)); my.top.rotation.x = -my.open.clam * .95;
  /* the specks, and the sun on the surface over wherever the view is */
  const c = my.camL || p, a = my.snow.geometry.attributes.position, A = a.array, wrap = v => ((v % 120) + 120) % 120 - 60; for (let i = 0; i < A.length; i += 3) { A[i] = c.x + wrap(my.snow0[i] - c.x); A[i + 1] = c.y + wrap(my.snow0[i + 1] - c.y - t * .8 * still); A[i + 2] = c.z + wrap(my.snow0[i + 2] - c.z); } a.needsUpdate = true;
  my.sun.position.x = c.x + SUN[0] * (SURF - c.y); my.sun.position.z = c.z + SUN[1] * (SURF - c.y);
  /* finding things */
  if (S.joy > 0) S.joy -= dt;
  if (!S.found.has('turtle')) for (const q of my.turtles) if (near(q.g.position, 30)) { found('turtle', q.g.position); break; }
  if (near(my.manta.g.position, 42)) found('manta', my.manta.g.position);
  if (!S.found.has('jelly')) for (const j of my.jellies) if (near(j.o.position, 24)) { found('jelly', j.o.position); break; }
  for (const k of ['octo', 'star']) if (near(my.spots[k], 26)) found(k, my.spots[k]);
  if (my.open.clam > .7) found('clam', my.spots.clam); if (my.open.chest > .7) found('chest', my.spots.chest);
  if (S.endT > 0 && !S.ended) { S.endT -= dt; if (S.endT <= 0) { S.ended = true; U.end.root.hidden = false; U.end.again.focus(); } }
}
function layout() { setStep(); if (R3) { R3.inset = { l: 0, t: 0, r: 0, b: 0 }; R3.camera.fov = G.H > G.W * 1.05 ? 66 : 54; R3.size(); } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b4a70'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('reef')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('reef', 'Under the sea off Mexico: rippled sand, rocks grown over with coral, and old stone steps in clear blue water, with sunlight coming down. Jana and Meher are swimming. Hold the W key or press on the picture to swim, and steer with A and D or by dragging.') : null; if (R3) { set3(); reset(); layout(); tone(392, .6, 'sine', .04); tone(523, .7, 'sine', .035, .12); } setStep(); }
function build() {
  U = G.room3.ui('rf', { pills: ['count'], bar: [['swap', 'Swim as Meher']], end: [['again', 'Keep swimming'], ['back', 'Back to the map', true]] }); U.end.h.textContent = 'The reef'; U.end.p.textContent = 'All seven found.'; U.bar.style.alignContent = 'flex-end';
  U.btn.swap.addEventListener('click', () => { U.btn.swap.blur(); me = OTHER[me]; if (R3) { const my = R3.my, a = my.pos.clone(); my.pos.copy(my.mpos); my.mpos.copy(a); my.camL = null; my.rig.f.st.wave = my.rig.j.st.wave = 0; } tone(660, .1, 'sine', .05); tone(880, .14, 'sine', .04, .08); setStep(); });
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey || (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return; const k = e.key.toLowerCase(); if (/^(w|a|s|d|q|e|c| |shift|arrowup|arrowdown|arrowleft|arrowright)$/.test(k)) { e.preventDefault(); keys.add(k); } });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => { keys.clear(); ptrs.clear(); P.held = P.boost = false; });
  U.end.again.addEventListener('click', () => { U.end.root.hidden = true; }); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.reef = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); reset(); open3(); },
  leave() { active = false; keys.clear(); ptrs.clear(); P.held = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, P, keys, get me() { return me; }, get R3() { return R3; }, go(x, y, z, yaw, pitch) { const my = R3.my; my.pos.set(x, y, z); my.mpos.set(x + 12, y, z); P.yaw = yaw || 0; P.pitch = pitch || 0; my.camL = null; } }
};
})();
