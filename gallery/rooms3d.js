/* The rooms as small stage sets: each is a model built in Blender (world/rooms/), seen from the front like a doll's house,
   lit, and alive. This file is the stage itself, shared by every room; what happens on it stays in the room's own script.

   A room's script asks for its set when it is entered:      const R = G.room3 && G.room3.open('bar');
   If that comes back empty (no WebGL, or the model has not arrived yet) the script carries on with its painted version.
   Otherwise it draws nothing itself and calls R.frame(dt) every frame, and on leaving, R.close().

   What a set gives a room (lengths and positions are in the model's units, where a person stands about 17 tall, as [x, up, towards the viewer]):
     R.named[name]             the model's objects by name;  R.at(name)  a spot the model marked;  R.world(p)  that spot in the scene
     R.tap = (name, hot) => …   called when something tappable is tapped (the model marks those with tap='name'; R.hot() adds more)
     R.hot(object, { name, tip, tap, drag })   make any object tappable, or draggable: drag = { y, start(h, p), move(h, p), end(h) } is told
                               where the pointer is on the level plane at height y (or, with no y, on a plane facing the viewer)
     R.miss = e => …            a tap on nothing;   R.pointAt(e, y)   where a pointer event falls on the level plane at height y
     R.actor({ at, w, h, cw, ch, draw })   a cut-out that turns to face the viewer, painted every frame by draw(g, cw, ch, t)
     R.person(who, { at, h, state })       one of the two friends, full length: a modelled doll (people3d.js; state is what G.figure takes, and more)
     R.hang(name, src, { tap, tip, play }) a picture (an image address, or a canvas the script paints) in one of the model's frames
     R.say(where, text, secs)  a speech bubble;   R.flash(a)  a white-out;   R.fx.burst(kind, worldPoint, n, spread)  sparks, hearts, steam…
     R.mover(name)             a moving part of the model: .on (0 stops it), .open (0 to 1 for a door or lid), .after(m, dt, t) to take over
     R.paint('plank_8a5c38')   a material like the model's own, for things the script builds itself with R.T3 and adds to R.root
     R.focus(p, closeness, th, ph), R.home(), R.goal   the camera;   R.inset = { l, t, r, b } then R.refit()   keep clear of the room's panels
     R.relight(n)              how lit the lamps are (0 to 1);  R.hemi, R.sun  the lights themselves
     R.look = { bloom, th, vig, water }   how the picture is finished (look.js);  R.view = (camera, dt) => …   the script holds the camera itself */
(() => {
'use strict';
const G = window.G, k3 = G && G.k3; if (!k3 || !window.ROOMS || !G.doll) return;                 /* no rooms without the two of them: each place then keeps its painted version */
const { T3, K, C, GROUND, adopt, mood, makeFx, TIME, cv3 } = k3, { lerp, clamp } = G;
const made = {}, plane = new T3.Plane(), up = new T3.Vector3(0, 1, 0);
const store = {}, v3 = new T3.Vector3(), v4 = new T3.Vector3(), qa = new T3.Quaternion(), m4 = new T3.Matrix4(), ray = new T3.Raycaster(), ndc = new T3.Vector2();
let cur = null, queue = [], busy = false;

/* over the set: a tip that follows the pointer, speech bubbles, and unseen buttons so the keyboard can reach whatever can be tapped */
const over = document.createElement('div'); over.id = 'r3over'; over.hidden = true; const tip = document.createElement('div'); tip.id = 'r3tip'; tip.hidden = true; const keys = document.createElement('div'); keys.id = 'r3keys'; over.append(tip, keys); cv3.after(over);

/* ------------------------------------------------------------------ fetching the models: the one she is walking to first, the rest quietly afterwards */
function want(id) {
  if (!k3.ok || window.ROOMS.indexOf(id) < 0) return null; let S = store[id]; if (S) return S; S = store[id] = { state: 'loading' }; busy = true;
  new T3.GLTFLoader().load('world/room-' + id + '.json', gltf => { S.gltf = gltf; S.data = (gltf.parser && gltf.parser.json.extras) || {}; S.state = 'ready'; pump(); }, undefined, () => { S.state = 'missing'; pump(); }); return S;
}
function pump() { busy = false; while (queue.length) { const id = queue.shift(); if (!store[id]) { want(id); return; } } }
function warm() { queue = window.ROOMS.filter(id => !store[id] && !/^(walk|lib|sled)/.test(id)); if (!busy) pump(); G.doll.load(); }
const grad = (a, b) => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; };
const vec = a => (a && a.isVector3 ? a : new T3.Vector3().fromArray(a));

/* ------------------------------------------------------------------ one room's set */
function Room(id, S) {
  const R = this, d = S.data, L = d.light || {}, cm = d.cam || {}; R.id = id; R.data = d; R.T3 = T3; R.K = K; R.inset = { l: 0, t: 0, r: 0, b: 0 }; R.tap = null; R.miss = null; R.my = {};
  const scene = R.scene = new T3.Scene(), root = R.root = new T3.Group(); root.scale.setScalar(K); root.position.y = GROUND; scene.add(root); root.add(S.gltf.scene);
  if (d.gather && k3.gather) k3.gather(S.gltf.scene, d.gather);                                              /* a street's windows, trees and lamps: many copies, drawn as a few meshes */
  R.mats = adopt(S.gltf.scene, new Set()); R.named = {}; for (const o of S.gltf.scene.children) R.named[o.name] = o;
  scene.background = grad(L.bg || '#f3e9d8', L.bg2 || L.bg || '#e2d3bc'); R.lamps = L.lamps == null ? .6 : L.lamps;
  R.hemi = new T3.HemisphereLight(C(L.sky || '#fff6e6'), C(L.ground || '#b8a488'), L.fill == null ? .62 : L.fill); scene.add(R.hemi);
  const sz = d.size || [64, 40, 34], half = (Math.max(sz[0], sz[1]) / 2 + 14) * K, from = L.from || [-.45, 1, .8];
  R.sun = new T3.DirectionalLight(C(L.sun || '#fff0da'), L.key == null ? 1.15 : L.key); R.sun.position.set(from[0], from[1], from[2]).multiplyScalar(half * 3); R.sun.position.y += GROUND; R.sun.target.position.set(0, GROUND, 0); R.sun.castShadow = true;
  const sh = R.sun.shadow; sh.mapSize.set(2048, 2048); sh.camera.left = -half; sh.camera.right = half; sh.camera.top = half; sh.camera.bottom = -half; sh.camera.near = .5; sh.camera.far = half * 8; sh.bias = -.0004; sh.normalBias = .03; sh.radius = 3; scene.add(R.sun, R.sun.target);
  const table = new T3.Mesh(new T3.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T3.ShadowMaterial({ opacity: .2 })); table.position.y = GROUND - .16; table.receiveShadow = true; scene.add(table);
  const camera = R.camera = new T3.PerspectiveCamera(cm.fov || 30, 1, .3, 300), lim = Object.assign({ th: .42, ph: [.98, 1.5], d: [.5, 1.25] }, cm.lim);
  const base = { th: cm.th || 0, ph: cm.ph == null ? 1.3 : cm.ph, d: cm.d || 12, t: vec(cm.t || [0, sz[2] * .42, 0]).multiplyScalar(K).setY((cm.t ? cm.t[1] : sz[2] * .42) * K + GROUND) };
  const cam = R.cam = { th: base.th, ph: base.ph, d: base.d, t: base.t.clone() }, goal = R.goal = { th: base.th, ph: base.ph, d: base.d, t: base.t.clone(), k: 1 }, par = { x: 0, y: 0 }; let fitD = base.d;
  R.base = base;                                                                                           /* a room may turn its own resting view (the park stands upright on a phone) */
  R.at = name => (d.at && d.at[name] ? new T3.Vector3().fromArray(d.at[name]) : null);                      /* a marked spot, in the room's own millimetres */
  R.world = p => root.localToWorld(vec(p).clone());                                                          /* …and where that is in the scene */

  /* everything that moves by itself or wakes under the pointer */
  const movers = R.movers = [], hots = R.hots = []; let hover = null, drag = null; const ptrs = new Map();
  R.hot = (o, h) => {                                                                                        /* make an object tappable; the pointer finds an unseen box around it, so small things are easy to hit */
    h = Object.assign({ o, name: o.name, tip: '', h: 0, on: true, pad: 1.25 }, h); root.updateWorldMatrix(true, true); const box = new T3.Box3().setFromObject(o), size = box.getSize(new T3.Vector3()), ctr = o.worldToLocal(box.getCenter(new T3.Vector3())), ws = o.getWorldScale(new T3.Vector3());
    h.proxy = new T3.Mesh(new T3.BoxGeometry(Math.max(size.x, .12) * h.pad / ws.x, Math.max(size.y, .12) * h.pad / ws.y, Math.max(size.z, .12) * h.pad / ws.z), new T3.MeshBasicMaterial({ visible: false })); h.proxy.position.copy(ctr); h.proxy.userData.hot = h; o.add(h.proxy); h.s0 = o.scale.clone(); hots.push(h); R.keysDirty = true; return h; };
  for (const name in d.anims || {}) { const o = R.named[name]; if (!o) continue; const a = d.anims[name], m = { o, name, a, p0: o.position.clone(), q0: o.quaternion.clone(), ang: 0, kick: 0, boost: 0, h: 0, hot: null, on: 1 }; movers.push(m); if (a.tap) m.hot = R.hot(o, { name: a.tap, tip: a.tip || '', mover: m }); }
  R.mover = name => movers.find(m => m.name === name);
  R.paint = name => { let m = made[name]; if (!m) { m = made[name] = new T3.MeshStandardMaterial({ color: C('#' + name.split('_')[1]) }); m.name = name; } if (!R.mats.has(m)) { adopt({ traverse() {} }, new Set([m])); R.mats.add(m); mood(R.mats, R.lamps); } return m; };
  R.relight = n => { R.lamps = n; mood(R.mats, n); };
  const fx = R.fx = makeFx(scene); for (const e of d.fx || []) { const o = R.named[e.o]; if (!o) continue; const m = R.mover(e.o), it = fx.add(e, o, m ? () => m.h : null); it.name = e.o; } fx.finish();
  R.emit = (name, kind) => fx.em.filter(e => e.name === name && (!kind || e.k === kind));

  /* cut-outs: the people (and anything else painted) stand in the set as flat figures that turn to face the viewer, and cast shadows of their own shape */
  const actors = R.actors = [];
  R.actor = o => {
    const c = document.createElement('canvas'); c.width = o.cw; c.height = o.ch; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.minFilter = T3.LinearFilter; tex.generateMipmaps = false;
    const mesh = new T3.Mesh(new T3.PlaneGeometry(o.w, o.h).translate(0, o.h / 2, 0), new T3.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .06, toneMapped: false, side: T3.DoubleSide })); mesh.position.copy(vec(o.at)); mesh.renderOrder = 3;
    if (o.shadow !== false) { mesh.castShadow = true; mesh.customDepthMaterial = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, map: tex, alphaTest: .5 }); }
    if (L.tint) mesh.material.color.copy(C(L.tint)); (o.parent || root).add(mesh); const a = { c, g: c.getContext('2d'), tex, mesh, draw: o.draw, face: o.face !== false, live: true, o }; actors.push(a); return a; };
  /* the two friends: modelled dolls (people3d.js) */
  const dolls = R.dolls = [];
  R.person = (who, o) => { const d = G.doll(R, who, o || {}); dolls.push(d); return d; };

  /* pictures: the model leaves frames on the walls, and the room's script says what goes in each */
  R.frames = {}; const loader = new T3.TextureLoader();
  R.hang = (name, src, o) => {
    const f = (d.frames || []).find(q => q.n === name); if (!f) return null; o = o || {}; let fr = R.frames[name];
    if (!fr) { const u = vec(f.u), v = vec(f.v), mesh = new T3.Mesh(new T3.PlaneGeometry(f.w, f.h), new T3.MeshBasicMaterial({ color: C('#efe6d2'), toneMapped: false })); mesh.position.copy(vec(f.p)); mesh.quaternion.setFromRotationMatrix(m4.makeBasis(u, v, new T3.Vector3().crossVectors(u, v))); mesh.name = name; root.add(mesh); fr = R.frames[name] = { f, mesh, name };
      fr.hot = R.hot(mesh, { name: 'frame:' + name, tip: o.tip || '', pad: 1.05, frame: fr }); }
    fr.src = src; fr.o = o; fr.hot.tip = o.tip || ''; fr.hot.tap = o.tap || null; fr.hot.on = o.tap !== false;
    if (src && src.getContext) { const tex = new T3.CanvasTexture(src); tex.encoding = T3.sRGBEncoding; fr.mesh.material.map = tex; fr.mesh.material.color.set(0xffffff); fr.mesh.material.needsUpdate = true; fr.tex = tex; }      /* a canvas the script paints itself */
    else if (src) loader.load(src, tex => { if (fr.src !== src) return; tex.encoding = T3.sRGBEncoding; const ia = tex.image.width / tex.image.height, fa = f.w / f.h; if (ia > fa) { tex.repeat.x = fa / ia; tex.offset.x = (1 - tex.repeat.x) * (o.fx == null ? .5 : o.fx); } else { tex.repeat.y = ia / fa; tex.offset.y = (1 - tex.repeat.y) * (o.fy == null ? .5 : 1 - o.fy); }
      fr.mesh.material.map = tex; fr.mesh.material.color.set(0xf4f4f4); fr.mesh.material.needsUpdate = true; fr.tex = tex; });
    if (o.play && !fr.badge) { const b = new T3.Mesh(new T3.CircleGeometry(Math.min(f.w, f.h) * .16, 3), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .92, toneMapped: false })); b.position.z = .06; fr.mesh.add(b); const ring = new T3.Mesh(new T3.CircleGeometry(Math.min(f.w, f.h) * .26, 24), new T3.MeshBasicMaterial({ color: 0x2c2a3d, transparent: true, opacity: .55, toneMapped: false })); ring.position.z = .03; fr.mesh.add(ring); fr.badge = b; }
    return fr; };
  for (const f of d.frames || []) if (f.key) R.hang(f.n, 'media/' + f.key + '.jpg', { tap: () => R.tap && R.tap('frame:' + f.n, R.frames[f.n].hot) });

  /* speech bubbles, pinned to a spot in the set */
  const says = []; R.say = (where, text, secs, cls) => { const el = document.createElement('div'); el.className = 'r3say' + (cls ? ' ' + cls : ''); el.textContent = text; over.append(el); const s = { el, where, life: secs || 2.2, t: 0 }; says.push(s); return s; };
  R.hush = () => { for (const s of says) s.el.remove(); says.length = 0; };
  R.flash = a => { over.style.background = a > .004 ? `rgba(255,252,240,${Math.min(1, a).toFixed(3)})` : ''; };          /* a camera flash, or any other white-out */

  /* the camera: a little parallax under the mouse, a limited turn by dragging, and wherever the room's script points it */
  R.refit = () => { R.fit(); if (!R.zoomed) goal.d = fitD; };
  R.pointAt = (e, y) => { aim(e); plane.set(up, -(y * K + GROUND)); return ray.ray.intersectPlane(plane, v3) ? root.worldToLocal(v3.clone()) : null; };
  R.fit = () => { const W = G.W, H = G.H, fw = Math.max(120, W - R.inset.l - R.inset.r), fh = Math.max(120, H - R.inset.t - R.inset.b), tan = Math.tan(camera.fov * Math.PI / 360), w = (cm.w || sz[0] + 8) * K, h = (cm.h || sz[2] + 6) * K;
    fitD = Math.max(w * H / (2 * tan * fw), h * H / (2 * tan * fh)) * (cm.pad || 1.04); camera.aspect = W / H; camera.setViewOffset(W, H, (R.inset.r - R.inset.l) / 2, (R.inset.b - R.inset.t) / 2, W, H); camera.updateProjectionMatrix(); };
  R.size = () => { const r = k3.renderer; r.setPixelRatio(k3.px ? k3.px() : Math.min(window.devicePixelRatio || 1, 2)); r.setSize(G.W, G.H, false); R.fit(); fx.scale.value = r.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); if (!R.zoomed) { goal.d = fitD; } };
  R.home = () => { R.zoomed = false; goal.th = base.th; goal.ph = base.ph; goal.d = fitD; goal.t.copy(base.t); goal.k = 1; };
  R.focus = (where, close, th, ph) => { R.zoomed = true; goal.t.copy(R.world(where)); goal.d = fitD * (close || .5); if (th != null) goal.th = th; if (ph != null) goal.ph = ph; };
  R.snap = () => { cam.th = goal.th; cam.ph = goal.ph; cam.d = goal.d; cam.t.copy(goal.t); };
  const aim = e => { const r = cv3.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); };
  const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const pick = e => { aim(e); const hit = ray.intersectObjects(hots.filter(h => h.on && seen(h.o) && (h.tap || h.drag || R.tap)).map(h => h.proxy), false)[0]; return hit ? hit.object.userData.hot : null; };
  const setHover = (h, e) => { if (hover !== h) { hover = h; cv3.style.cursor = h ? 'pointer' : 'grab'; if (R.hovered) R.hovered(h); } const show = !!(h && h.tip && e && e.pointerType === 'mouse'); tip.hidden = !show; if (show) { tip.textContent = h.tip; tip.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-170%)`; } };
  const fire = h => { if (!h || !h.on || (h.drag && !h.tap && !h.name)) return; h.kick = 1; if (h.mover) h.mover.kick = 1; if (h.tap) h.tap(h); else if (R.tap) R.tap(h.name, h); };
  const dragAt = e => { const h = drag.hot, g = h.drag; aim(e); if (g.y != null) plane.set(up, -(g.y * K + GROUND)); else plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(v4).negate(), h.o.getWorldPosition(v3)); return ray.ray.intersectPlane(plane, v3) ? root.worldToLocal(v3.clone()) : null; };
  R.down = e => { cv3.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { moved: 0, pinch: 0 }; const h0 = ptrs.size === 1 ? pick(e) : null; if (h0 && h0.drag) { drag.hot = h0; hover = h0; const p = dragAt(e); if (h0.drag.start) h0.drag.start(h0, p, e); } if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag.pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
  R.move = e => { const p = ptrs.get(e.pointerId); par.x = e.clientX / G.W * 2 - 1; par.y = e.clientY / G.H * 2 - 1;
    if (!p || !drag) { if (e.pointerType === 'mouse') setHover(pick(e), e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.hot) { const q = dragAt(e); if (q && drag.hot.drag.move) drag.hot.drag.move(drag.hot, q, e); return; }
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], q = Math.hypot(a.x - b.x, a.y - b.y); if (drag.pinch) { goal.d *= drag.pinch / q; R.zoomed = true; } drag.pinch = q; }
    else if (drag.moved > 6) { cv3.style.cursor = 'grabbing'; tip.hidden = true; goal.th -= dx * .0042; goal.ph -= dy * .003; }
    goal.th = clamp(goal.th, base.th - lim.th, base.th + lim.th); goal.ph = clamp(goal.ph, lim.ph[0], lim.ph[1]); goal.d = clamp(goal.d, fitD * lim.d[0], fitD * lim.d[1]); };
  R.up = e => { const was = drag; ptrs.delete(e.pointerId); if (!ptrs.size) drag = null; if (!was) return; cv3.style.cursor = hover ? 'pointer' : 'grab';
    if (was.hot) { if (was.hot.drag.end) was.hot.drag.end(was.hot, e); if (was.moved <= 6 && e.type === 'pointerup') fire(was.hot); if (e.pointerType !== 'mouse') hover = null; return; } if (was.moved <= 6 && e.type === 'pointerup') { const h = pick(e); if (h) { fire(h); return; } touch(e); if (R.miss) R.miss(e); } };
  /* touch one of the friends and she answers; if the other is close by, she often joins in */
  const near = new T3.Box3(), hit = new T3.Vector3();
  const touch = e => { aim(e); let best = null, bd = 1e9; for (const p of dolls) { if (!p.j || !seen(p.mesh)) continue; near.setFromObject(p.mesh); if (ray.ray.intersectBox(near, hit)) { const q = hit.distanceTo(camera.position); if (q < bd) { bd = q; best = p; } } } if (!best) return; const n = best.play(); if (!n) return; R.answered(best, n);
    const o = dolls.find(p => p !== best && p.j && seen(p.mesh) && p.mesh.position.distanceTo(best.mesh.position) < 22); if (o && (n === 'dance' || n === 'hop' || n === 'heart' || Math.random() < .4)) setTimeout(() => { if (cur === R && o.play(n)) R.answered(o, n); }, 260); };
  R.answered = (p, n) => { const f = p.who === 'j' ? 587 : 494; if (n === 'giggle') [0, .1, .2, .3].forEach((d, i) => G.tone(f * (1.5 - i * .08), .08, 'sine', .03, d)); else [1, 1.25, 1.5].forEach((k, i) => G.tone(f * k, .18, 'sine', .032, i * .07)); p.say.getWorldPosition(hit); if (n === 'heart' || n === 'wave') fx.burst('heart', hit, n === 'heart' ? 9 : 3, .3); else if (n === 'twirl' || n === 'dance' || n === 'hop') fx.burst('confetti', hit, 8, .35); };
  R.wheel = e => { e.preventDefault(); R.zoomed = true; goal.d = clamp(goal.d * Math.exp(clamp(e.deltaY, -120, 120) * .0014), fitD * lim.d[0], fitD * lim.d[1]); };

  R.keysync = () => { R.keysDirty = false; keys.textContent = ''; for (const h of hots) { if (!h.tip || !h.on) continue; const b = document.createElement('button'); b.type = 'button'; b.textContent = h.tip; b.addEventListener('focus', () => setHover(h)); b.addEventListener('blur', () => { if (hover === h) setHover(null); }); b.addEventListener('click', () => fire(h)); keys.append(b); } };

  /* a pop-up book: the place stands itself up out of the floor, the walls first and then what is nearest the middle, each thing whole and
     about its own foot, a little too tall and then back. Only where things are drawn is changed, never the things themselves. */
  let rising = null; const mA = new T3.Matrix4(), mB = new T3.Matrix4(), bx = new T3.Box3();
  const rise = k => {
    if (k <= 0 || !rising) { root.updateWorldMatrix(true, true); rising = []; let far = 1; for (const o of [...S.gltf.scene.children, ...root.children]) { if (o === S.gltf.scene) continue; bx.setFromObject(o); if (bx.isEmpty()) continue; const c = bx.getCenter(new T3.Vector3()), big = o.name === 'room'; c.y = Math.max(GROUND, Math.min(bx.min.y, bx.max.y)); far = Math.max(far, c.length()); rising.push({ o, c, big }); } for (const it of rising) it.at = it.big ? 0 : .35 + .65 * Math.hypot(it.c.x, it.c.z) / far; }
    scene.updateMatrixWorld(); scene.autoUpdate = false;
    for (const it of rising) { const q = clamp((k * 1.9 - it.at) / .9, 0, 1), b = q - 1, e = q <= 0 ? .001 : 1 + 2.7 * b * b * b + 1.7 * b * b, w = it.big ? 1 : Math.max(.001, .4 * Math.min(1, e) + .6 * e); mA.makeTranslation(it.c.x, it.big ? GROUND : it.c.y, it.c.z).multiply(mB.makeRotationY(it.big ? 0 : (1 - q) * (1 - q) * .8)).multiply(mB.makeScale(w, e, w)).multiply(mB.makeTranslation(-it.c.x, it.big ? -GROUND : -it.c.y, -it.c.z)); it.o.traverse(n => n.matrixWorld.premultiply(mA)); }
    if (k > .98) rising = null; return true; };

  R.frame = dt => {
    const t = G.time, still = G.RM ? 0 : 1; dt = Math.min(dt, .1); TIME.value = t * still; if (R.keysDirty) R.keysync();
    for (const h of hots) { h.h = lerp(h.h, hover === h && h.on ? 1 : 0, 1 - Math.exp(-dt * 10)); h.kick = Math.max(0, (h.kick || 0) - dt * 2.4); if (!h.mover && !h.free) h.o.scale.copy(h.s0).multiplyScalar(1 + (h.grow == null ? .05 : h.grow) * h.h + .08 * Math.sin(h.kick * Math.PI)); }
    for (const m of movers) { const o = m.o, a = m.a, h = m.hot ? m.hot.h : m.h; o.position.copy(m.p0); o.quaternion.copy(m.q0); m.kick = Math.max(0, m.kick - dt * 2.2); m.boost *= Math.exp(-dt * .9); const on = m.on * still;
      if (a.lift) o.position.addScaledVector(v3.fromArray(a.lift), h);
      if (a.bob) o.position.y += Math.sin(t * a.bob[1] + a.bob[2]) * a.bob[0] * on;
      if (a.slide) o.position.addScaledVector(v3.fromArray(a.slide[0]), Math.sin(t * a.slide[2] + (a.slide[3] || 0)) * a.slide[1] * on);
      if (m.kick) o.position.y += Math.sin(m.kick * Math.PI) * (a.hop == null ? 1.2 : a.hop);
      if (a.spin) { m.ang += dt * (a.spin[1] * on + h * a.spin[2] + m.boost); o.quaternion.multiply(qa.setFromAxisAngle(v3.fromArray(a.spin[0]), m.ang)); }
      if (a.swing) o.quaternion.multiply(qa.setFromAxisAngle(v3.fromArray(a.swing[0]), Math.sin(t * a.swing[2] + a.swing[3]) * (a.swing[1] * on + (h + Math.sin(m.kick * Math.PI)) * a.swing[4])));
      if (a.open) o.quaternion.multiply(qa.setFromAxisAngle(v3.fromArray(a.open[0]), a.open[1] * (m.open == null ? h : m.open)));
      if (m.hot && !a.lift && !a.open) o.scale.copy(m.hot.s0).multiplyScalar(1 + .05 * h); if (m.after) m.after(m, dt, t); }
    /* the camera settles towards where it has been asked to be */
    const k = 1 - Math.exp(-dt * 5), px = drag || G.RM ? 0 : par.x * .05, py = drag || G.RM ? 0 : par.y * .025; cam.th = lerp(cam.th, goal.th - px, k); cam.ph = lerp(cam.ph, goal.ph - py, k); cam.d = lerp(cam.d, goal.d, k); cam.t.lerp(goal.t, k);
    if (R.view) R.view(camera, dt); else { camera.position.set(cam.t.x + Math.sin(cam.th) * Math.sin(cam.ph) * cam.d, cam.t.y + Math.cos(cam.ph) * cam.d, cam.t.z + Math.cos(cam.th) * Math.sin(cam.ph) * cam.d); camera.lookAt(cam.t); } camera.updateMatrixWorld();
    for (const p of dolls) if (p.mesh.visible) p.pose(dt, t);
    for (const a of actors) { if (!a.mesh.visible) continue; if (a.live && a.draw) { a.g.setTransform(1, 0, 0, 1, 0, 0); a.g.clearRect(0, 0, a.c.width, a.c.height); a.draw(a.g, a.c.width, a.c.height, t); a.tex.needsUpdate = true; }
      if (a.face) { a.mesh.getWorldPosition(v3); a.mesh.rotation.y = Math.atan2(camera.position.x - v3.x, camera.position.z - v3.z) * (a.o.turn == null ? .6 : a.o.turn); } }
    fx.frame(dt, t, still, R.lamps, GROUND);
    for (let i = says.length - 1; i >= 0; i--) { const s = says[i]; s.t += dt; if (s.t > s.life) { s.el.remove(); says.splice(i, 1); continue; } const w = s.where.mesh ? s.where.mesh.getWorldPosition(v4).setY(v4.y + s.where.o.h * K * (s.where.o.sayY || .95)) : s.where.isObject3D ? s.where.getWorldPosition(v4) : v4.copy(s.where); v3.copy(w).project(camera);
      let x = (v3.x + 1) / 2 * G.W; if (Math.abs(v3.x) < 1.2) { s.w = s.w || s.el.offsetWidth / 2 + 10; x = clamp(x, s.w, Math.max(s.w, G.W - s.w)); }                 /* kept whole at the sides of a narrow screen */
      s.el.style.opacity = Math.min(1, s.t * 6, (s.life - s.t) * 3); s.el.style.transform = `translate(${x.toFixed(1)}px,${((1 - v3.y) / 2 * G.H - s.t * 6).toFixed(1)}px) translate(-50%,-100%)`; }
    const up3 = k3.POP.value < 1 && rise(k3.POP.value); k3.renderer.shadowMap.needsUpdate = true; if (k3.look) k3.look.render(scene, camera, R.look); else k3.renderer.render(scene, camera); if (up3) scene.autoUpdate = true;
  };
  R.show = () => { mood(R.mats, R.lamps); R.size(); R.home(); R.snap(); R.keysync(); };
  R.close = () => { if (cur !== R) return; cur = null; R.hush(); R.flash(0); tip.hidden = true; keys.textContent = ''; over.hidden = true; cv3.hidden = true; G.cv.style.visibility = ''; hover = null; drag = null; ptrs.clear(); };
  R.project = p => { v3.copy(R.world(p)).project(camera); return [(v3.x + 1) / 2 * G.W, (1 - v3.y) / 2 * G.H]; };
}

cv3.addEventListener('pointerdown', e => { if (cur) cur.down(e); });
cv3.addEventListener('pointermove', e => { if (cur) cur.move(e); });
cv3.addEventListener('pointerup', e => { if (cur) cur.up(e); }); cv3.addEventListener('pointercancel', e => { if (cur) cur.up(e); });
cv3.addEventListener('wheel', e => { if (cur) cur.wheel(e); }, { passive: false });

/* The newer games have no markup of their own in the page. This builds the usual furniture for one: a line of help, any counters,
   the sound and leave buttons, a row of actions along the bottom, and an ending card. */
function ui(id, o) {
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (tag === 'button') e.type = 'button'; return e; };
  const root = mk('div'), hud = mk('div', 'over g3hud'), step = mk('p', 'pill step'), row = mk('div', 'krow'), U = { root, step, pills: {}, btn: {}, end: {} }; root.id = id + 'ui'; root.hidden = true; step.setAttribute('aria-live', 'polite');
  for (const k of o.pills || []) { U.pills[k] = mk('span', 'pill'); row.append(U.pills[k]); }
  const sound = mk('button', 'small snd'), leave = mk('button', 'small out', 'Back to the map'), label = () => { sound.textContent = G.sound ? 'Sound on' : 'Sound off'; sound.setAttribute('aria-pressed', G.sound); };
  sound.addEventListener('click', () => { G.sound = !G.sound; label(); }); if (o.out) leave.classList.add(o.out); leave.addEventListener('click', () => G.go(o.out && G.scenes[o.out] ? o.out : 'map')); row.append(sound, leave); hud.append(step, row); root.append(hud);
  const bar = U.bar = mk('div', 'over g3bar'); for (const [k, text] of o.bar || []) { U.btn[k] = mk('button', null, text); bar.append(U.btn[k]); } root.append(bar);
  const sheet = U.end.root = mk('div', 'over sheet'), paper = mk('div', 'paper'); sheet.hidden = true; U.end.h = mk('h2'); U.end.p = mk('p'); paper.append(U.end.h, U.end.p);
  for (const [k, text, alt] of o.end || []) { U.end[k] = mk('button', alt ? 'alt' : null, text); paper.append(U.end[k]); } sheet.append(paper); root.append(sheet); document.body.append(root);
  /* a panel down the side (along the bottom on a phone): tabs, a body the game fills with headings and chips, and a foot for its main buttons */
  if (o.tabs) { const panel = U.panel = mk('div', 'g3panel'), tabs = mk('div', 'g3tabs'), body = U.body = mk('div', 'g3body'), foot = U.foot = mk('div', 'g3foot'); U.tab = o.tabs[0][0]; U.tabs = {};
    for (const [k, text] of o.tabs) { const b = U.tabs[k] = mk('button', null, text); b.addEventListener('click', () => { if (U.tab === k) return; U.tab = k; U.render(); }); tabs.append(b); }
    for (const [k, text, alt] of o.foot || []) { U.btn[k] = mk('button', alt ? 'alt' : null, text); foot.append(U.btn[k]); } panel.append(tabs, body, foot); root.insertBefore(panel, sheet);
    U.head = t => { const h = mk('h3', null, t), row = mk('div', 'chips'); body.append(h, row); return row; };
    U.chip = (row, text, sw, pressed, fn) => { const b = mk('button', 'chip'); if (pressed != null) b.setAttribute('aria-pressed', !!pressed); if (sw) { const d = mk('span', 'sw'); d.style.background = sw; b.append(d); } b.append(text); b.addEventListener('click', fn); row.append(b); return b; };
    U.note = t => { const p = mk('p', null, t); body.append(p); return p; };
    U.render = () => { body.textContent = ''; for (const k in U.tabs) U.tabs[k].setAttribute('aria-pressed', k === U.tab); if (U.fill) U.fill(U.tab); };
    U.inset = R => { const r = panel.getBoundingClientRect(), land = G.W > G.H; R.inset = land ? { l: 0, t: 44, r: G.W - r.left + 8, b: 0 } : { l: 0, t: 58, r: 0, b: G.H - r.top + 4 }; R.size(); }; }
  U.show = () => { root.hidden = false; sheet.hidden = true; label(); if (U.render) U.render(); }; U.hide = () => { root.hidden = true; sheet.hidden = true; }; return U;
}

G.room3 = {
  want, warm, ui, ready: id => !!(k3.ok && store[id] && store[id].state === 'ready'), coming: id => !!(store[id] && store[id].state === 'loading'),
  /* Put a room's set on show. Comes back empty if it cannot be (then the room paints itself as it always did). */
  open(id, label) {
    const S = store[id]; if (!k3.ok || !S || S.state !== 'ready') { want(id); return null; }
    try { S.room = S.room || new Room(id, S); } catch (err) { S.state = 'missing'; console.warn('The set for ' + id + ' could not be built; the painted room is used.', err); return null; }
    if (cur && cur !== S.room) cur.close(); cur = S.room; cv3.hidden = false; over.hidden = false; G.cv.style.visibility = 'hidden'; cv3.style.cursor = 'grab'; cv3.setAttribute('aria-label', label || 'The room, as a small stage set. What can be tapped is also a button.'); cur.show(); return cur;
  },
  get cur() { return cur; }, GROUND, store
};
})();
