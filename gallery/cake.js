/* The cake counter: decorate a cake.
   Choose the tiers, the sponge and the frosting, pipe a trim, scatter sprinkles and set toppers by tapping the cake itself,
   light the candles, blow them out, and cut a slice. The bakery and the cake are painted here, on the shared stage (stage.js). */
(() => {
'use strict';
const G = window.G; if (!G || !G.stage) return;
const { lerp, clamp, sm, TAU, tone } = G, Q = G.stage, X = G.dream, { P, fill, rnd } = G.cast, { box, dot, glow } = G.toon, { el, inside } = X, { sh, pen, INK } = G.park, { sin, cos, PI, max, min, abs, hypot, floor } = Math;
const SPONGE = [['Vanilla', '#f6d98c'], ['Chocolate', '#7a4830'], ['Strawberry', '#f79ab0'], ['Pistachio', '#b8d880'], ['Red velvet', '#b82c3c'], ['Lemon', '#fae26a']];
const FROST = [['Vanilla', '#fff6e4'], ['Strawberry', '#ffb4cc'], ['Sky', '#b4e0f6'], ['Mint', '#c4eecb'], ['Lemon', '#ffe88a'], ['Lilac', '#cdb4f2'], ['Chocolate', '#865238'], ['Coral', '#ff8f88']];
const DRIP = [['Chocolate', '#5a3020'], ['Caramel', '#d8902c'], ['Strawberry', '#ea5486'], ['White', '#fffaf0']];
const MIX = [['Rainbow', ['#ff6a9a', '#ffcf1c', '#3cb8d0', '#8ad858', '#b98af0']], ['Pink', ['#ffb4cc', '#fff6e4', '#ff6a9a', '#ffd9e6', '#ea5486']], ['Gold', ['#f0b440', '#fff6e4', '#ffe48a', '#d09a28', '#fff3c0']], ['Chocolate', ['#5a3422', '#865238', '#cfa474', '#3a2218', '#f0dcb8']]];
const TOPS = [['berry', 'Strawberry'], ['cherry', 'Cherry'], ['macaron', 'Macaron'], ['flower', 'Flower'], ['heart', 'Heart'], ['candle', 'Candle']];
const RAD = [200, 148, 100], TH = 96, TILT = .33, W0 = -.62, W1 = .3, BASE = 232, TABLE = 176;                         /* how wide each tier is, how high, and the wedge that becomes the slices */
const V = Q.view(700, 770, 1000); let U = null, active = false, bits = [], pop = 0, ft = 9;
const C = { tiers: 2, sponge: 0, frost: 1, trim: 'pearls', drip: 0, tool: 'mix0', tops: [], dots: [], lit: false, blown: false, cut: 0, cutting: false, cheer: 0, dim: 0, endT: -1 };   /* the cake, kept while the page is open: things on it are { x, z } from its middle, and which tier */

const setStep = () => { U.step.textContent = C.cutting ? 'A slice each.' : C.lit ? 'Make a wish.' : 'Dress the cake: choose, then tap the cake.';
  const n = C.tops.filter(t => t.kind === 'candle').length; U.btn.light.hidden = C.lit; U.btn.light.disabled = !n || C.cutting; U.btn.blow.hidden = !C.lit; U.btn.cut.disabled = C.cutting || C.lit; };
function change(f) { if (C.cutting) return; f(); pop = 1; tone(784, .08, 'sine', .05); U.render(); }
function again() { Object.assign(C, { tops: [], dots: [], lit: false, blown: false, cut: 0, cutting: false, endT: -1 }); U.end.root.hidden = true; U.render(); setStep(); tone(523, .12, 'sine', .05); }

/* ------------------------------------------------------------------ the cake: a is an angle round it, 0 towards us, a quarter turn to the right */
const topY = i => -(i + 1) * TH, light = (c, u) => { const n = parseInt(c.slice(1), 16), m = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(lerp(v, u > 0 ? 255 : 90, abs(u)))); return `rgb(${m})`; };
const wedge = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a > W0 && a < W1; };
const at = (r, a, y) => [sin(a) * r, y + cos(a) * r * TILT], arc = (r, a, b, y, n = 26) => { let d = ''; for (let i = 0; i <= n; i++) { const q = at(r, lerp(a, b, i / n), y); d += ` L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } return d; };
/* one of the tiers between the angles a and b (all of it when b - a is a whole turn), and whatever is on its rim and its top. ys: how the rest stands on it */
function tier(g, i, a, b, whole) {
  const r = RAD[i], y = topY(i), fr = FROST[C.frost][1], sp = SPONGE[C.sponge][1], rd = rnd(i + 3);
  /* where it has been cut: the sponge, with frosting between */
  if (!whole) for (const e of [a, b]) { if (cos(e) < 0 && abs(sin(e)) > .99) continue; const [x1, y1] = at(r, e, y), q = P(`M0 ${y} L${x1} ${y1} V${y1 + TH} L0 ${y + TH} Z`); fill(g, q, sp); inside(g, q, () => { for (let k = 0; k < 26; k++) { const u = rd(), v = rd(); dot(g, x1 * u, y + (y1 - y) * u + TH * v, 2 + rd() * 2.4, light(sp, rd() < .5 ? .35 : -.18)); } for (const k of [.32, .66]) { pen(g, `M0 ${y + TH * k} L${x1} ${y1 + TH * k}`, 11, light(fr, .4)); pen(g, `M0 ${y + TH * k + 6} L${x1} ${y1 + TH * k + 6}`, 2, 'rgba(110,40,60,.35)'); } pen(g, `M0 ${y + 4} L${x1} ${y1 + 4}`, 9, fr); pen(g, `M${x1} ${y1} v${TH}`, 12, fr); }); pen(g, q, 2.8); }
  /* the side we can see */
  const sides = whole ? [[-PI / 2, PI / 2]] : [[max(a, -PI / 2), min(b, PI / 2)], [max(a - TAU, -PI / 2), min(b - TAU, PI / 2)], [max(a + TAU, -PI / 2), min(b + TAU, PI / 2)]];
  for (const [p, q] of sides) { if (q <= p) continue; const s = at(r, p, y), e = P(`M${s[0]} ${s[1]}${arc(r, p, q, y)}${arc(r, q, p, y + TH)} Z`); fill(g, e, fr); inside(g, e, () => { const n = 30; for (let k = 0; k < n; k++) { const u = -PI / 2 + PI * k / n, w = at(r, u, y); if (k < 5 || k > 22) pen(g, `M${w[0]} ${w[1]} V${w[1] + TH + 4}`, 15, k < 5 ? 'rgba(255,255,255,.14)' : `rgba(150,50,90,${.02 + (k - 22) * .012})`); } for (let k = 0; k < 9; k++) { const u = -1.3 + rd() * 2.5, w = at(r, u, y + 16 + rd() * (TH - 26)); pen(g, `M${w[0]} ${w[1]} q18 5 ${26 + rd() * 30} 3`, 3.4, k % 2 ? 'rgba(255,255,255,.4)' : 'rgba(170,70,100,.13)'); } pen(g, `M${at(r, -1.05, y + 22).join(' ')} V${at(r, -1.05, y + TH - 16)[1]}`, 11, 'rgba(255,255,255,.5)'); }); pen(g, e, 3.2); }
  const f = whole ? el(0, y, r, r * TILT) : P(`M0 ${y}${arc(r, a, b, y, 60)} Z`); fill(g, f, light(fr, .28)); inside(g, f, () => { for (const k of [.82, .6, .36]) { g.beginPath(); g.ellipse(0, y, r * k, r * k * TILT, 0, k * 5, k * 5 + 4.4); g.strokeStyle = 'rgba(180,80,110,.13)'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.ellipse(0, y - 3, r * k, r * k * TILT, 0, k * 5 + .3, k * 5 + 3); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.stroke(); } }); pen(g, f, 2.8);
  /* the trim round the rim: the far side first */
  const has = u => { if (whole) return true; for (const k of [-TAU, 0, TAU]) if (u + k >= a && u + k <= b) return true; return false; }, n = Math.round(r * .2), L = [];
  if (C.trim !== 'none') for (let k = 0; k < n; k++) { const u = (k + .5) / n * TAU - PI; if (has(u)) L.push([u, k]); }
  L.sort((p, q) => cos(p[0]) - cos(q[0])); const pale = light(fr, .55), dc = DRIP[C.drip][1];
  if (C.trim === 'drip') { const e = whole ? el(0, y, r + 3, r * TILT + 3) : P(`M0 ${y}${arc(r + 3, a, b, y, 60)} Z`); fill(g, e, dc); inside(g, e, () => pen(g, el(0, y - 3, r * .86, r * .84 * TILT), 5, light(dc, .35))); pen(g, e, 2.8); }
  for (const [u, k] of L) { const [x, v] = at(r - 7, u, y), z = .8 + .2 * cos(u);
    if (C.trim === 'pearls') { sh(g, el(x, v - 3, 9.5 * z, 9 * z), pale, 2); dot(g, x - 3, v - 6, 2.4, '#fff'); }
    else if (C.trim === 'swirls') { sh(g, `M${x - 15 * z} ${v + 3} C${x - 17 * z} ${v - 9} ${x - 9 * z} ${v - 9} ${x - 8 * z} ${v - 14 * z} C${x - 4} ${v - 22 * z} ${x - 2} ${v - 24 * z} ${x + 3} ${v - 30 * z} C${x + 4} ${v - 22 * z} ${x + 12 * z} ${v - 14 * z} ${x + 10 * z} ${v - 9} C${x + 18 * z} ${v - 6} ${x + 16 * z} ${v + 6} ${x} ${v + 7} Q${x - 12 * z} ${v + 8} ${x - 15 * z} ${v + 3} Z`, k % 2 ? pale : light(fr, .1), 2); pen(g, `M${x - 11 * z} ${v - 3} Q${x} ${v + 4} ${x + 11 * z} ${v - 6} M${x - 6 * z} ${v - 12 * z} Q${x} ${v - 7} ${x + 7 * z} ${v - 14 * z}`, 1.7, 'rgba(150,50,90,.45)'); }
    else if (cos(u) > -.05) { const [x2, v2] = at(r + 3, u, y), q = 18 + ((k * 7 + i * 3) % 5) * 10, w = 10; fill(g, P(`M${x2 - w} ${v2 - 2} V${v2 + q} Q${x2} ${v2 + q + 15} ${x2 + w} ${v2 + q} V${v2 - 2} Z`), dc); pen(g, `M${x2 - w} ${v2 + 3} V${v2 + q} Q${x2} ${v2 + q + 15} ${x2 + w} ${v2 + q} V${v2 + 3}`, 2.4); pen(g, `M${x2 - 4} ${v2 + 6} V${v2 + q - 3}`, 3, light(dc, .5)); } }
}
const FLAMES = [];
function topper(g, t, x, y) {
  const s = floor(t.r * 5); g.save(); g.translate(x, y); fill(g, el(3, 2, 17, 5), 'rgba(130,40,80,.22)');
  if (t.kind === 'berry') { sh(g, 'M-17 -26 C-19 -10 -8 1 0 2 C8 1 19 -10 17 -26 C12 -36 -12 -36 -17 -26 Z', '#f0384c', 2.6); for (const [a, b] of [[-9, -20], [0, -14], [8, -21], [-4, -7], [6, -9], [0, -26]]) pen(g, `M${a} ${b} v3`, 2.2, '#ffe08a'); pen(g, 'M-12 -24 Q-13 -14 -8 -8', 3, 'rgba(255,200,200,.8)'); sh(g, 'M0 -29 L-15 -33 L-7 -37 L-9 -46 L0 -39 L9 -46 L7 -37 L15 -33 Z', '#5ab04c', 2); }
  else if (t.kind === 'cherry') { pen(g, 'M2 -26 Q4 -46 18 -54', 4.6); pen(g, 'M2 -26 Q4 -46 18 -54', 2, '#7a9a3a'); sh(g, 'M18 -54 q12 -8 20 2 q-10 8 -20 -2 Z', '#6ac04c', 1.8); sh(g, el(0, -13, 16, 15), '#d81c3c', 2.6); pen(g, 'M-9 -18 Q-7 -23 -2 -24', 3.6, '#ffc0c8'); }
  else if (t.kind === 'macaron') { const c = ['#ffa8c4', '#a8e0b0', '#ffe07a', '#c4a8f0'][s % 4]; g.translate(0, -19); g.rotate((t.r % 1 - .5) * .6); sh(g, 'M-21 -4 C-21 -22 21 -22 21 -4 Z', c, 2.4); sh(g, 'M-21 4 C-21 20 21 20 21 4 Z', c, 2.4); sh(g, box(-20, -5, 40, 10, .6, s + 2), '#fff8ec', 2.2); pen(g, 'M-12 -13 Q-4 -17 5 -16', 3, 'rgba(255,255,255,.8)'); }
  else if (t.kind === 'flower') { const c = ['#ffa0c0', '#fff', '#ffc86a', '#c4a8f0', '#ff8a8a'][s % 5]; for (const [a, b] of [[-17, 0], [17, -1]]) sh(g, `M0 -6 q${a * .6} -12 ${a * 1.3} ${b} q${-a * .6} 10 ${-a * 1.3} 6 Z`, '#6ac04c', 1.8); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + t.r; sh(g, el(cos(a) * 11, -10 + sin(a) * 7.5, 9, 7), c, 1.9); } sh(g, el(0, -11, 7, 5.6), '#ffce2c', 2); }
  else if (t.kind === 'heart') { pen(g, 'M0 0 V-22', 4.6); pen(g, 'M0 0 V-22', 2, '#f0d0a0'); sh(g, 'M0 -14 C-30 -34 -18 -58 0 -44 C18 -58 30 -34 0 -14 Z', '#ff4a7c', 2.8); pen(g, 'M-12 -38 Q-11 -44 -6 -44', 3.4, '#ffd0dc'); }
  else { const c = ['#ffa8c4', '#a8dcf4', '#ffe07a', '#b4e8bc', '#cdb4f2'][s % 5]; const p = P(box(-6, -56, 12, 57, .4, s + 1)); fill(g, p, '#fffaf0'); inside(g, p, () => { for (let k = 0; k < 6; k++) pen(g, `M-9 ${-2 - k * 11} L9 ${-10 - k * 11}`, 5, c); }); pen(g, p, 2.3); pen(g, 'M0 -56 V-64', 2.4); FLAMES.push([x, y - 66, t.r]); }
  g.restore();
}
/* the cake between two angles, standing on (0, 0): the tiers, each with what was put on it */
function cake(g, a, b, whole, n = C.tiers) {
  const mine = d => whole || !wedge(Math.atan2(d.x, d.z)) === (b - a > 3);
  for (let i = 0; i < n; i++) { tier(g, i, a, b, whole); const y = topY(i); for (const d of C.dots) if (d.tier === i && mine(d)) { const x = d.x, v = y + d.z * TILT, u = cos(d.r) * 5, w = sin(d.r) * 3.4; pen(g, `M${x - u} ${v - w} L${x + u} ${v + w}`, 5, 'rgba(110,40,80,.45)'); pen(g, `M${x - u} ${v - w} L${x + u} ${v + w}`, 3.4, d.c); }
    if (i === n - 1) continue; tops(g, i, mine, RAD[i + 1]); }
  tops(g, n - 1, mine, 0);
}
const tops = (g, i, mine) => C.tops.filter(t => t.tier === i && mine(t)).sort((p, q) => p.z - q.z).forEach(t => topper(g, t, t.x, topY(i) + t.z * TILT));
/* a finger on the cake: which tier it is over, and where */
function under(x, y) { for (let i = C.tiers - 1; i >= 0; i--) { const z = (y - BASE - topY(i)) / TILT; if (hypot(x, z) < RAD[i] - 8) return { x, z, tier: i, r: RAD[i] }; if (abs(x) < RAD[i] && y > BASE + topY(i) && y < BASE - i * TH + TILT * RAD[i]) return { x: x * .9, z: Math.sqrt(max(0, 1 - (x / RAD[i]) ** 2)) * (RAD[i] - 22), tier: i, r: RAD[i] }; } return null; }
function sprinkle(h, n = 14) { const cols = MIX[+C.tool[3]][1]; for (let k = 0; k < n; k++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 38, x = h.x + cos(a) * d, z = h.z + sin(a) * d; if (hypot(x, z) < h.r - 10) C.dots.push({ x, z, tier: h.tier, r: Math.random() * 3, c: cols[k % 5] }); } while (C.dots.length > 420) C.dots.shift(); if (!G.RM) for (let k = 0; k < 6; k++) bits.push({ x: h.x + (Math.random() - .5) * 60, y: BASE + topY(h.tier) + h.z * TILT - 60 - Math.random() * 40, vx: 0, vy: 120, life: .3, c: cols[k % 5], s: 4, g: 300 }); tone(1200 + Math.random() * 500, .04, 'sine', .03); }
function put(h) { if (!h) return false; pop = max(pop, .6); if (C.tool.slice(0, 3) === 'mix') sprinkle(h); else { if (C.tops.length >= 26) C.tops.shift(); C.tops.push({ kind: C.tool, x: h.x, z: h.z, tier: h.tier, r: Math.random() * TAU }); tone(660, .07, 'sine', .05); tone(880, .1, 'sine', .04, .06); } setStep(); return true; }
const burst = (x, y, n, cols, v) => { if (!G.RM) for (let i = 0; i < n; i++) { const a = -PI / 2 + (Math.random() - .5) * 2.6, q = v * (.4 + Math.random() * .8); bits.push({ x, y, vx: cos(a) * q, vy: sin(a) * q, life: 1.2 + Math.random(), c: cols[i % cols.length], s: 4 + Math.random() * 6, g: 520 }); } };
function light1() { if (C.lit || C.cutting || !C.tops.some(t => t.kind === 'candle')) return; C.lit = true; C.blown = false; [392, 494, 587].forEach((f, i) => tone(f, .2, 'sine', .05, i * .1)); setStep(); }
function blow() { if (!C.lit) return; C.lit = false; C.blown = true; C.cheer = 2.6; ft = 0; burst(0, -240, 90, ['#ff6a9a', '#ffcf1c', '#3cb8d0', '#8ad858', '#b98af0', '#fff'], 460); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .26, 'sine', .06, i * .12)); setStep(); }
function cut() { if (C.cutting || C.lit) return; C.cutting = true; C.cut = 0; C.endT = 2.4; tone(330, .1, 'triangle', .05); tone(262, .16, 'triangle', .05, .1); setStep(); }

/* ------------------------------------------------------------------ the bakery */
const BOWL = i => [-312 + i * 54, 332 + (i % 2) * 20], JAR = i => [150 + i * 54, 346 - (i % 2) * 14];
function shelf(g, x, y, w, s) {
  const r = rnd(s); sh(g, box(x - w / 2, y, w, 15, .5, s), '#e8a070', 2.8); pen(g, `M${x - w / 2 + 6} ${y + 5} H${x + w / 2 - 6}`, 2.4, '#ffd8a8'); for (const d of [-1, 1]) sh(g, `M${x + d * (w / 2 - 26)} ${y + 15} q${d * -2} 26 ${d * -24} 26 l${d * 4} -10 q${d * 10} -2 ${d * 10} -16 Z`, '#c87a54', 2.2);
  for (let q = x - w / 2 + 34; q < x + w / 2 - 20;) { const k = floor(r() * 6), c = ['#ff9ab8', '#8ad0c8', '#ffcf5c', '#c4a8f0', '#ff8a6c'][floor(r() * 5)];
    if (k === 0) { sh(g, `M${q - 22} ${y} V${y - 44} Q${q} ${y - 52} ${q + 22} ${y - 44} V${y} Z`, 'rgba(255,255,255,.8)', 2.4); for (let i = 0; i < 9; i++) sh(g, el(q - 13 + (i % 3) * 13, y - 8 - floor(i / 3) * 12, 7, 5.4), c, 1.4); sh(g, box(q - 24, y - 60, 48, 13, .5, k + 2), '#e8a070', 2.2); sh(g, el(q, y - 65, 6, 5), '#fff0c8', 1.8); q += 62; }
    else if (k === 1) { sh(g, `M${q - 15} ${y} L${q - 21} ${y - 24} H${q + 21} L${q + 15} ${y} Z`, c, 2.4); for (let i = -1; i < 2; i++) pen(g, `M${q + i * 10} ${y - 3} L${q + i * 13} ${y - 22}`, 2, 'rgba(74,36,64,.35)'); sh(g, `M${q - 24} ${y - 24} C${q - 26} ${y - 40} ${q - 12} ${y - 38} ${q - 10} ${y - 46} C${q - 4} ${y - 58} ${q + 6} ${y - 56} ${q + 10} ${y - 46} C${q + 12} ${y - 38} ${q + 26} ${y - 40} ${q + 24} ${y - 24} Z`, '#fff4e4', 2.4); sh(g, el(q, y - 56, 5.500, 5.500), '#e8304c', 1.6); q += 58; }
    else if (k === 2) { for (let i = 0; i < 3; i++) sh(g, `M${q - 28 + i * 4} ${y - i * 15} C${q - 30 + i * 4} ${y - 20 - i * 15} ${q + 30 - i * 4} ${y - 20 - i * 15} ${q + 28 - i * 4} ${y - i * 15} Z`, ['#e0a050', '#eab060', '#f0c070'][i], 2.2); q += 70; }
    else if (k === 3) { sh(g, `M${q - 18} ${y} C${q - 24} ${y - 34} ${q + 24} ${y - 34} ${q + 18} ${y} Z`, c, 2.4); sh(g, `M${q - 18} ${y - 12} h-14 l5 -8 h10`, c, 2); pen(g, `M${q + 18} ${y - 8} q14 0 12 -12 q-2 -8 -14 -6`, 4); sh(g, el(q, y - 28, 9, 4), '#fff4e4', 1.8); q += 74; }
    else if (k === 4) { sh(g, el(q, y - 4, 32, 6), '#fffaf0', 2.2); for (let i = 0; i < 3; i++) { sh(g, el(q - 18 + i * 18, y - 14, 11, 9), ['#ff9ab8', '#a8e0b0', '#ffe07a'][i], 2); } sh(g, el(q - 8, y - 28, 11, 9), '#c4a8f0', 2); q += 78; }
    else { sh(g, `M${q - 17} ${y} L${q - 20} ${y - 38} H${q + 20} L${q + 17} ${y} Z`, '#fff', 2.3); for (let i = 0; i < 4; i++) pen(g, `M${q - 14 + i * 9} ${y - 2} V${y - 36}`, 4, c); for (let i = 0; i < 4; i++) { pen(g, `M${q - 11 + i * 7} ${y - 38} L${q - 18 + i * 12} ${y - 66}`, 5); pen(g, `M${q - 11 + i * 7} ${y - 38} L${q - 18 + i * 12} ${y - 66}`, 2.6, ['#ffd8e4', '#fff0c8'][i % 2]); } q += 60; } }
}
function room(g) {
  const r = rnd(9), w = box(-1010, -1010, 2020, 1240, 0, 1); fill(g, w, '#ffe0dc'); inside(g, w, () => { for (let i = -26; i < 26; i++) { fill(g, box(i * 40, -1010, 20, 1240, 0, 1), i % 2 ? '#ffc4cc' : '#ffd0d0'); } for (let i = 0; i < 110; i++) { g.globalAlpha = .16; pen(g, `M${-1000 + r() * 2000} ${-1000 + r() * 1200} q14 60 -4 ${110 + r() * 120}`, 12 + r() * 26, ['#fff4e8', '#ffb0b8', '#ffe8c8'][i % 3]); } g.globalAlpha = 1; });
  /* white tiles behind the counter */ fill(g, box(-1010, 30, 2020, 200, 0, 1), '#fffaf0'); for (let j = 0; j < 5; j++) { const y = 30 + j * 36; pen(g, `M-1010 ${y} H1010`, 1.7, 'rgba(110,70,90,.35)'); for (let x = -1010 + (j % 2) * 34; x < 1010; x += 68) { pen(g, `M${x} ${y} v36`, 1.7, 'rgba(110,70,90,.35)'); if (r() < .16) fill(g, box(x + 2, y + 2, 64, 32, 0, 1), ['rgba(255,190,200,.45)', 'rgba(150,215,210,.4)'][r() * 2 | 0]); } } sh(g, box(-1010, 18, 2020, 15, 0, 1), '#5ab0a8', 2.6);
  /* the window on to the street */ const p = P('M-118 -76 V-268 Q0 -342 118 -268 V-76 Z'); sh(g, 'M-134 -62 V-276 Q0 -360 134 -276 V-62 Z', '#5ab0a8', 3.2); g.save(); inside(g, p, () => { Q.sky(g, 300, 760, 0, -110); Q.city(g, 300, -106, 6, { k: .62, ex: -46, cx: 58 }); G.park.leaves(g, -112, -92, 40, 34, ['#ffb0c4', '#ff8fb0', '#ffd0dc'], rnd(4)); G.park.leaves(g, 108, -86, 44, 34, ['#ffb0c4', '#ff8fb0', '#ffd0dc'], rnd(7)); }); g.restore(); pen(g, p, 3); pen(g, 'M0 -304 V-76 M-118 -190 H118', 8); pen(g, 'M0 -304 V-76 M-118 -190 H118', 4, '#8ad0c8'); sh(g, box(-150, -66, 300, 15, .5, 1), '#8ad0c8', 2.8);
  for (const d of [-1, 1]) { shelf(g, d * 250, -254, 190, d + 7); shelf(g, d * 262, -130, 176, d + 31); for (const x of [470, 700, 920]) { shelf(g, d * x, -270, 200, x + d); shelf(g, d * x, -130, 200, x + d + 5); } }
  /* up under the ceiling: a striped awning */ for (let i = -26; i < 26; i++) sh(g, `M${i * 44} -470 V-418 Q${i * 44 + 22} -388 ${i * 44 + 44} -418 V-470 Z`, i % 2 ? '#fff6e8' : '#ff7a94', 2.6); sh(g, box(-1010, -486, 2020, 20, 0, 1), '#c8405c', 2.8); fill(g, box(-1010, -1010, 2020, 526, 0, 1), '#ffeedd'); for (let i = 0; i < 14; i++) pen(g, `M-1010 ${-500 - i * 40} H1010`, 2, 'rgba(200,120,110,.25)');
}
function counter(g) {
  const p = P(`M-1010 ${TABLE} H1010 V1010 H-1010 Z`), r = rnd(4); fill(g, p, '#fff3e0'); inside(g, p, () => { for (let i = 0; i < 46; i++) { const x = -1000 + r() * 2000, y = TABLE + 10 + r() * 280; pen(g, `M${x} ${y} q30 ${-10 + r() * 20} ${70 + r() * 120} ${(r() - .5) * 40}`, 1.6 + r() * 2.4, ['rgba(220,160,150,.35)', 'rgba(180,170,190,.35)', 'rgba(255,255,255,.8)'][i % 3]); } g.fillStyle = 'rgba(255,190,170,.25)'; g.fillRect(-1010, TABLE, 2020, 16); }); pen(g, `M-1010 ${TABLE} H1010`, 3.2);
  sh(g, box(-1010, 388, 2020, 18, 0, 1), '#ffd8c0', 2.8); fill(g, box(-1010, 406, 2020, 620, 0, 1), '#ff9aac'); for (let x = -1000; x < 1000; x += 100) { sh(g, box(x + 8, 424, 84, 330, .6, x + 1200), '#ffb4c0', 2.6); pen(g, `M${x + 18} 740 V436 H${x + 82}`, 3, 'rgba(255,240,235,.8)'); }
  /* flour, a whisk, an icing bag, cherries that got away */ for (const [x, y, q] of [[-250, 232, 40], [252, 250, 34], [-190, 300, 22]]) { g.globalAlpha = .75; fill(g, el(x, y, q, q * .26), '#fff'); g.globalAlpha = 1; } g.save(); g.translate(286, 224); g.rotate(-.5); pen(g, 'M0 0 H56', 10); pen(g, 'M0 0 H56', 5.4, '#e8a070'); for (const a of [-14, -5, 5, 14]) pen(g, `M0 0 C-20 ${a * 1.5} -46 ${a * 1.3} -56 0`, 2.6, '#8a7a94'); g.restore();
  g.save(); g.translate(-296, 214); g.rotate(.5); sh(g, 'M-34 -16 C-10 -22 24 -14 42 -4 L56 0 L42 5 C22 16 -12 22 -34 16 Q-44 0 -34 -16 Z', '#ffd0e0', 2.8); pen(g, 'M-30 -8 Q0 -10 26 -4 M-30 6 Q0 10 22 5', 2, 'rgba(200,80,120,.4)'); sh(g, 'M42 -5 L60 -2 V2 L42 6 Z', '#c8ccd8', 2); g.restore(); sh(g, el(-216, 272, 9, 8.500), '#d81c3c', 2); dot(g, -219, 269, 2.4, '#ffc0c8'); sh(g, el(214, 296, 9, 8.500), '#d81c3c', 2); dot(g, 211, 293, 2.4, '#ffc0c8');
}
function stand(g) { fill(g, el(8, BASE + 54, 130, 22), 'rgba(150,60,90,.22)'); sh(g, `M-26 ${BASE + 6} C-22 ${BASE + 30} -40 ${BASE + 38} -86 ${BASE + 48} Q0 ${BASE + 74} 86 ${BASE + 48} C40 ${BASE + 38} 22 ${BASE + 30} 26 ${BASE + 6} Z`, '#8ad8d0', 3); sh(g, `M-226 ${BASE + 2} Q-226 ${BASE + 14} -218 ${BASE + 20} C-130 ${BASE + 98} 130 ${BASE + 98} 218 ${BASE + 20} Q226 ${BASE + 14} 226 ${BASE + 2} Z`, '#a8e8e0', 3); sh(g, el(0, BASE, 226, 226 * TILT), '#d0f6f0', 3); pen(g, el(0, BASE, 210, 210 * TILT), 2.2, 'rgba(60,150,150,.5)'); for (let i = 0; i < 13; i++) { const a = -1.4 + i * 2.8 / 12, x = sin(a) * 220, y = BASE + cos(a) * 226 * TILT + 4; sh(g, `M${x - 10} ${y} q10 16 20 0 Z`, '#fffaf0', 1.8); } }
const plate = (g, x, y) => { fill(g, el(x + 6, y + 8, 74, 17), 'rgba(150,60,90,.22)'); sh(g, el(x, y, 74, 18), '#fffdf6', 2.8); pen(g, el(x, y - 1, 56, 12), 2.2, '#ff8fb0'); };
function slice(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.translate(-RAD[0] * .5, 0); cake(g, 1.02, 1.62, false); g.restore(); }
function frame(dt) {
  if (!U) return; dt = min(dt, .05); const g = G.cx, t = G.time, on = G.RM ? 0 : 1, s = i => sin(t * 1.6 + i) * on; pop = max(0, pop - dt * 3); ft += dt; C.cheer = max(0, C.cheer - dt); C.dim = lerp(C.dim, C.lit ? 1 : 0, 1 - Math.exp(-dt * 4));
  if (C.cutting) { C.cut = min(1, C.cut + dt * .7); if (C.endT > 0) { C.endT -= dt; if (C.endT <= 0) { C.cheer = 2; U.end.root.hidden = false; U.end.again.focus(); [659, 784, 988, 1319].forEach((f, i) => tone(f, .22, 'sine', .06, i * .1)); } } }
  V.on(g); if (V.bottom > 990) { g.fillStyle = '#ff9aac'; g.fillRect(V.left, 900, V.right - V.left, V.bottom - 900); } V.lay(g, 'room', [-1000, -1000, 2000, 2000], room);
  for (const x of [-190, 190]) { const y = -330; if (V.top > y - 20) continue; pen(g, `M${x} ${max(V.top - 10, -400)} V${y - 30}`, 4); glow(g, x, y + 14, 110, 'rgba(255,240,170,.8)', .6); sh(g, `M${x - 42} ${y + 8} Q${x - 36} ${y - 30} ${x} ${y - 34} Q${x + 36} ${y - 30} ${x + 42} ${y + 8} Z`, '#5ab0a8', 3); sh(g, el(x, y + 9, 42, 7), '#fff4c0', 2.2); }
  if (C.dim > .01) { g.fillStyle = `rgba(58,26,84,${.5 * C.dim})`; g.fillRect(V.left - 5, V.top - 5, V.right - V.left + 10, V.bottom - V.top + 10); }
  /* the two of them behind the counter */
  const cheer = C.cheer > 0, face = C.cutting ? 'yum' : cheer ? 'joy' : C.lit ? 'grin' : pop > .3 ? 'happy' : 'smile';
  for (const who of ['f', 'j']) { const d = who === 'j' ? 1 : -1, x = -d * 226, k = .56, y = -96 + s(d) * 2 - (cheer ? abs(sin(t * 8 + d)) * 10 * on : 0), J = Q.pose(who, t, d); if (cheer) { Q.hand(J, d, 'near', x, y, k, x + d * 62, y - 66 + s(d * 3) * 6, 'open'); Q.hand(J, d, 'far', x, y, k, x - d * 74, y - 50 - s(d * 3) * 6, 'open'); } else { Q.hand(J, d, 'near', x, y, k, x + d * 40, TABLE - 8, 'rest'); Q.hand(J, d, 'far', x, y, k, x - d * 62, TABLE - 8, 'rest'); }
    if (C.lit) glow(g, x, y + 20, 150, 'rgba(255,214,130,.6)', .5 * C.dim); Q.girl(g, who, x, y, k, J, Q.mood(face, t, who, d, { gx: d * .5, gy: .4, blink: C.lit && t % 5 < 1.6 })); }
  V.lay(g, 'counter', [-1000, TABLE - 20, 2000, 1000 - TABLE], counter); if (C.dim > .01) { g.fillStyle = `rgba(58,26,84,${.42 * C.dim})`; g.fillRect(V.left - 5, TABLE, V.right - V.left + 10, V.bottom - TABLE + 10); } V.lay(g, 'stand', [-240, BASE - 90, 480, 200], stand);
  if (C.lit) glow(g, 0, BASE + topY(C.tiers) - 10, 330, 'rgba(255,214,120,.85)', .75 + .06 * s(9));
  /* the cake */
  const u = C.cutting ? sm(clamp(C.cut / .35, 0, 1)) : 0, w = C.cutting ? sm(clamp((C.cut - .35) / .65, 0, 1)) : 0, sq = sin(pop * PI) * .03 * on; FLAMES.length = 0; g.save(); g.translate(0, BASE); g.scale(1 + sq, 1 - sq); cake(g, W1, W0 + TAU, !C.cutting);
  for (const [x, y, q] of C.lit || ft < .5 ? FLAMES : []) { if (C.lit) { const f = 1 + .14 * sin(t * 14 + q * 9) * on; glow(g, x, y - 8, 46, 'rgba(255,200,90,.95)', .9); sh(g, `M${x} ${y + 3} C${x - 11} ${y - 4} ${x - 8} ${y - 14 * f} ${x + sin(t * 9 + q) * 2 * on} ${y - 28 * f} C${x + 9} ${y - 14 * f} ${x + 11} ${y - 4} ${x} ${y + 3} Z`, '#ffb02c', 2); fill(g, el(x, y - 5, 3.6, 7), '#fff6c0'); } else pen(g, `M${x} ${y - ft * 60} q-7 -9 0 -17 q7 -8 0 -16`, 3.4, `rgba(255,255,255,${.9 - ft * 1.8})`); } g.restore();
  /* a slice each */
  if (C.cutting) { const v = min(1, u * 1.5); for (const d of [-1, 1]) { const px = d * 238, py = 292; g.globalAlpha = v; plate(g, px, py); g.globalAlpha = 1; const e = sm(clamp(w * 1.25 - (d > 0 ? .25 : 0), 0, 1)); if (C.cut > .3) slice(g, lerp(0, px, e), lerp(BASE + 40, py + 2, e) - sin(e * PI) * 60, lerp(.78, .5, e)); } }
  /* what to dip into */
  if (!C.cutting) { FROST.forEach(([, c], i) => { const [x, y] = BOWL(i), h = C.frost === i, v = h ? s(i) * 1.5 - 4 : 0; fill(g, el(x + 3, y + 21, 25, 6), 'rgba(150,60,90,.22)'); sh(g, `M${x - 25} ${y + v} C${x - 22} ${y + 24 + v} ${x + 22} ${y + 24 + v} ${x + 25} ${y + v} Z`, h ? '#ffe06a' : '#fffdf6', 2.5); sh(g, el(x, y + v, 25, 8), '#fff', 2.2); sh(g, `M${x - 20} ${y + v} C${x - 18} ${y - 12 + v} ${x - 6} ${y - 8 + v} ${x - 3} ${y - 17 + v} C${x + 3} ${y - 9 + v} ${x + 18} ${y - 12 + v} ${x + 20} ${y + v} Q${x} ${y + 9 + v} ${x - 20} ${y + v} Z`, c, 2); });
    MIX.forEach(([, cs], i) => { const [x, y] = JAR(i), h = C.tool === 'mix' + i, v = h ? s(i) * 1.5 - 4 : 0; fill(g, el(x + 3, y + 21, 24, 6), 'rgba(150,60,90,.22)'); const p = P(box(x - 20, y - 30 + v, 40, 50, 1, i + 2)); fill(g, p, 'rgba(255,255,255,.95)'); inside(g, p, () => { const r = rnd(i + 5); for (let k = 0; k < 46; k++) { const a = x - 18 + r() * 36, b = y - 14 + v + r() * 32, q = r() * 3; pen(g, `M${a} ${b} l${cos(q) * 6} ${sin(q) * 6}`, 3.4, cs[k % 5]); } }); pen(g, p, 2.5); sh(g, box(x - 23, y - 42 + v, 46, 14, .6, 3), h ? '#ffe06a' : cs[0], 2.4); }); }
  bits = bits.filter(b => (b.life -= dt) > 0); for (const b of bits) { b.vy += b.g * dt; b.vx *= .985; b.x += b.vx * dt; b.y += b.vy * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.life * 7); g.globalAlpha = min(1, b.life * 3); fill(g, box(-b.s / 2, -b.s / 2, b.s, b.s * .7, 0, 1), b.c); g.restore(); }
  G.paper(g, .32);
}
/* ------------------------------------------------------------------ the finger, and the panel */
const free = () => active && U && U.end.root.hidden && !C.cutting && !C.lit; let last = null;
V.taps(free, () => [...FROST.map((q, i) => [BOWL(i)[0] - 27, BOWL(i)[1] - 20, 54, 46, () => change(() => { C.frost = i; })]), ...MIX.map((q, i) => [JAR(i)[0] - 26, JAR(i)[1] - 44, 52, 68, () => { C.tool = 'mix' + i; tone(784, .08, 'sine', .05); U.render(); }])]);
V.grab({ active: free, down: (x, y) => { if (y > 312) return false; last = [x, y]; return put(under(x, y)); }, move: (x, y) => { if (C.tool.slice(0, 3) !== 'mix' || !last || hypot(x - last[0], y - last[1]) < 22) return; last = [x, y]; const h = under(x, y); if (h) sprinkle(h, 7); } });
function layout() { if (!U) return; const f = U.free(); V.fit(...f); }
function build() {
  U = Q.ui('ck', { tabs: [['cake', 'Cake'], ['frost', 'Frosting'], ['top', 'Toppings']], foot: [['light', 'Light the candles'], ['blow', 'Blow them out'], ['cut', 'Cut a slice'], ['again', 'Start again', true]], end: [['again', 'Bake another'], ['back', 'Back to the map', true]] });
  U.end.h.textContent = 'A slice each'; U.end.p.textContent = 'It looks too good to eat. Almost.';
  U.fill = tab => {
    if (tab === 'cake') { let row = U.head('Tiers'); ['One', 'Two', 'Three'].forEach((n, i) => U.chip(row, n, null, C.tiers === i + 1, () => change(() => { C.tiers = i + 1; C.tops = C.tops.filter(t => t.tier < C.tiers); C.dots = C.dots.filter(t => t.tier < C.tiers); })));
      row = U.head('Sponge'); SPONGE.forEach(([n, c], i) => U.chip(row, n, c, C.sponge === i, () => change(() => { C.sponge = i; }))); }
    else if (tab === 'frost') { let row = U.head('Frosting'); FROST.forEach(([n, c], i) => U.chip(row, n, c, C.frost === i, () => change(() => { C.frost = i; })));
      row = U.head('Trim'); [['none', 'Plain'], ['pearls', 'Pearls'], ['swirls', 'Swirls'], ['drip', 'Drip']].forEach(([k, n]) => U.chip(row, n, null, C.trim === k, () => change(() => { C.trim = k; })));
      if (C.trim === 'drip') { row = U.head('Drip'); DRIP.forEach(([n, c], i) => U.chip(row, n, c, C.drip === i, () => change(() => { C.drip = i; }))); } }
    else { let row = U.head('Sprinkles'); MIX.forEach(([n, cs], i) => U.chip(row, n, cs[0], C.tool === 'mix' + i, () => { C.tool = 'mix' + i; tone(784, .08, 'sine', .05); U.render(); }));
      row = U.head('On top'); TOPS.forEach(([k, n]) => U.chip(row, n, null, C.tool === k, () => { C.tool = k; tone(784, .08, 'sine', .05); U.render(); })); U.note('Pick one, then tap the cake wherever you want it.');
      row = U.head('Too much?'); U.chip(row, 'Clear the toppings', null, null, () => change(() => { C.tops = []; C.dots = []; C.lit = false; })); }
    setStep(); };
  U.btn.light.addEventListener('click', light1); U.btn.blow.addEventListener('click', blow); U.btn.cut.addEventListener('click', cut); U.btn.again.addEventListener('click', again); U.end.again.addEventListener('click', again); U.end.back.addEventListener('click', () => G.go('map'));
}
G.scenes.cake = {
  frame, resize: layout,
  enter() { active = true; if (!U) build(); U.show(); layout(); if (C.cutting && C.endT <= 0) U.end.root.hidden = false; },
  leave() { active = false; U.hide(); bits = []; V.clear(); },
  debug: { C, V, light: light1, blow, cut, again, change, put(kind, x, z, tier) { const was = C.tool; C.tool = kind; const i = tier == null ? C.tiers - 1 : tier; put({ x, z, tier: i, r: RAD[i] }); C.tool = was; } }
};
})();
