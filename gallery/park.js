/* Central Park, the whole of it, as a model: from the Pond at 59th Street up to Harlem Meer.
   The two of them walk about it. Tap a place and they go there along the path; tap anywhere else and they walk that way.
   Some places are games (a pink pin floats over those): the rink, the carousel, the walk under the elms, the Lake, the model
   boat pond. The park is modelled in world/rooms/park.py. Without 3D this goes straight to the walk through the seasons. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, tone } = G;
const GO = { rink: 'Skate', ride: 'Ride', garden: 'Photos', lake: 'Row', sail: 'Sail' };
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
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.spine = spine(R.data.spine); if (G.parkWater) G.parkWater(R);
  for (const m of R.mats) if (m.userData.kind === 'leaf') (m.userData.sway || (m.userData.sway = { value: 0 })).value = G.RM ? 0 : .03;
  /* each place answers to a tap anywhere on it; the ones that are games wear a pin */
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#ff4f9a'; g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(38, 28); g.lineTo(70, 48); g.lineTo(38, 68); g.closePath(); g.fill();
  const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; my.pins = [];
  for (const q of R.data.spots) { const r = q.see[2], box = new T3.Mesh(new T3.BoxGeometry(r * 2, 9, r * 2), new T3.MeshBasicMaterial({ visible: false })); box.position.set(q.see[0], 4.5, -q.see[1]); R.root.add(box); R.hot(box, { name: 'spot:' + q.id, tip: q.name, pad: 1 });
    if (q.game) { const p = new T3.Sprite(new T3.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false })); p.renderOrder = 5; p.position.set(q.see[0], 9, -q.see[1]); p.scale.setScalar(3.6); R.root.add(p); my.pins.push({ p, q, ph: my.pins.length }); } }
  my.j = R.person('j', { at: [0, 0, 0], h: 4.2, state: { outfit: 'skirt' } }); my.f = R.person('f', { at: [0, 0, 0], h: 4.1, state: { outfit: 'skirt' } });
}
function view(snap) { const R = R3, tall = G.H > G.W * 1.05; R.base.th = tall ? Math.PI / 2 : 0; R.home(); R.my.fit = R.goal.d; R.zoomed = true; R.goal.d = R.my.fit * (tall ? .22 : .25); R.goal.ph = tall ? .72 : .95; if (snap) { R.goal.t.copy(R.world(R.my.v.set(S.x, 2, S.z * (tall ? .45 : 1)))); R.snap(); } }   /* on a tall screen the park stands upright: looking down its length to the Midtown towers */
function update(dt) {
  const R = R3, my = R.my, t = G.time, j = my.j, f = my.f; let moving = 0;
  if (S.pts) { let step = S.v * dt; while (S.pts && step > 0) { const p = S.pts[S.i], dx = p[0] - S.x, dz = p[1] - S.z, L = Math.hypot(dx, dz);
      if (L <= step) { S.x = p[0]; S.z = p[1]; step -= L; if (++S.i >= S.pts.length) { S.pts = null; S.at = S.dest; S.dest = null; if (S.at) { tone(784, .1, 'sine', .05); tone(988, .14, 'sine', .04, .09); } setStep(); } }
      else { S.x += dx / L * step; S.z += dz / L * step; S.dir = [dx / L, dz / L]; S.ph += step * 7 / j.o.h; step = 0; } } moving = 1; }
  const turn = R.cam.th; let rel = Math.atan2(S.dir[0], S.dir[1]) - turn; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); const yaw = clamp(rel, -2.25, 2.25) + turn;
  j.mesh.position.set(S.x, 0, S.z); const fx = S.x - S.dir[0] * 1.5 + S.dir[1] * .7, fz = S.z - S.dir[1] * 1.5 - S.dir[0] * .7, fp = f.mesh.position; if (my.placed) { fp.x = lerp(fp.x, fx, 1 - Math.exp(-dt * 6)); fp.z = lerp(fp.z, fz, 1 - Math.exp(-dt * 6)); } else { fp.set(fx, 0, fz); my.placed = true; }
  for (const d of [j, f]) { const st = d.state; st.walk = lerp(st.walk || 0, moving, 1 - Math.exp(-dt * 10)); st.run = moving && S.v > 24; st.phase = S.ph + (d === f ? 1.4 : 0); st.yaw = moving ? yaw : lerp(st.yaw || 0, turn + (d === j ? .25 : -.25), 1 - Math.exp(-dt * 4)); }
  for (const k of my.pins) { const here = S.at === k.q.id && !S.pts, on = !!game(k.q); k.p.visible = on; k.p.position.y = 9 + Math.sin(t * 2 + k.ph) * (G.RM ? 0 : .4); k.p.scale.setScalar(here ? 4.6 + Math.sin(t * 5) * .3 : 3.6); }
  if (!S.free) R.goal.t.copy(R.world(my.v.set(S.x, 2, S.z * (G.H > G.W * 1.05 ? .45 : 1))));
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
