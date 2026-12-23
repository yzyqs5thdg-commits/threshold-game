/* chai.js — an iced dirty chai, painted. Morning in the kitchen: Meher at the stove, Jana on the other side of the counter waiting for it. Spice the chai, catch it
   before it boils over, brew the moka pot, pick a milk and pour, shake it or keep the layers, whip the cold foam; then the glass goes across to Jana. */
(() => {
'use strict';
const G = window.G, S0 = G && G.stage, A = G && G.park, X = G && G.dream, K = G && G.cast, T0 = G && G.toon, W = G && G.girl; if (!S0 || !X || !W) return;
const { cv, lerp, clamp, sm, hex, mix, rgb, tone } = G, { P: Q, fill, rnd } = K, { box, dot, glow, star } = T0, { el, inside, rr, heart } = X, { sh, pen, INK } = A, { sin, cos, max, min, abs, PI, hypot } = Math, TAU = PI * 2, $ = id => document.getElementById(id), OKC = '#3a9450';
const V = S0.view(1240, 800, 1500), still = () => (G.RM ? 0 : 1);
const SPICES = [{ id: 'rose', label: 'Rose' }, { id: 'saffron', label: 'Saffron' }, { id: 'cinnamon', label: 'Cinnamon' }, { id: 'cardamom', label: 'Cardamom' }];
const SHOTS = [{ id: 1, label: 'One shot' }, { id: 2, label: 'Two shots' }];
const MILKS = [{ id: 'whole', label: 'Whole' }, { id: 'oat', label: 'Oat' }, { id: 'almond', label: 'Almond' }, { id: 'coconut', label: 'Coconut' }, { id: 'soy', label: 'Soy' }, { id: 'pistachio', label: 'Pistachio' }];
const MODES = [{ id: 'shake', label: 'Shake it' }, { id: 'layers', label: 'Keep the layers' }];
const FOAMS = [{ id: 'cheese', label: 'Cream cheese' }, { id: 'salt', label: 'Maldon salt' }, { id: 'fsaffron', label: 'Saffron' }];
const MILK = { whole: ['#fbf6ea', '#fdfaf2', '#4a7fc0'], oat: ['#efe0c2', '#efe2c4', '#b98a4c'], almond: ['#f2e2cc', '#f3e6d2', '#8a5a34'], coconut: ['#fdfaf2', '#fdfaf2', '#6e4628'], soy: ['#f3ebd0', '#f1ecd0', '#5f8f4a'], pistachio: ['#dde6bd', '#e6eccb', '#7a9a4a'] };
const STEP = {
  spice: "Chai's on the stove. Tap what goes in.",
  boil: "It's rising. Tap the pan to take it off before it boils over.",
  moka: 'Coffee next. One shot or two, then light the stove.',
  brew: 'Wait for the gurgle.',
  ready: "It's ready. Tap the moka pot to take it off.",
  milk: 'Pick a milk.',
  pour: 'Chai, milk, then coffee, over ice.',
  mode: 'Shake it like a cocktail, or keep the layers?',
  shake: 'Drag the shaker up and down.',
  spour: 'Back over the ice.',
  foam: 'Cold foam. Tap what goes in, then hold the jug to whip it.',
  fpour: 'Foam on top.',
  done: 'One iced dirty chai.'
};
const NEXT = { spice: 'Bring it to a boil', moka: 'Light the stove', milk: 'Pour it together' };
let L = null, active = false;
const fresh = () => ({ step: 'spice', spices: {}, level: .45, over: 0, flame: true, lifted: false, shots: 2, lit: false, brew: 0, milk: 'oat', pour: 0, D: { chai: 0, milk: 0, esp: 0, shaken: false, sh: 0, foam: 0 }, inShaker: false, shake: 0, shY: 0, drag: null, foamAdd: {}, whip: 0, holding: false, fpour: 0, spour: 0, wait: 0, gx: 0, lift: 0, shown: 0, coo: 0 });
let C = fresh();
const parts = [], says = [], steam = [];
const chaiCol = () => { let c = hex('#a8642e'); if (C.spices.rose) c = mix(c, hex('#c26a5a'), .18); if (C.spices.saffron) c = mix(c, hex('#d8962a'), .24); return c; };
function layersOf() {
  const D = C.D, chai = chaiCol(), milk = hex(MILK[C.milk][0]), esp = hex('#3b2318');
  if (D.shaken) return [{ c: mix(mix(chai, milk, .52), esp, .16 + .07 * (C.shots - 1)), f: .82 * D.sh }, { c: mix(mix(chai, milk, .8), [255, 250, 240], .5), f: .06 * D.sh }];
  return [{ c: chai, f: .38 * D.chai }, { c: milk, f: .32 * D.milk }, { c: esp, f: (.1 + .05 * (C.shots - 1)) * D.esp }];
}
const foamCol = () => { let c = hex('#fffaf0'); if (C.foamAdd.cheese) c = mix(c, hex('#ffedc0'), .6); if (C.foamAdd.fsaffron) c = mix(c, hex('#f6cb5e'), .34); return c; };
/* ------------------------------------------------------------------ the kitchen in the morning. The object being used stands at 0,0 of L.ox, L.oy at scale L.K */
function layout() {
  const tall = G.H > G.W * 1.05; V.fit(0, 0, G.W, G.H, tall ? 620 : 1240, tall ? 1100 : 790);
  L = tall ? { tall, back: 74, front: 610, mx: -194, jx: 192, gy: -84, kg: .6, ox: -6, oy: 262, K: 1.12, ty: 392, tw: 590, win: [-150, -430, 300, 300], shelf: [-300, -470, 130], fridge: [186, -520, 200], jg: 176 }
    : { tall, back: 66, front: 330, mx: -306, jx: 330, gy: -104, kg: .64, ox: -60, oy: 142, K: .98, ty: 260, tw: 860, win: [-170, -362, 350, 316], shelf: [-600, -330, 210], fridge: [440, -330, 220], jg: 232 };
  $('cui').style.fontSize = clamp(16 * min(G.W / 430, G.H / 720), 13, 18) + 'px';
}
const mug = (g, x, y, c, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); pen(g, 'M15 -26 q17 2 13 13 q-3 9 -15 7', 8); pen(g, 'M15 -26 q17 2 13 13 q-3 9 -15 7', 4, c); sh(g, 'M-18 -34 H18 L15 0 Q0 4 -15 0 Z', c, 3); pen(g, 'M-11 -28 V-8', 3.4, 'rgba(255,255,255,.7)'); sh(g, heart(2, -16, 6), '#fff', .1); g.restore(); };
function room(g) {
  const l = V.left - 4, w = V.right - V.left + 8, F = L.back + 40, q = g.createLinearGradient(0, V.top, 0, F); q.addColorStop(0, '#8fd8d0'); q.addColorStop(1, '#d4f4e4'); g.fillStyle = q; g.fillRect(l, V.top - 4, w, F - V.top + 4);
  /* tiles, hand painted, up to the shelf */ const ty = L.back - 190, z = 52; fill(g, box(l, ty, w, 260, 0, 1), '#fffaf0'); for (let j = 0; j < 5; j++) for (let i = 0; i * z < w; i++) { const x = l + i * z, y = ty + j * z, c = (i + j) % 2; sh(g, box(x, y, z, z, 0, 1), c ? '#fff8ec' : '#ffe9d4', 1.8); if (c) { for (let a = 0; a < 4; a++) fill(g, el(x + z / 2 + cos(a * PI / 2) * 10, y + z / 2 + sin(a * PI / 2) * 10, 7, 7), '#4aa8c0'); dot(g, x + z / 2, y + z / 2, 5, '#ffb42c'); } else for (const [a, b] of [[0, 0], [z, 0], [0, z], [z, z]]) fill(g, el(x + a, y + b, 8, 8), '#f28a6c'); } sh(g, box(l, ty - 9, w, 12, 0, 1), '#f28a6c', 3);
  /* the shelf of mugs */ { const [x, y, ww] = L.shelf; for (let j = 0; j < 2; j++) { const b = y + 92 + j * 104; if (b > ty - 6) break; sh(g, box(x, b, ww, 12, 0, 1), '#c87c48', 3); for (const a of [.14, .86]) pen(g, `M${x + ww * a} ${b + 12} v17 q0 5 -8 5`, 4); const n = Math.floor(ww / 48); for (let i = 0; i < n; i++) { const u = x + 26 + i * (ww - 50) / max(1, n - 1); if ((i + j) % 3 === 2) X.plant(g, u, b, .34, '#ff8ab0', i + j * 4); else if ((i * 2 + j) % 5 === 1) { sh(g, rr(u - 15, b - 50, 30, 50, 6), 'rgba(255,255,255,.85)', 2.8); fill(g, box(u - 12, b - 32, 24, 30, 0, 1), ['#c8803c', '#e8c05c', '#8a5a3c'][(i + j) % 3]); sh(g, box(u - 13, b - 60, 26, 12, 0, 1), '#e2505c', 2.6); } else mug(g, u, b, ['#ff7a8c', '#ffc83c', '#5ab4e0', '#9a7ae0'][(i + j * 2) % 4], 1.05); } } }
  /* the fridge, with everything on it */ { const [x, y, ww] = L.fridge, b = F; sh(g, rr(x, y, ww, b - y, 26), '#ff9ab0', 3.8); fill(g, rr(x + ww - 34, y + 14, 24, b - y - 20, 12), 'rgba(200,60,110,.25)'); pen(g, `M${x + 4} ${y + 128} h${ww - 8}`, 3.4); for (const [a, h] of [[70, 40], [158, 62]]) { pen(g, `M${x + 24} ${y + a} v${h}`, 11); pen(g, `M${x + 24} ${y + a} v${h}`, 6, '#fff'); } sh(g, box(x + 62, y + 28, 58, 66, 0, 1), '#fffdf4', 2.4); sh(g, heart(x + 91, y + 62, 18), '#ff5a7c', 2.4); sh(g, box(x + 134, y + 40, 44, 50, 0, 1), '#ffe88a', 2.4); pen(g, `M${x + 142} ${y + 54} h26 M${x + 142} ${y + 66} h20 M${x + 142} ${y + 78} h24`, 2.4, '#c88a3c'); for (const [a, c, d] of [[91, 28, '#3aa8c8'], [156, 40, '#e2303c']]) dot(g, x + a, y + c, 6, INK), dot(g, x + a, y + c, 4.4, d); { const u = x + 100, v = y + 176; sh(g, box(u - 38, v, 76, 90, 0, 1), '#bfe6ff', 2.6); fill(g, el(u + 18, v + 20, 9, 9), '#ffc83c'); sh(g, `M${u - 30} ${v + 86} V${v + 40} h14 v-14 h12 v24 h16 v-14 h16 v50 Z`, '#8a9ae0', 2.2); dot(g, u, v, 6, INK); dot(g, u, v, 4.4, '#ffb42c'); } sh(g, star(x + 156, y + 210, 15, .46, 5), '#fff', 2.4); }
}
/* the window: New York with the sun coming up, a pigeon on the sill who has heard about breakfast */
function windowPic(g) { const [x, y, w, h] = L.win; g.translate(-(x + w / 2), -(y + h / 2)); sh(g, box(x - 14, y - 14, w + 28, h + 28, 0, 1), '#fff6e4', 3.8); const p = box(x, y, w, h, 0, 1); fill(g, p, '#ffd0a0'); inside(g, p, () => { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#7accf0'); s.addColorStop(.5, '#ffdcb4'); s.addColorStop(1, '#ffa88c'); g.fillStyle = s; g.fillRect(x, y, w, h); glow(g, x + w * .68, y + h * .46, 150, 'rgba(255,250,190,.95)'); sh(g, el(x + w * .68, y + h * .46, 27, 27), '#fff2a0', .1); const r = rnd(4); for (const [a, b, c] of [[.18, .2, 46], [.8, .14, 38]]) for (const [i, j] of [[-1, 4], [0, -5], [1, 4]]) fill(g, el(x + w * a + i * c * .6, y + h * b + j, c * .6, 13), 'rgba(255,255,255,.9)'); for (let i = 0; i < 9; i++) { const a = x + i * w / 9 - 4, u = 70 + r() * 90; sh(g, box(a, y + h - u, w / 9 + 5, u, 0, 1), ['#c8a0d8', '#e0a8c8', '#b0a8e8'][i % 3], 1.8); } for (const [a, ww, u, c] of [[0, 76, 128, '#d8644c'], [70, 62, 92, '#f0a05c'], [176, 70, 112, '#c85a6c'], [w - 88, 92, 136, '#e88a5c']]) { const b = y + h - u; sh(g, box(x + a, b, ww, u + 4, 0, 1), c, 2.8); sh(g, box(x + a - 4, b - 7, ww + 8, 10, 0, 1), '#ffe0b0', 2.4); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (12 + i * 22 < ww - 14) sh(g, box(x + a + 9 + i * 22, b + 14 + j * 30, 13, 19, 0, 1), (i + j * 2 + a) % 3 ? '#fff0a8' : '#6a7ac0', 1.8); } { const u = x + 102, v = y + h - 99; pen(g, `M${u - 14} ${v} v-18 M${u + 14} ${v} v-18`, 3.4); sh(g, box(u - 19, v - 50, 38, 34, 0, 1), '#b8744c', 2.6); sh(g, `M${u - 23} ${v - 50} L${u} ${v - 70} L${u + 23} ${v - 50} Z`, '#8a5a70', 2.6); } for (let i = 0; i < 14; i++) { const c = ['#7ac05c', '#a8d85c'][i % 2]; fill(g, el(x + 158 + r() * 30, y + h - r() * 40, 12, 10), c); } }); pen(g, p, 3.4); for (const [a, b] of [[10, '#fff6e4']]) { pen(g, `M${x + w / 2} ${y} v${h} M${x} ${y + h * .42} h${w}`, a); pen(g, `M${x + w / 2} ${y} v${h} M${x} ${y + h * .42} h${w}`, 5, b); } }
const curtain = (g, d, t) => { const [x, y, w, h] = L.win, a = d < 0 ? x - 26 : x + w + 26, k = -d, q = sin(t * .9 + d) * 7 * still(), b = y + h * .86, p = `M${a} ${y - 26} H${a + k * 98} C${a + k * 90} ${y + h * .3} ${a + k * (40 + q * .5)} ${y + h * .5} ${a + k * (62 + q)} ${b} Q${a + k * 30} ${b + 10} ${a - k * 6 + q} ${b} Z`; fill(g, Q(p), '#fff4d8'); inside(g, Q(p), () => { for (let i = 0; i < 6; i++) { pen(g, `M${a + k * (6 + i * 17)} ${y - 26} Q${a + k * (4 + i * 11)} ${y + h * .5} ${a + k * (4 + i * 12) + q} ${b + 6}`, 2.4, 'rgba(230,150,90,.5)'); } for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) sh(g, heart(a + k * (14 + i * 24 + (j % 2) * 10), y + 4 + j * 38, 5), '#ff7a8c', .1); }); pen(g, Q(p), 3.2); };
function counterPic(g) {
  const l = V.left - 6, w = V.right - V.left + 12, { back: b, front: f } = L; g.translate(0, -(b + V.bottom) / 2); sh(g, box(l, b, w, f - b, 0, 1), '#fff0dc', 3.8); g.save(); g.beginPath(); g.rect(l, b, w, f - b); g.clip(); const r = rnd(12); for (let i = 0; i < 130; i++) { const x = l + r() * w, y = b + r() * (f - b); fill(g, el(x, y, 3 + r() * 7, 2 + r() * 3), ['#f8b8a0', '#a8dcd0', '#ffd890', '#e8c0d8'][i % 4]); } fill(g, Q(`M${-60} ${b} h170 L${-10} ${f} h-250 Z`), 'rgba(255,255,255,.55)'); fill(g, Q(`M${140} ${b} h40 L${70} ${f} h-60 Z`), 'rgba(255,255,255,.5)'); g.restore(); pen(g, `M${l} ${b} h${w}`, 3.8);
  sh(g, box(l, f, w, 24, 0, 1), '#f0c8a0', 3.6); sh(g, box(l, f + 24, w, V.bottom - f, 0, 1), '#3aa8a0', 3.4); for (let i = 0; i * 190 < w; i++) sh(g, box(l + i * 190 + 12, f + 40, 166, 300, 0, 1), '#5cc4b8', 3);
}
/* the chopping board everything to choose from is standing on */
function boardPic(g, two) { const w = L.tw, h = two ? 224 : 118; sh(g, rr(-w / 2, -h / 2 + 7, w, h, 26), '#a85c34', 3.6); const p = rr(-w / 2, -h / 2, w, h, 26); fill(g, p, '#e8a868'); inside(g, p, () => { for (let i = 0; i < 9; i++) pen(g, `M${-w / 2} ${-h / 2 + 8 + i * h / 8} q${w * .25} ${i % 2 ? 9 : -9} ${w * .5} 0 t${w * .5} 0`, 2.4, 'rgba(180,96,50,.45)'); }); pen(g, p, 3.6); sh(g, el(-w / 2 + 26, 0, 8, 8), '#a85c34', 2.6); }

/* ------------------------------------------------------------------ what goes in it */
const petal = (g, x, y, r, s = 1) => { g.save(); g.translate(x, y); g.rotate(r); sh(g, `M0 ${6 * s} C${-10 * s} 0 ${-7 * s} ${-9 * s} 0 ${-6 * s} C${7 * s} ${-9 * s} ${10 * s} 0 0 ${6 * s} Z`, abs(x + y) % 2 > 1 ? '#ff8aa8' : '#ffb4c8', 1.8); g.restore(); };
const thread = (g, x, y, r, l) => pen(g, `M${x} ${y} q${cos(r + .7) * l * .5} ${sin(r + .7) * l * .5} ${cos(r) * l} ${sin(r) * l}`, 3, '#e8541c');
const stick = (g, x, y, r, l) => { g.save(); g.translate(x, y); g.rotate(r); sh(g, rr(-l / 2, -6, l, 12, 5), '#b8683c', 2.6); pen(g, `M${-l / 2 + 5} -1 H${l / 2 - 5}`, 2.4, '#e8a06c'); sh(g, el(l / 2 - 2, 0, 3, 5.4), '#7a3c24', 1.8); g.restore(); };
const pod = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); sh(g, 'M-12 0 Q0 -10 12 0 Q0 10 -12 0 Z', '#a8cc6c', 2.2); pen(g, 'M-8 0 Q0 -3 8 0', 1.6, '#5c8a3c'); g.restore(); };
const flake = (g, x, y, r, s) => { g.save(); g.translate(x, y); g.rotate(r); sh(g, box(-s, -s, s * 2, s * 2, 0, 1), '#fff', 1.3); g.restore(); };
const tub = (g, c, d) => { sh(g, 'M-28 -8 H28 Q26 22 10 25 H-10 Q-26 22 -28 -8 Z', c, 3); pen(g, 'M-24 6 Q0 13 24 6', 3, d); };
function carton(g, id) { const [, body, band] = MILK[id]; sh(g, 'M-23 28 V-16 L0 -34 L23 -16 V28 Z', body, 3); sh(g, box(-11, -44, 22, 12, 0, 1), band, 2.6); fill(g, box(-22, -8, 44, 24, 0, 1), band); pen(g, 'M-23 -16 H23 M-23 -8 H23 M-23 16 H23', 2.2); const w = '#fff'; if (id === 'whole') { sh(g, el(0, 4, 10, 8), w, 1.8); dot(g, -4, 2, 2, INK); dot(g, 4, 2, 2, INK); fill(g, el(0, 7, 5, 3), '#ff9ab0'); } else if (id === 'oat') { pen(g, 'M0 14 V-4', 2.4, w); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) fill(g, el(d * 5, -3 + i * 5, 4, 2.4), w); } else if (id === 'almond') sh(g, 'M0 -5 C10 0 9 12 0 14 C-9 12 -10 0 0 -5 Z', '#ffd8a0', 1.8); else if (id === 'coconut') { sh(g, el(0, 4, 10, 10), '#a8683c', 1.8); fill(g, el(0, 2, 7, 5), w); } else if (id === 'soy') for (const [x, y] of [[-7, 6], [0, 1], [7, 6]]) sh(g, el(x, y, 5, 5), '#d8f08c', 1.6); else { sh(g, 'M-9 4 Q0 -9 9 4 Q0 15 -9 4 Z', '#ffe8c0', 1.8); fill(g, el(1, 4, 5, 3), '#7ac04c'); } }
const espresso = (g, x) => { sh(g, el(x, 20, 20, 6), '#fff', 2.4); pen(g, `M${x + 13} -4 q13 1 9 10 q-3 5 -10 4`, 6); pen(g, `M${x + 13} -4 q13 1 9 10 q-3 5 -10 4`, 3, '#ffd23c'); sh(g, `M${x - 15} -10 H${x + 15} L${x + 10} 16 H${x - 10} Z`, '#ffd23c', 2.8); sh(g, el(x, -10, 15, 5), '#4a2a20', 2.2); };
const ICON = {
  rose(g) { const r = rnd(3); for (let i = 0; i < 9; i++) petal(g, (r() - .5) * 40, -12 + (r() - .5) * 14 - (i % 3) * 3, r() * 6, 1.15); tub(g, '#8ad0e8', '#fff'); }, saffron(g) { const r = rnd(8); for (let i = 0; i < 12; i++) thread(g, (r() - .5) * 36, -8, -1.57 + (r() - .5) * 1.4, 14 + r() * 13); tub(g, '#ffc83c', '#e8541c'); }, fsaffron(g) { ICON.saffron(g); }, cinnamon(g) { stick(g, -3, 10, -.5, 56); stick(g, 6, -4, -.2, 58); stick(g, -2, -12, -.75, 48); }, cardamom(g) { const r = rnd(5); for (let i = 0; i < 9; i++) pod(g, (r() - .5) * 38, -10 + (r() - .5) * 12 - (i % 2) * 4, r() * 3); tub(g, '#ff8a6c', '#ffe08a'); },
  1: g => espresso(g, 0), 2: g => { espresso(g, -24); espresso(g, 22); }, shake: g => { g.save(); g.scale(.46, .46); g.rotate(.2); shaker(g, 0, 66, 0); g.restore(); }, layers: g => { const p = Q('M-17 -30 H17 L13 28 H-13 Z'); inside(g, p, () => { for (const [y, h, c] of [[-30, 14, '#fff'], [-18, 14, '#4a2a20'], [-5, 16, '#fff0d4'], [9, 22, '#c8783c']]) fill(g, box(-20, y, 40, h, 0, 1), c); }); pen(g, p, 3); },
  cheese: g => { sh(g, box(-30, -10, 60, 30, 0, 1), '#fffdf4', 3); sh(g, box(-30, -10, 34, 30, 0, 1), '#5ab4e0', 2.8); fill(g, el(-13, 5, 11, 7), '#fff'); pen(g, 'M10 -2 h14 M10 8 h12', 2, '#e0d0b0'); }, salt: g => { const r = rnd(21); for (let i = 0; i < 12; i++) flake(g, (r() - .5) * 38, -12 + (r() - .5) * 10 - (i % 3) * 3, r() * 3, 3 + r() * 2.4); tub(g, '#5a8ae0', '#fff'); }
};
for (const m of MILKS) ICON[m.id] = g => carton(g, m.id);

/* ------------------------------------------------------------------ the things she uses. Each stands on 0,0 */
const steel = g => { const u = g.createLinearGradient(-60, 0, 60, 0); u.addColorStop(0, '#f8fbff'); u.addColorStop(.45, '#ccd6ea'); u.addColorStop(1, '#8c98bc'); return u; };
function hob(g, lit, t) { sh(g, 'M-128 -8 H128 L146 34 H-146 Z', '#4a4460', 3.6); sh(g, box(-146, 34, 292, 17, 0, 1), '#6a6288', 3.4); for (const x of [-96, 96]) { dot(g, x, 43, 8, INK); dot(g, x, 43, 5.6, lit ? '#ff7a4c' : '#ffd23c'); } sh(g, el(0, 10, 78, 15), '#2c283c', 2.8); if (lit) for (let i = -5; i < 6; i++) { const h = 18 + sin(t * 17 + i * 2) * 5 * still(); sh(g, `M${i * 14 - 7} 10 Q${i * 14 - 5} ${10 - h * .6} ${i * 14 + sin(t * 11 + i) * 2} ${10 - h} Q${i * 14 + 7} ${10 - h * .5} ${i * 14 + 7} 10 Z`, '#4ab8ff', 2); fill(g, el(i * 14, 7, 3, 5), '#d8f8ff'); } pen(g, 'M-86 4 H86 M-60 14 H60', 7); pen(g, 'M-86 4 H86 M-60 14 H60', 3, '#8a84a4'); }
function pan(g, t) {
  const lv = clamp(C.level, 0, 1.02), c = rgb(chaiCol()), top = lerp(-26, -88, lv); pen(g, 'M-84 -64 L-190 -86', 21); pen(g, 'M-84 -64 L-190 -86', 14, '#8a4a34'); pen(g, 'M-110 -72 L-182 -88', 3, '#e09a6c');
  const p = Q('M-88 -92 C-88 -30 -74 -2 -52 0 H52 C74 -2 88 -30 88 -92 Z'); fill(g, p, steel(g)); sh(g, el(0, -92, 88, 23), '#e8eefa', 3.6); g.save(); g.beginPath(); g.ellipse(0, -92, 80, 19, 0, 0, TAU); g.clip(); fill(g, el(0, -92, 84, 24), '#8c94b4'); const s = lerp(.72, 1, lv), y = lerp(-80, -94, lv); fill(g, el(0, y, 84 * s, 20 * s), c); const r = rnd(9); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s, b = .5 + .5 * sin(t * (5 + r() * 6) + i); if (r() < .3 + lv) { sh(g, el(cos(a) * d * 72, y + sin(a) * d * 15, 3 + b * 5 * lv + 1, 2 + b * 3 * lv + 1), '#ffe4b8', 1.4); } } if (C.spices.rose) for (let i = 0; i < 6; i++) petal(g, cos(i * 2.4 + t * .3) * 52 * s, y + sin(i * 2.4 + t * .3) * 10 * s, i, .9); if (C.spices.saffron) for (let i = 0; i < 6; i++) thread(g, cos(i * 1.9 + 1) * 46 * s, y + sin(i * 1.9 + 1) * 10 * s, i, 13); if (C.spices.cinnamon) stick(g, -12, y + 2, .12 + sin(t) * .05, 62); if (C.spices.cardamom) for (let i = 0; i < 5; i++) pod(g, cos(i * 2.1 + 2) * 50 * s, y + sin(i * 2.1 + 2) * 9 * s, i); g.restore(); pen(g, el(0, -92, 88, 23), 3.6);
  pen(g, 'M-88 -90 C-88 -30 -74 -2 -52 0 H52 C74 -2 88 -30 88 -90', 3.6); pen(g, 'M-72 -58 C-70 -34 -64 -20 -54 -12', 6, 'rgba(255,255,255,.9)');
  /* rising over the rim, and over it */ if (lv > .74 || C.over) { const u = C.over ? 1 : sm(lv, .74, 1.02), h = 34 * u + (C.over ? 10 : 0); const f = Q(`M-86 -92 C-92 ${-104 - h} -52 ${-112 - h * 1.2} -28 ${-106 - h} C-6 ${-122 - h * 1.2} 22 ${-118 - h} 34 ${-106 - h} C66 ${-114 - h} 92 ${-100 - h * .7} 86 -92 Q0 -68 -86 -92 Z`); fill(g, f, '#ffe0b0'); inside(g, f, () => { const q = rnd(3); for (let i = 0; i < 26; i++) sh(g, el((q() - .5) * 170, -92 - q() * (h + 22), 5 + q() * 6, 4 + q() * 5), q() > .5 ? '#fff0d4' : '#f0c080', 1.4); }); pen(g, f, 3.2); } if (C.over) { for (const [x, l] of [[-70, 74], [-36, 96], [6, 88], [48, 100], [76, 62]]) { const h = l * C.over; sh(g, `M${x - 11} -84 V${-84 + h} q11 15 22 0 V-84 Z`, '#e8b06c', 2.6); } sh(g, el(0, 14, 128 * C.over, 17 * C.over), '#e8b06c', 2.8); }
}
function moka(g, t) { const j = C.lit && C.brew > .5 && C.brew < 1 ? sin(t * 40) * 1.2 * still() : 0; g.save(); g.translate(j, 0); pen(g, 'M42 -152 L82 -142 L74 -84', 17); pen(g, 'M42 -152 L82 -142 L74 -84', 10, '#3c3450'); const s = steel(g); sh(g, 'M-54 -4 L-38 -78 H38 L54 -4 Q0 8 -54 -4 Z', s, 3.6); pen(g, 'M-18 2 L-13 -78 M18 2 L13 -78', 2.4, '#7a84a8'); sh(g, box(-42, -92, 84, 15, 0, 1), '#e2505c', 3.2); sh(g, 'M-38 -92 L-50 -160 L-68 -170 L-48 -172 H50 L38 -92 Z', s, 3.6); pen(g, 'M-14 -92 L-18 -170 M14 -92 L18 -170', 2.4, '#7a84a8'); sh(g, 'M-50 -172 L-22 -194 H22 L50 -172 Z', '#e4eaf8', 3.4); sh(g, el(0, -202, 11, 10), '#e2505c', 3); pen(g, 'M-40 -20 L-28 -68 M-36 -110 L-42 -152', 6, 'rgba(255,255,255,.9)'); dot(g, -8, -36, 3.4, INK); dot(g, 14, -36, 3.4, INK); pen(g, C.brew >= 1 ? 'M-6 -24 q9 11 18 0' : 'M-3 -22 q6 4 12 0', 3); if (C.brew >= 1) pen(g, `M-62 -166 q-9 ${5 + sin(t * 20) * 3} -6 16`, 6, '#4a2a20'); g.restore(); }
function shaker(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(r); const s = steel(g); sh(g, 'M-31 0 L-42 -100 H42 L31 0 Q0 7 -31 0 Z', s, 3.6); sh(g, 'M-43 -104 C-42 -140 -22 -148 -17 -152 H17 C22 -148 42 -140 43 -104 Z', s, 3.6); sh(g, box(-44, -109, 88, 11, 0, 1), '#ffc83c', 3); sh(g, rr(-17, -176, 34, 26, 8), '#e4eaf8', 3.2); pen(g, 'M-28 -88 L-22 -18', 7, 'rgba(255,255,255,.95)'); sh(g, heart(6, -52, 13), '#ff7a9c', 2.6); g.restore(); }
function glass(g, t, done) {
  const h = 196, wt = 52, wb = 42, H = h - 16, p = Q(`M${-wt} ${-h} L${-wb} -8 Q0 5 ${wb} -8 L${wt} ${-h} Z`); fill(g, el(4, 0, 58, 11), 'rgba(150,80,60,.28)'); fill(g, p, 'rgba(235,250,255,.7)'); let y = -4;
  inside(g, p, () => { const ls = C.inShaker ? [] : layersOf().filter(l => l.f > .001); ls.forEach((l, i) => { const lh = l.f * H; fill(g, box(-60, y - lh, 120, lh + 1, 0, 1), rgb(l.c)); if (i > 0 && !C.D.shaken) { const w = ls[i - 1], k = min(1, lh / 14); let d = `M-60 ${y + 1}`; for (let j = 0; j < 7; j++) d += ` q9 ${(j % 2 ? 15 : -13) * k} 18 0`; fill(g, Q(d + ` V${y + 6} H-60 Z`), rgb(w.c)); } y -= lh; });
    const r = rnd(5); for (let i = 0; i < 8; i++) { const x = (r() - .5) * 58, v = -26 - r() * H * .72, s = 24 + r() * 7; g.save(); g.translate(x, v + sin(t * 1.4 + i) * 1.6 * still()); g.rotate(r() * 1.4); fill(g, rr(-s / 2, -s / 2, s, s, 6), 'rgba(255,255,255,.42)'); pen(g, rr(-s / 2, -s / 2, s, s, 6), 2, 'rgba(255,255,255,.95)'); pen(g, `M${-s * .28} ${-s * .1} v${-s * .16} h${s * .2}`, 2.4, '#fff'); g.restore(); }
    if (C.D.foam > 0 && !C.inShaker) { const fh = .14 * H * C.D.foam; fill(g, box(-60, y - fh, 120, fh + 1, 0, 1), rgb(foamCol())); let d = `M-60 ${y - 1}`; for (let j = 0; j < 8; j++) d += ` q8 ${j % 2 ? 17 : 9} 16 0`; fill(g, Q(d + ' Z'), rgb(foamCol())); y -= fh; } });
  if (done) { const ex = (L.jx - 9 - L.ox) / L.K - C.gx, ey = (L.gy + 66 * L.kg - L.oy) / L.K, bx = min(40, ex - 14); pen(g, `M8 -30 L${bx} ${ey + 5} L${ex} ${ey}`, 13); pen(g, `M8 -30 L${bx} ${ey + 5} L${ex} ${ey}`, 8, '#fff'); for (let i = 0; i < 12; i++) { const u = i / 12; pen(g, `M${lerp(5, bx - 4, u)} ${lerp(-34, ey + 10, u)} l7 -7`, 4, '#ff5a7c'); } }
  if (C.D.foam > 0 && !C.inShaker) { const w = lerp(wb, wt, -y / h) - 1; sh(g, `M${-w} ${y + 4} C${-w - 4} ${y - 16} ${-w * .5} ${y - 22} ${-w * .3} ${y - 14} C${-w * .1} ${y - 27} ${w * .4} ${y - 25} ${w * .46} ${y - 13} C${w * .8} ${y - 20} ${w + 4} ${y - 10} ${w} ${y + 4} Q0 ${y + 13} ${-w} ${y + 4} Z`, rgb(foamCol()), 2.6); if (C.D.foam > .9) foamTop(g, 0, y - 7, 72, 9); }
  pen(g, p, 3.6); if (!(C.D.foam > 0) || C.inShaker) pen(g, el(0, -h, wt, 7), 3); pen(g, `M${-wt + 12} ${-h + 22} L${-wb + 9} -34`, 6, 'rgba(255,255,255,.95)'); return y;
}
function jug(g, x, y, r, t) { g.save(); g.translate(x, y); g.rotate(r); pen(g, 'M-40 -78 q-36 6 -31 34 q4 20 34 19', 13); pen(g, 'M-40 -78 q-36 6 -31 34 q4 20 34 19', 7, '#f4fbff'); const p = Q('M-42 -100 L38 -100 L56 -110 L44 -84 Q48 -22 34 -3 Q0 6 -34 -3 Q-48 -22 -42 -100 Z'); fill(g, p, 'rgba(235,250,255,.8)'); inside(g, p, () => { const lv = .3 + .55 * C.whip, y0 = -4 - 98 * lv; fill(g, box(-60, y0, 130, 120, 0, 1), rgb(mix(hex(MILK[C.milk][0]), foamCol(), .4 + .6 * C.whip))); const q = rnd(70 + (C.holding && !G.RM ? (t * 12 | 0) : 0)); for (let i = 0; i < 8 + C.whip * 26; i++) sh(g, el((q() - .5) * 84, y0 + q() * 92 * lv, 2.4 + q() * 4, 2.4 + q() * 4), '#fff', 1); foamTop(g, 0, y0 + 6, 62, 5 + C.whip * 4); }); pen(g, p, 3.6); pen(g, 'M-28 -88 Q-33 -40 -26 -18', 6, 'rgba(255,255,255,.95)'); g.restore(); }
const whisk = (g, x, y, t) => { const j = C.holding ? sin(t * 70) * 2.4 * still() : 0; pen(g, `M${x + j} ${y - 66} L${x + 9 + j} ${y + 34}`, 6); pen(g, `M${x + j} ${y - 66} L${x + 9 + j} ${y + 34}`, 3, '#e4eaf8'); sh(g, rr(x - 12 + j, y - 126, 24, 64, 10), '#ff7a9c', 3.2); dot(g, x + j, y - 108, 4, '#fff'); pen(g, el(x + 10 + j, y + 38, 13, 6), 3); };
function foamTop(g, x, y, w, n) { const r = rnd(63); if (C.foamAdd.salt) for (let i = 0; i < n; i++) flake(g, x + (r() - .5) * w, y + (r() - .5) * 8, r() * 3, 2.4 + r() * 1.8); if (C.foamAdd.fsaffron) for (let i = 0; i < n * .8; i++) thread(g, x + (r() - .5) * w, y + (r() - .5) * 8, r() * TAU, 9 + r() * 6); }
const stream = (g, x, y0, y1, c, w, t) => { const s = `M${x} ${y0} C${x + sin(t * 9) * 3} ${lerp(y0, y1, .3)} ${x - sin(t * 11) * 3} ${lerp(y0, y1, .7)} ${x} ${y1}`; pen(g, s, w + 5); pen(g, s, w, c); };
const meter = (g, x, y, v) => { sh(g, rr(x - 86, y - 11, 172, 22, 11), '#fffaf0', 3.2); fill(g, rr(x - 80, y - 5.5, max(11, 160 * clamp(v, 0, 1)), 11, 5.5), '#ff8a4c'); };

/* ------------------------------------------------------------------ what's on offer, and how it moves */
function chips() {
  const s = C.step; let list = null, kind = 'multi';
  if (s === 'spice') list = SPICES; else if (s === 'moka') { list = SHOTS; kind = 'one'; } else if (s === 'milk') { list = MILKS; kind = 'one'; } else if (s === 'mode') { list = MODES; kind = 'act'; } else if (s === 'foam' && C.whip === 0) list = FOAMS;
  if (!list) return [];
  const n = list.length, two = n > 4 && L.tall, per = two ? Math.ceil(n / 2) : n, cw = min(L.tall ? 184 : 150, (L.tw - 70) / per);
  const on = id => s === 'spice' ? !!C.spices[id] : s === 'moka' ? C.shots === id : s === 'milk' ? C.milk === id : s === 'foam' ? !!C.foamAdd[id] : false;
  return list.map((o, i) => ({ ...o, kind, two, x: 8 + ((two ? i % per : i) - (per - 1) / 2) * cw, y: L.ty + (two && i >= per ? 108 : 0), w: cw - 6, h: 112, sc: two ? .88 : n > 4 ? .98 : 1.1, on: on(o.id) }));
}
function say(text) { says.push({ text, x: L.ox, y: L.oy - 262 * L.K, life: 2.2 }); }
function drop(k, n) { if (G.RM) return; for (let i = 0; i < n; i++) parts.push({ k, x: (Math.random() - .5) * 90, y: -250 - Math.random() * 50, vx: (Math.random() - .5) * 30, vy: 60 + Math.random() * 60, life: .7 }); }
function setStep(s) {
  C.step = s; const key = s === 'moka' && C.lit ? (C.brew >= 1 ? 'ready' : 'brew') : s; $('cstep').textContent = STEP[key];
  const nx = s === 'moka' && C.lit ? null : NEXT[s]; $('cnext').hidden = !nx; if (nx) $('cnext').textContent = nx;
}
function pick(c) {
  if (c.kind === 'multi') { const bag = C.step === 'spice' ? C.spices : C.foamAdd; bag[c.id] = !bag[c.id]; if (bag[c.id]) { for (let i = 0; i < 3; i++) tone(1100 + Math.random() * 900, .05, 'triangle', .035, i * .04); if (C.step === 'spice') drop(c.id, c.id === 'cinnamon' ? 2 : 8); } else tone(420, .06, 'triangle', .03); }
  else if (c.kind === 'one') { if (C.step === 'moka') C.shots = c.id; else C.milk = c.id; tone(620, .06, 'triangle', .04); }
  else if (c.id === 'shake') { C.inShaker = true; setStep('shake'); tone(700, .08, 'sine', .05); }
  else { setStep('foam'); tone(700, .08, 'sine', .05); }
}
function next() {
  if (C.step === 'spice') setStep('boil');
  else if (C.step === 'moka' && !C.lit) { C.lit = true; setStep('moka'); tone(180, .1, 'triangle', .05); tone(900, .04, 'triangle', .03, .05); }
  else if (C.step === 'milk') setStep('pour');
}
function act() {
  /* a tap on whatever is on the stove */
  if (C.step === 'boil' && !C.lifted && C.over === 0) {
    if (C.level < .72) { say('Not yet. Let it rise.'); tone(300, .08, 'triangle', .04); return; }
    C.lifted = true; C.flame = false; C.wait = 1.1; say(C.level > .9 ? 'Just in time.' : 'Off the heat.'); tone(880, .14, 'sine', .06); tone(1320, .2, 'sine', .04, .08);
  } else if (C.step === 'moka' && C.brew >= 1) { tone(880, .14, 'sine', .06); setStep('milk'); }
}
function finish() {
  const sp = SPICES.filter(s => C.spices[s.id]).map(s => s.label.toLowerCase()), fo = FOAMS.filter(f => C.foamAdd[f.id]).map(f => f.label.replace('Maldon', 'MALDON').toLowerCase().replace('maldon', 'Maldon'));
  const join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const name = (sp.length === 4 ? 'Fully spiced' : sp.length ? join(sp).replace(/^./, c => c.toUpperCase()) : 'Plain') + ' iced dirty chai';
  $('cname').textContent = name;
  const rows = [['Chai', (sp.length ? 'with ' + join(sp) : 'no extras') + (C.over ? '. It boiled over.' : '')], ['Coffee', (C.shots === 2 ? 'two shots' : 'one shot') + ' from the moka pot'], ['Milk', MILKS.find(m => m.id === C.milk).label.toLowerCase()], ['Mixed', C.D.shaken ? 'shaken like a cocktail' : 'layered over ice'], ['Cold foam', fo.length ? 'with ' + join(fo) : 'plain']];
  const ul = $('clist'); ul.textContent = ''; for (const [k, v] of rows) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = k; li.append(b, ' ' + v); ul.append(li); }
  $('cdone').hidden = false; $('cagain').focus(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .5, 'sine', .07, i * .13));
}
function update(dt) {
  const t = G.time, s = C.step;
  if (s === 'boil') {
    if (!C.lifted && C.over === 0) { C.level += dt * (.085 + .55 * Math.max(0, C.level - .6)); if (!G.RM && Math.random() < dt * (4 + C.level * 14)) tone(160 + Math.random() * 120 + C.level * 200, .05, 'sine', .02); if (C.level >= 1.02) { C.over = .01; C.flame = false; C.wait = 1.6; say('It boiled over. It always does.'); tone(233, .16, 'triangle', .06, 0, .8); tone(196, .22, 'triangle', .06, .12, .8); } }
    else { if (C.over > 0) C.over = Math.min(1, C.over + dt * 2.4); C.level = lerp(C.level, C.over ? .86 : .62, 1 - Math.exp(-dt * 3)); C.wait -= dt; if (C.wait <= 0) setStep('moka'); }
  }
  if (s === 'moka' && C.lit && C.brew < 1) { C.brew = Math.min(1, C.brew + dt / (3.6 + C.shots * .7)); if (!G.RM && Math.random() < dt * (3 + C.brew * 16)) tone(90 + Math.random() * 70 + C.brew * 120, .07, 'triangle', .022); if (C.brew >= 1) { setStep('moka'); tone(1568, .4, 'sine', .06); } }
  if (s === 'pour') { C.pour = Math.min(1, C.pour + dt / (G.RM ? 1.2 : 3.6)); C.D.chai = sm(C.pour, 0, .3); C.D.milk = sm(C.pour, .35, .65); C.D.esp = sm(C.pour, .7, 1); if (!G.RM && Math.random() < dt * 14) tone(500 + C.pour * 400 + Math.random() * 60, .06, 'sine', .016); if (C.pour >= 1) setStep('mode'); }
  if (s === 'shake') { C.shY = lerp(C.shY, C.drag ? C.drag.off : 0, 1 - Math.exp(-dt * 26)); if (C.shake >= 1) { C.drag = null; C.D.shaken = true; C.D.sh = 0; C.inShaker = false; setStep('spour'); tone(880, .14, 'sine', .06); } }
  if (s === 'spour') { C.shY = lerp(C.shY, 0, 1 - Math.exp(-dt * 10)); C.spour = Math.min(1, C.spour + dt / 1.3); C.D.sh = sm(C.spour, .15, 1); if (C.spour >= 1) setStep('foam'); }
  if (s === 'foam' && C.holding && C.whip < 1) { C.whip = Math.min(1, C.whip + dt / 2.4); if (!G.RM && Math.random() < dt * 22) tone(140 + Math.random() * 30, .05, 'sawtooth', .012); if (C.whip >= 1) { C.holding = false; setStep('fpour'); tone(880, .14, 'sine', .06); } }
  if (s === 'fpour') { C.fpour = Math.min(1, C.fpour + dt / 1.5); C.D.foam = sm(C.fpour, .25, 1); if (C.fpour >= 1) { setStep('done'); C.wait = 3.1; C.shown = 0; } }
  if (s === 'done' && C.wait > 0) { C.shown += dt; C.wait -= dt; if (C.wait <= 0) finish(); }
  C.gx = lerp(C.gx, s === 'shake' || s === 'spour' || s === 'foam' || s === 'fpour' ? 84 : s === 'done' ? (L.jx - (L.tall ? 84 : 96) - L.ox) / L.K : 0, 1 - Math.exp(-dt * 5)); C.lift = lerp(C.lift, C.lifted ? 1 : 0, 1 - Math.exp(-dt * 9)); C.coo = max(0, C.coo - dt * .9);
  if (!G.RM && (s === 'spice' || s === 'boil' || (s === 'moka' && C.brew > .5)) && Math.random() < dt * 2.4) steam.push({ x: (Math.random() - .5) * 110 - (s === 'moka' ? 60 : 0), y: s === 'moka' ? -196 : -130, life: 1, s: 9, h: Math.random() < .4 });
  for (let i = steam.length - 1; i >= 0; i--) { const p = steam[i]; p.life -= dt * .6; p.y -= 34 * dt; p.s += dt * 9; if (p.life <= 0) steam.splice(i, 1); }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) parts.splice(i, 1); }
  for (let i = says.length - 1; i >= 0; i--) { const q = says[i]; q.life -= dt; q.y -= 12 * dt; if (q.life <= 0) says.splice(i, 1); }
}

/* ------------------------------------------------------------------ the picture */
const obj = (x, y) => [L.ox + x * L.K, L.oy + y * L.K];
function girl(g, who, t, o) {
  const c = who === 'f' ? -1 : 1, d = -c, x0 = c < 0 ? L.mx : L.jx, y0 = L.gy, kg = L.kg, near = d > 0 ? 'L' : 'R', far = d > 0 ? 'R' : 'L', J = W.stand({ turn: d * (o.turn == null ? .5 : o.turn), roll: d * (o.roll || -.03), bob: sin(t * 1.7 + c) * 2.4 * still() - (o.hop || 0), hs: .8 }), own = G.closet && G.closet.worn && G.closet.worn(who);
  const arm = (k, [tx, ty], how, bend, front) => { const q = J.arm[k].p[0], u = (tx - x0) / kg - q[0], v = (ty - y0) / kg - q[1], h = min(1, 238 / (hypot(u, v) || 1)); W.put(J, k, u * h, v * h, bend, how); J.arm[k].front = front; return [x0 + (q[0] + u * h) * kg, y0 + (q[1] + v * h) * kg]; };
  const H = arm(near, o.near, o.how || 'hold', -d, 1); arm(far, o.far || [x0 - d * 62, L.back + 34], o.fhow || 'rest', d, 1);
  const face = Object.assign({ long: 1.04 }, S0.mood(o.expr || 'smile', t, who, d), own ? own[1] : {}, { sway: sin(t * 1.4 + d) * 7 * still() }), wear = own ? own[0] : KIT[who], paint = part => { g.save(); g.translate(x0, y0); g.scale(kg, kg); W.paint(g, who, J, face, wear, part); g.restore(); };
  return { paint, H };
}
const KIT = { f: { top: { neck: 'crew', f: ['#ffc23c', 'rib', '#e09a24'], sl: 'long', hem: 404 }, low: { f: ['#46618e', 'denim', '#2c4066'], k: 26, h: 21, len: 846 }, ear: g => K.hoops(g, {}, 20) }, j: { top: { neck: 'crew', f: ['#fff', 'stripe', '#4a78d0'], sl: 'long', hem: 404 }, low: { f: ['#fff', 'stripe', '#4a78d0'], k: 26, h: 21, len: 846 }, ear: g => K.hoops(g, {}, 16) } };
/* what each of them is doing at this point: where Meher's hand is, and what Jana makes of it */
function acting(t) {
  const s = C.step, on = still(), m = { expr: 'smile', near: obj(-146, -30), how: 'rest' }, j = { expr: 'smile', near: [L.jx - 62, L.back + 44], how: 'rest', roll: -.04 };
  if (s === 'spice') { m.near = obj(-40 + cos(t * 2.6) * 26 * on, -176 + sin(t * 2.6) * 7 * on); m.how = 'hold'; m.expr = 'smile'; }
  else if (s === 'boil') { m.near = obj(-164, -82 - C.lift * 26); m.how = 'hold'; m.expr = C.over ? 'wow' : C.lifted ? 'joy' : C.level > .72 ? 'wow' : 'smile'; j.expr = C.over ? 'laugh' : C.lifted ? 'joy' : C.level > .72 ? 'wow' : 'smile'; }
  else if (s === 'moka') { m.expr = C.brew >= 1 ? 'happy' : 'smile'; j.expr = C.brew >= 1 ? 'happy' : C.lit ? 'grin' : 'smile'; }
  else if (s === 'pour') { const [x, y] = pourAt(); m.near = obj(x - 26, y + 6); m.how = 'hold'; }
  else if (s === 'mode') j.expr = 'grin';
  else if (s === 'shake' || s === 'spour') { const q = shakerAt(); m.near = obj(q[0] - 26, q[1] - 76); m.how = 'hold'; m.expr = C.drag ? 'joy' : 'grin'; m.hop = C.drag ? abs(sin(t * 16)) * 5 * on : 0; j.expr = C.drag ? 'laugh' : 'grin'; j.hop = C.drag ? abs(sin(t * 8)) * 5 * on : 0; }
  else if (s === 'foam') { m.near = obj(-66, -104); m.how = 'hold'; m.expr = C.holding ? 'grin' : 'smile'; j.expr = C.whip > .3 ? 'wow' : 'smile'; }
  else if (s === 'fpour') { const q = jugAt(); m.near = obj(q[0] - 58, q[1] - 40); m.how = 'hold'; j.expr = 'wow'; }
  else if (s === 'done') { const u = sm(C.shown, .7, 1.2), [gx] = obj(C.gx, 0); j.near = [lerp(j.near[0], gx + 30 * L.K, u), lerp(j.near[1], L.oy - 92 * L.K, u)]; j.how = u > .5 ? 'hold' : 'open'; j.expr = C.shown > 1.3 ? 'yum' : 'joy'; j.roll = lerp(-.04, .07, sm(C.shown, 1.1, 1.6)); m.expr = 'joy'; m.near = [L.mx + 74, L.gy + 40 + sin(t * 7) * 7 * on]; m.how = 'open'; }
  return { m, j };
}
const pourAt = () => { const p = C.pour, k = p < .33 ? p / .33 : p < .68 ? (p - .33) / .35 : (p - .68) / .32; return [(L.tall ? -72 : -104) + sm(k, 0, .14) * 12, (L.tall ? -318 : -286) - sin(k * PI) * 14, sm(k, .04, .2) * (1 - sm(k, .84, 1))]; };
const shakerAt = () => { const p = C.spour, u = C.step === 'spour' ? sm(p, 0, .25) * (1 - sm(p, .85, 1)) : 0; return [-54 + u * 24, C.shY * 1.2 - u * 208, (C.drag ? sin(G.time * 40) * .06 * still() : 0) + u * 1.95]; };
const jugAt = () => { const p = C.fpour, u = C.step === 'fpour' ? sm(p, 0, .25) * (1 - sm(p, .85, 1)) : 0; return [-64 + u * 36, -u * 236, u * 1.5]; };
function draw(g) {
  const t = G.time, s = C.step, w = V.right - V.left + 8, h = V.bottom - V.top + 8, cy = (V.top + V.bottom) / 2;
  g.drawImage(V.sheet('room', w, h, q => { q.translate(-(V.left + V.right) / 2, -cy); room(q); }), V.left - 4, cy - h / 2, w, h);
  { const [x, y, ww, hh] = L.win; g.drawImage(V.sheet('win', ww + 60, hh + 60, windowPic), x - 30, y - 30, ww + 60, hh + 60); g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip(); for (let i = 0; i < 4; i++) { const u = (t * .03 * still() + i * .27) % 1, a = x - 30 + u * (ww + 60), b = y + 40 + (i * 37) % 90 + sin(t * 2 + i) * 5, f = sin(t * 9 + i * 2) * 7; pen(g, `M${a - 13} ${b - f} Q${a - 5} ${b - 6} ${a} ${b} Q${a + 5} ${b - 6} ${a + 13} ${b - f}`, 3.2); } const up = max(0, C.coo), pk = up * abs(sin(t * 9)) * 16; X.guest({ sheet: V.sheet, gk: 1 }, g, 'pigeon', 'bow', x + ww * .26, y + hh + 8 - pk, L.tall ? .5 : .54, C.over && s === 'boil' ? 1 : 0, 1, sin(t * 1.9) * .05 * still()); g.restore(); for (const d of [-1, 1]) curtain(g, d, t); pen(g, `M${x - 44} ${y - 26} H${x + ww + 44}`, 12); pen(g, `M${x - 44} ${y - 26} H${x + ww + 44}`, 6.4, '#ffc83c'); sh(g, box(x - 26, y + hh + 8, ww + 52, 15, 0, 1), '#fff6e4', 3.2); X.plant(g, x + ww * .8, y + hh + 9, .5, '#ff8a6c', 3); }
  /* lamps on long cords */ for (const x of L.tall ? [] : [-330, 330]) { const q = sin(t * .8 + x) * 3 * still(), y = V.top + 62; pen(g, `M${x} ${V.top - 8} L${x + q} ${y}`, 3.4); glow(g, x + q, y + 34, 90, 'rgba(255,240,180,.7)'); sh(g, el(x + q, y + 30, 13, 13), '#fff4b0', 2.6); sh(g, `M${x + q - 44} ${y + 28} Q${x + q - 36} ${y - 6} ${x + q} ${y - 8} Q${x + q + 36} ${y - 6} ${x + q + 44} ${y + 28} Z`, '#ff7a6c', 3.2); pen(g, `M${x + q - 28} ${y + 16} q6 -13 18 -15`, 4, 'rgba(255,255,255,.75)'); }
  const { m, j } = acting(t), M = girl(g, 'f', t, m), N = girl(g, 'j', t, j); for (const q of [M, N]) q.paint('body');
  { const b = L.back, H = V.bottom - b + 12; g.drawImage(V.sheet('counter', w + 8, H, counterPic), V.left - 8, b - 6, w + 8, H); }
  /* on the counter beside her: a plate of biscuits */ { const x = L.jx + (L.tall ? 34 : 128), y = L.back + (L.tall ? 92 : 66); fill(g, el(x + 4, y + 7, 56, 17), 'rgba(150,80,60,.25)'); sh(g, el(x, y, 54, 18), '#fff', 3); pen(g, el(x, y, 46, 14), 2.4, '#5ab4e0'); for (const [a, b] of [[-19, -5], [17, -5], [0, 1], [-3, -14]]) { sh(g, el(x + a, y + b, 19, 9), '#e8b06c', 2.6); for (let i = -1; i < 2; i++) dot(g, x + a + i * 8, y + b - 1 + (i % 2) * 2, 2, '#8a4a34'); } }
  /* whatever is being made */ g.save(); g.translate(L.ox, L.oy); g.scale(L.K, L.K);
  if (s === 'spice' || s === 'boil') { hob(g, C.flame, t); g.save(); g.translate(0, 2 - C.lift * 26); if (s === 'spice') { const x = (M.H[0] - L.ox) / L.K + 4, y = (M.H[1] - L.oy) / L.K; pan(g, t); pen(g, `M${x} ${y - 26} L${x * .6 + 34} -96`, 12); pen(g, `M${x} ${y - 26} L${x * .6 + 34} -96`, 7, '#d8945c'); } else pan(g, t); g.restore(); }
  else if (s === 'moka') { hob(g, C.lit && C.brew < 1, t); g.save(); g.translate(0, 4); moka(g, t); g.restore(); }
  else {
    g.save(); g.translate(C.gx, 0); const top = glass(g, t, s === 'done'); g.restore();
    if (s === 'pour') { const p = C.pour, [x, y, k] = pourAt(), i = p < .33 ? 0 : p < .68 ? 1 : 2, c = i === 0 ? rgb(chaiCol()) : i === 1 ? MILK[C.milk][0] : '#4a2a20'; if (k > .7) stream(g, i ? -8 : -12, y + (i ? 24 : 30), top, c, i === 2 ? 6 : 9, t); g.save(); g.translate(x, y); g.rotate(k * (i === 1 ? 1.75 : .95)); if (i === 0) { g.scale(.72, .72); pen(g, 'M-60 -10 L-130 -22', 15); pen(g, 'M-60 -10 L-130 -22', 9, '#8a4a34'); sh(g, 'M-64 -34 C-64 22 -54 38 -38 40 H38 C54 38 64 22 64 -34 L78 -42 L60 -44 Z', steel(g), 3.8); sh(g, el(0, -36, 63, 13), rgb(chaiCol()), 3.4); } else if (i === 1) { g.scale(1.6, 1.6); carton(g, C.milk); } else { g.scale(-.66, .66); g.translate(0, 90); moka(g, t); } g.restore(); }
    if (s === 'shake' || s === 'spour') { const [x, y, r] = shakerAt(); if (s === 'spour' && C.spour > .15 && C.spour < .9) stream(g, C.gx - 4, -230, top, rgb(layersOf()[0].c), 9, t); shaker(g, x, y, r); if (C.drag) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) pen(g, `M${x + d * (58 + i * 4)} ${y - 130 + i * 40} q${d * 9} 10 0 22`, 4, '#fff'); if (s === 'shake') meter(g, x, 40, C.shake); }
    if (s === 'foam' || s === 'fpour') { const [x, y, r] = jugAt(); if (s === 'fpour' && C.fpour > .2 && C.fpour < .9) stream(g, C.gx - 6, -240, top, rgb(foamCol()), 13, t); if (s === 'foam') whisk(g, x, -56, t); jug(g, x, y, r, t); if (s === 'foam' && C.whip > 0) meter(g, x, 40, C.whip); }
  }
  if (s === 'moka' && C.lit && C.brew < 1) meter(g, 0, 78, C.brew);
  for (const q of steam) { g.globalAlpha = q.life * .75; g.fillStyle = '#fff'; if (q.h) g.fill(heart(q.x, q.y, q.s)); else pen(g, `M${q.x} ${q.y} q12 -12 0 -24 q-12 -12 0 -24`, 7, '#fff'); } g.globalAlpha = 1;
  for (const q of parts) { g.globalAlpha = min(1, q.life * 2.5); if (q.k === 'rose') petal(g, q.x, q.y, q.life * 6, 1.2); else if (q.k === 'saffron') thread(g, q.x, q.y, q.life * 6, 14); else if (q.k === 'cinnamon') stick(g, q.x, q.y, q.life * 4, 32); else pod(g, q.x, q.y, q.life * 6); } g.globalAlpha = 1;
  const pu = .5 + .5 * sin(t * 5), halo = (x, y, a, b) => { pen(g, el(x, y, a + pu * 7, b + pu * 6), 8, 'rgba(120,30,50,.45)'); pen(g, el(x, y, a + pu * 7, b + pu * 6), 4.6, '#fff8c0'); };
  if ((s === 'boil' && C.level > .72 && !C.lifted && !C.over) || (s === 'moka' && C.brew >= 1)) halo(0, -84, 124, 128); if (s === 'shake' && !C.drag && C.shake < .05) halo(-54, -84, 62, 112); if (s === 'foam' && !C.holding && C.whip < .05) halo(-64, -64, 84, 92);
  if (s === 'done' && still()) for (let i = 0; i < 9; i++) { const a = i * .7 + t * .5, k = .5 + .5 * sin(t * 4 + i * 2); fill(g, star(C.gx + cos(a) * 104, -110 + sin(a) * 118, 4 + k * 8, .36, 4), i % 2 ? '#fff' : '#ffe04c'); }
  g.restore(); for (const q of [M, N]) q.paint('arms');
  /* what there is to choose from */ const cs = chips(); if (cs.length) { const two = cs[0].two; g.drawImage(V.sheet(two ? 'board2' : 'board', L.tw + 20, 260, q => boardPic(q, two)), -L.tw / 2 - 10, L.ty + (two ? 52 : 0) - 130, L.tw + 20, 260); }
  for (const c of cs) { const u = c.on ? 1 : 0; if (c.on) { sh(g, rr(c.x - c.w / 2 + 3, c.y - 55, c.w - 6, 108, 18), '#fff4c0', 3.2); } g.save(); g.translate(c.x, c.y - 13 - u * 5); g.scale(c.sc, c.sc); g.rotate(u * sin(t * 4 + c.x) * .05 * still()); ICON[c.id](g); g.restore(); let z = 17; g.font = `900 ${z}px Nunito, system-ui, sans-serif`; while (g.measureText(c.label).width > c.w - 14 && z > 12) g.font = `900 ${--z}px Nunito, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(c.label, c.x, c.y + 37); if (c.on) { dot(g, c.x + c.w / 2 - 14, c.y - 44, 13, INK); dot(g, c.x + c.w / 2 - 14, c.y - 44, 10.4, OKC); pen(g, `M${c.x + c.w / 2 - 19} ${c.y - 44} l4 4 l7 -8`, 3.4, '#fff'); } }
  for (const q of says) S0.say(g, q.text, clamp(q.x, V.left + 150, V.right - 150), q.y, min(1, q.life * 2), 1.15);
}

/* ------------------------------------------------------------------ input and wiring */
cv.addEventListener('pointerdown', e => {
  if (!active || !L || !$('cdone').hidden) return; const [px, py] = V.at(e), s = C.step;
  const c = chips().find(c => Math.abs(px - c.x) < c.w / 2 + 3 && Math.abs(py - c.y) < c.h / 2 + 3); if (c) { pick(c); return; }
  const x = (px - L.ox) / L.K, y = (py - L.oy) / L.K;
  if ((s === 'boil' || s === 'moka') && abs(x) < 150 && y > -230 && y < 56) { act(); return; }
  if (s === 'shake' && abs(x + 54) < 84 && y > -210 && y < 60) { C.drag = { y0: y, last: y, off: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine without capture */ } e.preventDefault(); return; }
  if (s === 'foam' && abs(x + 64) < 96 && y > -230 && y < 60) { C.holding = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine without capture */ } e.preventDefault(); return; }
  { const [a, b, c, d] = L.win; if (px > a && px < a + c && py > b && py < b + d) { C.coo = 1; tone(392, .16, 'sine', .06); tone(330, .24, 'sine', .06, .16); } }
});
cv.addEventListener('pointermove', e => {
  if (!active || !C.drag) return; const y = (V.at(e)[1] - L.oy) / L.K, d = Math.abs(y - C.drag.last);
  C.drag.last = y; C.drag.off = clamp(y - C.drag.y0, -70, 50); C.shake = Math.min(1, C.shake + d / 1100);
  if (d > 6) tone(1500 + Math.random() * 1400, .03, 'triangle', .03);
});
const letGo = () => { C.drag = null; C.holding = false; };
cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', letGo);
addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey || !$('cdone').hidden) return;
  const cs = chips(), i = '123456'.indexOf(e.key); if (i >= 0 && cs[i]) { pick(cs[i]); return; }
  if (e.key !== ' ' && e.key !== 'Enter') return; if (e.target && e.target.tagName === 'BUTTON') return; e.preventDefault();
  if (C.step === 'boil' || (C.step === 'moka' && C.brew >= 1)) act(); else if (C.step === 'shake') { if (!e.repeat) { C.shake = Math.min(1, C.shake + .13); C.shY = -40; tone(1500 + Math.random() * 1400, .03, 'triangle', .03); } } else if (C.step === 'foam') C.holding = true; else if (!$('cnext').hidden) next();
});
addEventListener('keyup', e => { if (active && (e.key === ' ' || e.key === 'Enter')) C.holding = false; });
const soundLabel = () => { $('csound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('csound').setAttribute('aria-pressed', G.sound); };
$('csound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
$('cnext').addEventListener('click', next);
$('cleave').addEventListener('click', () => G.go('map'));
$('cagain').addEventListener('click', () => { $('cdone').hidden = true; C = fresh(); steam.length = parts.length = says.length = 0; setStep('spice'); });
$('cback').addEventListener('click', () => { $('cdone').hidden = true; C = fresh(); G.go('map'); });

G.scenes.chai = {
  resize: layout, frame(dt) { if (!L) return; update(min(dt, .05)); draw(V.on(G.cx)); G.cx.setTransform(1, 0, 0, 1, 0, 0); },
  enter() { active = true; $('cui').hidden = false; layout(); setStep(C.step); soundLabel(); cv.setAttribute('aria-label', 'A kitchen in the morning. Meher makes an iced dirty chai at the counter and Jana waits across it. What is on the stove, the jars and cartons on the board, the shaker and the jug can be tapped.'); },
  leave() { active = false; letGo(); $('cui').hidden = true; V.clear(); },
  debug: { V, get C() { return C; }, get L() { return L; }, chips, next, act, pick, set: s => setStep(s) }
};
})();
