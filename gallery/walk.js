/* The sunset walk: from 116th Street down to 34th, by Riverside Drive, Broadway or Amsterdam Avenue, talking about everything
   and anything. Nothing to win. Tap and they set off; tap again and they stop to look at something. The sun goes down as
   they go: gold at the top of the walk, pink by the middle, the lamps on by the end. Every walk ends differently, in turn:
   frozen yogurt, a glass of wine, or something to eat.
   Or the library first: five minutes at Butler or Uris (five seconds, here), and then up to Arts and Crafts on Amsterdam.
   The streets are modelled in world/rooms/walk*.py from the kit in world/street.py. A 3D-only place. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, tone } = G, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ROUTES = {
  r: { room: 'walkr', name: 'Riverside Drive', line: 'Riverside Drive, 116th Street to 34th' },
  b: { room: 'walkb', name: 'Broadway', line: 'Broadway, 116th Street to 34th' },
  a: { room: 'walka', name: 'Amsterdam Avenue', line: 'Amsterdam Avenue, 116th Street to 34th' },
  butler: { room: 'walkc', name: 'Butler Library', lib: 'butler', line: 'Butler Library, then Arts and Crafts' },
  uris: { room: 'walkc', name: 'Uris', lib: 'uris', line: 'Uris, then Arts and Crafts' } };
const KINDS = ['froyo', 'wine', 'food'];
const ENDS = { froyo: ['Froyo tonight', 'Two cups, too many toppings.'], wine: ['Wine tonight', 'One red, one orange.'], food: ['Dinner tonight', 'Dumplings and noodles, after all those blocks.'], beer: ['Arts and Crafts', 'Five whole minutes of studying. Well earned.'] };
/* what they say on the way: nothing in particular, which is the point */
const TALK = [['ok wait, tell me everything', 'ok so'], ['and then what happened?', 'you will not believe it'], ['no way', 'yes way'], ['look at that sky', 'it is showing off'], ['are we really walking the whole way?', 'obviously'],
  ['how are your feet?', 'ask me at 34th'], ['what are we doing after this?', 'we will know when we get there'], ['we should do this every week', 'every day'], ['ok, new topic', 'go'], ['wait, where were we?', 'everything and anything'],
  ['how many blocks left?', 'do not count'], ['this is my favourite time of day', 'mine too'], ['I love this city', 'it loves us back'], ['one more story', 'only one?'], ['can I ask you something?', 'always'], ['I have a theory', 'I am listening']];
/* the hour, by how far along the walk they are: the sky from top to bottom, the sun, the soft light */
const HOURS = [
  { u: 0, top: '#8db4e2', mid: '#f9dcc0', low: '#ffd29a', sun: '#ffd09a', key: 1.2, sky: '#ffeeda', gnd: '#c4a88c', fill: .64 },
  { u: .4, top: '#7a96d8', mid: '#f9b8a0', low: '#ffb873', sun: '#ffb070', key: 1.05, sky: '#ffe0c8', gnd: '#b89a88', fill: .62 },
  { u: .7, top: '#5f66b4', mid: '#f29c9a', low: '#ffab7a', sun: '#ff9566', key: .78, sky: '#f4c8cc', gnd: '#a08890', fill: .6 },
  { u: .9, top: '#3a3f86', mid: '#b0709a', low: '#f0957a', sun: '#d07c9c', key: .42, sky: '#b4acdc', gnd: '#7a7090', fill: .62 },
  { u: 1, top: '#2a2f6a', mid: '#6a5a9a', low: '#c87a92', sun: '#9a8ed0', key: .34, sky: '#9a9eda', gnd: '#6a6888', fill: .64 }];
let U = null, CH = null, R3 = null, active = false, route = null, phase = 'choose', kind = 'froyo', T = 0, said = 0, pair = null, line = 0, turnN = 0, stepKey = '';
const P = { x: 0, dir: 1, v: 0, ph: 0, go: false, fast: false };
const count = () => { try { return +localStorage.getItem('walk.n') || 0; } catch (e) { return 0; } }, bump = () => { try { localStorage.setItem('walk.n', count() + 1); } catch (e) { /* it will be froyo again, then */ } };

function setStep(text) { if (U && text !== stepKey) { stepKey = text; U.step.textContent = text; } }
function near(list, x, reach) { let best = null, bd = reach; for (const s of list || []) { const d = Math.abs(s[0] - x); if (d < bd) { bd = d; best = s; } } return best; }
function sight(list, x) { let best = null, bd = 1e9; for (const s of list || []) { const d = Math.abs(s[0] - x); if (d < (s[3] || 46) && d < bd) { bd = d; best = s; } } return best; }
function hud() {
  if (!U) return; const d = R3 && R3.data, r = ROUTES[route];
  if (phase === 'choose') { setStep('Which way tonight?'); U.pills.where.hidden = true; U.bar.hidden = true; return; }
  if (!R3) { setStep('Finding the way…'); U.pills.where.hidden = true; U.bar.hidden = true; return; }
  U.bar.hidden = phase !== 'walk' && phase !== 'study'; U.btn.pace.hidden = phase !== 'walk'; U.btn.go.textContent = phase === 'study' ? (T < 5 ? 'Studying…' : 'Off to Arts and Crafts') : P.go ? 'Stop' : 'Walk'; U.btn.go.disabled = phase === 'study' && T < 5; U.btn.pace.textContent = P.fast ? 'Slower' : 'Faster';
  const px = (phase === 'arrive' || phase === 'sit') && R3.my.stopX != null ? R3.my.stopX : P.x, st = near(d.stops, px, 1e9), see = sight(d.sights, px); U.pills.where.hidden = !st; if (st) U.pills.where.textContent = st[1] + (see ? ' · ' + see[1] : '');
  if (phase === 'study') { const left = Math.max(0, 5 - T), m = Math.floor(left), s = Math.floor((left - m) * 60); setStep(T < 5 ? `${r.name}. Five minutes of studying: ${m}:${String(s).padStart(2, '0')}` : 'Five minutes. That is plenty.'); }
  else if (phase === 'walk') setStep(P.go ? r.line : 'Tap anywhere and they set off. Tap again to stop and look.');
  else if (phase === 'arrive' || phase === 'sit') setStep(ENDS[kind][0]);
}

/* ------------------------------------------------------------------ the set */
function prop(R, kind) {                                                                                       /* what is on the table at the end: one for each of them, [Jana's, Meher's] */
  const T3 = R.T3, C = G.k3.C, mat = (c, o) => { const m = R.paint('plain_' + c.slice(1)); return o ? Object.assign(m.clone(), o) : m; }, lathe = (pts, c, o) => new T3.Mesh(new T3.LatheGeometry(pts.map(p => new T3.Vector2(p[0], p[1])), 14), mat(c, o));
  const glassM = new T3.MeshStandardMaterial({ color: C('#eef6f8'), transparent: true, opacity: .36, roughness: .1, depthWrite: false, side: T3.DoubleSide }), out = [];
  for (const who of ['j', 'f']) { const g = new T3.Group();
    if (kind === 'froyo') { g.add(lathe([[0, 0], [.42, 0], [.6, 1.0], [.56, 1.0], [0, .95]], who === 'j' ? '#f6a8c4' : '#9ed8cc')); const cols = who === 'j' ? ['#fbfaf4', '#f8c8d8', '#fbfaf4'] : ['#f6e2b8', '#fbfaf4', '#f6e2b8'];
      cols.forEach((c, i) => { const m = new T3.Mesh(new T3.TorusGeometry(.4 - i * .12, .2 - i * .03, 8, 14), mat(c)); m.rotation.x = Math.PI / 2; m.position.y = 1.08 + i * .26; g.add(m); }); const tip = new T3.Mesh(new T3.ConeGeometry(.14, .34, 8), mat(cols[0])); tip.position.y = 1.86; g.add(tip);
      for (let i = 0; i < 7; i++) { const s = new T3.Mesh(new T3.SphereGeometry(.07, 6, 5), mat(['#e8483a', '#f6d21c', '#5ac86a', '#5a8ae8', '#3a2a22'][i % 5])); const a = i * 2.4; s.position.set(Math.cos(a) * (.36 - i * .03), 1.16 + i * .09, Math.sin(a) * (.36 - i * .03)); g.add(s); }
      const sp = new T3.Mesh(new T3.CylinderGeometry(.035, .035, 1.5, 5), mat(who === 'j' ? '#fbfaf4' : '#f6a8c4')); sp.position.set(.28, 1.5, 0); sp.rotation.z = -.5; g.add(sp); }
    else if (kind === 'wine') { g.add(lathe([[0, 0], [.42, 0], [.42, .05], [.05, .1], [.05, .95], [.34, 1.2], [.5, 1.6], [.46, 2.15]], '#eef6f8', null)); g.children[0].material = glassM;
      g.add(lathe([[0, 1.0], [.3, 1.2], [.45, 1.6], [.46, 1.75], [0, 1.75]], who === 'j' ? '#e8924a' : '#7a1528')); }
    else if (kind === 'beer') { g.add(lathe([[0, 0], [.4, 0], [.5, 1.9], [0, 1.9]], who === 'j' ? '#e8a838' : '#c8842a')); g.add(lathe([[0, 1.9], [.52, 1.9], [.54, 2.2], [.3, 2.32], [0, 2.3]], '#fbf6e8')); const c = lathe([[.4, 0], [.52, 2.3]], '#eef6f8'); c.material = glassM; g.add(c); }
    else { g.add(lathe([[0, 0], [.4, 0], [.95, .62], [.9, .64], [0, .2]], who === 'j' ? '#fbfaf4' : '#e9dcc0')); const n = new T3.Mesh(new T3.TorusKnotGeometry(.36, .11, 40, 5, 3, 5), mat('#f1d79a')); n.rotation.x = Math.PI / 2; n.position.y = .56; n.scale.set(1.2, 1.2, .5); g.add(n);
      for (const s of [-1, 1]) { const st = new T3.Mesh(new T3.CylinderGeometry(.03, .03, 2, 5), mat('#8a5a3a')); st.position.set(.45, .95, s * .08); st.rotation.z = -1.0; g.add(st); } const sc = new T3.Mesh(new T3.SphereGeometry(.12, 6, 5), mat('#5ac86a')); sc.position.set(-.2, .7, .1); g.add(sc); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); out.push(g); }
  const mid = new T3.Group();                                                                                  /* and what they share */
  if (kind === 'food') { for (let k = 0; k < 2; k++) { const b = lathe([[0, 0], [.95, 0], [.95, .5], [.85, .5], [.85, .1], [0, .1]], '#d9b070'); b.position.y = k * .5; mid.add(b); } for (let i = 0; i < 5; i++) { const d = new T3.Mesh(new T3.SphereGeometry(.26, 8, 6), mat('#fbf3e0')); const a = i * 1.257; d.position.set(Math.cos(a) * .5, .72, Math.sin(a) * .5); d.scale.y = .7; mid.add(d); } }
  else if (kind === 'wine') { const b = lathe([[0, 0], [.34, 0], [.34, 1.6], [.12, 2.2], [.12, 2.8], [0, 2.8]], '#2c4a3a'); b.position.set(0, 0, -.9); mid.add(b); }
  else if (kind === 'beer') { const b = lathe([[0, 0], [.7, 0], [.9, .4], [.85, .42], [0, .12]], '#fbfaf4'); mid.add(b); for (let i = 0; i < 9; i++) { const f = new T3.Mesh(new T3.BoxGeometry(.12, .12, .8), mat('#e8b84a')); f.position.set((i % 3 - 1) * .2, .4 + (i % 2) * .1, (i / 3 | 0) * .1 - .1); f.rotation.set(i, i * 2, i * .6); mid.add(f); } }
  mid.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { j: out[0], f: out[1], mid };
}
function set3() {
  const R = R3, my = R.my, T3 = R.T3, d = R.data, W = d.walk || {}, r = ROUTES[route]; my.ready = true;
  P.dir = W.dir || 1; my.z = -(W.y == null ? -2 : W.y); my.h = W.h || 13.5; my.len = d.len || d.size[0]; my.lo = W.dir < 0 ? (d.end ? d.end[1] : 0) : (W.x0 || 10); my.kinds = d.kinds || KINDS;
  kind = my.kinds.length > 1 ? my.kinds[count() % my.kinds.length] : my.kinds[0]; my.seat = { j: R.at(`end_${kind}_j`), f: R.at(`end_${kind}_f`), t: R.at(`end_${kind}_t`) };
  if (P.dir * (my.seat.j.x - my.seat.f.x) < 0) { const s = my.seat.j; my.seat.j = my.seat.f; my.seat.f = s; }                 /* whoever is in front takes the far chair */
  my.stopX = (my.seat.j.x + my.seat.f.x) / 2; my.startX = W.x0 == null ? (P.dir > 0 ? 14 : my.len - 14) : W.x0; my.total = Math.abs(my.stopX - my.startX);
  const lib = r.lib && { j: R.at(`study_${r.lib}_j`), f: R.at(`study_${r.lib}_f`) }; if (lib && lib.j) { my.lib = lib; my.startX = (lib.j.x + lib.f.x) / 2; my.total = Math.abs(my.stopX - my.startX); P.dir = Math.sign(my.stopX - my.startX) || 1; }
  P.x = my.startX; P.v = 0; P.ph = 0; P.go = false; T = 0; said = 2.5; pair = null; line = 0;
  for (const who of ['j', 'f']) { if (!my[who]) my[who] = R.person(who, { at: [P.x, 0, my.z], h: my.h, state: { dir: P.dir, outfit: 'coat', bib: false } }); Object.assign(my[who].state, { dir: P.dir, walk: 0, sit: 0, yaw: null, look: null, tuck: 0, expr: null, reach: {} }); my[who].mesh.position.set(P.x + (who === 'j' ? 0 : -P.dir * 5.6), 0, my.z + (who === 'j' ? 0 : -1.3)); }
  my.clink = false; my.rise = 0; my.d0 = null; my.hourKey = ''; my.cam = ''; my.sunX = null; R.miss = () => toggle();
  if (my.lib) { phase = 'study'; for (const who of ['j', 'f']) { const s = my.lib[who]; my[who].mesh.position.set(s.x, 0, s.z); Object.assign(my[who].state, { sit: 1, seat: W.seat || 3, yaw: (who === 'j' ? 1 : -1) * .5, look: [0, .32], tuck: .2 }); } } else phase = 'walk';
  /* the end of the walk: what is on the table, out of sight until they sit down */
  if (my.prop) for (const k of ['j', 'f', 'mid']) R.root.remove(my.prop[k]);
  my.prop = prop(R, kind); for (const k of ['j', 'f', 'mid']) { my.prop[k].visible = false; my.prop[k].scale.setScalar(1.25); R.root.add(my.prop[k]); } my.prop.mid.position.set(my.seat.t.x, my.seat.t.y, my.seat.t.z);
  if (!my.glow) { my.glow = new T3.PointLight(G.k3.C('#ffc890'), 0, 14, 1.4); R.scene.add(my.glow); } my.glow.position.copy(R.world([my.seat.t.x, my.seat.t.y + 9, my.seat.t.z + 6]));
  my.hold = { j: new T3.Vector3(), f: new T3.Vector3() }; if (my.made) { hour(0); return; } my.made = true;
  /* the sky, painted again as the hour changes; the sun, where the street looks west */
  { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; my.sky = { c, g: c.getContext('2d'), tex, key: '' }; R.scene.background = tex; }
  if (d.sunset) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.1, 'rgba(255,244,214,1)'); gr.addColorStop(.13, 'rgba(255,206,140,.55)'); gr.addColorStop(.45, 'rgba(255,150,90,.16)'); gr.addColorStop(1, 'rgba(255,120,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    my.disc = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c), blending: T3.AdditiveBlending, depthTest: false, depthWrite: false, fog: false })); my.disc.renderOrder = -10; my.disc.frustumCulled = false; R.scene.add(my.disc);
    const c2 = document.createElement('canvas'); c2.width = 64; c2.height = 256; const g2 = c2.getContext('2d'), gr2 = g2.createLinearGradient(0, 0, 64, 0); gr2.addColorStop(0, 'rgba(0,0,0,1)'); gr2.addColorStop(.5, 'rgba(255,190,120,1)'); gr2.addColorStop(1, 'rgba(0,0,0,1)'); g2.fillStyle = gr2; g2.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 90; i++) { g2.fillStyle = `rgba(0,0,0,${.25 + .5 * Math.random()})`; g2.fillRect(0, Math.random() * 256, 64, 1 + Math.random() * 2.5); } const fade = g2.createLinearGradient(0, 0, 0, 256); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,.85)'); g2.fillStyle = fade; g2.fillRect(0, 0, 64, 256);
    my.path = new T3.Mesh(new T3.PlaneGeometry(110, 1400).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c2), blending: T3.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); my.path.position.set(0, d.sunset.water + .4, -790); my.path.frustumCulled = false; R.root.add(my.path); }
  { const sh = R.sun.shadow, hs = 8.5; sh.camera.left = -hs; sh.camera.right = hs; sh.camera.top = hs; sh.camera.bottom = -hs; sh.camera.near = 1; sh.camera.far = 140; sh.camera.updateProjectionMatrix(); my.from = new T3.Vector3().fromArray(d.light.from || [-.42, .5, .8]); my.sunX = null; }
  my.river = d.sunset ? [...R.mats].find(m => /^water_7a8fb4/.test(m.name)) : null; if (my.river) { my.river.envMapIntensity = .1; my.river.roughness = .42; }
  for (const n in R.named) if (/^far/.test(n)) R.named[n].traverse(o => { o.castShadow = false; });
  my.c = new T3.Color(); my.c2 = new T3.Color(); my.v = new T3.Vector3(); my.up = 1;
  R.camera.far = 520; R.look = { bloom: .3, th: .86, vig: .22, ao: .6, aor: .34 };
}
function mixHour(u) { let i = 0; while (i < HOURS.length - 2 && u > HOURS[i + 1].u) i++; const a = HOURS[i], b = HOURS[i + 1]; return [a, b, clamp((u - a.u) / (b.u - a.u), 0, 1)]; }
function hour(u) {
  const R = R3, my = R.my, C = G.k3.C, [a, b, k] = mixHour(u), mix = (key) => '#' + my.c.copy(C(a[key])).lerp(my.c2.copy(C(b[key])), k).getHexString(), key = Math.round(u * 120) + '';
  if (key === my.hourKey) return; my.hourKey = key; const n = sm(u, .5, .9);
  { const g = my.sky.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, mix('top')); gr.addColorStop(.52, mix('mid')); gr.addColorStop(.8, mix('low')); gr.addColorStop(1, mix('low')); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); my.sky.tex.needsUpdate = true; }
  R.sun.color.copy(C(a.sun)).lerp(my.c2.copy(C(b.sun)), k); R.sun.intensity = lerp(a.key, b.key, k); R.hemi.color.copy(C(a.sky)).lerp(my.c2.copy(C(b.sky)), k); R.hemi.groundColor.copy(C(a.gnd)).lerp(my.c2.copy(C(b.gnd)), k); R.hemi.intensity = lerp(a.fill, b.fill, k);
  if (my.river) my.river.userData.c0.copy(C(mix('low'))).lerp(my.c2.copy(C(mix('top'))), .3).multiplyScalar(.82);                 /* the river takes the sky's colour */
  my.glow.intensity = n * 1.5; R.relight(n); R.look.bloom = lerp(.3, .55, n); my.up = lerp(1, .22, sm(u, 0, .85)); my.sunX = null;
}
function addTalk(dt) {                                                                                         /* one says something, the other answers, then a few steps of quiet */
  const R = R3, my = R.my; said -= dt; if (said > 0) return;
  if (!pair) { pair = TALK[(count() * 5 + line++ * 7 + (route ? route.charCodeAt(0) : 0)) % TALK.length]; turnN++; my.sayer = turnN % 2 ? 'j' : 'f'; R.say(my[my.sayer], pair[0], 2.6); my[my.sayer].state.expr = 'happy'; said = 2.1; tone(my.sayer === 'j' ? 660 : 587, .05, 'sine', .018); }
  else { const o = my.sayer === 'j' ? 'f' : 'j'; R.say(my[o], pair[1], 2.4); pair = null; said = P.fast ? 4.2 : 5.6; tone(o === 'j' ? 660 : 587, .05, 'sine', .018); }
}
function toggle() { if (!R3 || phase !== 'walk') return; P.go = !P.go; tone(P.go ? 523 : 392, .08, 'sine', .04); hud(); }
function leaveLibrary() { const my = R3.my; phase = 'walk'; P.go = true; T = 0; for (const who of ['j', 'f']) Object.assign(my[who].state, { sit: 0, yaw: null, look: null, expr: 'happy' }); my.rise = 1; R3.say(my.j, 'ok that is enough studying', 2.4); said = 3; tone(523, .12, 'sine', .05); tone(784, .2, 'sine', .04, .1); hud(); }
function update(dt) {
  const R = R3, my = R.my, t = G.time, tall = G.H > G.W * 1.05; T += dt;
  if (phase === 'study') { hud(); for (const who of ['j', 'f']) my[who].state.look = [Math.sin(t * .7 + (who === 'j' ? 0 : 2)) * .12, .34 + .05 * Math.sin(t * 1.3 + (who === 'j' ? 1 : 0))]; }
  if (phase === 'walk') {
    const want = P.go ? (P.fast ? 30 : 15) : 0; P.v = lerp(P.v, want, 1 - Math.exp(-dt * 4)); if (my.rise > 0) my.rise = Math.max(0, my.rise - dt * 1.6);
    P.x += P.dir * P.v * dt; P.ph += P.v * dt * (P.fast ? .42 : .52); if (P.v > 3) addTalk(dt);
    if (P.dir * (P.x - my.stopX) > -30) { phase = 'arrive'; T = 0; P.go = false; R.hush(); bump(); tone(659, .12, 'sine', .05); tone(880, .3, 'sine', .04, .12); }
    const walk = Math.min(1, P.v / 12), k = my.rise || 0;
    for (const who of ['j', 'f']) { const lag = who === 'j' ? 0 : -P.dir * 5.6, x = P.x + lag, z = my.z + (who === 'j' ? 0 : -1.3), m = my[who].mesh; if (k > 0 && my.lib) { const s = my.lib[who]; m.position.set(lerp(x, s.x, k), 0, lerp(z, s.z, k)); } else m.position.set(x, 0, z); Object.assign(my[who].state, { dir: P.dir, phase: P.ph + (who === 'f' ? 1.4 : 0), walk, run: false }); }
    hud();
  }
  if (phase === 'arrive' || phase === 'sit') {
    const kx = phase === 'sit' ? 1 : sm(T, 0, 2.0), ks = phase === 'sit' ? 1 : sm(T, 1.9, 2.8);
    for (const who of ['j', 'f']) { const s = my.seat[who], m = my[who].mesh, st = my[who].state, x0 = P.x + (who === 'j' ? 0 : -P.dir * 5.6), z0 = my.z + (who === 'j' ? 0 : -1.3), side = Math.sign(my.seat.t.x - s.x);
      m.position.set(lerp(x0, s.x, kx), 0, lerp(z0, s.z + .5, phase === 'sit' ? 1 : sm(T, 1.2, 2.4)));
      Object.assign(st, { walk: phase === 'sit' ? 0 : 1 - ks, phase: P.ph + T * 6 + (who === 'f' ? 1.4 : 0), sit: ks, seat: 3.0, tuck: .15, yaw: ks > .02 ? side * .5 * ks : null, look: ks > .5 ? [side * .35, 0] : null, expr: 'happy' }); }
    if (phase === 'arrive' && T > 2.9) { phase = 'sit'; T = 0; for (const key of ['j', 'f', 'mid']) my.prop[key].visible = true; tone(784, .1, 'triangle', .04); R.say(my.j, kind === 'froyo' ? 'froyo!' : kind === 'wine' ? 'cheers' : kind === 'beer' ? 'cheers' : 'finally', 2.2); }
    if (phase === 'sit') { const cheer = kind === 'food' ? 0 : sm(T, 1.0, 1.7) * (1 - sm(T, 2.3, 3.0)), eat = kind === 'froyo' || kind === 'food' ? .5 + .5 * Math.sin(T * 1.6) : 0;
      for (const who of ['j', 'f']) { const s = my.seat[who], side = Math.sign(my.seat.t.x - s.x), h = my.hold[who], p = my.prop[who], hand = side > 0 ? 'L' : 'R';
        h.set(my.seat.t.x - side * 1.9, my.seat.t.y, my.seat.t.z + .9).lerp(my.v.set(my.seat.t.x - side * .55, my.seat.t.y + 3.3, my.seat.t.z + .6), cheer); p.position.copy(h); p.rotation.z = side * cheer * .22;
        const up = kind === 'wine' || kind === 'beer' ? 1.3 : 1.2; my[who].state.reach = cheer > .02 || kind === 'wine' || kind === 'beer' || kind === 'froyo' ? { [hand]: my.v.clone().copy(h).add(new R.T3.Vector3(-side * .5, up, .2)) } : {}; }
      if (T > 1.55 && !my.clink && kind !== 'food') { my.clink = true; tone(1568, .25, 'sine', .04); tone(2093, .3, 'sine', .03, .03); }
      if (T > 4.6 && U.end.root.hidden) { U.end.h.textContent = ENDS[kind][0]; U.end.p.textContent = ENDS[kind][1] + (my.kinds.length > 1 ? ' Next time, something else.' : ''); U.end.root.hidden = false; U.end.again.focus(); } }
    hud();
  }
  /* the camera goes with them; on a tall screen it comes in closer */
  { const want = tall ? 'tall' : 'wide'; if (my.cam !== want) { my.cam = want; if (tall) R.focus([P.x, 21, 0], .46, 0); else R.home(); my.snap = true; } const half = tall ? 18 : 36, lead = phase === 'walk' ? P.dir * (tall ? 2 : 7) : 0, cx = phase === 'walk' || phase === 'study' ? P.x + lead : lerp(P.x, my.stopX, sm(T, 0, 2.4) + (phase === 'sit' ? 1 : 0));
    R.goal.t.x = clamp(cx, -20 + half, my.len + 20 - half) * R.K;
    /* something tall: the view draws back to take it in, keeping the pavement where it was */
    { const see = phase === 'walk' || phase === 'study' ? sight(R.data.sights, P.x) : null, z = see && see[2] > 1 ? (tall ? 1 + (see[2] - 1) * .5 : see[2]) : 1, g = G.k3.GROUND; if (my.d0 == null || my.snap) { my.d0 = R.goal.d; my.ty0 = R.goal.t.y; my.zoom = z; } my.zoom = lerp(my.zoom, z, 1 - Math.exp(-dt * (phase === 'walk' ? 1.1 : 3))); R.goal.d = my.d0 * my.zoom; R.goal.t.y = g + (my.ty0 - g) * my.zoom; }
    if (my.snap) { my.snap = false; R.snap(); } }
  hour(clamp(Math.abs(P.x - my.startX) / Math.max(1, my.total), 0, 1) * (R.data.dusk == null ? 1 : R.data.dusk) + (R.data.dusk0 || 0));
  { const sx = Math.round(R.cam.t.x / 2) * 2; if (sx !== my.sunX) { my.sunX = sx; my.v.set(my.from.x, my.from.y * my.up, my.from.z).normalize().multiplyScalar(60); R.sun.target.position.set(sx, G.k3.GROUND, 0); R.sun.position.copy(R.sun.target.position).add(my.v); R.sun.target.updateMatrixWorld(); } }
  if (my.path) { my.path.position.x = R.camera.position.x / R.K; my.path.material.opacity = (R.sun.intensity > .25 ? 1 : 0) * lerp(.55, .9, 1 - my.up); my.path.visible = my.path.material.opacity > 0; }
  if (my.disc) { const cam = R.camera, s = lerp(52, 96, 1 - my.up); my.disc.position.set(cam.position.x + (R.data.sunset.x || 0), G.k3.GROUND + lerp(R.data.sunset.hi || 30, R.data.sunset.lo || 3, sm(1 - my.up, 0, .78) * 1.0) , cam.position.z - 240); my.disc.scale.set(s, s, 1); my.disc.material.opacity = 1; my.disc.material.color.setRGB(1, lerp(1, .62, 1 - my.up), lerp(.9, .42, 1 - my.up)); my.disc.visible = R.sun.intensity > .25; }
}
function layout() { if (R3) { R3.my.cam = ''; const tall = G.H > G.W; R3.inset = { l: 0, t: tall ? 92 : 46, r: 0, b: 62 }; R3.size(); } }
function frame(dt) {
  if (!R3) { const g = G.cx, gr = g.createLinearGradient(0, 0, 0, G.cv.height); g.setTransform(1, 0, 0, 1, 0, 0); gr.addColorStop(0, '#86b4e6'); gr.addColorStop(.6, '#f8d8b8'); gr.addColorStop(1, '#ffb873'); g.fillStyle = gr; g.fillRect(0, 0, G.cv.width, G.cv.height);
    if (route && G.room3) { const id = ROUTES[route].room; if (G.room3.ready(id)) open3(); else G.room3.want(id); } return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() {
  const r = ROUTES[route]; R3 = G.room3.open(r.room, r.lib ? 'The Columbia campus at the end of the afternoon: Butler Library with its columns, the lawns, Low Library and its dome, Uris Hall, and out through the gate to Arts and Crafts on Amsterdam Avenue. Jana and Meher are at a table by the library.' : `${r.name} at sunset, looking across the street as Jana and Meher walk downtown from 116th Street to 34th, past the shops, the corners and the street signs.`);
  if (R3) { set3(); layout(); hud(); tone(523, .4, 'sine', .04); tone(659, .5, 'sine', .035, .14); } else if (G.room3.ready(r.room) === false && !G.k3.ok) G.go('map');
}
function choose(key) { if (G.music) G.music.set(key ? 'walk_' + ROUTES[key].room.slice(4) : null); if (R3) { R3.close(); R3 = null; } U.end.root.hidden = true; route = key; phase = key ? 'load' : 'choose'; CH.hidden = !!key; stepKey = ''; hud(); if (key) { G.room3.want(ROUTES[key].room); tone(587, .1, 'sine', .05); } else CH.querySelector('button').focus(); }
function build() {
  U = G.room3.ui('walk', { pills: ['where'], bar: [['go', 'Walk'], ['pace', 'Faster']], end: [['again', 'Walk again'], ['map', 'Back to the map', true]] });
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (tag === 'button') e.type = 'button'; return e; };
  CH = mk('div', 'over sheet'); CH.id = 'walkpick'; const paper = mk('div', 'paper'); paper.append(mk('h2', null, 'A walk at sunset'), mk('p', null, '116th Street down to 34th, talking about everything and anything. Which way tonight?'));
  for (const k of ['r', 'b', 'a']) { const b = mk('button', null, ROUTES[k].name); b.addEventListener('click', () => choose(k)); paper.append(b); }
  paper.append(mk('p', null, 'Or the library first, for five minutes, and then Arts and Crafts.')); for (const k of ['butler', 'uris']) { const b = mk('button', 'alt', ROUTES[k].name); b.addEventListener('click', () => choose(k)); paper.append(b); }
  CH.append(paper); U.root.append(CH);
  U.btn.go.addEventListener('click', () => { if (phase === 'study') { if (T >= 5) leaveLibrary(); } else toggle(); }); U.btn.pace.addEventListener('click', () => { P.fast = !P.fast; hud(); tone(P.fast ? 784 : 523, .08, 'sine', .04); });
  U.end.again.addEventListener('click', () => choose(null)); U.end.map.addEventListener('click', () => G.go('map'));
  addEventListener('keydown', e => { if (!active || !R3 || (e.target && e.target.tagName === 'BUTTON')) return; if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (phase === 'study') { if (T >= 5) leaveLibrary(); } else toggle(); } });
}
G.scenes.walk = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U || !G.k3 || !G.k3.ok) { setTimeout(() => G.go('map'), 0); return; } U.show(); choose(null); },
  leave() { active = false; if (U) { U.hide(); CH.hidden = true; } if (R3) { R3.close(); R3 = null; } route = null; phase = 'choose'; },
  debug: { get R3() { return R3; }, P, choose, toggle, leaveLibrary, get phase() { return phase; }, get kind() { return kind; }, get T() { return T; }, set T(v) { T = v; }, ROUTES }
};
})();
