/* The General Assembly of two. The hall, two delegations, and an agenda of resolutions about the one week they
   interned together. Jana votes; the chair (the moth) bangs the gavel; each adopted resolution opens its photo or clip. */
(() => {
'use strict';
const G = window.G; if (!G || !G.stage) return;
const { cv, cx, lerp, clamp, sm, tone } = G;
const $ = id => document.getElementById(id);
const UI = '"Nunito", "Avenir Next", system-ui, sans-serif';
const AGENDA = [
  { text: 'That the badge be worn at all times, including at dinner.', items: [{ id: 'badge', media: 'photo', title: 'The badge' }] },
  { text: 'That the commute counts as part of the working day.', items: [{ id: 'commute', media: 'clip', title: 'The commute' }, { id: 'band', media: 'clip', title: 'The morning band' }] },
  { text: 'That iced coffee is essential equipment for diplomacy.', items: [{ id: 'plaza', media: 'photo', title: 'Outside the building' }] },
  { text: 'That we were really in this room.', items: [{ id: 'hall', media: 'photo', title: 'The hall' }] },
  { text: 'That the rainbow bagel is a legitimate lunch.', items: [{ id: 'bagel', media: 'photo', title: 'Lunch on the terrace' }] },
  { text: 'That the view deserves a recess.', items: [{ id: 'window', media: 'photo', title: 'From the window' }, { id: 'roses', media: 'photo', title: 'The rose garden' }] },
  { text: 'That the working day ends when we say so.', items: [{ id: 'night', media: 'photo', title: 'After hours' }] },
  { text: 'That one week together was not enough.', items: [] }
];
const LINES = { favour: 'Adopted.', against: 'Objection noted. Adopted anyway.', abstain: 'Adopted. One delegate pretended not to care.' };
let L = null, active = false, view = null;
const U = { i: 0, state: 'read', t: 0, vote: null, raise: 0, gavel: 0, done: 0, banged: false, endShown: false };
const says = [];

/* ------------------------------------------------------------------ the session */
function setStep() {
  const a = AGENDA[U.i]; $('ustep').textContent = U.state === 'over' ? 'The session is adjourned.' : `Resolution ${U.i + 1} of ${AGENDA.length}. ${a.text}`;
  $('ucount').textContent = `Adopted ${U.done} of ${AGENDA.length}`; $('ubar').hidden = U.state !== 'read';
}
function vote(v) { if (U.state !== 'read' || !active) return; U.vote = v; U.state = 'tally'; U.t = 0; U.raise = 0; U.banged = false; setStep(); tone(v === 'against' ? 330 : 523, .14, 'sine', .06); }
const vid = $('uvid'), pic = $('uimg');
function show() {
  const a = view.a, it = a.items[view.i], photo = it.media === 'photo'; $('uno').textContent = a.items.length > 1 ? `${view.i + 1} of ${a.items.length}` : '';
  vid.pause(); vid.hidden = photo; pic.hidden = !photo; $('unav').hidden = a.items.length < 2; $('up').disabled = view.i === 0; $('un').disabled = view.i === a.items.length - 1;
  if (photo) { vid.removeAttribute('src'); vid.load(); pic.alt = it.title; pic.src = `media/un_${it.id}.jpg`; } else { pic.removeAttribute('src'); vid.muted = !G.sound; vid.loop = true; vid.poster = `media/un_${it.id}.jpg`; vid.src = `media/un_${it.id}.mp4`; const p = vid.play(); if (p && p.catch) p.catch(() => { /* she can press play herself */ }); }
}
function closeView() { const again = view && view.again; vid.pause(); vid.removeAttribute('src'); vid.load(); pic.removeAttribute('src'); $('uview').hidden = true; view = null; if (!again) advance(); }
function advance() { if (U.i < AGENDA.length - 1) { U.i++; U.state = 'read'; U.vote = null; U.raise = 0; U.t = 0; setStep(); } }
function update(dt) {
  U.t += dt; U.gavel = Math.max(0, U.gavel - dt * 4);
  if (U.state === 'tally') {
    U.raise = Math.min(1, U.raise + dt * 3);
    if (U.t > 1.1 && !U.banged) { U.banged = true; U.gavel = 1; U.done = U.i + 1; { const text = U.i === AGENDA.length - 1 ? 'Adopted unanimously.' : LINES[U.vote]; says.push({ text, life: 2.4 }); } tone(140, .12, 'square', .08); tone(110, .16, 'square', .06, .14); setStep(); }
    if (U.t > 3 && $('uview').hidden && $('uend').hidden) { const a = AGENDA[U.i]; if (a.items.length) { view = { a, i: 0 }; $('uview').hidden = false; show(); $('uclose').focus(); } else if (!U.endShown) { U.endShown = true; U.state = 'over'; setStep(); $('uend').hidden = false; $('ustay').focus(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .9, 'sine', .05, i * .22)); } }
  }
  for (let i = says.length - 1; i >= 0; i--) { says[i].life -= dt; if (says[i].life <= 0) says.splice(i, 1); }
}
/* ------------------------------------------------------------------ the hall, painted: the gold wall, the chair, the other delegations, and their own desk in front */
const Q = G.stage, A = G.park, X = G.dream, Tn = G.toon, { P, fill, rnd } = G.cast, { box, dot, gouache } = Tn, { el, inside } = X, { sh, pen, INK } = A, { sin, cos, PI, min, max, abs } = Math;
const V = Q.view(752, 770, 1000), DESK = 236, HX = 122, HY = 26, KG = .56, frameAt = i => [(i % 4 < 2 ? -1 : 1) * [334, 240][(i % 2) ^ (i % 4 < 2 ? 0 : 1)], -196 + (i >> 2) * 84], thumbs = AGENDA.map(a => { if (!a.items.length) return null; const im = new Image(); im.onload = () => { im.ok = true; V.forget('hung'); }; im.src = `media/un_${a.items[0].id}.jpg`; return im; });
const BTN = [['favour', -98, '#4fb86a'], ['against', 0, '#e8405c'], ['abstain', 98, '#ffc63c']], FLOCK = [['pigeon', -236, 0], ['raccoon', -330, 1], ['turtle', 236, 0], ['pup', 330, 1], ['swan', -440, 0], ['rat', 440, 1], ['raccoon', 540, 0], ['pigeon', -540, 1], ['turtle', -650, 0], ['pup', 650, 0]];
function layout() { const tall = G.H > G.W; $('uui').style.fontSize = clamp(16 * min(G.W / 430, G.H / 720), 13, 18) + 'px'; V.fit(0, tall ? 118 : 46, G.W, G.H - (tall ? 74 : 72)); L = true; }
function hall(g) {
  const r = rnd(45), w = box(-1010, -900, 2020, 1000, 0, 1); fill(g, w, '#b8753f'); inside(g, w, () => { for (let x = -1010; x < 1010; x += 17) { fill(g, box(x, -900, 9, 1000, 0, 1), ['#c98a4c', '#a86434', '#d89a58'][r() * 3 | 0]); pen(g, `M${x + 9} -900 V100`, 1.6, 'rgba(80,30,50,.5)'); } for (let i = 0; i < 40; i++) { g.globalAlpha = .1; pen(g, `M${-1000 + r() * 2000} ${-800 + r() * 800} q60 14 ${160 + r() * 160} 0`, 20 + r() * 30, i % 2 ? '#ffe0a0' : '#7a2c4c'); } g.globalAlpha = 1; });
  /* the ceiling with its ring of lights */ sh(g, 'M-1020 -900 H1020 V-430 Q0 -330 -1020 -430 Z', '#3a3070', 3); sh(g, el(0, -430, 470, 62), '#ffe9b8', 3); sh(g, el(0, -434, 420, 48), '#2a2458', 2.6); for (let i = 0; i < 40; i++) dot(g, cos(i * .157) * 445, -432 + sin(i * .157) * 55, 5, '#fffbe8');
  /* the gold */ const go = P('M-128 -372 Q0 -356 128 -372 L142 92 H-142 Z'), u = g.createLinearGradient(-140, 0, 140, 0); u.addColorStop(0, '#e09a2c'); u.addColorStop(.5, '#ffdc6c'); u.addColorStop(1, '#e09a2c'); fill(g, go, u); inside(g, go, () => { for (let i = 0; i < 190; i++) { g.globalAlpha = .3; g.fillStyle = ['#fff0a8', '#c87a20', '#ffe88c'][r() * 3 | 0]; g.fillRect(-140 + r() * 280, -372 + r() * 460, 8 + r() * 18, 12 + r() * 24); } g.globalAlpha = 1; }); pen(g, go, 3);
  /* a globe between two branches */ g.save(); g.translate(0, -214); sh(g, el(0, 0, 66, 66), '#fff6da', 2.8); for (const k of [16, 32, 48]) pen(g, el(0, 0, k, k), 2.4, '#4a8ad0'); for (let i = 0; i < 4; i++) pen(g, `M${cos(i * PI / 4) * 48} ${sin(i * PI / 4) * 48} L${-cos(i * PI / 4) * 48} ${-sin(i * PI / 4) * 48}`, 2.2, '#4a8ad0'); for (const [a, b, c] of [[-20, -14, 12], [12, -20, 10], [18, 10, 13], [-12, 18, 9]]) sh(g, el(a, b, c, c * .7), '#6cc08a', 1.8); for (const d of [-1, 1]) for (let i = 0; i < 8; i++) { const q = PI / 2 + d * (.3 + i * .29), x = cos(q) * 58, y = sin(q) * 58; g.save(); g.translate(x, y); g.rotate(q + PI / 2 + d * .5); sh(g, el(0, 0, 11, 4.6), '#5aa84c', 1.6); g.restore(); } g.restore();
  /* the chair's desk */ sh(g, 'M-94 -30 H94 L102 92 H-102 Z', '#2f7a6a', 3); for (const x of [-60, -20, 20, 60]) pen(g, `M${x} -18 L${x * 1.08} 84`, 2.4, 'rgba(20,40,60,.4)'); sh(g, box(-106, -42, 212, 17, 0, 1), '#58b094', 2.8); sh(g, box(-58, 22, 116, 72, 1, 3), '#d89a58', 2.8); sh(g, box(-66, 14, 132, 14, 0, 1), '#f2bc78', 2.6);
  /* where the pictures will go, and the carpet */ for (let i = 0; i < 8; i++) { const [x, y] = frameAt(i); pen(g, box(x - 38, y - 32, 76, 64, 0, 1), 2, 'rgba(80,30,50,.35)'); } fill(g, box(-1010, 92, 2020, 900, 0, 1), '#3f8f86'); for (let i = 0; i < 60; i++) { g.globalAlpha = .14; pen(g, `M${-1000 + r() * 2000} ${110 + r() * 500} h${80 + r() * 200}`, 8 + r() * 18, i % 2 ? '#8fd8c0' : '#1f4a66'); } g.globalAlpha = 1; pen(g, 'M-1010 92 H1010', 3);
}
function screen(g, d, title, big, col) { const x = d * 288; sh(g, box(x - 90, -330, 180, 82, 1, 4), '#241a30', 3); sh(g, box(x - 82, -322, 164, 66, 0, 1), '#1c2456', 1.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#a8c4ff'; let f = 15; do g.font = `800 ${f--}px ${UI}`; while (g.measureText(title).width > 150); g.fillText(title, x, -306); g.fillStyle = col; g.font = `800 36px ${UI}`; g.fillText(big, x, -278); }
/* the desk in front: green leather, nameplates, water, and three buttons to vote with */
function desk(g) {
  sh(g, `M-1010 ${DESK} H1010 V1000 H-1010 Z`, '#d89a58', 3); const r = rnd(4); for (let i = 0; i < 46; i++) { g.globalAlpha = .25; pen(g, `M${-1000 + r() * 1900} ${DESK + 60 + r() * 420} q80 ${(r() - .5) * 16} ${200 + r() * 200} 0`, 3 + r() * 8, i % 2 ? '#a85c34' : '#ffd8a0'); } g.globalAlpha = 1; sh(g, box(-1010, DESK - 8, 2020, 40, 0, 1), '#8fc45c', 3); pen(g, `M-1010 ${DESK - 2} H1010`, 4, 'rgba(255,255,220,.7)'); sh(g, box(-1010, DESK + 32, 2020, 9, 0, 1), '#f2bc78', 2.2);
  for (const [n, d] of [['JANA', -1], ['MEHER', 1]]) { const x = d * 236; sh(g, `M${x - 72} ${DESK + 24} L${x - 64} ${DESK - 24} H${x + 64} L${x + 72} ${DESK + 24} Z`, '#241a30', 2.8); g.fillStyle = '#fffaf0'; g.font = `800 25px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, DESK + 2); const m = d * 34; pen(g, `M${m} ${DESK + 14} q${d * 2} -46 ${d * 18} -56`, 5); sh(g, el(m + d * 20, DESK - 46, 8, 11), '#4a4260', 2.4); sh(g, el(m, DESK + 15, 15, 5), '#4a4260', 2.2); const q = d * 338; sh(g, `M${q - 14} ${DESK - 26} H${q + 14} L${q + 11} ${DESK + 18} H${q - 11} Z`, '#d8f0fa', 2.4); fill(g, P(`M${q - 12} ${DESK - 8} H${q + 12} L${q + 10} ${DESK + 16} H${q - 10} Z`), '#8ccdea'); }
  for (const [, x] of BTN) sh(g, box(x - 42, DESK + 60, 84, 62, 1, 3), '#7a3a4c', 2.8);
  /* a week's worth of things: a notebook with drawings in it, iced coffee, a rainbow bagel, a folder, a pen */
  g.save(); g.translate(-262, DESK + 190); g.rotate(-.08); fill(g, box(-90, -56, 190, 128, 0, 1), 'rgba(90,30,40,.25)'); sh(g, box(-96, -64, 94, 128, .6, 3), '#fffaf0', 2.6); sh(g, box(-2, -64, 94, 128, .6, 4), '#fffaf0', 2.6); for (let i = 0; i < 6; i++) pen(g, `M-84 ${-44 + i * 18} q20 ${i % 2 ? 4 : -4} ${66 - (i * 17) % 30} 0`, 2.4, 'rgba(70,60,150,.7)'); pen(g, X.heart(26, -30, 13), 3, '#e8405c'); pen(g, 'M50 30 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M42 26 v2 M58 26 v2 M40 38 q10 9 20 0', 2.8, '#4a7ad8'); for (let i = 0; i < 7; i++) pen(g, `M-8 ${-54 + i * 18} h12`, 4, '#8a90b0'); g.restore();
  g.save(); g.translate(-122, DESK + 214); g.rotate(.5); sh(g, box(-5, -58, 10, 104, 0, 1), '#4a8ae8', 2.4); sh(g, 'M-5 46 L0 62 L5 46 Z', '#fff4e0', 2); g.restore();
  for (const [x, y, c] of [[-10, DESK + 286, '#a8643c'], [76, DESK + 268, '#d8a070']]) { fill(g, el(x + 6, y + 3, 38, 10), 'rgba(90,30,40,.25)'); const q = P(`M${x - 34} ${y - 104} H${x + 34} L${x + 26} ${y} Q${x} ${y + 8} ${x - 26} ${y} Z`); fill(g, q, '#f4faff'); inside(g, q, () => { g.fillStyle = c; g.fillRect(x - 40, y - 82, 80, 100); for (const [a, b] of [[-14, -70], [10, -62], [-4, -44], [16, -36]]) { g.save(); g.translate(x + a, y + b); g.rotate(a); fill(g, box(-10, -10, 20, 20, 0, 1), 'rgba(255,255,255,.55)'); g.restore(); } g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 24, y - 100, 6, 90); }); pen(g, q, 2.6); pen(g, `M${x + 4} ${y - 106} L${x + 14} ${y - 142}`, 8); pen(g, `M${x + 4} ${y - 106} L${x + 14} ${y - 142}`, 4.4, '#f7a8c0'); sh(g, box(x - 38, y - 112, 76, 12, 0, 1), '#fffaf0', 2.4); }
  g.save(); g.translate(252, DESK + 206); fill(g, el(6, 12, 104, 30), 'rgba(90,30,40,.25)'); sh(g, el(0, 4, 104, 32), '#fffaf0', 2.8); pen(g, el(0, 2, 82, 23), 2.2, '#4a8ae8'); const b = P('M-62 -4 C-66 -50 66 -50 62 -4 C60 14 -60 14 -62 -4 Z'); fill(g, b, '#ff8a9c'); inside(g, b, () => ['#e85a7c', '#ffa04c', '#ffd84c', '#6cc87c', '#5a9ae8', '#a86ad8'].forEach((c, i) => { for (const d of [-1, 1]) pen(g, `M${d * (4 + i * 11)} -50 Q${d * (16 + i * 12)} -20 ${d * (2 + i * 12)} 16`, 8, c); })); pen(g, b, 2.8); sh(g, el(0, -27, 17, 7), '#c86a7c', 2.4); g.restore();
  g.save(); g.translate(-60, DESK + 372); g.rotate(.03); sh(g, box(-240, -64, 200, 210, 1, 6), '#4a8ae8', 2.8); sh(g, box(-226, -78, 170, 40, 1, 2), '#8cb8f4', 2.4); sh(g, box(30, -70, 260, 210, 1, 7), '#fffaf0', 2.8); for (let i = 0; i < 6; i++) pen(g, `M54 ${-34 + i * 24} h${150 + (i * 37) % 60}`, 4, 'rgba(90,50,80,.35)'); sh(g, el(250, 70, 24, 24), '#ffc84c', 2.4); g.restore();
}
const press = { favour: 0, against: 0, abstain: 0 };
function frame(dt) {
  if (!L) return; update(dt); const g = cx, on = G.RM ? 0 : 1, t = G.time * on, s = U.state, tally = s === 'tally' || s === 'over', up = sm(U.raise) * (s === 'read' ? 0 : 1); V.on(g); V.lay(g, 'hall', [-1000, -900, 2000, 1700], hall);
  for (let i = 0; i < 20; i++) Tn.glow(g, cos(i * .314) * 445, -432 + sin(i * .314) * 55, 26, 'rgba(255,240,180,.8)', .5 + .5 * sin(t * 2 + i * 1.7)); Tn.glow(g, 0, -150, 260, 'rgba(255,230,130,.4)', .8 + .2 * sin(t * 1.3));
  screen(g, -1, 'RESOLUTION', `${U.i + 1} / ${AGENDA.length}`, '#fffaf0'); { const q = !tally ? ['THE VOTE', '· · ·', '#a8c4ff'] : U.vote === 'favour' ? ['IN FAVOUR', '2 – 0', '#8cf08c'] : U.vote === 'against' ? ['TIE, CHAIR DECIDES', '1 – 1', '#ffc63c'] : ['ONE ABSTENTION', '1 – 0', '#8cf08c']; screen(g, 1, q[0], q[1], q[2]); }
  /* what has been adopted hangs on the wall from then on */
  for (let i = 0; i < U.done; i++) { const [x, y] = frameAt(i), k = i === U.done - 1 && s === 'tally' ? sm(clamp((U.t - 1.1) * 2.4, 0, 1)) : 1, im = thumbs[i]; if (k <= 0) continue; g.save(); g.translate(x, y); g.rotate((1 - k) * .6 + sin(i * 9) * .02); g.scale(k, k); sh(g, box(-42, -36, 84, 72, .6, i + 2), '#ffc84c', 2.8); const q = box(-33, -27, 66, 54, 0, 1); fill(g, q, '#fff4e0'); if (im && im.ok) inside(g, q, () => { const z = max(66 / im.naturalWidth, 54 / im.naturalHeight); g.drawImage(im, -im.naturalWidth * z / 2, -im.naturalHeight * z / 2, im.naturalWidth * z, im.naturalHeight * z); }); else if (!im) sh(g, X.heart(0, 0, 19), '#e8405c', 2); pen(g, q, 2); g.restore(); }
  /* the chair of the assembly: the moth, with its gavel */
  { const x = sin(t * .8) * 9, y = -84 + sin(t * 2.1) * 6, f = on ? abs(sin(t * 15)) : .7; Tn.glow(g, x, y, 74, 'rgba(255,240,170,.9)', .75); g.save(); g.translate(x, y); for (const d of [-1, 1]) { g.save(); g.scale(d * (.35 + .65 * f), 1); sh(g, 'M2 -2 C12 -34 44 -40 48 -18 C50 -4 28 6 4 6 Z', '#fff2cc', 2.6); sh(g, 'M3 6 C18 6 36 14 30 28 C22 40 6 24 2 12 Z', '#ffd89a', 2.4); dot(g, 30, -18, 6, '#e8a05c'); dot(g, 30, -18, 2.6, INK); g.restore(); } sh(g, el(0, 4, 8, 20), '#ffe9b0', 2.6); for (const v of [4, 11]) pen(g, `M-6 ${v} q6 4 12 0`, 2.2, '#d89a58'); sh(g, el(0, -17, 10, 9), '#fff6da', 2.4); for (const d of [-1, 1]) { dot(g, d * 4, -17, 2.4, INK); pen(g, `M${d * 3} -25 q${d * 4} -14 ${d * 13} -15`, 2.4); } pen(g, 'M-3 -12 q3 3 6 0', 1.8); g.restore(); }
  g.save(); g.translate(62, -42); g.rotate(-.75 + U.gavel * .85); pen(g, 'M0 0 H-44', 10); pen(g, 'M0 0 H-44', 5.6, '#c87650'); sh(g, box(-66, -15, 26, 30, .6, 2), '#a85034', 2.8); g.restore(); if (U.gavel > .5) for (let i = -2; i < 3; i++) pen(g, `M${i * 9 + 14} ${-56 - (2 - abs(i)) * 5} l${i * 6} -13`, 4, '#fff6cc');
  /* the other delegations */
  for (const [kind, x, row] of FLOCK) { const y = 176 + row * 14, hand = tally && U.t > .25 && U.t < 2.6 || s === 'over'; X.guest({ sheet: V.sheet }, g, kind, null, x, y + 26 + (on ? sin(t * 2 + x) * 1.6 : 0), .62, hand ? 1 : 0, x < 0 ? 1 : -1); }
  V.lay(g, 'rows', [-1000, 140, 2000, 80], g => { for (const d of [-1, 1]) { sh(g, box(d > 0 ? 176 : -1010, 158, 834, 60, 0, 1), '#c98a4c', 2.8); sh(g, box(d > 0 ? 170 : -1010, 150, 840, 14, 0, 1), '#8fc45c', 2.6); for (let i = 0; i < 9; i++) sh(g, box(d * (236 + i * 102) - 26, 172, 52, 16, 0, 1), '#241a30', 2); } });
  /* the two of them */
  for (const who of ['j', 'f']) { const d = who === 'j' ? 1 : -1, x = -d * HX, y = HY + sin(t * 1.6 + d) * 1.5, J = Q.pose(who, t, d), mine = who === 'f' || U.vote === 'favour', h = mine ? up : 0; Q.hand(J, d, 'near', x, y, KG, x + d * 62, DESK + 2, 'rest'); if (h > .02) Q.hand(J, d, 'far', x, y, KG, lerp(x - d * 66, x - d * 92, h), lerp(DESK, y - 74, h) + sin(t * 9 + d) * 3 * h, 'open'); else Q.hand(J, d, 'far', x, y, KG, x - d * 62, DESK + 2, 'rest');
    Q.girl(g, who, x, y, KG, J, Q.mood(h > .5 ? 'joy' : s === 'read' ? 'smile' : who === 'j' && U.vote === 'against' ? 'smirk' : 'smile', t, who, d)); const n = y + 196 * KG; pen(g, `M${x - 22} ${n - 6} L${x} ${n + 66} L${x + 22} ${n - 6}`, 7); pen(g, `M${x - 22} ${n - 6} L${x} ${n + 66} L${x + 22} ${n - 6}`, 3.8, '#4a8ae8'); sh(g, box(x - 13, n + 64, 26, 34, .5, 2), '#fffaf0', 2.4); fill(g, box(x - 11, n + 66, 22, 9, 0, 1), '#4a8ae8'); sh(g, X.heart(x, n + 86, 6), '#e8405c', 1.4); }
  V.lay(g, 'desk', [-1000, DESK - 70, 2000, 700], desk);
  for (const [v, x, c] of BTN) { press[v] = max(0, press[v] - dt * 3); const q = s === 'read' ? 0 : U.vote === v ? 5 : 2, y = DESK + 72 + q, lit = s === 'read' && on ? .3 + .3 * sin(t * 3 + x) : 0; if (lit) Tn.glow(g, x, y + 8, 66, c, lit); g.save(); g.translate(x, y + 8); g.scale(1.55, 1.55); g.translate(-x, -y - 6); sh(g, `M${x - 21} ${y + 6} V${y + 16} A21 9 0 0 0 ${x + 21} ${y + 16} V${y + 6} Z`, c, 2.4); sh(g, el(x, y + 6, 21, 9), c, 2.4); pen(g, v === 'favour' ? `M${x - 8} ${y + 6} l6 4 l10 -8` : v === 'against' ? `M${x - 7} ${y + 2} l14 8 m0 -8 l-14 8` : `M${x - 8} ${y + 6} h16`, 3.4, '#fff'); g.restore(); }
  for (const q of says) Q.say(g, q.text, 0, -176 - (2.4 - q.life) * 8, q.life * 2);
}
const busy = () => !$('uview').hidden || !$('uend').hidden;
V.taps(() => active && L && !busy(), () => [...(U.state === 'read' ? BTN.map(([v, x]) => [x - 46, DESK + 52, 92, 76, () => vote(v)]) : []), ...AGENDA.slice(0, U.state === 'tally' ? 0 : U.done).map((a, i) => { const [x, y] = frameAt(i); return a.items.length && [x - 44, y - 38, 88, 76, () => { view = { a, i: 0, again: true }; $('uview').hidden = false; show(); $('uclose').focus(); tone(660, .1, 'sine', .05); }]; }).filter(Boolean), ...(U.state !== 'tally' ? [[-70, -100, 150, 70, () => { U.gavel = 1; tone(140, .12, 'square', .08); }]] : [])]);

addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey) return;
  if (!$('uview').hidden) { if (e.key === 'Escape') closeView(); else if (e.key === 'ArrowRight' && view.i < view.a.items.length - 1) { view.i++; show(); } else if (e.key === 'ArrowLeft' && view.i > 0) { view.i--; show(); } return; }
  if (U.state === 'read' && $('uend').hidden) { const v = { 1: 'favour', 2: 'against', 3: 'abstain', y: 'favour', n: 'against' }[e.key]; if (v) vote(v); }
});
const soundLabel = () => { $('usound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('usound').setAttribute('aria-pressed', G.sound); };
$('usound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
$('uleave').addEventListener('click', () => G.go('map'));
$('uyes').addEventListener('click', () => vote('favour')); $('uno2').addEventListener('click', () => vote('against')); $('uabs').addEventListener('click', () => vote('abstain'));
$('up').addEventListener('click', () => { if (view && view.i > 0) { view.i--; show(); } }); $('un').addEventListener('click', () => { if (view && view.i < view.a.items.length - 1) { view.i++; show(); } });
$('uclose').addEventListener('click', closeView);
$('ustay').addEventListener('click', () => { $('uend').hidden = true; });
$('uagain').addEventListener('click', () => { $('uend').hidden = true; Object.assign(U, { i: 0, state: 'read', t: 0, vote: null, raise: 0, done: 0, endShown: false }); setStep(); });
$('uback').addEventListener('click', () => { $('uend').hidden = true; G.go('map'); });
vid.addEventListener('error', () => { if (!$('uview').hidden && vid.getAttribute('src')) $('uno').textContent = 'This clip is not loaded here.'; });

G.scenes.un = {
  frame, resize: layout,
  enter() { active = true; $('uui').hidden = false; cv.setAttribute('aria-label', 'The General Assembly hall: the gold wall, the chair, and the two delegates at their desk at the front. The three voting buttons on the desk, the gavel and the pictures on the wall can be tapped.'); layout(); if (U.state === 'tally') { U.state = 'read'; U.vote = null; } setStep(); soundLabel(); },
  leave() { active = false; if (!$('uview').hidden) { vid.pause(); $('uview').hidden = true; view = null; } $('uend').hidden = true; $('uui').hidden = true; V.clear(); },
  debug: { U, AGENDA, vote, V }
};
})();
