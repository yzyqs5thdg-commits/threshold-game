/* people3d.js — the two friends in the rooms: the cartoon girls of the opening film, drawn by hand (toon-girl.js), not models.

   A room is a set with depth, and things in it are held, sat on and reached for, so each of them has joints that move in the room: standing, walking, running,
   cheering, sitting, with arms that can be told where to be. Nothing of the joints is ever seen. Where they fall on the page is worked out every time she is
   drawn, and the drawing goes round them: a flat picture, pen line and flat colour, redrawn a dozen to two dozen times a second as a cartoon is, that always faces the viewer. It is put down
   on top of the finished set (look.js, layer 1), so no light, shade or wash of the room is ever laid over her. What she stretches out in front of her (a hand
   with a glass, her knees when she sits) is a sheet of its own, as near as the thing itself, so tables and counters cover her properly.

     G.doll(R, who, { at, h, turn, state, parent })  →  { mesh, state, who, grip: { L, R }, head, say, play }
     state: dir, walk, phase, run, air, cheer, expr, outfit, colors, medal, bib as G.figure takes them, and
            sit (0 to 1), seat (how high the seat is, in the room's measure), yaw (which way she is turned, instead of dir),
            look ([turn, nod] of the head), lean, armL / armR ([swing forward(-) or back, out to the side, bend at the elbow, twist]),
            legL / legR ([thigh, knee]), still (no idle sway), reach ({ L, R }: a place in the room, or a function giving one, for that
            hand to go to), hands ({ L, R }: 'hold', 'flat', 'up', 'chin', 'rest'), base (colours when the closet is left to the place),
            quat (a turn in space instead of standing upright: someone swimming; her page then faces the viewer squarely, whichever way up she
            is), quick (her joints go where they are told at once). */
(() => {
'use strict';
const G = window.G, k3 = G && G.k3; if (!k3) return;
const { T3 } = k3, { lerp, clamp } = G, PI = Math.PI;
/* her measures, in a doll of 17.2 from the floor to the top of her hair: the drawing's own, so that the joints and the drawing agree */
const TALL = 979, FLOOR = 938, u = TALL / 17.2, M = { H: 17.2, HIP: 458 / u, SHX: 92 / u, SHZ: 256 / u, NECK: 312 / u, HEAD_C: 118 / u, HEAD_R: 70 / u, ELBOW: 134 / u, HAND: 122 / u, LEGX: 44 / u, KNEE: 206 / u, SHIN: 212 / u, SOLE: 40 / u };

function Doll(R, who, o) {
  const d = this; d.state = Object.assign({ dir: 1, walk: 0, phase: who === 'f' ? 1.4 : 0 }, o.state); const h = o.h || 17; d.who = who; d.o = { h, sayY: o.sayY || 1.0, turn: o.turn }; d.R = R;
  const root = d.mesh = new T3.Group(); root.position.copy(o.at && o.at.isVector3 ? o.at : new T3.Vector3().fromArray(o.at || [0, 0, 0])); root.rotation.order = 'YXZ'; (o.parent || R.root).add(root);
  d.grip = { L: new T3.Object3D(), R: new T3.Object3D() }; d.tgt = { L: new T3.Vector3(), R: new T3.Vector3() }; d.head = new T3.Group(); d.say = new T3.Object3D(); d.cur = null; d.v = new T3.Vector3(); d.sw = { value: new T3.Vector4(0, 0, 0, 1) }; d.act = null; d.wait = 5 + Math.random() * 6;
  d.build();
}
Doll.prototype.build = function () {
  const d = this, g = d.j = { arm: {}, leg: {} }, S = { L: 1, R: -1 }; d.mesh.scale.setScalar(d.o.h / M.H);
  g.hips = new T3.Group(); g.hips.position.y = M.HIP; d.mesh.add(g.hips); g.body = new T3.Group(); g.hips.add(g.body);
  d.head.position.y = M.NECK; d.head.rotation.order = 'YXZ'; g.body.add(d.head); d.say.position.set(0, M.HEAD_C + 2.6, 0); d.head.add(d.say);
  for (const s of ['L', 'R']) {
    const up = new T3.Group(), fo = new T3.Group(); up.position.set(S[s] * M.SHX, M.SHZ, 0); up.rotation.order = 'YXZ'; fo.position.y = -M.ELBOW; fo.rotation.order = 'YXZ'; up.add(fo); g.body.add(up); d.grip[s].position.y = -M.HAND; fo.add(d.grip[s]); g.arm[s] = { up, fo, k: S[s] };
    const th = new T3.Group(), sh = new T3.Group(), an = new T3.Object3D(); th.position.set(S[s] * M.LEGX, 0, 0); sh.position.y = -M.KNEE; an.position.y = -M.SHIN; sh.add(an); th.add(sh); g.hips.add(th); g.leg[s] = { th, sh, an, k: S[s] };
  }
  d.sheets = { body: new Sheet(d, 1), legs: null, arms: null }; d.pose(0, G.time, true);
};

/* ---- the drawing. A sheet is a picture that stands upright where she stands and faces the viewer; deep: how near it counts as being */
const X0 = -400, X1 = 400, Y0 = -240, Y1 = 990, STEP = [.13, .18, .26, .36, .5, .7, 1], _a = new T3.Vector3(), _b = new T3.Vector3(), _c = new T3.Vector3(), _n = new T3.Vector3(), _u = new T3.Vector3(), _f = new T3.Vector3(), _m1 = new T3.Vector3();
const FLATV = `vec3 wp = uO + uX * position.x + uY * position.y; vec4 mvPosition = viewMatrix * vec4(wp, 1.); gl_Position = projectionMatrix * mvPosition;`, QUAD = new T3.PlaneGeometry(X1 - X0, Y1 - Y0).translate((X0 + X1) / 2, FLOOR - (Y0 + Y1) / 2, 0);
function flat(m, U, deep) { const was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (was) was.call(m, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = 'uniform vec3 uO, uX, uY, uP;\n' + sh.vertexShader.replace('#include <project_vertex>', FLATV + (deep ? ' { vec4 q = projectionMatrix * viewMatrix * vec4(uP, 1.); gl_Position.z = q.z / q.w * gl_Position.w; }' : '')); }; const key = m.customProgramCacheKey; m.customProgramCacheKey = () => 'sheet' + (deep ? 1 : 0) + (key ? key.call(m) : ''); return m; }
function Sheet(d, rank, casts = rank === 1) {
  const q = this, c = q.c = document.createElement('canvas'); c.width = c.height = 4; q.g = c.getContext('2d'); q.tex = new T3.CanvasTexture(c); q.tex.encoding = T3.sRGBEncoding; q.tex.minFilter = q.tex.magFilter = T3.LinearFilter; q.tex.generateMipmaps = false; q.q = 0; q.rank = rank;
  q.U = { uO: d.uO || (d.uO = { value: new T3.Vector3() }), uX: d.uX || (d.uX = { value: new T3.Vector3() }), uY: d.uY || (d.uY = { value: new T3.Vector3() }), uP: { value: new T3.Vector3() } };
  const m = new T3.MeshBasicMaterial({ map: q.tex, transparent: true, alphaTest: .03, toneMapped: false, fog: false }); q.mesh = new T3.Mesh(QUAD, m); k3.look.clean(q.mesh); flat(m, q.U, true); q.mesh.layers.set(1); q.mesh.frustumCulled = false; q.mesh.raycast = () => {}; d.mesh.add(q.mesh);
  if (casts) { const s = q.shade = new T3.Mesh(QUAD, new T3.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.customDepthMaterial = flat(new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, map: q.tex, alphaTest: .5 }), q.U, false); flat(s.material, q.U, false); s.castShadow = true; s.frustumCulled = false; s.raycast = () => {}; d.mesh.add(s); }
}
Sheet.prototype.start = function (k) { const q = this; if (q.q !== k) { q.q = k; q.c.width = Math.ceil((X1 - X0) * k); q.c.height = Math.ceil((Y1 - Y0) * k); q.tex.dispose(); } const g = q.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.c.width, q.c.height); g.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k); return g; };
Doll.prototype.draw = function (dt, t, still, snap) {
  const d = this, g = d.j, cam = d.R.camera, st = d.state, C = d.cur, girl = G.girl; if (!girl) return;
  /* the upright page through her feet, facing the camera; and the scale of it */
  d.mesh.updateWorldMatrix(true, true); const free = !!st.quat, O = d.uO.value.setFromMatrixPosition((free ? g.hips : d.mesh).matrixWorld), eye = _a.setFromMatrixPosition(cam.matrixWorld), sc = d.mesh.matrixWorld.getMaxScaleOnAxis() / u, dist = free ? O.distanceTo(eye) || 1e-3 : Math.hypot(eye.x - O.x, eye.z - O.z, eye.y - O.y - 500 * sc), up = _u.set(0, 1, 0); let lift = 1;
  if (free) { _n.copy(eye).sub(O).divideScalar(dist); up.transformDirection(cam.matrixWorld); _f.crossVectors(up, _n).normalize(); up.crossVectors(_n, _f); _m1.copy(O); O.addScaledVector(up, -(FLOOR - 375) * sc); } else { _n.set(eye.x - O.x, 0, eye.z - O.z); const f = _n.length() || 1e-3; _n.divideScalar(f); _f.set(_n.z, 0, -_n.x); lift = clamp(f / dist, .7, 1); _m1.copy(O); _m1.y += 500 * sc; }
  const page = _a.x * _n.x + _a.y * _n.y + _a.z * _n.z - O.dot(_n); d.uX.value.copy(_f).multiplyScalar(sc); d.uY.value.copy(up).multiplyScalar(sc / lift);
  _b.set(0, 0, 1).transformDirection(d.mesh.matrixWorld); const zn = _b.dot(_n); _b.set(1, 0, 0).transformDirection(d.mesh.matrixWorld); const turn = Math.atan2(-_b.dot(_n), zn);
  /* a joint, along the line of sight on to the page: [across, down, how much nearer than she is] */
  const on = o3 => { _c.setFromMatrixPosition(o3.matrixWorld).sub(eye); const away = -_c.dot(_n), k = page / Math.max(.05, away); _c.multiplyScalar(k).add(eye).sub(O); return [_c.dot(_f) / sc, FLOOR - _c.dot(up) / sc * lift, (page - away) / sc]; };
  const J = d.J = { turn, back: Math.cos(turn) < -.35, arm: {}, leg: {}, hs: girl.HEAD, sit: C.sit || 0, ground: !(C.sit > .2) && !st.air && !st.run && !free, free, swing: -d.sw.value.x * 9 }, m = Math.cos(turn) < 0 ? -1 : 1, reach = st.reach || {}, hands = st.hands || {};
  J.hip = on(g.hips); J.neck = on(d.head); J.head = J.neck; J.neck = [lerp(J.hip[0], J.head[0], 295 / 312), lerp(J.hip[1], J.head[1], 295 / 312), J.head[2]]; girl.tidy(J); if (free) J.hip = girl.seat(J); let handZ = -1e9, kneeZ = -1e9, hand = null, knee = null;
  for (const s of ['L', 'R']) {
    const A = g.arm[s], L = g.leg[s], a = [on(A.up), on(A.fo), on(d.grip[s])], w = C['r' + s] || 0; const how = hands[s] || (w > .5 ? 'hold' : st.cheer ? 'up' : a[2][1] < a[1][1] - 26 ? 'up' : 'rest');
    if (how !== 'rest') { const hx = a[2][0] - a[1][0], hy = a[2][1] - a[1][1], h = Math.hypot(hx, hy) || 1, b = Math.min(30, h * .4); a[2] = [a[2][0] - hx / h * b, a[2][1] - hy / h * b, a[2][2]]; }
    J.arm[s] = { p: a, z: a[2][2] - J.neck[2] + (a[0][2] - J.neck[2]) * .5, k: A.k * m, how, front: a[2][2] - J.neck[2] > 70 }; if (J.arm[s].front && a[2][2] > handZ) { handZ = a[2][2]; hand = d.grip[s]; }
    const l = [on(L.th), on(L.sh), on(L.an)]; if (free) { const h = J.T(L.k * m * 44, 470); for (const q of [l[1], l[2]]) { q[0] += (h[0] - l[0][0]) * .5; q[1] += (h[1] - l[0][1]) * .5; } l[0][0] = h[0]; l[0][1] = h[1]; } J.leg[s] = { p: l, z: l[0][2] + l[1][2] * .4, k: L.k * m }; if (l[1][2] > kneeZ) { kneeZ = l[1][2]; knee = L.sh; }
  }
  J.apart = C.sit > .4 && kneeZ > 60 && !J.back;
  /* near things count as near */
  const near = (q, o3, by) => { const P = q.U.uP.value.setFromMatrixPosition(o3.matrixWorld); P.x += _n.x * by * sc; P.z += _n.z * by * sc; }; near(d.sheets.body, d.mesh, C.sit > .4 ? 62 : 12); d.sheets.body.U.uP.value.copy(_m1).addScaledVector(_n, (C.sit > .4 ? 62 : 12) * sc); if (hand) near(d.sheets.arms || (d.sheets.arms = new Sheet(d, 3)), hand, 12); if (J.apart) near(d.sheets.legs || (d.sheets.legs = new Sheet(d, 2)), knee, 46);
  for (const k in d.sheets) { const q = d.sheets[k]; if (!q) continue; q.mesh.visible = k === 'body' || (k === 'arms' ? !!hand : J.apart); q.mesh.renderOrder = 1000 - dist + q.rank * .01; }
  /* is it time for another drawing? On twos when she only breathes, on ones when she moves */
  const key = Math.round(turn * 12); let mv = 0; if (d.was) { const W = d.was, D = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); mv = Math.max(D(J.head, W.head), D(J.arm.L.p[2], W.arm.L.p[2]), D(J.arm.R.p[2], W.arm.R.p[2]), D(J.leg.L.p[2], W.leg.L.p[2]), D(J.leg.R.p[2], W.leg.R.p[2])); }
  const [wear, extra, wkey] = girl.fit(d.who, st), hY = turn + C.hy, back = Math.cos(hY) < -.3, expr = d.act && d.act.told ? d.face_ : st.expr || (st.cheer ? 'joy' : 'smile'), f = girl.look(expr, t, d.who, !still), fk = [wkey, expr, f.blink ? 1 : 0, back, st.medal, st.badge, st.bib, key, J.apart, !!hand].join();
  const px = k3.renderer.domElement.height / (2 * Math.tan(cam.fov * PI / 360) * dist) * sc * (cam.zoom || 1), want = clamp(px * 1.05, STEP[0], 1); let q = d.q || 0; if (!q || want > q * 1.12 || want < q * .6) q = STEP.find(s => s >= want) || 1;
  const since = t - (d.drawn == null ? -9 : d.drawn), due = snap || d.fk !== fk || d.q !== q || since < 0 || (mv > 5 && since > 1 / 26) || (still && since > 1 / 11) || (!still && mv > .6); if (!due) return;
  d.drawn = t; d.fk = fk; d.q = q; d.was = J; const sw = d.sw.value, face = Object.assign({}, extra, f, { t: clamp(Math.sin(hY) * 1.15, -1, 1) * (Math.cos(hY) < 0 ? .95 : 1), behind: back, tilt: -(C.hz || 0) - C.roll * .4, bob: C.hx * 14, gy: clamp(C.hx * 1.1, -.8, .9), gx: st.gaze || 0, wob: still ? t * (free ? 1.1 : .55) : 0, sway: clamp((sw.x * _n.z) * 26, -70, 70) + (still ? Math.sin(t * 1.5 + (d.who === 'f' ? 2 : 0)) * 4 : 0), pony: Math.sin(hY) > 0 ? -1 : 1, long: extra.short || 1.2, over: girl.over({ bib: st.bib !== false && !st.colors && !st.base && st.outfit === 'run', medal: st.medal, badge: st.badge }) }, st.face);
  const put = (n, part) => { const S = d.sheets[n]; girl.paint(S.start(q), d.who, J, face, wear, part); S.tex.needsUpdate = true; }; put('body', 'body'); if (J.apart) put('legs', 'legs'); if (hand) put('arms', 'arms');
};
/* where every joint should be for what she is doing, and a step towards it */
const T = { hipY: 0, lean: 0, roll: 0, yaw: 0, tail: 0, hx: 0, hy: 0, hz: 0, aL: [0, 0, 0, 0], aR: [0, 0, 0, 0], lL: [0, 0], lR: [0, 0], bob: 0, sit: 0 };
/* what hangs, hangs behind: hair, coat tails and skirts are carried along by a soft spring, so that they arrive after she does, go a little
   past, and settle */
const _w = new T3.Vector3(), clampv = v => Math.max(-3.2, Math.min(3.2, v));
Doll.prototype.follow = function (dt, still) {
  const d = this, g = d.j, sw = d.sw.value; sw.w = still; d.head.updateWorldMatrix(true, false); d.head.getWorldPosition(_w); const s = d.head.matrixWorld.getMaxScaleOnAxis() || 1, yaw = d.cur.yaw;
  if (!d.last || !still || dt <= 0) { d.last = { p: _w.clone(), yaw, vx: 0, vz: 0, vy: 0, h: d.cur.hz, ax: 0, az: 0, ay: 0 }; sw.x = sw.y = sw.z = 0; return; }
  const L = d.last, k = 1 / (Math.max(dt, .008) * s), dx = (_w.x - L.p.x) * k, dy = (_w.y - L.p.y) * k, dz = (_w.z - L.p.z) * k, far = Math.hypot(dx, dy, dz) > 400; let ty = yaw - L.yaw; ty = Math.atan2(Math.sin(ty), Math.cos(ty)) / Math.max(dt, .008); L.p.copy(_w); L.yaw = yaw; const c = Math.cos(yaw), n = Math.sin(yaw);
  const lx = far ? 0 : dx * c - dz * n, lz = far ? 0 : dx * n + dz * c, tx = clampv(-lx * .16 - ty * .35 + d.cur.hz * -9), tz = clampv(-lz * .16 - Math.abs(ty) * .12 - (d.cur.hx + d.cur.lean) * 3), up = far ? 0 : Math.max(-2.4, Math.min(2.4, -dy * .12));
  for (let i = 0, h = dt / 2; i < 2; i++) { L.vx += ((tx - sw.x) * 62 - L.vx * 6.5) * h; L.vz += ((tz - sw.y) * 62 - L.vz * 6.5) * h; L.vy += ((up - sw.z) * 80 - L.vy * 9) * h; sw.x = clampv(sw.x + L.vx * h); sw.y = clampv(sw.y + L.vz * h); sw.z = clampv(sw.z + L.vy * h); }
};
/* touched, she answers; left alone, she finds something small to do. Each is a few seconds laid over whatever else she is doing. */
const ACTS = {
  wave: [1.7, (d, k, u, t) => { T[d.who === 'j' ? 'aL' : 'aR'] = [-.25 * u, .1 + 2.35 * u + Math.sin(t * 15) * .24 * u, -.55 * u, 0]; d.tiltk = -.12 * u; }],
  twirl: [1.25, (d, k, u) => { d.spin = (k < 1 ? k * k * (3 - 2 * k) : 1) * Math.PI * 2; for (const A of [T.aL, T.aR]) { A[0] = 0; A[1] = 1.15 * u + .1; A[2] = -.35 * u; } T.bob += Math.sin(k * Math.PI) * .7; }],
  hop: [.95, (d, k, u) => { const a = k < .2 ? -Math.sin(k / .2 * Math.PI / 2) : 0, j = Math.max(0, Math.sin((k - .2) / .55 * Math.PI)) * (k > .2 && k < .75 ? 1 : 0), l = k > .75 ? Math.sin((k - .75) / .25 * Math.PI) : 0; T.bob += j * 2.6 + (a - l) * .5; d.squash = a * .13 + j * .09 - l * .15; T.aL = [-.2, .3 + j * 2.1, -.4, 0]; T.aR = [-.2, .3 + j * 2.1, -.4, 0]; if (j) { T.lL = [.25 * j, .8 * j]; T.lR = [-.1 * j, .9 * j]; } }],
  giggle: [1.6, (d, k, u, t) => { T.aR = [-1.25 * u, -.32 * u, -2.15 * u, .35 * u]; T.bob += Math.abs(Math.sin(t * 17)) * .13 * u; T.hx += .13 * u; d.tiltk = .16 * u; T.lean += .07 * u; }],
  dance: [3.2, (d, k, u, t) => { const b = Math.sin(t * 8.4), a = Math.sin(t * 4.2); T.roll = a * .13 * u; T.hips = a * 2.4 * u; T.bob += Math.abs(b) * .34 * u; T.aL = [-.7 * u, .5 + (1.2 + a) * .75 * u, -1.5 * u, 0]; T.aR = [-.7 * u, .5 + (1.2 - a) * .75 * u, -1.5 * u, 0]; d.tiltk = -a * .13 * u; d.squash = b * .025 * u; if (!T.sitting) { T.lL = [-.2 * Math.max(0, a) * u, .5 * Math.max(0, a) * u]; T.lR = [-.2 * Math.max(0, -a) * u, .5 * Math.max(0, -a) * u]; } }],
  heart: [1.9, (d, k, u) => { T.aL = [-.12 * u, .1 + 2.42 * u, -1.22 * u, -.9 * u]; T.aR = [-.12 * u, .1 + 2.42 * u, -1.22 * u, -.9 * u]; d.tiltk = Math.sin(k * 9) * .07 * u; }],
  /* the small ones */
  peek: [2.6, (d, k, u) => { d.glance = Math.sin(k * Math.PI * 2) * .42; }], tuck: [1.8, (d, k, u) => { T.aL = [-.95 * u, .32 * u, -2.35 * u, 0]; d.tiltk = -.12 * u; }], sway: [2.8, (d, k, u, t) => { T.roll = Math.sin(t * 3.4) * .07 * u; d.tiltk = Math.sin(t * 3.4) * .06 * u; }], stretch: [2.2, (d, k, u) => { T.aL = [.1 * u, .1 + 2.85 * u, -.12 * u, 0]; T.aR = [.1 * u, .1 + 2.85 * u, -.12 * u, 0]; d.squash = .05 * u; T.lean -= .1 * u; }]
};
const BIG = ['wave', 'twirl', 'hop', 'giggle', 'dance', 'heart'], SMALL = ['peek', 'tuck', 'sway', 'peek', 'stretch'], SEATED = ['wave', 'giggle', 'heart', 'dance'];
G.dollActs = ACTS;
Doll.prototype.gesture = function (dt, t, still, walk, sit) {
  const d = this, st = d.state; d.spin = 0; d.squash = 0; d.tiltk = 0; d.glance = 0; T.hips = 0; T.sitting = sit > .3; if (!still) { d.act = null; return; }
  const free = walk < .05 && !st.run && !st.air && !st.cheer, hands = !st.armL && !st.armR && !(st.reach && (st.reach.L || st.reach.R));
  if (!d.act) { d.wait -= dt; if (d.wait < 0 && free && hands) { d.wait = 6 + Math.random() * 8; const n = SMALL[Math.random() * SMALL.length | 0]; if (sit < .3 || n !== 'stretch') d.act = { n, t: 0 }; } return; }
  const A = ACTS[d.act.n]; d.act.t += dt; const k = d.act.t / A[0]; if (k >= 1 || (!free && !d.act.told)) { d.act = null; return; } const e = Math.min(1, k * 6, (1 - k) * 5), u = e * e * (3 - 2 * e); A[1](d, k, u, t);
};
/* what: one of the names above, or nothing for whichever comes next. Says which it was, or '' if she has her hands full */
Doll.prototype.play = function (what) {
  const d = this, st = d.state; if (!d.j || G.RM || (d.act && d.act.told && d.act.t < .5)) return ''; if (st.run || st.air || st.cheer) return ''; const busy = st.armL || st.armR || (st.reach && (st.reach.L || st.reach.R)), L = (st.sit || 0) > .3 ? SEATED : BIG;
  const n = what || (busy ? 'sway' : L[d.turn = ((d.turn == null ? Math.random() * L.length | 0 : d.turn) + 1) % L.length]); d.act = { n, t: 0, told: true }; d.face_ = n === 'giggle' || n === 'dance' || n === 'hop' ? 'joy' : 'grin'; return n;
};
Doll.prototype.pose = function (dt, t, snap) {
  const d = this, g = d.j; if (!g) return; const st = d.state, who = d.who;
  const still = G.RM || st.still ? 0 : 1, run = !!st.run, cheer = !!st.cheer, air = !!st.air, sit = clamp(st.sit || 0, 0, 1), walk = cheer || sit > .5 ? 0 : run ? 1 : (st.walk || 0), ph = st.phase || 0, dir = st.dir || 1, off = who === 'f' ? 1.4 : 0;
  const leg = p => { if (cheer) return [0, 0]; if (air) return [p === ph ? -.9 : .5, 1.1]; if (run) return [-.9 * Math.sin(p), .3 + Math.max(0, Math.cos(p + .4))]; return [-.5 * Math.sin(p) * walk, .75 * Math.max(0, Math.cos(p)) * walk]; };
  const arm = (p, k) => { if (cheer) return [0, 2.5 + Math.sin(t * 9 + k) * .12 * still, -.3, 0]; if (run) return [.9 * Math.sin(p), .12, -1.4, 0]; return [.5 * Math.sin(p) * walk - .05 + Math.sin(t * 1.1 + k + off) * .03 * still, .1 + .05 * walk, -.12 - .3 * walk, 0]; };
  T.lL = leg(ph); T.lR = leg(ph + Math.PI); T.aL = arm(ph, 1); T.aR = arm(ph + Math.PI, -1);
  T.bob = cheer ? Math.abs(Math.sin(t * 6)) * .45 * still : run || walk > .05 ? Math.abs(Math.sin(ph)) * .3 * walk : Math.sin(t * 1.7 + off) * .05 * still;
  T.lean = run && !cheer ? .16 : .04 * walk; T.roll = 0; T.hipY = M.HIP; T.sit = sit;
  if (sit > 0) { const seat = (st.seat == null ? 2.9 : st.seat / d.mesh.scale.x) + .62; T.hipY = lerp(M.HIP, seat, sit); for (const L of [T.lL, T.lR]) { L[0] = lerp(L[0], -1.5, sit); L[1] = lerp(L[1], 1.42 + (st.tuck || 0), sit); } T.lean = lerp(T.lean, .05, sit);
    for (const A of [T.aL, T.aR]) { A[0] = lerp(A[0], -.5, sit); A[1] = lerp(A[1], .16, sit); A[2] = lerp(A[2], -.9, sit); } }
  d.gesture(dt, t, still, walk, sit);
  if (st.lean != null) T.lean = st.lean; if (st.roll != null) T.roll = st.roll;
  if (st.armL) T.aL = st.armL; if (st.armR) T.aR = st.armR; if (st.legL) T.lL = st.legL; if (st.legR) T.lR = st.legR;
  /* which way she is turned: three-quarters to the viewer, more side on when she is walking somewhere; her head comes back round so her face is never lost */
  d.mesh.getWorldPosition(d.v); const cam = d.R.camera, toCam = Math.atan2(cam.position.x - d.v.x, cam.position.z - d.v.z) * (d.o.turn == null ? .5 : d.o.turn);
  const side = cheer ? .25 : run ? 1.15 : lerp(.5, 1.12, clamp(walk, 0, 1)); T.yaw = (st.yaw != null ? st.yaw : toCam + dir * side) + d.spin; T.hips = still && !walk && sit < .1 && !cheer ? Math.sin(t * .55 + off) : 0;
  const look = st.look || [0, 0]; T.hy = st.yaw != null && !st.look ? 0 : look[0] + (st.yaw != null ? 0 : -dir * (side - .42) * .6); T.hx = look[1] + (cheer ? -.14 : 0) - T.lean * .6; T.hz = Math.sin(t * 1.3 + off * 2) * .035 * still + (st.tilt || 0) + d.tiltk; T.hy += d.glance;
  /* a step towards it */
  let C = d.cur; const rc = st.reach || {}; if (!C || snap) { d.last = null; C = d.cur = JSON.parse(JSON.stringify(T)); C.rL = rc.L ? 1 : 0; C.rR = rc.R ? 1 : 0; }
  else { const k = st.quick ? 1 : 1 - Math.exp(-dt * 16), ky = 1 - Math.exp(-dt * 9); for (const n of ['hipY', 'lean', 'roll', 'sit', 'hx', 'hy', 'hz', 'bob']) C[n] = lerp(C[n], T[n], k); C.yaw += Math.atan2(Math.sin(T.yaw - C.yaw), Math.cos(T.yaw - C.yaw)) * (d.spin ? 1 : ky); C.hips = lerp(C.hips || 0, T.hips, k * .5);
    for (const n of ['aL', 'aR', 'lL', 'lR']) for (let i = 0; i < T[n].length; i++) C[n][i] = lerp(C[n][i] || 0, T[n][i] || 0, k); }
  if (st.quat) d.mesh.quaternion.copy(st.quat); else d.mesh.rotation.y = C.yaw; g.hips.position.y = C.hipY + C.bob; g.hips.position.x = (C.hips || 0) * .09; g.body.rotation.set(C.lean, 0, C.roll - (C.hips || 0) * .022); d.head.rotation.set(C.hx, C.hy, C.hz + (C.hips || 0) * .02);
  d.follow(dt, still); /* on a low seat her shins are only as long as there is room for */ { const room = Math.max(1.5, C.hipY - M.SOLE); for (const s of ['L', 'R']) g.leg[s].an.position.y = -lerp(M.SHIN, Math.min(M.SHIN, room), C.sit); } const q = d.squash; g.hips.scale.set(1 - q * .5, 1 + q + Math.sin(t * 1.7 + off) * .004 * still, 1 - q * .5);
  for (const s of ['L', 'R']) { const A = g.arm[s], a = C['a' + s], L = g.leg[s], l = C['l' + s]; A.up.rotation.set(a[0], (a[3] || 0) * A.k, a[1] * A.k); A.fo.rotation.set(a[2], 0, 0); L.th.rotation.set(l[0], 0, L.k * (sit > .5 ? .05 : .03)); L.sh.rotation.x = l[1]; }
  for (const s of ['L', 'R']) { const tg = rc[s], w = C['r' + s] = lerp(C['r' + s] || 0, tg ? 1 : 0, 1 - Math.exp(-dt * 10)); if (tg) d.tgt[s].copy(typeof tg === 'function' ? tg() : tg); if (w > .003) d.ik(s, d.tgt[s], w); }
  d.draw(dt, t, still, snap);
};
/* send a hand to a place in the room: the upper arm and forearm are turned so the hand lands there, the elbow dropping down and out */
const _p = new T3.Vector3(), _v = new T3.Vector3(), _x = new T3.Vector3(), _y = new T3.Vector3(), _z = new T3.Vector3(), _m = new T3.Matrix4(), _q = new T3.Quaternion();
Doll.prototype.ik = function (s, target, w) {
  const d = this, g = d.j, A = g.arm[s], l1 = M.ELBOW, l2 = M.HAND; g.body.updateWorldMatrix(true, false);
  _p.copy(target); d.R.root.localToWorld(_p); g.body.worldToLocal(_p); _v.copy(_p).sub(A.up.position); const dist = clamp(_v.length(), .7, (l1 + l2) * .998); _v.normalize();
  const al = Math.acos(clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1)); _x.set(A.k * .55, -1, -.35); _x.addScaledVector(_v, -_x.dot(_v)).normalize();
  _u.copy(_v).multiplyScalar(Math.cos(al)).addScaledVector(_x, Math.sin(al)); _f.copy(_v).multiplyScalar(dist).addScaledVector(_u, -l1).normalize();
  _y.copy(_u).negate(); _z.copy(_f).addScaledVector(_u, -_f.dot(_u)); if (_z.lengthSq() < 1e-6) _z.copy(_x).negate(); _z.normalize(); _x.crossVectors(_y, _z);
  _q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); A.up.quaternion.slerp(_q, w); A.fo.rotation.x = lerp(A.fo.rotation.x, -Math.acos(clamp(_f.dot(_u), -1, 1)), w);
};
/* a place in the room brought in to where this hand can hold it (v is changed and given back) */
Doll.prototype.within = function (s, v) {
  const d = this; if (!d.j) return v; const g = d.j, root = d.R.root; g.body.updateWorldMatrix(true, false); _u.copy(g.arm[s].up.position).applyMatrix4(g.body.matrixWorld); root.worldToLocal(_u);
  const max = (M.ELBOW + M.HAND) * .97 * g.body.getWorldScale(_f).x / root.getWorldScale(_x).x; _v.copy(v).sub(_u); if (_v.length() > max) v.copy(_u).addScaledVector(_v.normalize(), max); return v;
};
G.doll = (R, who, o) => new Doll(R, who, o || {});
/* where she is to a tap: her own height and width, not the whole sheet of paper */
Doll.prototype.bounds = function (b) { const d = this, h = d.o.h, k = d.mesh.matrixWorld.getMaxScaleOnAxis() * M.H; d.mesh.getWorldPosition(_a); return b.set(_b.set(_a.x - k * .16, _a.y, _a.z - k * .16), _c.set(_a.x + k * .16, _a.y + k * (d.state.sit > .5 ? .8 : 1), _a.z + k * .16)); };
G.doll.M = M;
})();
