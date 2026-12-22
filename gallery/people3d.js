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
/* Hair. The model gives its shape; how it looks is worked out strand by strand: darker at the root and warmer towards the ends (never in a
   line: each lock turns at its own height), lighter streaks combed through, fine grooves that the light catches, and the soft ring of
   shine that lies round a healthy head of hair. It hangs from the head, so it swings (uSw, from the doll's own movement) and stirs. */
const HAIR = { j: { c: ['#53301f', '#8a5632', '#c08650'], hi: '#dba56a', ring: '#ffd9a6', shine: .5 }, f: { c: ['#17141d', '#1b1722', '#2b2126'], hi: '#3d3648', ring: '#a7a2c8', shine: .34 } };
const lin = hex => new T3.Color(hex).convertSRGBToLinear();
function hairMat(who, own, straight) {
  const H = HAIR[who], m = new T3.MeshStandardMaterial({ color: 0xffffff, roughness: .62 }); m.name = 'plain_ffffff'; m.userData = { kind: 'plain', det }; k3.dress(m); const inner = m.onBeforeCompile, U = { hA: { value: lin(H.c[0]) }, hB: { value: lin(H.c[1]) }, hC: { value: lin(H.c[2]) }, hS: { value: lin(H.hi) }, hR: { value: lin(H.ring) }, hK: { value: new T3.Vector4(H.shine, straight ? .12 : 1, who === 'j' ? 3 : 5, 1) }, uSw: own.sw, uHs: own.size };
  m.onBeforeCompile = sh => { inner(sh); Object.assign(sh.uniforms, U); const at = (k, a, b) => { sh[k] = sh[k].replace(a, b); };
    at('vertexShader', '#include <common>', '#include <common>\nvarying vec3 vH, vHT; uniform vec4 uSw;');
    at('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
      vH = position; { float dn = max(0., 1.6 - position.y), k = dn * dn * .022, a = atan(position.x, -position.z); transformed.xz += uSw.xy * k; transformed.y += dot(uSw.xy, uSw.xy) * k * .3 + uSw.z * k; transformed.x += sin(uTime * 1.5 + position.y * .9 + a * 2.) * k * .1 * uSw.w; transformed.z += cos(uTime * 1.2 + position.y * .7 + a) * k * .08 * uSw.w; }
      vHT = (modelViewMatrix * vec4(0., -1., 0., 0.)).xyz;`);
    at('fragmentShader', 'void main() {', `
      varying vec3 vH, vHT; uniform vec3 hA, hB, hC, hS, hR; uniform vec4 hK; uniform float uHs; vec3 hN;      /* hN: broad locks, strands, fine hairs, each from 0 to 1 */
      float hv(vec2 p) { return vn(p); }
      vec3 hairbump(vec3 p, vec3 n, float h) { vec3 dx = dFdx(p), dy = dFdy(p), r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }
      void main() {`);
    at('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
      { float z = vH.y - 2.45, a = atan(vH.x, -vH.z), ph = 1.7 * sin(2.3 * a + hK.z) + hK.z, ramp = smoothstep(.2, -2.6, z); a += 40. - cos(1.9 * z + ph) * .15 * hK.y * ramp; float pole = smoothstep(.25, 1.4, length(vH.xz));
        hN = vec3(hv(vec2(a * 4.3, z * .1)), hv(vec2(a * 15., z * .16 + 7.)), hv(vec2(a * 46., z * .3 + 3.))); float fw = fwidth(a); hN.z = mix(hN.z, .5, smoothstep(.008, .022, fw)); hN.y = mix(hN.y, .5, smoothstep(.03, .08, fw)); hN = mix(vec3(.5), hN, pole);
        float t = smoothstep(1.4, -5., z + (hN.x - .5) * 3.4 + (hN.y - .5) * 1.8); vec3 c = t < .5 ? mix(hA, hB, t * 2.) : mix(hB, hC, t * 2. - 1.); c = mix(c, hS, smoothstep(.6, .86, hN.y * .65 + hN.x * .35) * .5 * smoothstep(2.2, -1.2, z)); c *= .72 + .32 * hN.y + .26 * hN.z; diffuseColor.rgb = c; }`);
    at('fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = hairbump(-vViewPosition, normal, (hN.x * 1.1 + hN.y * .5 + hN.z * .12) * uHs);');
    at('fragmentShader', 'gl_FragColor = vec4( outgoingLight', `{ vec3 T = normalize(vHT - normal * dot(vHT, normal)), Hh = normalize(normalize(vec3(-.25, .75, .6)) + normalize(vViewPosition)); float q = dot(T, Hh) + (hN.y - .5) * .3 + (hN.z - .5) * .16, q2 = q + .16, L0 = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(.33)) / max(.015, dot(diffuseColor.rgb, vec3(.33)));
        outgoingLight += (hR * pow(max(0., 1. - q * q), 42.) * .55 + diffuseColor.rgb * 2.4 * pow(max(0., 1. - q2 * q2), 14.) * .3) * hK.x * min(1.4, L0) * (.55 + .7 * hN.x); }
      gl_FragColor = vec4( outgoingLight`); };
  m.customProgramCacheKey = () => 'hair'; m.needsUpdate = true; return m;
}
const BANDS = new Set(['5c3725', '8a5632', 'b47a44', '4a2c1e', 'c9935a', '17141d', '1b1722', '241c24', '0e0c13', '373349']);      /* the model's own colours for hair, which all become the one material above; anything else on it is a ribbon */
const light = (hex, k) => '#' + new T3.Color(hex).lerp(new T3.Color('#ffffff'), k).getHexString();
/* one part of the model, in these colours */
function part(name, col, hair) {
  const o = P[name].clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
  o.traverse(c => { if (!c.isMesh) return; if (hair && BANDS.has((c.material.name.split('_')[1] || '').slice(0, 6))) { c.material = hair; return; } const s = SLOT[c.material.name.split('_')[1]]; if (s) c.material = tint(c.material, col[s] || col.top || '#888888'); });
  return o;
}
/* a card on a ribbon, for the delegates */
function lanyard() {
  const b = new T3.Group(), rib = new T3.MeshStandardMaterial({ color: lin('#2f62c0'), roughness: .8 }), card = new T3.MeshStandardMaterial({ color: lin('#8fc0ea'), roughness: .5 }), white = new T3.MeshStandardMaterial({ color: lin('#fdfbf4'), roughness: .6 });
  for (const s of [-1, 1]) { const m = new T3.Mesh(new T3.BoxGeometry(.13, 2.3, .05), rib); m.position.set(s * .42, 3.75, 1.33); m.rotation.set(-.1, 0, s * -.36); b.add(m); } const c = new T3.Mesh(new T3.BoxGeometry(.95, 1.2, .07), card), w = new T3.Mesh(new T3.BoxGeometry(.65, .5, .02), white); c.position.set(0, 2.15, 1.38); w.position.set(0, 2.25, 1.43); b.add(c, w); return b;
}
const chosen = () => (G.look.outfit === 'auto' ? null : G.wardrobe.outfit.find(q => q.id === G.look.outfit));
function wear(who, st) {
  const sp = who === 'j' && !st.colors ? chosen() : null, fit = sp ? (sp.kind === 'coat' ? 'coat' : sp.kind === 'top' ? 'run' : 'skirt') : (st.outfit || 'coat'), c = sp ? sp.c : (st.colors || st.base || G.outfits[fit][who]);
  return { sp, fit, c, key: [fit, sp ? sp.id : '', c.top, c.leg, who === 'j' ? G.look.hair + G.look.shades : '', st.medal ? 'm' : '', st.badge ? 'g' : '', st.bib === false ? 'n' : '', st.hair || ''].join('|') };
}

function Doll(R, who, o) {
  const d = this; d.state = Object.assign({ dir: 1, walk: 0, phase: who === 'f' ? 1.4 : 0 }, o.state); const h = o.h || 17; d.who = who; d.o = { h, sayY: o.sayY || 1.0, turn: o.turn }; d.R = R;
  const root = d.mesh = new T3.Group(); root.position.copy(o.at && o.at.isVector3 ? o.at : new T3.Vector3().fromArray(o.at || [0, 0, 0])); root.rotation.order = 'YXZ'; (o.parent || R.root).add(root);
  d.grip = { L: new T3.Object3D(), R: new T3.Object3D() }; d.tgt = { L: new T3.Vector3(), R: new T3.Vector3() }; d.head = new T3.Group(); d.say = new T3.Object3D(); d.key = ''; d.j = null; d.fkey = ''; d.cur = null; d.v = new T3.Vector3(); d.sw = { value: new T3.Vector4(0, 0, 0, 1) }; d.size = { value: .03 }; d.act = null; d.wait = 5 + Math.random() * 6;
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
  const col = { skin: k.skin, top: c.top, dark: c.dark, leg: c.leg, shoe: c.shoe, trim: c.trim || c.dark }, add = (parent, name, cl, mirror, hair) => { const o = part(name, cl || col, hair); if (mirror) o.scale.x = -1; parent.add(o); g.wear.push(o); return o; };
  const skin = { top: k.skin, skin: k.skin }, dress = fit === 'skirt' && sp && sp.kind === 'dress', bare = !!(sp && sp.bare), off = !!(sp && sp.off), coat = fit === 'coat', sk = fit === 'skirt';
  const legCol = sk ? { leg: k.skin } : col, upper = bare ? skin : col, fore = bare || sk ? skin : col, yoke = bare || off || dress ? skin : col;
  add(g.body, 'pelvis', coat || sk ? { leg: sk ? c.top : c.dark } : col); add(g.body, 'chest'); add(g.body, 'yoke', yoke); add(g.body, 'neck');
  add(d.head, 'head'); add(d.head, 'hoops'); { const style = who === 'f' ? 'wavy' : st.hair || G.look.hair; if (!d.hairs) d.hairs = {}; add(d.head, who === 'f' ? 'hair_f' : 'hair_j_' + style, null, false, d.hairs[style] || (d.hairs[style] = hairMat(who, d, style !== 'wavy'))); } if (who === 'j' && G.look.shades === 'on') add(d.head, 'shades');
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
  if (st.medal) add(g.body, 'medal'); if (st.badge) { const b = lanyard(); g.body.add(b); g.wear.push(b); }
  d.mesh.traverse(m => { if (m.isMesh && m !== d.face) { m.castShadow = true; m.receiveShadow = true; } });
};
Doll.prototype.paint = function (expr, blink) {
  const d = this, key = expr + (blink ? 'b' : '') + (d.who === 'j' ? JSON.stringify(G.look) : ''); if (d.fkey === key) return; d.fkey = key;
  const c = d.face.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.translate(128, 128); G.faceFeatures(c, d.who, { r: 112, expr, blink }); d.face.tex.needsUpdate = true;
};
/* where every joint should be for what she is doing, and a step towards it */
const T = { hipY: 0, lean: 0, roll: 0, yaw: 0, tail: 0, hx: 0, hy: 0, hz: 0, aL: [0, 0, 0, 0], aR: [0, 0, 0, 0], lL: [0, 0], lR: [0, 0], bob: 0 };
/* what hangs, hangs behind: hair, coat tails and skirts are carried along by a soft spring, so that they arrive after she does, go a little
   past, and settle */
const _w = new T3.Vector3(), clampv = v => Math.max(-3.2, Math.min(3.2, v));
Doll.prototype.follow = function (dt, still) {
  const d = this, g = d.j, sw = d.sw.value; sw.w = still; d.head.updateWorldMatrix(true, false); d.head.getWorldPosition(_w); const s = d.head.matrixWorld.getMaxScaleOnAxis() || 1; d.size.value = s * .05; const yaw = d.cur.yaw;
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
  const d = this, g = d.j; if (!g) return; const st = d.state, who = d.who; if (wear(who, st).key !== d.key) d.dress();
  const still = G.RM || st.still ? 0 : 1, run = !!st.run, cheer = !!st.cheer, air = !!st.air, sit = clamp(st.sit || 0, 0, 1), walk = cheer || sit > .5 ? 0 : run ? 1 : (st.walk || 0), ph = st.phase || 0, dir = st.dir || 1, off = who === 'f' ? 1.4 : 0;
  const leg = p => { if (cheer) return [0, 0]; if (air) return [p === ph ? -.9 : .5, 1.1]; if (run) return [-.9 * Math.sin(p), .3 + Math.max(0, Math.cos(p + .4))]; return [-.5 * Math.sin(p) * walk, .75 * Math.max(0, Math.cos(p)) * walk]; };
  const arm = (p, k) => { if (cheer) return [0, 2.5 + Math.sin(t * 9 + k) * .12 * still, -.3, 0]; if (run) return [.9 * Math.sin(p), .12, -1.4, 0]; return [.5 * Math.sin(p) * walk - .05 + Math.sin(t * 1.1 + k + off) * .03 * still, .1 + .05 * walk, -.12 - .3 * walk, 0]; };
  T.lL = leg(ph); T.lR = leg(ph + Math.PI); T.aL = arm(ph, 1); T.aR = arm(ph + Math.PI, -1);
  T.bob = cheer ? Math.abs(Math.sin(t * 6)) * .45 * still : run || walk > .05 ? Math.abs(Math.sin(ph)) * .3 * walk : Math.sin(t * 1.7 + off) * .05 * still;
  T.lean = run && !cheer ? .16 : .04 * walk; T.roll = 0; T.hipY = M.HIP; T.tail = 0;
  if (sit > 0) { const seat = (st.seat == null ? 2.9 : st.seat / d.mesh.scale.x) + .62; T.hipY = lerp(M.HIP, seat, sit); for (const L of [T.lL, T.lR]) { L[0] = lerp(L[0], -1.5, sit); L[1] = lerp(L[1], 1.42 + (st.tuck || 0), sit); } T.tail = -1.36 * sit; T.lean = lerp(T.lean, .05, sit);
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
  else { const k = 1 - Math.exp(-dt * 16), ky = 1 - Math.exp(-dt * 9); for (const n of ['hipY', 'lean', 'roll', 'tail', 'hx', 'hy', 'hz', 'bob']) C[n] = lerp(C[n], T[n], k); C.yaw += Math.atan2(Math.sin(T.yaw - C.yaw), Math.cos(T.yaw - C.yaw)) * (d.spin ? 1 : ky); C.hips = lerp(C.hips || 0, T.hips, k * .5);
    for (const n of ['aL', 'aR', 'lL', 'lR']) for (let i = 0; i < T[n].length; i++) C[n][i] = lerp(C[n][i] || 0, T[n][i] || 0, k); }
  d.mesh.rotation.y = C.yaw; g.hips.position.y = C.hipY + C.bob; g.hips.position.x = (C.hips || 0) * .09; g.body.rotation.set(C.lean, 0, C.roll - (C.hips || 0) * .022); d.head.rotation.set(C.hx, C.hy, C.hz + (C.hips || 0) * .02);
  d.follow(dt, still); const sw = d.sw.value; g.tail.rotation.set(C.tail + sw.y * .055 * (1 - sit), 0, -sw.x * .05 * (1 - sit)); const q = d.squash; g.hips.scale.set(1 - q * .5, 1 + q + Math.sin(t * 1.7 + off) * .004 * still, 1 - q * .5);
  for (const s of ['L', 'R']) { const A = g.arm[s], a = C['a' + s], L = g.leg[s], l = C['l' + s]; A.up.rotation.set(a[0], (a[3] || 0) * A.k, a[1] * A.k); A.fo.rotation.set(a[2], 0, 0); L.th.rotation.set(l[0], 0, L.k * (sit > .5 ? .05 : .03)); L.sh.rotation.x = l[1]; }
  for (const s of ['L', 'R']) { const tg = rc[s], w = C['r' + s] = lerp(C['r' + s] || 0, tg ? 1 : 0, 1 - Math.exp(-dt * 10)); if (tg) d.tgt[s].copy(typeof tg === 'function' ? tg() : tg); if (w > .003) d.ik(s, d.tgt[s], w); }
  d.paint(d.act && d.act.told ? d.face_ : st.expr || (cheer ? 'joy' : 'smile'), still && ((t + off * 1.2) % 3.6) < .12);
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
/* a place in the room brought in to where this hand can hold it (v is changed and given back) */
Doll.prototype.within = function (s, v) {
  const d = this; if (!d.j) return v; const g = d.j, root = d.R.root; g.body.updateWorldMatrix(true, false); _u.copy(g.arm[s].up.position).applyMatrix4(g.body.matrixWorld); root.worldToLocal(_u);
  const max = (M.ELBOW + M.HAND) * .97 * g.body.getWorldScale(_f).x / root.getWorldScale(_x).x; _v.copy(v).sub(_u); if (_v.length() > max) v.copy(_u).addScaledVector(_v.normalize(), max); return v;
};
G.doll = (R, who, o) => new Doll(R, who, o || {});
G.doll.load = load; G.doll.wear = wear;
})();
