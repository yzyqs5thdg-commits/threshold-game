/* Turtle spotting on the Lake in Central Park.
   The two of them take a rowing boat out from the Boathouse and go round the Lake: under Bow Bridge, past Hernshead, back along the
   Ramble. Twelve turtles live along the way, of the five kinds the park really has: red-eared sliders sunning on logs, painted
   turtles, musk turtles that only put a nose up, one snapping turtle under the bridge, one box turtle on the bank. Tap one to spot
   it and it swims along behind the boat. The Lake is modelled in world/rooms/lake.py; this script rows the boat and runs the game.
   It is a 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, PI = Math.PI, BS = 1.22;                 /* their boat, a little larger than life so the two of them fit */
const KIND = { slider: 'red-eared slider', painted: 'painted turtle', musk: 'musk turtle', snapper: 'snapping turtle', box: 'box turtle' };
let U = null, R3 = null, active = false;
/* the park's water, for this room and the others with a pond in them: the sky in it, the sun glittering on it */
G.parkWater = (R, body) => { const T3 = R.T3, k3 = G.k3, lake = R.named.lake; if (!lake) return; const m = new T3.ShaderMaterial({ extensions: { derivatives: true }, uniforms: { uGrain: k3.GRAIN, uTime: k3.TIME, skyT: { value: k3.C('#6fb0e8') }, skyB: { value: k3.C('#e4f2f4') }, body: { value: k3.C(body || '#2e6f78') }, sunDir: { value: R.sun.position.clone().setY(R.sun.position.y - k3.GROUND).normalize() } },
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D uGrain; uniform float uTime; uniform vec3 skyT, skyB, body, sunDir;
        void main() { vec3 v = normalize(cameraPosition - vW); vec2 p = vW.xz;
          vec2 a = texture2D(uGrain, p * .33 + uTime * vec2(.012, .008)).rg - .5, b = texture2D(uGrain, p * .9 - uTime * vec2(.02, .014)).rg - .5, c = texture2D(uGrain, p * 2.4 + uTime * vec2(.03, -.024)).rg - .5;
          vec3 n = normalize(vec3((a.x + b.x * .7 + c.x * .4) * .5, 1., (a.y + b.y * .7 + c.y * .4) * .5)); float cs = max(0., dot(n, v)), F = .04 + .96 * pow(max(.0001, 1. - cs), 5.); vec3 r = reflect(-v, n); r.y = abs(r.y);
          vec3 sky = mix(skyB, skyT, smoothstep(0., .6, r.y)); sky = mix(sky, body * .6, (1. - smoothstep(.1, .3, r.y)) * .75);
          float s = max(.0001, dot(r, sunDir)); vec3 glit = vec3(1., .95, .82) * (pow(s, 300.) * 4. + pow(s, 30.) * .14);
          vec3 col = mix(body * (.75 + .5 * texture2D(uGrain, p * .13).b), sky, clamp(F * 1.5 + .14, 0., 1.)) + glit; gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` });
  lake.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false; o.receiveShadow = false; } }); };
/* the outing is kept while the page is open: leave half-way and the same turtles are still following when you come back */
const S = { found: [], s: 6, v: 0, row: true, ph: 0, t: 0, idle: 0, endT: -1, tur: null, said: false };

function setStep() {
  const n = S.found.length, N = S.tur ? S.tur.length : 12;
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Untying the boat…' : 'This game needs 3D, which is not available here.') : n >= N ? 'All ' + N + '.' : n ? n + ' of ' + N : 'Tap the turtles.';
  U.btn.row.textContent = S.row ? 'Rest' : 'Row'; U.btn.row.disabled = !R3 || n >= N;
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ------------------------------------------------------------------ the way round: a smooth loop through the model's points */
function path(P) {
  const n = P.length, pts = [], len = [0];
  for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
    for (let k = 0; k < 14; k++) { const t = k / 14, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); pts.push([f(0), -f(1)]); } }
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = len[pts.length];
  return { L, at(s, o) { s = ((s % L) + L) % L; let lo = 0, hi = pts.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
    const a = pts[lo], b = pts[(lo + 1) % pts.length], k = (s - len[lo]) / (len[lo + 1] - len[lo] || 1); o = o || {}; o.x = lerp(a[0], b[0], k); o.z = lerp(a[1], b[1], k); o.a = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); return o; } };
}

/* ------------------------------------------------------------------ what moves: the boat, its oars, the turtles, the ducks */
function set3() {
  const R = R3, my = R.my, T3 = R.T3, k3 = G.k3;
  R.tap = name => { const m = /^t(\d+)$/.exec(name); if (m) spot(+m[1]); else if (/^duck/.test(name)) { tone(520, .08, 'square', .03); tone(440, .1, 'square', .03, .1); R.say(R.named[name], 'quack', 1.2); }
    else if (name === 'frog') { my.frogT = 1; tone(180, .12, 'square', .04); tone(240, .1, 'square', .03, .12); R.say(R.named.frog, 'ribbit', 1.2); }
    else if (name === 'heron') { my.heronT = 1; tone(700, .2, 'sine', .03); R.say(R.named.heron, 'a heron', 1.4); } else if (name === 'shellrock') { tone(160, .1, 'triangle', .05); R.say(R.named.shellrock, 'just a rock', 1.4); } };
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.p = {}; my.q = {};
  /* the water: the garden's lake, with the sky in it and the sun glittering on it */
  G.parkWater(R);
  for (const m of R.mats) if (m.userData.kind === 'leaf') (m.userData.sway || (m.userData.sway = { value: 0 })).value = G.RM ? 0 : .07;
  my.path = path(R.data.route); my.B = R.data.boat;
  const rig = my.rig = new T3.Group(); rig.scale.setScalar(BS); R.root.add(rig); const boat = R.named.boat; rig.add(boat); boat.position.set(0, 0, 0);
  my.oars = [['oar_l', -1], ['oar_r', 1]].map(([n, side]) => { const o = R.named[n], piv = new T3.Group(); piv.rotation.order = 'YZX'; piv.position.set(my.B.lock[0], my.B.lock[2], side * my.B.lock[1]); rig.add(piv); piv.add(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); return { piv, side, hand: new T3.Vector3() }; });
  my.j = R.person('j', { at: [0, 0, 0], h: 9, state: { outfit: 'skirt', sit: 1, seat: 1.17 * BS, tuck: .25, expr: 'happy' } }); my.f = R.person('f', { at: [0, 0, 0], h: 9, state: { outfit: 'skirt', sit: 1, seat: 1.17 * BS, tuck: .2 } });
  my.f.state.reach = { R: () => my.oars[0].hand, L: () => my.oars[1].hand };
  /* the turtles: each where the model put it, with something unseen and generous round it to tap */
  if (!S.tur) S.tur = R.data.turtles.map((d, i) => ({ i, d, found: false, join: 0, up: d.mode === 'peek' ? 0 : 1, ph: i * 2.1 }));
  for (const q of S.tur) { q.o = R.named[q.d.n]; q.x0 = q.o.position.x; q.y0 = q.o.position.y; q.z0 = q.o.position.z; q.a0 = q.d.rz; q.x = q.x0; q.y = q.y0; q.z = q.z0; q.a = q.a0; q.hot = R.hot(q.o, { name: 't' + q.i, pad: q.d.kind === 'snapper' ? 1.5 : 2.3 }); if (q.found) q.join = 1; }
  my.ducks = [0, 1, 2, 3].map(i => { const o = R.named['duck' + i]; R.hot(o, { name: 'duck' + i, pad: 2 }); return { o, x: o.position.x, z: o.position.z, y: o.position.y, r: 2.5 + i * 1.2, w: (.16 + i * .03) * (i % 2 ? -1 : 1), ph: i * 1.9 }; });
  for (const n of ['frog', 'heron', 'shellrock']) if (R.named[n]) { R.hot(R.named[n], { name: n, pad: n === 'frog' ? 2.4 : 1.4 }); my[n + '0'] = R.named[n].position.clone(); }
  my.frogT = my.heronT = 0; my.wake = 0; my.th = 0;
}
function splash(x, z, n) { if (G.RM) return; const R = R3, p = R.world(R.my.v.set(x, .25, z)); R.fx.burst('crumb', p, n || 12, .12, { c: [.86, .96, 1], s: .8 }); R.fx.burst('bubble', p, 3, .15, { s: .6 }); }
function spot(i) {
  const R = R3, q = S.tur[i]; if (!q || q.found || q.up < .4) return; q.found = true; q.join = 0; q.fx = q.x; q.fy = q.y; q.fz = q.z; q.fa = q.a; q.wet = false; S.found.push(i); S.idle = 0;
  R.say(q.o, KIND[q.d.kind], 1.8); R.fx.burst('heart', R.world(R.my.v.set(q.x, q.y + 1.6, q.z)), 5, .3); [659, 784, 988].forEach((f, k) => tone(f, .16, 'sine', .06, k * .09));
  if (S.found.length >= S.tur.length) { S.endT = 3.2; S.row = false; [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, .34, 'sine', .06, .5 + k * .13)); }
  setStep();
}
function again() { for (const q of S.tur) { q.found = false; q.join = 0; q.x = q.x0; q.y = q.y0; q.z = q.z0; q.a = q.a0; } S.found = []; S.endT = -1; S.row = true; S.idle = 0; U.end.root.hidden = true; view(true); tone(523, .12, 'sine', .05); tone(659, .16, 'sine', .05, .1); setStep(); }
function view(snap) { const R = R3; if (!R) return; const tall = G.H > G.W * 1.05; R.home(); R.my.fit = R.goal.d; R.zoomed = true; R.goal.d = R.my.fit * (tall ? .2 : .27); R.goal.ph = tall ? .9 : 1.0; if (snap) { boatAt(); R.goal.t.copy(R.world(R.my.v.set(R.my.rig.position.x, 3, R.my.rig.position.z))); R.snap(); } }
function boatAt() { const my = R3.my, b = my.path.at(S.s, my.p); my.rig.position.set(b.x, -.3, b.z); my.rig.rotation.y = b.a; return b; }

/* ------------------------------------------------------------------ every frame */
function update(dt) {
  const R = R3, my = R.my, t = G.time, still = G.RM ? 0 : 1, N = S.tur.length, done = S.found.length >= N; S.t += dt; S.idle += dt;
  /* the boat: pulled along by each stroke, gliding between them */
  const want = S.row && !done ? 8.2 : 0; S.v = lerp(S.v, want, 1 - Math.exp(-dt * (want ? 1.4 : .9))); if (S.v > .3) S.ph += dt * 2.6 * clamp(S.v / 6, .5, 1.2);
  const drive = Math.sin(S.ph), pull = S.v > .3 ? 1 + .3 * drive * still : 1; S.s += S.v * pull * dt;
  const b = boatAt(), ca = Math.cos(b.a), sa = Math.sin(b.a); my.rig.position.y = -.3 + Math.sin(t * 1.3) * .05 * still; my.rig.rotation.z = Math.sin(t * 1.1) * .015 * still; my.rig.rotation.x = Math.sin(t * .9 + 1) * .02 * still;
  const rowing = S.v > .3, sw = rowing ? -Math.cos(S.ph) * .5 : .1, dip = rowing ? .2 + .17 * clamp(drive * 2, -1, 1) : .12;
  for (const o of my.oars) { o.piv.rotation.set(0, -o.side * (PI / 2 + sw), -dip); o.piv.updateWorldMatrix(true, false); R.root.worldToLocal(o.piv.localToWorld(o.hand.set(-2.1, 0, 0))); }
  if (rowing && drive > .5 && my.wake <= 0) { my.wake = .5; for (const o of my.oars) { const p = o.piv.localToWorld(my.v.set(6.6, 0, 0)); if (!G.RM) R.fx.burst('crumb', p, 5, .08, { c: [.86, .96, 1], s: .7 }); } tone(150 + Math.random() * 30, .16, 'sine', .012); } my.wake -= dt;
  const seat = (d, xs, back, lean) => { xs *= BS; d.mesh.position.set(b.x + xs * ca, my.rig.position.y + .35 * BS, b.z - xs * sa); d.state.yaw = Math.atan2(back ? -ca : ca, back ? sa : -sa); d.state.lean = lean; };
  seat(my.j, my.B.j[0] - .1, false, .04); seat(my.f, my.B.f[0] + .5, true, rowing ? .12 - .14 * Math.cos(S.ph) : .06);
  /* Jana points at the nearest turtle not yet spotted, when one is close; it is the only hint there is, until a while has gone by */
  let near = null, nd = 34; for (const q of S.tur) if (!q.found && q.up > .4) { const d = Math.hypot(q.x - b.x, q.z - b.z); if (d < nd) { nd = d; near = q; } }
  if (near) { my.aim = (my.aim || new R.T3.Vector3()).set(near.x, near.y + 1, near.z); my.j.state.reach = { R: my.aim }; my.j.state.look = [clamp(wrap(Math.atan2(near.x - my.j.mesh.position.x, near.z - my.j.mesh.position.z) - my.j.state.yaw), -.9, .9), 0]; } else { my.j.state.reach = {}; my.j.state.look = null; }
  if (near && S.idle > 16 && !G.RM) { S.idle = 10; R.fx.burst('spark', R.world(my.v.set(near.x, near.y + 1.2, near.z)), 8, .3); }
  /* the turtles */
  const tail = my.q;
  for (const q of S.tur) { const d = q.d, o = q.o;
    if (!q.found) {
      if (d.mode === 'peek') { const c = (t * .16 + q.ph) % 1; q.up = sm(clamp(c < .5 ? c * 8 : (.62 - c) * 8, 0, 1)); q.y = lerp(-1.5, q.y0 + .12, q.up); if (c < .02 && !q.pop) { q.pop = true; if (!G.RM) R.fx.burst('bubble', R.world(my.v.set(q.x, .2, q.z)), 3, .12, { s: .6 }); } if (c > .5) q.pop = false; q.a = q.a0 + Math.sin(t * .5 + q.ph) * .4 * still; }
      else if (d.mode === 'cruise') { const k = .5 - .5 * Math.cos(t * .13 + 1), dir = Math.sin(t * .13 + 1) > 0 ? 1 : -1; q.x = lerp(d.a[0], d.b[0], k); q.z = -lerp(d.a[1], d.b[1], k); q.a = lerp(q.a, Math.atan2((d.b[1] - d.a[1]) * dir, (d.b[0] - d.a[0]) * dir), 1 - Math.exp(-dt * 2)); q.y = q.y0 + Math.sin(t * .8) * .08 * still; }
      else if (d.mode === 'walk') { const k = .5 - .5 * Math.cos(t * .1), dir = Math.sin(t * .1) > 0 ? 1 : -1; q.x = lerp(d.a[0], d.b[0], k); q.z = -lerp(d.a[1], d.b[1], k); q.y = lerp(d.a[2], d.b[2], k) + .02 + Math.abs(Math.sin(t * 3)) * .06 * still; q.a = lerp(q.a, Math.atan2((d.b[1] - d.a[1]) * dir, (d.b[0] - d.a[0]) * dir), 1 - Math.exp(-dt * 2)); }
      else { q.y = q.y0; }
      q.hot.on = q.up > .4;
    } else {
      /* spotted: it slips into the water and swims in line behind the boat (the box turtle, no swimmer, gets a lift on the bow) */
      const k = S.found.indexOf(q.i); q.join = Math.min(1, q.join + dt / 2.6); const u = sm(q.join); let gx, gy, gz, ga;
      if (d.kind === 'box') { gx = b.x + my.B.bow[0] * BS * ca; gz = b.z - my.B.bow[0] * BS * sa; gy = my.rig.position.y + 1.56 * BS; ga = b.a; }
      else { const line = S.found.filter(i => S.tur[i].d.kind !== 'box').indexOf(q.i), p = my.path.at(S.s - 13 - line * 4.4, tail), w = Math.sin(t * 1.7 + q.ph) * .5 * still; gx = p.x + Math.sin(p.a) * w; gz = p.z + Math.cos(p.a) * w; gy = -.42 * d.s + Math.sin(t * 2.1 + q.ph) * .05 * still; ga = p.a + Math.sin(t * 2.3 + q.ph) * .14 * still; }
      q.x = lerp(q.fx, gx, u); q.z = lerp(q.fz, gz, u); q.y = lerp(q.fy, gy, u) + Math.sin(Math.min(1, q.join * (d.kind === 'box' ? 1 : 3)) * PI) * (d.kind === 'box' ? 7 : 1.6); q.a = q.fa + wrap(ga - q.fa) * u;
      if (!q.wet && q.join > .34 && d.kind !== 'box') { q.wet = true; splash(q.x, q.z, 14); tone(300, .1, 'sine', .04); } q.hot.on = false; q.up = 1;
    }
    o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.a, 0);
  }
  for (const k of my.ducks) { const a = t * k.w + k.ph; k.o.position.set(k.x + Math.cos(a) * k.r * still, k.y + Math.sin(t * 2 + k.ph) * .03 * still, k.z + Math.sin(a) * k.r * still); k.o.rotation.y = -a - Math.sign(k.w) * PI / 2; }
  my.frogT = Math.max(0, my.frogT - dt * 1.6); my.heronT = Math.max(0, my.heronT - dt * 1.2);
  if (R.named.frog) R.named.frog.position.y = my.frog0.y + Math.sin(my.frogT * PI) * 1.6; if (R.named.heron) { R.named.heron.position.y = my.heron0.y + Math.sin(my.heronT * PI) * 1.1; }
  /* the camera goes with the boat, a little ahead of it, and swings gently as the boat crosses the Lake */
  if (!S.free && (S.endT < 0 || S.endT > 2.2)) { R.goal.t.copy(R.world(my.v.set(b.x + ca * 4, 3, b.z - sa * 4))); R.goal.d = Math.min(R.goal.d, my.fit * .5); }
  if (S.endT > 0) { S.endT -= dt; if (S.endT <= 2.2 && !my.out) { my.out = true; R.home(); } if (!G.RM && Math.random() < dt * 9) R.fx.burst('confetti', R.world(my.v.set(b.x + (Math.random() - .5) * 30, 12, b.z + (Math.random() - .5) * 30)), 5, .5, { s: 1.3 });
    if (S.endT <= 0) { S.endT = 0; U.end.root.hidden = false; U.end.again.focus(); } }
  my.j.state.cheer = false; my.j.state.expr = 'happy'; my.f.state.expr = done ? 'happy' : null;
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 62 }; R3.size(); const d = R3.goal.d, th = R3.goal.th, ph = R3.goal.ph; R3.home(); R3.my.fit = R3.goal.d; R3.zoomed = true; R3.goal.d = d; R3.goal.th = th; R3.goal.ph = ph; } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#bfe6f6'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('lake')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('lake', 'The Lake in Central Park from a rowing boat. Tap the turtles to spot them.') : null; if (R3) { set3(); R3.my.out = false; layout(); view(true); if (S.tur && S.found.length >= S.tur.length) { R3.home(); R3.my.out = true; } } setStep(); }
function build() {
  U = G.room3.ui('lk', { out: 'park', bar: [['row', 'Rest']], end: [['again', 'Row round again'], ['park', 'Back to the park', true], ['back', 'Back to the map', true]] });
  U.end.h.textContent = 'All twelve'; U.end.p.textContent = 'Sliders, painted turtles, musk turtles, a snapper and a box turtle.';
  U.btn.row.addEventListener('click', () => { S.row = !S.row; tone(S.row ? 523 : 392, .1, 'sine', .04); setStep(); }); U.end.again.addEventListener('click', again);
  U.end.park.addEventListener('click', () => G.go(G.scenes.park ? 'park' : 'garden')); U.end.back.addEventListener('click', () => G.go('map'));
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey) return; if (e.key === ' ' && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); U.btn.row.click(); } });
}
G.scenes.lake = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (R3 && S.tur && S.found.length >= S.tur.length && S.endT === 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, spot, get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3; i++) update(.05); } }
};
})();
