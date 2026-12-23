/* toon-cast.js — the two of them as cartoon girls, for the opening (toon.js): long hair in heavy locks, winged liner, glossy lips, big soft coats.
   They are puppets drawn in code. A head can turn (t, -1 to 1: the features slide round it), tilt, look, blink, raise a brow and talk; hair is made of
   tapering locks that swing; a coat is an outline with fur all along it. Everything is measured from the middle of the face, which is about 100 across each way. */
(() => {
'use strict';
const G = window.G || (window.G = {}), TAU = Math.PI * 2, { sin, cos, max, min, abs, PI } = Math, lerp = (a, b, k) => a + (b - a) * k;
const INK = '#3a1426', CAST = {
  j: { skin: '#f7d7bf', shade: '#e9ae90', hair: ['#4a2618', '#7a4326', '#c07f45'], hi: '#e0a066', streak: '#a9683a', line: '#2c120f', brow: '#43241a', iris: '#6b3f22', iris2: '#b8803e', lip: '#d4506a', lipD: '#bd3f5c', blush: 'rgba(240,110,120,.34)', lash: '#2450c8', lid: '#c88fa8', nail: '#8e1a2a' },
  f: { skin: '#dcab82', shade: '#bf8760', hair: ['#2a160f', '#472819', '#6b4329'], hi: '#c0905f', streak: '#a87449', line: '#190b07', brow: '#28160f', iris: '#4a2614', iris2: '#94582c', lip: '#b8435a', lipD: '#983149', blush: 'rgba(214,80,84,.3)', lash: '#120c14', lid: '#a8607c', nail: '#e0457b' } };
const P = d => new Path2D(d), fill = (g, p, c) => { g.fillStyle = c; g.fill(p); }, line = (g, p, w = 4, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/* a smooth closed (or open) path through points */
function smooth(pts, closed = true) { const p = new Path2D(), n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (closed) { let q = m(pts[n - 1], pts[0]); p.moveTo(q[0], q[1]); for (let i = 0; i < n; i++) { q = m(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } p.closePath(); } else { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const q = m(pts[i], pts[i + 1]); p.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } p.lineTo(pts[n - 1][0], pts[n - 1][1]); } return p; }

/* ---- hair. A lock hangs from (x, y): where it ends up (dx), how long, how wide, how wavy, and how far it swings */
function lock(g, C, x, y, dx, L, w, amp, ph, sway, o = {}) {
  const N = 22, l = [], r = [], mid = [], f = o.freq || 7.4, X = u => x + dx * Math.pow(u, .85) + amp * sin(u * f + ph) * min(1, u * 2.6) + (o.curl || 0) * Math.pow(u, 5) + sway * u * u, W = u => w * Math.sqrt(min(1, u * 9 + .02)) * (1 + .13 * sin(u * f * 1.0 + ph + 1.2)) * Math.pow(max(0, 1 - Math.pow(u, 3)), .55);
  for (let i = 0; i <= N; i++) { const u = i / N, a = X(u), b = X(u + .02) - X(u - .02), nx = -L * .04, h = Math.hypot(b, nx) || 1, ox = -nx / h * W(u), oy = b / h * W(u), yy = y + L * u - abs(sway) * u * u * .12; l.push([a - ox, yy - oy]); r.unshift([a + ox, yy + oy]); mid.push([a, yy, W(u)]); }
  const p = smooth([...l, ...r]), gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, C.hair[o.dark ? 0 : 1]); gr.addColorStop(.42, C.hair[1]); gr.addColorStop(1, C.hair[o.dark ? 1 : 2]); fill(g, p, gr); if (!o.bare) line(g, p, o.lw || 3.4, C.line);
  const st = (k, a, b, c, lw) => { const q = []; for (let i = Math.floor(a * N); i <= b * N; i++) q.push([mid[i][0] + mid[i][2] * k, mid[i][1]]); if (q.length > 2) line(g, smooth(q, false), lw, c); }; if (w > 13) { st(-.4, .1, .82, C.line, 1.6); st(.34, .16, .9, C.line, 1.5); st(.02, .24, .7, C.streak, w * .2); st(-.62, .3, .6, C.hi, w * .1); }
}
/* what falls behind the shoulders */
function hairBack(g, who, s) {
  const C = CAST[who], sw = s.sway || 0, L = s.long || 1, V = who === 'f' ? 1.12 : 1, t = (s.t || 0) * -14;
  const p = smooth([[t, -128], [-70 * V + t, -118], [-116 * V + t, -56], [-122 * V + t, 30], [-138 * V + sw * .2, 130], [-120 + sw * .5, 230 * L], [0 + sw * .5, 260 * L], [120 + sw * .5, 230 * L], [138 * V + sw * .2, 130], [122 * V + t, 30], [116 * V + t, -56], [70 * V + t, -118]]); fill(g, p, C.hair[0]); line(g, p, 5, C.line);
  const amp = who === 'f' ? 21 : 16; [[0, 0, 360, 44, 2.4], [-46, -16, 372, 42, 4], [46, 16, 374, 42, 5], [-66, -48, 352, 38, 2], [66, 48, 356, 38, 3.4], [-74, -84, 312, 34, .3], [74, 84, 316, 34, 1.6]].forEach(([x, dx, l, w, ph], i) => lock(g, C, x * V + t, -50, dx * V, (l + 50) * L, w, amp, ph + s.wob, sw, { dark: 1, curl: (i % 2 ? 1 : -1) * 18 }));
}
/* the crown, the parting, and the locks that frame her face and lie over her front */
function hairFront(g, who, s) {
  const C = CAST[who], sw = s.sway || 0, L = s.long || 1, t = (s.t || 0) * 16, px = (who === 'f' ? 26 : -10) + t, V = who === 'f' ? 1.1 : 1, amp = who === 'f' ? 19 : 15, side = d => {
    const o = P(`M${px} -100 C${px + d * 26} -140 ${d * 92 * V + t * .3} -132 ${d * 112 * V} -48 C${d * 122 * V} -4 ${d * 124 * V} 50 ${d * 118 * V} 96 C${d * 114 * V} 128 ${d * 102} 150 ${d * 88 + t * .4} 172 C${d * 100 + t * .4} 128 ${d * 84 + t * .5} 104 ${d * 88 + t * .5} 62 C${d * 92 + t * .5} 22 ${d * 88 + t * .6} -20 ${d * 60 + t * .9} -48 C${d * 44 + t} -66 ${px + d * 16} -80 ${px} -100 Z`);
    /* the lock over the shoulder first, then the crown on top of where it begins */
    if (s.front !== 0) { lock(g, C, d * 100 * V, 20, d * 30, (who === 'f' ? 330 : 322) * L, 30, amp, (d > 0 ? 3.2 : 0) + s.wob, sw * .8, { curl: d * -26 }); lock(g, C, d * 97 * V, 10, d * 4, (who === 'f' ? 296 : 284) * L, 25, amp, (d > 0 ? 4.4 : 1.2) + s.wob, sw * .7, { curl: d * 22 }); }
    const gr = g.createLinearGradient(0, -130, 0, 100); gr.addColorStop(0, C.hair[0]); gr.addColorStop(.5, C.hair[1]); gr.addColorStop(1, C.hair[1]); fill(g, o, gr); g.save(); g.clip(o);
    /* strands, and the ring of light every cartoon girl has round her hair */
    for (let i = 0; i < 7; i++) { const k = i / 6; line(g, P(`M${px + d * 4} ${-100 - i * 2} C${px + d * (24 + 20 * k)} ${-122 + 34 * (1 - k)} ${d * (68 + 34 * k) * V + t * .4} ${-100 + 26 * (1 - k)} ${d * (74 + 34 * k) * V + t * .3} ${100}`), 1.7, i % 2 ? C.streak : C.line); }
    g.globalAlpha = .62; for (const [a0, a1, r, h] of [[.34, .74, 97, 8], [.8, .98, 95, 6], [1.04, 1.4, 99, 7], [.44, .7, 80, 3.4]]) { const q = (a, r) => `${(cos(-PI / 2 + d * a) * r * V + t * .5).toFixed(1)} ${(sin(-PI / 2 + d * a) * r + 3).toFixed(1)}`, m = (a0 + a1) / 2; fill(g, P(`M${q(a0, r)} Q${q(m, r + h * 1.2)} ${q(a1, r)} Q${q(m, r - h * 1.2)} ${q(a0, r)} Z`), C.hi); } g.globalAlpha = 1; g.restore(); line(g, o, 4.6, C.line); };
  if ((s.t || 0) > 0) { side(1); side(-1); } else { side(-1); side(1); }
}

/* ---- the face */
function eye(g, C, s, d, t, who) {
  const far = d * t > 0 ? 1 - .3 * abs(t) : 1 - .04 * abs(t), w = 29 * far, o = max(0, (s.lid == null ? .74 : s.lid) * (s.blink ? 0 : 1) + (d === s.winkSide ? -9 : 0)), wink = d === s.winkSide; g.save(); g.translate(d * 41 + t * 24, 6); g.scale(d * 1.14, 1.2); g.rotate(-.09);
  const happy = s.happy || wink; if (happy) { line(g, P(`M${-w} 5 Q0 -21 ${w} 1`), 7, INK); for (const [x, y, dx, dy] of [[w - 4, -1, 17, -8], [w * .62, -8, 14, -13], [w * .22, -12, 8, -14]]) fill(g, P(`M${x - 5} ${y - 1} Q${x + dx * .4} ${y + dy * .8} ${x + dx} ${y + dy} Q${x + dx * .7} ${y + dy * .3} ${x + 4} ${y + 2} Z`), C.lash); g.restore(); return; }
  if (s.closed) { const y = 9, p = P(`M${-w} 4 C${-w * .5} -25 ${w * .55} -27 ${w} -3 Q${w * .1} ${y * 2.4} ${-w} 4 Z`); fill(g, p, C.shadow || C.lid2 || C.lid); line(g, P(`M${-w} 4 Q${w * .1} ${y * 2.5} ${w + 4} -4`), 6.4, C.liner || INK); for (const [u, dx, dy] of [[.3, -3, 10], [.5, 2, 12], [.7, 7, 12], [.88, 12, 9]]) { const x = (1 - u) * (1 - u) * -w + 2 * u * (1 - u) * w * .1 + u * u * w, yy = (1 - u) * (1 - u) * 4 + 2 * u * (1 - u) * y * 2.5 - u * u * 4; fill(g, P(`M${x - 3.4} ${yy} Q${x + dx * .3} ${yy + dy * .7} ${x + dx} ${yy + dy} Q${x + dx * .7} ${yy + dy * .3} ${x + 3.4} ${yy} Z`), C.lash); } line(g, P(`M${-w * .7} -20 Q${w * .1} -34 ${w * .95} -18`), 2, C.shade); g.restore(); return; }
  if (C.lid2 || C.shadow) { const sh = P(`M${-w - 2} 2 Q${-w * .5} -40 ${w * .5} -40 Q${w * 1.3} -36 ${w + 20} -20 Q${w * .4} -30 ${-w - 2} 2 Z`); g.save(); g.globalAlpha = .62; fill(g, sh, C.shadow || C.lid2); g.restore(); }
  const top = lerp(7, -26, min(1, o * 1.05)), al = P(`M${-w} 6 C${-w * .5} -25 ${w * .55} -27 ${w} -5 C${w * .7} 17 ${-w * .4} 21 ${-w} 6 Z`);
  g.save(); g.clip(al); g.fillStyle = '#fffaf2'; g.fillRect(-60, -40, 120, 80); g.fillStyle = 'rgba(120,60,90,.2)'; g.fillRect(-60, -40, 120, 26);
  const ix = (s.gx || 0) * 13 * d + (t * 3 * d), iy = (s.gy || 0) * 9 - 2, ir = g.createLinearGradient(0, iy - 19, 0, iy + 18); ir.addColorStop(0, C.iris); ir.addColorStop(.5, C.iris); ir.addColorStop(1, C.iris2); g.fillStyle = ir; g.beginPath(); g.ellipse(ix, iy, 16.5 * (far * .3 + .7), 19, 0, 0, TAU); g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#14070c'; g.beginPath(); g.ellipse(ix, iy - 1, 7.5, 9, 0, 0, TAU); g.fill();
  /* the heavy lid, with colour on it */
  const lid = P(`M-70 -60 L70 -60 L70 -5 L${w} -5 Q${w * .1} ${top * 1.55} ${-w} 6 L-70 6 Z`); fill(g, lid, C.skin); g.globalAlpha = .75; fill(g, lid, C.lid); g.globalAlpha = 1; if (C.lid2) { g.save(); g.clip(lid); g.fillStyle = C.lid2; g.globalAlpha = .8; g.beginPath(); g.ellipse(w * .7, -20, 24, 26, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.restore(); } if (C.glit) { const r = rnd(9); g.save(); g.clip(lid); for (let i = 0; i < 46; i++) { g.fillStyle = i % 3 ? C.glit : '#fff'; g.beginPath(); g.arc(-w + r() * w * 2.2, -32 + r() * 34, .8 + r() * 1.3, 0, TAU); g.fill(); } g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix + (d > 0 ? 6 : 6) * d * -1 - 0, iy - 6, 5.6, 6.4, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(ix + 6 * d, iy + 8, 2.8, 3, 0, 0, TAU); g.fill(); g.restore();
  /* liner with a wing, and lashes (Jana's are blue) */
  const ly = u => { const a = -w, b = w; return [(1 - u) * (1 - u) * a + 2 * u * (1 - u) * w * .1 + u * u * b, (1 - u) * (1 - u) * 6 + 2 * u * (1 - u) * top * 1.55 + u * u * -5]; };
  for (const [u, dx, dy] of [[.42, 1, -9], [.57, 4, -11], [.72, 8, -12], [.87, 13, -11]]) { const q = ly(u); fill(g, P(`M${q[0] - 3.4} ${q[1] - 1} Q${q[0] + dx * .2} ${q[1] + dy * .75} ${q[0] + dx + 2} ${q[1] + dy} Q${q[0] + dx * .7} ${q[1] + dy * .4} ${q[0] + 3.4} ${q[1] + 1} Z`), C.lash); }
  g.fillStyle = C.liner || INK; g.fill(P(`M${-w - 2} 7 Q${w * .1} ${top * 1.55 - 5} ${w} -8 L${w + 19 + (C.wing || 0)} ${-19 - (C.wing || 0) * .7} Q${w + 9} -3 ${w - 2} 1 Q${w * .1} ${top * 1.55 + 5} ${-w - 2} 7 Z`)); line(g, P(`M${-w * .5} 15 Q${w * .3} 20 ${w * .92} 3`), 2.2, INK); line(g, P(`M${w * .5} 14 l3 5 M${w * .74} 10 l5 4`), 2.2, C.lash); line(g, P(`M${-w * .7} -20 Q${w * .1} -37 ${w * .95} -20`), 2, C.shade); g.restore();
}
function mouth(g, C, s, t) {
  const m = s.mouth || 'smile', o = s.mo || 0, q = { smile: [29, 10, 0], smirk: [22, 4, 7], open: [27, 8, 0], o: [10, 0, 0], pout: [16, -3, 0], talk: [18, 3, 0], grin: [31, 10, 0] }[m]; let [w, c, a] = q; const op = m === 'open' ? 24 : m === 'grin' ? 17 : m === 'o' ? 9 : m === 'talk' ? 3 + 15 * o : 0; w -= m === 'talk' ? o * 4 : 0; g.save(); g.translate(t * 25, 66); g.scale(1 - .16 * abs(t), 1);
  const L = `${-w} ${-c - (a > 0 && t > 0 ? 0 : a)}`, R = `${w} ${-c - (a > 0 && t > 0 ? a : 0)}`, cy = 5 + c * .5;
  if (op) { const inn = P(`M${L} Q0 ${cy} ${R} C${w * .8} ${op * 1.15} ${-w * .8} ${op * 1.15} ${L} Z`); fill(g, inn, '#5a1024'); g.save(); g.clip(inn); g.fillStyle = '#fffaf4'; if (m !== 'o') g.fill(P(`M-60 -30 L60 -30 L60 ${cy - 6} Q0 ${cy + 12} -60 ${cy - 6} Z`)); g.fillStyle = '#e8647a'; g.beginPath(); g.ellipse(0, op + 5, w * .6, op * .5, 0, 0, TAU); g.fill(); g.restore(); }
  const up = P(`M${L} C${-w * .5} ${-c - 5} -9 -12 -4 -12 Q0 -8 4 -12 C9 -12 ${w * .5} ${-c - 5} ${R} Q0 ${cy} ${L} Z`), y2 = op ? op * .87 : cy, lo = op ? P(`M${L} C${-w * .8} ${op * 1.15} ${w * .8} ${op * 1.15} ${R} C${w * .7} ${op * 1.15 + 12} ${-w * .7} ${op * 1.15 + 12} ${L} Z`) : P(`M${L} Q0 ${cy} ${R} C${w * .6} ${cy + 13} ${-w * .6} ${cy + 13} ${L} Z`);
  fill(g, lo, C.lip); fill(g, up, C.lipD); line(g, up, 2, INK); line(g, lo, 2, INK); if (!op) line(g, P(`M${L} Q0 ${cy} ${R}`), 3, INK); g.save(); g.clip(lo); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-w * .18, y2 + (op ? 5 : 4.6), w * .22, 2.3, -.1, 0, TAU); g.fill(); g.beginPath(); g.arc(w * .2, y2 + 5, 1.6, 0, TAU); g.fill(); g.restore(); line(g, P(`M${-w - 3} ${-c - 5 - (t > 0 ? 0 : a)} q-3 4 0 8 M${w + 3} ${-c - 5 - (t > 0 ? a : 0)} q3 4 0 8`), 2, C.shade); g.restore();
}
function face(g, who, s) {
  const C = s.mk ? Object.assign({}, CAST[who], s.mk) : CAST[who], t = s.t || 0, x = t * 17, k = t > 0 ? 1 : -1, q = abs(t), L = -88 + (t > 0 ? 0 : 7 * q), R = 88 - (t > 0 ? 7 * q : 0), p = P(`M${L} -34 C${L - 3} 22 ${-70 + x * .3} 66 ${-27 + x * 1.3} 100 Q${x * 1.5} 118 ${27 + x * 1.3} 100 C${70 + x * .3} 66 ${R + 3} 22 ${R} -34 C${R} -112 ${L} -112 ${L} -34 Z`);
  fill(g, p, C.skin); g.save(); g.clip(p); g.globalAlpha = .55; fill(g, P(`M-120 -120 H120 V-34 C60 -62 40 -74 ${x} -88 C-40 -74 -60 -60 -84 -10 C-88 30 -80 60 -60 90 L-120 90 Z`), C.shade); g.globalAlpha = 1;
  for (const d of [-1, 1]) { const b = g.createRadialGradient(d * 52 + t * 22, 40, 0, d * 52 + t * 22, 40, 30); b.addColorStop(0, C.blush); b.addColorStop(1, C.blush.replace(/[\d.]+\)$/, '0)')); g.fillStyle = b; g.fillRect(-120, 0, 240, 90); line(g, P(`M${d * 52 + t * 22 - 9} 43 l6 -8 M${d * 52 + t * 22 + 1} 44 l6 -8`), 2, C.lip + '88'); } g.restore(); line(g, p, 4.4);
  eye(g, C, s, -1, t, who); eye(g, C, s, 1, t, who);
  for (const d of [-1, 1]) { const f = d * t > 0 ? 1 - .24 * q : 1, up = (s.brow || 0) * -9 - (d === s.browSide ? 11 : 0), a = (s.sass || 0) * 8; g.save(); g.translate(d * 43 + t * 25, -40 + up); g.scale(d * f, 1); fill(g, P(`M-26 ${-1 + a} C-12 ${-10 + a * .3} 12 -15 33 -1 C14 -7 -8 -3 -25 ${5 + a} Z`), C.brow); line(g, P(`M-26 ${-1 + a} C-12 ${-10 + a * .3} 12 -15 33 -1`), 2.4, C.brow); g.restore(); }
  line(g, P(`M${t * 34 + k * 4} 20 q${k * (7 + 5 * q)} 14 ${k * -1} 19 q${k * -6} 3 ${k * -10} -1`), 2.8, who === 'j' ? '#b8735c' : '#8f5a3a'); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(t * 34 + k * 2, 27, 3, 6, 0, 0, TAU); g.fill(); mouth(g, C, s, t); if (C.extra) C.extra(g, t, C);
  if (s.shades) { const y = 4, sh = P(`M${-78 + t * 18} ${y - 22} Q${-40 + t * 22} ${y - 30} ${-8 + t * 26} ${y - 18} Q${t * 26} ${y - 22} ${8 + t * 26} ${y - 18} Q${40 + t * 22} ${y - 30} ${78 + t * 18} ${y - 22} Q${76 + t * 18} ${y + 26} ${42 + t * 22} ${y + 26} Q${14 + t * 24} ${y + 24} ${7 + t * 26} ${y - 4} Q${t * 26} ${y - 10} ${-7 + t * 26} ${y - 4} Q${-14 + t * 24} ${y + 24} ${-42 + t * 22} ${y + 26} Q${-76 + t * 18} ${y + 26} ${-78 + t * 18} ${y - 22} Z`), c = g.createLinearGradient(0, -20, 0, 32); c.addColorStop(0, s.shades === 2 ? '#5a2ab0' : '#c2185b'); c.addColorStop(1, s.shades === 2 ? '#e07ad0' : '#ffb03a'); fill(g, sh, c); line(g, sh, 5); line(g, P(`M${-60 + t * 18} ${y + 8} l16 -24 M${26 + t * 22} ${y + 8} l16 -24`), 5, 'rgba(255,255,255,.7)'); }
}
const hoops = (g, s, r = 21) => { const t = s.t || 0; for (const d of [-1, 1]) { if (d * t > .35) continue; g.beginPath(); g.ellipse(d * 90 + t * 10 + (s.sway || 0) * .1, 86, r * .62, r, 0, 0, TAU); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = '#f2c14a'; g.stroke(); } };

/* ---- clothes. fur: an outline through these points, with tufts all the way along it and more inside */
function fur(g, pts, c, c2, hi, seed = 7, size = 13) {
  const r = rnd(seed), out = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = max(1, Math.round(L / size)), nx = (b[1] - a[1]) / (L || 1), ny = -(b[0] - a[0]) / (L || 1); for (let k = 0; k < m; k++) { const u = k / m, h = size * (.5 + r() * .55); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(a[0], b[0], u + .62 / m) + nx * h, lerp(a[1], b[1], u + .62 / m) + ny * h + size * .25]); } }
  const p = P('M' + out.map((q, i) => i % 2 ? `Q${q[0].toFixed(1)} ${q[1].toFixed(1)}` : (i ? `${q[0].toFixed(1)} ${q[1].toFixed(1)}` : `${q[0].toFixed(1)} ${q[1].toFixed(1)} `)).join(' ') + ` ${out[0][0].toFixed(1)} ${out[0][1].toFixed(1)}Z`); fill(g, p, c); g.save(); g.clip(p);
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), num = (x1 - x0) * (y1 - y0) / 420; g.lineCap = 'round'; for (let i = 0; i < num; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), h = size * (.7 + r()), a = (x - (x0 + x1) / 2) / (x1 - x0) * 1.1; line(g, P(`M${x} ${y} q${a * h * .3} ${h * .5} ${a * h} ${h}`), 2 + r() * 2.2, i % 3 ? c2 : hi); } g.restore(); line(g, p, 4.2); return p;
}
const COAT = { j: ['#f6e7cd', '#dcc39b', '#fffaf0'], f: ['#241c2a', '#0f0b14', '#5b4f70'] };
/* a hand. hold: round the stem of a glass; chin: under a chin; flat: laid down; up: open. It is drawn at the wrist's end, pointing up */
function hand(g, who, how, flip = 1) {
  const C = CAST[who], f = (x, y, w, h, a, nail = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-w / 2, -h, w, h + 4, w / 2); g.fillStyle = C.skin; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); if (nail) { g.beginPath(); g.roundRect(-w * .32, -h - 1, w * .64, w * .95, w * .32); g.fillStyle = C.nail; g.fill(); g.lineWidth = 1.6; g.stroke(); } g.restore(); }, palm = d => { const p = P(d); fill(g, p, C.skin); line(g, p, 3.2); };
  g.save(); g.scale(flip, 1); g.lineCap = g.lineJoin = 'round';
  if (how === 'hold') { palm('M-17 30 C-24 6 -20 -16 -4 -22 C16 -26 26 -8 20 30 Z'); f(-10, -12, 11, 24, -.32); for (let i = 0; i < 4; i++) f(12 - i * .8, 12 - i * 10.5, 11.5, 27, -1.5 + i * .04, 1); }
  else if (how === 'chin') { palm('M-15 40 C-19 10 -23 -8 -14 -20 C0 -30 22 -22 21 0 C20 18 17 30 16 40 Z'); f(-13, -13, 11, 27, -.82); f(-4, -19, 11.5, 34, -.36); f(8, -19, 11.5, 34, -.06); f(18, -11, 10.5, 28, .24); }
  else if (how === 'up') { palm('M-15 36 C-20 10 -20 -10 -14 -18 C0 -26 16 -24 19 -12 C22 10 18 28 15 36 Z'); f(-15, 0, 11, 25, -1.0); f(-10, -15, 11, 34, -.24); f(1, -20, 11, 38, -.03); f(12, -15, 11, 33, .2); }
  else { palm('M-17 34 C-22 8 -21 -12 -12 -18 C2 -24 18 -20 20 -6 C22 14 18 28 16 34 Z'); f(-11, -11, 11, 22, -.14); f(0, -15, 11.5, 25, 0); f(11, -11, 11, 22, .14); f(-18, 9, 10, 18, -.8); }
  g.restore();
}
/* an arm from the shoulder, by the elbow, to the wrist: furry sleeve, then a hand set the way it points */
function arm(g, who, a, b, c, how, o = {}) {
  const K = COAT[who], C = CAST[who], w = o.w || 46, seg = (p, q, w1, w2) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / L, ny = -(q[0] - p[0]) / L; return [[p[0] + nx * w1, p[1] + ny * w1], [q[0] + nx * w2, q[1] + ny * w2], [q[0] - nx * w2, q[1] - ny * w2], [p[0] - nx * w1, p[1] - ny * w1]]; };
  const ang = Math.atan2(c[1] - b[1], c[0] - b[0]) + PI / 2, cu = o.cuff == null ? .7 : o.cuff, m = [lerp(b[0], c[0], cu), lerp(b[1], c[1], cu)];
  const bare = P('M' + seg(m, c, 15, 13).map(q => q.join(' ')).join('L') + 'Z'); if (o.bare !== 0) { fill(g, bare, C.skin); line(g, bare, 3.4); } g.save(); g.translate(c[0], c[1]); g.rotate(ang + (o.turn || 0)); g.scale(o.s || 1, o.s || 1); hand(g, who, how, o.flip || 1); g.restore(); if (o.watch) { const wq = [lerp(m[0], c[0], .5), lerp(m[1], c[1], .5)]; g.save(); g.translate(wq[0], wq[1]); g.rotate(ang); g.fillStyle = '#f2c14a'; g.beginPath(); g.roundRect(-16, -4, 32, 8, 4); g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); g.restore(); }
  fur(g, seg(a, b, w, w * .92), ...K, 3, 12); fur(g, seg([lerp(b[0], a[0], .12), lerp(b[1], a[1], .12)], m, w * .95, w * .72), ...K, 5, 12);
}
/* a martini, the stem's foot at (0, 0): what is left in it (0 to 1), how it is tipped, how it slops */
function martini(g, lv = .8, tip = 0, slop = 0, o = {}) {
  g.save(); g.rotate(tip); g.lineCap = g.lineJoin = 'round'; const bowl = P('M-62 -178 L62 -178 L3 -92 L-3 -92 Z'); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(bowl); if (lv > .02) { g.save(); g.clip(bowl); g.rotate(-tip); const y = lerp(-94, -168, Math.pow(lv, .6)), a = slop * 12; g.beginPath(); g.moveTo(-110, y - a); g.quadraticCurveTo(0, y + a * .7, 110, y + a); g.lineTo(110, -20); g.lineTo(-110, -20); const gr = g.createLinearGradient(0, y, 0, -90); gr.addColorStop(0, o.col || '#fff4c4'); gr.addColorStop(1, o.col2 || '#e9c96a'); g.fillStyle = gr; g.globalAlpha = .92; g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = '#fffdf0'; g.beginPath(); g.moveTo(-110, y - a); g.quadraticCurveTo(0, y + a * .7, 110, y + a); g.stroke(); g.restore(); }
  if (!o.none) { g.save(); g.translate(0, -140); g.rotate(-.62); g.lineWidth = 3.4; g.strokeStyle = '#8a4a2a'; g.beginPath(); g.moveTo(-34, 0); g.lineTo(74, 0); g.stroke(); for (const x of [-16, 12]) { g.beginPath(); g.ellipse(x, 0, 14, 11.5, 0, 0, TAU); g.fillStyle = '#8fae3e'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(x + 7, -1, 4, 0, TAU); g.fillStyle = '#d8432f'; g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - 4, -5, 4, 2, -.4, 0, TAU); g.fill(); } g.restore(); }
  g.lineWidth = 4; g.strokeStyle = '#fff8ea'; g.stroke(bowl); g.lineWidth = 5; g.beginPath(); g.moveTo(0, -92); g.lineTo(0, -4); g.stroke(); g.beginPath(); g.ellipse(0, -2, 34, 6, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); g.lineWidth = 3.4; g.stroke(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(-46, -168); g.lineTo(-22, -132); g.stroke(); g.restore();
}
/* head and shoulders in her coat: what is behind her neck, the coat, the neck, then the head on top. s.pose(g) draws arms between */
function bust(g, who, s) {
  const C = CAST[who], K = COAT[who], tl = s.tilt || 0; s = Object.assign({ wob: 0 }, s); g.lineCap = g.lineJoin = 'round'; const headed = f => { g.save(); g.translate(0, 118); g.rotate(tl); g.translate(0, -118 + (s.bob || 0)); f(); g.restore(); };
  headed(() => hairBack(g, who, s)); const b = s.base || 470, sh = s.shrug || 0;
  if (s.armBack) s.armBack(g);
  const top = P(`M-74 ${b} L-70 232 C-60 200 -40 190 0 190 C40 190 60 200 70 232 L74 ${b} Z`), neck = P(`M-31 86 C-29 130 -31 156 -62 184 C-90 206 -84 280 0 290 C84 280 90 206 62 184 C31 156 29 130 31 86 Z`); fill(g, neck, C.skin); g.save(); g.clip(neck); g.globalAlpha = .75; fill(g, P(`M-60 60 H60 V128 Q${(s.t || 0) * 20} 158 -34 126 Z`), C.shade); g.globalAlpha = 1; line(g, P('M-42 194 Q-20 204 -8 212 M42 194 Q20 204 8 212'), 2.6, C.shade); g.restore(); line(g, neck, 4.2);
  /* the top under the coat: hers black and scooped, with a gold chain; hers red */
  const tee = P(`M-86 ${b} L-78 214 Q-62 206 -54 210 Q-40 262 0 264 Q40 262 54 210 Q62 206 78 214 L86 ${b} Z`); fill(g, tee, who === 'j' ? '#241722' : '#c22138'); line(g, tee, 4); line(g, P('M-46 192 Q0 246 46 192'), 2.6, '#f2c14a'); g.fillStyle = '#f2c14a'; g.beginPath(); g.arc(0, 222, 5, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  for (const d of [-1, 1]) fur(g, (d > 0 ? a => a : a => a.reverse())([[d * 40, 176 - sh], [d * 104, 182 - sh], [d * 158, 226 - sh], [d * 178, 330], [d * 184, b], [d * 44, b], [d * 58, 330], [d * 70, 240]].slice()), ...K, 11 + d, 14);
  if (s.armMid) s.armMid(g);
  headed(() => { face(g, who, s); hairFront(g, who, s); hoops(g, s, 24); if (s.hat) s.hat(g); }); if (s.armFront) s.armFront(g);
}
G.cast = { mouth, eye, CAST, INK, COAT, P, fill, line, smooth, lock, fur, hand, arm, martini, bust, face, hairBack, hairFront, hoops, rnd };
})();
