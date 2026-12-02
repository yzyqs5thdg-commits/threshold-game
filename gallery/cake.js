/* The cake counter: decorate a cake.
   Choose the tiers, the sponge and the frosting, pipe a trim, scatter sprinkles and set toppers by tapping the cake itself,
   light the candles, blow them out, and cut a slice. The room is modelled in world/rooms/cake.py; the cake is built here,
   piece by piece, so every choice shows at once. A 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G;
const SPONGE = [['Vanilla', '#f3dca0'], ['Chocolate', '#6a3c26'], ['Strawberry', '#f4a6b4'], ['Pistachio', '#bcd48a'], ['Red velvet', '#a82c34'], ['Lemon', '#f6e27a']];
const FROST = [['Vanilla', '#fbf3e4'], ['Strawberry', '#f7b6cb'], ['Sky', '#bfe3f2'], ['Mint', '#cfeccd'], ['Lemon', '#f6e08a'], ['Lilac', '#c9b3ea'], ['Chocolate', '#7a4a32'], ['Coral', '#f08a8a']];
const DRIP = [['Chocolate', '#4a2a1a'], ['Caramel', '#c8862c'], ['Strawberry', '#e85a8a'], ['White', '#fffaf0']];
const MIX = [['Rainbow', ['#f06a9a', '#f6d21c', '#4fb8c8', '#8ad468', '#b98ae0']], ['Pink', ['#f7b6cb', '#fbf3e4', '#f06a9a', '#ffd9e6', '#e85a8a']], ['Gold', ['#e9b44c', '#fbf3e4', '#f6e08a', '#c9962c', '#fff3c0']], ['Chocolate', ['#5a3422', '#7a4a32', '#c9a074', '#3a2218', '#e8d6b8']]];
const TOPS = [['berry', 'Strawberry'], ['cherry', 'Cherry'], ['macaron', 'Macaron'], ['flower', 'Flower'], ['heart', 'Heart'], ['candle', 'Candle']];
const RAD = [6.2, 4.6, 3.1], TH = 3.4, W0 = .34, W1 = 1.06;                         /* tier sizes, and the wedge that becomes the slice */
let U = null, R3 = null, active = false;
const C = { tiers: 2, sponge: 0, frost: 1, trim: 'pearls', drip: 0, tool: 'mix0', tops: [], dots: [], lit: false, blown: false, cut: 0, cutting: false, cheer: 0, dim: 0, endT: -1 };   /* the cake, kept while the page is open */

const setStep = () => { U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Setting out the counter…' : 'This game needs 3D, which is not available here.') : C.cutting ? 'A slice each.' : C.lit ? 'Make a wish.' : 'Dress the cake: choose on the right, and tap the cake to put things on it.';
  const n = C.tops.filter(t => t.kind === 'candle').length; U.btn.light.hidden = C.lit; U.btn.light.disabled = !n || C.cutting; U.btn.blow.hidden = !C.lit; U.btn.cut.disabled = C.cutting || C.lit; };
function change(f) { if (C.cutting) return; f(); tone(784, .08, 'sine', .05); if (R3) rebuild(); U.render(); }
function again() { Object.assign(C, { tops: [], dots: [], lit: false, blown: false, cut: 0, cutting: false, endT: -1 }); U.end.root.hidden = true; if (R3) rebuild(); U.render(); setStep(); tone(523, .12, 'sine', .05); }

/* ------------------------------------------------------------------ the cake, rebuilt whenever a choice changes */
const inWedge = (x, z) => { let a = Math.atan2(x, z); if (a < 0) a += TAU; return a > W0 && a < W1; };
function rebuild() {
  const R = R3, my = R.my, T3 = R.T3, col = c => new T3.Color(c).convertSRGBToLinear();
  for (const g of [my.main, my.slice]) for (const c of g.children.slice()) { g.remove(c); c.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material && !o.material.userData.keep) o.material.dispose(); }); }
  const frost = new T3.MeshStandardMaterial({ color: col(FROST[C.frost][1]), roughness: .6, side: T3.DoubleSide }), sponge = new T3.MeshStandardMaterial({ color: col(SPONGE[C.sponge][1]), roughness: .9 }), cream = new T3.MeshStandardMaterial({ color: col(FROST[C.frost][1]).lerp(col('#ffffff'), .5), roughness: .8 }), pale = new T3.MeshStandardMaterial({ color: col(FROST[C.frost][1]).lerp(col('#ffffff'), .55), roughness: .5 }), drip = new T3.MeshStandardMaterial({ color: col(DRIP[C.drip][1]), roughness: .28 });
  const put = (grp, geo, mat, x, y, z) => { const m = new T3.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m; };
  const side = (x, z) => (inWedge(x, z) ? my.slice : my.main);
  for (let i = 0; i < C.tiers; i++) { const r = RAD[i], y = i * TH;
    for (const [grp, a0, al] of [[my.main, W1, TAU - (W1 - W0)], [my.slice, W0, W1 - W0]]) {
      put(grp, new T3.CylinderGeometry(r, r, TH, 48, 1, false, a0, al), frost, 0, y + TH / 2, 0);
      for (const a of [a0, a0 + al]) for (let k = 0; k < 5; k++) { const h = k % 2 ? TH * .09 : TH * .25, yy = y + TH * .04 + [0, .25, .34, .59, .68][k] * TH + h / 2, f = put(grp, new T3.BoxGeometry(r - .2, h, .04), k % 2 ? cream : sponge, Math.sin(a) * (r - .2) / 2, yy, Math.cos(a) * (r - .2) / 2); f.rotation.y = a - Math.PI / 2; f.castShadow = false; } }
    const n = Math.round(r * 6.6);
    for (let k = 0; k < n; k++) { const a = k / n * TAU, x = Math.sin(a) * (r - .12), z = Math.cos(a) * (r - .12), grp = side(Math.sin(a) * r, Math.cos(a) * r);
      if (C.trim === 'pearls') put(grp, my.gPearl, pale, x, y + TH + .14, z);
      else if (C.trim === 'swirls') { const m = put(grp, my.gSwirl, k % 2 ? pale : frost, Math.sin(a) * (r - .42), y + TH + .34, Math.cos(a) * (r - .42)); m.rotation.y = a; }
      else if (C.trim === 'drip' && k % 2 === 0) { const L = .7 + ((k * 7 + i * 3) % 5) * .36, m = put(grp, my.gDrip, drip, Math.sin(a) * (r + .04), y + TH - L / 2, Math.cos(a) * (r + .04)); m.scale.y = L; put(grp, my.gPearl, drip, Math.sin(a) * (r + .04), y + TH - L, Math.cos(a) * (r + .04)).scale.setScalar(.95); } }
    if (C.trim === 'drip') for (const [grp, a0, al] of [[my.main, W1, TAU - (W1 - W0)], [my.slice, W0, W1 - W0]]) put(grp, new T3.CylinderGeometry(r + .05, r + .05, .16, 48, 1, false, a0, al), drip, 0, y + TH + .02, 0);
  }
  for (const d of C.dots) { const m = put(side(d.x, d.z), my.gDot, my.dotMat[d.c] || (my.dotMat[d.c] = Object.assign(new T3.MeshStandardMaterial({ color: col(d.c), roughness: .5 }), { userData: { keep: true } })), d.x, d.y + .09, d.z); m.rotation.set(Math.PI / 2, 0, d.r); m.castShadow = false; }
  my.flames = [];
  for (const t of C.tops) { const g = new T3.Group(); g.position.set(t.x, t.y, t.z); g.rotation.y = t.r; side(t.x, t.z).add(g); const P = (geo, c, x, y, z, o) => { const m = new T3.Mesh(geo, new T3.MeshStandardMaterial(Object.assign({ color: col(c), roughness: .5 }, o))); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; g.add(m); return m; };
    if (t.kind === 'berry') { const m = P(new T3.ConeGeometry(.62, 1.1, 12), '#e0303c', 0, .55, 0); m.rotation.x = Math.PI; P(new T3.ConeGeometry(.4, .3, 6), '#4f9a50', 0, 1.14, 0); }
    else if (t.kind === 'cherry') { P(new T3.SphereGeometry(.52, 14, 10), '#c81c34', 0, .5, 0, { roughness: .2 }); const s = P(new T3.CylinderGeometry(.04, .04, 1, 5), '#5a7a3a', .18, 1.3, 0); s.rotation.z = -.3; }
    else if (t.kind === 'macaron') { const c = ['#f7b6cb', '#cfeccd', '#f6e08a', '#c9b3ea'][Math.floor(t.r * 3) % 4]; g.rotation.set(1.2, t.r, 0); g.position.y += .62; P(new T3.CylinderGeometry(.7, .7, .3, 16), c, 0, .2, 0); P(new T3.CylinderGeometry(.62, .62, .14, 16), '#fffaf0', 0, 0, 0); P(new T3.CylinderGeometry(.7, .7, .3, 16), c, 0, -.2, 0); }
    else if (t.kind === 'flower') { for (let k = 0; k < 5; k++) { const a = k * TAU / 5, m = P(new T3.SphereGeometry(.36, 10, 8), '#ffd9e6', Math.sin(a) * .44, .18, Math.cos(a) * .44); m.scale.y = .5; } P(new T3.SphereGeometry(.26, 10, 8), '#f6d21c', 0, .26, 0); }
    else if (t.kind === 'heart') { g.rotation.set(0, 0, 0); for (const sx of [-1, 1]) P(new T3.SphereGeometry(.42, 12, 10), '#f0507a', sx * .3, 1, 0); const m = P(new T3.ConeGeometry(.66, .9, 4), '#f0507a', 0, .42, 0); m.rotation.set(Math.PI, Math.PI / 4, 0); m.scale.z = .62; }
    else { P(new T3.CylinderGeometry(.14, .14, 2, 8), ['#f7b6cb', '#bfe3f2', '#f6e08a', '#cfeccd'][Math.floor(t.r * 5) % 4], 0, 1, 0); P(new T3.CylinderGeometry(.02, .02, .3, 4), '#2a2a33', 0, 2.1, 0); const f = new T3.Mesh(my.gFlame, my.flameMat); f.position.y = 2.5; f.visible = C.lit; g.add(f); my.flames.push(f); }
  }
}
function place(e) {                                                               /* a tap on the cake puts the chosen thing where the finger is, on whichever tier is under it */
  if (!R3 || C.cutting) return; const R = R3, my = R.my, c0 = my.at; let hit = null;
  for (let i = C.tiers - 1; i >= 0 && !hit; i--) { const p = R.pointAt(e, c0.y + (i + 1) * TH); if (p && Math.hypot(p.x - c0.x, p.z - c0.z) <= RAD[i] - .25) hit = { x: p.x - c0.x, y: (i + 1) * TH, z: p.z - c0.z, r: RAD[i] }; }
  if (!hit) return;
  if (C.tool.slice(0, 3) === 'mix') { const cols = MIX[+C.tool[3]][1]; for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.15, x = hit.x + Math.cos(a) * d, z = hit.z + Math.sin(a) * d; if (Math.hypot(x, z) < hit.r - .2) C.dots.push({ x, y: hit.y, z, r: Math.random() * 3, c: cols[k % 5] }); } while (C.dots.length > 320) C.dots.shift(); tone(1200 + Math.random() * 500, .04, 'sine', .03); }
  else { if (C.tops.length >= 26) C.tops.shift(); C.tops.push({ kind: C.tool, x: hit.x, y: hit.y, z: hit.z, r: Math.random() * TAU }); tone(660, .07, 'sine', .05); tone(880, .1, 'sine', .04, .06); }
  rebuild(); setStep();
}
function light() { if (C.lit || C.cutting || !C.tops.some(t => t.kind === 'candle')) return; C.lit = true; C.blown = false; for (const f of R3.my.flames) f.visible = true; [392, 494, 587].forEach((f, i) => tone(f, .2, 'sine', .05, i * .1)); setStep(); }
function blow() { if (!C.lit) return; C.lit = false; C.blown = true; C.cheer = 2.6; const R = R3, my = R.my; for (const f of my.flames) { f.visible = false; if (!G.RM) R.fx.burst('smoke', f.getWorldPosition(my.v), 3, .03, { s: .5 }); }
  if (!G.RM) R.fx.burst('confetti', R.world(my.v.set(my.at.x, my.at.y + 14, my.at.z)), 80, 1.4, { s: 1.4 }); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .26, 'sine', .06, i * .12)); setStep(); }
function cut() { if (C.cutting || C.lit) return; C.cutting = true; C.cut = 0; C.endT = 2.4; tone(330, .1, 'triangle', .05); tone(262, .16, 'triangle', .05, .1); setStep(); }

function set3() {
  const R = R3, my = R.my, T3 = R.T3; R.tap = name => { if (name.slice(0, 5) === 'frost') change(() => { C.frost = +name[5]; }); else if (name.slice(0, 3) === 'mix') { C.tool = name; tone(784, .08, 'sine', .05); U.render(); } };
  if (my.made) { rebuild(); return; } my.made = true; my.at = R.at('cake'); my.plate = R.at('plate'); my.v = new T3.Vector3(); my.dotMat = {};
  my.gPearl = new T3.SphereGeometry(.3, 10, 8); my.gSwirl = new T3.ConeGeometry(.42, .72, 8); my.gDrip = new T3.CylinderGeometry(.26, .26, 1, 8); my.gDot = new T3.CylinderGeometry(.075, .075, .4, 5); my.gFlame = new T3.SphereGeometry(.2, 8, 8).scale(1, 1.9, 1); my.flameMat = new T3.MeshBasicMaterial({ color: 0xffc040, toneMapped: false }); for (const k of [my.gPearl, my.gSwirl, my.gDrip, my.gDot, my.gFlame, my.flameMat]) k.userData.keep = true;
  my.cake = new T3.Group(); my.cake.position.copy(my.at); my.main = new T3.Group(); my.slice = new T3.Group(); my.cake.add(my.main, my.slice); R.root.add(my.cake);
  const pad = new T3.Mesh(new T3.CylinderGeometry(RAD[0] + .4, RAD[0] + .4, TH * 3 + 2, 16), new T3.MeshBasicMaterial({ visible: false })); pad.position.set(my.at.x, my.at.y + TH * 1.5 + 1, my.at.z); R.root.add(pad);
  my.pad = R.hot(pad, { name: '', free: true, pad: 1, drag: { y: my.at.y + TH, start: (h, p, e) => place(e) } });
  my.j = R.person('j', { at: R.at('j'), h: 17, state: { dir: 1 } }); my.f = R.person('f', { at: R.at('f'), h: 17, state: { dir: -1 } }); my.key = R.sun.intensity; my.fill = R.hemi.intensity;
  rebuild();
}
function frame3(dt) {
  const R = R3, my = R.my, t = G.time, still = G.RM ? 0 : 1; C.cheer = Math.max(0, C.cheer - dt);
  C.dim = lerp(C.dim, C.lit ? 1 : 0, 1 - Math.exp(-dt * 4)); R.sun.intensity = my.key * (1 - .72 * C.dim); R.hemi.intensity = my.fill * (1 - .6 * C.dim);
  if (C.lit) for (const f of my.flames) { f.scale.setScalar(1 + .16 * Math.sin(t * 14 + f.id) * still); if (!G.RM && Math.random() < dt * 5) R.fx.spawn('flame', f.getWorldPosition(my.v), { s: .4 }); }
  if (C.cutting) { C.cut = Math.min(1, C.cut + dt * .7); const u = sm(clamp(C.cut / .35, 0, 1)), w = sm(clamp((C.cut - .35) / .65, 0, 1)), mid = (W0 + W1) / 2, ox = my.plate.x - my.at.x, oz = my.plate.z - my.at.z, top = C.tiers * TH;
    my.slice.position.set(Math.sin(mid) * 4.4 * u * (1 - w) + (ox - Math.sin(mid) * RAD[0] * .5) * w, (my.plate.y - my.at.y) * w + Math.sin(w * Math.PI) * 2.4 + top * .0, Math.cos(mid) * 4.4 * u * (1 - w) + (oz - Math.cos(mid) * RAD[0] * .5) * w); my.slice.rotation.y = w * -.5;
    if (C.endT > 0) { C.endT -= dt; if (C.endT <= 0) { C.cheer = 2; U.end.root.hidden = false; U.end.again.focus(); [659, 784, 988, 1319].forEach((f, i) => tone(f, .22, 'sine', .06, i * .1)); } } }
  else { my.slice.position.set(0, 0, 0); my.slice.rotation.y = 0; }
  my.pad.on = !C.cutting && !C.lit; my.j.state.cheer = my.f.state.cheer = C.cheer > 0; R.frame(dt);
}
function layout() { if (R3) U.inset(R3); }
function frame(dt) { if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffe9ef'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('cake')) open3(); return; } frame3(Math.min(dt, .05)); }
function open3() { R3 = G.room3 ? G.room3.open('cake', 'A bakery counter with a cake on a turntable. Tap the cake to put toppings on it; the bowls of frosting and jars of sprinkles can be tapped too.') : null; if (R3) { set3(); layout(); } setStep(); }
function build() {
  U = G.room3.ui('ck', { tabs: [['cake', 'Cake'], ['frost', 'Frosting'], ['top', 'Toppings']], foot: [['light', 'Light the candles'], ['blow', 'Blow them out'], ['cut', 'Cut a slice'], ['again', 'Start again', true]], end: [['again', 'Bake another'], ['back', 'Back to the map', true]] });
  U.end.h.textContent = 'A slice each'; U.end.p.textContent = 'It looks too good to eat. Almost.';
  U.fill = tab => {
    if (tab === 'cake') { let row = U.head('Tiers'); ['One', 'Two', 'Three'].forEach((n, i) => U.chip(row, n, null, C.tiers === i + 1, () => change(() => { C.tiers = i + 1; C.tops = C.tops.filter(t => t.y <= C.tiers * TH); C.dots = C.dots.filter(t => t.y <= C.tiers * TH); })));
      row = U.head('Sponge'); SPONGE.forEach(([n, c], i) => U.chip(row, n, c, C.sponge === i, () => change(() => { C.sponge = i; }))); }
    else if (tab === 'frost') { let row = U.head('Frosting'); FROST.forEach(([n, c], i) => U.chip(row, n, c, C.frost === i, () => change(() => { C.frost = i; })));
      row = U.head('Trim'); [['none', 'Plain'], ['pearls', 'Pearls'], ['swirls', 'Swirls'], ['drip', 'Drip']].forEach(([k, n]) => U.chip(row, n, null, C.trim === k, () => change(() => { C.trim = k; })));
      if (C.trim === 'drip') { row = U.head('Drip'); DRIP.forEach(([n, c], i) => U.chip(row, n, c, C.drip === i, () => change(() => { C.drip = i; }))); } }
    else { let row = U.head('Sprinkles'); MIX.forEach(([n, cs], i) => U.chip(row, n, cs[0], C.tool === 'mix' + i, () => { C.tool = 'mix' + i; tone(784, .08, 'sine', .05); U.render(); }));
      row = U.head('On top'); TOPS.forEach(([k, n]) => U.chip(row, n, null, C.tool === k, () => { C.tool = k; tone(784, .08, 'sine', .05); U.render(); })); U.note('Pick one, then tap the cake wherever you want it.');
      row = U.head('Too much?'); U.chip(row, 'Clear the toppings', null, null, () => change(() => { C.tops = []; C.dots = []; C.lit = false; })); }
    setStep(); };
  U.btn.light.addEventListener('click', light); U.btn.blow.addEventListener('click', blow); U.btn.cut.addEventListener('click', cut); U.btn.again.addEventListener('click', again); U.end.again.addEventListener('click', again); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.cake = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); if (C.cutting && C.endT <= 0) U.end.root.hidden = false; },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.sun.intensity = R3.my.key || R3.sun.intensity; R3.hemi.intensity = R3.my.fill || R3.hemi.intensity; R3.close(); R3 = null; } },
  debug: { C, light, blow, cut, again, change, get R3() { return R3; }, get U() { return U; }, put(kind, x, z, tier) { const i = tier == null ? C.tiers - 1 : tier; if (kind.slice(0, 3) === 'mix') { for (let k = 0; k < 14; k++) C.dots.push({ x: x + Math.random() - .5, y: (i + 1) * TH, z: z + Math.random() - .5, r: Math.random() * 3, c: MIX[+kind[3]][1][k % 5] }); } else C.tops.push({ kind, x, y: (i + 1) * TH, z, r: Math.random() * TAU }); rebuild(); setStep(); } }
};
})();
