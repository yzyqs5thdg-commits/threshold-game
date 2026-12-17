/* Central Park, the whole of it, as a model: from the Pond at 59th Street up to Harlem Meer.
   The two of them walk about it. Tap a place and they go there along the path; tap anywhere else and they walk that way.
   Some places are games (a pink pin floats over those): the rink, the carousel, the walk under the elms, the Lake, the model
   boat pond. The park is modelled in world/rooms/park.py. Without 3D this goes straight to the walk through the seasons. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, tone } = G;
const GO = { garden: 'Photos', lake: 'Race', sled: 'Sled' };
let U = null, R3 = null, active = false;
const S = { at: 'walk', x: null, z: null, dest: null, pts: null, i: 0, v: 0, ph: 0, dir: [1, 0] };                 /* where they are is kept while the page is open */
const spot = id => R3.data.spots.find(q => q.id === id), game = q => (q && q.game && G.scenes[q.game] ? q.game : null);

function setStep() {
  const q = R3 && S.at ? spot(S.at) : null, d = R3 && S.dest ? spot(S.dest) : null, g = game(q);
  U.step.textContent = !R3 ? 'Central Park…' : d ? d.name : q ? q.name : 'Tap a place.'; U.btn.go.hidden = !g || !!S.pts; if (g) U.btn.go.textContent = GO[g] || 'Play';
}
/* the long path up the park, as lengths along it */
function spine(P) {
  const pts = P.map(p => [p[0], -p[1]]), len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { L: len[len.length - 1], at(s) { s = clamp(s, 0, this.L); let i = 0; while (i < pts.length - 2 && len[i + 1] < s) i++; const k = (s - len[i]) / (len[i + 1] - len[i]); return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; },
    near(x, z) { let best = 0, bd = 1e9; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(a[0] + dx * k - x, a[1] + dz * k - z); if (d < bd) { bd = d; best = len[i] + (len[i + 1] - len[i]) * k; } } return best; } };
}
function walkTo(x, z, id) {
  const R = R3, sp = R.my.spine, s0 = sp.near(S.x, S.z), s1 = sp.near(x, z), pts = [], n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 2));
  if (Math.hypot(x - S.x, z - S.z) > 4) for (let i = 0; i <= n; i++) pts.push(sp.at(lerp(s0, s1, i / n)));
  if (id) pts.push([x, z]); let total = 0, px = S.x, pz = S.z; for (const p of pts) { total += Math.hypot(p[0] - px, p[1] - pz); px = p[0]; pz = p[1]; }
  S.pts = pts; S.i = 0; S.v = clamp(total / 4.5, 11, 34); S.dest = id || null; S.at = null; tone(660, .08, 'sine', .04); const g = id && game(spot(id)); if (g && G.room3) G.room3.want(g); setStep();
}
function set3() {
  const R = R3, my = R.my, T3 = R.T3;
  R.tap = name => { const m = /^spot:(.+)$/.exec(name); if (!m) return; if (m[1] === S.at && !S.pts) { const g = game(spot(S.at)); if (g) G.go(g); return; } const q = spot(m[1]); walkTo(q.at[0], -q.at[1], q.id); };
  R.miss = e => { const p = R.pointAt(e, 0); if (p && Math.abs(p.x) < 140 && Math.abs(p.z) < 36) { const q = my.spine.at(my.spine.near(p.x, p.z)); walkTo(q[0], q[1], null); } };
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.spine = spine(R.data.spine); if (G.parkSky) G.parkSky(R, { cover: .42, near: 150, far: 900 }); if (G.parkWater) G.parkWater(R);
  /* what moves in the park besides the two of them: runners and carriages round the drive, cabs down Fifth Avenue, kites, birds over */
  my.loop = R.data.drive ? spine(R.data.drive) : null; my.movers = [];
  for (let i = 0; i < 14; i++) { const o = R.named['jog' + i]; if (o && my.loop) my.movers.push({ o, s: my.loop.L * ((i * .618) % 1), v: (3.4 + (i % 5) * .7) * (i % 4 === 3 ? -1 : 1), bob: 9, off: (i % 3 - 1) * .5 }); }
  for (let i = 0; i < 3; i++) { const o = R.named['cart' + i]; if (o && my.loop) my.movers.push({ o, s: my.loop.L * (.15 + i * .31), v: 2.3, bob: 0, off: 0 }); }
  my.cabs = []; for (let i = 0; i < 7; i++) { const o = R.named['cab' + i]; if (o) my.cabs.push({ o, v: 8 + (i % 3) * 2.2 }); }
  my.kites = []; for (let i = 0; i < 4; i++) { const o = R.named['kite' + i]; if (o) my.kites.push({ o, p: o.position.clone(), ph: i * 1.7 }); }
  const wingG = new T3.BufferGeometry(); wingG.setAttribute('position', new T3.BufferAttribute(new Float32Array([0, 0, .2, 0, 0, -.2, 0, .85, -.06]), 3)); const birdM = new T3.MeshBasicMaterial({ color: 0x343842, side: T3.DoubleSide });
  my.flock = new T3.Group(); my.flock.visible = false; R.root.add(my.flock); my.birds = []; for (let i = 0; i < 7; i++) { const b = new T3.Group(), l = new T3.Mesh(wingG, birdM), r = new T3.Mesh(wingG, birdM); b.add(l, r); b.position.set(-(i + 1 >> 1) * 1.5, ((i * 7) % 3) * .3, (i % 2 ? 1 : -1) * (i + 1 >> 1) * 1.3); my.flock.add(b); my.birds.push({ l, r, ph: i * 1.3 }); } my.flockT = 3;
  for (const m of R.mats) if (m.userData.kind === 'leaf') (m.userData.sway || (m.userData.sway = { value: 0 })).value = G.RM ? 0 : .03;
  /* each place answers to a tap anywhere on it; the ones that are games wear a pin */
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#ff4f9a'; g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(38, 28); g.lineTo(70, 48); g.lineTo(38, 68); g.closePath(); g.fill();
  const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; my.pins = [];
  for (const q of R.data.spots) { const r = q.see[2], box = new T3.Mesh(new T3.BoxGeometry(r * 2, 9, r * 2), new T3.MeshBasicMaterial({ visible: false })); box.position.set(q.see[0], 4.5, -q.see[1]); R.root.add(box); R.hot(box, { name: 'spot:' + q.id, tip: q.name, pad: 1 });
    if (q.game) { const p = new T3.Sprite(new T3.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false })); p.renderOrder = 5; p.position.set(q.see[0], 9, -q.see[1]); p.scale.setScalar(3.6); R.root.add(p); my.pins.push({ p, q, ph: my.pins.length }); } }
  my.j = R.person('j', { at: [0, 0, 0], h: 4.2, state: { outfit: 'skirt' } }); my.f = R.person('f', { at: [0, 0, 0], h: 4.1, state: { outfit: 'skirt' } });
}
function view(snap) { const R = R3, tall = G.H > G.W * 1.05; R.base.th = tall ? Math.PI / 2 : 0; R.home(); R.my.fit = R.goal.d; R.zoomed = true; R.goal.d = R.my.fit * (tall ? .17 : .19); R.goal.ph = tall ? .82 : 1.02; if (snap) { R.goal.t.copy(R.world(R.my.v.set(S.x, 2, tall ? S.z * .45 : Math.min(S.z, 20)))); R.snap(); } }   /* on a tall screen the park stands upright: looking down its length to the Midtown towers */
function update(dt) {
  const R = R3, my = R.my, t = G.time, j = my.j, f = my.f; let moving = 0;
  if (S.pts) { let step = S.v * dt; while (S.pts && step > 0) { const p = S.pts[S.i], dx = p[0] - S.x, dz = p[1] - S.z, L = Math.hypot(dx, dz);
      if (L <= step) { S.x = p[0]; S.z = p[1]; step -= L; if (++S.i >= S.pts.length) { S.pts = null; S.at = S.dest; S.dest = null; if (S.at) { tone(784, .1, 'sine', .05); tone(988, .14, 'sine', .04, .09); } setStep(); } }
      else { S.x += dx / L * step; S.z += dz / L * step; S.dir = [dx / L, dz / L]; S.ph += step * 7 / j.o.h; step = 0; } } moving = 1; }
  const turn = R.cam.th; let rel = Math.atan2(S.dir[0], S.dir[1]) - turn; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); const yaw = clamp(rel, -2.25, 2.25) + turn;
  j.mesh.position.set(S.x, 0, S.z); const fx = S.x - S.dir[0] * 1.5 + S.dir[1] * .7, fz = S.z - S.dir[1] * 1.5 - S.dir[0] * .7, fp = f.mesh.position; if (my.placed) { fp.x = lerp(fp.x, fx, 1 - Math.exp(-dt * 6)); fp.z = lerp(fp.z, fz, 1 - Math.exp(-dt * 6)); } else { fp.set(fx, 0, fz); my.placed = true; }
  for (const d of [j, f]) { const st = d.state; st.walk = lerp(st.walk || 0, moving, 1 - Math.exp(-dt * 10)); st.run = moving && S.v > 24; st.phase = S.ph + (d === f ? 1.4 : 0); st.yaw = moving ? yaw : lerp(st.yaw || 0, turn + (d === j ? .25 : -.25), 1 - Math.exp(-dt * 4)); }
  for (const k of my.pins) { const here = S.at === k.q.id && !S.pts, on = !!game(k.q); k.p.visible = on; k.p.position.y = 9 + Math.sin(t * 2 + k.ph) * (G.RM ? 0 : .4); k.p.scale.setScalar(here ? 4.6 + Math.sin(t * 5) * .3 : 3.6); }
  if (!G.RM) {
    for (const m of my.movers) { m.s = ((m.s + m.v * dt) % my.loop.L + my.loop.L) % my.loop.L; const p = my.loop.at(m.s), q = my.loop.at(Math.min(my.loop.L, m.s + .6)), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) + (m.v < 0 ? Math.PI : 0); m.o.position.set(p[0] + Math.sin(a) * m.off, .08 + Math.abs(Math.sin(t * m.bob + m.s)) * (m.bob ? .12 : 0), p[1] + Math.cos(a) * m.off); m.o.rotation.y = a; }
    for (const c of my.cabs) { c.o.position.x += c.v * dt; if (c.o.position.x > 146) c.o.position.x = -146; }
    for (const k of my.kites) { k.o.position.set(k.p.x + Math.sin(t * .7 + k.ph) * 1.6, k.p.y + Math.sin(t * 1.1 + k.ph * 2) * .7, k.p.z + Math.cos(t * .5 + k.ph) * 1.2); k.o.rotation.set(Math.sin(t * 1.3 + k.ph) * .25, k.ph + Math.sin(t * .4) * .5, Math.sin(t * .9 + k.ph) * .2); }
    my.flockT -= dt; if (my.flockT <= 0 && !my.flock.visible) { my.fa = (Math.random() < .5 ? 0 : Math.PI) + (Math.random() - .5) * .5; my.fs = -175; my.fo = (Math.random() - .5) * 40; my.fh = 14 + Math.random() * 8; my.flock.visible = true; my.flock.rotation.y = -my.fa; }
    if (my.flock.visible) { my.fs += dt * 13; const c = Math.cos(my.fa), s2 = Math.sin(my.fa); my.flock.position.set(c * my.fs - s2 * my.fo, my.fh, s2 * my.fs + c * my.fo); for (const q of my.birds) { const f = Math.sin(t * 7 + q.ph) * .55; q.l.rotation.x = Math.PI / 2 + f; q.r.rotation.x = -Math.PI / 2 - f; } if (my.fs > 175) { my.flock.visible = false; my.flockT = 7 + Math.random() * 12; } }
  }
  if (!S.free) R.goal.t.copy(R.world(my.v.set(S.x, 2, G.H > G.W * 1.05 ? S.z * .45 : Math.min(S.z, 20))));
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 62 }; R3.size(); view(); } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#bfe6f6'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('park')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('park', 'Central Park from above, as a model. Choose a place and the two walk there.') : null;
  if (R3) { set3(); S.pts = null; S.dest = null; const q = spot(S.at) || R3.data.spots[0]; if (S.x == null || S.at) { S.x = q.at[0]; S.z = -q.at[1]; S.at = q.id; } R3.my.placed = false; layout(); view(true); } setStep(); }
function build() {
  U = G.room3.ui('pk', { bar: [['go', 'Play']] }); U.btn.go.hidden = true;
  U.btn.go.addEventListener('click', () => { const g = R3 && S.at && !S.pts ? game(spot(S.at)) : null; if (g) G.go(g); });
}
G.scenes.park = {
  frame, resize: layout,
  enter() { active = true; if (!(G.room3 && G.k3 && G.k3.ok)) { setTimeout(() => G.go('garden'), 0); return; } if (!U) build(); U.show(); open3(); },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); }, go(id) { const q = spot(id); walkTo(q.at[0], -q.at[1], id); } }
};
})();
