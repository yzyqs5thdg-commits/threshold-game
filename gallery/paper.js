/* paper.js — two pictures of cut paper, for the moments before a walk and before the library, while she is choosing.
   Sheets of coloured paper, one in front of another, each with its own shadow on the one behind; they slide a little as they breathe.
   walk: the sun going down behind the city, the river, and two paper people on their way downtown; the nearest sheet is the street she is
   pointing at (trees and railings, shops and awnings, or stoops). lib: a tall window at dusk, shelves, two green lamps, and an open book whose
   pages lift out and fly like birds. Everything is drawn once per size on its own sheet, then only moved. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, R, TAU } = G;
const size = { walk: (W, H) => Math.max(Math.min(W * .13, H * .19), H * .088), lib: (W, H) => Math.max(Math.min(W * .135, H * .16), H * .078) };
let S = null;                                                                          /* the sheets for this size: { key, … } */
const sheet = (W, H, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(W); c.height = Math.ceil(H); const g = c.getContext('2d'); draw(g, W, H); return c; };
/* fill a cut shape: a soft shadow under it, the grain of the paper in it, a lit top edge */
function cut(g, col, path, sh, solid) {
  const rule = solid ? 'nonzero' : 'evenodd';
  g.save(); g.shadowColor = 'rgba(30,18,40,.34)'; g.shadowBlur = sh; g.shadowOffsetY = -sh * .25; g.fillStyle = col; g.beginPath(); path(g); g.fill(rule); g.restore();
  g.save(); g.beginPath(); path(g); g.clip(rule); g.fillStyle = grain(g); g.globalAlpha = .5; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  if (!solid) { g.save(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = Math.max(1, sh * .1); g.beginPath(); path(g); g.stroke(); g.restore(); }
}
let gr = null;
function grain(g) { if (!gr) { const r = R(5); gr = sheet(160, 160, q => { for (let i = 0; i < 1500; i++) { q.strokeStyle = i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(40,20,40,.08)'; q.lineWidth = .8; const x = r() * 160, y = r() * 160, a = r() * TAU, l = 2 + r() * 5; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } }); } return g.createPattern(gr, 'repeat'); }
const box = (g, x, y, w, h) => { g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); };
const disc = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
/* a row of buildings with their windows cut out; top(i) may add a tank, a spire, a dome */
function city(g, W, H, base, u, seed, tall, holes) {
  const r = R(seed); g.moveTo(-20, H + 20); let x = -20; const win = [];
  while (x < W + 20) { const w = u * (.5 + r() * .7), h = u * (tall * (.45 + r() * .75)), y = base - h, k = r(); g.lineTo(x, y);
    if (k < .18) { g.lineTo(x + w * .3, y); g.lineTo(x + w * .3, y - u * .12); g.lineTo(x + w * .26, y - u * .3); g.lineTo(x + w * .42, y - u * .42); g.lineTo(x + w * .58, y - u * .3); g.lineTo(x + w * .54, y - u * .12); g.lineTo(x + w * .54, y); }
    else if (k < .3) { g.lineTo(x + w * .2, y); g.lineTo(x + w * .2, y - u * .2); g.lineTo(x + w * .36, y - u * .2); g.lineTo(x + w * .46, y - u * .36); g.lineTo(x + w * .5, y - u * .8); g.lineTo(x + w * .54, y - u * .36); g.lineTo(x + w * .64, y - u * .2); g.lineTo(x + w * .8, y - u * .2); g.lineTo(x + w * .8, y); }
    g.lineTo(x + w, y); if (holes) { const n = Math.max(1, Math.floor(w / (u * .2))), q = w / n; for (let a = 0; a < n; a++) for (let b = 0; b < 9; b++) { const wy = y + u * (.12 + b * .24); if (wy < H && r() < .55) win.push([x + q * (a + .3), wy, q * .4, u * .12]); } } x += w; }
  g.lineTo(W + 20, H + 20); g.closePath(); for (const q of win) box(g, ...q);
}
/* the two of them, side on, as one cut shape each: k is where they are in a step */
function walker(g, x, y, h, col, hair, skin, ph, wave) {
  const u = h / 100, sw = Math.sin(ph) * .5, bob = Math.abs(Math.cos(ph)) * 1.6 * u; g.save(); g.translate(x, y - bob); g.shadowColor = 'rgba(30,18,40,.35)'; g.shadowBlur = 5 * u; g.lineCap = 'round';
  g.strokeStyle = '#2b2740'; g.lineWidth = 7 * u; for (const s of [1, -1]) { g.beginPath(); g.moveTo(0, -36 * u); g.quadraticCurveTo(Math.sin(sw * s) * 16 * u + 2 * u, -20 * u, Math.sin(sw * s) * 30 * u, bob - 2 * u); g.stroke(); }
  g.fillStyle = hair; g.beginPath(); g.moveTo(4 * u, -99 * u); g.bezierCurveTo(-26 * u, -103 * u, -27 * u, -70 * u, (-22 + wave * 3) * u, -44 * u); g.quadraticCurveTo((-12 + wave * 2) * u, -38 * u, -4 * u, -50 * u); g.lineTo(6 * u, -70 * u); g.closePath(); g.fill();
  g.fillStyle = skin; g.beginPath(); g.rect(-3 * u, -72 * u, 7 * u, 14 * u); g.fill(); g.beginPath(); g.ellipse(3 * u, -82 * u, 13.5 * u, 14 * u, 0, 0, TAU); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(-8 * u, -63 * u); g.quadraticCurveTo(0, -67 * u, 9 * u, -62 * u); g.lineTo(15 * u, -25 * u); g.quadraticCurveTo(0, -20 * u, -14 * u, -25 * u); g.closePath(); g.fill();
  g.strokeStyle = col; g.lineWidth = 6.4 * u; g.beginPath(); g.moveTo(0, -58 * u); g.lineTo((6 - sw * 20) * u, -36 * u); g.stroke();
  g.fillStyle = hair; g.beginPath(); g.moveTo(15 * u, -90 * u); g.bezierCurveTo(10 * u, -106 * u, -18 * u, -104 * u, -17 * u, -76 * u); g.quadraticCurveTo(-13 * u, -66 * u, -7 * u, -66 * u); g.quadraticCurveTo(-8 * u, -84 * u, 15 * u, -90 * u); g.fill(); g.shadowBlur = 0;
  g.strokeStyle = '#2b2030'; g.lineWidth = 1.3 * u; g.beginPath(); g.arc(9.5 * u, -80 * u, 2.6 * u, Math.PI * 1.1, Math.PI * 1.95); g.stroke(); g.beginPath(); g.arc(11.5 * u, -76 * u, 3 * u, Math.PI * .25, Math.PI * .8); g.stroke(); g.fillStyle = 'rgba(224,90,90,.4)'; g.beginPath(); g.ellipse(5.5 * u, -76 * u, 2.6 * u, 1.8 * u, 0, 0, TAU); g.fill(); g.restore();
}
const NEAR = {                                                                          /* the sheet in front, one for each way downtown */
  r: (g, W, H, y, u) => { const r = R(8); cut(g, '#31543f', q => { q.moveTo(-20, H + 20); q.lineTo(-20, y - u * .9); for (let x = -20; x < W + 40; x += u * .34) q.quadraticCurveTo(x + u * .17, y - u * (1.1 + r() * .5), x + u * .34, y - u * (.72 + r() * .2)); q.lineTo(W + 40, H + 20); q.closePath(); }, u * .1);
    cut(g, '#4a2f38', q => { for (let x = u * .5; x < W; x += u * 1.7) { box(q, x - u * .05, y - u * 1.4, u * .1, u * 1.5); } }, u * .06); for (const [c, k, e] of [['#c9683c', .24, 1], ['#e8934a', .2, .8], ['#f7b95e', .13, .7]]) cut(g, c, q => { for (let x = u * .5; x < W; x += u * 1.7) for (let i = 0; i < 9; i++) { const a = r() * TAU, d = Math.sqrt(r()) * u * .44 * e; disc(q, x + Math.cos(a) * d * 1.35, y - u * (1.62 + (1 - e) * .5) + Math.sin(a) * d, u * k); } }, u * .06, true);
    cut(g, '#26243c', q => { box(q, -20, y - u * .42, W + 40, u * .06); for (let x = 0; x < W; x += u * .2) box(q, x, y - u * .42, u * .035, u * .5); }, u * .04); },
  b: (g, W, H, y, u) => { const r = R(9), C = ['#b5473c', '#2f6f73', '#d8a03c', '#7a4a78', '#3f6a9a']; let x = -u * .2, i = 0; while (x < W) { const w = u * (1.3 + r() * .5), a = x, c = C[i++ % 5], h = u * (1.7 + r() * .5); cut(g, '#3a2c44', q => { box(q, a, y - h, w - u * .04, h + H); box(q, a + w * .1, y - u * .72, w * .5, u * .5); box(q, a + w * .7, y - u * .72, w * .17, u * .72); for (let k = 0; k < 3; k++) box(q, a + w * (.13 + k * .29), y - h + u * .2, w * .17, u * .34); }, u * .08);
      cut(g, c, q => { q.moveTo(a + w * .05, y - u * .98); q.lineTo(a + w * .93, y - u * .98); const n = 6; q.lineTo(a + w * .98, y - u * .72); for (let k = 0; k < n; k++) q.arc(a + w * (.98 - (k + .5) * .96 / n), y - u * .72, w * .48 / n, 0, Math.PI); q.closePath(); }, u * .06); x += w; } },
  a: (g, W, H, y, u) => { const r = R(10), C = ['#8a4636', '#6a3a3c', '#a05a40']; let x = -u * .3, i = 0; while (x < W) { const w = u * 1.25, a = x, h = u * (1.9 + (i % 2) * .16); cut(g, C[i++ % 3], q => { box(q, a, y - h, w - u * .03, h + H); for (let b = 0; b < 2; b++) for (let k = 0; k < 3; k++) { const wx = a + w * (.12 + k * .29), wy = y - h + u * (.22 + b * .55); q.moveTo(wx, wy + u * .36); q.lineTo(wx, wy + u * .08); q.arc(wx + w * .085, wy + u * .08, w * .085, Math.PI, 0); q.lineTo(wx + w * .17, wy + u * .36); q.closePath(); } }, u * .08);
      cut(g, '#d9b48c', q => { for (let k = 0; k < 4; k++) box(q, a + w * (.58 - k * .02), y - u * (.4 - k * .1), w * (.3 + k * .05), u * .1); box(q, a - u * .02, y - h - u * .06, w, u * .09); }, u * .05); x += w; } }
};
const SKY = ['#ffd9a0', '#ffc089', '#ff9f7c', '#ec7b80', '#b8628e'];
function makeWalk(W, H, u) {
  const y = H * .9, big = Math.max(W, H), r0 = i => big * (1.15 - i * .2) * .8;
  return { y, near: {}, sky: sheet(W, H, g => { g.fillStyle = SKY[4]; g.fillRect(0, 0, W, H); for (let i = 1; i < 5; i++) { g.save(); g.shadowColor = 'rgba(80,20,60,.25)'; g.shadowBlur = u * .16; g.fillStyle = SKY[4 - i]; g.beginPath(); g.arc(W * .5, H * .66, r0(i), 0, TAU); g.fill(); g.restore(); } }),
    sun: sheet(u * 2.6, u * 2.6, g => { g.shadowColor = 'rgba(160,50,30,.4)'; g.shadowBlur = u * .2; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(u * 1.3, u * 1.3, u * .95, 0, TAU); g.fill(); }),
    far: sheet(W * 1.06, H, g => cut(g, '#a4588a', q => city(q, W * 1.06, H, H * .74, u, 21, 2, 0), u * .12)), mid: sheet(W * 1.1, H, g => cut(g, '#6f4381', q => city(q, W * 1.1, H, H * .86, u * 1.15, 34, 1.9, 1), u * .14)),
    river: sheet(W * 1.2, u * 1.2, (g, w, h) => { cut(g, '#5d86b8', q => { q.moveTo(0, h); q.lineTo(0, h * .3); for (let x = 0; x < w; x += u * .5) q.quadraticCurveTo(x + u * .25, h * .1, x + u * .5, h * .3); q.lineTo(w, h); q.closePath(); }, u * .08); }),
    road: sheet(W, H - y + u * .2, (g, w, h) => cut(g, '#e9d3b4', q => box(q, -9, u * .1, w + 18, h + 9), u * .1)), cloud: sheet(u * 3, u, g => cut(g, '#fff0dc', q => { q.moveTo(u * .2, u * .8); q.bezierCurveTo(u * .1, u * .4, u * .7, u * .4, u * .8, u * .5); q.bezierCurveTo(u, u * .05, u * 1.8, u * .1, u * 1.8, u * .5); q.bezierCurveTo(u * 2.3, u * .3, u * 2.8, u * .5, u * 2.7, u * .8); q.closePath(); }, u * .08)) };
}
let way = 'r', turn = 1, was = 'r';
function walk(g, W, H, t, pick) {
  const u = size.walk(W, H), still = G.RM ? 0 : 1; if (pick && pick !== way) { was = way; way = pick; turn = 0; } turn = G.RM ? 1 : Math.min(1, turn + .035);
  g.drawImage(S.sky, 0, 0);
  const sy = H * .5 + Math.sin(t * .13) * u * .2 * still; g.drawImage(S.sun, W * .5 - u * 1.3, sy - u * 1.3);
  for (let i = 0; i < 3; i++) { const x = ((i * .37 + t * .006 * (1 + i * .3) * still) % 1.3 - .2) * W; g.drawImage(S.cloud, x, H * (.09 + i * .1), u * (2.4 - i * .4), u * (.8 - i * .13)); }
  g.drawImage(S.far, -W * .03 + Math.sin(t * .21) * W * .008 * still, Math.sin(t * .6) * u * .02 * still); g.drawImage(S.mid, -W * .05 + Math.sin(t * .21 + .6) * W * .018 * still, 0);
  const near = k => S.near[k] || (S.near[k] = sheet(W * 1.12, H, (q, w) => { if (NEAR[k]) NEAR[k](q, w, H, S.y, u); })), e = turn * turn * (3 - 2 * turn), slide = Math.sin(t * .21 + 1.1) * W * .025 * still - W * .06;
  g.save(); g.drawImage(S.river, -W * .1 + Math.sin(t * .5) * u * .1 * still, S.y - u * 1.05); g.restore();
  if (turn < 1) g.drawImage(near(was), slide, H * .5 * e * e); g.drawImage(near(way), slide, H * .5 * (1 - e) * (1 - e)); g.drawImage(S.road, 0, S.y - u * .1);
  const x = W * .5 + ((t * .035 + .5) % 1.3 - .65) * W * 1.15 * still, h = u * 1.05, ph = t * 5.2 * still, y = S.y + (H - S.y) * .55; g.fillStyle = 'rgba(70,40,70,.2)'; for (const d of [-.42, .3]) { g.beginPath(); g.ellipse(x + h * d, y + h * .02, h * .26, h * .035, 0, 0, TAU); g.fill(); }
  walker(g, x + h * .3, y, h, '#2f3f78', '#b06a38', '#f7d7bf', ph, Math.sin(t * 3)); walker(g, x - h * .42, y, h, '#c99a5e', '#221c2a', '#dcab82', ph + 1.3, Math.sin(t * 3 + 1));
}
/* ------------------------------------------------------------------ the library */
function makeLib(W, H, u) {
  const wx = W / 2, ww = u * 3.2, wh = H * .8, arch = (q, k) => { const a = ww * k / 2; q.moveTo(wx - a, H * .9); q.lineTo(wx - a, H * .9 - wh * k + a); q.arc(wx, H * .9 - wh * k + a, a, Math.PI, 0); q.lineTo(wx + a, H * .9); q.closePath(); };
  return { wall: sheet(W, H, g => { cut(g, '#4a3226', q => { box(q, -20, -20, W + 40, H + 40); arch(q, 1); }, u * .2); cut(g, '#5f4030', q => { arch(q, 1.08); arch(q, .97); }, u * .1); cut(g, '#33231d', q => { box(q, wx - u * .035, 0, u * .07, H * .9); for (let k = 1; k < 5; k++) box(q, wx - ww / 2, H * .9 - wh + ww * .5 + k * u * .72 - u * .4, ww, u * .055); }, u * .07);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); box(g, -20, -20, W + 40, H + 40); arch(g, 1.09); g.globalCompositeOperation = 'source-over'; const r = R(14), C = ['#b5473c', '#2f6f73', '#d8a03c', '#7a4a78', '#3f6a9a', '#e7d3ac', '#4d7a52'];
    for (let row = 0; row < 9; row++) { const y = H * .9 - row * u * .92; if (y < -u) break; for (const s of [-1, 1]) { let x = u * 1.95; const end = W / 2 + u; while (x < end) { const w = u * (.1 + r() * .13), h = u * (.45 + r() * .22), px = wx + s * x - (s < 0 ? w : 0), tilt = r() < .06 ? .2 * s : 0, c = C[Math.floor(r() * 7)]; g.save(); g.translate(px, y); g.rotate(tilt); g.fillStyle = 'rgba(20,10,12,.35)'; g.fillRect(u * .025, -h + u * .03, w, h); g.fillStyle = c; g.fillRect(0, -h, w * .92, h); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(0, -h * .82, w * .92, u * .025); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, -h, w * .2, h); g.restore(); x += w; } const x0 = wx + s * u * 1.9; g.fillStyle = 'rgba(20,10,12,.4)'; g.fillRect(s < 0 ? 0 : x0, y + u * .08, s < 0 ? x0 : W - x0, u * .06); g.fillStyle = '#7d553c'; g.fillRect(s < 0 ? 0 : x0, y, s < 0 ? x0 : W - x0, u * .1); } } }),
    out: sheet(ww * 1.3, H, (g, w) => { cut(g, '#574b8a', q => city(q, w, H, H * .82, u * .7, 55, 1.6, 1), u * .08); }), desk: sheet(W, H * .16, (g, w, h) => { cut(g, '#8a5534', q => { q.moveTo(-9, h * .25); q.lineTo(w + 9, h * .25); q.lineTo(w + 9, h + 9); q.lineTo(-9, h + 9); q.closePath(); }, u * .14); cut(g, '#a86b42', q => box(q, -9, h * .22, w + 18, h * .16), u * .05); }),
    lamp: sheet(u * 1.5, u * 1.7, g => { cut(g, '#d6a84a', q => { box(q, u * .72, u * .5, u * .07, u * 1); q.moveTo(u * .45, u * 1.6); q.quadraticCurveTo(u * .75, u * 1.3, u * 1.05, u * 1.6); q.closePath(); }, u * .06); cut(g, '#2f8a5c', q => { q.moveTo(u * .15, u * .62); q.quadraticCurveTo(u * .2, u * .22, u * .55, u * .2); q.lineTo(u * .95, u * .2); q.quadraticCurveTo(u * 1.3, u * .22, u * 1.36, u * .62); q.closePath(); }, u * .06); }) };
}
function lib(g, W, H, t) {
  const u = size.lib(W, H), still = G.RM ? 0 : 1, wx = W / 2; g.fillStyle = '#f29a7c'; g.fillRect(0, 0, W, H); [['#f6b48a', 2.3], ['#fbd0a0', 1.6]].forEach(([c, k], i) => { g.save(); g.shadowColor = 'rgba(120,40,60,.3)'; g.shadowBlur = u * .14; g.fillStyle = c; g.beginPath(); g.arc(wx, H * .62, u * (k + Math.sin(t * .5 + i) * .05 * still), 0, TAU); g.fill(); g.restore(); });
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(wx + u * .3, H * .5 + Math.sin(t * .13) * u * .2 * still, u * .5, 0, TAU); g.fill(); g.drawImage(S.out, wx - S.out.width / 2 + Math.sin(t * .2) * u * .08 * still, 0); g.drawImage(S.wall, 0, 0);
  const y = H * .87, glow = (x, k) => { const q = g.createRadialGradient(x, y - u * .95, 0, x, y - u * .6, u * 2.1); q.addColorStop(0, `rgba(255,226,140,${.5 * k})`); q.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = q; g.fillRect(x - u * 2.2, y - u * 2.9, u * 4.4, u * 4.2); };
  const L = Math.min(W * .36, u * 3.1); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) glow(wx + s * L, .8 + .04 * Math.sin(t * 7 + s) * still); g.globalCompositeOperation = 'source-over'; g.drawImage(S.desk, 0, y); for (const s of [-1, 1]) g.drawImage(S.lamp, wx + s * L - u * .75, y - u * 1.5);
  /* the pages: out of the book, up in a widening turn, each folding its wings as it goes */
  for (let i = 0; i < 9; i++) { const k = ((t * .085 * still + i / 9) % 1), a = k * 7 + i, r = u * (.1 + k * 2.6), x = wx + Math.sin(a) * r, py = y - u * .1 - k * H * .84, f = Math.sin(t * 6 + i * 2) * still, z = u * (.17 + .12 * Math.sin(k * Math.PI)); g.save(); g.globalAlpha = clamp(k * 8, 0, 1) * clamp((1 - k) * 5, 0, 1); g.translate(x, py); g.rotate(Math.cos(a) * .5); g.shadowColor = 'rgba(30,14,20,.4)'; g.shadowBlur = u * .08; g.shadowOffsetY = u * .05;
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#fffaf0' : '#efe2c8'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * z * .7, -z * (.5 + f * .5), s * z * 1.7, -z * (.2 + f * .8)); g.lineTo(s * z * 1.6, z * (.55 - f * .7)); g.quadraticCurveTo(s * z * .7, z * (.35 - f * .2), 0, z * .75); g.closePath(); g.fill(); } g.restore(); }
  g.save(); g.translate(wx, y + H * .05); g.shadowColor = 'rgba(30,14,20,.4)'; g.shadowBlur = u * .1; for (const s of [-1, 1]) { g.fillStyle = '#8c2f38'; g.beginPath(); g.moveTo(0, u * .12); g.lineTo(s * u * 1.02, u * .04); g.lineTo(s * u * .88, -u * .2); g.lineTo(0, -u * .1); g.closePath(); g.fill(); g.fillStyle = s < 0 ? '#fffaf0' : '#f4e8d0'; g.beginPath(); g.moveTo(0, u * .06); g.quadraticCurveTo(s * u * .4, -u * .12, s * u * .95, 0); g.lineTo(s * u * .82, -u * .24); g.quadraticCurveTo(s * u * .36, -u * .34, 0, -u * .14); g.closePath(); g.fill(); g.shadowBlur = 0; }
  const f = (t * .5 * still) % 1, c = Math.cos(f * Math.PI), h = Math.sin(f * Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, u * .05); g.quadraticCurveTo(c * u * .4, -u * (.1 + h * .3), c * u * .92, -u * (.02 + h * .55)); g.lineTo(c * u * .8, -u * (.25 + h * .55)); g.quadraticCurveTo(c * u * .36, -u * (.32 + h * .3), 0, -u * .14); g.closePath(); g.fill(); g.restore();
}
const DRAW = { walk: [makeWalk, walk], lib: [makeLib, lib] };
/* draw one of them, over the whole of the flat canvas; pick: which way she is pointing (walk) */
function draw(name, pick) {
  const cv = G.cv, W = cv.width, H = cv.height, g = G.cx, u = size[name](W, H), key = name + W + 'x' + H; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (!S || S.key !== key) { S = DRAW[name][0](W, H, u); S.key = key; } DRAW[name][1](g, W, H, G.time, pick);
}
G.cutpaper = { draw, drop: () => { S = null; } };
})();
