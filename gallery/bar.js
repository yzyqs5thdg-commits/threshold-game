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
let S = 1, L = null, active = false, tab = 'mezcal';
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
/* the room behind them: a big window on a street in the snow, green paper with gold fans, red seats, a jukebox and a neon glass */
const WIN = P('M-206 58 V-170 A206 170 0 0 1 206 -170 V58 Z');
function room(g) {
  const r = rnd(8); fill(g, box(-920, -720, 1840, 1500, 0, 1), '#2f7466');
  for (let y = -700; y < 60; y += 42) for (let x = -920 + (Math.round(y / 42) % 2 ? 0 : 36); x < 920; x += 72) { for (let i = 1; i < 4; i++) pen(g, `M${x - i * 11} ${y + 20} A${i * 11} ${i * 11} 0 0 1 ${x + i * 11} ${y + 20}`, 2.2, i === 3 ? 'rgba(255,208,110,.62)' : 'rgba(255,208,110,.32)'); }
  for (let i = 0; i < 60; i++) { g.globalAlpha = .07; pen(g, `M${(r() - .5) * 1840} ${-700 + r() * 760} q80 -10 ${200 + r() * 200} 4`, 14 + r() * 26, i % 2 ? '#7fd0b0' : '#123c3a'); } g.globalAlpha = 1;
  /* the panelling and the red seats along the wall */ sh(g, box(-930, 40, 1860, 260, 0, 1), '#8a4636', 2.6); sh(g, box(-930, 32, 1860, 14, 0, 1), '#e8b04c', 2.4); for (let i = 0; i < 9; i++) { const x = -900 + i * 206; const p = P(`M${x} 160 V28 Q${x} -8 ${x + 40} -10 H${x + 160} Q${x + 200} -8 ${x + 200} 28 V160 Z`); gouache(g, p, '#d83a50', i + 3, { box: [x, -10, x + 200, 160], n: 7, up: 1 }); for (let j = 1; j < 5; j++) { pen(g, `M${x + j * 40} -4 Q${x + j * 40 + 4} 60 ${x + j * 40} 160`, 3, 'rgba(110,10,50,.4)'); dot(g, x + j * 40, 34, 4, '#ffb0b8'); } pen(g, p, 2.8); }
  /* the frame of the window */ g.save(); g.lineWidth = 30; g.strokeStyle = INK; g.stroke(WIN); g.lineWidth = 24; g.strokeStyle = '#b86a44'; g.stroke(WIN); g.lineWidth = 5; g.strokeStyle = '#ffc870'; g.stroke(WIN); g.restore(); sh(g, box(-232, 50, 464, 20, 1, 3), '#c87a4c', 2.6);
  /* right: a neon glass, two pictures; left, over the jukebox: a round mirror */ sh(g, box(250, -118, 62, 76, 1, 4), '#ffc84c', 2.6); sh(g, box(258, -110, 46, 60, 0, 1), '#5ab0c0', 1.8); dot(g, 290, -94, 9, '#fff0b8'); sh(g, 'M258 -50 V-70 Q276 -92 304 -66 V-50 Z', '#e8588c', 1.6); sh(g, box(326, -104, 54, 62, 1, 5), '#ffc84c', 2.6); sh(g, box(333, -97, 40, 48, 0, 1), '#fff4e0', 1.8); sh(g, X.heart(353, -74, 13), '#d83a50', 1.8);
  for (const x of [470, 640]) { sh(g, box(x - 60, -200, 120, 150, 1, x), '#ffc84c', 2.6); sh(g, box(x - 50, -190, 100, 130, 0, 1), x > 500 ? '#f7a8c0' : '#7a9ad8', 2); }
  sh(g, el(JUKE, -232, 52, 52), '#ffc84c', 2.8); sh(g, el(JUKE, -232, 41, 41), '#bfe0e4', 2.2); pen(g, `M${JUKE - 26} -214 L${JUKE + 6} -258 M${JUKE - 8} -204 L${JUKE + 24} -246`, 7, 'rgba(255,255,255,.7)');
  /* the jukebox */ g.save(); g.translate(JUKE, 120); sh(g, 'M-66 20 V-150 C-66 -232 66 -232 66 -150 V20 Z', '#a8442f', 3); sh(g, 'M-54 16 V-146 C-54 -214 54 -214 54 -146 V16 Z', '#ffc84c', 2.4); sh(g, 'M-42 -76 V-142 C-42 -192 42 -192 42 -142 V-76 Z', '#fff0c8', 2.2); for (let i = 0; i < 4; i++) sh(g, el(-24 + i * 16, -112, 12, 26), ['#e8588c', '#5ab0b0', '#7a5ac0', '#f28a3a'][i], 1.8); sh(g, box(-42, -68, 84, 74, 0, 1), '#d83a50', 2.2); for (let i = 0; i < 6; i++) pen(g, `M${-32 + i * 13} -60 V0`, 4, '#ffd98a'); g.restore();
}
/* what lies on the counter all night */
function counter(g) {
  const p = P(`M-930 ${BAR} H930 V1100 H-930 Z`), r = rnd(21), u = g.createLinearGradient(0, BAR, 0, 470); u.addColorStop(0, '#e09a5c'); u.addColorStop(1, '#b8683c'); fill(g, p, u); inside(g, p, () => { for (let i = 0; i < 70; i++) { const y = BAR + 14 + r() * 420; pen(g, `M${-930 + r() * 1700} ${y} q90 ${(r() - .5) * 18} ${180 + r() * 300} ${(r() - .5) * 8}`, 2 + r() * 9, i % 3 ? 'rgba(120,40,40,.17)' : 'rgba(255,226,170,.25)'); } for (const x of [-90, 250, -420]) pen(g, el(x, 300, 26, 9), 2.6, 'rgba(110,40,40,.25)'); }); sh(g, box(-940, BAR - 9, 1880, 18, 0, 1), '#f2bc78', 2.8); pen(g, `M-930 ${BAR - 3} H930`, 3, 'rgba(255,250,220,.8)');
  for (const x of Object.values(JX)) { fill(g, el(x + 3, SY + 5, 48, 13), 'rgba(80,20,40,.25)'); sh(g, el(x, SY, 46, 12), '#fff4e0', 2.4); pen(g, el(x, SY, 34, 8), 2, '#e8405c'); }
  /* the little bell that says it is served; a bowl of lemons; ice */ const [bx, by] = BELL; sh(g, el(bx, by + 6, 30, 8), '#8a4636', 2.2); sh(g, `M${bx - 25} ${by + 3} C${bx - 25} ${by - 30} ${bx + 25} ${by - 30} ${bx + 25} ${by + 3} Z`, '#ffd23c', 2.6); sh(g, el(bx, by - 25, 5, 5), '#fff0b8', 2); pen(g, `M${bx - 15} ${by - 6} q2 -11 10 -13`, 3.6, '#fff8d8');
  g.save(); g.translate(-300, 214); for (const [a, b, c] of [[-24, -24, '#ffd23c'], [0, -30, '#ff9a3c'], [24, -24, '#b8d848'], [-10, -14, '#ffd23c'], [14, -13, '#ffd23c']]) { sh(g, el(a, b, 16, 14), c, 2); dot(g, a - 5, b - 5, 3.4, 'rgba(255,255,255,.8)'); } sh(g, 'M-46 -16 C-40 18 40 18 46 -16 Q0 0 -46 -16 Z', '#5ab0c0', 2.6); pen(g, 'M-34 -2 Q0 14 34 -2', 3, '#fff4e0'); g.restore();
  g.save(); g.translate(306, 212); for (const [a, b, q] of [[-18, -48, .2], [2, -54, -.3], [18, -47, .5]]) { g.save(); g.translate(a, b); g.rotate(q); sh(g, box(-11, -11, 22, 22, 1, 3), '#eefaff', 2); g.restore(); } sh(g, 'M-34 -44 H34 L27 6 H-27 Z', '#cfd8e8', 2.6); pen(g, 'M-24 -36 L-19 -2', 5, '#fff'); pen(g, 'M-34 -30 H34', 2, '#8a90b0'); g.restore();
}
const sheets = new Map(); function sheet(n, w, h, f, x0, y0) { const k = min(S * G.DPR, 2.4), key = n + k.toFixed(3); let c = sheets.get(n); if (!c || c.key !== key) { c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(-x0, -y0); g.lineCap = g.lineJoin = 'round'; f(g); c.key = key; c.d = [x0, y0, w, h]; sheets.set(n, c); } return c; }
const lay = (g, c) => g.drawImage(c, ...c.d);
function layout() { const land = G.W > G.H, pr = $('zpanel').getBoundingClientRect(), r = cv.getBoundingClientRect(), fw = land ? pr.left - r.left : G.W, fh = land ? G.H : pr.top - r.top, s = max(min(fw / 700, fh / 760), (G.W - fw / 2) / 920); S = s; L = { land, cx: fw / 2, cy: fh / 2 + (land ? 0 : 22), s, top: -fh / 2 / s, h: G.H / s }; $('zui').style.fontSize = clamp(G.W > G.H ? G.H / 45 : 16, 13, 18) + 'px'; }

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
  if (!L || !D) return; update(dt); const t = G.time, g = cx, on = G.RM ? 0 : 1, k = L.s * G.DPR, tip = tipsy(); juke = max(0, juke - dt); ding = max(0, ding - dt);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#b8683c'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, L.cx * G.DPR, L.cy * G.DPR); g.lineCap = g.lineJoin = 'round';
  /* the street outside, with the snow coming down and a taxi going by */
  lay(g, sheet('room', 1840, 1120, room, -920, -700)); g.save(); g.clip(WIN);
  lay(g, sheet('street', 440, 420, g => { Q.sky(g, 900, 1000, 2, 0); g.save(); g.translate(0, 52); g.scale(.33, .33); for (const [x, w, n, c, s] of [[-700, 330, 3, '#b8503f', 3], [-360, 300, 4, '#d8785a', 8], [-50, 320, 3, '#a84848', 5], [280, 340, 4, '#c8664a', 12]]) G.ink.house(g, x, w, n, c, s); g.restore(); fill(g, box(-230, 44, 460, 40, 0, 1), '#e8e4f4'); T.glow(g, 0, 40, 240, 'rgba(255,200,130,.35)'); }, -220, -350));
  { const x = ((t * 62 * on) % 900) - 450; g.save(); g.translate(x, 48); sh(g, 'M-58 0 V-20 L-34 -24 L-20 -42 H20 L34 -24 L58 -18 V0 Z', '#ffc63c', 2.4); sh(g, 'M-28 -24 L-16 -37 H0 V-24 Z M4 -37 H17 L27 -24 H4 Z', '#fff0c0', 1.8); sh(g, box(-9, -50, 18, 8, 0, 1), '#fff8e0', 1.6); for (const a of [-34, 34]) { sh(g, el(a, 0, 11, 11), '#3a3048', 2); dot(g, a, 0, 4, '#d8d0e0'); } T.glow(g, 66, -10, 34, 'rgba(255,240,170,.9)'); g.restore(); for (let i = 0; i < 46; i++) { const v = 30 + (i * 37 % 30), y = ((i * 91 + t * v * on) % 430) - 350, u = ((i * 137) % 430) - 215 + sin(t + i) * 12; dot(g, u, y, 2 + i % 3, '#fff'); } } g.restore();
  g.save(); g.lineWidth = 9; pen(g, 'M0 -340 V58 M-206 -120 H206 M-104 -316 V58 M104 -316 V58', 9); pen(g, 'M0 -340 V58 M-206 -120 H206 M-104 -316 V58 M104 -316 V58', 5, '#c87a4c'); g.restore();
  /* neon, the jukebox's lights, three lamps on long cords, small lights along the top */
  { const f = on ? (sin(t * 1.3) > -.96 ? 1 : .3) : 1; g.save(); g.translate(318, -196); T.glow(g, 0, 0, 92, 'rgba(255,90,160,.75)', .8 * f); const a = 'M-34 -36 H34 L0 4 Z M0 4 V38 M-19 38 H19', b = 'M6 -20 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M18 -26 L36 -48'; g.globalAlpha = .35 + .65 * f; pen(g, a, 10, '#ff4f9a'); pen(g, a, 4, '#ffe4f0'); pen(g, b, 8, '#7ae05c'); pen(g, b, 3.4, '#f0ffe4'); g.restore(); }
  { const q = juke ? 1 : .5; for (let i = 0; i < 9; i++) { const a = PI + i * PI / 8; dot(g, JUKE + cos(a) * 60, -24 + sin(a) * 64, 5, `hsl(${(i * 40 + t * 90 * on * q) % 360} 90% 66%)`); } T.glow(g, JUKE, -10, 110, 'rgba(255,190,110,.7)', .35 + .35 * q); if (juke) for (let i = 0; i < 4; i++) { const v = (t * .5 + i * .25) % 1; g.globalAlpha = 1 - v; pen(g, `M${JUKE + 30 + i * 16 + sin(t * 3 + i) * 8} ${-60 - v * 130} v-24 q12 2 14 13`, 4, '#fff0c0'); dot(g, JUKE + 25 + i * 16 + sin(t * 3 + i) * 8, -59 - v * 130, 6, '#fff0c0'); g.globalAlpha = 1; } }
  for (const x of [-232, 0, 232]) { const y = L.top + (L.land ? 92 : 122) + (x ? 0 : 14), w = sin(t * .8 + x) * 1.5 * on; pen(g, `M${x} ${L.top - 20} L${x + w} ${y}`, 3.4); T.glow(g, x + w, y + 34, 130, 'rgba(255,214,120,.75)', .55); dot(g, x + w, y + 32, 10, '#fff6d0'); sh(g, `M${x + w - 38} ${y + 30} C${x + w - 34} ${y - 4} ${x + w - 14} ${y} ${x + w} ${y - 8} C${x + w + 14} ${y} ${x + w + 34} ${y - 4} ${x + w + 38} ${y + 30} Z`, '#e8405c', 2.6); }
  /* the two of them */
  const u = toast(), H = {}; for (const who of ['j', 'f']) { const d = who === 'j' ? 1 : -1, sv = served[who], x = JX[who] + d * 14 * u + sin(t * (1 + tip) + d) * 9 * tip * on, y = HD + sin(t * 1.4 + d) * 3 * tip * on, J = Q.pose(who, t * on, d, { roll: d * -.03 + sin(t * 1.1 + d) * .06 * tip * on + d * .05 * u }), sip = phase === 'cheers' && pt0 > 1.9 || phase === 'done' && (t + (d > 0 ? 0 : 1.7)) % 5 < 1.8; H[who] = [JX[who], SY - 2, 0, x, y]; const far = Q.hand(J, d, 'far', x, y, KG, x - d * 52, BAR + 2, 'rest'); void far;
    if (sv && phase !== 'make' && phase !== 'toast') { const a = sip ? [x + d * 34, y + 104] : [lerp(JX[who] + d * 40, -d * 46, sm(clamp(pt0 / .95, 0, 1))), lerp(SY - 40, 6, sm(clamp(pt0 / .95, 0, 1)))], q = Q.hand(J, d, 'near', x, y, KG, a[0], a[1], 'hold'); H[who] = [q[0] + d * 5, q[1] + 46, sip ? -d * .3 : d * .14 * u, x, y]; } else if (sv && sv.u >= .9) Q.hand(J, d, 'near', x, y, KG, JX[who] + d * 26, SY - 40, 'hold'); else Q.hand(J, d, 'near', x, y, KG, x + d * 56, BAR + 2, 'rest');
    const e = u > .5 && !sip ? 'joy' : sip || (glad && glad.who === who) ? 'yum' : tip > .75 ? 'laugh' : tip > .4 ? 'grin' : 'smile'; Q.girl(g, who, x, y, KG, J, Q.mood(e, t, who, d, tip > .3 ? { blush: min(1, tip) } : {})); }
  lay(g, sheet('counter', 1880, 1020, counter, -940, BAR - 14));
  for (const who of ['j', 'f']) { const sv = served[who]; if (!sv) continue; const v = sm(sv.u), [x, y, q] = H[who], raised = phase === 'cheers' || phase === 'done'; g.save(); g.translate(lerp(0, x, v), lerp(GY, y, v)); g.rotate(q); glass(g, 0, 0, lerp(GS, 104, v), sv.d, t, sv.frac); g.restore(); void raised; }
  if (ding) { const [x, y] = BELL; for (let i = -1; i < 2; i++) pen(g, `M${x + i * 20} ${y - 36 - abs(i) * -5} l${i * 8} ${-13}`, 4, '#fff0a8'); }
  /* the bottles you can reach, the glass being made, and whatever is going into it */
  MENU[tab].pour.slice(0, 6).forEach((id, i) => { const q = ING[id], [x, y] = shelf(i), up = pour && pour.id === id; if (up) return; fill(g, el(x + 4, y + 2, 26, 8), 'rgba(80,20,40,.28)'); bottle(g, x, y - (q.squeeze ? 16 : 0), q.squeeze ? 122 : 134, q); });
  if (phase === 'make') { sh(g, el(0, GY + 1, 66, 14), '#fff4e0', 2.4); pen(g, el(0, GY + 1, 52, 10), 2, '#e8405c'); glass(g, shakeT > 0 ? sin(t * 40) * 5 * on : 0, GY - 3, GS, D, t); if (!D.total && !pour) T.glow(g, 0, GY - 90, 90 + sin(t * 4) * 8, 'rgba(255,240,170,.35)');
    if (pour) { const q = ING[pour.id], v = sm(clamp(pour.t / .2, 0, 1)) * (1 - sm(clamp((pour.t - .65) / .2, 0, 1))), top = GY + SHAPE[kindOf(D)].top * GS; if (q.squeeze) { bottle(g, 0, top - 40 + sin(t * 30) * 3, 130, q); for (let i = 0; i < 5; i++) { const w = (pour.t * 2.2 + i / 5) % 1; sh(g, el((i - 2) * 9, lerp(top - 26, top + 60, w), 4, 7), `rgb(${q.col})`, 1.3); } } else { const by = top - 42; if (v > .1) pen(g, `M22 ${by + 4} Q0 ${by + 6} 0 ${top + 62}`, 8 * v, `rgb(${q.col})`); bottle(g, 142 - 26 * v, by - 20, 134, q, lerp(-.3, -1.8, v)); } } }
  for (const q of parts) { if (q.hic) { const w = q.hic < .5 ? 'j' : 'f', [, , , x, y] = H[w], a = clamp(q.life * 2, 0, 1), X0 = x + (w === 'j' ? 92 : -92), Y0 = y - 66 - (1.1 - q.life) * 26; g.globalAlpha = a; sh(g, el(X0, Y0, 38, 21), '#fffaf0', 2.4); g.fillStyle = INK; g.font = `800 20px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('hic!', X0, Y0 + 1); g.globalAlpha = 1; } else T.star(g, q.x, q.y, 3 + q.life * 5, '#fff0a8'); }
  if (!$('zbust').hidden && on) { const c = sin(t * 9) > 0; T.glow(g, c ? -340 : 340, L.top + 30, 420, c ? 'rgba(255,60,80,.9)' : 'rgba(80,110,255,.9)'); }
}
function touch(e, look) {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - L.cx) / L.s, y = (e.clientY - r.top - L.cy) / L.s; if (abs(x - JUKE) < 70 && y > -80 && y < 130) { if (!look) { juke = 5; [523, 659, 784, 1047, 880, 784, 659, 784].forEach((f, i) => FX.tone(f, .22, .05, { type: 'triangle', when: i * .16 })); } return true; }
  if (phase !== 'make') return false; const i = MENU[tab].pour.slice(0, 6).findIndex((id, i) => { const [a, b] = shelf(i); return abs(x - a) < 36 && y > b - 140 && y < b + 24; }); if (i >= 0) { if (!look) add(MENU[tab].pour[i]); return true; }
  if (Math.hypot(x - BELL[0], y - BELL[1] + 10) < 36 || (D.total && abs(x) < 70 && y > 180 && y < 380)) { if (!look) { if (D.total) { ding = .6; FX.bell(1568, .08, 1.2); serve(); } else no(); } return true; } return false;
}
const no = () => X.no();
cv.addEventListener('pointerdown', e => { if (active && L) touch(e); }); cv.addEventListener('pointermove', e => { if (active && L && e.pointerType === 'mouse') cv.style.cursor = touch(e, true) ? 'pointer' : ''; });
for (const b of document.querySelectorAll('#ztabs button')) b.addEventListener('click', () => { if (phase !== 'make' || tab === b.dataset.tab) return; tab = b.dataset.tab; D = empty(tab); pour = null; render(); });
$('zserve').addEventListener('click', serve); $('zclear').addEventListener('click', () => { if (phase === 'make') { D = empty(tab); pour = null; render(); } });
$('zmore').addEventListener('click', again); $('zjail').addEventListener('click', () => { drunk = 0; G.go('jail', { arrested: true }); }); $('zback').addEventListener('click', () => G.go('map')); $('zleave').addEventListener('click', () => G.go('map'));
const soundLabel = () => { $('zsound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('zsound').setAttribute('aria-pressed', G.sound); };
$('zsound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
G.scenes.bar = {
  frame, resize: layout,
  enter() { active = true; juke = ding = 0; $('zui').hidden = false; soundLabel(); cv.setAttribute('aria-label', 'The bar, from behind the counter. Jana and Meher sit across it, with a snowy street behind them. The bottles, the bell and the jukebox can be tapped.'); D = empty(tab); served = { j: null, f: null }; phase = 'make'; pour = null; glad = null; parts = []; $('zend').hidden = true; $('zbust').hidden = true; layout(); render(); },
  leave() { active = false; $('zend').hidden = true; $('zbust').hidden = true; $('zui').hidden = true; cv.style.cursor = ''; sheets.clear(); },
  debug: { add, serve, get drunk() { return drunk; }, get D() { return D; }, get L() { return L; }, get phase() { return phase; }, get served() { return served; } }
};
})();
