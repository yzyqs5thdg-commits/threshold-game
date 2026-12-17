/* Wollman Rink in Central Park, on a winter evening.
   Touch the ice (or drag across it) and Jana skates that way, Meher's hand in hers. Snowflakes come down onto the ice one at a
   time: skate through twelve of them, and mind the other skaters. The rink is modelled in world/rooms/rink.py; this script does
   the skating. It is a 3D-only game. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, TAU, tone } = G, PI = Math.PI, NEED = 12;
let U = null, R3 = null, active = false;
const S = { x: null, y: 0, vx: 0, vy: 0, tx: null, ty: 0, n: 0, fx: 0, fy: 0, spin: 0, safe: 0, ph: 0, endT: -1, dir: 0 };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

function setStep() { U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Lacing up…' : 'This game needs 3D, which is not available here.') : S.n >= NEED ? 'All ' + NEED + '.' : S.n ? S.n + ' of ' + NEED : 'Touch the ice to skate.'; }
function inside(x, y, P, k) { return Math.pow(Math.abs((x - P.c[0]) / P.rx), P.p) + Math.pow(Math.abs((y - P.c[1]) / P.ry), P.p) < (k || 1); }
function drop() { const P = R3.my.P; for (let i = 0; i < 40; i++) { const x = P.c[0] + (Math.random() * 2 - 1) * P.rx * .84, y = P.c[1] + (Math.random() * 2 - 1) * P.ry * .8; if (inside(x, y, P, .7) && Math.hypot(x - S.x, y - S.y) > 16) { S.fx = x; S.fy = y; R3.my.fall = 1; return; } } S.fx = P.c[0]; S.fy = P.c[1]; R3.my.fall = 1; }
function set3() {
  const R = R3, my = R.my, T3 = R.T3; R.tap = null;
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); const P = my.P = R.data.rink; my.fall = 0; my.hand = new T3.Vector3();
  my.sk = [0, 1, 2, 3, 4, 5].map(k => ({ o: R.named['sk' + k], a: k * 1.1, r: .42 + (k % 3) * .17, w: (.2 + (k % 4) * .035) * (k % 2 ? 1 : -1) * (k === 4 ? -1 : 1), ph: k * 1.3, x: 0, y: 0 })); my.flake = R.named.flake;
  const pad = new T3.Mesh(new T3.BoxGeometry(P.rx * 2 + 4, .2, P.ry * 2 + 4), new T3.MeshBasicMaterial({ visible: false })); pad.position.set(P.c[0], P.z, -P.c[1]); R.root.add(pad);
  const aim = (h, p) => { if (!p || S.n >= NEED) return; let x = p.x, y = -p.z; for (let i = 0; i < 20 && !inside(x, y, P, .84); i++) { x = lerp(x, P.c[0], .06); y = lerp(y, P.c[1], .06); } S.tx = x; S.ty = y; }; R.hot(pad, { name: '', free: true, pad: 1, drag: { y: P.z, start: aim, move: aim } });
  my.mark = new T3.Mesh(new T3.RingGeometry(1.5, 2.1, 30).rotateX(-PI / 2), new T3.MeshBasicMaterial({ color: 0xff4f9a, transparent: true, opacity: .85, depthWrite: false, toneMapped: false })); R.root.add(my.mark); my.flake.scale.setScalar(1.5);
  my.j = R.person('j', { at: [0, 0, 0], h: 9, state: { outfit: 'coat' } }); my.f = R.person('f', { at: [0, 0, 0], h: 9, state: { outfit: 'coat' } });
  if (S.x == null) { const j = R.at('j'); S.x = j.x; S.y = -j.z; } my.fpos = { x: S.x - 3, y: S.y - 1 }; drop();
}
function again() { S.n = 0; S.endT = -1; S.tx = null; U.end.root.hidden = true; drop(); tone(523, .12, 'sine', .05); tone(659, .16, 'sine', .05, .1); setStep(); }
function update(dt) {
  const R = R3, my = R.my, P = my.P, t = G.time, still = G.RM ? 0 : 1, j = my.j, f = my.f, done = S.n >= NEED;
  /* Jana: pushed towards where the pointer was, gliding on when it is let go */
  if (S.tx != null && !S.spin) { const dx = S.tx - S.x, dy = S.ty - S.y, d = Math.hypot(dx, dy); if (d < 1.2) S.tx = null; else { S.vx += dx / d * 22 * dt; S.vy += dy / d * 22 * dt; } }
  const fr = Math.exp(-dt * (S.tx == null ? 1.1 : .9)); S.vx *= fr; S.vy *= fr; let sp = Math.hypot(S.vx, S.vy); if (sp > 15) { S.vx *= 15 / sp; S.vy *= 15 / sp; sp = 15; }
  let nx = S.x + S.vx * dt, ny = S.y + S.vy * dt; if (inside(nx, ny, P, .88)) { S.x = nx; S.y = ny; } else { S.vx *= -.3; S.vy *= -.3; S.tx = null; }
  if (sp > .6) S.dir += wrap(Math.atan2(S.vx, -S.vy) - S.dir) * (1 - Math.exp(-dt * 6)); S.ph += sp * dt * .45; S.spin = Math.max(0, S.spin - dt * 1.3); S.safe = Math.max(0, S.safe - dt);
  const gx = S.x - Math.cos(S.dir) * 2.6 - Math.sin(S.dir) * .5, gy = S.y - Math.sin(S.dir) * 2.6 + Math.cos(S.dir) * .5; my.fpos.x = lerp(my.fpos.x, gx, 1 - Math.exp(-dt * 7)); my.fpos.y = lerp(my.fpos.y, gy, 1 - Math.exp(-dt * 7));
  j.mesh.position.set(S.x, P.z, -S.y); f.mesh.position.set(my.fpos.x, P.z, -my.fpos.y); my.hand.set((S.x + my.fpos.x) / 2, P.z + 4.3, -(S.y + my.fpos.y) / 2);
  const glide = clamp(sp / 9, 0, 1), yaw = R.cam.th + clamp(wrap(S.dir - R.cam.th), -2.3, 2.3) + S.spin * TAU;
  for (const d of [j, f]) { const st = d.state; st.walk = .25 + .5 * glide; st.phase = S.ph + (d === f ? 1.4 : 0); st.yaw = d === j ? yaw : R.cam.th + clamp(wrap(S.dir - R.cam.th), -2.3, 2.3); st.lean = .05 + .12 * glide; st.expr = S.spin ? null : 'happy'; }
  j.state.reach = { R: my.hand }; f.state.reach = { L: my.hand };
  /* the others, round and round; bump one and she spins */
  for (const k of my.sk) { k.a += k.w * dt * still; const c = Math.cos(k.a), s = Math.sin(k.a), q = Math.pow(Math.pow(Math.abs(c), P.p) + Math.pow(Math.abs(s), P.p), -1 / P.p) * k.r; k.x = P.c[0] + c * P.rx * q; k.y = P.c[1] + s * P.ry * q; k.o.position.set(k.x, P.z + Math.abs(Math.sin(t * 2 + k.ph)) * .12 * still, -k.y); k.o.rotation.y = k.a + Math.sign(k.w) * PI / 2; k.o.rotation.z = Math.sin(t * 2 + k.ph) * .06 * still;
    if (!done && !S.safe && Math.hypot(k.x - S.x, k.y - S.y) < 2.6) { S.spin = 1; S.safe = 1.8; S.vx = (S.x - k.x) * 2.4; S.vy = (S.y - k.y) * 2.4; S.tx = null; tone(330, .1, 'triangle', .05); tone(247, .16, 'triangle', .05, .1); R.say(j.mesh, 'oop', 1); } }
  /* the snowflake: it floats down, waits, and is caught by skating through it */
  my.fall = Math.max(0, my.fall - dt * .9); my.flake.visible = !done; my.flake.position.set(S.fx, P.z + 3 + my.fall * 16 + Math.sin(t * 2.4) * .3 * still, -S.fy); my.flake.rotation.y = t * 1.2 * still; my.mark.visible = !done; my.mark.position.set(S.fx, P.z + .05, -S.fy); my.mark.scale.setScalar(1 + Math.sin(t * 5) * .1 * still);
  if (!done && my.fall < .25 && Math.hypot(S.fx - S.x, S.fy - S.y) < 3.2) { S.n++; R.fx.burst('spark', R.world(my.v.set(S.fx, P.z + 4, -S.fy)), 12, .35); tone(1175 + S.n * 40, .18, 'sine', .06); tone(1568 + S.n * 40, .22, 'sine', .04, .07);
    if (S.n >= NEED) { S.endT = 2.6; S.tx = null; [523, 659, 784, 1047, 1319].forEach((q, i) => tone(q, .34, 'sine', .06, .4 + i * .13)); } else drop(); setStep(); }
  if (G.H > G.W * 1.05 && S.endT < 0) R.goal.t.copy(R.world(my.v.set(lerp(S.x, P.c[0], .3), 3, -lerp(S.y, P.c[1], .3))));
  j.state.cheer = f.state.cheer = S.endT > 0;
  if (S.endT > 0) { S.endT -= dt; if (!G.RM && Math.random() < dt * 9) R.fx.burst('confetti', R.world(my.v.set(S.x + (Math.random() - .5) * 30, 12, -S.y + (Math.random() - .5) * 20)), 5, .5, { s: 1.3 }); if (S.endT <= 0) { S.endT = 0; U.end.root.hidden = false; U.end.again.focus(); } }
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44 + (G.H > G.W * 1.05 ? G.H * .24 : 0), r: 0, b: 20 }; R3.size(); R3.home(); if (G.H > G.W * 1.05) { R3.zoomed = true; R3.goal.d *= .62; R3.goal.ph = .74; } } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a3a66'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('rink')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('rink', 'Wollman Rink in Central Park on a winter evening. Touch the ice and Jana skates there; catch twelve snowflakes.') : null; if (R3) { set3(); layout(); R3.snap(); } setStep(); }
function build() {
  U = G.room3.ui('rk', { out: 'park', end: [['again', 'Skate again'], ['park', 'Back to the park', true], ['back', 'Back to the map', true]] });
  U.end.h.textContent = 'Twelve snowflakes'; U.end.p.textContent = 'Hot chocolate after.';
  U.end.again.addEventListener('click', again); U.end.park.addEventListener('click', () => G.go(G.scenes.park ? 'park' : 'map')); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.rink = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (R3 && S.n >= NEED && S.endT === 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); }, to(x, y) { S.tx = x; S.ty = y; } }
};
})();
