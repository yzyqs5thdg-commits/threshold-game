/* The ring: Meher gets to beat Jana up, and nobody is hurt. Big soft gloves, stars, and at the end the kind of dust cloud fights
   happen inside in cartoons. Tap (or the button, or the space bar) to bonk; Jana puts her guard up now and then, and a bonk thrown
   into it earns one back. Ten land and it is a knockout: she lies down, sees stars, and sticks her tongue out.
   The ring is modelled in world/rooms/ring.py. A 3D-only game: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, TAU, tone } = G, NEED = 10, FH = 18, WORDS = ['Bonk.', 'Pow.', 'Boop.', 'Bap.', 'Thwack.', 'Oof.'];
let U = null, R3 = null, active = false;
const S = { hits: 0, gs: 'open', gt: 2, stun: 0, fin: -1, ko: 0, done: false, endT: -1, said: 0 };
const F = { f: { punch: 0, guard: 0, jolt: 0, landed: false, st: { dir: 1, sc: 1.86, outfit: 'run', bib: false, walk: .22, phase: 0 } }, j: { punch: 0, guard: 0, jolt: 0, landed: false, st: { dir: -1, sc: 1.86, outfit: 'run', bib: false, walk: .22, phase: 1.4 } } };

const setStep = () => { if (!U) return; U.pills.count.textContent = `Bonks ${S.hits} of ${NEED}`; U.btn.hit.hidden = !R3 || S.done || S.fin >= 0;
  U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'The ring is being put up…' : 'This game needs 3D, which is not available here.') : S.done ? 'Knockout.' : S.fin >= 0 ? 'Oh no.' : S.stun > 0 ? 'She got one back.' : 'Tap to bonk her. Not while her guard is up.'; };
function reset() { Object.assign(S, { hits: 0, gs: 'open', gt: 1.8, stun: 0, fin: -1, ko: 0, done: false, endT: -1 }); for (const k of ['f', 'j']) Object.assign(F[k], { punch: 0, guard: 0, jolt: 0, landed: false }), F[k].st.cheer = false; if (U) U.end.root.hidden = true; if (R3) R3.hush(); setStep(); }
function bonk() { if (!R3 || S.done || S.fin >= 0 || F.f.punch > 0 || S.stun > 0) return; F.f.punch = .001; F.f.landed = false; tone(300, .08, 'triangle', .04, 0, 1.8); }

/* the gloves, drawn over the figure in its own measure: down by the hips, up in a guard, out in a punch, or up over the head */
function gloves(g, who, f, t) {
  const col = who === 'f' ? '#d8262c' : '#2f62c0', dark = who === 'f' ? '#a81c22' : '#22489a', skin = G.people[who].skin, st = f.st;
  const glove = (x, y, r) => { g.fillStyle = dark; g.beginPath(); g.arc(x + r * .1, y + r * .12, r, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.beginPath(); g.arc(x - r * .5, y - r * .62, r * .46, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x + r * .25, y - r * .4, r * .3, r * .18, -.6, 0, TAU); g.fill(); };
  const arm = (x, y) => { g.strokeStyle = 'rgba(20,16,40,.2)'; g.lineWidth = 7.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -67); g.lineTo(x * .45, y + 7); g.lineTo(x, y); g.stroke(); g.strokeStyle = skin; g.lineWidth = 5.4; g.stroke(); g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(x * .82, y + 1.2, 3.6, 0, TAU); g.fill(); };
  g.save(); g.translate(140, 244); g.scale(1.86 * st.dir, 1.86);
  if (st.cheer) { const bob = -Math.abs(Math.sin(t * 6)) * 3; for (const s of [-1, 1]) glove(s * 25 + Math.sin(t * 9 + s) * 2, -92 + bob, 6.6); g.restore(); return; }
  const ext = f.punch > 0 ? Math.sin(clamp(f.punch, 0, 1) * Math.PI) : 0, gd = f.guard * (1 - ext), bob = Math.sin(t * 7 + (who === 'j' ? 1 : 0)) * .8;
  const bx = lerp(1, 9, gd), by = lerp(-45, -59, gd) + bob, fx = lerp(lerp(3, 14, gd), 46, ext), fy = lerp(lerp(-45, -62, gd), -66, ext) + bob * (1 - ext);
  if (gd > .05) arm(bx, by); glove(bx, by, 6.2); if (gd > .05 || ext > 0) arm(fx, fy); glove(fx, fy, 6.6 + ext * 1.2);
  g.restore();
}
function cloud(g, t) {
  const r = G.R(7 + (G.RM ? 0 : Math.floor(t * 13))), star = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 3, q = i % 2 ? s * .4 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  g.translate(120, 112);
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = 64 + r() * 30; star(Math.cos(a) * d, Math.sin(a) * d * .7 - 8, 6 + r() * 6, i % 2 ? '#f2cf62' : '#fff6d8'); }
  for (const [c, d] of [['#d8262c', '#a81c22'], ['#2f62c0', '#22489a']]) { const a = r() * TAU, x = Math.cos(a) * 66, y = Math.sin(a) * 44 - 6; g.strokeStyle = G.people.f.skin; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 22); g.lineTo(x, y); g.stroke(); g.fillStyle = d; g.beginPath(); g.arc(x + 1.4, y + 1.6, 12, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); }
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
function hit() {
  const R = R3, my = R.my; S.hits++; F.j.jolt = 1; tone(180, .12, 'square', .07); tone(120, .16, 'triangle', .08, .03); tone(900 + S.hits * 60, .08, 'sine', .04, .06);
  if (!G.RM) R.fx.burst('spark', R.world(my.v.set(my.j.mesh.position.x - 1, my.j0.y + 11.6, my.j0.z + .4)), 10, .9);
  R.say(my.j, WORDS[S.said++ % WORDS.length], .8);
  if (S.hits >= NEED) { S.fin = 0; R.hush(); [220, 196, 174, 155].forEach((q, i) => tone(q, .2, 'sawtooth', .04, i * .1)); } setStep();
}
function update(dt) {
  const R = R3, my = R.my, t = G.time, still = G.RM ? 0 : 1, k = 1 - Math.exp(-dt * 16), was = S.stun > 0; S.stun = Math.max(0, S.stun - dt);
  for (const q of ['f', 'j']) { F[q].jolt = Math.max(0, F[q].jolt - dt * 2.6); F[q].st.phase += dt * 7 * still; }
  if (S.fin < 0 && !S.done) {
    /* her guard: down, then a flinch that gives it away, then up for a moment */
    S.gt -= dt; if (S.gt <= 0) { if (S.gs === 'open') { S.gs = 'tell'; S.gt = .42; R.say(my.j, '!', .5); } else if (S.gs === 'tell') { S.gs = 'guard'; S.gt = .9 + Math.random() * .7; } else { S.gs = 'open'; S.gt = 1.1 + Math.random() * 1.7; } }
    F.j.guard = lerp(F.j.guard, S.gs === 'guard' ? 1 : S.gs === 'tell' ? .5 : 0, k);
    if (F.f.punch > 0) { F.f.punch += dt / .3; if (!F.f.landed && F.f.punch >= .5) { F.f.landed = true; if (S.gs === 'guard') { tone(140, .1, 'square', .05); R.say(my.j, 'Ha.', .8); F.j.punch = .001; F.j.landed = false; } else hit(); } if (F.f.punch >= 1) F.f.punch = 0; }
    if (F.j.punch > 0) { F.j.punch += dt / .3; if (!F.j.landed && F.j.punch >= .5) { F.j.landed = true; F.f.jolt = 1; S.stun = .9; tone(240, .1, 'square', .05); tone(520, .1, 'sine', .04, .06); R.say(my.f, 'Ow.', .9); if (!G.RM) R.fx.burst('spark', R.world(my.v.set(my.f.mesh.position.x + 1, my.f0.y + 11.6, my.f0.z + .4)), 6, .7); setStep(); } if (F.j.punch >= 1) F.j.punch = 0; }
    if (was && S.stun <= 0) setStep();
  }
  /* the end of it: the cloud, then one of them lying down */
  if (S.fin >= 0 && !S.done) { S.fin += dt; if (!G.RM && Math.random() < dt * 16) { tone(90 + Math.random() * 160, .07, 'square', .035); R.fx.burst('spark', R.world(my.v.set((Math.random() - .5) * 12, my.f0.y + 3 + Math.random() * 9, my.f0.z + 1)), 2, .6); }
    if (S.fin > (G.RM ? .4 : 2.4)) { S.done = true; S.endT = 2.6; F.f.st.cheer = true; F.j.guard = F.j.punch = F.f.punch = 0; tone(140, .3, 'triangle', .08); [523, 659, 784, 1047].forEach((q, i) => tone(q, .3, 'sine', .06, .3 + i * .12)); setStep(); } }
  if (S.done) { S.ko = Math.min(1, S.ko + dt * 2.4); if (!G.RM && Math.random() < dt * 6) { const a = t * 3; R.fx.burst('spark', R.world(my.v.set(7.6 + Math.cos(a) * 1.8, my.j0.y + 3.4 + Math.sin(a) * .6, my.j0.z + .5)), 1, .15); }
    if (S.endT > 0) { S.endT -= dt; if (S.endT <= 0) { U.end.root.hidden = false; U.end.again.focus(); } } }
  /* where they stand, lean and fall */
  const inCloud = S.fin >= 0 && !S.done, lunge = F.f.punch > 0 ? Math.sin(F.f.punch * Math.PI) * 3.2 : 0, jl = F.j.punch > 0 ? Math.sin(F.j.punch * Math.PI) * 2.4 : 0, ko = sm(S.ko);
  my.cloud.mesh.visible = inCloud; my.f.mesh.visible = my.j.mesh.visible = !inCloud;
  my.f.mesh.position.set(S.done ? -9 : my.f0.x + lunge - F.f.jolt * 1.1, my.f0.y, my.f0.z); my.f.mesh.rotation.z = F.f.jolt * .16;
  my.j.mesh.position.set(S.done ? -3.6 : my.j0.x - jl + F.j.jolt * 1.2, my.j0.y + ko * 1.5, my.j0.z); my.j.mesh.rotation.z = -F.j.jolt * .2 * (1 - ko) - ko * Math.PI / 2;
  F.f.st.expr = S.done ? 'joy' : F.f.jolt > .2 ? 'o' : F.f.punch > 0 ? 'grin' : 'smirk'; F.j.st.expr = S.done ? 'tongue' : F.j.jolt > .25 ? 'o' : S.gs === 'guard' ? 'smirk' : S.hits > 6 ? 'pout' : 'smile';
  F.f.st.walk = F.j.st.walk = S.done ? 0 : .22;
}
function layout() { if (R3) { R3.inset = { l: 0, t: 44, r: 0, b: 70 }; R3.size(); R3.my.cam = ''; } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a2038'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('ring')) open3(); return; }
  update(Math.min(dt, .05)); const tall = G.H > G.W * 1.05, want = tall ? 't' : 'w'; if (R3.my.cam !== want) { R3.my.cam = want; if (tall) R3.focus([0, R3.my.f0.y + 7.5, 0], .6, 0); else R3.home(); R3.snap(); }
  R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('ring', 'A small boxing ring under bright lamps, with a row of pigeons in hats watching. Meher and Jana face each other in big soft gloves. Tap anywhere, or the button, to throw a bonk.') : null; if (R3) { set3(); layout(); } setStep(); }
function build() {
  U = G.room3.ui('rg', { pills: ['count'], bar: [['hit', 'Bonk']], end: [['again', 'Rematch'], ['back', 'Back to the map', true]] }); U.end.h.textContent = 'Knockout'; U.end.p.textContent = 'Meher wins. Jana is only resting.';
  U.btn.hit.addEventListener('click', bonk);
  addEventListener('keydown', e => { if (!active || e.metaKey || e.ctrlKey || e.repeat || (e.target && e.target.tagName === 'BUTTON')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); bonk(); } });
  U.end.again.addEventListener('click', () => { reset(); tone(1568, .5, 'sine', .07); }); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.ring = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); reset(); open3(); if (R3) { tone(1568, .7, 'sine', .07); tone(2349, .5, 'sine', .035, .01); } },
  leave() { active = false; if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { S, F, bonk, get R3() { return R3; } }
};
})();
