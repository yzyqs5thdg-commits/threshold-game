/* The claw machine by Turtle Pond in Central Park.
   Eight turtles paddle about in the machine's little pond. Steer the claw over one (drag across the water, or use the arrow
   keys), drop it (the red button, the button below, or space), and it lifts the turtle out to sun itself on the rock. Aim a
   little off and the turtle slips back in. The set is modelled in world/rooms/claw.py; this script builds the claw and runs the game.
   It is a 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, N = 8;
let U = null, R3 = null, active = false, keys = {};
/* the game itself is kept while the page is open, so leaving half-way and coming back finds the same turtles on the rock */
const T = { out: [], ph: 'aim', t: 0, cx: 6, cz: 0, tx: 6, tz: 0, h: 0, grip: 0, held: null, slip: false, near: 0, cheer: 0, endT: -1, turtles: null, spot: null, from: null, press: 0 };

function setStep() {
  const n = T.out.length; U.pills.count.textContent = `${n} of ${N} out`; U.btn.drop.disabled = T.ph !== 'aim' || n >= N;
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Wheeling the machine in…' : 'This game needs 3D, which is not available here.') : n >= N ? 'All of them are out in the sun.' : T.ph === 'aim' ? 'Drag across the pond to steer the claw, then drop it on a turtle.' : T.held && !T.slip ? 'Got one.' : T.ph === 'down' ? 'Down it goes…' : 'Up it comes…';
}
function drop() {
  if (!R3 || T.ph !== 'aim' || T.out.length >= N) return; T.ph = 'down'; T.t = 0; T.press = 1; T.held = null; T.slip = false; for (let i = 0; i < 6; i++) tone(520 - i * 50, .09, 'triangle', .04, i * .11); setStep();
}
function again() { for (const q of T.turtles) { q.mode = 'swim'; q.x = lerp(R3.my.b.x0, R3.my.b.x1, Math.random()); q.z = lerp(R3.my.b.z0, R3.my.b.z1, Math.random()); q.wait = 0; } T.out = []; T.ph = 'aim'; T.held = null; T.endT = -1; U.end.root.hidden = true; tone(523, .12, 'sine', .05); tone(659, .16, 'sine', .05, .1); setStep(); }

/* ------------------------------------------------------------------ building what moves: the claw on its gantry, the ring that shows where it will come down */
function set3() {
  const R = R3, my = R.my, T3 = R.T3; R.tap = name => { if (name === 'drop') drop(); };
  if (my.made) return; my.made = true;
  const p0 = R.at('p0'), p1 = R.at('p1'); my.b = { x0: Math.min(p0.x, p1.x), x1: Math.max(p0.x, p1.x), z0: Math.min(p0.z, p1.z), z1: Math.max(p0.z, p1.z), y: p0.y }; my.rail = R.at('rail'); my.rest = my.rail.y - 4.2; my.v = new T3.Vector3();
  for (const m of R.mats) if (m.name === 'clear_ffffff') { m.opacity = .1; m.roughness = .04; m.needsUpdate = true; }                 /* the glass: barely there, so the pond shows */
  const steel = R.paint('metal_d9dce2'), gold = R.paint('metal_e9b44c'), dark = R.paint('plain_3a3c44'), red = R.paint('plain_d2463a'), add = (geo, mat, parent) => { const m = new T3.Mesh(geo, mat); m.castShadow = true; (parent || R.root).add(m); return m; };
  my.beam = add(new T3.BoxGeometry(1.5, .9, 19.4), dark); my.car = add(new T3.BoxGeometry(3, 1.5, 3), red); my.cable = add(new T3.CylinderGeometry(.11, .11, 1, 6), dark);
  my.claw = new T3.Group(); R.root.add(my.claw); add(new T3.CylinderGeometry(.85, 1.05, 1.1, 14), gold, my.claw).position.y = .2; add(new T3.SphereGeometry(.62, 12, 8), steel, my.claw).position.y = -.5;
  my.prongs = [0, 1, 2].map(k => { const turn = new T3.Group(), hinge = new T3.Group(); turn.rotation.y = k * TAU / 3 + .5; hinge.position.set(.5, -.5, 0); turn.add(hinge); my.claw.add(turn);
    const a = add(new T3.BoxGeometry(.34, 2, .5), steel, hinge); a.position.y = -1; const b = add(new T3.BoxGeometry(.34, 1.5, .5), steel, hinge); b.position.set(-.42, -2.4, 0); b.rotation.z = -.66; const tip = add(new T3.SphereGeometry(.3, 8, 6), gold, hinge); tip.position.set(-.86, -2.98, 0); return hinge; });
  my.ring = new T3.Mesh(new T3.RingGeometry(1.5, 2.05, 36).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: 0xff4f9a, transparent: true, opacity: .9, depthWrite: false, depthTest: false, toneMapped: false })); my.ring.renderOrder = 4; R.root.add(my.ring);
  /* an unseen sheet over the pond takes the dragging: wherever the pointer is on the water is where the claw heads */
  const pad = new T3.Mesh(new T3.BoxGeometry(my.b.x1 - my.b.x0 + 3, .2, my.b.z1 - my.b.z0 + 3), new T3.MeshBasicMaterial({ visible: false })); pad.position.set((my.b.x0 + my.b.x1) / 2, my.b.y, (my.b.z0 + my.b.z1) / 2); R.root.add(pad);
  const aim = (h, p) => { if (p && T.ph === 'aim') { T.tx = clamp(p.x, my.b.x0, my.b.x1); T.tz = clamp(p.z, my.b.z0, my.b.z1); } }; my.pad = R.hot(pad, { name: '', free: true, pad: 1, drag: { y: my.b.y, start: aim, move: aim } });
  if (!T.turtles) { T.turtles = []; for (let k = 0; k < N; k++) T.turtles.push({ k, mode: 'swim', x: lerp(my.b.x0, my.b.x1, (k % 4 + .5) / 4), z: lerp(my.b.z0, my.b.z1, k < 4 ? .3 : .72), y: 0, yaw: k * 1.3, gx: 0, gz: 0, wait: Math.random() * 2, v: .9 + (k % 3) * .45, bob: k * 1.7, vy: 0, dart: 0, shy: k % 3 === 2, wig: 0 }); T.cx = T.tx = (my.b.x0 + my.b.x1) / 2; T.cz = T.tz = (my.b.z0 + my.b.z1) / 2; T.h = my.rest; }
  for (const q of T.turtles) q.o = R.named['turtle' + q.k];
  my.j = R.person('j', { at: R.at('j'), h: 17, state: { dir: 1 } }); my.f = R.person('f', { at: R.at('f'), h: 17, state: { dir: -1 } });
  my.stick = R.named.stick; my.button = R.named.button; my.by = my.button.position.y;
}
const logSpot = i => R3.at('log' + i);
function splash(x, z, n) { if (G.RM) return; const p = R3.world(R3.my.v.set(x, R3.my.b.y + .2, z)); R3.fx.burst('crumb', p, n || 14, .12, { c: [.85, .96, 1], s: .8 }); R3.fx.burst('bubble', p, 4, .15, { s: .6 }); }

/* ------------------------------------------------------------------ every frame: the turtles, the claw, and what happens when they meet */
function update(dt) {
  const R = R3, my = R.my, B = my.b, t = G.time, still = G.RM ? 0 : 1;
  T.t += dt; T.cheer = Math.max(0, T.cheer - dt); T.press = Math.max(0, T.press - dt * 3);
  if (T.ph === 'aim') {
    const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), kz = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0); if (kx || kz) { T.tx = clamp(T.tx + kx * dt * 9, B.x0, B.x1); T.tz = clamp(T.tz + kz * dt * 9, B.z0, B.z1); }
    const dx = T.tx - T.cx, dz = T.tz - T.cz, d = Math.hypot(dx, dz), st = Math.min(d, 12 * dt); if (d > .01) { T.cx += dx / d * st; T.cz += dz / d * st; } T.vx = d > .05 ? dx / d : 0; T.vz = d > .05 ? dz / d : 0;
    T.h = lerp(T.h, my.rest, 1 - Math.exp(-dt * 8)); T.grip = lerp(T.grip, 0, 1 - Math.exp(-dt * 10));
  } else if (T.ph === 'down') {
    T.vx = T.vz = 0; T.h = lerp(my.rest, B.y + 2.5, sm(clamp(T.t / .8, 0, 1)));
    if (T.t >= .8) { T.ph = 'close'; T.t = 0; splash(T.cx, T.cz, 16); let best = null, bd = 9; for (const q of T.turtles) if (q.mode === 'swim') { const d = Math.hypot(q.x - T.cx, q.z - T.cz); if (d < bd) { bd = d; best = q; } }
      if (best && bd < 3.3) { T.held = best; T.slip = bd > 2.15; best.mode = 'held'; best.wig = 0; tone(880, .06, 'square', .04); tone(1175, .1, 'sine', .05, .06); } else tone(196, .16, 'triangle', .05); setStep(); }
  } else if (T.ph === 'close') { T.grip = sm(clamp(T.t / .3, 0, 1)); if (T.t >= .3) { T.ph = 'up'; T.t = 0; } }
  else if (T.ph === 'up') {
    T.h = lerp(B.y + 2.5, my.rest, sm(clamp(T.t / .9, 0, 1)));
    if (T.held && T.slip && T.t > .42) { const q = T.held; T.held = null; q.mode = 'fall'; q.vy = 2; q.to = null; q.x = T.cx; q.z = T.cz; tone(300, .1, 'sine', .05); tone(220, .16, 'sine', .05, .09); setStep(); }
    if (T.t >= .9) { T.t = 0; if (T.held) { T.ph = 'carry'; T.from = [T.cx, T.cz]; T.spot = logSpot(T.out.length); } else { T.ph = 'aim'; T.tx = T.cx; T.tz = T.cz; } setStep(); }
  } else if (T.ph === 'carry') { const u = sm(clamp(T.t / 1.15, 0, 1)); T.cx = lerp(T.from[0], T.spot.x, u); T.cz = lerp(T.from[1], T.spot.z, u); T.vx = -1; if (T.t >= 1.15) { T.ph = 'release'; T.t = 0; } }
  else if (T.ph === 'release') {
    T.vx = 0; T.grip = 1 - sm(clamp(T.t / .25, 0, 1));
    if (T.held && T.t > .1) { const q = T.held; T.held = null; q.mode = 'fall'; q.vy = 0; q.to = T.spot; q.x = T.spot.x; q.z = T.spot.z; }
    if (T.t >= .55) { T.ph = 'aim'; T.t = 0; T.tx = lerp(B.x0, B.x1, .45); T.tz = (B.z0 + B.z1) / 2; setStep(); }
  }
  /* the turtles */
  let near = false;
  for (const q of T.turtles) {
    if (q.mode === 'swim') {
      q.wait -= dt; q.dart = Math.max(0, q.dart - dt); const dc = Math.hypot(q.x - T.cx, q.z - T.cz);
      if (q.shy && T.ph === 'aim' && dc < 3.4) { near = true; if (T.near > .9 && !q.dart) { q.dart = 1.3; q.gx = q.x < (B.x0 + B.x1) / 2 ? B.x1 - 1 : B.x0 + 1; q.gz = lerp(B.z0, B.z1, Math.random()); q.wait = 2.5; splash(q.x, q.z, 5); } }
      if (q.wait <= 0) { q.wait = 2 + Math.random() * 3.5; q.gx = lerp(B.x0 + .8, B.x1 - .8, Math.random()); q.gz = lerp(B.z0 + .8, B.z1 - .8, Math.random()); }
      const dx = q.gx - q.x, dz = q.gz - q.z, d = Math.hypot(dx, dz), sp = q.v * (q.dart ? 3.4 : 1) * still;
      if (d > .3) { q.x += dx / d * sp * dt; q.z += dz / d * sp * dt; let da = Math.atan2(-dz, dx) - q.yaw; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; q.yaw += da * (1 - Math.exp(-dt * 4)); }
      for (const o of T.turtles) if (o !== q && o.mode === 'swim') { const ex = q.x - o.x, ez = q.z - o.z, e = Math.hypot(ex, ez); if (e < 3.6 && e > .01) { q.x += ex / e * (3.6 - e) * dt * 1.5; q.z += ez / e * (3.6 - e) * dt * 1.5; } }
      q.x = clamp(q.x, B.x0, B.x1); q.z = clamp(q.z, B.z0, B.z1); q.y = B.y - .75 + Math.sin(t * 1.5 + q.bob) * .1 * still; q.o.rotation.set(0, q.yaw, Math.sin(t * 2.2 + q.bob) * .05 * still);
    } else if (q.mode === 'held') { q.wig += dt; q.x = T.cx; q.z = T.cz; q.y = T.h - 4.5; q.yaw += Math.sin(q.wig * 16) * dt * 3 * still; q.o.rotation.set(Math.sin(q.wig * 13) * .16 * still, q.yaw, Math.sin(q.wig * 11) * .2 * still); }
    else if (q.mode === 'fall') {
      q.vy -= 34 * dt; q.y += q.vy * dt; const floor = q.to ? q.to.y : B.y - .75;
      if (q.y <= floor) { q.y = floor; if (q.to) { q.mode = 'log'; q.hop = 1; T.out.push(q.k); T.cheer = 1.6; const p = R.world(my.v.set(q.x, q.y + 1.6, q.z)); R.fx.burst('heart', p, 5, .3); [659, 784, 988].forEach((f, i) => tone(f, .16, 'sine', .06, i * .09)); if (T.out.length >= N) { T.endT = 2.4; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .34, 'sine', .06, .4 + i * .13)); } }
        else { q.mode = 'swim'; q.wait = 0; splash(q.x, q.z, 18); } setStep(); }
      q.o.rotation.set(0, q.yaw, 0);
    } else { q.hop = Math.max(0, (q.hop || 0) - dt * 1.6); q.yaw = lerp(q.yaw, -Math.PI / 2 + Math.sin(q.bob) * .5, 1 - Math.exp(-dt * 3)); q.o.rotation.set(0, q.yaw, 0); const s = logSpot(T.out.indexOf(q.k)); q.x = s.x; q.z = s.z; q.y = s.y + Math.abs(Math.sin(q.hop * Math.PI * 2)) * .7 * q.hop + (T.endT > -1 && T.endT < 2 ? Math.abs(Math.sin(t * 7 + q.bob)) * .5 * still : 0); }
    q.o.position.set(q.x, q.y, q.z);
  }
  T.near = near ? T.near + dt : 0;
  if (T.endT > 0) { T.endT -= dt; if (!G.RM && Math.random() < dt * 9) R.fx.burst('confetti', R.world(my.v.set(lerp(B.x0 - 8, B.x1, Math.random()), my.rail.y - 2, lerp(B.z0, B.z1, Math.random()))), 5, .5, { s: 1.3 }); if (T.endT <= 0) { T.endT = 0; U.end.root.hidden = false; U.end.again.focus(); } }
}
function frame3(dt) {
  const R = R3, my = R.my, B = my.b, t = G.time, still = G.RM ? 0 : 1, sway = T.ph === 'aim' ? Math.sin(t * 2.3) * .12 * still : 0;
  my.beam.position.set(T.cx, my.rail.y + .1, (B.z0 + B.z1) / 2); my.car.position.set(T.cx, my.rail.y - .5, T.cz); my.claw.position.set(T.cx + sway, T.h, T.cz); my.claw.rotation.z = -sway * .12;
  const len = my.rail.y - 1 - T.h; my.cable.position.set(T.cx + sway * .5, T.h + len / 2 + .6, T.cz); my.cable.scale.y = Math.max(.1, len);
  for (const h of my.prongs) h.rotation.z = lerp(.62, -.1, T.grip);
  my.ring.visible = T.ph === 'aim' && T.out.length < N; my.ring.position.set(T.cx, B.y + .12, T.cz); my.ring.scale.setScalar(1 + Math.sin(t * 5) * .06 * still);
  my.stick.rotation.set((T.vz || 0) * .42, 0, -(T.vx || 0) * .42); my.button.position.y = my.by - .45 * Math.sin(Math.min(1, T.press) * Math.PI); my.pad.on = T.ph === 'aim';
  my.j.state.cheer = my.f.state.cheer = T.cheer > 0 || (T.endT > -1 && T.endT < 2.4 && T.out.length >= N);
  R.frame(dt);
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 62 }; R3.size(); } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#bfe6f6'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('claw')) open3(); return; }
  update(Math.min(dt, .05)); frame3(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('claw', 'A claw machine by Turtle Pond in Central Park. Drag across its pond to steer the claw; the red button drops it.') : null; if (R3) { set3(); layout(); } setStep(); }
function build() {
  U = G.room3.ui('cw', { pills: ['count'], bar: [['drop', 'Drop the claw']], end: [['again', 'Put them back and play again'], ['back', 'Back to the map', true]] });
  U.end.h.textContent = 'All eight are out'; U.end.p.textContent = 'Sunbathing, every one of them.';
  U.btn.drop.addEventListener('click', drop); U.end.again.addEventListener('click', again); U.end.back.addEventListener('click', () => G.go('map'));
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey) return; if (/^Arrow/.test(e.key)) { keys[e.key] = true; e.preventDefault(); } else if ((e.key === ' ' || e.key === 'Enter') && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); drop(); } });
  addEventListener('keyup', e => { delete keys[e.key]; });
}
G.scenes.claw = {
  frame, resize: layout,
  enter() { active = true; keys = {}; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (R3 && T.out.length >= N && T.endT === 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { T, drop, get R3() { return R3; }, aim(x, z) { T.tx = x; T.tz = z; } }
};
})();
