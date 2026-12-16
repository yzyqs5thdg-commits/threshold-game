/* The ring: Meher and Jana have it out, and nobody is hurt. Big soft gloves, stars, and at the end the kind of dust cloud fights
   happen inside in cartoons. It is a fair fight: the same rules for both, and either can be knocked out. The player picks a corner
   and the other fights back on her own. Tap (or the button, or the space bar) to bonk; hold Guard to block. A bonk thrown into a
   guard is wasted and leaves whoever threw it dazed for a moment; a guard cannot be held for long. Whoever is about to swing
   draws her glove back first, so it can be seen coming. Ten bonks land and it is a knockout: the loser lies down, sees stars,
   and sticks her tongue out.
   The ring and the two of them are modelled in world/rooms/ring.py: each fighter is a handful of parts made about its own joint
   (body, head with its hair, legs, upper arms, forearms with their gloves), which this script puts together and moves; the face is
   painted onto the head as ever, so it can change. A 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, NEED = 10, WORDS = ['Bonk.', 'Pow.', 'Boop.', 'Bap.', 'Thwack.', 'Oof.'], NAME = { f: 'Meher', j: 'Jana' }, OTHER = { f: 'j', j: 'f' };
const HIP = 4.4, NECK = 4.75, HEAD_C = 2.45, HEAD_R = 2.6, SC = 1.15, LEAD = { f: 'R', j: 'L' }, SIDE = { L: 1, R: -1 };          /* the same measures the model was made to */
let U = null, R3 = null, active = false, me = 'f', hold = false, keyHold = false;
const S = { fin: -1, ko: 0, done: false, endT: -1, said: 0, lost: null };
const mk = dir => ({ dir, hits: 0, punch: 0, landed: false, guard: 0, up: false, upT: 0, cool: 0, jolt: 0, stun: 0, wind: 0, ai: 'idle', at: 1.6, expr: 'smile' });
const F = { f: mk(1), j: mk(-1) };

function setStep() {
  if (!U) return; const you = F[me], her = NAME[OTHER[me]], live = R3 && !S.done && S.fin < 0;
  U.pills.count.textContent = `Meher ${F.f.hits} · Jana ${F.j.hits}`; U.btn.hit.hidden = U.btn.guard.hidden = !live; U.btn.swap.hidden = !R3 || (S.fin >= 0 && !S.done); U.btn.swap.textContent = G.W < 520 ? 'Swap' : `Play as ${her}`; U.btn.swap.setAttribute('aria-label', `Play as ${her}`);
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'The ring is being put up…' : 'This game needs 3D, which is not available here.') : S.done ? 'Knockout.' : S.fin >= 0 ? 'Oh no.' : you.stun > .3 ? 'Dazed. Shake it off.' : `You are ${NAME[me]}. Tap to bonk. Hold Guard when ${her} draws her glove back. First to ${NEED}.`;
}
function reset() {
  Object.assign(S, { fin: -1, ko: 0, done: false, endT: -1, lost: null }); hold = keyHold = false;
  for (const q of ['f', 'j']) Object.assign(F[q], { hits: 0, punch: 0, landed: false, guard: 0, up: false, upT: 0, cool: 0, jolt: 0, stun: 0, wind: 0, ai: 'idle', at: 1.2 + Math.random() });
  if (U) U.end.root.hidden = true; if (R3) R3.hush(); setStep();
}
function swing(q) { const a = F[q]; if (!R3 || S.done || S.fin >= 0 || a.punch > 0 || a.stun > 0 || a.up) return false; a.punch = .001; a.landed = false; a.wind = 0; tone(q === 'f' ? 300 : 340, .08, 'triangle', .04, 0, 1.8); return true; }
const bonk = () => swing(me);

/* ------------------------------------------------------------------ putting a fighter together out of the model's parts */
function rig(who) {
  const R = R3, T3 = R.T3, N = R.named, p = who + '_', root = new T3.Group(), hips = new T3.Group(), g = { root, hips, arm: {}, leg: {} };
  const put = (o, parent, x, y, z) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(0, 0, 0); return o; };
  root.rotation.order = 'YXZ'; root.scale.setScalar(SC); R.root.add(root); hips.position.y = HIP; root.add(hips);
  g.body = put(N[p + 'body'], hips, 0, 0, 0); g.head = put(N[p + 'head'], g.body, 0, NECK, 0);
  for (const s of ['L', 'R']) { const up = put(N[p + 'arm' + s], g.body, SIDE[s] * 1.95, 3.4, 0), fo = put(N[p + 'fore' + s], up, 0, -2.2, 0); up.rotation.order = 'YXZ'; g.arm[s] = { up, fo }; g.leg[s] = put(N[p + 'leg' + s], root, SIDE[s] * .82, HIP, 0); }
  /* the face: painted on a patch of sphere that sits just proud of the head, so the skin shows through round the features */
  const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.anisotropy = 4;
  const face = new T3.Mesh(new T3.SphereGeometry(HEAD_R * 1.014, 28, 20, Math.PI / 2 - 1, 2, Math.PI / 2 - 1, 2), new T3.MeshStandardMaterial({ map: tex, transparent: true, roughness: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.position.y = HEAD_C; face.scale.y = .97; face.renderOrder = 3; g.head.add(face); g.face = { g: c.getContext('2d'), tex, key: '' };
  g.say = new T3.Object3D(); g.say.position.set(0, HEAD_C + 4.4, 0); g.head.add(g.say); g.v = new T3.Vector3();
  return g;
}
function paintFace(who, g, expr, blink) {
  const key = expr + (blink ? 'b' : '') + (who === 'j' ? JSON.stringify(G.look) : ''); if (g.face.key === key) return; g.face.key = key;
  const c = g.face.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.translate(128, 128); G.faceFeatures(c, who, { r: 112, expr, blink }); g.face.tex.needsUpdate = true;
}
function pose(who, t) {
  const a = F[who], g = R3.my.rig[who], at = R3.my[who + '0'], d = a.dir, lead = LEAD[who], rear = lead === 'L' ? 'R' : 'L', tw = lead === 'R' ? 1 : -1, still = G.RM ? 0 : 1;
  const ext = a.punch > 0 ? Math.sin(clamp(a.punch, 0, 1) * Math.PI) : 0, gd = a.guard * (1 - ext), wd = a.wind * (1 - ext), lost = S.done && who === S.lost, won = S.done && !lost, ko = lost ? sm(S.ko) : 0, bob = Math.sin(t * 7 + (who === 'j' ? 1.4 : 0)) * still;
  /* where she stands and which way she is turned: three-quarters to the front always (so her face is never lost behind her hair), flat on her back at the end */
  const lunge = ext * 3.3, yaw = lost ? lerp(d * .62, d * Math.PI / 2, ko) : won ? d * .3 : d * (.62 + .3 * ext + .16 * wd);
  g.root.position.set(S.done ? (lost ? d * (G.W < 520 ? 1.2 : 3.6) : -d * (G.W < 520 ? 6.6 : 9)) : at.x + d * (lunge - a.jolt * 1.1 - a.wind * .7), at.y + ko * 1.7 + (won ? Math.abs(Math.sin(t * 6)) * .5 * still : 0), at.z + (lost ? .4 : 0)); g.root.rotation.set(-ko * Math.PI / 2, yaw, 0);
  g.hips.position.y = HIP + (lost ? 0 : bob * .1); g.hips.rotation.set(lost ? 0 : .1 + ext * .1 - a.jolt * .35 - wd * .12, lost ? 0 : tw * (ext * .1 - wd * .35), lost ? 0 : -d * ext * .14);
  g.head.rotation.set(-a.jolt * .35 + (won ? -.12 : 0), 0, lost ? 0 : Math.sin(t * 1.3 + d) * .04 * still);
  /* arms: gloves up in a stance, higher in a guard, one drawn back, one thrown, both in the air, or flung out */
  for (const s of ['L', 'R']) { const A = g.arm[s], k = SIDE[s], isLead = s === lead;
    if (won) { A.up.rotation.set(0, 0, k * (2.55 + Math.sin(t * 9 + k) * .12 * still)); A.fo.rotation.set(-.3, 0, 0); }
    else if (lost) { A.up.rotation.set(0, 0, k * lerp(.3, 1.35, ko)); A.fo.rotation.set(-.25, 0, 0); }
    else if (isLead) { A.up.rotation.set(lerp(lerp(lerp(-.62, -1.02, gd), .7, wd), -2.05, ext), d * ext * .56, k * lerp(.24, .02, ext)); A.fo.rotation.set(lerp(lerp(lerp(-1.75, -2.05, gd), -2.15, wd), -.05, ext), 0, 0); }
    else { A.up.rotation.set(lerp(lerp(-.5, -1.02, gd), -.2, ext), 0, k * .24); A.fo.rotation.set(lerp(lerp(-1.9, -2.05, gd), -2.2, ext), 0, 0); }
    g.leg[s].rotation.set(lost ? 0 : (isLead ? -.2 : .16) - ext * (isLead ? .25 : -.2) + bob * .03, 0, k * (lost ? lerp(.06, .24, ko) : .07)); }
  a.expr = S.done ? (lost ? 'tongue' : 'joy') : a.jolt > .25 ? 'o' : a.stun > 0 ? 'pout' : a.punch > 0 ? 'grin' : a.up ? 'smirk' : 'smile';
  paintFace(who, g, a.expr, !G.RM && ((t + (who === 'f' ? 1.7 : 0)) % 3.6) < .12);
}
const headAt = who => R3.my.rig[who].head.getWorldPosition(R3.my.rig[who].v).add(R3.my.up);

function set3() {
  const R = R3, my = R.my, T3 = R.T3, col = c => new T3.Color(c).convertSRGBToLinear();
  R.tap = name => { if (name === 'bell') { tone(1568, .7, 'sine', .08); tone(2349, .5, 'sine', .04, .01); } };
  R.miss = () => bonk();
  for (const m of R.mats) { if (/^beam_/.test(m.name)) m.opacity = .045;                     /* the lamps' beams, kept faint so the fight can be seen */
    else if (m.name === 'plain_dcab82' || m.name === 'plain_f7d7bf') { m.roughness = .8; m.emissive.copy(m.color).multiplyScalar(.2); if (m.userData.det) m.userData.det.value = 0; }      /* skin stays smooth: no grain on it */
    else if (/^plain_(17141d|241c24)$/.test(m.name)) { m.color.copy(col('#2c2735')); m.roughness = .34; m.emissive.copy(col('#17141d')).multiplyScalar(.5); }      /* black hair, with enough light in it to show its shape */
    else if (/^plain_(4e4a66|5c3725|8a5632|b47a44|deaa70)$/.test(m.name)) { m.roughness = .4; m.emissive.copy(m.color).multiplyScalar(.3); }      /* hair has a sheen */      /* skin keeps its own colour in the shade */
    else if (m.name === 'plain_7a2a5b' || m.name === 'plain_5a1e44') { const c = G.janaTop(); m.color.copy(col(c ? (m.name === 'plain_7a2a5b' ? c.top : c.leg || c.dark || c.top) : '#' + m.name.slice(6))); } }      /* Jana fights in whatever she chose in the wardrobe */
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.up = new T3.Vector3(0, HEAD_C * SC * R.K, 0); my.f0 = R.at('pf'); my.j0 = R.at('pj'); my.rig = { f: rig('f'), j: rig('j') };
  /* the cloud: a heap of puffs that will not keep still, and a glove of each colour somewhere in it */
  const puff = new T3.MeshStandardMaterial({ color: col('#f6f1e6'), roughness: 1 }), ico = new T3.IcosahedronGeometry(1, 2); my.cloud = new T3.Group(); my.cloud.position.set(0, my.f0.y + 6.4, my.f0.z); my.cloud.visible = false; R.root.add(my.cloud);
  my.puffs = Array.from({ length: 13 }, (q, i) => { const m = new T3.Mesh(ico, i % 4 === 3 ? new T3.MeshStandardMaterial({ color: col('#e2d8c6'), roughness: 1 }) : puff); m.castShadow = true; my.cloud.add(m); return m; });
  my.mitts = ['#d8262c', '#2f62c0'].map(c => { const m = new T3.Mesh(ico, new T3.MeshStandardMaterial({ color: col(c), roughness: .5 })); m.scale.setScalar(1.3); m.castShadow = true; my.cloud.add(m); return m; });
}
/* q has landed one on the other */
function hit(q) {
  const R = R3, my = R.my, o = OTHER[q], a = F[q], b = F[o]; a.hits++; b.jolt = 1; b.stun = Math.max(b.stun, .3); b.wind = 0; b.up = false; if (o !== me) { b.ai = 'idle'; b.at = Math.max(b.at, .45); }
  tone(180, .12, 'square', .07); tone(120, .16, 'triangle', .08, .03); tone(900 + a.hits * 60, .08, 'sine', .04, .06);
  if (!G.RM) R.fx.burst('spark', headAt(o), 10, .9);
  R.say(my.rig[o].say, WORDS[S.said++ % WORDS.length], .8);
  if (a.hits >= NEED) { S.lost = o; S.fin = 0; R.hush(); for (const k of ['f', 'j']) Object.assign(F[k], { up: false, wind: 0 }); [220, 196, 174, 155].forEach((n, i) => tone(n, .2, 'sawtooth', .04, i * .1)); }
  setStep();
}
function update(dt) {
  const R = R3, my = R.my, t = G.time, k = 1 - Math.exp(-dt * 16), dazed = F[me].stun > .3;
  if (S.frozen) { pose('f', t); pose('j', t); return; }                                    /* (held still, for looking at) */
  for (const q of ['f', 'j']) {
    const a = F[q], o = OTHER[q], b = F[o]; a.jolt = Math.max(0, a.jolt - dt * 2.6); a.stun = Math.max(0, a.stun - dt); a.cool = Math.max(0, a.cool - dt); if (S.fin >= 0 || S.done) continue;
    /* what she means to do: the player by hand, the other by herself (she gives a swing away by drawing her glove back) */
    if (q === me) { const want = (hold || keyHold) && a.stun <= 0 && a.cool <= 0 && a.punch === 0; if (want && !a.up) { a.up = true; a.upT = 0; } else if (!want) a.up = false; }
    else if (a.stun > 0) { a.ai = 'idle'; a.up = false; a.at = Math.max(a.at, .35); }
    else { a.at -= dt;
      if (a.ai === 'idle' && a.at <= 0) { if (Math.random() < .58) { a.ai = 'wind'; a.at = .46; R.say(my.rig[q].say, '!', .45); } else if (a.cool <= 0) { a.ai = 'guard'; a.up = true; a.upT = 0; a.at = .7 + Math.random() * .5; } else a.at = .3; }
      else if (a.ai === 'wind' && a.at <= 0) { swing(q); a.ai = 'idle'; a.at = .9 + Math.random() * 1.3; }
      else if (a.ai === 'guard' && (a.at <= 0 || !a.up)) { a.up = false; a.ai = 'idle'; a.at = .5 + Math.random() * 1.1; } }
    /* a guard tires: it cannot be held for long, and needs a moment before it can go up again */
    if (a.up) { a.upT += dt; if (a.upT > 1.3) { a.up = false; a.cool = .9; } }
    a.guard = lerp(a.guard, a.up ? 1 : 0, k); a.wind = lerp(a.wind, q !== me && a.ai === 'wind' ? 1 : 0, k);
    if (a.punch > 0) { a.punch += dt / .3;
      if (!a.landed && a.punch >= .5) { a.landed = true; if (b.guard > .55) { tone(140, .1, 'square', .05); tone(240, .1, 'square', .04, .08); R.say(my.rig[o].say, 'Ha.', .8); a.stun = .85; a.jolt = .6; if (q === me) setStep(); } else hit(q); }
      if (a.punch >= 1) a.punch = 0; }
  }
  if (S.fin < 0 && !S.done && dazed && F[me].stun <= .3) setStep();
  /* the end of it: the cloud, then one of them lying down */
  const inCloud = S.fin >= 0 && !S.done; my.cloud.visible = inCloud; my.rig.f.root.visible = my.rig.j.root.visible = !inCloud;
  if (inCloud) { S.fin += dt; const r = G.R(7 + (G.RM ? 0 : Math.floor(t * 12)));
    my.puffs.forEach((m, i) => { const a = i / 13 * TAU + r() * .6, e = (r() - .5) * 1.6, d = i ? 2 + r() * 3.2 : 0, s = i ? 1.8 + r() * 1.5 : 3.6; m.position.set(Math.cos(a) * Math.cos(e) * d * 1.25, Math.sin(e) * d * .8, Math.sin(a) * Math.cos(e) * d * .7); m.scale.setScalar(s); });
    my.mitts.forEach(m => { const a = r() * TAU, e = (r() - .3) * 1.2; m.position.set(Math.cos(a) * 6.2, Math.sin(e) * 4.4, Math.sin(a) * 2.2 + 1.2); });
    if (!G.RM && Math.random() < dt * 16) { tone(90 + Math.random() * 160, .07, 'square', .035); R.fx.burst('spark', R.world(my.v.set((Math.random() - .5) * 13, my.f0.y + 3 + Math.random() * 9, my.f0.z + 2)), 2, .6); }
    if (S.fin > (G.RM ? .4 : 2.4)) { const w = OTHER[S.lost]; S.done = true; S.endT = 2.6; for (const q of ['f', 'j']) Object.assign(F[q], { guard: 0, punch: 0, wind: 0, jolt: 0, stun: 0 }); U.end.p.textContent = `${NAME[w]} wins. ${NAME[S.lost]} is only resting.`; tone(140, .3, 'triangle', .08); [523, 659, 784, 1047].forEach((n, i) => tone(n, .3, 'sine', .06, .3 + i * .12)); setStep(); } }
  pose('f', t); pose('j', t);
  if (S.done) { S.ko = Math.min(1, S.ko + dt * 2.4); if (!G.RM && S.ko >= 1 && Math.random() < dt * 6) { const a = t * 3, h = headAt(S.lost); h.x += Math.cos(a) * 1.8 * R.K; h.y += (2.4 + Math.sin(a) * .6) * R.K; R.fx.burst('spark', h, 1, .15); }
    if (S.endT > 0) { S.endT -= dt; if (S.endT <= 0) { U.end.root.hidden = false; U.end.again.focus(); } } }
}
function layout() { setStep(); if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 70 }; R3.size(); R3.my.cam = ''; } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a2038'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('ring')) open3(); return; }
  update(Math.min(dt, .05)); const tall = G.H > G.W * 1.05, want = tall ? 't' : 'w'; if (R3.my.cam !== want) { R3.my.cam = want; if (tall) R3.focus([0, R3.my.f0.y + 7.5, 0], .6, 0); else R3.home(); R3.snap(); }
  R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('ring', 'A small boxing ring under bright lamps, with a row of pigeons in hats watching. Meher and Jana face each other in big soft gloves. Tap anywhere, or the Bonk button, to throw a bonk; hold the Guard button to block.') : null; if (R3) { set3(); layout(); } setStep(); }
function build() {
  U = G.room3.ui('rg', { pills: ['count'], bar: [['guard', 'Guard'], ['hit', 'Bonk'], ['swap', 'Play as Jana']], end: [['again', 'Rematch'], ['back', 'Back to the map', true]] }); U.end.h.textContent = 'Knockout'; U.bar.style.alignContent = 'flex-end'; U.bar.style.flexWrap = 'nowrap';
  U.btn.hit.addEventListener('click', bonk);
  const gb = U.btn.guard, down = e => { e.preventDefault(); hold = true; }, up = () => { hold = false; }; gb.addEventListener('pointerdown', down); gb.addEventListener('pointerup', up); gb.addEventListener('pointerleave', up); gb.addEventListener('pointercancel', up); gb.style.touchAction = 'none'; gb.style.userSelect = 'none';
  gb.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); keyHold = true; } }); gb.addEventListener('keyup', () => { keyHold = false; });
  U.btn.swap.addEventListener('click', () => { U.btn.swap.blur(); me = OTHER[me]; reset(); tone(660, .1, 'sine', .05); tone(880, .14, 'sine', .04, .08); });
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey || (e.target && e.target.tagName === 'BUTTON')) return; if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); bonk(); } else if (e.key === 'ArrowDown' || e.key === 'g' || e.key === 'G' || e.key === 'Shift') { e.preventDefault(); keyHold = true; } });
  addEventListener('keyup', e => { if (e.key === 'ArrowDown' || e.key === 'g' || e.key === 'G' || e.key === 'Shift') keyHold = false; }); addEventListener('blur', () => { hold = keyHold = false; });
  U.end.again.addEventListener('click', () => { reset(); tone(1568, .5, 'sine', .07); }); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.ring = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); reset(); open3(); if (R3) { tone(1568, .7, 'sine', .07); tone(2349, .5, 'sine', .035, .01); } },
  leave() { active = false; hold = keyHold = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, F, bonk, guard(v) { keyHold = !!v; }, get me() { return me; }, get R3() { return R3; } }
};
})();
