/* The ring: Meher and Jana have it out, and nobody is hurt. Big soft gloves, stars, and at the end the kind of dust cloud fights
   happen inside in cartoons. It is a fair fight: the same rules for both, and either can be knocked out. The player picks a corner
   and the other fights back on her own. Tap (or the button, or the space bar) to bonk; hold Guard to block. A bonk thrown into a
   guard is wasted and leaves whoever threw it dazed for a moment; a guard cannot be held for long. Whoever is about to swing
   draws her glove back first, so it can be seen coming. Ten bonks land and it is a knockout: the loser lies down, sees stars,
   and sticks her tongue out. The ring is modelled in world/rooms/ring.py. A 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, NEED = 10, FH = 18, WORDS = ['Bonk.', 'Pow.', 'Boop.', 'Bap.', 'Thwack.', 'Oof.'], NAME = { f: 'Meher', j: 'Jana' }, OTHER = { f: 'j', j: 'f' };
let U = null, R3 = null, active = false, me = 'f', hold = false, keyHold = false;
const S = { fin: -1, ko: 0, done: false, endT: -1, said: 0, lost: null };
const mk = (dir, phase) => ({ hits: 0, punch: 0, landed: false, guard: 0, up: false, upT: 0, cool: 0, jolt: 0, stun: 0, wind: 0, ai: 'idle', at: 1.6, st: { dir, sc: 1.86, outfit: 'run', bib: false, walk: .22, phase } });
const F = { f: mk(1, 0), j: mk(-1, 1.4) };

function setStep() {
  if (!U) return; const you = F[me], her = NAME[OTHER[me]], live = R3 && !S.done && S.fin < 0;
  U.pills.count.textContent = `Meher ${F.f.hits} · Jana ${F.j.hits}`; U.btn.hit.hidden = U.btn.guard.hidden = !live; U.btn.swap.hidden = !R3 || (S.fin >= 0 && !S.done); U.btn.swap.textContent = G.W < 520 ? 'Swap' : `Play as ${her}`; U.btn.swap.setAttribute('aria-label', `Play as ${her}`);
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'The ring is being put up…' : 'This game needs 3D, which is not available here.') : S.done ? 'Knockout.' : S.fin >= 0 ? 'Oh no.' : you.stun > .3 ? 'Dazed. Shake it off.' : `You are ${NAME[me]}. Tap to bonk. Hold Guard when ${her} draws her glove back. First to ${NEED}.`;
}
function reset() {
  Object.assign(S, { fin: -1, ko: 0, done: false, endT: -1, lost: null }); hold = keyHold = false;
  for (const q of ['f', 'j']) { Object.assign(F[q], { hits: 0, punch: 0, landed: false, guard: 0, up: false, upT: 0, cool: 0, jolt: 0, stun: 0, wind: 0, ai: 'idle', at: 1.2 + Math.random() }); F[q].st.cheer = false; }
  if (U) U.end.root.hidden = true; if (R3) R3.hush(); setStep();
}
function swing(q) { const a = F[q]; if (!R3 || S.done || S.fin >= 0 || a.punch > 0 || a.stun > 0 || a.up) return false; a.punch = .001; a.landed = false; a.wind = 0; tone(q === 'f' ? 300 : 340, .08, 'triangle', .04, 0, 1.8); return true; }
const bonk = () => swing(me);

/* the gloves, drawn over the figure in its own measure: down by the hips, up in a guard, drawn back, out in a punch, or up over the head */
function gloves(g, who, f, t) {
  const col = who === 'f' ? '#d8262c' : '#2f62c0', dark = who === 'f' ? '#a81c22' : '#22489a', skin = G.people[who].skin, st = f.st;
  const glove = (x, y, r) => { g.fillStyle = dark; g.beginPath(); g.arc(x + r * .1, y + r * .12, r, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.beginPath(); g.arc(x - r * .5, y - r * .62, r * .46, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x + r * .25, y - r * .4, r * .3, r * .18, -.6, 0, TAU); g.fill(); };
  const arm = (x, y) => { g.strokeStyle = 'rgba(20,16,40,.2)'; g.lineWidth = 7.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -67); g.lineTo(x * .45, y + 7); g.lineTo(x, y); g.stroke(); g.strokeStyle = skin; g.lineWidth = 5.4; g.stroke(); g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(x * .82, y + 1.2, 3.6, 0, TAU); g.fill(); };
  g.save(); g.translate(140, 244); g.scale(1.86 * st.dir, 1.86);
  if (st.cheer) { const bob = -Math.abs(Math.sin(t * 6)) * 3; for (const s of [-1, 1]) glove(s * 25 + Math.sin(t * 9 + s) * 2, -92 + bob, 6.6); g.restore(); return; }
  const ext = f.punch > 0 ? Math.sin(clamp(f.punch, 0, 1) * Math.PI) : 0, gd = f.guard * (1 - ext), wd = f.wind * (1 - ext), bob = Math.sin(t * 7 + (who === 'j' ? 1 : 0)) * .8;
  const bx = lerp(1, 9, gd), by = lerp(-45, -59, gd) + bob, fx = lerp(lerp(3, 14, gd) - wd * 13, 46, ext), fy = lerp(lerp(-45, -62, gd) - wd * 16, -66, ext) + bob * (1 - ext);
  if (gd > .05) arm(bx, by); glove(bx, by, 6.2); if (gd > .05 || ext > 0 || wd > .05) arm(fx, fy); glove(fx, fy, 6.6 + ext * 1.2 + wd * .8);
  g.restore();
}
function cloud(g, t) {
  const r = G.R(7 + (G.RM ? 0 : Math.floor(t * 13))), star = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 3, q = i % 2 ? s * .4 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  g.translate(120, 112);
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = 64 + r() * 30; star(Math.cos(a) * d, Math.sin(a) * d * .7 - 8, 6 + r() * 6, i % 2 ? '#f2cf62' : '#fff6d8'); }
  for (const [c, d, who] of [['#d8262c', '#a81c22', 'f'], ['#2f62c0', '#22489a', 'j']]) { const a = r() * TAU, x = Math.cos(a) * 66, y = Math.sin(a) * 44 - 6; g.strokeStyle = G.people[who].skin; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 22); g.lineTo(x, y); g.stroke(); g.fillStyle = d; g.beginPath(); g.arc(x + 1.4, y + 1.6, 12, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); }
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * .5, d = 20 + r() * 34, s = 24 + r() * 16; g.fillStyle = i % 3 ? '#f6f1e6' : '#e2d8c6'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * .66, s, 0, TAU); g.fill(); }
  g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(60,50,70,.5)'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { const a = r() * TAU, d = 12 + r() * 22; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * .7, 7 + r() * 6, a, a + 1.8); g.stroke(); }
}

function set3() {
  const R = R3, my = R.my, T3 = R.T3;
  R.tap = name => { if (name === 'bell') { tone(1568, .7, 'sine', .08); tone(2349, .5, 'sine', .04, .01); } };
  R.miss = () => bonk();
  for (const m of R.mats) if (/^beam_/.test(m.name)) m.opacity = .045;                      /* the lamps' beams, kept faint so the fight can be seen */
  if (my.made) return; my.made = true; my.v = new T3.Vector3();
  for (const who of ['f', 'j']) { const at = R.at(who === 'f' ? 'pf' : 'pj'), a = R.actor({ at: [at.x, at.y, at.z], w: FH * 280 / 256, h: FH, cw: 560, ch: 512, turn: 0, draw: (g, w, h, t) => { g.scale(2, 2); G.figure(g, 140, 244, who, F[who].st); gloves(g, who, F[who], t); } });
    a.mesh.geometry.translate(0, -FH * 12 / 256, 0); a.o.h = FH; my[who] = a; my[who + '0'] = at; }
  my.cloud = R.actor({ at: [0, my.f0.y, my.f0.z + .3], w: 17, h: 12.75, cw: 480, ch: 360, turn: 0, shadow: false, draw: (g, w, h, t) => { g.scale(2, 2); cloud(g, t); } }); my.cloud.mesh.visible = false;
}
/* q has landed one on the other */
function hit(q) {
  const R = R3, my = R.my, o = OTHER[q], a = F[q], b = F[o]; a.hits++; b.jolt = 1; b.stun = Math.max(b.stun, .3); b.wind = 0; b.up = false; if (o !== me) { b.ai = 'idle'; b.at = Math.max(b.at, .45); }
  tone(180, .12, 'square', .07); tone(120, .16, 'triangle', .08, .03); tone(900 + a.hits * 60, .08, 'sine', .04, .06);
  if (!G.RM) R.fx.burst('spark', R.world(my.v.set(my[o].mesh.position.x + a.st.dir, my.f0.y + 11.6, my.f0.z + .4)), 10, .9);
  R.say(my[o], WORDS[S.said++ % WORDS.length], .8);
  if (a.hits >= NEED) { S.lost = o; S.fin = 0; R.hush(); for (const k of ['f', 'j']) Object.assign(F[k], { up: false, wind: 0 }); [220, 196, 174, 155].forEach((n, i) => tone(n, .2, 'sawtooth', .04, i * .1)); }
  setStep();
}
function update(dt) {
  const R = R3, my = R.my, t = G.time, still = G.RM ? 0 : 1, k = 1 - Math.exp(-dt * 16), dazed = F[me].stun > .3;
  for (const q of ['f', 'j']) {
    const a = F[q], o = OTHER[q], b = F[o]; a.jolt = Math.max(0, a.jolt - dt * 2.6); a.stun = Math.max(0, a.stun - dt); a.cool = Math.max(0, a.cool - dt); a.st.phase += dt * 7 * still; if (S.fin >= 0 || S.done) continue;
    /* what she means to do: the player by hand, the other by herself (she gives a swing away by drawing her glove back) */
    if (q === me) { const want = (hold || keyHold) && a.stun <= 0 && a.cool <= 0 && a.punch === 0; if (want && !a.up) { a.up = true; a.upT = 0; } else if (!want) a.up = false; }
    else if (a.stun > 0) { a.ai = 'idle'; a.up = false; a.at = Math.max(a.at, .35); }
    else { a.at -= dt;
      if (a.ai === 'idle' && a.at <= 0) { if (Math.random() < .58) { a.ai = 'wind'; a.at = .46; R.say(my[q], '!', .45); } else if (a.cool <= 0) { a.ai = 'guard'; a.up = true; a.upT = 0; a.at = .7 + Math.random() * .5; } else a.at = .3; }
      else if (a.ai === 'wind' && a.at <= 0) { swing(q); a.ai = 'idle'; a.at = .9 + Math.random() * 1.3; }
      else if (a.ai === 'guard' && (a.at <= 0 || !a.up)) { a.up = false; a.ai = 'idle'; a.at = .5 + Math.random() * 1.1; } }
    /* a guard tires: it cannot be held for long, and needs a moment before it can go up again */
    if (a.up) { a.upT += dt; if (a.upT > 1.3) { a.up = false; a.cool = .9; } }
    a.guard = lerp(a.guard, a.up ? 1 : 0, k); a.wind = lerp(a.wind, q !== me && a.ai === 'wind' ? 1 : 0, k);
    if (a.punch > 0) { a.punch += dt / .3;
      if (!a.landed && a.punch >= .5) { a.landed = true; if (b.guard > .55) { tone(140, .1, 'square', .05); tone(240, .1, 'square', .04, .08); R.say(my[o], 'Ha.', .8); a.stun = .85; a.jolt = .6; if (q === me) setStep(); } else hit(q); }
      if (a.punch >= 1) a.punch = 0; }
  }
  if (S.fin < 0 && !S.done && dazed && F[me].stun <= .3) setStep();
  /* the end of it: the cloud, then one of them lying down */
  if (S.fin >= 0 && !S.done) { S.fin += dt; if (!G.RM && Math.random() < dt * 16) { tone(90 + Math.random() * 160, .07, 'square', .035); R.fx.burst('spark', R.world(my.v.set((Math.random() - .5) * 12, my.f0.y + 3 + Math.random() * 9, my.f0.z + 1)), 2, .6); }
    if (S.fin > (G.RM ? .4 : 2.4)) { const w = OTHER[S.lost]; S.done = true; S.endT = 2.6; F[w].st.cheer = true; for (const q of ['f', 'j']) Object.assign(F[q], { guard: 0, punch: 0, wind: 0, jolt: 0, stun: 0 }); U.end.p.textContent = `${NAME[w]} wins. ${NAME[S.lost]} is only resting.`; tone(140, .3, 'triangle', .08); [523, 659, 784, 1047].forEach((n, i) => tone(n, .3, 'sine', .06, .3 + i * .12)); setStep(); } }
  if (S.done) { S.ko = Math.min(1, S.ko + dt * 2.4); if (!G.RM && Math.random() < dt * 6) { const a = t * 3, d = F[S.lost].st.dir; R.fx.burst('spark', R.world(my.v.set(-d * 7.6 + Math.cos(a) * 1.8, my.f0.y + 3.4 + Math.sin(a) * .6, my.f0.z + .5)), 1, .15); }
    if (S.endT > 0) { S.endT -= dt; if (S.endT <= 0) { U.end.root.hidden = false; U.end.again.focus(); } } }
  /* where they stand, lean and fall */
  const inCloud = S.fin >= 0 && !S.done, ko = sm(S.ko); my.cloud.mesh.visible = inCloud;
  for (const q of ['f', 'j']) { const a = F[q], d = a.st.dir, m = my[q].mesh, at = my[q + '0'], lost = S.done && q === S.lost, lunge = a.punch > 0 ? Math.sin(a.punch * Math.PI) * 3.2 : 0; m.visible = !inCloud;
    m.position.set(S.done ? (lost ? d * 3.6 : -d * 9) : at.x + d * (lunge - a.jolt * 1.1 - a.wind * .7), at.y + (lost ? ko * 1.5 : 0), at.z); m.rotation.z = lost ? d * ko * Math.PI / 2 : d * a.jolt * .18;
    a.st.expr = S.done ? (lost ? 'tongue' : 'joy') : a.jolt > .25 ? 'o' : a.stun > 0 ? 'pout' : a.punch > 0 ? 'grin' : a.up ? 'smirk' : 'smile'; a.st.walk = S.done ? 0 : .22; }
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
