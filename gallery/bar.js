/* The bar. The two of them sit at the counter and Jana works the menu: mezcal with lemon juice,
   the spritz bar, and the wines. She makes one for each of them, and then they clink. */
(() => {
'use strict';
const G = window.G; if (!G || !G.stage) return;
const { cv, cx, lerp, clamp, sm, TAU, R, tone } = G;
const $ = id => document.getElementById(id);
const UI = '"Nunito", "Avenir Next", system-ui, sans-serif';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ell = (g, x, y, rx, ry, a0 = 0, a1 = TAU) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0, a1); };
const ING = {
  mezcal: { name: 'Mezcal', col: [244, 216, 142], a: .78, bottle: '#d9cfa8', label: '#2f6a4a' },
  lemon: { name: 'Lemon juice', col: [248, 226, 104], a: .9, squeeze: true, fruit: ['#e9c21c', '#f8e36a'] },
  lime: { name: 'Lime juice', col: [206, 228, 112], a: .88, squeeze: true, fruit: ['#6aa82c', '#cfe86a'] },
  oj: { name: 'Orange juice', col: [250, 170, 50], a: .96, bottle: '#f6a83a', label: '#fbf3df' },
  cran: { name: 'Cranberry', col: [176, 30, 56], a: .92, bottle: '#a81c38', label: '#fbf3df' },
  ginger: { name: 'Ginger beer', col: [226, 196, 120], a: .7, fizz: true, bottle: '#7a4a2c', label: '#e9b44c' },
  aperol: { name: 'Aperol', col: [246, 126, 38], a: .92, bottle: '#f08a2c', label: '#fbf3df' },
  campari: { name: 'Campari', col: [204, 34, 46], a: .94, bottle: '#c8262c', label: '#fbf3df' },
  limoncello: { name: 'Limoncello', col: [250, 222, 82], a: .9, bottle: '#f2d24a', label: '#fbf3df' },
  elder: { name: 'Elderflower', col: [216, 230, 150], a: .8, bottle: '#cfe0a0', label: '#4f8a3c' },
  prosecco: { name: 'Prosecco', col: [246, 230, 162], a: .78, fizz: true, bottle: '#2f5a3c', label: '#e9b44c' },
  soda: { name: 'Soda', col: [228, 242, 248], a: .45, fizz: true, bottle: '#9fc4d8', label: '#fbf3df' },
  gin: { name: 'Hendrick\u2019s gin', col: [230, 238, 230], a: .4, bottle: '#2a2622', label: '#efe6d2' },
  tonic: { name: 'Classic tonic', col: [228, 242, 248], a: .45, fizz: true, bottle: '#9fc4d8', label: '#fbf3df' },
  medtonic: { name: 'Mediterranean tonic', col: [222, 240, 230], a: .5, fizz: true, bottle: '#8fc8b8', label: '#fbf3df' },
  eldertonic: { name: 'Elderflower tonic', col: [232, 238, 196], a: .55, fizz: true, bottle: '#cfe0a0', label: '#4f8a3c' },
  pinktonic: { name: 'Pink tonic', col: [247, 198, 206], a: .65, fizz: true, bottle: '#f0a8b4', label: '#fbf3df' },
  cuctonic: { name: 'Cucumber tonic', col: [212, 236, 206], a: .55, fizz: true, bottle: '#a8d49a', label: '#fbf3df' },
  red: { name: 'Red', col: [124, 22, 46], a: .96, bottle: '#2a1c24', label: '#fbf3df' },
  white: { name: 'White', col: [242, 228, 150], a: .8, bottle: '#8fa86a', label: '#fbf3df' },
  orange: { name: 'Orange', col: [228, 144, 58], a: .88, bottle: '#b8742c', label: '#fbf3df' },
  rose: { name: 'Rosé', col: [242, 150, 152], a: .85, bottle: '#e8a0a8', label: '#fbf3df' },
  bubbly: { name: 'Sparkling', col: [248, 234, 170], a: .76, fizz: true, bottle: '#2f5a3c', label: '#e9b44c' }
};
const MENU = {
  mezcal: { tab: 'Mezcal', title: 'Mezcal with lemon juice', pour: ['mezcal', 'lemon'], opts: [['rim', 'Rim', [['salt', 'Salt'], ['chilli', 'Chilli salt'], ['none', 'No rim']]], ['ice', 'Ice', [['on', 'On the rocks'], ['off', 'No ice']]], ['garnish', 'Garnish', [['lemon', 'Lemon wheel'], ['none', 'None']]]], start: { rim: 'salt', ice: 'on', garnish: 'lemon' } },
  spritz: { tab: 'Spritz', title: 'Spritz bar', pour: ['aperol', 'campari', 'limoncello', 'elder', 'prosecco', 'soda'], opts: [['garnish', 'Garnish', [['orange', 'Orange slice'], ['lemon', 'Lemon wheel'], ['olive', 'Olive'], ['mint', 'Mint'], ['none', 'None']]]], start: { rim: 'none', ice: 'on', garnish: 'orange' } },
  gin: { tab: 'G&T', title: 'Gin and tonic', pour: ['gin', 'tonic', 'medtonic', 'eldertonic', 'pinktonic', 'cuctonic'], opts: [['garnish', 'Garnish', [['cucumber', 'Cucumber'], ['lime', 'Lime'], ['lemon', 'Lemon wheel'], ['none', 'None']]], ['ice', 'Ice', [['on', 'Ice'], ['off', 'No ice']]]], start: { rim: 'none', ice: 'on', garnish: 'cucumber' } },
  wine: { tab: 'Wine', title: 'Wines', pour: ['red', 'white', 'orange', 'rose', 'bubbly'], single: true, opts: [], start: { rim: 'none', ice: 'off', garnish: 'none' } },
  /* make your own: everything behind the bar, any glass, shaken or stirred (the first six stand in front on the counter, the rest on the step behind) */
  diy: { tab: 'DIY', title: 'Make your own', pour: ['mezcal', 'gin', 'lemon', 'lime', 'soda', 'tonic', 'aperol', 'campari', 'limoncello', 'elder', 'prosecco', 'oj', 'cran', 'ginger'],
    opts: [['glass', 'Glass', [['rocks', 'Tumbler'], ['balloon', 'Balloon'], ['wine', 'Wine glass'], ['flute', 'Flute']]], ['mix', 'Mix', [['stir', 'Stirred'], ['shake', 'Shaken']]], ['rim', 'Rim', [['salt', 'Salt'], ['chilli', 'Chilli salt'], ['none', 'No rim']]], ['ice', 'Ice', [['on', 'Ice'], ['off', 'No ice']]],
      ['garnish', 'Garnish', [['lime', 'Lime'], ['lemon', 'Lemon wheel'], ['orange', 'Orange slice'], ['cucumber', 'Cucumber'], ['olive', 'Olive'], ['mint', 'Mint'], ['none', 'None']]]], start: { glass: 'rocks', mix: 'stir', rim: 'none', ice: 'on', garnish: 'lime' } }
};
const CAP = 6;
let L = null, active = false, tab = 'mezcal';
/* how strong each pour is: enough of these and the evening ends at the jail */
const STRONG = { mezcal: 1, gin: 1, campari: .6, limoncello: .6, aperol: .5, elder: .4, prosecco: .4, bubbly: .45, red: .45, white: .45, orange: .45, rose: .45 }, LIMIT = 10;
let drunk = 0, hic = 0;
const tipsy = () => clamp(drunk / LIMIT, 0, 1);
let shakeT = 0;
function shake() { shakeT = .9; if (!G.RM) for (let i = 0; i < 8; i++) tone(880 + (i % 2) * 280, .04, 'square', .025, i * .1); }
let D = null, served = { j: null, f: null }, pour = null, phase = 'make', pt0 = 0, glad = null, parts = [], rounds = 0;
const empty = t => Object.assign({ tab: t, parts: {}, total: 0, level: 0 }, MENU[t].start);
const kindOf = d => (d.tab === 'diy' ? d.glass : d.tab === 'mezcal' ? 'rocks' : d.tab === 'spritz' || d.tab === 'gin' ? 'balloon' : d.parts.bubbly ? 'flute' : 'wine');
function mixOf(d) { let r = 0, g = 0, b = 0, a = 0, n = 0, fizz = false; for (const id in d.parts) { const q = ING[id], k = d.parts[id]; r += q.col[0] * k; g += q.col[1] * k; b += q.col[2] * k; a += q.a * k; n += k; fizz = fizz || !!q.fizz; } return n ? { col: [r / n, g / n, b / n].map(Math.round), a: a / n, fizz } : { col: [255, 255, 255], a: 0, fizz: false }; }

/* ------------------------------------------------------------------ a glass: base at the origin, s tall */
const SHAPE = { rocks: { top: -.62, bot: -.07, rim: .31, wide: .3 }, balloon: { top: -.94, bot: -.34, rim: .28, wide: .37 }, wine: { top: -.95, bot: -.42, rim: .19, wide: .25 }, flute: { top: -.99, bot: -.38, rim: .105, wide: .125 } };
function bowl(g, kind, s) { const q = SHAPE[kind]; g.beginPath(); if (kind === 'rocks') { g.moveTo(-q.rim * s, q.top * s); g.lineTo(-q.rim * .84 * s, q.bot * s); g.lineTo(q.rim * .84 * s, q.bot * s); g.lineTo(q.rim * s, q.top * s); } else { const mid = lerp(q.top, q.bot, .45) * s; g.moveTo(-q.rim * s, q.top * s); g.bezierCurveTo(-q.wide * 1.22 * s, mid, -q.wide * .8 * s, q.bot * s, 0, q.bot * s); g.bezierCurveTo(q.wide * .8 * s, q.bot * s, q.wide * 1.22 * s, mid, q.rim * s, q.top * s); } g.closePath(); }
function wheel(g, x, y, r, col, rind) { g.fillStyle = rind; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r * .82, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = Math.max(.6, r * .07); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x - Math.cos(a) * r * .8, y - Math.sin(a) * r * .8); g.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); g.stroke(); } }
function glass(g, x, y, s, d, t, frac) {
  const kind = kindOf(d), q = SHAPE[kind], m = mixOf(d), f = clamp(frac == null ? d.level : frac, 0, 1), ly = lerp(q.bot, lerp(q.top, q.bot, .1), f) * s, still = G.RM ? 0 : 1;
  g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(20,10,20,.22)'; ell(g, s * .03, s * .01, s * (kind === 'rocks' ? .34 : .24), s * .035); g.fill();
  if (kind !== 'rocks') { g.fillStyle = 'rgba(236,244,248,.5)'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(.8, s * .012); ell(g, 0, -s * .012, s * .19, s * .028); g.fill(); g.stroke(); g.fillRect(-s * .016, q.bot * s, s * .032, -q.bot * s - s * .02); }
  else { g.fillStyle = 'rgba(236,244,248,.55)'; rr(g, -q.rim * .86 * s, q.bot * s, q.rim * 1.72 * s, -q.bot * s, s * .03); g.fill(); }
  g.fillStyle = 'rgba(244,250,255,.5)'; bowl(g, kind, s); g.fill();
  g.save(); bowl(g, kind, s); g.clip();
  if (f > .005) { g.fillStyle = `rgba(${m.col},${m.a})`; g.fillRect(-s, ly, s * 2, q.bot * s - ly + 2); if (d.mix === 'shake' && f > .05) { g.fillStyle = 'rgba(255,255,255,.72)'; g.fillRect(-s, ly, s * 2, s * .04); } g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, 0, ly, s * .5, s * .022); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(q.wide * .35 * s, ly, s, s); }
  if (d.ice === 'on') for (const [ix, k, a] of [[-.5, 0, .3], [.3, 1, -.4], [-.05, 2, .15]]) { const sz = s * (kind === 'rocks' ? .2 : .16), cy = Math.min(q.bot * s - sz * (.55 + k * .9 * (f < .15 ? 1 : 0)), ly + sz * (.5 + k * .55)) + Math.sin(t * 1.4 + k) * s * .006 * still; g.save(); g.translate(ix * q.wide * s, Math.min(cy, q.bot * s - sz * .55)); g.rotate(a); g.fillStyle = 'rgba(255,255,255,.42)'; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(.6, s * .01); rr(g, -sz / 2, -sz / 2, sz, sz, sz * .2); g.fill(); g.stroke(); g.restore(); }
  if (m.fizz && f > .05) for (let i = 0; i < 12; i++) { const u = (t * (.35 + (i % 4) * .08) + i * .37) % 1; g.fillStyle = `rgba(255,255,255,${.75 * (1 - u)})`; g.beginPath(); g.arc(Math.sin(i * 2.4) * q.wide * .7 * s + Math.sin(t * 2 + i) * s * .01 * still, lerp(q.bot * s, ly, G.RM ? (i / 12) : u), s * .012 + (i % 3) * s * .004, 0, TAU); g.fill(); }
  if (d.garnish === 'cucumber') { const rib = () => { g.beginPath(); g.moveTo(-q.rim * .55 * s, q.top * s + s * .03); g.bezierCurveTo(-q.wide * 1.05 * s, lerp(q.top, q.bot, .45) * s, -q.wide * .1 * s, lerp(q.top, q.bot, .5) * s, q.wide * .34 * s, lerp(q.top, q.bot, .86) * s); }; rib(); g.strokeStyle = '#4f8a3c'; g.lineWidth = s * .07; g.stroke(); rib(); g.strokeStyle = '#cfe8b0'; g.lineWidth = s * .048; g.stroke(); rib(); g.strokeStyle = 'rgba(120,170,90,.6)'; g.lineWidth = Math.max(.6, s * .008); g.setLineDash([s * .012, s * .03]); g.stroke(); g.setLineDash([]); }
  if (d.garnish === 'olive') { g.strokeStyle = '#8a5c38'; g.lineWidth = Math.max(1, s * .014); g.beginPath(); g.moveTo(-q.rim * .5 * s, q.top * s - s * .1); g.lineTo(q.wide * .3 * s, Math.max(ly + s * .12, q.top * s + s * .2)); g.stroke(); const ox = q.wide * .2 * s, oy = Math.max(ly + s * .07, q.top * s + s * .15); g.fillStyle = '#7a8a3c'; ell(g, ox, oy, s * .05, s * .04); g.fill(); g.fillStyle = '#c8262c'; g.beginPath(); g.arc(ox + s * .03, oy, s * .014, 0, TAU); g.fill(); }
  g.restore();
  if (d.garnish === 'olive') { g.strokeStyle = '#8a5c38'; g.lineWidth = Math.max(1, s * .014); g.beginPath(); g.moveTo(-q.rim * .5 * s, q.top * s - s * .1); g.lineTo(-q.rim * .3 * s, q.top * s); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = Math.max(1.6, s * .017); bowl(g, kind, s); g.stroke(); if (kind !== 'rocks') { ell(g, 0, -s * .012, s * .19, s * .028); g.stroke(); g.beginPath(); g.moveTo(-s * .018, q.bot * s); g.lineTo(-s * .018, -s * .03); g.moveTo(s * .018, q.bot * s); g.lineTo(s * .018, -s * .03); g.stroke(); } else { rr(g, -q.rim * .86 * s, q.bot * s, q.rim * 1.72 * s, -q.bot * s, s * .03); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = Math.max(1, s * .02); g.beginPath(); g.moveTo(-q.rim * .78 * s, lerp(q.top, q.bot, .16) * s); g.lineTo(-q.rim * (kind === 'rocks' ? .7 : .95) * s, lerp(q.top, q.bot, .6) * s); g.stroke();
  if (d.rim !== 'none') { const rnd = R(5); for (let i = 0; i < 46; i++) { const u = rnd() * 2 - 1; g.fillStyle = d.rim === 'chilli' ? (rnd() < .6 ? '#d8502c' : '#f2c21c') : 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(u * q.rim * s, q.top * s + rnd() * s * .045 - s * .01, s * (.008 + rnd() * .008), 0, TAU); g.fill(); } }
  if (d.garnish === 'lime') wheel(g, q.rim * .92 * s, q.top * s - s * .015, s * .11, '#cfe86a', '#6aa82c');
  if (d.garnish === 'lemon' || d.garnish === 'orange') wheel(g, q.rim * .92 * s, q.top * s - s * .015, s * (kind === 'rocks' ? .13 : .12), d.garnish === 'lemon' ? '#f8e36a' : '#f6a23a', d.garnish === 'lemon' ? '#e9c21c' : '#e8781c');
  if (d.garnish === 'mint') for (const [a, k] of [[-.9, 1], [-.3, 1.15], [.3, 1], [-.6, .8]]) { g.save(); g.translate(-q.rim * .55 * s, q.top * s + s * .02); g.rotate(a); g.fillStyle = k > 1 ? '#5aa04a' : '#3f8a3c'; g.beginPath(); g.ellipse(0, -s * .07 * k, s * .035 * k, s * .075 * k, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
/* ------------------------------------------------------------------ the bar, painted. Measured from the middle of what the panel leaves free */
const Q = G.stage, A = G.park, X = G.dream, K = G.cast, T = G.toon, FX = G.fx, { P, fill, rnd } = K, { box, dot, gouache } = T, { el, inside } = X, { sh, pen, INK } = A, { sin, cos, PI, min, max, abs } = Math;
const BAR = 128, HD = -128, KG = .52, JX = { j: -152, f: 152 }, GS = 176, GY = 352, SY = 196, JUKE = -322, BELL = [0, 172];
const shelf = i => [[-150, -226, -300, 150, 226, 300][i], 330 - (i % 3) * 8];
function bottle(g, x, y, s, q, tilt = 0) {
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s / 100, s / 100);
  if (q.squeeze) { sh(g, 'M-24 2 A24 21 0 0 1 24 2 Z', q.fruit[0], 2.6); sh(g, el(0, 2, 24, 8), q.fruit[1], 2.4); for (let i = 0; i < 6; i++) pen(g, `M0 2 L${cos(i * 1.047) * 19} ${2 + sin(i * 1.047) * 6}`, 1.4, 'rgba(255,255,255,.9)'); g.restore(); return; }
  const p = P('M-15 0 V-50 C-15 -66 -6 -68 -6 -78 V-96 H6 V-78 C6 -68 15 -66 15 -50 V0 Q0 5 -15 0 Z'); fill(g, p, q.bottle); inside(g, p, () => { g.fillStyle = 'rgba(50,10,50,.24)'; g.fillRect(6, -110, 14, 120); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-12, -60, 4, 56); }); pen(g, p, 2.6); sh(g, box(-14.500, -42, 29, 27, .6, 3), q.label, 1.9); const d = /^#(2|4|1)/.test(q.label) ? '#fff4d8' : '#8a4a5c'; pen(g, 'M-8 -34 h16 M-6 -22 h12', 2, d); dot(g, 0, -28, 3, d); sh(g, box(-7, -100, 14, 10, 0, 1), '#ffc63c', 2); g.restore();
}
/* the room behind them, after the photograph of it: a ceiling of dark mirrors, a wall papered with dollar bills, lit shelves, copper mugs on hooks, the orange
   jersey, a green hat and a black cap hung up, a swan among the taps; and a jukebox and a neon glass */
const TOPY = -238;
function room(g) {
  const r = rnd(8); fill(g, box(-920, -720, 1840, 1500, 0, 1), '#5a4a72');
  /* bills, pinned one over the other */ for (let y = TOPY + 4; y < 62; y += 17) for (let x = -930; x < 930; x += 40) { if (x < -290 && y < -92) continue; g.save(); g.translate(x + r() * 14, y + r() * 7); g.rotate((r() - .5) * .16); const c = ['#dfe8cc', '#cfe0c4', '#f0ead0', '#e8d4dc', '#d0dcec', '#dce8d4'][r() * 6 | 0]; sh(g, 'M-22 -9.5 H22 V9.5 H-22 Z', c, 1.3); pen(g, 'M-18 -6 H18 V6 H-18 Z', .9, 'rgba(70,120,90,.75)'); sh(g, el(0, 0, 5.4, 5.4), 'rgba(110,160,120,.65)', .8); pen(g, 'M-14 0 h5 M9 0 h5', 1.8, 'rgba(70,120,90,.8)'); if (r() < .16) pen(g, `M-16 3 q6 -9 10 0 t10 -2 t9 1`, 1.4, ['#d83a50', '#3a5ab8', '#2a2036'][r() * 3 | 0]); g.restore(); }
  { const u = g.createLinearGradient(0, TOPY, 0, 60); u.addColorStop(0, 'rgba(150,80,220,.42)'); u.addColorStop(.6, 'rgba(210,120,220,.16)'); u.addColorStop(1, 'rgba(70,30,90,.42)'); g.fillStyle = u; g.fillRect(-920, TOPY, 1840, 300); }
  /* the ceiling: mirrored squares, with the pink light in them and a few bills stuck up there too */ const cl = box(-930, -730, 1860, 730 + TOPY, 0, 2); fill(g, cl, '#8a6ab0'); inside(g, cl, () => { const Y = [TOPY, -262, -298, -352, -432, -552, -730], X = (i, y) => i * 96 * (1 + (TOPY - y) / 150); for (let j = 0; j + 1 < Y.length; j++) for (let i = -10; i < 10; i++) { const q = `M${X(i, Y[j])} ${Y[j]} L${X(i + 1, Y[j])} ${Y[j]} L${X(i + 1, Y[j + 1])} ${Y[j + 1]} L${X(i, Y[j + 1])} ${Y[j + 1]} Z`; fill(g, P(q), ['#a07ac8', '#c49adc', '#6a4a94', '#8a62b8', '#e0b4e4', '#543a7c'][(r() * 6) | 0]); inside(g, P(q), () => pen(g, `M${X(i, Y[j + 1])} ${Y[j]} L${X(i + .7, Y[j])} ${Y[j + 1]}`, 9, 'rgba(255,255,255,.2)')); if (r() < .16) { const x = (X(i, Y[j]) + X(i + 1, Y[j + 1])) / 2, y = (Y[j] + Y[j + 1]) / 2, k = 1 + (TOPY - y) / 260; sh(g, `M${x - 24 * k} ${y - 6 * k} L${x + 22 * k} ${y - 8 * k} L${x + 25 * k} ${y + 6 * k} L${x - 22 * k} ${y + 8 * k} Z`, '#e4e8d0', 1.4); sh(g, el(x, y, 6 * k, 4 * k), '#a8c4a0', .9); } } for (const y of Y) pen(g, `M-930 ${y} H930`, 6, '#2c2038'); for (let i = -10; i < 11; i++) pen(g, `M${X(i, TOPY)} ${TOPY} L${X(i, -730)} -730`, 6, '#2c2038'); });
  sh(g, box(-930, TOPY - 7, 1860, 15, 0, 3), '#3a2a46', 2.4); pen(g, `M-930 ${TOPY - 3} H930`, 2, 'rgba(255,190,240,.7)');
  /* the shelves on the left, lit from behind, and badges over them */ for (let n = 0; n < 4; n++) { const x = -400 - n * 156 + 4; sh(g, box(x, TOPY + 12, 146, 136, 0, n), '#2c2038', 2.8); for (const v of [0, 1]) { const y = TOPY + 20 + v * 62; fill(g, box(x + 8, y, 130, 56, 0, 1), v ? '#ffe2c0' : '#f6ecff'); T.glow(g, x + 73, y + 26, 74, v ? 'rgba(255,190,120,.7)' : 'rgba(220,190,255,.8)'); for (let i = 0; i < 6; i++) { const a = x + 20 + i * 21, c = v ? ['#c83a4c', '#e8843c', '#3f8a5c', '#a83a6c', '#f2a038', '#d86a4c'] : ['#fff6e0', '#e8a83c', '#fffaf0', '#d8742c', '#f0c060', '#c8e0e8'], q = P(`M${a - 8} ${y + 56} V${y + 24} C${a - 8} ${y + 14} ${a - 3} ${y + 16} ${a - 3} ${y + 6} H${a + 3} C${a + 3} ${y + 16} ${a + 8} ${y + 14} ${a + 8} ${y + 24} V${y + 56} Z`); fill(g, q, c[(i + n) % 6]); fill(g, box(a - 7, y + 32, 14, 14, 0, 1), '#fff8ea'); pen(g, `M${a - 4} ${y + 24} v5`, 2, '#fff'); pen(g, q, 1.7); sh(g, box(a - 4, y + 1, 8, 7, 0, 1), i % 2 ? '#2c2038' : '#e8b04c', 1.2); } pen(g, `M${x + 6} ${y + 57} h134`, 3.4, '#8ad0ff'); } }
  /* what hangs up: a cap, the jersey on its peg, a green hat, copper mugs */
  pen(g, `M-96 ${TOPY + 16} H168`, 8); pen(g, `M-96 ${TOPY + 16} H168`, 4.6, '#b8784c');
  g.save(); g.translate(-72, TOPY + 18); g.rotate(.1); sh(g, 'M-24 6 C-26 -20 24 -20 24 6 L27 32 C10 22 -8 24 -26 38 Z', '#2a2436', 2.6); pen(g, 'M-24 6 Q0 -4 24 6 M0 -14 V2', 2, 'rgba(255,220,255,.5)'); sh(g, el(1, 0, 8, 7), '#d83a50', 1.6); g.restore();
  g.save(); g.translate(8, TOPY + 14); g.rotate(-.04); sh(g, 'M-26 2 L-44 8 L-54 34 L-38 42 L-36 100 Q0 110 40 98 L38 42 L54 34 L44 6 L26 0 Q0 14 -26 2 Z', '#ff8a2c', 3); pen(g, 'M-30 12 L-33 90 M32 14 L34 84', 5, 'rgba(255,214,150,.6)'); pen(g, 'M-26 2 Q0 14 26 0', 3, '#2c2038'); g.font = '900 48px "Arial Black", Nunito, system-ui'; g.textAlign = 'center'; g.fillStyle = '#2c2038'; g.fillText('20', 1, 76); g.restore();
  g.save(); g.translate(96, TOPY + 18); sh(g, 'M-20 0 C-10 -14 20 -12 24 4 C30 30 16 44 18 66 C6 74 -8 72 -12 60 C-6 40 -24 24 -20 0 Z', '#3aa85c', 2.6); pen(g, 'M-8 6 C-2 26 2 40 -2 62 M10 4 C16 26 8 40 10 62', 2.2, 'rgba(20,80,50,.6)'); g.restore();
  for (const [x, d, q] of [[210, 30, .2], [262, 22, -.25], [312, 34, .15], [366, 24, -.2], [424, 32, .2], [490, 24, -.1], [560, 32, .2]]) { g.save(); g.translate(x, TOPY + 4); pen(g, `M0 0 V${d - 14}`, 2.6); g.translate(0, d); g.rotate(q); sh(g, 'M14 -8 C32 -10 32 14 14 12', 'rgba(0,0,0,0)', 2); pen(g, 'M14 -7 C30 -9 30 13 14 11', 6.4); pen(g, 'M14 -7 C30 -9 30 13 14 11', 3, '#e89a5c'); sh(g, 'M-17 -14 H17 L14 18 H-14 Z', '#d87a48', 2.4); fill(g, P('M-12 -12 H-5 L-5 16 H-11 Z'), 'rgba(255,230,200,.8)'); sh(g, el(0, -14, 17, 4.4), '#8a4430', 1.8); g.restore(); }
  /* badges on the beam */ for (let i = 0; i < 12; i++) { const x = -286 - i * 52, c = ['#e8b04c', '#7a4ac0', '#d83a50', '#3a6ab8', '#3a8a5c'][i % 5]; sh(g, `M${x - 13} ${TOPY - 22} Q${x} ${TOPY - 28} ${x + 13} ${TOPY - 22} V${TOPY - 6} Q${x + 12} ${TOPY + 4} ${x} ${TOPY + 9} Q${x - 12} ${TOPY + 4} ${x - 13} ${TOPY - 6} Z`, c, 2); sh(g, el(x, TOPY - 10, 6, 6), '#fff4d8', 1.2); }
  /* the back bar, with a row of bottles in the blue light */ sh(g, box(-930, 34, 1860, 260, 0, 1), '#33253f', 2.6); sh(g, box(-930, 28, 1860, 12, 0, 1), '#8a4a34', 2.4); { const u = g.createLinearGradient(0, 40, 0, 130); u.addColorStop(0, 'rgba(110,140,255,.65)'); u.addColorStop(1, 'rgba(60,40,120,0)'); g.fillStyle = u; g.fillRect(-930, 40, 1860, 92); } for (let i = 0; i < 48; i++) { const x = -900 + i * 38 + r() * 8, h = 52 + r() * 16; if (abs(x - JUKE) < 78) continue; const q = P(`M${x - 9} 130 V${130 - h * .6} C${x - 9} ${130 - h * .74} ${x - 3} ${130 - h * .74} ${x - 3} ${130 - h} H${x + 3} C${x + 3} ${130 - h * .74} ${x + 9} ${130 - h * .74} ${x + 9} ${130 - h * .6} V130 Z`); fill(g, q, ['#e8588c', '#b8d8f0', '#3f8a5c', '#e8843c', '#7a5ac0', '#fff0d0'][r() * 6 | 0]); fill(g, box(x - 7, 130 - h * .42, 14, 13, 0, 1), '#fff8ea'); pen(g, q, 1.7); }
  /* the jukebox */ g.save(); g.translate(JUKE, 120); sh(g, 'M-66 20 V-150 C-66 -232 66 -232 66 -150 V20 Z', '#a8442f', 3); sh(g, 'M-54 16 V-146 C-54 -214 54 -214 54 -146 V16 Z', '#ffc84c', 2.4); sh(g, 'M-42 -76 V-142 C-42 -192 42 -192 42 -142 V-76 Z', '#fff0c8', 2.2); for (let i = 0; i < 4; i++) sh(g, el(-24 + i * 16, -112, 12, 26), ['#e8588c', '#5ab0b0', '#7a5ac0', '#f28a3a'][i], 1.8); sh(g, box(-42, -68, 84, 74, 0, 1), '#d83a50', 2.2); for (let i = 0; i < 6; i++) pen(g, `M${-32 + i * 13} -60 V0`, 4, '#ffd98a'); g.restore();
  /* the taps: brass, a handle for each beer, and one of them a swan */
  sh(g, 'M232 130 V84 Q232 70 246 70 H470 Q484 70 484 84 V130 H466 V92 H250 V130 Z', '#e8b04c', 2.6); pen(g, 'M242 78 H474', 3.4, '#fff0b8'); [['#ff7a3c', '#fff4e0'], ['swan'], ['#e8405c', '#ffe08a'], ['#3a8ac8', '#fff'], ['#f2c14a', '#2c2038'], ['#7a5ac0', '#fff']].forEach(([a, b], i) => { const x = 258 + i * 41; sh(g, box(x - 5, 60, 10, 14, 0, 1), '#c8ccd8', 1.8); sh(g, `M${x - 4} 92 h8 v10 h-8 Z`, '#c8ccd8', 1.6); if (a === 'swan') { pen(g, `M${x} 62 C${x + 14} 40 ${x - 18} 24 ${x - 6} 8`, 15); pen(g, `M${x} 62 C${x + 14} 40 ${x - 18} 24 ${x - 6} 8`, 10, '#fffaf4'); sh(g, el(x - 2, 6, 10, 8.4), '#fffaf4', 2); sh(g, `M${x + 6} 2 L${x + 22} 8 L${x + 6} 11 Z`, '#ff9a3c', 1.8); dot(g, x + 1, 4, 1.8, INK); return; } sh(g, `M${x - 7} 62 L${x - 11} 0 Q${x} -12 ${x + 11} 0 L${x + 7} 62 Z`, a, 2.4); sh(g, el(x, 16, 7, 9), b, 1.6); pen(g, `M${x - 6} 34 L${x - 4} 56`, 2.6, 'rgba(255,255,255,.7)'); });
}
/* what they had on that night: a white roll-neck, a black coat all fur */
const wearing = who => (G.closet && G.closet.worn && G.closet.worn(who)) ? undefined : 'pub';
if (G.girl && !G.girl.FITS.pub) G.girl.FITS.pub = { f: G.girl.FITS.coat.f, j: Object.assign({}, G.girl.FITS.coat.j, { coat: null, top: { neck: 'turtle', f: ['#fffaf2', 'rib', '#e4d8cc'], sl: 'long', hem: 400 } }) };
/* what lies on the counter all night */
function counter(g) {
  const p = P(`M-930 ${BAR} H930 V1100 H-930 Z`), r = rnd(21), u = g.createLinearGradient(0, BAR, 0, 470); u.addColorStop(0, '#e09a5c'); u.addColorStop(1, '#b8683c'); fill(g, p, u); inside(g, p, () => { for (let i = 0; i < 70; i++) { const y = BAR + 14 + r() * 420; pen(g, `M${-930 + r() * 1700} ${y} q90 ${(r() - .5) * 18} ${180 + r() * 300} ${(r() - .5) * 8}`, 2 + r() * 9, i % 3 ? 'rgba(120,40,40,.17)' : 'rgba(255,226,170,.25)'); } for (const x of [-90, 250, -420]) pen(g, el(x, 300, 26, 9), 2.6, 'rgba(110,40,40,.25)'); }); sh(g, box(-940, BAR - 9, 1880, 18, 0, 1), '#f2bc78', 2.8); pen(g, `M-930 ${BAR - 3} H930`, 3, 'rgba(255,250,220,.8)');
  for (const x of Object.values(JX)) { fill(g, el(x + 3, SY + 5, 48, 13), 'rgba(80,20,40,.25)'); sh(g, el(x, SY, 46, 12), '#fff4e0', 2.4); pen(g, el(x, SY, 34, 8), 2, '#e8405c'); }
  /* the little bell that says it is served; a bowl of lemons; ice */ const [bx, by] = BELL; sh(g, el(bx, by + 6, 30, 8), '#8a4636', 2.2); sh(g, `M${bx - 25} ${by + 3} C${bx - 25} ${by - 30} ${bx + 25} ${by - 30} ${bx + 25} ${by + 3} Z`, '#ffd23c', 2.6); sh(g, el(bx, by - 25, 5, 5), '#fff0b8', 2); pen(g, `M${bx - 15} ${by - 6} q2 -11 10 -13`, 3.6, '#fff8d8');
  g.save(); g.translate(-300, 214); for (const [a, b, c] of [[-24, -24, '#ffd23c'], [0, -30, '#ff9a3c'], [24, -24, '#b8d848'], [-10, -14, '#ffd23c'], [14, -13, '#ffd23c']]) { sh(g, el(a, b, 16, 14), c, 2); dot(g, a - 5, b - 5, 3.4, 'rgba(255,255,255,.8)'); } sh(g, 'M-46 -16 C-40 18 40 18 46 -16 Q0 0 -46 -16 Z', '#5ab0c0', 2.6); pen(g, 'M-34 -2 Q0 14 34 -2', 3, '#fff4e0'); g.restore();
  g.save(); g.translate(306, 212); for (const [a, b, q] of [[-18, -48, .2], [2, -54, -.3], [18, -47, .5]]) { g.save(); g.translate(a, b); g.rotate(q); sh(g, box(-11, -11, 22, 22, 1, 3), '#eefaff', 2); g.restore(); } sh(g, 'M-34 -44 H34 L27 6 H-27 Z', '#cfd8e8', 2.6); pen(g, 'M-24 -36 L-19 -2', 5, '#fff'); pen(g, 'M-34 -30 H34', 2, '#8a90b0'); g.restore();
}
const V = Q.view(700, 760, 920);
function layout() { const land = G.W > G.H, pr = $('zpanel').getBoundingClientRect(), r = cv.getBoundingClientRect(); if (land) V.fit(0, 0, pr.left - r.left, G.H); else V.fit(0, 44, G.W, pr.top - r.top); L = { land, get cx() { return V.cx; }, get cy() { return V.cy; }, get s() { return V.s; } }; $('zui').style.fontSize = clamp(land ? G.H / 45 : 16, 13, 18) + 'px'; }

/* ------------------------------------------------------------------ making and serving */
function setStep() { const tp = Math.round(tipsy() * 100); $('ztipsy').textContent = tp >= 100 ? 'Tipsy: very' : `Tipsy ${tp}%`; $('zstep').textContent = phase === 'cheers' ? 'Cheers.' : served.j && !served.f ? 'One down. Now make the second.' : 'Make a drink for each of you.'; const n = D.total; $('zserve').disabled = !n || phase !== 'make'; $('zserve').textContent = served.j ? 'Serve the second' : 'Serve the first'; $('zclear').hidden = !n || phase !== 'make'; }
function render() {
  const body = $('zbody'), M = MENU[tab]; body.textContent = '';
  const chip = (label, sw, pressed, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; if (pressed != null) b.setAttribute('aria-pressed', pressed); if (sw) { const d = document.createElement('span'); d.className = 'sw'; d.style.background = sw; b.append(d); } b.append(label); b.addEventListener('click', fn); return b; };
  const head = t => { const h = document.createElement('h3'); h.textContent = t; body.append(h); const row = document.createElement('div'); row.className = 'chips'; body.append(row); return row; };
  let row = head(M.title); for (const id of M.pour) row.append(chip((M.single ? '' : 'Add ') + ING[id].name, `rgb(${ING[id].col})`, M.single ? !!D.parts[id] : null, () => add(id)));
  for (const [key, title, list] of M.opts) { row = head(title); for (const [id, name] of list) row.append(chip(name, null, D[key] === id, () => { if (phase !== 'make') return; D[key] = id; tone(784, .08, 'sine', .05); if (key === 'mix' && id === 'shake') shake(); render(); })); }
  for (const b of document.querySelectorAll('#ztabs button')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  setStep();
}
function add(id) {
  if (phase !== 'make' || pour) return; const M = MENU[tab]; if (M.single && !D.parts[id]) { D.parts = {}; D.total = 0; D.level = 0; }
  if (D.total >= CAP) { tone(180, .12, 'square', .04); return; } const n = M.single ? 2 : 1; D.parts[id] = (D.parts[id] || 0) + n; D.total += n; pour = { id, t: 0 }; for (let i = 0; i < 5; i++) tone(520 + i * 60 + D.total * 30, .06, 'sine', .03, i * .09); render();
}
function serve() {
  if (phase !== 'make' || !D.total || pour) return; const who = served.j ? 'f' : 'j'; served[who] = { d: JSON.parse(JSON.stringify(D)), u: 0, frac: .3 + .65 * D.total / CAP }; glad = { who, t: 0 }; for (const id in D.parts) drunk += (STRONG[id] || 0) * D.parts[id]; D = empty(tab); tone(659, .12, 'sine', .06); tone(880, .2, 'sine', .05, .1);
  if (served.j && served.f) { phase = 'toast'; pt0 = 0; } render();
}
function again() { served = { j: null, f: null }; phase = 'make'; glad = null; D = empty(tab); $('zend').hidden = true; render(); }
function update(dt) {
  D.level = lerp(D.level, D.total / CAP, 1 - Math.exp(-dt * 5)); shakeT = Math.max(0, shakeT - dt); if (pour) { pour.t += dt; if (pour.t > .85) pour = null; }
  for (const who of ['j', 'f']) if (served[who]) served[who].u = Math.min(1, served[who].u + dt * 2.2);
  if (glad) { glad.t += dt; if (glad.t > 1.6) glad = null; }
  if (phase === 'toast') { pt0 += dt; if (pt0 > 1.1) { phase = 'cheers'; pt0 = 0; setStep(); } }
  else if (phase === 'cheers') { const was = pt0; pt0 += dt; if (was < .95 && pt0 >= .95) { tone(1760, .25, 'sine', .07); tone(2217, .3, 'sine', .05, .03); if (!G.RM) for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * 110; parts.push({ x: 0, y: -60, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .8 + Math.random() * .7 }); } }
    if (pt0 > 1.3) for (const who of ['j', 'f']) served[who].frac = Math.max(.12, served[who].frac - dt * .28);
    if (pt0 > 3.6 && $('zend').hidden && phase === 'cheers') { phase = 'done'; rounds++; if (drunk >= LIMIT) { $('zbust').hidden = false; $('zjail').focus(); for (let i = 0; i < 8; i++) tone(i % 2 ? 660 : 880, .22, 'sine', .05, i * .24); } else { $('zend').hidden = false; $('zmore').focus(); } setStep(); } }
  if (tipsy() > .45 && phase === 'make' && !G.RM) { hic -= dt; if (hic <= 0) { hic = 2.4 + Math.random() * 3 - tipsy(); parts.push({ hic: Math.random() < .5 ? .29 : .71, x: 0, y: 0, vx: 0, vy: 0, life: 1.1 }); tone(520, .05, 'sine', .04); tone(760, .07, 'sine', .04, .06); } }
  for (const q of parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.hic) q.vy += 120 * dt; } parts = parts.filter(q => q.life > 0);
}/* ------------------------------------------------------------------ every frame */
let juke = 0, ding = 0;
const toast = () => (phase === 'cheers' ? sm(clamp(pt0 / .95, 0, 1)) * (1 - .55 * sm(clamp((pt0 - 1.5) / .8, 0, 1))) : phase === 'done' ? .45 : 0);
function frame(dt) {
  if (!L || !D) return; update(dt); const t = G.time, g = cx, on = G.RM ? 0 : 1, tip = tipsy(); juke = max(0, juke - dt); ding = max(0, ding - dt);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#b8683c'; g.fillRect(0, 0, cv.width, cv.height); V.on(g);
  V.lay(g, 'room', [-920, -720, 1840, 1140], room);
  /* neon, and the jukebox's lights */
  { const f = on ? (sin(t * 1.3) > -.96 ? 1 : .3) : 1; g.save(); g.translate(322, -112); T.glow(g, 0, 0, 92, 'rgba(255,90,160,.75)', .8 * f); const a = 'M-34 -36 H34 L0 4 Z M0 4 V38 M-19 38 H19', b = 'M6 -20 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M18 -26 L36 -48'; g.globalAlpha = .35 + .65 * f; pen(g, a, 10, '#ff4f9a'); pen(g, a, 4, '#ffe4f0'); pen(g, b, 8, '#7ae05c'); pen(g, b, 3.4, '#f0ffe4'); g.restore(); }
  { const q = juke ? 1 : .5; for (let i = 0; i < 9; i++) { const a = PI + i * PI / 8; dot(g, JUKE + cos(a) * 60, -24 + sin(a) * 64, 5, `hsl(${(i * 40 + t * 90 * on * q) % 360} 90% 66%)`); } T.glow(g, JUKE, -10, 110, 'rgba(255,190,110,.7)', .35 + .35 * q); if (juke) for (let i = 0; i < 4; i++) { const v = (t * .5 + i * .25) % 1; g.globalAlpha = 1 - v; pen(g, `M${JUKE + 30 + i * 16 + sin(t * 3 + i) * 8} ${-60 - v * 130} v-24 q12 2 14 13`, 4, '#fff0c0'); dot(g, JUKE + 25 + i * 16 + sin(t * 3 + i) * 8, -59 - v * 130, 6, '#fff0c0'); g.globalAlpha = 1; } }
  /* the two of them */
  const u = toast(), H = {}; for (const who of ['j', 'f']) { const d = who === 'j' ? 1 : -1, sv = served[who], x = JX[who] + d * 14 * u + sin(t * (1 + tip) + d) * 9 * tip * on, y = HD + sin(t * 1.4 + d) * 3 * tip * on, J = Q.pose(who, t * on, d, { roll: d * -.03 + sin(t * 1.1 + d) * .06 * tip * on + d * .05 * u }), sip = phase === 'cheers' && pt0 > 1.9 || phase === 'done' && (t + (d > 0 ? 0 : 1.7)) % 5 < 1.8; H[who] = [JX[who], SY - 2, 0, x, y]; const far = Q.hand(J, d, 'far', x, y, KG, x - d * 52, BAR + 2, 'rest'); void far;
    if (sv && phase !== 'make' && phase !== 'toast') { const a = sip ? [x + d * 30, y + 78] : [lerp(JX[who] + d * 40, -d * 46, sm(clamp(pt0 / .95, 0, 1))), lerp(SY - 40, 6, sm(clamp(pt0 / .95, 0, 1)))], q = Q.hand(J, d, 'near', x, y, KG, a[0], a[1], 'hold'); H[who] = [q[0] + d * 5, q[1] + 46, sip ? -d * .3 : d * .14 * u, x, y]; } else if (sv && sv.u >= .9) Q.hand(J, d, 'near', x, y, KG, JX[who] + d * 26, SY - 40, 'hold'); else Q.hand(J, d, 'near', x, y, KG, x + d * 56, BAR + 2, 'rest');
    const e = u > .5 && !sip ? 'joy' : sip || (glad && glad.who === who) ? 'yum' : tip > .75 ? 'laugh' : tip > .4 ? 'grin' : 'smile'; Q.girl(g, who, x, y, KG, J, Q.mood(e, t, who, d, tip > .3 ? { blush: min(1, tip) } : {}), wearing(who)); }
  V.lay(g, 'counter', [-940, BAR - 14, 1880, 1020], counter);
  for (const who of ['j', 'f']) { const sv = served[who]; if (!sv) continue; const v = sm(sv.u), [x, y, q] = H[who], raised = phase === 'cheers' || phase === 'done'; g.save(); g.translate(lerp(0, x, v), lerp(GY, y, v)); g.rotate(q); glass(g, 0, 0, lerp(GS, 104, v), sv.d, t, sv.frac); g.restore(); void raised; }
  if (ding) { const [x, y] = BELL; for (let i = -1; i < 2; i++) pen(g, `M${x + i * 20} ${y - 36 - abs(i) * -5} l${i * 8} ${-13}`, 4, '#fff0a8'); }
  /* the bottles you can reach, the glass being made, and whatever is going into it */
  MENU[tab].pour.slice(0, 6).forEach((id, i) => { const q = ING[id], [x, y] = shelf(i), up = pour && pour.id === id; if (up) return; fill(g, el(x + 4, y + 2, 26, 8), 'rgba(80,20,40,.28)'); bottle(g, x, y - (q.squeeze ? 16 : 0), q.squeeze ? 122 : 134, q); });
  if (phase === 'make') { sh(g, el(0, GY + 1, 66, 14), '#fff4e0', 2.4); pen(g, el(0, GY + 1, 52, 10), 2, '#e8405c'); glass(g, shakeT > 0 ? sin(t * 40) * 5 * on : 0, GY - 3, GS, D, t); if (!D.total && !pour) T.glow(g, 0, GY - 90, 90 + sin(t * 4) * 8, 'rgba(255,240,170,.35)');
    if (pour) { const q = ING[pour.id], v = sm(clamp(pour.t / .2, 0, 1)) * (1 - sm(clamp((pour.t - .65) / .2, 0, 1))), top = GY + SHAPE[kindOf(D)].top * GS; if (q.squeeze) { bottle(g, 0, top - 40 + sin(t * 30) * 3, 130, q); for (let i = 0; i < 5; i++) { const w = (pour.t * 2.2 + i / 5) % 1; sh(g, el((i - 2) * 9, lerp(top - 26, top + 60, w), 4, 7), `rgb(${q.col})`, 1.3); } } else { const by = top - 42; if (v > .1) pen(g, `M22 ${by + 4} Q0 ${by + 6} 0 ${top + 62}`, 8 * v, `rgb(${q.col})`); bottle(g, 142 - 26 * v, by - 20, 134, q, lerp(-.3, -1.8, v)); } } }
  for (const q of parts) { if (q.hic) { const w = q.hic < .5 ? 'j' : 'f', [, , , x, y] = H[w], a = clamp(q.life * 2, 0, 1), X0 = x + (w === 'j' ? 92 : -92), Y0 = y - 66 - (1.1 - q.life) * 26; g.globalAlpha = a; sh(g, el(X0, Y0, 38, 21), '#fffaf0', 2.4); g.fillStyle = INK; g.font = `800 20px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('hic!', X0, Y0 + 1); g.globalAlpha = 1; } else T.star(g, q.x, q.y, 3 + q.life * 5, '#fff0a8'); }
  if (!$('zbust').hidden && on) { const c = sin(t * 9) > 0; T.glow(g, c ? -340 : 340, V.top + 30, 420, c ? 'rgba(255,60,80,.9)' : 'rgba(80,110,255,.9)'); }
}
const song = () => { juke = 5; [523, 659, 784, 1047, 880, 784, 659, 784].forEach((f, i) => FX.tone(f, .22, .05, { type: 'triangle', when: i * .16 })); }, bell = () => { if (!D.total) { X.no(); return; } ding = .6; FX.bell(1568, .08, 1.2); serve(); };
V.taps(() => active && L, () => [[JUKE - 70, -80, 140, 210, song], ...(phase !== 'make' ? [] : [...MENU[tab].pour.slice(0, 6).map((id, i) => { const [a, b] = shelf(i); return [a - 36, b - 140, 72, 164, () => add(id)]; }), [BELL[0] - 34, BELL[1] - 42, 68, 60, bell], ...(D.total ? [[-70, 182, 140, 196, bell]] : [])])]);
for (const b of document.querySelectorAll('#ztabs button')) b.addEventListener('click', () => { if (phase !== 'make' || tab === b.dataset.tab) return; tab = b.dataset.tab; D = empty(tab); pour = null; render(); });
$('zserve').addEventListener('click', serve); $('zclear').addEventListener('click', () => { if (phase === 'make') { D = empty(tab); pour = null; render(); } });
$('zmore').addEventListener('click', again); $('zjail').addEventListener('click', () => { drunk = 0; G.go('jail', { arrested: true }); }); $('zback').addEventListener('click', () => G.go('map')); $('zleave').addEventListener('click', () => G.go('map'));
const soundLabel = () => { $('zsound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('zsound').setAttribute('aria-pressed', G.sound); };
$('zsound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
G.scenes.bar = {
  frame, resize: layout,
  enter() { active = true; juke = ding = 0; $('zui').hidden = false; soundLabel(); cv.setAttribute('aria-label', 'The bar, from behind the counter. Jana and Meher sit across it, with a snowy street behind them. The bottles, the bell and the jukebox can be tapped.'); D = empty(tab); served = { j: null, f: null }; phase = 'make'; pour = null; glad = null; parts = []; $('zend').hidden = true; $('zbust').hidden = true; layout(); render(); },
  leave() { active = false; $('zend').hidden = true; $('zbust').hidden = true; $('zui').hidden = true; cv.style.cursor = ''; V.clear(); },
  debug: { add, serve, get drunk() { return drunk; }, get D() { return D; }, get L() { return L; }, get phase() { return phase; }, get served() { return served; } }
};
})();
