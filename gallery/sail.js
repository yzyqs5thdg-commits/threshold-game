/* Conservatory Water, the model boat pond in Central Park.
   Jana has the yacht's remote. Touch the water (or drag across it) and the yacht sails for that spot: quickest across the wind,
   slow straight into it (the flag on the boathouse, and the arrow in the corner, show which way it blows). Round all six buoys.
   The pond is modelled in world/rooms/sail.py; this script sails the boats. It is a 3D-only game. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, TAU, tone } = G, PI = Math.PI;
let U = null, R3 = null, active = false;
const S = { x: null, y: 0, h: .4, v: 0, tx: null, ty: 0, w: .3, done: [], time: 0, endT: -1, cheer: 0 };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function setStep() { const n = S.done.length; U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Launching the yacht…' : 'This game needs 3D, which is not available here.') : n >= 6 ? 'All six.' : n ? n + ' of 6' : 'Touch the water to steer.'; }
function inside(x, y, P, k) { return Math.pow(Math.abs((x - P.c[0]) / P.rx), P.p) + Math.pow(Math.abs((y - P.c[1]) / P.ry), P.p) < (k || 1); }
function set3() {
  const R = R3, my = R.my, T3 = R.T3; R.tap = name => { if (/^duck/.test(name)) { tone(520, .08, 'square', .03); tone(440, .1, 'square', .03, .1); R.say(R.named[name], 'quack', 1.2); } };
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); const P = my.P = R.data.pond; if (G.parkWater) G.parkWater(R, '#2f7480');
  for (const m of R.mats) if (m.userData.kind === 'leaf') (m.userData.sway || (m.userData.sway = { value: 0 })).value = G.RM ? 0 : .07;
  const yacht = my.yacht = new T3.Group(); yacht.scale.setScalar(1.6); R.root.add(yacht); const hull = R.named.yacht; yacht.add(hull); hull.position.set(0, 0, 0); my.rig = new T3.Group(); my.rig.position.set(.4, 0, 0); yacht.add(my.rig); const rig = R.named.rig; my.rig.add(rig); rig.position.set(-.4, 0, 0);
  my.buoys = P.buoys.map((b, k) => ({ o: R.named['buoy' + k], pen: R.named['pen' + k], x: b[0], y: b[1], ph: k * 1.7, hop: 0 })); my.pink = new T3.MeshStandardMaterial({ color: 0xff4f9a, side: T3.DoubleSide, roughness: .8 });
  my.toys = [0, 1, 2].map(k => { const o = R.named['toy' + k]; o.scale.setScalar(1.2); return { o, x: o.position.x, z: o.position.z, r: 4 + k * 2, w: (.1 + k * .03) * (k % 2 ? -1 : 1), ph: k * 2.2 }; });
  my.ducks = [0, 1, 2].map(k => { const o = R.named['duck' + k]; R.hot(o, { name: 'duck' + k, pad: 2 }); return { o, x: o.position.x, z: o.position.z, r: 2 + k, w: (.2 + k * .04) * (k % 2 ? -1 : 1), ph: k * 1.9 }; });
  my.flag = R.named.flag;
  /* an unseen sheet over the pond takes the pointing: wherever the pointer is on the water is where the yacht heads */
  const pad = new T3.Mesh(new T3.BoxGeometry(P.rx * 2 + 6, .2, P.ry * 2 + 6), new T3.MeshBasicMaterial({ visible: false })); pad.position.set(P.c[0], P.z, -P.c[1]); R.root.add(pad);
  const aim = (h, p) => { if (!p || S.done.length >= 6) return; let x = p.x, y = -p.z; for (let i = 0; i < 20 && !inside(x, y, P, .86); i++) { x = lerp(x, P.c[0], .06); y = lerp(y, P.c[1], .06); } S.tx = x; S.ty = y; }; R.hot(pad, { name: '', free: true, pad: 1, drag: { y: P.z, start: aim, move: aim } });
  my.mark = new T3.Mesh(new T3.RingGeometry(.9, 1.3, 28).rotateX(-PI / 2), new T3.MeshBasicMaterial({ color: 0xff4f9a, transparent: true, opacity: .85, depthWrite: false, toneMapped: false })); R.root.add(my.mark);
  const j = R.at('j'), f = R.at('f'); my.j = R.person('j', { at: j, h: 9, state: { outfit: 'skirt', armL: [-.75, .14, -1.5, 0], armR: [-.75, .14, -1.5, 0] } }); my.f = R.person('f', { at: f, h: 9, state: { outfit: 'skirt' } });
  if (S.x == null) { S.x = P.start[0]; S.y = P.start[1]; }
}
function again() { const P = R3.my.P; S.done = []; S.time = 0; S.endT = -1; S.x = P.start[0]; S.y = P.start[1]; S.h = .4; S.v = 0; S.tx = null; U.end.root.hidden = true; for (const b of R3.my.buoys) b.pen.traverse(o => { if (o.isMesh && o.userData.was) o.material = o.userData.was; }); tone(523, .12, 'sine', .05); tone(659, .16, 'sine', .05, .1); setStep(); }
function update(dt) {
  const R = R3, my = R.my, P = my.P, t = G.time, still = G.RM ? 0 : 1, done = S.done.length >= 6;
  S.w = .35 + Math.sin(t * .045) * .8 + Math.sin(t * .11 + 2) * .25; if (!done && S.tx != null) S.time += dt;
  /* the yacht: turns for where it was sent, and goes as fast as its heading to the wind allows */
  let want = 0; if (S.tx != null) { const dx = S.tx - S.x, dy = S.ty - S.y, d = Math.hypot(dx, dy); if (d < 1.4) S.tx = null; else { S.h += clamp(wrap(Math.atan2(dy, dx) - S.h), -1.7 * dt, 1.7 * dt); const a = Math.abs(wrap(S.h - (S.w + PI))); want = 7.6 * (a < .5 ? .28 : a < 1.2 ? lerp(.28, 1, (a - .5) / .7) : a > 2.7 ? .86 : 1); } }
  S.v = lerp(S.v, want, 1 - Math.exp(-dt * 1.6)); let nx = S.x + Math.cos(S.h) * S.v * dt + Math.cos(S.w) * .25 * dt, ny = S.y + Math.sin(S.h) * S.v * dt + Math.sin(S.w) * .25 * dt; if (inside(nx, ny, P, .9)) { S.x = nx; S.y = ny; } else { S.v *= .5; S.h += dt * 1.5; }
  const rel = wrap(S.w - S.h), boom = clamp(wrap(rel - PI), -1.25, 1.25) * .85, heel = Math.sin(rel) * .26 * clamp(S.v / 5, .3, 1);
  my.yacht.position.set(S.x, P.z + Math.sin(t * 1.7) * .05 * still, -S.y); my.yacht.rotation.set(0, S.h, 0); my.yacht.rotateX(heel); my.rig.rotation.y = boom + Math.sin(t * 3) * .03 * still;
  if (S.v > 3 && !G.RM && Math.random() < dt * 5) R.fx.burst('crumb', R.world(my.v.set(S.x - Math.cos(S.h) * 3, P.z + .1, -(S.y - Math.sin(S.h) * 3))), 2, .06, { c: [.86, .96, 1], s: .6 });
  my.mark.visible = S.tx != null; if (S.tx != null) { my.mark.position.set(S.tx, P.z + .06, -S.ty); my.mark.scale.setScalar(1 + Math.sin(t * 5) * .1 * still); }
  for (const b of my.buoys) { const k = my.buoys.indexOf(b); b.hop = Math.max(0, b.hop - dt * 1.4); const y = P.z + Math.sin(t * 1.4 + b.ph) * .08 * still + Math.sin(b.hop * PI) * 1.2; b.o.position.y = y; b.pen.position.y = y; b.pen.rotation.y = S.w + Math.sin(t * 4 + b.ph) * .2 * still;
    if (!done && S.done.indexOf(k) < 0 && Math.hypot(b.x - S.x, b.y - S.y) < 4.2) { S.done.push(k); b.hop = 1; S.cheer = 1.4; b.pen.traverse(o => { if (o.isMesh) { o.userData.was = o.userData.was || o.material; o.material = my.pink; } }); R.fx.burst('spark', R.world(my.v.set(b.x, P.z + 3, -b.y)), 10, .3); [784, 988, 1175].forEach((f, i) => tone(f, .16, 'sine', .06, i * .09));
      if (S.done.length >= 6) { S.endT = 2.6; S.tx = null; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .34, 'sine', .06, .4 + i * .13)); } setStep(); } }
  for (const k of my.toys.concat(my.ducks)) { const a = t * k.w + k.ph; k.o.position.x = k.x + Math.cos(a) * k.r * still; k.o.position.z = k.z + Math.sin(a) * k.r * still; k.o.rotation.y = -a - Math.sign(k.w) * PI / 2; }
  my.flag.rotation.y = S.w + Math.sin(t * 3.1) * .12 * still; U.pills.wind.firstChild.style.transform = `rotate(${(-(S.w - R.cam.th) * 180 / PI).toFixed(0)}deg)`;
  S.cheer = Math.max(0, S.cheer - dt); my.f.state.cheer = S.cheer > 0 || (S.endT > 0); my.j.state.expr = S.cheer > 0 ? 'happy' : null;
  for (const d of [my.j, my.f]) { const p = d.mesh.position; d.state.yaw = clamp(Math.atan2(S.x - p.x, -S.y - p.z), -2.2, 2.2) * .8; }
  if (G.H > G.W * 1.05 && S.endT < 0) R.goal.t.copy(R.world(my.v.set(lerp(S.x, P.c[0], .35), 3, -lerp(S.y, P.c[1], .35))));
  if (S.endT > 0) { S.endT -= dt; if (!G.RM && Math.random() < dt * 9) R.fx.burst('confetti', R.world(my.v.set(S.x + (Math.random() - .5) * 30, 12, -S.y + (Math.random() - .5) * 20)), 5, .5, { s: 1.3 }); if (S.endT <= 0) { S.endT = 0; U.end.p.textContent = clock(S.time) + ' round the pond.'; U.end.root.hidden = false; U.end.again.focus(); } }
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44 + (G.H > G.W * 1.05 ? G.H * .24 : 0), r: 0, b: 20 }; R3.size(); R3.home(); if (G.H > G.W * 1.05) { R3.zoomed = true; R3.goal.d *= .62; R3.goal.ph = .74; } } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#bfe6f6'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('sail')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('sail', 'The model boat pond in Central Park. Touch the water and the yacht sails there; round the six buoys.') : null; if (R3) { set3(); layout(); R3.snap(); } setStep(); }
function build() {
  U = G.room3.ui('sl', { out: 'park', pills: ['wind'], end: [['again', 'Sail again'], ['park', 'Back to the park', true], ['back', 'Back to the map', true]] });
  U.pills.wind.innerHTML = '<span style="display:inline-block">➤</span>'; U.pills.wind.title = 'Which way the wind blows'; U.pills.wind.setAttribute('aria-label', 'wind'); U.end.h.textContent = 'Six buoys';
  U.end.again.addEventListener('click', again); U.end.park.addEventListener('click', () => G.go(G.scenes.park ? 'park' : 'map')); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.sail = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (R3 && S.done.length >= 6 && S.endT === 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); }, to(x, y) { S.tx = x; S.ty = y; } }
};
})();
