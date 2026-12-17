/* Five minutes at the library, then Arts and Crafts.
   Three sets, one after the other, each a model of its own (world/rooms/lib*.py):
     the library   Butler's reading room or the library in Uris: the two of them at a table with their laptops open, the clock
                   on the wall going from five to five to five o'clock in five seconds, and then they pack up and leave;
     the campus    a small model of it from the air, at dusk: they walk from the library along College Walk and out of the
                   gate on Amsterdam Avenue, the lamps coming on as they go;
     the parlor    Arts and Crafts: choose a beer for each of them from the taps, hold to pour it, carry the glasses to the
                   table, and cheers.
   Nothing to win. A 3D-only place. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, tone } = G, TAU = Math.PI * 2, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LIBS = {
  butler: { room: 'libb', name: 'Butler Library', where: 'Butler Library · the reading room', tune: 'lib', label: 'The reading room of Butler Library late on an afternoon: long oak tables under green lamps, three arched windows with the sun coming through, books to the ceiling. Jana and Meher sit across the middle table from each other with their laptops open.' },
  uris: { room: 'libu', name: 'Uris', where: 'Uris Hall · the library', tune: 'lib_u', label: 'The library in Uris Hall late on an afternoon: white tables and bright chairs by a wall of glass, the black steel Curl and the dome of Low Library outside. Jana and Meher sit across a table from each other with their laptops open.' } };
const ROOMS = { study: () => LIBS[lib].room, cross: () => 'libq', bar: () => 'libp' };
const LABEL = { cross: 'The Columbia campus as a small model seen from the air at dusk: Low Library and its dome, the lawns, Butler Library, College Walk with its lamps, and Amsterdam Avenue beyond the gate. Jana and Meher walk across it to Arts and Crafts.', bar: 'Arts and Crafts, the beer parlor on Amsterdam Avenue: a long wooden bar, a wall of taps under a chalkboard, pictures on the walls, a table for two. Jana and Meher choose a beer each.' };
const BEERS = [{ name: 'Pale ale', c: '#e8a838', head: '#fbf6e8' }, { name: 'Cherry sour', c: '#d8584e', head: '#fbe6e2' }, { name: 'Stout', c: '#33201a', head: '#e8cfa0' }, { name: 'Pilsner', c: '#f2d660', head: '#fffdf4' }];
const NAME = { j: 'Jana', f: 'Meher' };
let U = null, CH = null, FADE = null, R3 = null, T3 = null, active = false, lib = null, chap = 'choose', phase = '', T = 0, stepKey = '', pending = null, fade = 0, fadeTo = 0, hold = false, speed = 1, turn = 'j', said = {};
const WALK = { j: null, f: null };

function setStep(text) { if (U && text !== stepKey) { stepKey = text; U.step.textContent = text; } }
function once(key, fn) { if (said[key]) return; said[key] = 1; fn(); }
function line(who, text, secs) { const d = R3.my[who]; R3.say(d, text, secs || 2.3); d.state.expr = 'happy'; tone(who === 'j' ? 660 : 587, .05, 'sine', .018); }
function go(next) { pending = next; fadeTo = 1; if (G.room3) G.room3.want(ROOMS[next]()); }
function people(R, h, fit) { const my = R.my; for (const who of ['j', 'f']) if (!my[who]) my[who] = R.person(who, { at: [0, 0, 0], h, state: { outfit: who === 'f' ? fit : 'coat', bib: false } }); WALK.j = WALK.f = null; }
function reset(st, o) { Object.assign(st, { walk: 0, sit: 0, yaw: null, look: null, tuck: 0, expr: null, reach: {}, armL: null, armR: null, lean: null, run: false, dir: 1 }, o); }
function send(who, pts, v, done) { WALK[who] = { pts: pts.map(p => (p.isVector3 ? p : new T3.Vector3(p[0], 0, p[1]))), i: 0, v, done }; }
function walkers(dt) {                                                                                         /* whoever has somewhere to be, walks there, turned the way she is going */
  const my = R3.my; for (const who of ['j', 'f']) { const w = WALK[who], d = my[who], st = d.state; if (!w) { st.walk = lerp(st.walk || 0, 0, 1 - Math.exp(-dt * 10)); continue; }
    const p = d.mesh.position, q = w.pts[w.i], dx = q.x - p.x, dz = q.z - p.z, L = Math.hypot(dx, dz), s = w.v * dt * speed;
    if (L <= s) { p.x = q.x; p.z = q.z; if (++w.i >= w.pts.length) { WALK[who] = null; if (w.done) w.done(); } }
    else { p.x += dx / L * s; p.z += dz / L * s; st.yaw = clamp(Math.atan2(dx, dz), -2.25, 2.25); st.look = null; st.walk = 1; st.sit = 0; st.phase = (st.phase || 0) + s * 7 / d.o.h; } }
}
function view(key) {                                                                                            /* where the camera is asked to be: the whole room, or close on a part of it */
  const R = R3, my = R.my, tall = G.H > G.W * 1.05; my.viewKey = key;
  if (chap === 'study') { if (key === 'table') R.focus([my.table.x, my.table.y + 6.2, my.table.z], tall ? .34 : .6, 0, 1.3); else R.home(); }
  else if (chap === 'bar') { if (key === 'taps') R.focus([my.tapmid.x - (tall ? 7.5 : 5.5), my.tapmid.y - (tall ? 2 : 2.6), my.tapmid.z], tall ? .32 : .56, 0, 1.3); else if (key === 'table') R.focus([my.table.x, my.table.y + 3.6, my.table.z], tall ? .32 : .5, 0, 1.28); else R.home(); }
}

/* ------------------------------------------------------------------ the library */
function hands(who) { const my = R3.my, kb = my.kb[who], f = k => () => { const typing = phase === 'study' ? 1 : 0, t = G.time; return my.v[who + k].set(kb.x, kb.y + .15 + typing * .32 * Math.max(0, Math.sin(t * (11 + k * 2.3) + k * 2 + (who === 'f' ? 1 : 0))), kb.z + (k ? .95 : -.95)); }; return { L: f(0), R: f(1) }; }
function setStudy() {
  const R = R3, my = R.my; people(R, 16.6, 'run'); my.seat = { j: R.at('seat_j'), f: R.at('seat_f') }; my.kb = { j: R.at('kb_j'), f: R.at('kb_f') }; my.table = R.at('table'); my.door = R.at('door');
  my.v = my.v || { j0: new T3.Vector3(), j1: new T3.Vector3(), f0: new T3.Vector3(), f1: new T3.Vector3() }; my.lid = 1; my.up = false; my.out = 0; my.hand = R.named.hand_m; phase = 'in'; T = 0; said = {};
  for (const who of ['j', 'f']) { const s = my.seat[who], side = Math.sign(my.table.x - s.x); my[who].mesh.position.set(s.x, 0, s.z); reset(my[who].state, { sit: 1, seat: 4.25, tuck: .3, yaw: side * 1.14, look: [-side * .16, .3], lean: .1, reach: hands(who) }); my[who].side = side; }
  R.tap = name => { if (name === 'bell') { tone(1760, .7, 'sine', .05); tone(2637, .5, 'sine', .02); R.say(R.named.bell, 'ding', 1.2); if (phase !== 'pack') setTimeout(() => { if (R3 === R && chap === 'study') line('f', 'shh!', 1.6); }, 500); }
    else if (name === 'globe') { const m = R.mover('globe'); if (m) m.boost = 10; tone(392, .1, 'triangle', .03); }
    else if (name === 'printer') { for (let i = 0; i < 5; i++) tone(220 + (i % 2) * 40, .08, 'square', .012, i * .11); if (R.named.printer) R.say(R.named.printer, 'whirr', 1.2); } };
  R.miss = null; R.look = { bloom: .34, th: .82, vig: .3, ao: .6, aor: .34 }; view('room'); R.snap(); if (G.music) G.music.set(LIBS[lib].tune);
}
function leaveLibrary() { if (chap !== 'study' || phase !== 'done') return; phase = 'pack'; T = 0; tone(523, .12, 'sine', .05); tone(784, .2, 'sine', .04, .1); line('j', 'Arts and Crafts?', 2); view('room'); hud(); }
function upStudy(dt) {
  const my = R3.my, t = G.time; T += dt;
  if (phase === 'in' && T > 1.6) { phase = 'study'; T = 0; view('table'); line('j', 'ok. five minutes.', 2); }
  if (phase === 'study') { if (T > 2.4) once('a', () => line('f', 'focusing.', 1.8)); if (T > 3.9) once('b', () => line('j', 'is it five yet?', 1.6));
    if (T >= 5) { phase = 'done'; T = 0; tone(880, .16, 'sine', .05); tone(1175, .3, 'sine', .04, .14); line('f', 'five minutes!', 2.2); } }
  if (phase === 'done' && T > 1.4) once('c', () => line('j', 'so much done', 2));
  if (my.hand) my.hand.rotation.z = -TAU * (phase === 'in' ? 55 : phase === 'study' ? 55 + Math.min(5, T) : 60) / 60;
  for (const who of ['j', 'f']) { const st = my[who].state, side = my[who].side, k = who === 'j' ? 0 : 2; if (phase === 'in' || phase === 'study') st.look = [-side * .16 + Math.sin(t * .7 + k) * .1, .3 + .05 * Math.sin(t * 1.3 + k)]; else if (phase === 'done') { st.look = [-side * .5, 0]; st.reach = {}; st.lean = .04; } }
  if (phase === 'pack') { my.lid = Math.max(0, my.lid - dt * 2.6);
    if (T > .75 && !my.up) { my.up = true; once('d', () => line('f', 'obviously', 1.6)); const z = Math.max(my.seat.j.z, my.seat.f.z) + 10.5, dr = my.door;
      for (const who of ['j', 'f']) { const s = my.seat[who]; reset(my[who].state, { expr: 'happy' }); my[who].mesh.position.x = s.x - my[who].side * 2.2;
        const o = who === 'j' ? 0 : 1.7; send(who, [[s.x - my[who].side * 2.2, z + o], [dr.x + 5 + o, z + o], [dr.x + 5 + o, dr.z + 1.5], [dr.x + 1, dr.z]], 17, () => { my.out++; my[who].mesh.visible = false; }); } }
    if (my.out >= 2 || T > 9) { for (const who of ['j', 'f']) my[who].mesh.visible = true; go('cross'); phase = 'gone'; } }
  for (const n of ['lid_j', 'lid_f']) { const m = R3.mover(n); if (m) m.open = sm(my.lid, 0, 1); }
  walkers(dt);
}

/* ------------------------------------------------------------------ the way across the campus */
const DUSK = [{ top: '#7f9fd8', mid: '#f7c8a8', low: '#ffbe84', sun: '#ffc48a', key: 1.1, sky: '#ffe6cc', gnd: '#b89a84', fill: .62 }, { top: '#4a4f9a', mid: '#c8809a', low: '#f29c7e', sun: '#f0a27c', key: .7, sky: '#e4d2cc', gnd: '#94828a', fill: .62 }, { top: '#232a62', mid: '#4f4a8c', low: '#a8708e', sun: '#8f8ad0', key: .34, sky: '#9aa0dc', gnd: '#62607e', fill: .66 }];
function dusk(u) {
  const R = R3, my = R.my, C = G.k3.C, key = Math.round(u * 100); if (key === my.duskKey) return; my.duskKey = key; const i = u < .5 ? 0 : 1, k = u < .5 ? u * 2 : u * 2 - 1, a = DUSK[i], b = DUSK[i + 1], mix = n => '#' + my.c.copy(C(a[n])).lerp(my.c2.copy(C(b[n])), k).getHexString();
  { const g = my.sky.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, mix('top')); gr.addColorStop(.5, mix('mid')); gr.addColorStop(1, mix('low')); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); my.sky.tex.needsUpdate = true; }
  R.sun.color.copy(C(a.sun)).lerp(my.c2.copy(C(b.sun)), k); R.sun.intensity = lerp(a.key, b.key, k); R.hemi.color.copy(C(a.sky)).lerp(my.c2.copy(C(b.sky)), k); R.hemi.groundColor.copy(C(a.gnd)).lerp(my.c2.copy(C(b.gnd)), k); R.hemi.intensity = lerp(a.fill, b.fill, k);
  R.relight(sm(u, .12, .8)); R.look.bloom = lerp(.3, .58, sm(u, .2, .9));
}
function along(my, s) { const P = my.path, Ls = my.cum; s = clamp(s, 0, my.len); let i = 0; while (i < P.length - 2 && s > Ls[i + 1]) i++; const k = (s - Ls[i]) / Math.max(1e-6, Ls[i + 1] - Ls[i]); return my.q.copy(P[i]).lerp(P[i + 1], k); }
function setCross() {
  const R = R3, my = R.my, d = R.data, W = d.walk || {}; people(R, W.h || 8, 'coat'); my.path = (d.paths[lib] || d.paths.butler).map(p => new T3.Vector3(p[0], p[2] || 0, -p[1])); my.cum = [0]; for (let i = 1; i < my.path.length; i++) my.cum.push(my.cum[i - 1] + my.path[i].distanceTo(my.path[i - 1])); my.len = my.cum[my.cum.length - 1];
  my.s = 0; my.cams = (d.cams && (d.cams[lib] || d.cams.butler)) || [[0, -.24, 1], [1, -.24, 1]]; my.q = my.q || new T3.Vector3(); my.q2 = my.q2 || new T3.Vector3(); my.c = my.c || new T3.Color(); my.c2 = my.c2 || new T3.Color(); my.duskKey = -1; my.sunX = null; phase = 'walk'; T = 0; said = {}; speed = 1;
  for (const who of ['j', 'f']) { reset(my[who].state, { walk: 1 }); my[who].mesh.visible = true; }
  R.tap = null; R.miss = () => hurry(); if (G.music) G.music.set('lib_q');
  if (!my.made) { my.made = true; const c = document.createElement('canvas'); c.width = 4; c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; my.sky = { c, g: c.getContext('2d'), tex }; R.scene.background = tex;
    const sh = R.sun.shadow, hs = 9; sh.camera.left = -hs; sh.camera.right = hs; sh.camera.top = hs; sh.camera.bottom = -hs; sh.camera.near = 1; sh.camera.far = 160; sh.camera.updateProjectionMatrix(); my.from = new T3.Vector3().fromArray(d.light.from || [-.42, .6, .7]).normalize().multiplyScalar(60);
    R.camera.far = 520; R.look = { bloom: .3, th: .86, vig: .22, ao: .6, aor: .34 }; }
  R.home(); my.d0 = null; dusk(0); upCross(0); R.snap();
}
function hurry() { if (chap !== 'cross') return; speed = speed > 1 ? 1 : 2; tone(speed > 1 ? 784 : 523, .08, 'sine', .04); hud(); }
function upCross(dt) {
  const R = R3, my = R.my, tall = G.H > G.W * 1.05, v = 13 * speed; T += dt; if (phase === 'walk') my.s += v * dt; const u = clamp(my.s / my.len, 0, 1);
  for (const who of ['j', 'f']) { const lag = who === 'j' ? 0 : 5.4, s = my.s - lag, p = along(my, s), d = my[who], st = d.state; my.q2.copy(along(my, s + 1.6)); const p0 = along(my, s - 1.6), hx = my.q2.x - p0.x, hz = my.q2.z - p0.z, L = Math.hypot(hx, hz) || 1; p.copy(along(my, s));
    d.mesh.position.set(p.x + (who === 'f' ? hz / L * 1.9 : 0), p.y, p.z - (who === 'f' ? hx / L * 1.9 : 0)); { const th = R.cam.th, rel = Math.atan2(hx, hz) - th, w = Math.atan2(Math.sin(rel), Math.cos(rel)); st.yaw = th + clamp(w, -2.3, 2.3); } st.walk = phase === 'walk' ? 1 : 0; st.phase = (st.phase || 0) + (phase === 'walk' ? v * dt * 7 / d.o.h : 0); if (s >= my.len - .5) d.mesh.visible = false; }
  if (u > .1) once('a', () => line('j', 'so productive', 2.2)); if (u > .17) once('b', () => line('f', 'exhausting, honestly', 2.2)); if (u > .46) once('c', () => line('f', 'look at the lights', 2.2)); if (u > .53) once('d', () => line('j', 'ok, that is pretty', 2.2)); if (u > .8) once('e', () => line('j', 'I can smell the fries', 2.2)); if (u > .87) once('f', () => line('f', 'walk faster', 2));
  if (phase === 'walk' && my.s >= my.len + 5.4) { phase = 'gone'; tone(659, .12, 'sine', .05); tone(880, .3, 'sine', .04, .12); go('bar'); }
  const j = my.j.mesh.position; R.goal.t.copy(R.world([j.x, j.y + 5, j.z])); if (my.d0 == null) my.d0 = R.goal.d;
  { const K = my.cams; let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sm(u, a[0], b[0]); my.th = lerp(a[1], b[1], k); R.goal.th = my.th; if (a[3] != null && b[3] != null) R.goal.ph = lerp(a[3], b[3], k) + (tall ? -.06 : 0); R.goal.d = my.d0 * (tall ? .44 : 1) * lerp(a[2], b[2], k); R.zoomed = true; }
  dusk(lerp(.08, 1, u));
  { const sx = Math.round(R.cam.t.x * 2) / 2, sz = Math.round(R.cam.t.z * 2) / 2, key = sx + ',' + sz; if (key !== my.sunX) { my.sunX = key; R.sun.target.position.set(sx, G.k3.GROUND, sz); R.sun.position.copy(R.sun.target.position).add(my.from); R.sun.target.updateMatrixWorld(); } }
}

/* ------------------------------------------------------------------ the parlor */
function pint(R, beer) {                                                                                       /* a glass, what is in it, and its head */
  const C = G.k3.C, g = new T3.Group(), mat = c => R.paint('plain_' + c.slice(1)), prof = [[0, 0], [.5, 0], [.53, .12], [.62, 2.5]].map(p => new T3.Vector2(p[0], p[1]));
  const glass = new T3.Mesh(new T3.LatheGeometry(prof, 16), new T3.MeshStandardMaterial({ color: C('#eef6f8'), transparent: true, opacity: .2, roughness: .1, depthWrite: false, side: T3.DoubleSide })); glass.renderOrder = 4;
  const liq = new T3.Mesh(new T3.CylinderGeometry(.52, .47, 1, 16).translate(0, .5, 0), new T3.MeshStandardMaterial({ color: C(beer.c).multiplyScalar(.5), emissive: C(beer.c), emissiveIntensity: .3, roughness: .35 })), head = new T3.Mesh(new T3.CylinderGeometry(.56, .53, 1, 16).translate(0, .5, 0), mat(beer.head)), top = new T3.Mesh(new T3.SphereGeometry(.56, 12, 6, 0, TAU, 0, Math.PI / 2), mat(beer.head));
  liq.position.y = .1; g.add(liq, head, top, glass); g.scale.setScalar(1.45); liq.castShadow = true;
  const P = { g, beer, fill: 0, set(f) { P.fill = f; const h = 2.3 * Math.min(1, f) * .88, fo = sm(f, .12, .5) * .34 + Math.max(0, f - 1) * 1.6; liq.scale.y = Math.max(.001, h); liq.visible = f > .01; head.visible = top.visible = f > .06; head.position.y = .1 + h; head.scale.y = Math.max(.001, fo); top.position.y = .1 + h + fo; top.scale.set(1, .32 + Math.max(0, f - 1) * 1.2, 1); } }; P.set(0); return P;
}
function setBar() {
  const R = R3, my = R.my; people(R, 16.6, 'run'); for (const k of ['door', 'bar_j', 'bar_f', 'serve_j', 'serve_f', 'seat_j', 'seat_f', 'table', 'tj', 'tf', 'fries']) my[k] = R.at(k); my.taps = BEERS.map((b, i) => R.at('tap_' + i)); my.tapmid = my.taps[1].clone().lerp(my.taps[2], .5);
  if (my.glass) for (const w of ['j', 'f']) if (my.glass[w]) R.root.remove(my.glass[w].g); my.glass = { j: null, f: null }; my.sat = 0; my.cheer = -1; my.pick = { j: -1, f: -1 }; my.pull = 0; my.v = my.v || new T3.Vector3(); my.v2 = my.v2 || new T3.Vector3(); phase = 'enter'; T = 0; said = {}; turn = 'j'; hold = false; speed = 1;
  if (!my.made) { my.made = true; const C = G.k3.C;
    my.stream = new T3.Mesh(new T3.CylinderGeometry(.09, .07, 1, 8).translate(0, -.5, 0), new T3.MeshStandardMaterial({ color: C('#e8a838'), roughness: .3 })); my.stream.visible = false; R.root.add(my.stream);
    const fr = my.fr = new T3.Group(), mat = c => R.paint('plain_' + c.slice(1)), bowl = new T3.Mesh(new T3.LatheGeometry([[0, 0], [.9, 0], [1.5, 1.3], [1.42, 1.3], [.85, .12], [0, .12]].map(p => new T3.Vector2(p[0], p[1])), 14), mat('#fbfaf4')); fr.add(bowl);
    const paper = new T3.Mesh(new T3.ConeGeometry(1.6, 1.5, 6, 1, true).rotateX(Math.PI), mat('#f4e6c8')); paper.position.y = 1.0; fr.add(paper);
    for (let i = 0; i < 22; i++) { const f = new T3.Mesh(new T3.BoxGeometry(.2, 1.9 + (i % 3) * .3, .2), mat(i % 4 ? '#e8b84a' : '#d99a36')), a = i * 2.4, r = .25 + (i % 5) * .2; f.position.set(Math.cos(a) * r, 1.5 + (i % 4) * .12, Math.sin(a) * r); f.rotation.set(Math.sin(i * 1.7) * .35, i, Math.cos(i * 2.3) * .35); fr.add(f); }
    const dip = new T3.Mesh(new T3.CylinderGeometry(.5, .4, .5, 10), mat('#fbfaf4')), red = new T3.Mesh(new T3.CylinderGeometry(.42, .42, .06, 10), mat('#c8322a')); dip.position.set(2.2, .25, .5); red.position.set(2.2, .5, .5); fr.add(dip, red); fr.traverse(o => { if (o.isMesh) o.castShadow = true; }); fr.scale.setScalar(1.25); R.root.add(fr);
    my.glow = new T3.PointLight(C('#ffc890'), .9, 16, 1.4); R.scene.add(my.glow); }
  my.fr.visible = false; my.fr.position.copy(my.fries); my.glow.position.copy(R.world([my.table.x, my.table.y + 9, my.table.z + 5]));
  for (const who of ['j', 'f']) { const lag = who === 'j' ? 0 : 6; reset(my[who].state, { expr: 'happy' }); my[who].mesh.visible = true; my[who].mesh.position.set(my.door.x - lag * .3, 0, my.door.z + lag * .5); const s = my['bar_' + who];
    send(who, [[my.door.x + 7, my.door.z + 3 + lag * .3], [s.x, s.z + 3], [s.x, s.z]], 16, () => { Object.assign(my[who].state, { yaw: null, dir: 1, look: [.35, -.12] }); if (who === 'f') { phase = 'pick'; T = 0; view('taps'); hud(); } }); }
  R.tap = name => { const m = /^tap_(\d)$/.exec(name); if (m && phase === 'pick') choose(+m[1]); else if (name === 'cat') { tone(880, .1, 'sine', .03, 0, 300); R.say(R.named.cat, 'mrrp', 1.2); } };
  R.miss = () => { if (phase === 'sit' && my.cheer < 0 && T > 1.2) cheers(); };
  R.look = { bloom: .42, th: .8, vig: .34, ao: .6, aor: .34 }; view('room'); R.snap(); if (G.music) G.music.set('lib_p');
}
function choose(i) { if (chap !== 'bar' || phase !== 'pick') return; const R = R3, my = R.my, P = my.glass[turn] = pint(R, BEERS[i]); my.pick[turn] = i; P.g.position.copy(my.taps[i]).y -= 4.6; R.root.add(P.g); my.stream.material.color.copy(G.k3.C(BEERS[i].c)); phase = 'pour'; T = 0; my.poured = 0; tone(587, .1, 'sine', .05); line(turn, BEERS[i].name.toLowerCase() + ', please', 1.8); hud(); }
function press(on) { if (chap !== 'bar' || phase !== 'pour') { hold = false; return; } const my = R3.my, P = my.glass[turn]; if (on) { hold = true; return; } if (!hold) return; hold = false; settle(P.fill < .6 ? 'more' : P.fill >= .84 ? 'good' : 'ok'); }
function settle(how) {
  const my = R3.my; hold = false; if (how === 'more') { setStep('A little more than that. Hold again.'); stepKey = ''; return; }
  tone(784, .12, 'triangle', .05); tone(1047, .2, 'sine', .04, .1); my.note = how === 'good' ? 'A perfect pour.' : how === 'over' ? 'A little over. It still counts.' : 'Close enough.'; if (how === 'over') line(turn, 'oops', 1.4); phase = 'slide'; T = 0; hud();
}
function cheers() { const my = R3.my; if (phase !== 'sit' || my.cheer >= 0) return; my.cheer = 0; line('j', 'cheers', 1.8); hud(); }
function upBar(dt) {
  const R = R3, my = R.my, t = G.time; T += dt; walkers(dt);
  my.pull = lerp(my.pull, hold ? 1 : 0, 1 - Math.exp(-dt * 14)); for (let i = 0; i < BEERS.length; i++) { const m = R.mover('tap_' + i); if (m) m.open = i === my.pick[turn] && (phase === 'pour') ? my.pull : 0; }
  if (phase === 'pick') { for (const who of ['j', 'f']) my[who].state.look = [.42, -.14 + .04 * Math.sin(t + (who === 'j' ? 0 : 2))]; }
  if (phase === 'pour') { const P = my.glass[turn], tp = my.taps[my.pick[turn]];
    if (hold) { P.set(P.fill + dt * .46); my.poured += dt; if (((my.poured * 9) | 0) !== (((my.poured - dt) * 9) | 0)) tone(190 + P.fill * 420, .07, 'sine', .014); if (P.fill > 1 && R.fx) R.fx.burst('bubble', R.world([P.g.position.x, P.g.position.y + 4.2, P.g.position.z]), 1, .12); if (P.fill >= 1.1) settle('over'); }
    const top = P.g.position.y + (.1 + 2.3 * Math.min(1, P.fill) * .88) * 1.45; my.stream.visible = hold; my.stream.position.set(tp.x, tp.y, tp.z); my.stream.scale.set(1, Math.max(.05, tp.y - top), 1); }
  else my.stream.visible = false;
  if (phase === 'slide') { const P = my.glass[turn], to = my['serve_' + turn], k = sm(T, .15, .95); if (!my.from0 || my.fromWho !== turn) { my.from0 = P.g.position.clone(); my.fromWho = turn; } P.g.position.lerpVectors(my.from0, to, k); P.g.position.y += Math.sin(k * Math.PI) * 1.2;
    if (T > 1.15) { my[turn].state.reach = { R: () => my.v.copy(my.glass.j.g.position).setY(my.glass.j.g.position.y + 2) }; if (turn === 'f') my.f.state.reach = { R: () => my.v2.copy(my.glass.f.g.position).setY(my.glass.f.g.position.y + 2) };
      if (turn === 'j') { turn = 'f'; phase = 'pick'; T = 0; } else { phase = 'carry'; T = 0; view('room'); line('f', 'table?', 1.6); } hud(); } }
  if (phase === 'carry') {
    if (T > .9) once('go', () => { for (const who of ['j', 'f']) { const s = my['seat_' + who], lag = who === 'j' ? 0 : 1; Object.assign(my[who].state, { reach: {}, look: null, armR: [-.75, .14, -1.5, 0] }); my[who].carry = true;
      send(who, [[my['bar_' + who].x, my['bar_' + who].z + 6 + lag * 2], [s.x - Math.sign(my.table.x - s.x) * 2.5, s.z + 7 + lag], [s.x, s.z]], 15, () => { const side = Math.sign(my.table.x - s.x); my[who].carry = false; my[who].side = side; Object.assign(my[who].state, { sit: 1, seat: 4.25, tuck: .25, yaw: side * 1.14, look: [-side * .3, 0], armR: null, lean: .06 }); my.glass[who].g.position.copy(my['t' + who]); if (++my.sat === 2) { phase = 'sit'; T = 0; view('table'); hud(); } }); } });
    for (const who of ['j', 'f']) if (my[who].carry) { const g = my.glass[who].g; my[who].grip.R.getWorldPosition(my.v); R.root.worldToLocal(my.v); g.position.set(my.v.x, my.v.y - 1.9, my.v.z); } }
  if (phase === 'sit') {
    if (T > .7) once('fr', () => { my.fr.visible = true; tone(784, .1, 'triangle', .04); line('f', 'and fries', 1.8); });
    if (my.cheer < 0 && T > 6) cheers(); if (my.cheer >= 0) my.cheer += dt; const c = my.cheer < 0 ? 0 : sm(my.cheer, .1, .8) * (1 - sm(my.cheer, 1.5, 2.3));
    for (const who of ['j', 'f']) { const P = my.glass[who], base = my['t' + who], side = my[who].side, hand = side > 0 ? 'L' : 'R'; P.g.position.copy(base).lerp(my.v.set(my.table.x - side * .86, my.table.y + 3.4, my.table.z + .4), c); P.g.rotation.z = side * c * .2;
      if (!my[who].hq) my[who].hq = new T3.Vector3(); const hq = my[who].hq; my[who].state.reach = { [hand]: () => hq.copy(P.g.position).add(my.v2.set(-side * .5, 1.9, .3)) }; my[who].state.expr = 'happy'; my[who].state.lean = .06 + c * .34; }
    if (my.cheer > .82) once('clink', () => { tone(1568, .25, 'sine', .04); tone(2093, .3, 'sine', .03, .03); if (R.fx) R.fx.burst('spark', R.world([my.table.x, my.table.y + 7, my.table.z + .4]), 8, .5); });
    if (my.cheer > 3.2 && U.end.root.hidden) { U.end.h.textContent = 'Arts and Crafts'; U.end.p.textContent = `Five whole minutes of studying. Well earned: a ${BEERS[my.pick.j].name.toLowerCase()} for Jana, a ${BEERS[my.pick.f].name.toLowerCase()} for Meher, and fries.`; U.end.root.hidden = false; U.end.again.focus(); } }
}

/* ------------------------------------------------------------------ the page around it */
function hud() {
  if (!U) return; const B = U.btn, beers = chap === 'bar' && phase === 'pick'; for (let i = 0; i < BEERS.length; i++) B['b' + i].hidden = !beers;
  if (chap === 'choose') { setStep('Which library?'); U.pills.where.hidden = true; U.bar.hidden = true; return; }
  if (!R3 || pending) { if (!R3) setStep('On the way…'); U.bar.hidden = true; if (!R3) { U.pills.where.hidden = true; return; } }
  const P = U.pills.where; P.hidden = false; U.bar.hidden = !!pending; B.go.hidden = false; B.go.disabled = false;
  if (chap === 'study') { const left = Math.max(0, 5 - T), m = Math.floor(left), s = Math.floor((left - m) * 60); P.textContent = LIBS[lib].where;
    if (phase === 'in') { setStep(LIBS[lib].name + '. Five minutes of studying, starting now.'); B.go.textContent = 'Studying…'; B.go.disabled = true; }
    else if (phase === 'study') { setStep(`Five minutes of studying: ${m}:${String(s).padStart(2, '0')}`); B.go.textContent = 'Studying…'; B.go.disabled = true; }
    else if (phase === 'done') { setStep('Five minutes. That is plenty.'); B.go.textContent = 'Off to Arts and Crafts'; }
    else { setStep('Laptops shut. Out they go.'); U.bar.hidden = true; } }
  else if (chap === 'cross') { const my = R3.my, j = my.j.mesh.position; let best = null, bd = 1e9; for (const s of R3.data.sights || []) { const d = Math.hypot(s[0] - j.x, -s[1] - j.z); if (d < (s[3] || 30) && d < bd) { bd = d; best = s; } }
    P.textContent = best ? best[2] : 'Columbia'; setStep('Across the campus to Amsterdam Avenue, as the lamps come on.'); B.go.textContent = speed > 1 ? 'Stroll' : 'Hurry'; }
  else if (chap === 'bar') { const my = R3.my; P.textContent = 'Arts and Crafts · Amsterdam Avenue'; B.go.hidden = true;
    if (phase === 'enter') setStep('Arts and Crafts. Straight to the taps.');
    else if (phase === 'pick') setStep(`What is ${NAME[turn]} having? Choose a tap.`);
    else if (phase === 'pour') { B.go.hidden = false; B.go.textContent = 'Hold to pour'; if (!/little more/.test(stepKey)) setStep(`Hold to pour ${NAME[turn]}'s ${BEERS[my.pick[turn]].name.toLowerCase()}. Let go near the top.`); }
    else if (phase === 'slide') setStep(my.note || '');
    else if (phase === 'carry') setStep('Two glasses, one table.');
    else if (phase === 'sit') { if (my.cheer < 0) { B.go.hidden = false; B.go.textContent = 'Cheers'; setStep('Sat down at last.'); } else setStep('Cheers.'); } }
}
function layout() { if (!R3) return; const tall = G.H > G.W; R3.inset = { l: 0, t: tall ? 92 : 46, r: 0, b: 62 }; R3.size(); if (chap === 'cross') { R3.home(); R3.my.d0 = null; } else if (R3.my.viewKey) view(R3.my.viewKey); }
const SET = { study: setStudy, cross: setCross, bar: setBar }, UP = { study: upStudy, cross: upCross, bar: upBar };
function frame(dt) {
  fade = fadeTo > fade ? Math.min(fadeTo, fade + dt * 2.6) : Math.max(fadeTo, fade - dt * 1.8); if (FADE) FADE.style.opacity = fade.toFixed(3);
  if (pending && (fade > .99 || !R3)) { const id = ROOMS[pending]();
    if (G.room3.ready(id)) { if (R3) { R3.hush(); R3.close(); } T3 = G.k3.T3; chap = pending; R3 = G.room3.open(id, chap === 'study' ? LIBS[lib].label : LABEL[chap]); if (R3) { pending = null; SET[chap](); layout(); R3.snap(); fadeTo = 0; stepKey = ''; hud(); tone(523, .3, 'sine', .035); } }
    else G.room3.want(id); }
  if (!R3) { const g = G.cx, gr = g.createLinearGradient(0, 0, 0, G.cv.height); g.setTransform(1, 0, 0, 1, 0, 0); gr.addColorStop(0, '#3a2c22'); gr.addColorStop(1, '#1c1510'); g.fillStyle = gr; g.fillRect(0, 0, G.cv.width, G.cv.height); return; }
  const d = Math.min(dt, .05); UP[chap](d); hud(); R3.frame(dt);
}
function pick(key) {
  if (R3) { R3.hush(); R3.close(); R3 = null; } U.end.root.hidden = true; lib = key; pending = null; fade = fadeTo = key ? 1 : 0; chap = key ? 'load' : 'choose'; CH.hidden = !!key; stepKey = ''; hold = false; speed = 1;
  if (key) { go('study'); tone(587, .1, 'sine', .05); for (const id of ['libq', 'libp']) setTimeout(() => active && G.room3.want(id), 2500); } else { if (G.music) G.music.set(null); CH.querySelector('button').focus(); } hud();
}
function act() { if (chap === 'study') leaveLibrary(); else if (chap === 'cross') hurry(); else if (chap === 'bar' && phase === 'sit') cheers(); }
function build() {
  const names = [['go', 'Studying…']]; BEERS.forEach((b, i) => names.push(['b' + i, b.name]));
  U = G.room3.ui('lib', { pills: ['where'], bar: names, end: [['again', 'Once more'], ['map', 'Back to the map', true]] });
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (tag === 'button') e.type = 'button'; return e; };
  CH = mk('div', 'over sheet'); CH.id = 'libpick'; const paper = mk('div', 'paper'); paper.append(mk('h2', null, 'Five minutes at the library'), mk('p', null, 'And then Arts and Crafts, obviously. Which library?'));
  for (const k of ['butler', 'uris']) { const b = mk('button', null, LIBS[k].name); b.addEventListener('click', () => pick(k)); paper.append(b); } CH.append(paper); U.root.append(CH);
  FADE = mk('div'); FADE.id = 'libfade'; FADE.style.cssText = 'position:fixed;inset:0;background:#1c1510;opacity:0;pointer-events:none;z-index:3'; U.root.insertBefore(FADE, U.root.firstChild);
  BEERS.forEach((b, i) => { const e = U.btn['b' + i], sw = mk('span'); sw.style.cssText = `display:inline-block;width:.8em;height:.8em;border-radius:50%;margin-right:.45em;vertical-align:-.05em;border:1.5px solid rgba(255,255,255,.7);background:${b.c}`; e.prepend(sw); e.addEventListener('click', () => choose(i)); });
  const go = U.btn.go; go.addEventListener('click', () => { if (!(chap === 'bar' && phase === 'pour')) act(); });
  go.addEventListener('pointerdown', e => { if (chap === 'bar' && phase === 'pour') { e.preventDefault(); press(true); } }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) go.addEventListener(ev, () => press(false));
  U.end.again.addEventListener('click', () => pick(null)); U.end.map.addEventListener('click', () => G.go('map'));
  addEventListener('keydown', e => { if (!active || !R3 || e.repeat && !(chap === 'bar' && phase === 'pour')) return; if (e.key !== ' ' && e.key !== 'Enter') return; if (chap === 'bar' && phase === 'pour') { e.preventDefault(); press(true); return; } if (e.target && e.target.tagName === 'BUTTON') return; e.preventDefault(); act(); });
  addEventListener('keyup', e => { if (active && (e.key === ' ' || e.key === 'Enter')) press(false); });
}
G.scenes.lib = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U || !G.k3 || !G.k3.ok) { setTimeout(() => G.go('map'), 0); return; } U.show(); pick(null); },
  leave() { active = false; if (U) { U.hide(); CH.hidden = true; } if (R3) { R3.hush(); R3.close(); R3 = null; } lib = null; chap = 'choose'; pending = null; fade = fadeTo = 0; if (FADE) FADE.style.opacity = 0; },
  debug: { get R3() { return R3; }, tick(n) { for (let i = 0; i < n && R3 && !pending && UP[chap]; i++) UP[chap](.05); }, pick, go, choose, press, cheers, leaveLibrary, hurry, get chap() { return chap; }, get phase() { return phase; }, set phase(v) { phase = v; }, get T() { return T; }, set T(v) { T = v; }, get pending() { return pending; }, set lib(v) { lib = v; }, BEERS }
};
})();
