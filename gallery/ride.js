/* The Carousel in Central Park.
   The two ride round on a pair of the horses. Each time round, Jana's horse passes the arm that holds out a ring: press (the
   button, the picture, or space) just as she reaches it and she takes the ring. Four are iron; the fifth is the brass one.
   The carousel is modelled in world/rooms/ride.py; this script turns it. It is a 3D-only game. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, TAU, tone } = G, PI = Math.PI, NEED = 5, WIN = .21;
let U = null, R3 = null, active = false;
const S = { a: 2.2, n: 0, ring: true, wait: 0, reach: 0, endT: -1, miss: 0 };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

function setStep() { U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Starting the organ…' : 'This game needs 3D, which is not available here.') : S.n >= NEED ? 'The brass ring.' : S.n ? S.n + ' of ' + NEED : 'Grab the ring.'; U.btn.grab.disabled = !R3 || S.n >= NEED; }
function set3() {
  const R = R3, my = R.my, T3 = R.T3; R.tap = grab; R.miss = grab;
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.D = R.data.ride; R.root.updateWorldMatrix(true, true);
  const piv = my.piv = new T3.Group(); piv.position.set(my.D.c[0], 0, -my.D.c[1]); R.root.add(piv); piv.updateWorldMatrix(true, false); piv.attach(R.named.plat);
  my.h = []; for (let k = 0; k < my.D.n; k++) { const o = R.named['h' + k]; piv.attach(o); my.h.push({ o, y: o.position.y, ph: k * 1.9 }); }
  my.ring = R.named.ring; my.ringAt = R.at('ring'); my.iron = R.paint('metal_b8bcc4'); my.brass = R.paint('metal_e9b44c'); my.s0 = my.ring.scale.x;
  my.j = R.person('j', { at: [0, 0, 0], h: 8.6, state: { outfit: 'skirt', sit: 1, seat: my.D.seat, tuck: .1, expr: 'happy' } }); my.f = R.person('f', { at: [0, 0, 0], h: 8.6, state: { outfit: 'skirt', sit: 1, seat: my.D.seat, tuck: .1, expr: 'happy' } });
  my.hand = new T3.Vector3();
}
function angle() { return wrap(S.a - R3.my.D.arm); }                                                             /* how far Jana's horse (the first) is past the arm */
function grab() {
  if (!R3 || S.n >= NEED) return; const R = R3, my = R.my, d = angle();
  if (S.ring && Math.abs(d) < WIN) { S.ring = false; S.n++; S.reach = .7; const p = R.world(my.ringAt); R.fx.burst('spark', p, 10, .3); if (S.n >= NEED) { [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, .34, 'sine', .06, k * .12)); S.endT = 3; R.fx.burst('heart', p, 6, .4); } else { tone(1568, .5, 'sine', .06); tone(2093, .4, 'sine', .03, .05); } setStep(); }
  else { S.miss = .4; S.reach = Math.max(S.reach, .35); tone(220, .12, 'triangle', .04); }
}
function again() { S.n = 0; S.ring = true; S.endT = -1; U.end.root.hidden = true; tone(523, .12, 'sine', .05); tone(659, .16, 'sine', .05, .1); setStep(); }
function update(dt) {
  const R = R3, my = R.my, D = my.D, t = G.time, still = G.RM ? .4 : 1; S.a += dt * (.72 + .13 * Math.min(S.n, NEED - 1)) * (S.endT >= 0 && S.endT < 1 ? .5 : 1); my.piv.rotation.y = S.a;
  for (const h of my.h) h.o.position.y = h.y + Math.sin(S.a * 2.4 + h.ph) * .6 * still;
  const ride = (d, k) => { const A = k * TAU / D.n + S.a, r = D.rh[k], h = my.h[k]; d.mesh.position.set(D.c[0] + Math.cos(A) * r, h.o.position.y, -(D.c[1] + Math.sin(A) * r)); d.state.yaw = Math.atan2(-Math.sin(A), -Math.cos(A)); d.state.lean = .05; };
  ride(my.j, 0); ride(my.f, D.n - 2);
  const d = angle(); S.reach = Math.max(0, S.reach - dt); S.miss = Math.max(0, S.miss - dt);
  if (!S.ring && d > 1.4 && d < 2.6 && S.n < NEED) S.ring = true;                                              /* the arm is loaded again once she is well past */
  my.ring.visible = S.ring && S.n < NEED; my.ring.traverse(o => { if (o.isMesh) o.material = S.n >= NEED - 1 ? my.brass : my.iron; }); my.ring.scale.setScalar(my.s0 * (S.ring && Math.abs(d) < WIN ? 1.5 + Math.sin(t * 18) * .12 : 1));
  const near = S.ring && d > -.55 && d < WIN; my.j.state.reach = near || S.reach > 0 ? { R: my.hand.copy(my.ringAt) } : {}; my.j.state.look = near ? [-.5, -.1] : null; my.f.state.cheer = S.reach > .3 && S.miss <= 0;
  if (S.endT > 0) { S.endT -= dt; if (!G.RM && Math.random() < dt * 9) R.fx.burst('confetti', R.world(my.v.set(D.c[0] + (Math.random() - .5) * 30, 16, -D.c[1] + (Math.random() - .5) * 16)), 5, .5, { s: 1.3 }); if (S.endT <= 0) { S.endT = 0; U.end.root.hidden = false; U.end.again.focus(); } }
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 62 }; R3.size(); } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f6e6c8'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('ride')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('ride', 'The Carousel in Central Park. Press as Jana passes the arm to take the ring.') : null; if (R3) { set3(); layout(); R3.home(); R3.snap(); } setStep(); }
function build() {
  U = G.room3.ui('rd', { out: 'park', bar: [['grab', 'Grab']], end: [['again', 'Ride again'], ['park', 'Back to the park', true], ['back', 'Back to the map', true]] });
  U.end.h.textContent = 'The brass ring'; U.end.p.textContent = 'One more turn, on the house.';
  U.btn.grab.addEventListener('click', grab); U.end.again.addEventListener('click', again); U.end.park.addEventListener('click', () => G.go(G.scenes.park ? 'park' : 'map')); U.end.back.addEventListener('click', () => G.go('map'));
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey) return; if (e.key === ' ' && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); grab(); } });
}
G.scenes.ride = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (R3 && S.n >= NEED && S.endT === 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, grab, angle, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); } }
};
})();
