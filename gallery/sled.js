/* Sledding on Pilgrim Hill in Central Park, in the snow.
   The two of them sit on their red sleds at the top. Tap to push off; hold the left or the right of the screen (or the arrow keys)
   to steer. The hill has humps that throw the sleds into the air, bare trees with hay bales tied round them, snowmen, and other
   people coming down. The run ends on the flat at the bottom, in the snow, and then they go up and do it again. There is nothing to
   win. The hill is modelled in world/rooms/sled.py; this script runs the sleds. It is a 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, PI = Math.PI;
let U = null, R3 = null, active = false, keys = {}, held = false, steerP = 0, wired = false;
const S = { x: 0, y: -112, z: 0, vx: 0, vy: 0, vz: 0, st: 'top', t: 0, runs: 0, air: false, bump: 0, a: 0, spray: 0 };

function setStep() {
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Up the hill…' : 'This game needs 3D, which is not available here.') : S.st === 'top' ? 'Tap to push off.' : S.st === 'go' ? 'Hold left or right to steer.' : S.runs === 1 ? 'One run.' : S.runs + ' runs.';
  U.btn.again.hidden = S.st !== 'end';
}
/* how high the snow lies at a place, from the model's table */
function hgt(x, y) { const g = R3.data.hill, fx = clamp((x - g.x0) / g.s, 0, g.nx - 1.001), fy = clamp((y - g.y0) / g.s, 0, g.ny - 1.001), i = fx | 0, j = fy | 0, u = fx - i, w = fy - j, h = g.h, k = j * g.nx + i;
  return lerp(lerp(h[k], h[k + 1], u), lerp(h[k + g.nx], h[k + g.nx + 1], u), w) / 8; }
function puff(x, y, n, up) { if (G.RM) return; const R = R3; const p = R.world(R.my.v.set(x, hgt(x, y) + (up || .6), -y)); if (n >= 9) R.fx.burst('steam', p, Math.ceil(n / 5), .25, { c: [1, 1, 1], s: 1.3 }); R.fx.burst('jet', p, Math.ceil((n || 10) / 2), .3, { c: [1, 1, 1], s: .55 }); }
function push() { if (!R3 || S.st !== 'top') return; S.st = 'go'; S.vy = 13; S.vx = 0; S.t = 0; [392, 494, 587].forEach((f, i) => tone(f, .1, 'triangle', .04, i * .06)); setStep(); }
function again() { S.st = 'top'; S.x = R3.data.top[0]; S.y = R3.data.top[1]; S.vx = S.vy = S.vz = 0; S.air = false; S.a = 0; S.z = hgt(S.x, S.y); place(0); follow(true); tone(523, .1, 'sine', .04); setStep(); }

function set3() {
  const R = R3, my = R.my, T3 = R.T3;
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.hand = { j: [new T3.Vector3(), new T3.Vector3()], f: [new T3.Vector3(), new T3.Vector3()] };
  if (G.parkSky) G.parkSky(R, { top: '#86a8d0', mid: '#c9dcee', low: '#eef2f6', sun: '#fff2e0', cover: .66, near: 90, far: 560, fog: '#e8eef5' });
  my.sled = { j: R.named.sled_j, f: R.named.sled_f }; for (const k in my.sled) my.sled[k].rotation.order = 'YXZ';
  my.who = {}; for (const k of ['j', 'f']) my.who[k] = R.person(k, { at: [0, 0, 0], h: 9, state: { outfit: 'coat', sit: 1, seat: .5, tuck: .3, expr: 'happy' } });
  my.kids = [0, 1, 2].map(i => { const o = R.named['kid' + i]; o.rotation.order = 'YXZ'; return { o, x: o.position.x, y: -96 + i * 70, v: 9 + i * 2.2, ph: i * 2 }; });
  S.z = hgt(S.x, S.y);
  if (!wired) { wired = true; const cv = G.k3.cv3, at = e => { steerP = clamp((e.clientX / innerWidth - .5) * 2.8, -1, 1); };
    cv.addEventListener('pointerdown', e => { if (!active) return; held = true; at(e); if (S.st === 'top') push(); }); cv.addEventListener('pointermove', e => { if (active && held) at(e); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(n, () => { held = false; }); }
}
/* the sleds side by side, each lying on the snow under it; the two of them on the sleds, holding the ropes */
function place(dt) {
  const R = R3, my = R.my, ha = S.a, hx = Math.sin(ha), hy = Math.cos(ha), lift = S.z - hgt(S.x, S.y), t = G.time;
  ['j', 'f'].forEach((k, i) => { const o = (i ? -1 : 1) * 1.95, x = S.x + hy * o, y = S.y - hx * o, z = hgt(x, y) + lift, sl = my.sled[k], d = my.who[k], st = d.state, e = 1.2, pitch = S.air ? .18 : Math.atan2(hgt(x + hx * e, y + hy * e) - hgt(x - hx * e, y - hy * e), 2 * e);
    const spill = S.st === 'spill' || S.st === 'end' ? sm(clamp(S.t / .7, 0, 1)) : 0, side = (i ? -1 : 1) * spill * .5, on = spill * 3.4;
    sl.position.set(x + hy * side * 3, z + .05 + spill * (i ? .5 : 0), -(y - hx * side * .8)); sl.rotation.set(pitch, -ha + (i ? -1 : 1) * spill * .5, spill ? (i ? -1.1 : 0) * spill : S.vx * -.012);
    d.mesh.position.set(x + hx * (on - .9) + hy * side, z + .1 + Math.sin(spill * PI) * 1.4, -(y + hy * (on - .9) - hx * side)); st.yaw = lerp(PI - ha, 2.6 + (i ? -.4 : .4), spill); st.sit = 1; st.seat = lerp(.5, .1, spill);
    st.lean = clamp(-S.vx * .012, -.3, .3) + (S.bump > 0 ? Math.sin(S.bump * 20) * .2 * S.bump : 0) - spill * .25; st.cheer = S.air || (spill > .9 && Math.sin(t * 3 + i * 2) > -.2); st.expr = 'happy';
    const hd = my.hand[k]; hd[0].set(x + hx * 2.2 - hy * .5, z + 1.5, -(y + hy * 2.2 + hx * .5)); hd[1].set(x + hx * 2.2 + hy * .5, z + 1.5, -(y + hy * 2.2 - hx * .5)); st.reach = S.air || spill > .2 ? {} : { L: hd[0], R: hd[1] }; });
}
function follow(snap) { const R = R3, my = R.my, tall = G.H > G.W * 1.05; R.zoomed = true;
  if (S.st === 'spill' || S.st === 'end') { R.base.th = 2.6; R.goal.th = 2.6; R.goal.ph = 1.3; R.goal.d = my.fit * (tall ? .15 : .2); R.goal.t.copy(R.world(my.v.set(S.x, S.z + 3.6, -(S.y + 2.5)))); if (snap) R.snap(); return; }
  R.base.th = 0; R.goal.th = clamp(-S.vx * .008, -.25, .25); R.goal.ph = tall ? 1.22 : 1.26; R.goal.d = my.fit * (tall ? .16 : .27); R.goal.t.copy(R.world(my.v.set(S.x * .75, S.z + 4.6, -(S.y + 9)))); if (snap) R.snap(); }

function update(dt) {
  const R = R3, my = R.my, t = G.time, D = R.data; S.t += dt; S.bump = Math.max(0, S.bump - dt * 1.4);
  if (S.st === 'go') {
    const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), steer = kx || (held ? steerP : 0), e = .8;
    if (!S.air) { const gx = (hgt(S.x + e, S.y) - hgt(S.x - e, S.y)) / (2 * e), gy = (hgt(S.x, S.y + e) - hgt(S.x, S.y - e)) / (2 * e); S.vx += (-40 * gx + steer * 20) * dt; S.vy += -40 * gy * dt; S.vx *= Math.exp(-dt * .9); S.vy *= Math.exp(-dt * .1); } else S.vx += steer * 5 * dt;
    const sp = Math.hypot(S.vx, S.vy); if (sp > 40) { S.vx *= 40 / sp; S.vy *= 40 / sp; }
    S.x = clamp(S.x + S.vx * dt, -36, 36); S.y += S.vy * dt; if (sp > 1) S.a += clamp(Math.atan2(S.vx, Math.max(.1, S.vy)) * .7 - S.a, -1, 1) * (1 - Math.exp(-dt * 6));
    const zt = hgt(S.x, S.y);
    if (S.air) { S.vz -= 38 * dt; S.z += S.vz * dt; if (S.z <= zt) { S.z = zt; S.air = false; S.vz = 0; puff(S.x - 2, S.y, 12); puff(S.x + 2, S.y, 12); tone(110, .12, 'triangle', .05); } }
    else { const vzT = (zt - S.z) / Math.max(dt, .001); if (S.vz > 3.5 && vzT < S.vz - 8 && sp > 12) { S.air = true; [660, 880].forEach((f, i) => tone(f, .12, 'sine', .04, i * .07)); } else { S.z = zt; S.vz = vzT; } }
    /* whatever is in the way: trees in their hay bales, snowmen, the others on their sleds */
    const hit = (ox, oy, r) => { const dx = S.x - ox, dy = S.y - oy, d = Math.hypot(dx, dy); if (d < r + 2.6 && !S.air) { const nx = dx / (d || 1), ny = dy / (d || 1), vn = S.vx * nx + S.vy * ny; S.x = ox + nx * (r + 2.6); S.y = oy + ny * (r + 2.6); if (vn < 0) { S.vx -= 1.7 * vn * nx; S.vy -= 1.7 * vn * ny; S.vx = S.vx * .5 + (nx >= 0 ? 1 : -1) * 7; S.vy = Math.max(4, S.vy * .55); S.bump = 1; puff(S.x, S.y, 16, 1.2); tone(140, .14, 'triangle', .06); tone(98, .2, 'sine', .05, .05); } return true; } return false; };
    for (const o of D.obs) hit(o[0], o[1], o[2]); for (const k of my.kids) if (hit(k.x, k.y, 1.6)) k.wob = 1;
    S.spray -= dt; if (S.spray <= 0 && !S.air && sp > 5) { S.spray = .09; puff(S.x - Math.cos(S.a) * 2 - Math.sin(S.a) * 2.6, S.y - Math.cos(S.a) * 2.6, 2 + (Math.abs(steer) > .3 ? 4 : 0), .3); puff(S.x + Math.cos(S.a) * 2 - Math.sin(S.a) * 2.6, S.y - Math.cos(S.a) * 2.6, 2, .3); }
    if (S.y > D.end - 20 || (S.y > 84 && sp < 9)) { S.st = 'spill'; S.t = 0; S.vx = S.vy = 0; S.runs++; for (let i = 0; i < 2; i++) puff(S.x + (i - .5) * 4, S.y + 2.5, 9, .5); tone(120, .2, 'triangle', .06); [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'sine', .05, .5 + i * .1)); setStep(); }
  } else if (S.st === 'spill') {
    /* in the snow at the bottom, and it goes everywhere */
    if (!G.RM && S.t > .6 && S.t < 2.6 && Math.random() < dt * 14) { const R0 = R.world(my.v.set(S.x + (Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 2), hgt(S.x, S.y) + 3 + Math.random() * 1.5, -S.y - 1)); R.fx.burst('jet', R0, 10, .5, { c: [1, 1, 1], s: .6 }); }
    if (S.t > .9 && !S.heart) { S.heart = true; R.fx.burst('heart', R.world(my.v.set(S.x, hgt(S.x, S.y) + 6, -S.y)), 5, .4); } if (S.t > 3) { S.st = 'end'; S.heart = false; setStep(); }
  }
  for (const k of my.kids) { k.y += k.v * (G.RM ? 0 : dt) * clamp((hgt(k.x, k.y - 3) - hgt(k.x, k.y + 3)) * .5 + .25, .25, 1.6); if (k.y > D.end - 6) k.y = -104; const x = k.x + Math.sin(k.y * .05 + k.ph) * 2.5, z = hgt(x, k.y); k.wob = Math.max(0, (k.wob || 0) - dt * 1.5);
    k.o.position.set(x, z + .05, -k.y); k.o.rotation.set(Math.atan2(hgt(x, k.y + 1.2) - hgt(x, k.y - 1.2), 2.4), Math.cos(k.y * .05 + k.ph) * -.12 + Math.sin(k.wob * 18) * .5 * k.wob, 0); }
  place(dt); if (!S.free) follow();
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 20 }; R3.size(); R3.base.th = 0; R3.home(); R3.my.fit = R3.goal.d; follow(true); } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e8eef5'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('sled')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('sled', 'A snowy hill in Central Park, seen from behind two sleds at the top of it. Tap to push off; hold left or right to steer.') : null; if (R3) { set3(); layout(); if (S.st !== 'end') again(); else { place(0); follow(true); } } setStep(); }
function build() {
  U = G.room3.ui('sd', { out: 'park', bar: [['again', 'Again']] }); U.btn.again.hidden = true; U.btn.again.addEventListener('click', again);
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey) return; if (/^Arrow|^[ad]$/.test(e.key)) { keys[e.key] = true; e.preventDefault(); } if ((e.key === ' ' || e.key === 'ArrowUp') && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); if (S.st === 'top') push(); else if (S.st === 'end') again(); } });
  addEventListener('keyup', e => { delete keys[e.key]; });
}
G.scenes.sled = {
  frame, resize: layout,
  enter() { active = true; keys = {}; held = false; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, push, again, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); if (R3) follow(true); }, steer(v) { held = v !== 0; steerP = v; } }
};
})();
