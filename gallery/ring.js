/* The ring: Meher and Jana have it out, and nobody is hurt. Big soft gloves, stars, and at the end the kind of dust cloud fights
   happen inside in cartoons. It is a fair fight: the same rules for both, and either can be knocked out. The player picks a corner
   and the other fights back on her own. Tap (or the button, or the space bar) to bonk; hold Guard to block. A bonk thrown into a
   guard is wasted and leaves whoever threw it dazed for a moment; a guard cannot be held for long. Whoever is about to swing
   draws her glove back first, so it can be seen coming. Ten bonks land and it is a knockout: the loser sits down on the canvas and sees stars.
   The ring is world/rooms/ring.py; the two of them are drawn (people3d.js, toon-girl.js). Where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, NEED = 10, WORDS = ['Bonk.', 'Pow.', 'Boop.', 'Bap.', 'Thwack.', 'Oof.'], NAME = { f: 'Meher', j: 'Jana' }, OTHER = { f: 'j', j: 'f' };
const LEAD = { f: 'R', j: 'L' }, SIDE = { L: 1, R: -1 };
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

/* ------------------------------------------------------------------ how each of them stands, for what she is doing. The two are drawn (people3d.js) */
function pose(who, t) {
  const a = F[who], d3 = R3.my.rig[who], st = d3.state, at = R3.my[who + '0'], d = a.dir, lead = LEAD[who], tw = lead === 'R' ? 1 : -1, still = G.RM ? 0 : 1;
  const ext = a.punch > 0 ? Math.sin(clamp(a.punch, 0, 1) * Math.PI) : 0, gd = a.guard * (1 - ext), wd = a.wind * (1 - ext), lost = S.done && who === S.lost, won = S.done && !lost, ko = lost ? sm(S.ko) : 0, bob = Math.sin(t * 7 + (who === 'j' ? 1.4 : 0)) * still;
  /* three-quarters to the front always, so her face is never lost; at the end one of them sits down on the canvas with her legs out in front */
  const lunge = ext * 5.6, narrow = G.W < 520; d3.mesh.position.set(S.done ? (lost ? d * (narrow ? 1.6 : 3.6) : -d * (narrow ? 6.2 : 8)) : at.x + d * (lunge - a.jolt * 1.1 - a.wind * .7), at.y + (won ? Math.abs(Math.sin(t * 6)) * .5 * still : bob * .1 * (1 - ko)), at.z + (lost ? .4 : 0));
  st.yaw = lost ? lerp(d * .7, d * .35, ko) : won ? d * .25 : d * (.78 + .3 * ext + .16 * wd) + (lost ? 0 : tw * (ext * .1 - wd * .35)); st.sit = ko; st.seat = 1; st.lean = lost ? -.16 * ko : won ? 0 : .12 + ext * .16 - a.jolt * .4 - wd * .14; st.roll = lost || won ? 0 : -d * ext * .1; st.look = [lost ? 0 : -d * .18, lost ? .14 * ko : -a.jolt * .3]; st.tilt = lost ? Math.sin(t * 2.2) * .16 * ko * still : 0;
  for (const s of ['L', 'R']) { const k = SIDE[s], isLead = s === lead; let A, L;
    if (won) A = [0, 2.6 + Math.sin(t * 9 + k) * .12 * still, -.35, 0];
    else if (lost) A = [lerp(-.6, .35, ko), lerp(.3, .42, ko), -.2, 0];
    else if (isLead) A = [lerp(lerp(lerp(-.62, -1.02, gd), .7, wd), -1.62, ext), lerp(.24, .02, ext), lerp(lerp(lerp(-1.95, -2.2, gd), -2.15, wd), -.05, ext), d * k * ext * .3];
    else A = [lerp(lerp(-.5, -1.02, gd), -.2, ext), .24, lerp(lerp(-2.05, -2.2, gd), -2.2, ext), 0];
    if (lost) L = [lerp(-.1, -1.5, ko), lerp(.2, .12, ko)]; else if (won) L = [0, 0]; else L = [(isLead ? -.42 : .2) - ext * (isLead ? .3 : -.25), (isLead ? .42 : .34) + bob * .05 + ext * (isLead ? .15 : -.2)];
    st['arm' + s] = A; st['leg' + s] = L; }
  st.expr = S.done ? (lost ? 'tongue' : 'joy') : a.jolt > .25 ? 'o' : a.stun > 0 ? 'sad' : a.punch > 0 ? 'grin' : a.up ? 'smirk' : 'smile';
  d3.pose(1 / 60, t);
}
const headAt = who => R3.my.rig[who].say.getWorldPosition(R3.my.v2);

function set3() {
  const R = R3, my = R.my, T3 = R.T3, col = c => new T3.Color(c).convertSRGBToLinear();
  R.tap = name => { if (name === 'bell') { tone(1568, .7, 'sine', .08); tone(2349, .5, 'sine', .04, .01); } };
  R.miss = () => bonk();
  for (const m of R.mats) if (/^beam_/.test(m.name)) m.opacity = .045;                     /* the lamps' beams, kept faint so the fight can be seen */
  if (my.made) return; my.made = true; my.v = new T3.Vector3(); my.v2 = new T3.Vector3(); my.f0 = R.at('pf'); my.j0 = R.at('pj'); my.rig = {}; for (const q of ['f', 'j']) my.rig[q] = G.doll(R, q, { at: my[q + '0'], h: 17, state: { outfit: 'box', quick: true, hands: { L: 'fist', R: 'fist' } } });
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
  const inCloud = S.fin >= 0 && !S.done; my.cloud.visible = inCloud; my.rig.f.mesh.visible = my.rig.j.mesh.visible = !inCloud;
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
  U = G.stage.ui('rg', { pills: ['count'], bar: [['guard', 'Guard'], ['hit', 'Bonk'], ['swap', 'Play as Jana']], end: [['again', 'Rematch'], ['back', 'Back to the map', true]] }); U.end.h.textContent = 'Knockout'; U.bar.style.alignContent = 'flex-end'; U.bar.style.flexWrap = 'nowrap';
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
