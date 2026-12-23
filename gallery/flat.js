/* The apartment: an empty flat to furnish and live in.
   Bring furniture in from the panel, drag it across the floor, turn it, paint the walls; then send the two of them to eat,
   rest, play or sit and talk, and watch four small meters fill. The layout is remembered on this device.
   The room and every piece of furniture are modelled in world/rooms/flat.py. A 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, TAU, tone } = G, HW = 33, HD = 22;
/* id, name, what it is for, where it goes when the flat is furnished for her [x, towards the viewer, turn], how much room it takes */
const ITEMS = [['sofa', 'Sofa', 'chat', [-6, -17.4, 0], 8], ['bed', 'Bed', 'rest', [-25.6, -9, 0], 9], ['dining', 'Table for two', 'eat', [16, 7, 0], 8], ['fridge', 'Fridge', 'eat', [27.6, -17.6, 0], 4.4], ['shelf', 'Bookshelf', 'fun', [13.6, -19.2, 0], 6.6], ['tv', 'Television', 'fun', [-29, 11, Math.PI / 2], 7],
  ['player', 'Record player', 'fun', [28.6, 5.4, -Math.PI / 2], 4.6], ['chair', 'Armchair', 'chat', [-13, 12.5, -Math.PI / 2 - .5], 4.6], ['rug', 'Rug', '', [-14, 1.5, 0], 9], ['lamp', 'Lamp', '', [5.6, -19, 0], 2.6], ['plant', 'Plants', '', [28.6, 15.6, 0], 3.4], ['cat', 'The cat', 'fun', [-3.5, 9, 0], 3.6]];
const BY = Object.fromEntries(ITEMS.map(q => [q[0], q])), NEEDS = [['eat', 'Fed', 'Have something to eat'], ['rest', 'Rested', 'Have a rest'], ['fun', 'Fun', 'Have some fun'], ['chat', 'Company', 'Sit and talk']];
const WALLS = [['Cream', '#f3e9d7'], ['Blush', '#f6d6d6'], ['Sage', '#d4e2cc'], ['Sky', '#d2e6f2'], ['Butter', '#f6ecb8'], ['Lilac', '#e2d8f0']], FLOORS = [['Oak', '#c9a06a'], ['Walnut', '#8a5c38'], ['Ash', '#e0d2ba'], ['Rosewood', '#b8786a']];
let U = null, R3 = null, active = false, sel = null, act = null, idle = 3;
const S = { on: {}, wall: 0, floor: 0 }, M = { eat: .35, rest: .35, fun: .35, chat: .35 };
try { const q = JSON.parse(localStorage.getItem('jg.flat') || 'null'); if (q && q.on) { for (const id in q.on) if (BY[id] && Array.isArray(q.on[id])) S.on[id] = q.on[id].slice(0, 3).map(Number); S.wall = clamp(q.wall | 0, 0, WALLS.length - 1); S.floor = clamp(q.floor | 0, 0, FLOORS.length - 1); } } catch (e) { /* a private window, or nothing saved: start empty */ }
const save = () => { try { localStorage.setItem('jg.flat', JSON.stringify(S)); } catch (e) { /* not being able to save is fine */ } };

const count = () => Object.keys(S.on).length;
function setStep() { const cosy = NEEDS.every(n => M[n[0]] > .6); U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'Unlocking the door…' : 'This game needs 3D, which is not available here.') : act ? (act.stage === 'go' ? 'On their way.' : NEEDS.find(n => n[0] === act.need)[2] + '.') : !count() ? 'An empty flat. Bring some furniture in.' : cosy ? 'Home.' : 'Drag things to move them. Tap one to turn it or use it.'; }
function paint() { if (!R3) return; const T3 = R3.T3; for (const m of R3.mats) { const c = m.name === 'stucco_f3e9d7' ? WALLS[S.wall][1] : m.name === 'plank_c9a06a' ? FLOORS[S.floor][1] : null; if (c) { m.color.set(c).convertSRGBToLinear(); m.userData.c0 = m.color.clone(); } } }
function place(id, at) { S.on[id] = (at || BY[id][3]).slice(); sync(); save(); tone(660, .08, 'sine', .05); tone(880, .12, 'sine', .04, .07); if (R3 && !G.RM) R3.fx.burst('spark', R3.world([S.on[id][0], 4, S.on[id][1]]), 10, .5); }
function away(id) { delete S.on[id]; if (sel === id) sel = null; if (act && act.id === id) act = null; sync(); save(); tone(330, .1, 'sine', .04); }
function sync() { if (R3) for (const [id] of ITEMS) { const o = R3.named[id], q = S.on[id]; o.visible = !!q; if (q) { o.position.set(q[0], 0, q[1]); o.rotation.y = q[2]; } } if (U) { U.render(); setStep(); } }
function select(id) { sel = sel === id ? null : id; tone(784, .06, 'sine', .04); U.tab = 'home'; U.render(); }
function turn(id) { S.on[id][2] = (S.on[id][2] + Math.PI / 4) % TAU; sync(); save(); tone(700, .06, 'sine', .04); }
/* send the two of them to something that answers a need (the one selected if it does, otherwise whichever is in the flat) */
function use(need, id) { id = id && S.on[id] ? id : (ITEMS.find(q => q[2] === need && S.on[q[0]]) || [])[0]; if (!id || !R3) { tone(180, .1, 'square', .03); return; } act = { id, need, stage: 'go', t: 0, tick: 0 }; tone(587, .1, 'sine', .05); setStep(); }

function set3() {
  const R = R3, my = R.my, T3 = R.T3; R.miss = () => { if (sel) { sel = null; U.render(); } };
  if (my.made) { paint(); sync(); return; } my.made = true; my.v = new T3.Vector3(); my.key = R.sun.intensity;
  for (const [id, name, , , rad] of ITEMS) { const o = R.named[id]; let off = null;
    R.hot(o, { name: id, tip: name, free: true, pad: 1.04, tap: () => select(id), drag: { y: 0, start: (h, p) => { off = p ? [p.x - o.position.x, p.z - o.position.z] : null; }, move: (h, p) => { if (!off || !S.on[id]) return; const q = S.on[id]; q[0] = clamp(p.x - off[0], -HW + rad, HW - rad); q[1] = clamp(p.z - off[1], -HD + rad * .6, HD - 2); o.position.set(q[0], 0, q[1]); }, end: () => { if (off) save(); off = null; } } }); }
  my.ring = new T3.Mesh(new T3.RingGeometry(.92, 1, 40).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: 0xf2b45c, transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); my.ring.renderOrder = 2; R.root.add(my.ring);
  my.who = ['j', 'f'].map((w, i) => { const a = R.person(w, { at: R.at(w), h: 17, state: { dir: i ? -1 : 1 } }); a.x = a.mesh.position.x; a.z = a.mesh.position.z; a.gx = a.x; a.gz = a.z; return a; });
  paint(); sync();
}
function walk(a, dt) { const dx = a.gx - a.x, dz = a.gz - a.z, d = Math.hypot(dx, dz), still = G.RM ? 0 : 1; if (d > .25) { const st = Math.min(d, 11 * dt); a.x += dx / d * st; a.z += dz / d * st; if (Math.abs(dx) > .2) a.state.dir = dx > 0 ? 1 : -1; a.state.walk = lerp(a.state.walk, 1, .3); a.state.phase += dt * 10 * still; } else a.state.walk = lerp(a.state.walk, 0, .3); a.mesh.position.set(a.x, 0, a.z); return d <= .25; }
function frame3(dt) {
  const R = R3, my = R.my, t = G.time, [J, F] = my.who; let dim = 0, cheer = false;
  for (const k in M) M[k] = Math.max(0, M[k] - dt * .004);
  if (act && !S.on[act.id]) act = null;
  if (act) { const q = S.on[act.id], rad = BY[act.id][4], c = Math.cos(q[2]), s = Math.sin(q[2]), side = (sx, f) => [clamp(q[0] + c * sx + s * f, -HW + 2, HW - 2), clamp(q[1] - s * sx + c * f, -HD + 3, HD - 1)]; act.t += dt;
    [J.gx, J.gz] = side(-4.4, rad * .62 + 1.6); [F.gx, F.gz] = side(4.4, rad * .62 + 1.6); const there = walk(J, dt) & walk(F, dt);
    if (act.stage === 'go' && (there || act.t > 7)) { act.stage = 'do'; act.t = 0; if (act.need === 'fun' && act.id === 'player') [392, 494, 587, 494, 659, 587, 784, 659].forEach((f, i) => tone(f, .2, 'triangle', .05, i * .2)); else if (act.need === 'eat') [880, 1175].forEach((f, i) => tone(f, .08, 'sine', .04, i * .12)); setStep(); }
    if (act.stage === 'do') { M[act.need] = Math.min(1, M[act.need] + dt * .22); J.state.dir = 1; F.state.dir = -1; act.tick -= dt; const top = R.world(my.v.set(q[0], 9, q[1])).clone();
      if (act.need === 'rest') { dim = 1; if (act.tick <= 0) { act.tick = .9; if (!G.RM) { R.say(J, 'z', 1.3, 'zz'); R.say(F, 'z', 1.3, 'zz'); } } }
      else if (act.tick <= 0 && !G.RM) { act.tick = .5; if (act.need === 'eat') R.fx.burst('steam', top, 3, .2); else if (act.need === 'chat') { R.fx.burst('heart', R.world(my.v.set((J.x + F.x) / 2, 17, (J.z + F.z) / 2)), 1, .2); R.say(Math.random() < .5 ? J : F, '…', 1); } else R.fx.burst(act.id === 'player' ? 'note' : act.id === 'cat' ? 'heart' : 'spark', top, 2, .5); }
      cheer = act.need === 'fun' && act.id === 'player' && Math.sin(t * 6) > 0;
      if (act.t > 4) { act = null; idle = 2; U.render(); setStep(); [659, 784].forEach((f, i) => tone(f, .14, 'sine', .05, i * .1)); } } }
  else { idle -= dt; if (idle <= 0) { idle = 4 + Math.random() * 5; for (const a of my.who) { a.gx = (Math.random() * 2 - 1) * (HW - 6); a.gz = lerp(-4, HD - 3, Math.random()); } } walk(J, dt); walk(F, dt); }
  J.state.cheer = F.state.cheer = cheer; R.sun.intensity = lerp(R.sun.intensity, my.key * (1 - .7 * dim), 1 - Math.exp(-dt * 3));
  const q = sel && S.on[sel]; my.ring.visible = !!q; if (q) { my.ring.position.set(q[0], .3, q[1]); my.ring.scale.setScalar(BY[sel][4] * (1 + .03 * Math.sin(t * 5))); }
  if (U.tab === 'live') for (const [k] of NEEDS) { const b = U.bars && U.bars[k]; if (b) b.style.width = Math.round(M[k] * 100) + '%'; }
  R.frame(dt);
}
function layout() { if (R3) { const [l, t, r, b] = U.free(); R3.inset = { l, t, r: G.W - r, b: G.H - b }; R3.size(); } }
function frame(dt) { if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f6ead8'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('flat')) open3(); return; } frame3(Math.min(dt, .05)); }
function open3() { R3 = G.room3 ? G.room3.open('flat', 'An apartment to furnish. Furniture can be dragged across the floor; tap a piece to turn it or use it.') : null; if (R3) { set3(); layout(); } setStep(); }
function build() {
  U = G.stage.ui('fl', { tabs: [['home', 'Furnish'], ['paint', 'Paint'], ['live', 'Live in it']], foot: [['all', 'Furnish it for me'], ['none', 'Empty the flat', true]], end: [] });
  U.fill = tab => {
    if (tab === 'home') { let row = U.head('Bring in'); for (const [id, name] of ITEMS) U.chip(row, name, null, !!S.on[id], () => (S.on[id] ? away(id) : (place(id), sel = id, U.render())));
      if (sel && S.on[sel]) { row = U.head(BY[sel][1]); U.chip(row, 'Turn it', null, null, () => turn(sel)); if (BY[sel][2]) U.chip(row, NEEDS.find(n => n[0] === BY[sel][2])[2], null, null, () => use(BY[sel][2], sel)); U.chip(row, 'Put it away', null, null, () => away(sel)); }
      U.note(count() ? 'Drag a piece across the floor to move it. Tap it to choose it.' : 'Tap a piece to bring it in, then drag it where you want it.'); }
    else if (tab === 'paint') { let row = U.head('Walls'); WALLS.forEach(([n, c], i) => U.chip(row, n, c, S.wall === i, () => { S.wall = i; paint(); save(); tone(784, .08, 'sine', .05); U.render(); }));
      row = U.head('Floor'); FLOORS.forEach(([n, c], i) => U.chip(row, n, c, S.floor === i, () => { S.floor = i; paint(); save(); tone(784, .08, 'sine', .05); U.render(); })); }
    else { const h = document.createElement('h3'); h.textContent = 'How they are'; U.body.append(h); U.bars = {};
      for (const [k, name] of NEEDS) { const r = document.createElement('div'), i = document.createElement('i'), b = document.createElement('b'); r.className = 'g3meter'; r.append(name, i); i.append(b); b.style.width = Math.round(M[k] * 100) + '%'; U.bars[k] = b; U.body.append(r); }
      const row = U.head('Send them to'); for (const [k, , label] of NEEDS) { const b = U.chip(row, label, null, null, () => use(k)); b.disabled = !ITEMS.some(q => q[2] === k && S.on[q[0]]) || !!act; if (b.disabled) b.style.opacity = .45; }
      if (!ITEMS.some(q => q[2] && S.on[q[0]])) U.note('Nothing to do yet: bring in a sofa, a bed, a table or the record player first.'); }
  };
  U.btn.all.addEventListener('click', () => { for (const [id, , , at] of ITEMS) S.on[id] = at.slice(); sel = null; sync(); save(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'sine', .05, i * .08)); });
  U.btn.none.addEventListener('click', () => { S.on = {}; sel = null; act = null; sync(); save(); tone(262, .14, 'sine', .05); });
}
G.scenes.flat = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } sel = null; act = null; U.show(); open3(); },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.sun.intensity = R3.my.key || R3.sun.intensity; R3.close(); R3 = null; } },
  debug: { S, M, place, away, use, turn, get R3() { return R3; }, get act() { return act; } }
};
})();
