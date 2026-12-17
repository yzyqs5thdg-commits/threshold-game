/* people3d.js — the two friends as modelled dolls, for the rooms.

   world/people.json (made by world/people_model.py) holds one doll in parts, each about its own joint and in stand-in colours.
   Here the parts are joined up, dressed in whatever the place or Jana's wardrobe says, coloured, and moved: standing, walking,
   running, cheering, sitting, with arms that can be told where to be. The face is painted (G.faceFeatures, the same hand as the
   drawn figures, so her make-up and expressions carry over) onto a patch of sphere just proud of the modelled head.

     G.doll(R, who, { at, h, turn, state, parent })  →  { mesh, state, who, grip: { L, R }, head, say }
     state: dir, walk, phase, run, air, cheer, expr, outfit, colors, medal, bib   as G.figure takes them, and for a doll also
            sit (0 to 1), seat (how high the seat is, in the doll's own measure), yaw (which way she is turned, instead of dir),
            look ([turn, nod] of the head), lean, armL / armR ([swing forward(-) or back, out to the side, bend at the elbow, twist]),
            legL / legR ([thigh, knee]), still (no idle sway), reach ({ L, R }: a place in the room, or a function giving one, for that
            hand to go to), seat is in the room's measure, base (colours when the wardrobe is left to the place). */
(() => {
'use strict';
const G = window.G, k3 = G && G.k3; if (!k3) return;
const { T3 } = k3, { lerp, clamp } = G;
const SLOT = { ff00f1: 'skin', ff00f2: 'top', ff00f3: 'dark', ff00f4: 'leg', ff00f5: 'shoe', ff00f6: 'trim' };
let P = null, M = null, state = 'idle'; const waiting = [], tints = new Map(), det = { value: 0 };
function load() {
  if (state !== 'idle') return; state = 'loading';
  new T3.GLTFLoader().load('world/people.json', gltf => { for (const m of k3.adopt(gltf.scene, new Set())) { m.userData.det = det; k3.dress(m); m.needsUpdate = true; } P = {}; for (const o of gltf.scene.children.slice()) P[o.name] = o; M = gltf.parser.json.extras.m; state = 'ready'; for (const f of waiting.splice(0)) f(); }, undefined, () => { state = 'missing'; });
}
/* a material of the model's in another colour: made once for each colour and shared by every doll that wears it */
function tint(base, hex) {
  const key = base.uuid + hex; let m = tints.get(key); if (m) return m;
  m = base.clone(); m.userData = { kind: base.userData.kind, det }; m.color.set(hex).convertSRGBToLinear(); m.userData.c0 = m.color.clone(); k3.dress(m); m.needsUpdate = true; tints.set(key, m); return m;
}
const shade = (hex, k) => '#' + new T3.Color(hex).multiplyScalar(k).getHexString(), light = (hex, k) => '#' + new T3.Color(hex).lerp(new T3.Color('#ffffff'), k).getHexString();
/* one part of the model, in these colours */
function part(name, col) {
  const o = P[name].clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
  o.traverse(c => { if (!c.isMesh) return; const s = SLOT[c.material.name.split('_')[1]]; if (s) c.material = tint(c.material, col[s] || col.top || '#888888'); });
  return o;
}
const chosen = () => (G.look.outfit === 'auto' ? null : G.wardrobe.outfit.find(q => q.id === G.look.outfit));
function wear(who, st) {
  const sp = who === 'j' && !st.colors ? chosen() : null, fit = sp ? (sp.kind === 'coat' ? 'coat' : sp.kind === 'top' ? 'run' : 'skirt') : (st.outfit || 'coat'), c = sp ? sp.c : (st.colors || st.base || G.outfits[fit][who]);
  return { sp, fit, c, key: [fit, sp ? sp.id : '', c.top, c.leg, who === 'j' ? G.look.hair + G.look.shades : '', st.medal ? 'm' : '', st.bib === false ? 'n' : '', st.hair || ''].join('|') };
}

function Doll(R, who, o) {
  const d = this, st = d.state = Object.assign({ dir: 1, walk: 0, phase: who === 'f' ? 1.4 : 0 }, o.state), h = o.h || 17; d.who = who; d.o = { h, sayY: o.sayY || 1.0, turn: o.turn }; d.R = R;
  const root = d.mesh = new T3.Group(); root.position.copy(o.at && o.at.isVector3 ? o.at : new T3.Vector3().fromArray(o.at || [0, 0, 0])); root.rotation.order = 'YXZ'; (o.parent || R.root).add(root);
  d.grip = { L: new T3.Object3D(), R: new T3.Object3D() }; d.tgt = { L: new T3.Vector3(), R: new T3.Vector3() }; d.head = new T3.Group(); d.say = new T3.Object3D(); d.key = ''; d.j = null; d.fkey = ''; d.cur = null; d.v = new T3.Vector3();
  if (state === 'ready') d.build(); else { waiting.push(() => d.build()); load(); }
}
Doll.prototype.build = function () {
  const d = this, g = d.j = { arm: {}, leg: {} }, S = { L: 1, R: -1 }; d.mesh.scale.setScalar(d.o.h / M.H);
  g.hips = new T3.Group(); g.hips.position.y = M.HIP; d.mesh.add(g.hips); g.body = new T3.Group(); g.hips.add(g.body); g.tail = new T3.Group(); g.hips.add(g.tail);
  d.head.position.y = M.NECK; d.head.rotation.order = 'YXZ'; g.body.add(d.head); d.say.position.set(0, M.HEAD_C + 4.2, 0); d.head.add(d.say); g.wear = [];
  for (const s of ['L', 'R']) {
    const up = new T3.Group(), fo = new T3.Group(); up.position.set(S[s] * M.SHX, M.SHZ, 0); up.rotation.order = 'YXZ'; fo.position.y = -M.ELBOW; fo.rotation.order = 'YXZ'; up.add(fo); g.body.add(up); d.grip[s].position.y = -M.HAND; fo.add(d.grip[s]); g.arm[s] = { up, fo, k: S[s] };
    const th = new T3.Group(), sh = new T3.Group(); th.position.set(S[s] * M.LEGX, 0, 0); sh.position.y = -M.KNEE; th.add(sh); g.hips.add(th); g.leg[s] = { th, sh, k: S[s] };
  }
  /* the face, painted on a patch of sphere that sits just proud of the head, so the skin shows through round the features */
  const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.anisotropy = 4;
  const face = new T3.Mesh(new T3.SphereGeometry(M.HEAD_R * 1.014, 28, 20, Math.PI / 2 - 1, 2, Math.PI / 2 - 1, 2), new T3.MeshStandardMaterial({ map: tex, transparent: true, roughness: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.position.y = M.HEAD_C; face.scale.y = .97; face.renderOrder = 3; d.head.add(face); d.face = { g: c.getContext('2d'), tex };
  d.dress(); d.pose(0, G.time, true);
};
/* put her clothes on: which parts, in which colours */
Doll.prototype.dress = function () {
  const d = this, g = d.j, who = d.who, st = d.state, k = G.people[who], W = wear(who, st), sp = W.sp, fit = W.fit, c = W.c; d.key = W.key;
  for (const o of g.wear) o.parent.remove(o); g.wear = [];
  const col = { skin: k.skin, top: c.top, dark: c.dark, leg: c.leg, shoe: c.shoe, trim: c.trim || c.dark }, add = (parent, name, cl, mirror) => { const o = part(name, cl || col); if (mirror) o.scale.x = -1; parent.add(o); g.wear.push(o); return o; };
  const skin = { top: k.skin, skin: k.skin }, dress = fit === 'skirt' && sp && sp.kind === 'dress', bare = !!(sp && sp.bare), off = !!(sp && sp.off), coat = fit === 'coat', sk = fit === 'skirt';
  const legCol = sk ? { leg: k.skin } : col, upper = bare ? skin : col, fore = bare || sk ? skin : col, yoke = bare || off || dress ? skin : col;
  add(g.body, 'pelvis', coat || sk ? { leg: sk ? c.top : c.dark } : col); add(g.body, 'chest'); add(g.body, 'yoke', yoke); add(g.body, 'neck');
  add(d.head, 'head'); add(d.head, 'hoops'); add(d.head, who === 'f' ? 'hair_f' : 'hair_j_' + (st.hair || G.look.hair)); if (who === 'j' && G.look.shades === 'on') add(d.head, 'shades');
  for (const s of ['L', 'R']) { const A = g.arm[s], Lg = g.leg[s], mir = s === 'R';
    add(A.up, 'armU', upper, mir); add(A.fo, 'armF', fore, mir); add(A.fo, 'hand', null, mir);
    if (coat && who === 'j' && (!sp || sp.collar)) add(A.fo, 'cuff', null, mir);
    if (sp && sp.spots) { add(A.up, 'spots_arm', null, mir); add(A.fo, 'spots_arm', null, mir).scale.set(mir ? -.86 : .86, .86, .86); }
    add(Lg.th, 'thigh', legCol, mir); add(Lg.sh, 'shin', legCol, mir); add(Lg.sh, 'shoe', null, mir); }
  if (who === 'j') { add(g.arm.L.fo, 'watch'); add(g.arm.R.fo, 'bangles', null, true); }
  if (coat) { add(g.tail, 'coattail');
    if (who === 'j' && (!sp || sp.collar)) { add(g.body, 'collar_j'); add(g.body, 'bag'); } else add(g.body, 'collar_f');
    if (sp && sp.spots) { add(g.body, 'spots'); add(g.tail, 'spots_tail'); } if (sp && sp.scarf) add(g.body, 'scarf'); }
  else if (sk) { add(g.tail, dress ? 'skirt_plain' : 'skirt_floral'); if (dress) add(g.body, 'straps'); add(g.body, 'chain'); if (who === 'f') add(g.body, 'pendant'); }
  else { if (sp) { if (sp.knit) { add(g.body, 'ribs', { trim: light(c.top, .16) }); add(g.body, 'hem'); } if (off) add(g.body, 'offband'); if (bare) add(g.body, 'straps'); if (sp.lace) add(g.body, 'lace'); if (sp.buttons) add(g.body, 'vbuttons'); if (sp.jacket) { add(g.body, 'jacket'); add(g.body, 'hem'); } }
    else if (st.bib !== false && fit === 'run') add(g.body, 'bib');
    if (!sp || !sp.jacket) { add(g.body, 'chain'); if (who === 'f') add(g.body, 'pendant'); } }
  if (st.medal) add(g.body, 'medal');
  d.mesh.traverse(m => { if (m.isMesh && m !== d.face) { m.castShadow = true; m.receiveShadow = true; } });
};
Doll.prototype.paint = function (expr, blink) {
  const d = this, key = expr + (blink ? 'b' : '') + (d.who === 'j' ? JSON.stringify(G.look) : ''); if (d.fkey === key) return; d.fkey = key;
  const c = d.face.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.translate(128, 128); G.faceFeatures(c, d.who, { r: 112, expr, blink }); d.face.tex.needsUpdate = true;
};
/* where every joint should be for what she is doing, and a step towards it */
const T = { hipY: 0, lean: 0, roll: 0, yaw: 0, tail: 0, hx: 0, hy: 0, hz: 0, aL: [0, 0, 0, 0], aR: [0, 0, 0, 0], lL: [0, 0], lR: [0, 0], bob: 0 };
Doll.prototype.pose = function (dt, t, snap) {
  const d = this, g = d.j; if (!g) return; const st = d.state, who = d.who; if (wear(who, st).key !== d.key) d.dress();
  const still = G.RM || st.still ? 0 : 1, run = !!st.run, cheer = !!st.cheer, air = !!st.air, sit = clamp(st.sit || 0, 0, 1), walk = cheer || sit > .5 ? 0 : run ? 1 : (st.walk || 0), ph = st.phase || 0, dir = st.dir || 1, off = who === 'f' ? 1.4 : 0;
  const leg = p => { if (cheer) return [0, 0]; if (air) return [p === ph ? -.9 : .5, 1.1]; if (run) return [-.9 * Math.sin(p), .3 + Math.max(0, Math.cos(p + .4))]; return [-.5 * Math.sin(p) * walk, .75 * Math.max(0, Math.cos(p)) * walk]; };
  const arm = (p, k) => { if (cheer) return [0, 2.5 + Math.sin(t * 9 + k) * .12 * still, -.3, 0]; if (run) return [.9 * Math.sin(p), .12, -1.4, 0]; return [.5 * Math.sin(p) * walk - .05 + Math.sin(t * 1.1 + k + off) * .03 * still, .1 + .05 * walk, -.12 - .3 * walk, 0]; };
  T.lL = leg(ph); T.lR = leg(ph + Math.PI); T.aL = arm(ph, 1); T.aR = arm(ph + Math.PI, -1);
  T.bob = cheer ? Math.abs(Math.sin(t * 6)) * .45 * still : run || walk > .05 ? Math.abs(Math.sin(ph)) * .3 * walk : Math.sin(t * 1.7 + off) * .05 * still;
  T.lean = run && !cheer ? .16 : .04 * walk; T.roll = 0; T.hipY = M.HIP; T.tail = 0;
  if (sit > 0) { const seat = (st.seat == null ? 2.9 : st.seat / d.mesh.scale.x) + .62; T.hipY = lerp(M.HIP, seat, sit); for (const L of [T.lL, T.lR]) { L[0] = lerp(L[0], -1.5, sit); L[1] = lerp(L[1], 1.42 + (st.tuck || 0), sit); } T.tail = -1.36 * sit; T.lean = lerp(T.lean, .05, sit);
    for (const A of [T.aL, T.aR]) { A[0] = lerp(A[0], -.5, sit); A[1] = lerp(A[1], .16, sit); A[2] = lerp(A[2], -.9, sit); } }
  if (st.lean != null) T.lean = st.lean; if (st.roll != null) T.roll = st.roll;
  if (st.armL) T.aL = st.armL; if (st.armR) T.aR = st.armR; if (st.legL) T.lL = st.legL; if (st.legR) T.lR = st.legR;
  /* which way she is turned: three-quarters to the viewer, more side on when she is walking somewhere; her head comes back round so her face is never lost */
  d.mesh.getWorldPosition(d.v); const cam = d.R.camera, toCam = Math.atan2(cam.position.x - d.v.x, cam.position.z - d.v.z) * (d.o.turn == null ? .5 : d.o.turn);
  const side = cheer ? .25 : run ? 1.15 : lerp(.5, 1.12, clamp(walk, 0, 1)); T.yaw = st.yaw != null ? st.yaw : toCam + dir * side;
  const look = st.look || [0, 0]; T.hy = st.yaw != null && !st.look ? 0 : look[0] + (st.yaw != null ? 0 : -dir * (side - .42) * .6); T.hx = look[1] + (cheer ? -.14 : 0) - T.lean * .6; T.hz = Math.sin(t * 1.3 + off * 2) * .035 * still + (st.tilt || 0);
  /* a step towards it */
  let C = d.cur; const rc = st.reach || {}; if (!C || snap) { C = d.cur = JSON.parse(JSON.stringify(T)); C.rL = rc.L ? 1 : 0; C.rR = rc.R ? 1 : 0; }
  else { const k = 1 - Math.exp(-dt * 16), ky = 1 - Math.exp(-dt * 9); for (const n of ['hipY', 'lean', 'roll', 'tail', 'hx', 'hy', 'hz', 'bob']) C[n] = lerp(C[n], T[n], k); C.yaw += Math.atan2(Math.sin(T.yaw - C.yaw), Math.cos(T.yaw - C.yaw)) * ky;
    for (const n of ['aL', 'aR', 'lL', 'lR']) for (let i = 0; i < T[n].length; i++) C[n][i] = lerp(C[n][i] || 0, T[n][i] || 0, k); }
  d.mesh.rotation.y = C.yaw; g.hips.position.y = C.hipY + C.bob; g.body.rotation.set(C.lean, 0, C.roll); g.tail.rotation.x = C.tail; d.head.rotation.set(C.hx, C.hy, C.hz);
  for (const s of ['L', 'R']) { const A = g.arm[s], a = C['a' + s], L = g.leg[s], l = C['l' + s]; A.up.rotation.set(a[0], (a[3] || 0) * A.k, a[1] * A.k); A.fo.rotation.set(a[2], 0, 0); L.th.rotation.set(l[0], 0, L.k * (sit > .5 ? .05 : .03)); L.sh.rotation.x = l[1]; }
  for (const s of ['L', 'R']) { const tg = rc[s], w = C['r' + s] = lerp(C['r' + s] || 0, tg ? 1 : 0, 1 - Math.exp(-dt * 10)); if (tg) d.tgt[s].copy(typeof tg === 'function' ? tg() : tg); if (w > .003) d.ik(s, d.tgt[s], w); }
  d.paint(st.expr || (cheer ? 'joy' : 'smile'), still && ((t + off * 1.2) % 3.6) < .12);
};
/* send a hand to a place in the room: the upper arm and forearm are turned so the hand lands there, the elbow dropping down and out */
const _p = new T3.Vector3(), _v = new T3.Vector3(), _u = new T3.Vector3(), _f = new T3.Vector3(), _x = new T3.Vector3(), _y = new T3.Vector3(), _z = new T3.Vector3(), _m = new T3.Matrix4(), _q = new T3.Quaternion();
Doll.prototype.ik = function (s, target, w) {
  const d = this, g = d.j, A = g.arm[s], l1 = M.ELBOW, l2 = M.HAND; g.body.updateWorldMatrix(true, false);
  _p.copy(target); d.R.root.localToWorld(_p); g.body.worldToLocal(_p); _v.copy(_p).sub(A.up.position); const dist = clamp(_v.length(), .7, (l1 + l2) * .998); _v.normalize();
  const al = Math.acos(clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1)); _x.set(A.k * .55, -1, -.35); _x.addScaledVector(_v, -_x.dot(_v)).normalize();
  _u.copy(_v).multiplyScalar(Math.cos(al)).addScaledVector(_x, Math.sin(al)); _f.copy(_v).multiplyScalar(dist).addScaledVector(_u, -l1).normalize();
  _y.copy(_u).negate(); _z.copy(_f).addScaledVector(_u, -_f.dot(_u)); if (_z.lengthSq() < 1e-6) _z.copy(_x).negate(); _z.normalize(); _x.crossVectors(_y, _z);
  _q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); A.up.quaternion.slerp(_q, w); A.fo.rotation.x = lerp(A.fo.rotation.x, -Math.acos(clamp(_f.dot(_u), -1, 1)), w);
};
G.doll = (R, who, o) => new Doll(R, who, o || {});
G.doll.load = load; G.doll.wear = wear;
})();
