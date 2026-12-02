/* The getaway: out of the cells on tiptoe, past three pigeons on watch.
   Hold to creep forward; let go to freeze. Each guard dozes under a lamp: when it stirs the lamp flares, and when it is awake
   anyone still moving in its light is spotted and sent back to the last crate. Crates are safe. Reach the door at the far end.
   The yard is modelled in world/rooms/sneak.py. A 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, ZONE = 14.5, SPEED = 7.6, BASS = [110, 138.6, 164.8, 185, 196, 185, 164.8, 138.6];
let U = null, R3 = null, active = false, hold = false, keyHold = false, btnHold = false;
const S = { x: 0, back: 0, moving: 0, step: 0, beat: 0, spotted: 0, stun: 0, done: false, endT: -1, guards: null, hop: 0 };

const setStep = () => { U.pills.count.textContent = S.spotted ? `Spotted ${S.spotted}` : 'Unseen'; U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Waiting for lights out…' : 'This game needs 3D, which is not available here.') : S.done ? 'Out.' : S.stun > 0 ? 'Spotted. Back behind the crate.' : 'Hold to tiptoe. Let go to freeze when a guard stirs.'; };
function reset() { const my = R3.my; S.x = S.back = my.x0; S.spotted = 0; S.stun = 0; S.done = false; S.endT = -1; S.moving = 0; S.guards = my.gx.map((x, k) => ({ x, st: 'sleep', t: 1.6 + k * 1.3, turn: 0, zz: k * .5 })); U.end.root.hidden = true; setStep(); }
function caught(g) {
  S.spotted++; S.stun = 1.1; S.hop = 1; S.x = S.back; hold = btnHold = keyHold = false; R3.say(R3.named['guard' + S.guards.indexOf(g)], 'Coo!', 1.4); tone(880, .1, 'square', .05); tone(660, .14, 'square', .05, .1); tone(196, .3, 'sawtooth', .04, .22); setStep();
}

function set3() {
  const R = R3, my = R.my, T3 = R.T3; if (my.made) { if (S.done || !S.guards) reset(); return; } my.made = true; my.v = new T3.Vector3();
  my.x0 = R.at('start').x; my.x1 = R.at('end').x; my.z = R.at('start').z; my.gx = [0, 1, 2].map(k => R.at('g' + k).x); my.hides = [0, 1, 2, 3].map(k => R.at('hide' + k).x);
  /* a pool of light on the ground under each lamp: this is what the guard can see */
  my.pools = my.gx.map(x => { const m = new T3.Mesh(new T3.CircleGeometry(ZONE, 40).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .1, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.set(x, .2, 0); m.scale.z = .92; m.renderOrder = 2; R.root.add(m); return m; });
  my.glow = [0, 1, 2].map(k => R.fx.glows.find(q => q.name === 'lantern' + k));
  [0, 1, 2].forEach(k => { R.mover('guard' + k).after = m => { const g = S.guards && S.guards[k]; if (g) m.o.rotation.set(g.st === 'sleep' ? .16 : 0, g.turn, g.st === 'sleep' ? .1 : 0); }; });
  const pad = new T3.Mesh(new T3.BoxGeometry(130, .2, 40), new T3.MeshBasicMaterial({ visible: false })); pad.position.set(0, 0, 0); R.root.add(pad); R.hot(pad, { name: '', free: true, pad: 1, drag: { y: 0, start: () => { hold = true; }, end: () => { hold = false; } } });
  my.j = R.person('j', { at: [my.x0, 0, my.z], h: 17, state: { dir: 1 } }); my.f = R.person('f', { at: [my.x0 - 5.5, 0, my.z + 1.2], h: 17, state: { dir: 1 } }); my.fx = my.x0 - 5.5;
  reset();
}
function update(dt) {
  const R = R3, my = R.my, t = G.time, still = G.RM ? 0 : 1; S.stun = Math.max(0, S.stun - dt); S.hop = Math.max(0, S.hop - dt * 1.8);
  const want = (hold || keyHold || btnHold) && !S.done && S.stun <= 0, hidden = my.hides.some(h => Math.abs(S.x - h) < 2.8);
  if (want) { S.x = Math.min(my.x1, S.x + SPEED * dt); S.step += dt; S.beat -= dt; if (S.beat <= 0) { S.beat = .3; tone(BASS[S.note = ((S.note || 0) + 1) % 8], .2, 'triangle', .06); tone(2200, .02, 'square', .012, .15); } }
  S.moving = lerp(S.moving, want ? 1 : 0, 1 - Math.exp(-dt * 14));
  for (const h of my.hides) if (S.x > h - 1 && h > S.back) S.back = h;
  /* the watch: each dozes, stirs (the warning), looks about, and dozes off again */
  S.guards.forEach((g, k) => { const o = R.named['guard' + k], near = Math.abs(S.x - g.x) < ZONE; g.t -= dt;
    if (g.t <= 0) { if (g.st === 'sleep') { g.st = 'stir'; g.t = .95; if (near) { R.say(o, '?', .9); tone(520, .08, 'sine', .04); } } else if (g.st === 'stir') { g.st = 'awake'; g.t = 1.5 + Math.random() * .9; if (near) R.say(o, '!', 1); } else { g.st = 'sleep'; g.t = 2.8 + Math.random() * 2.6; } }
    if (g.st === 'awake' && near && want && !hidden && !S.done) caught(g);
    const lit = g.st === 'awake' ? 1 : g.st === 'stir' ? .5 + .4 * Math.sin(t * 22) * still : .12; g.lit = lerp(g.lit || 0, lit, 1 - Math.exp(-dt * 12)); my.pools[k].material.opacity = .05 + .3 * g.lit; if (my.glow[k]) my.glow[k].on = .5 + 2.4 * g.lit;
    g.turn = lerp(g.turn, g.st === 'awake' ? Math.atan2(S.x - g.x, 11) : 0, 1 - Math.exp(-dt * 7)); R.mover('guard' + k).on = g.st === 'sleep' ? 1 : 0;
    if (g.st === 'sleep' && near && !G.RM) { g.zz -= dt; if (g.zz <= 0) { g.zz = 1.5; R.say(o, 'z', 1.3, 'zz'); } } });
  if (!S.done && S.x >= my.x1 - .5) { S.done = true; S.endT = 2.2; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'sine', .06, i * .12)); if (!G.RM) R.fx.burst('confetti', R.world(my.v.set(my.x1 - 4, 20, my.z)), 70, 1.6, { s: 1.4 }); setStep(); }
  if (S.endT > 0) { S.endT -= dt; if (S.endT <= 0) { U.end.p.textContent = S.spotted ? (S.spotted === 1 ? 'Spotted once, and out anyway.' : `Spotted ${S.spotted} times, and out anyway.`) : 'Nobody saw a thing.'; U.end.root.hidden = false; U.end.again.focus(); } }
  /* the two of them: one a few paces behind the other */
  my.fx = lerp(my.fx, S.x - 5.5, 1 - Math.exp(-dt * (S.stun > 0 ? 30 : 6))); const hop = Math.sin(S.hop * Math.PI) * 3 * (S.hop > 0 ? 1 : 0);
  for (const [a, x, dz] of [[my.j, S.x, 0], [my.f, my.fx, 1.2]]) { a.mesh.position.set(x, hop, my.z + dz); a.state.walk = S.moving * .8; if (want) a.state.phase += dt * 6.5 * still; a.state.cheer = S.done; a.state.air = S.hop > .2; }
  R.goal.t.x = clamp(S.x + 6, -34, 34) * R.K; if (S.wasStun && S.stun <= 0) setStep(); S.wasStun = S.stun > 0;
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 70 }; R3.size(); } }
function frame(dt) { if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1c2440'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('sneak')) open3(); return; } update(Math.min(dt, .05)); R3.frame(dt); }
function open3() { R3 = G.room3 ? G.room3.open('sneak', 'A prison yard at night, with three pigeons on watch. Hold anywhere, or the button, to tiptoe; let go to freeze.') : null; if (R3) { set3(); layout(); R3.goal.t.x = clamp(S.x + 6, -34, 34) * R3.K; R3.snap(); } setStep(); }
function build() {
  U = G.room3.ui('sn', { pills: ['count'], bar: [['go', 'Hold to tiptoe']], end: [['again', 'Sneak out again'], ['back', 'Back to the map', true]] }); U.end.h.textContent = 'Out';
  const b = U.btn.go, down = e => { e.preventDefault(); btnHold = true; }, up = () => { btnHold = false; }; b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up); b.style.touchAction = 'none'; b.style.userSelect = 'none';
  b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); keyHold = true; } }); b.addEventListener('keyup', () => { keyHold = false; });
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey || (e.target && e.target.tagName === 'BUTTON')) return; if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); keyHold = true; } });
  addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'ArrowRight') keyHold = false; }); addEventListener('blur', () => { hold = keyHold = btnHold = false; });
  U.end.again.addEventListener('click', () => { reset(); tone(523, .12, 'sine', .05); }); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.sneak = {
  frame, resize: layout,
  enter() { active = true; hold = keyHold = btnHold = false; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); },
  leave() { active = false; hold = keyHold = btnHold = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, get R3() { return R3; }, hold(v) { keyHold = !!v; } }
};
})();
