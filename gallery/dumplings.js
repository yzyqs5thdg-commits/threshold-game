/* Spicy Village. Jana and her friend sit across the table from each other: find the things that are always there, order the usual,
   split the ten dumplings half and half in one go, put the sauce straight on, eat, and share the scallion noodles. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { cv, cx, lerp, clamp, sm, hex, mix, rgb, TAU, R, dab, glow, tone } = G;
const $ = id => document.getElementById(id);
const UI = '"Nunito", "Avenir Next", system-ui, sans-serif', DISPLAY = '"Fraunces", "Iowan Old Style", Georgia, serif';
const INK = '#2c2a3d', PAPER = '#fbf3df', OKC = '#4c8a3f', MISS = '#b8402e';
const WHO = {
  /* Jana: long wavy brown hair with lighter streaks, the green knit sweater */
  j: { skin: '#f0c7a6', hair: '#573726', hi: 'rgba(196,142,88,.85)', top: ['#2b5f4f', '#1b4034'], collar: '#17382d', brow: '#3b2a22', wave: 1, pants: '#3d4f73', shoe: '#f1ede4' },
  /* her friend: long black hair, the red sweater */
  f: { skin: '#c99a74', hair: '#17141a', hi: 'rgba(96,88,116,.6)', top: ['#b3242e', '#8e1a24'], collar: '#9a1c26', brow: '#231a1c', wave: 0, pants: '#26262e', shoe: '#17161a' }
};
const FIND = [
  { id: 'cat', clue: 'While we wait at Spicy Village: find the gold one that never stops waving.' },
  { id: 'lantern', clue: 'Find something red hanging from the ceiling.' },
  { id: 'tree', clue: 'Find the tree that never comes down.' },
  { id: 'sign', clue: 'Find the sign that sends us to the ATM.' },
  { id: 'vinegar', clue: 'Find the black vinegar.' },
  { id: 'chili', clue: 'Find the chili oil.' }
];
const SLOTS = [[-52, -3], [-31, -16], [-7, -19], [17, -16], [41, -11], [57, 4], [-40, 9], [-15, 2], [9, 7], [33, 13]];
const PLATE = [[-34, -4], [-12, -10], [12, -9], [34, -3], [0, 6]];
let S = 1, VW = 0, VH = 0, L = null, SPR = null, active = false;
const fresh = () => ({ phase: 'look', fi: 0, idle: 0, pop: {}, order: 0, arrive: 0, dump: [], line: null, fly: 0, taps: 0, shots: [], act: { j: null, f: null }, queue: 0, fwait: .8, face: { j: { f: 'smile', t: 0 }, f: { f: 'smile', t: 0 } }, slurp: 0, ns: 0, slurping: false, wait: 0, cool: 0 });
let D = fresh();
const parts = [], says = [], moth = { x: 60, y: 200 };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ell = (g, x, y, rx, ry, a0 = 0, a1 = TAU) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0, a1); };

/* ------------------------------------------------------------------ the room */
function plan(VW, VH) {
  const wide = VW >= 760, cxm = VW / 2, ty = VH - 400, frx = cxm - 68, ftop = ty - (wide ? 146 : 236), half = wide ? 285 : cxm - 96, po = wide ? 172 : 70;
  return { wide, cxm, ty, tl: cxm - half, tr: cxm + half, jx: cxm - half - (wide ? 58 : 48), fx: cxm + half + (wide ? 58 : 48), hy: ty - 58, seat: ty + 96,
    ps: wide ? .85 : .64, ds: wide ? .88 : .72, br: wide ? 90 : 82, nr: wide ? 64 : 52,
    fridge: { x: frx, w: 136, top: ftop }, cat: { x: frx + 40, y: ftop }, tree: { x: frx + 104, y: ftop },
    sign: { x: wide ? cxm + 360 : VW - 62, y: wide ? ty - 200 : ty - 300 }, name: { x: wide ? cxm - 250 : 96, y: wide ? 110 : 134 },
    lanterns: wide ? [[cxm - 430, 110], [cxm + 210, 84], [cxm + 500, 130]] : [[VW - 168, 70], [VW * .9, 96]],
    pj: { x: cxm - po, y: ty + 70 }, pf: { x: cxm + po, y: ty + 70 }, noodle: { x: cxm, y: ty + (wide ? 120 : 150) }, bowl: { x: cxm, y: ty + 262 },
    vinegar: wide ? { x: cxm + 200, y: ty + 300 } : { x: cxm - 80, y: ty + 388 }, chili: wide ? { x: cxm + 170, y: ty + 384 } : { x: cxm + 74, y: ty + 390 } };
}
function layout() {
  S = Math.min(G.W / 430, G.H / 720); VW = G.W / S; VH = G.H / S;
  if (R3) { L = L3; SPR = { key: '3d' }; R3.inset = G.W > G.H ? { l: 0, t: 46, r: 0, b: 0 } : { l: 0, t: 104, r: 0, b: 76 }; R3.size(); R3.my.ph = ''; $('dui').style.fontSize = clamp(16 * S, 13, 18) + 'px'; return; }
  L = plan(VW, VH); const ty = L.ty;
  const key = `${Math.round(VW)}x${Math.round(VH)}`, q = clamp(S * G.DPR, 1, 2.5); if (!SPR || SPR.key !== key) SPR = { key, room: G.spr(VW, VH, drawRoom, q), table: G.spr(VW, VH - ty + 10, drawTable, q) };
  $('dui').style.fontSize = clamp(16 * S, 13, 18) + 'px';
}
function drawRoom(g, w, h) {
  const r = R(888), ty = L.ty, cxm = L.cxm;
  /* wood-panelled wall */
  g.fillStyle = '#c98a45'; g.fillRect(0, 0, w, ty + 12);
  for (let i = 0; i < w * .5; i++) dab(g, r() * w, r() * ty, 8 + r() * 26, 30 + r() * 90, (r() - .5) * .08, r() < .5 ? '#d9a05a' : '#b3742f', .16);
  g.globalAlpha = 1; g.lineCap = 'round';
  for (let i = 0; i < w * 1.3; i++) { const x = r() * w, y = r() * ty, l = 40 + r() * 170; g.strokeStyle = r() < .55 ? 'rgba(140,82,30,.3)' : 'rgba(240,188,112,.3)'; g.lineWidth = .7 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (r() - .5) * 16, y + l * .3, x + (r() - .5) * 16, y + l * .7, x + (r() - .5) * 8, y + l); g.stroke(); }
  for (let x = 60 + r() * 60; x < w; x += 150 + r() * 80) { const y = 80 + r() * Math.max(10, ty - 240); g.strokeStyle = 'rgba(130,74,26,.3)'; g.lineWidth = 1.3; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x - k * 7, y + 150); g.bezierCurveTo(x - k * 7, y + 60 - k * 12, x + k * 7, y + 60 - k * 12, x + k * 7, y + 150); g.stroke(); } }
  for (let x = 86; x < w; x += 172) { g.fillStyle = 'rgba(96,52,16,.4)'; g.fillRect(x, 0, 1.6, ty); g.fillStyle = 'rgba(255,214,150,.22)'; g.fillRect(x + 1.6, 0, 1.4, ty); }
  let gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,236,190,0)'); gr.addColorStop(.3, 'rgba(255,236,190,.12)'); gr.addColorStop(.42, 'rgba(255,236,190,0)'); gr.addColorStop(.72, 'rgba(255,236,190,.1)'); gr.addColorStop(.84, 'rgba(255,236,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, ty);
  g.fillStyle = '#b3742f'; g.fillRect(0, ty - 128, w, 18); g.fillStyle = 'rgba(255,220,160,.5)'; g.fillRect(0, ty - 128, w, 2.4); g.fillStyle = 'rgba(80,40,10,.3)'; g.fillRect(0, ty - 110, w, 3); g.fillStyle = '#d9b25c'; g.fillRect(0, ty - 121, w, 3);
  /* drop ceiling with a strip light */
  g.fillStyle = '#ece6d6'; g.fillRect(0, 0, w, 52); g.strokeStyle = 'rgba(120,110,90,.3)'; g.lineWidth = 1; for (let x = (cxm % 86) - 86; x < w; x += 86) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 52); g.stroke(); }
  g.beginPath(); g.moveTo(0, 26); g.lineTo(w, 26); g.stroke(); g.fillStyle = 'rgba(70,40,20,.3)'; g.fillRect(0, 52, w, 4);
  g.fillStyle = '#fffdf0'; rr(g, cxm - 122, 4, 158, 20, 3); g.fill();
  gr = g.createLinearGradient(0, 52, 0, 300); gr.addColorStop(0, 'rgba(255,244,210,.22)'); gr.addColorStop(1, 'rgba(255,244,210,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(cxm - 150, 52); g.lineTo(cxm + 70, 52); g.lineTo(cxm + 220, 300); g.lineTo(cxm - 300, 300); g.fill();
  /* the drinks fridge the lucky cat sits on */
  const f = L.fridge, rows = L.wide ? 2 : 3; g.fillStyle = 'rgba(50,25,10,.3)'; g.fillRect(f.x + 6, f.top + 6, f.w, ty - f.top);
  g.fillStyle = '#1c1b20'; rr(g, f.x, f.top, f.w, ty - f.top + 20, 5); g.fill(); g.fillStyle = '#34353c'; g.fillRect(f.x, f.top, f.w, 5);
  g.fillStyle = '#f4f1e6'; rr(g, f.x + 10, f.top + 22, f.w - 20, rows * 46 + 12, 3); g.fill();
  const drinks = ['#e2572c', '#3f8f4a', '#d9a03c', '#3f6fa8', '#c7301c', '#6fa83f', '#e9c15a', '#8a5a34'];
  for (let i = 0; i < rows * 4; i++) { const bx = f.x + 20 + (i % 4) * 27, by = f.top + 34 + ((i / 4) | 0) * 46; g.fillStyle = drinks[i % 8]; rr(g, bx, by + 8, 13, 26, 3); g.fill(); g.fillRect(bx + 4, by, 5, 9); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(bx + 2, by + 16, 9, 6); }
  g.fillStyle = '#6e6f78'; g.fillRect(f.x + f.w - 9, f.top + 30, 3, rows * 40);
  /* tiled floor */
  g.fillStyle = '#d3ccb6'; g.fillRect(0, ty, w, h - ty);
  for (let i = 0; i < w * .5; i++) dab(g, r() * w, ty + r() * (h - ty), 20 + r() * 50, 6 + r() * 12, 0, r() < .5 ? '#e0dac6' : '#bfb8a2', .25);
  g.globalAlpha = 1; g.strokeStyle = 'rgba(110,100,80,.35)'; g.lineWidth = 1.2; for (let y = ty + 44; y < h; y += 58) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = (cxm % 58) - 58; x < w; x += 58) { g.beginPath(); g.moveTo(x, ty); g.lineTo(x, h); g.stroke(); }
  g.fillStyle = '#8f5a2a'; g.fillRect(0, ty - 6, w, 12); g.fillStyle = 'rgba(255,220,160,.35)'; g.fillRect(0, ty - 6, w, 2); g.fillStyle = 'rgba(50,25,10,.25)'; g.fillRect(0, ty + 6, w, 4);
}
function drawTable(g, w, h) {
  const r = R(889), tl = L.tl, tr = L.tr, cxm = L.cxm, y0 = 10;
  g.fillStyle = 'rgba(50,30,14,.22)'; rr(g, tl - 12, y0 + 10, tr - tl + 24, h + 20, 16); g.fill();
  g.save(); rr(g, tl, y0 - 4, tr - tl, h + 40, 12); g.clip();
  let gr = g.createLinearGradient(0, y0, 0, h); gr.addColorStop(0, '#ece4cb'); gr.addColorStop(1, '#f6f0dc'); g.fillStyle = gr; g.fillRect(tl, 0, tr - tl, h);
  g.strokeStyle = 'rgba(200,174,84,.5)'; g.lineWidth = 5; for (let y = y0 + 14; y < h + 20; y += 27) { g.beginPath(); for (let x = tl - 10; x <= tr + 10; x += 10) g.lineTo(x, y + Math.sin(x * .09 + y * .4) * 5); g.stroke(); }
  for (let i = 0; i < (tr - tl) * h / 9000; i++) {
    const x = tl + r() * (tr - tl), y = y0 + 16 + r() * (h - 30), col = r() < .6 ? '#9a5a8a' : '#cf93ae';
    g.strokeStyle = 'rgba(80,66,74,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 20, y + 12); g.quadraticCurveTo(x - 6, y + 2, x + 16, y - 8); g.moveTo(x - 4, y + 2); g.lineTo(x + 6, y + 14); g.stroke();
    for (let k = 0; k < 4; k++) dab(g, x - 18 + k * 10 + r() * 4, y + 9 - k * 5 + r() * 4, 4, 2, r() * 3, '#5d4f58', .8);
    for (const [fx, fy, fs] of [[0, 0, 1], [18, -10, .7], [-14, 10, .6]]) { for (let p = 0; p < 5; p++) dab(g, x + fx + Math.cos(p * 1.26) * 5 * fs, y + fy + Math.sin(p * 1.26) * 5 * fs, 4.6 * fs, 3.4 * fs, p, col, .9); dab(g, x + fx, y + fy, 2 * fs, 2 * fs, 0, '#f4e0a0', 1); }
    g.globalAlpha = 1;
  }
  gr = g.createLinearGradient(0, y0, 0, y0 + 30); gr.addColorStop(0, 'rgba(70,40,20,.25)'); gr.addColorStop(1, 'rgba(70,40,20,0)'); g.fillStyle = gr; g.fillRect(tl, y0, tr - tl, 30);
  for (const [x0, x1] of [[tl, tl + 12], [tr, tr - 12]]) { gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(110,90,50,.3)'); gr.addColorStop(1, 'rgba(110,90,50,0)'); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, 12, h); }
  g.restore();
  if (!L.wide) return;
  /* water pitcher and cups; chopsticks in their green sleeves */
  const px = cxm - 200, py = y0 + 350;
  g.fillStyle = 'rgba(60,40,20,.2)'; ell(g, px + 4, py + 2, 44, 9); g.fill();
  g.fillStyle = 'rgba(120,170,220,.5)'; g.beginPath(); g.moveTo(px - 36, py - 104); g.lineTo(px - 32, py); g.lineTo(px + 32, py); g.lineTo(px + 36, py - 104); g.closePath(); g.fill(); g.fillStyle = 'rgba(190,220,245,.55)'; g.fillRect(px - 34, py - 70, 68, 68);
  g.strokeStyle = 'rgba(235,245,255,.9)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px - 36, py - 104); g.lineTo(px - 32, py); g.lineTo(px + 32, py); g.lineTo(px + 36, py - 104); g.stroke(); g.fillStyle = '#5f9fd8'; rr(g, px - 40, py - 114, 80, 12, 4); g.fill();
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(px - 92, py + 20 - i * 7 - 44); g.lineTo(px - 88, py + 20 - i * 7); g.lineTo(px - 56, py + 20 - i * 7); g.lineTo(px - 52, py + 20 - i * 7 - 44); g.closePath(); g.fill(); g.stroke(); }
  for (const [dx, dy, a] of [[0, 0, -.1], [10, 11, -.04]]) { g.save(); g.translate(cxm - 70 + dx, y0 + 366 + dy); g.rotate(a); g.fillStyle = '#f7f4ea'; rr(g, 0, 0, 110, 12, 2); g.fill(); g.fillStyle = '#4f9a54'; g.fillRect(0, 0, 40, 12); g.fillStyle = '#f7f4ea'; for (let k = 0; k < 3; k++) g.fillRect(7 + k * 10, 3, 5.5, 6); g.fillStyle = '#e6cf9c'; g.fillRect(108, 2.5, 24, 3); g.fillRect(108, 7, 24, 3); g.restore(); }
}

/* ------------------------------------------------------------------ things that move */
function lantern(g, x, len, t, k) {
  const a = Math.sin(t * 1.1 + x) * (.03 + .16 * k) * (G.RM ? .2 : 1);
  g.save(); g.translate(x, 52); g.rotate(a); g.strokeStyle = '#7a1c14'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len - 26); g.stroke(); g.translate(0, len);
  const gr = g.createRadialGradient(-6, -6, 2, 0, 0, 30); gr.addColorStop(0, '#f0624a'); gr.addColorStop(1, '#b3211a'); g.fillStyle = gr; ell(g, 0, 0, 27, 24); g.fill();
  g.strokeStyle = 'rgba(120,20,12,.5)'; g.lineWidth = 1; for (const rx of [9, 19]) { ell(g, 0, 0, rx, 24); g.stroke(); }
  g.fillStyle = '#e2b53c'; rr(g, -11, -29, 22, 7, 2); g.fill(); rr(g, -11, 22, 22, 7, 2); g.fill();
  g.strokeStyle = '#c7301c'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 29); g.lineTo(0, 40); g.stroke(); g.fillStyle = '#e2b53c'; g.beginPath(); g.arc(0, 43, 3.4, 0, TAU); g.fill();
  g.strokeStyle = '#c7301c'; g.lineWidth = 1.2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 1.6, 46); g.lineTo(i * 2.6, 66); g.stroke(); }
  g.restore();
}
function cat(g, x, y, t, k) {
  g.save(); g.translate(x, y);
  const gold = g.createLinearGradient(-26, 0, 26, 0); gold.addColorStop(0, '#f2cf62'); gold.addColorStop(1, '#c99a2c');
  g.fillStyle = gold; ell(g, 0, -24, 25, 26); g.fill(); g.fillStyle = '#fbf3df'; ell(g, 0, -18, 14, 17); g.fill();
  g.save(); g.translate(-20, -44); g.rotate(-.3 + Math.sin(t * (2.2 + k * 9)) * (.28 + .2 * k) * (G.RM ? .3 : 1)); g.fillStyle = gold; rr(g, -8, -34, 16, 38, 8); g.fill(); g.fillStyle = '#fbf3df'; ell(g, 0, -28, 6.5, 5.5); g.fill(); g.restore();
  g.fillStyle = gold; ell(g, 0, -60, 23, 20); g.fill();
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 20, -70); g.lineTo(d * 17, -88); g.lineTo(d * 5, -76); g.fill(); g.fillStyle = '#c7301c'; g.beginPath(); g.moveTo(d * 17, -72); g.lineTo(d * 15.5, -82); g.lineTo(d * 9, -75); g.fill(); g.fillStyle = gold; }
  g.fillStyle = '#fbf3df'; ell(g, 0, -55, 14, 11); g.fill();
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 9, -62, 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.moveTo(d * 12, -54); g.lineTo(d * 24, -56); g.moveTo(d * 12, -51); g.lineTo(d * 23, -49); g.stroke(); }
  g.fillStyle = '#d9534a'; g.beginPath(); g.arc(0, -56, 2, 0, TAU); g.fill(); g.beginPath(); g.arc(0, -52, 3.4, 0, Math.PI); g.stroke();
  g.fillStyle = '#c7301c'; rr(g, -16, -45, 32, 6, 3); g.fill(); g.fillStyle = '#f2cf62'; g.beginPath(); g.arc(0, -38, 4.4, 0, TAU); g.fill();
  g.fillStyle = '#e2b53c'; rr(g, 6, -34, 18, 30, 6); g.fill(); g.strokeStyle = '#9a7420'; g.lineWidth = 1; rr(g, 9, -30, 12, 22, 3); g.stroke();
  g.fillStyle = gold; ell(g, -12, -2, 9, 5); g.fill(); ell(g, 12, -2, 9, 5); g.fill();
  g.restore();
}
function tree(g, x, y, t, k) {
  g.fillStyle = '#7a4a2a'; rr(g, x - 9, y - 12, 18, 12, 2); g.fill();
  for (let i = 0; i < 4; i++) { const w = 30 - i * 6, yy = y - 12 - i * 19; g.fillStyle = i % 2 ? '#2f6a3c' : '#255a34'; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x, yy - 30); g.lineTo(x + w, yy); g.closePath(); g.fill(); }
  const r = R(14), cols = ['255,90,80', '90,170,255', '255,210,90', '120,230,130', '255,140,220'];
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) { const row = r() * 4 | 0, w = (30 - row * 6) * (r() - .5) * 1.5, yy = y - 16 - row * 19 - r() * 14, tw = G.RM ? .7 : .5 + .5 * Math.sin(t * (2 + k * 12) + i * 2.4); glow(g, x + w, yy, 7 + k * 6, cols[i % 5], (.5 + .5 * k) * tw); g.fillStyle = `rgba(${cols[i % 5]},${.6 + .4 * tw})`; g.fillRect(x + w - 1.2, yy - 1.2, 2.4, 2.4); }
  g.globalCompositeOperation = 'source-over';
}
function sign(g, x, y, k, t) {
  g.save(); g.translate(x, y); g.rotate(.05 + Math.sin(t * 30) * .05 * k);
  g.fillStyle = 'rgba(60,30,10,.25)'; g.fillRect(-49, -31, 102, 66); g.fillStyle = '#c5e6da'; g.fillRect(-52, -34, 102, 66);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-20, -40, 38, 11);
  g.fillStyle = '#243a44'; g.font = `800 19px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CASH', -1, -10); g.fillText('ONLY', -1, 13);
  g.restore();
}
function nameBoard(g, x, y) {
  g.fillStyle = 'rgba(60,30,10,.3)'; rr(g, x - 83, y - 19, 170, 44, 6); g.fill(); g.fillStyle = '#a8231c'; rr(g, x - 86, y - 22, 172, 44, 6); g.fill();
  g.strokeStyle = '#e9c15a'; g.lineWidth = 1.6; rr(g, x - 81, y - 17, 162, 34, 4); g.stroke();
  g.fillStyle = '#fbf3df'; g.font = `800 15px ${UI}`; g.textBaseline = 'middle'; g.textAlign = 'left';
  const text = 'SPICY VILLAGE'; let w = 0; for (const ch of text) w += g.measureText(ch).width + 1.8; let lx = x - w / 2 + .9; for (const ch of text) { g.fillText(ch, lx, y + .5); lx += g.measureText(ch).width + 1.8; }
}
function bowl(g, x, y, rx) {
  const ry = rx * .46;
  g.fillStyle = 'rgba(60,40,20,.25)'; ell(g, x + 5, y + ry * 1.5, rx * .86, ry * .5); g.fill();
  g.fillStyle = '#17161a'; g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx, y + ry * 1.4, x - rx * .5, y + ry * 1.9, x - rx * .34, y + ry * 1.9); g.lineTo(x + rx * .34, y + ry * 1.9); g.bezierCurveTo(x + rx * .5, y + ry * 1.9, x + rx, y + ry * 1.4, x + rx, y); g.closePath(); g.fill();
  g.fillStyle = '#26252b'; ell(g, x, y, rx, ry); g.fill(); g.fillStyle = '#0f0f12'; ell(g, x, y + 2, rx - 6, ry - 4); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.6; ell(g, x, y, rx - 2, ry - 1.4, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
}
function plate(g, p) {
  g.save(); g.translate(p.x, p.y); g.scale(L.ps, L.ps);
  g.fillStyle = 'rgba(60,40,20,.2)'; ell(g, 3, 4, 76, 27); g.fill(); g.fillStyle = '#fdfbf4'; ell(g, 0, 0, 76, 27); g.fill();
  g.strokeStyle = 'rgba(160,150,130,.4)'; g.lineWidth = 1.2; ell(g, 0, 0, 58, 19); g.stroke(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 61, Math.sin(a) * 20.5); g.lineTo(Math.cos(a) * 73, Math.sin(a) * 25.5); g.stroke(); }
  g.restore();
}
function dumpling(g, x, y, rot, vin, chi, top, sc = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  const body = () => { g.beginPath(); g.moveTo(-20, 3); g.bezierCurveTo(-18, -14, 18, -14, 20, 3); g.bezierCurveTo(12, 11, -12, 11, -20, 3); g.closePath(); };
  const gr = g.createLinearGradient(0, -12, 0, 10); gr.addColorStop(0, '#fbf2dc'); gr.addColorStop(1, '#e2cfa6'); g.fillStyle = gr; body(); g.fill();
  g.strokeStyle = 'rgba(150,120,70,.55)'; g.lineWidth = 1.1; g.lineCap = 'round'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 5, -9 + Math.abs(i) * 1.2); g.lineTo(i * 5.6, -3 + Math.abs(i)); g.stroke(); }
  if (vin > 0 || chi > 0) {
    g.save(); body(); g.clip();
    if (vin > 0) { g.strokeStyle = `rgba(42,24,18,${.75 * vin})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-18, -2); g.bezierCurveTo(-8, -8, -4, 6, 4, -3); g.bezierCurveTo(9, -8, 13, 5, 19, 0); g.stroke(); g.fillStyle = `rgba(42,24,18,${.35 * vin})`; g.fillRect(-22, 3, 44, 10); }
    if (chi > 0) { g.fillStyle = `rgba(200,52,24,${.5 * chi})`; ell(g, 2, 0, 15, 6); g.fill(); for (const [fx, fy] of [[-11, -3], [-4, 2], [3, -4], [9, 1], [14, -2], [-14, 3], [0, -1]]) { g.fillStyle = `rgba(${fx % 2 ? '122,26,14' : '226,96,36'},${chi})`; g.fillRect(fx, fy, 2.4, 1.8); } }
    g.restore();
  }
  if (top) { for (const [fx, fy, c] of [[-8, -4, '#8e3a1c'], [3, -6, '#a8461e'], [10, -2, '#7a2a14'], [-2, -1, '#4f9a44'], [6, -8, '#6fb04e'], [-11, -7, '#4f9a44']]) { g.fillStyle = c; g.fillRect(fx, fy, 3.4, 2.6); } }
  g.restore();
}
function person(g, who, t, bare) {
  const k = WHO[who], d = who === 'j' ? 1 : -1, x = who === 'j' ? L.jx : L.fx, hy = L.hy, seat = L.seat, fl = seat + 84, f = D.face[who].f, blink = !G.RM && ((t + (who === 'j' ? 1.3 : 0)) % 3.7) < .12, wv = k.wave ? 1 : 0;
  g.save(); g.translate(x, 0); g.scale(d, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  /* chair */
  if (!bare) { g.fillStyle = '#74281e'; rr(g, -57, hy + 34, 11, fl - hy - 34, 4); g.fill(); rr(g, 26, seat + 6, 9, fl - seat - 6, 3); g.fill();
  g.fillStyle = '#8a2d22'; rr(g, -60, seat, 98, 12, 5); g.fill(); rr(g, -60, hy + 28, 15, 74, 6); g.fill(); g.fillStyle = 'rgba(255,190,150,.2)'; g.fillRect(-58, seat + 1, 94, 2); }
  /* shin and shoe, mostly under the table */
  g.fillStyle = k.pants; rr(g, 44, seat - 14, 22, fl - seat + 6, 9); g.fill(); g.fillStyle = k.shoe; rr(g, 42, fl - 10, 38, 12, 6); g.fill();
  g.fillStyle = k.pants; rr(g, -22, seat - 26, 90, 28, 14); g.fill();
  /* sweater */
  const sw = g.createLinearGradient(-30, 0, 28, 0); const jt = who === 'j' && G.janaTop(); sw.addColorStop(0, jt ? jt.dark : k.top[1]); sw.addColorStop(1, jt ? jt.top : k.top[0]); g.fillStyle = sw;
  g.beginPath(); g.moveTo(-26, seat + 2); g.quadraticCurveTo(-34, hy + 90, -24, hy + 52); g.quadraticCurveTo(-14, hy + 36, 4, hy + 38); g.quadraticCurveTo(24, hy + 44, 26, hy + 74); g.quadraticCurveTo(28, seat - 30, 22, seat + 2); g.closePath(); g.fill();
  if (who === 'j') { g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-18 + i * 12, hy + 60); g.lineTo(-22 + i * 12, seat - 6); g.stroke(); } }
  g.fillStyle = G.people[who].skin; g.fillRect(-4, hy + 22, 15, 22); g.fillStyle = k.collar; ell(g, 3, hy + 41, 15, 6); g.fill();
  if (who === 'j') { g.strokeStyle = '#e9c15a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, hy + 36); g.quadraticCurveTo(8, hy + 46, 14, hy + 38); g.stroke(); }
  G.head(g, who, { x: 4, y: hy - 6, r: 32, len: 124, hang: .02, curl: .2, expr: f === 'laugh' ? 'joy' : f === 'yum' ? 'yum' : 'smile', blink, t });
  g.restore();
}
/* where each of them is holding her chopsticks, and what is on them */
function tip(who, t) {
  const d = who === 'j' ? 1 : -1, x = who === 'j' ? L.jx : L.fx, pl = who === 'j' ? L.pj : L.pf, rest = [pl.x - d * 8, pl.y - 36], mouth = (R3 && R3.my.mouth && R3.my.mouth[who]) || [x + d * 30, L.hy + 20], a = D.act[who];
  if (D.phase === 'noodles' && D.slurping && D.ns >= 1) { const u = G.RM ? .5 : .5 + .5 * Math.sin(t * 4.2 + (who === 'f' ? 1.6 : 0)), from = [pl.x - d * 6, pl.y - 10]; return { p: [lerp(from[0], mouth[0], u), lerp(from[1], mouth[1], u)], carry: 'noodles', up: u, d, x }; }
  if (!a) return { p: rest, carry: null, up: 0, d, x };
  const dd = D.dump[a.i], from = [pl.x + dd.px, pl.y + dd.py - 6]; let p, carry = null, up = 0;
  if (a.t < .22) { const k = sm(a.t, 0, .22); p = [lerp(rest[0], from[0], k), lerp(rest[1], from[1], k)]; }
  else if (a.t < .75) { up = sm(a.t, .27, .75); p = [lerp(from[0], mouth[0], up), lerp(from[1], mouth[1], up)]; carry = a.i; }
  else { up = 1 - sm(a.t, .75, 1); p = [lerp(rest[0], mouth[0], up), lerp(rest[1], mouth[1], up)]; }
  return { p, carry, up, d, x };
}
function sticks(g, x, y, fx, fy) { g.lineCap = 'round'; for (const o of [-3.2, 3.2]) { g.strokeStyle = '#b89a62'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(fx + o * 2, fy); g.lineTo(x + o * .5, y); g.stroke(); g.strokeStyle = '#ecd8a8'; g.lineWidth = 3; g.stroke(); } }
function arm(g, who, t, bare) {
  const k = WHO[who], T = tip(who, t), d = T.d, up = T.up, hx = T.p[0] + lerp(-d * 22, d * 8, up), hyy = T.p[1] + lerp(-26, 22, up), sx = T.x + d * 6, sy = L.hy + 62;
  if (T.carry === 'noodles') { g.lineCap = 'round'; const len = 30 * (1 - up * .8) + 4; for (let i = 0; i < 5; i++) { const o = (i - 2) * 2.6; for (const pass of [0, 1]) { g.strokeStyle = pass ? '#f3dea0' : '#b9944a'; g.lineWidth = pass ? 2.4 : 4; g.beginPath(); g.moveTo(T.p[0] + o * .4, T.p[1]); g.quadraticCurveTo(T.p[0] + o + Math.sin(t * 9 + i) * 3, T.p[1] + len * .6, T.p[0] + o * 1.4 + Math.sin(t * 7 + i * 2) * 2, T.p[1] + len); g.stroke(); } } }
  g.lineCap = 'round'; g.strokeStyle = k.top[0]; g.lineWidth = 20; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + hx) / 2 - d * 6, Math.max(sy, hyy) + 34, hx, hyy); g.stroke();
  sticks(g, T.p[0], T.p[1], hx + (hx - T.p[0]) * .5, hyy + (hyy - T.p[1]) * .5);
  if (typeof T.carry === 'number' && !bare) { const dd = D.dump[T.carry]; dumpling(g, T.p[0], T.p[1] + 3, dd.rot, dd.vin, dd.chi, true, L.ds + .08); }
  g.fillStyle = G.people[who].skin; g.beginPath(); g.arc(hx, hyy, 10, 0, TAU); g.fill();
}

/* a small heap of noodles: each of them gets her own half on her plate */
function pile(g, x, y, k) {
  if (k <= .03) return; const r = R(51); g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const a = r() * TAU, d = Math.sqrt(r()), x0 = x + Math.cos(a) * d * 26 * k, y0 = y + Math.sin(a) * d * 9 * k, a2 = r() * TAU, l = 14 * k + 4; for (const pass of [0, 1]) { g.strokeStyle = pass ? '#f3dea0' : '#b9944a'; g.lineWidth = pass ? 2.4 : 4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a2 + 1) * l * .6, y0 + Math.sin(a2 + 1) * l * .3 - 3, x0 + Math.cos(a2) * l, y0 + Math.sin(a2) * l * .4); g.stroke(); } }
  for (let i = 0; i < 5; i++) { const a = r() * TAU, d = Math.sqrt(r()) * k; g.fillStyle = '#dcf0b4'; ell(g, x + Math.cos(a) * d * 22, y - 2 + Math.sin(a) * d * 7, 3, 2); g.fill(); g.strokeStyle = '#4f8f38'; g.lineWidth = 1.5; g.stroke(); }
}

/* ------------------------------------------------------------------ play */
function say(text, x, y, col = INK, at3) { if (R3) { const q = R3.say(R3.world(at3 || [0, 13, 4.5]), text, 2.4); if (col !== INK) q.el.style.color = col; return; } says.push({ text, x: clamp(x, 100, VW - 100), y, life: 2.4, col }); }
function burst(x, y, cols, n) { if (G.RM || R3) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * 110; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .7, c: cols[Math.random() * cols.length | 0], s: 1.5 + Math.random() * 2.2 }); } }
function face(who, f, d = 1.3) { D.face[who].f = f; D.face[who].t = d; }
const mine = who => D.dump.filter(d => d.owner === who && d.state === 'plate');
function setStep() {
  const p = D.phase;
  $('dstep').textContent = p === 'look' ? FIND[D.fi].clue : p === 'order' ? 'The usual: scallion dumplings and scallion noodles.'
    : p === 'split' ? 'Ten dumplings, half and half. Draw one line across the bowl with five on each side.' : p === 'fly' ? 'Five each, in one go.'
    : p === 'sauce' ? 'Sauce goes straight on. Tap the black vinegar and the chili oil.' : p === 'eat' ? `Tap your dumplings to eat them. ${mine('j').length + (D.act.j ? 1 : 0)} left.`
    : p === 'noodles' ? 'Now the scallion noodles, half each. Hold your plate to eat.' : 'All gone.';
  $('dnext').hidden = !(p === 'sauce' && D.taps >= 2);
}
function spot(id) {
  if (id === 'cat') return [L.cat.x, L.cat.y - 44, 34, 50]; if (id === 'tree') return [L.tree.x, L.tree.y - 46, 34, 52];
  if (id === 'lantern') return [L.lanterns[0][0], 52 + L.lanterns[0][1], 36, 44]; if (id === 'sign') return [L.sign.x, L.sign.y, 58, 40];
  if (id === 'vinegar') return [L.vinegar.x, L.vinegar.y - 44, 30, 54]; return [L.chili.x, L.chili.y - 28, 34, 38];
}
function found() {
  const id = FIND[D.fi].id, [x, y] = spot(id); D.pop[id] = 1; D.idle = 0; burst(x, y, ['#fff6da', '#ffd27a', '#f7a8c4'], 16); if (R3) found3(id);
  tone(988, .14, 'sine', .07); tone(1319, .3, 'sine', .06, .09); if (id === 'cat') tone(2637, .5, 'sine', .04, .2);
  if (++D.fi >= FIND.length) { D.phase = 'order'; D.order = 0; face('j', 'yum', 2); face('f', 'yum', 2); }
  setStep();
}
/* how many dumplings fall on each side of the line she is drawing */
function sides(l) { let a = 0, b = 0; for (const d of D.dump) { const c = (l.x1 - l.x0) * (L.bowl.y + d.sy - l.y0) - (l.y1 - l.y0) * (L.bowl.x + d.sx - l.x0); d.side = c > 0; if (c > 0) a++; else b++; } return [a, b]; }
function split(l) {
  const [a, b] = sides(l);
  if (a !== 5) { say(`That's ${Math.max(a, b)} and ${Math.min(a, b)}. Half and half.`, L.bowl.x, L.bowl.y - 76, MISS, [0, 12.4, 7.3]); tone(300, .08, 'triangle', .05); return; }
  const cxs = s => D.dump.filter(d => d.side === s).reduce((n, d) => n + d.sx - d.sy * .3, 0), jSide = cxs(true) < cxs(false);
  let nj = 0, nf = 0; for (const d of D.dump) { d.owner = d.side === jSide ? 'j' : 'f'; const s = PLATE[d.owner === 'j' ? nj++ : nf++]; d.px = s[0] * L.ps; d.py = s[1] * L.ps; d.state = 'fly'; }
  D.phase = 'fly'; D.fly = 0; tone(988, .14, 'sine', .07); tone(1319, .3, 'sine', .06, .09); setStep();
}
function autoSplit() { const l = { x0: L.bowl.x - 100, y0: L.bowl.y - 4, x1: L.bowl.x + 100, y1: L.bowl.y - 4 }; for (let k = 0; k < 40 && sides(l)[0] !== 5; k++) { l.y0 += (k % 2 ? 1 : -1) * k * .8; l.y1 -= (k % 2 ? 1 : -1) * k * .5; } split(l); }
function addSauce(k) {
  if (D.taps >= 6) { say("That's plenty.", L.cxm, L.pj.y - 50, INK, [0, 12.6, 4]); return; }
  D.taps++; const from = k === 'v' ? L.vinegar : L.chili, x0 = from.x - (k === 'v' ? 4 : 0), y0 = from.y - (k === 'v' ? 92 : 50);
  D.shots.push({ k, t: 0, x0, y0, to: 'j' }, { k, t: -.5, x0, y0, to: 'f' }); D.pop[k === 'v' ? 'vinegar' : 'chili'] = 1; if (R3) sauce3(k);
  if (k === 'v') tone(520, .16, 'sine', .05, 0, .5); else tone(300, .08, 'triangle', .05); setStep();
}
function take(who) { const d = mine(who)[0]; if (!d || D.act[who]) return false; d.state = 'lift'; D.act[who] = { i: D.dump.indexOf(d), t: 0, done: false }; return true; }
function finish() { $('ddone').hidden = false; $('dagain').focus(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .5, 'sine', .07, i * .13)); }
function update(dt) {
  const t = G.time, p = D.phase;
  for (const k in D.pop) D.pop[k] = Math.max(0, D.pop[k] - dt * .9);
  for (const w of ['j', 'f']) if (D.face[w].t > 0) { D.face[w].t -= dt; if (D.face[w].t <= 0) D.face[w].f = 'smile'; }
  D.cool -= dt;
  if (p === 'look') D.idle += dt;
  if (p === 'order') { D.order += dt; if (D.order > 2.6) { D.arrive = Math.min(1, D.arrive + dt * 1.6); if (D.arrive >= 1) { D.dump = SLOTS.map(([sx, sy], i) => ({ sx: sx * L.br / 90, sy: sy * L.br / 90, state: 'bowl', owner: null, px: 0, py: 0, vin: 0, chi: 0, rot: (R(i + 3)() - .5) * .9 })); D.phase = 'split'; setStep(); tone(1568, .4, 'sine', .06); } } }
  if (p === 'fly') { D.fly = Math.min(1, D.fly + dt / (G.RM ? .5 : 1.5)); if (D.fly >= 1) { for (const d of D.dump) d.state = 'plate'; D.phase = 'sauce'; face('j', 'yum'); face('f', 'yum'); tone(240, .1, 'sine', .07); setStep(); } }
  for (let i = D.shots.length - 1; i >= 0; i--) { const s = D.shots[i]; s.t += dt / .42; if (s.t >= 1) { D.shots.splice(i, 1); const pl = s.to === 'j' ? L.pj : L.pf; for (const d of D.dump) if (d.owner === s.to) { if (s.k === 'v') d.vin = Math.min(1, d.vin + .4); else d.chi = Math.min(1, d.chi + .4); } burst(pl.x, pl.y, [s.k === 'v' ? '#2a1812' : '#c8341a'], 7); if (R3) splash3(s); tone(240, .08, 'sine', .05, 0, .7); } }
  if (p === 'eat') {
    if (D.queue > 0 && !D.act.j) { if (take('j')) D.queue--; else D.queue = 0; }
    if (!D.act.f) { D.fwait -= dt; if (D.fwait <= 0 && take('f')) D.fwait = .5 + Math.random() * .5; }
    for (const w of ['j', 'f']) { const a = D.act[w]; if (!a) continue; a.t += dt / 1.15;
      if (a.t >= .75 && !a.done) { a.done = true; D.dump[a.i].state = 'eaten'; face(w, 'yum', 1.1); tone(w === 'j' ? 330 : 294, .07, 'sine', .07); tone(w === 'j' ? 262 : 233, .09, 'sine', .07, .08); if (w === 'j') { say(['Mmm.', 'So good.', 'One more.', 'Yes.', 'Last one.'][Math.min(4, 4 - mine('j').length)], L.jx + 40, L.hy - 62, INK, [-14.6, 15.4, 1.5]); setStep(); } }
      if (a.t >= 1) D.act[w] = null; }
    if (!D.act.j && !D.act.f && D.dump.every(d => d.state === 'eaten')) { D.phase = 'noodles'; setStep(); }
  }
  if (p === 'noodles' && D.ns < 1) D.ns = Math.min(1, D.ns + dt / 1.2);
  if (p === 'noodles' && D.slurping && D.ns >= 1) { D.slurp = Math.min(1, D.slurp + dt / 3.6); if (!G.RM && Math.random() < dt * 9) tone(300 + D.slurp * 300 + Math.random() * 80, .12, 'sine', .03, 0, 1.6); if (D.slurp >= 1) { D.slurping = false; D.phase = 'done'; D.wait = 1.6; setStep(); face('j', 'yum', 3); face('f', 'laugh', 3); } }
  if (p === 'done' && D.wait > 0) { D.wait -= dt; if (D.wait <= 0) finish(); }
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.life <= 0) parts.splice(i, 1); }
  for (let i = says.length - 1; i >= 0; i--) { const q = says[i]; q.life -= dt; q.y -= 12 * dt; if (q.life <= 0) says.splice(i, 1); }
  moth.x = lerp(moth.x, (L.wide ? L.cxm + 120 : L.cxm - 80) + Math.sin(t * .8) * 12, 1 - Math.exp(-dt * 2)); moth.y = lerp(moth.y, L.ty - (L.wide ? 60 : 30) + Math.sin(t * 2.1) * 10, 1 - Math.exp(-dt * 2));
}
function tag(g, text, x, y, a, col = INK) {
  g.font = `700 14.5px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + 20; g.globalAlpha = a;
  g.fillStyle = 'rgba(40,22,12,.25)'; rr(g, x - w / 2 + 1.5, y - 10.5, w, 25, 12.5); g.fill(); g.fillStyle = PAPER; rr(g, x - w / 2, y - 12.5, w, 25, 12.5); g.fill(); g.fillStyle = col; g.fillText(text, x, y + .5); g.globalAlpha = 1;
}
function slip(g, x, y) {
  const a = sm(D.order, 0, .3) * (1 - sm(D.order, 2.5, 2.9)); g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-.04); g.fillStyle = 'rgba(60,30,10,.25)'; rr(g, -107, -47, 220, 104, 4); g.fill(); g.fillStyle = '#fffdf4'; rr(g, -110, -50, 220, 104, 4); g.fill();
  g.fillStyle = '#a8231c'; g.font = `800 11px ${UI}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('SPICY VILLAGE  ·  TABLE FOR TWO', -94, -28); g.fillStyle = INK; g.font = `600 16px ${UI}`;
  if (D.order > .5) g.fillText('Scallion dumplings', -94, -2); if (D.order > 1.1) g.fillText('Scallion noodles', -94, 22); if (D.order > 1.7) { g.fillStyle = MISS; g.font = `italic 600 18px ${DISPLAY}`; g.fillText('the usual', 10, 44); } g.restore(); g.globalAlpha = 1;
}
function flutter(g, x, y, t, bare) {
  if (!bare) { g.globalCompositeOperation = 'lighter'; glow(g, x, y, 46, '255,214,130', .34 + .08 * Math.sin(t * 6)); g.globalCompositeOperation = 'source-over'; }
  const f = G.RM ? .6 : Math.abs(Math.sin(t * 17)); g.fillStyle = 'rgba(255,246,214,.94)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * (2 + 4.5 * f), y - 2, 1.6 + 5 * f, 5.4, d * .5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + d * (1.5 + 3 * f), y + 4, 1.2 + 3 * f, 3.4, d * -.4, 0, TAU); g.fill(); } g.fillStyle = '#ffd874'; ell(g, x, y, 2.2, 4.6); g.fill();
}
/* ------------------------------------------------------------------ the same room as a stage set (rooms3d.js)
   The model is the place. This adds what the game changes: the two of them (painted as ever, each on her own cut-out at her end of the table,
   in the same plane as her plate so her chopsticks reach it), the dumplings and the noodles as things on the table, the sauce in the air,
   the chopstick she lays across the bowl, and the nudges. The cut-outs are painted from one fixed plan of the room, L3, a twentieth of a unit to the pixel. */
let R3 = null, touched = false;
const U = .05, PX0 = 600, FLOOR = 560, ZP = 1.5, RBM = 3.2, ZS = 1.45, L3 = Object.assign(plan(1200, 780), { pj: { x: 407, y: 421 }, pf: { x: 793, y: 421 } });
const CUT = { x: 173, y: 250, w: 290, h: 314 };                                 /* what of the plan Jana's cut-out shows (her friend's is its mirror image) */
const NUDGE = { cat: [-1.9, 15.9, -16, 3.1], lantern: [-23.5, 24.7, -10, 2.7], tree: [1.95, 16.2, -16, 3], sign: [19.5, 21.9, -18.8, 3.5], vinegar: [5.5, 9.3, 8.9, 3.1], chili: [12.3, 8.2, 9.4, 2.3], bowl: [0, 8.6, 7.3, 4.4], plate: [-9.65, 7.4, 1.5, 3.7] };
function set3() {
  const R = R3, my = R.my, T3 = R.T3, col = c => new T3.Color(c).convertSRGBToLinear(), std = (c, o) => new T3.MeshStandardMaterial(Object.assign({ color: col(c), roughness: .7 }, o));
  const kick = name => { for (const m of R.movers) if (m.hot && m.hot.name === name) m.kick = 1; };
  my.ph = ''; my.l3 = null;
  R.tap = (name, h) => {
    const p = D.phase; if (name === 'leave') { G.go('map'); return; } if (name === 'cat') kick('cat'); if (name === 'chili') R.mover('spoon').kick = 1;
    if (p === 'look' && FIND.some(f => f.id === name)) { if (FIND[D.fi].id === name) { my.hit = h; found(); } else if (D.cool <= 0) { D.cool = 1.2; R.say(h.proxy.getWorldPosition(new T3.Vector3()), 'Not that one.', 1.6); tone(300, .08, 'triangle', .04); } return; }
    if (p === 'sauce') { if (name === 'vinegar') addSauce('v'); else if (name === 'chili') addSauce('c'); return; }
    if (p === 'eat' && name === 'platej' && D.queue < mine('j').length) D.queue++;
  };
  if (my.made) return; my.made = true;
  const add = (geo, mat, parent, shadow) => { const m = new T3.Mesh(geo, mat); m.castShadow = shadow !== false; (parent || R.root).add(m); return m; };
  my.B = R.named.bowl.position.clone(); my.NB = R.named.nbowl.position.clone(); my.PJ = R.at('pj'); my.PF = R.at('pf'); my.v = new T3.Vector3(); my.v2 = new T3.Vector3();
  /* the oilcloth, painted by the same hand as the painted table */
  { const c = document.createElement('canvas'); c.width = 1140; c.height = 536; const g = c.getContext('2d'), keep = L; g.scale(2, 2); g.translate(0, -24); L = { tl: 0, tr: 570, cxm: 285, wide: false }; drawTable(g, 570, 292); L = keep;
    const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; tex.anisotropy = 4; const at = R.at('table'), m = add(new T3.PlaneGeometry(28.5, 13.4).rotateX(-Math.PI / 2), new T3.MeshStandardMaterial({ map: tex, roughness: .86 }), null, false); m.position.set(at.x, at.y + .03, at.z); m.receiveShadow = true; }
  /* the two of them, and the moth by the light */
  const who3 = who => (g, w, h, t) => { const q = w / CUT.w; g.scale(q, q); g.translate(-(who === 'j' ? CUT.x : 1200 - CUT.x - CUT.w), -CUT.y); person(g, who, t, true); arm(g, who, t, true); };
  /* the two of them, modelled, on their chairs at either end of the table; each holds her chopsticks in the hand nearer us */
  my.mouth = null; my.sticks = {}; my.strand = {};
  for (const who of ['j', 'f']) { const d = who === 'j' ? 1 : -1, hand = who === 'j' ? 'R' : 'L', k = WHO[who];
    if (!G.doll) { my[who] = R.actor({ at: [(who === 'j' ? 1 : -1) * (CUT.x + CUT.w / 2 - PX0) * U, (FLOOR - CUT.y - CUT.h) * U, ZP], w: CUT.w * U, h: CUT.h * U, cw: 725, ch: 785, face: false, draw: who3(who) }); continue; }
    const cols = { top: k.top[0], dark: k.top[1], leg: k.pants, shoe: k.shoe, trim: k.top[1] }, P = my[who] = R.person(who, { at: [-d * 16.9, 0, ZP - .2], h: 16.4, state: Object.assign({ sit: 1, seat: 4.15, yaw: d * 1.08, look: [-d * .3, 0], lean: .16, tuck: .5, outfit: 'run', bib: false, reach: {} }, who === 'j' ? { base: cols } : { colors: cols }) });
    P.hand = hand; P.tgt3 = new T3.Vector3(); P.state.reach[hand] = P.tgt3; my.mouth = my.mouth || {};
    const wood = new T3.MeshStandardMaterial({ color: new T3.Color('#ecd8a8').convertSRGBToLinear(), roughness: .6 }), sg = my.sticks[who] = new T3.Group(); for (const o of [-.13, .13]) { const m = new T3.Mesh(new T3.CylinderGeometry(.07, .05, 4.2, 6).rotateX(Math.PI / 2).translate(o, 0, 1.1), wood); m.castShadow = true; m.rotation.y = -o * .5; sg.add(m); } R.root.add(sg);
    const ng = my.strand[who] = new T3.Group(), nm = new T3.MeshStandardMaterial({ color: new T3.Color('#f3dea0').convertSRGBToLinear(), roughness: .7 }); for (let i = 0; i < 5; i++) { const m = new T3.Mesh(new T3.CylinderGeometry(.06, .06, 1, 5).translate(0, -.5, 0), nm); m.position.x = (i - 2) * .11; m.position.z = (i % 2) * .08; m.rotation.z = (i - 2) * .05; ng.add(m); } ng.visible = false; R.root.add(ng); }
  my.moth = R.actor({ at: [6, 17, 3], w: 4.9, h: 4.9, cw: 128, ch: 128, shadow: false, turn: 1, draw: (g, w, h, t) => { g.translate(w / 2, h / 2); g.scale(1.3, 1.3); flutter(g, 0, 0, t, true); } }); my.moth.mesh.geometry.translate(0, -2.45, 0);
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    my.mothGlow = new T3.Sprite(new T3.SpriteMaterial({ map: new T3.CanvasTexture(c), color: 0xffd682, blending: T3.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); my.mothGlow.scale.setScalar(4.8); my.mothGlow.renderOrder = 6; R.root.add(my.mothGlow); }
  my.slip = R.actor({ at: [0, 7.4, 6.4], w: 11.6, h: 5.8, cw: 696, ch: 348, shadow: false, turn: 1, draw: (g, w, h) => { g.scale(3, 3); slip(g, 116, 56); } });
  /* ten dumplings: a fat half-moon with its pleated seam on top, scallion showing, and whatever sauce has landed on it */
  const body = new T3.SphereGeometry(1, 14, 10), bp = body.attributes.position; for (let i = 0; i < bp.count; i++) bp.setXYZ(i, bp.getX(i) * .8, Math.max(-.17, bp.getY(i) * .42), bp.getZ(i) * .45); body.computeVertexNormals();
  const seam = new T3.TorusGeometry(.7, .09, 5, 16, Math.PI).scale(1.03, .66, .75), fleck = new T3.BoxGeometry(.13, .05, .09), glaze = new T3.SphereGeometry(1, 10, 6).scale(.52, .09, .27), pool = new T3.CylinderGeometry(.74, .74, .03, 14);
  const seamM = std('#ead7ae'), greens = [std('#4f9a44'), std('#6fb04e'), std('#8e3a1c')], reds = [std('#7a1a0e'), std('#e26024')];
  my.dump = []; for (let i = 0; i < 10; i++) { const g = new T3.Group(), r = G.R(900 + i), X = { g, body: add(body, std('#f7ecd2'), g), vin: -1, chi: -1 }; add(seam, seamM, g); R.root.add(g); g.visible = false;
    for (let k = 0; k < 5; k++) { const a = (k - 2) * .34 + (r() - .5) * .2, m = add(fleck, greens[k % 3], g, false), s = k % 2 ? 1 : -1; m.position.set(Math.sin(a) * .62, Math.cos(a) * .36 + .02, s * (.16 + r() * .08)); m.rotation.set(r(), r() * 3, a); }
    X.glaze = add(glaze, new T3.MeshStandardMaterial({ color: col('#c8341a'), roughness: .3, transparent: true, opacity: 0 }), g, false); X.glaze.position.set(.04, .37, .1); X.glaze.rotation.x = .5; X.glaze.renderOrder = 4;
    X.flakes = []; for (let k = 0; k < 5; k++) { const m = add(fleck, reds[k % 2], g, false); m.position.set((r() - .5) * .8, .36 + r() * .05, .08 + r() * .22); m.rotation.set(r(), r() * 3, r()); m.scale.setScalar(.75); X.flakes.push(m); }
    X.pool = add(pool, new T3.MeshStandardMaterial({ color: col('#2a1812'), roughness: .25, transparent: true, opacity: 0 }), g, false); X.pool.position.y = -.15; X.pool.renderOrder = 3; my.dump.push(X); }
  /* noodles: one nest in the bowl and a small one for each plate */
  const noodle = std('#f0d998', { roughness: .55 }), ring = new T3.CylinderGeometry(.13, .13, .08, 7), sc1 = std('#dcf0b4'), sc2 = std('#4f8f38');
  const nest = (seed, rad) => { const g = new T3.Group(), r = G.R(seed); for (let i = 0; i < 12; i++) { const pts = []; let a = r() * TAU; for (let k = 0; k < 6; k++) { const d = .25 + r() * .75; pts.push(new T3.Vector3(Math.cos(a) * d * rad, .1 + (1 - d) * rad * .34 + r() * .16, Math.sin(a) * d * rad)); a += .8 + r() * 1.3; } add(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 18, rad * .058, 4, false), noodle, g); }
    for (let i = 0; i < 6; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .7, m = add(ring, i % 2 ? sc1 : sc2, g, false); m.position.set(Math.cos(a) * d * rad, .2 + (1 - d) * rad * .36, Math.sin(a) * d * rad); m.rotation.set(r() - .5, 0, r() - .5); } R.root.add(g); g.visible = false; return g; };
  my.nn = nest(51, 1.75); my.pile = { j: nest(52, 1.35), f: nest(53, 1.35) };
  /* sauce in the air; the chopstick laid across the bowl with a count on each side of it; the nudges; how far through the noodles she is */
  my.shots = []; for (let i = 0; i < 8; i++) { const g = new T3.Group(); for (const [x, y, s] of [[0, 0, .26], [.26, -.3, .14], [-.3, -.44, .11]]) add(new T3.SphereGeometry(s, 8, 6), std('#2a1812', { roughness: .25 }), g, false).position.set(x, y, 0); R.root.add(g); g.visible = false; my.shots.push(g); }
  my.stick = add(new T3.CylinderGeometry(.11, .08, 1, 7), new T3.MeshBasicMaterial({ color: 0xecd8a8, depthTest: false, transparent: true, toneMapped: false }), null, false); my.stick.renderOrder = 9; my.stick.visible = false;
  my.tags = [0, 1].map(() => { const el = document.createElement('div'); el.className = 'r3say'; el.hidden = true; document.getElementById('r3over').append(el); return el; });
  my.rings = [0, 1].map(() => { const m = add(new T3.RingGeometry(1, 1.07, 48), new T3.MeshBasicMaterial({ color: 0xfffadc, transparent: true, opacity: .8, depthTest: false, toneMapped: false, side: T3.DoubleSide }), null, false); m.renderOrder = 8; m.visible = false; return m; });
  my.bar = add(new T3.BoxGeometry(6.2, .1, .7), new T3.MeshBasicMaterial({ color: 0xfbf3df, toneMapped: false }), null, false); my.bar.position.set(my.PJ.x, my.PJ.y + .08, my.PJ.z + 4.3); my.fill = add(new T3.BoxGeometry(1, .1, .36).translate(.5, .04, 0), new T3.MeshBasicMaterial({ color: 0xf2b45c, toneMapped: false }), my.bar, false); my.fill.position.x = -2.95;
  /* what can be handled: her plate and the noodle bowl (tap, or hold), a wide patch round the dumpling bowl to draw the chopstick across, the sauces */
  const hold = { start: () => { if (D.phase === 'noodles') D.slurping = true; }, end: () => { D.slurping = false; } };
  my.hp = R.hot(R.named.platej, { name: 'platej', pad: 1.15, grow: .03, drag: hold }); my.hp.proxy.scale.y = 9; my.hn = R.hot(R.named.nbowl, { name: 'nbowl', free: true, drag: hold });
  const px = q => [L.bowl.x + (q.x - my.B.x) / RBM * L.br, L.bowl.y + (q.z - my.B.z) / (RBM * ZS) * L.br * .46], patch = add(new T3.BoxGeometry(17, .3, 13.5), new T3.MeshBasicMaterial({ visible: false }), null, false); patch.position.set(my.B.x, my.B.y + 1.6, my.B.z);
  my.hs = R.hot(patch, { name: 'split', pad: 1, free: true, drag: { y: my.B.y + 1.6,
    start: (h, q) => { if (D.phase !== 'split' || !q) return; const [x, y] = px(q); D.line = { x0: x, y0: y, x1: x, y1: y }; my.l3 = [q.clone(), q.clone()]; },
    move: (h, q) => { if (!D.line || !my.l3) return; const [x, y] = px(q); D.line.x1 = x; D.line.y1 = y; my.l3[1].copy(q); },
    end: () => { letGo(); my.l3 = null; } } });
  my.hv = R.mover('vinegar').hot; my.hc = R.mover('chili').hot; R.mover('vinegar').after = m => { m.o.rotateZ(Math.sin(m.kick * Math.PI) * .26); };
}
const at3 = name => { const R = R3, h = (R.my.hit && R.my.hit.name === name && R.my.hit) || R.hots.find(q => q.name === name); R.my.hit = null; return h.proxy.getWorldPosition(new R.T3.Vector3()); };
function found3(id) { const R = R3, p = at3(id); for (const m of R.movers) if (m.hot && m.hot.name === id) m.kick = 1; if (id === 'chili') R.mover('spoon').kick = 1; R.fx.burst('spark', p, 16, .5); R.fx.burst('crumb', p, 10, .4, { c: [1, .82, .5] }); }
function sauce3(k) { const R = R3; R.mover(k === 'v' ? 'vinegar' : 'chili').kick = 1; if (k === 'c') R.mover('spoon').kick = 1; }
function splash3(s) { const R = R3, pl = s.to === 'j' ? R.my.PJ : R.my.PF; R.fx.burst('crumb', R.world([pl.x, pl.y + .7, pl.z]), 8, .5, { c: s.k === 'v' ? [.16, .09, .07] : [.78, .2, .1], s: 1.3 }); }
function people3(t) {                                                               /* each of them follows her chopsticks with her hand; where her mouth is tells the chopsticks where to bring things */
  const R = R3, my = R.my, v = my.pv || (my.pv = new R.T3.Vector3()), w = my.pw || (my.pw = new R.T3.Vector3());
  for (const who of ['j', 'f']) { const P = my[who]; if (!P || !P.j) continue; const d = who === 'j' ? 1 : -1;
    P.head.localToWorld(v.set(0, 1.7, 1.5)); R.root.worldToLocal(v); my.mouth[who] = [v.x / U + PX0, FLOOR - v.y / U];
    const T = tip(who, t), f = D.face[who].f; w.set((T.p[0] - PX0) * U, (FLOOR - T.p[1]) * U, ZP + .5);                    /* the tips of her chopsticks */
    P.j.arm[P.hand].up.getWorldPosition(v); R.root.worldToLocal(v); v.y += 1.2; v.x -= d * .6; v.sub(w).normalize(); P.tgt3.copy(w).addScaledVector(v, 3.1);
    P.grip[P.hand].getWorldPosition(v); R.root.worldToLocal(v); const sg = my.sticks[who]; sg.position.copy(v); R.root.localToWorld(v.copy(w)); sg.lookAt(v);
    const ng = my.strand[who]; ng.visible = T.carry === 'noodles'; if (ng.visible) { ng.position.copy(w); ng.scale.y = (30 * (1 - T.up * .8) + 4) * U; }
    P.state.expr = f === 'laugh' ? 'joy' : f === 'yum' ? 'yum' : 'smile'; P.state.look = [-d * .3, T.up * .12]; }
}
function frame3(dt) {
  if (R3.my.mouth) people3(G.time);
  const R = R3, my = R.my, t = G.time, p = D.phase, ar = sm(D.arrive, 0, 1), B = my.B, NB = my.NB, v = my.v, pu = .5 + .5 * Math.sin(t * 5);
  if (my.ph !== p) { my.ph = p; const tall = G.H > G.W; if (p === 'look') { if (tall) R.focus([0, 12.6, 1.5], 1, 0, 1.04); else R.home(); } else if (p === 'split') R.focus([B.x, B.y + 1.2, B.z - .4], tall ? .2 : .31, 0, tall ? .7 : .84); else R.focus([0, tall ? 8 : 8.8, tall ? 3.4 : 2.6], tall ? .74 : .76, 0, tall ? .98 : 1.2);
    my.hs.on = p === 'split'; my.hv.on = my.hc.on = p !== 'split'; my.hp.on = p === 'eat' || p === 'noodles'; my.hn.on = p === 'noodles';
    my.hv.tip = p === 'sauce' ? 'Black vinegar' : ''; my.hc.tip = p === 'sauce' ? 'Chili oil' : ''; my.hp.tip = p === 'eat' ? 'Your plate' : ''; R.keysDirty = true; }
  /* the order slip, then the bowls set down */
  my.slip.mesh.visible = p === 'order' && D.order < 2.9;
  for (const [o, at] of [[R.named.bowl, B], [R.named.nbowl, NB]]) { o.visible = D.arrive > 0; o.position.copy(at); o.position.y += (1 - ar) * 2.6; o.scale.setScalar(lerp(.55, 1, ar)); }
  { const left = 1 - sm(D.ns, 0, .8), s = lerp(.55, 1, ar); my.nn.visible = D.arrive > 0; my.nn.position.set(NB.x, R.named.nbowl.position.y + .98 * s, NB.z); my.nn.scale.set(s * (.5 + .5 * left), s * Math.max(.1, left), s * (.5 + .5 * left)); }
  for (const who of ['j', 'f']) { const me = who === 'j', pl = me ? my.PJ : my.PF, g = my.pile[who], u = sm(D.ns, me ? 0 : .25, me ? .75 : 1), k = u < 1 ? .8 : 1 - D.slurp; g.visible = (p === 'noodles' || p === 'done') && D.ns > (me ? 0 : .25) && k > .03; if (!g.visible) continue;
    g.position.set(lerp(NB.x, pl.x, u), lerp(NB.y + 1.2, pl.y + .16, u) + Math.sin(u * Math.PI) * 3, lerp(NB.z, pl.z, u)); g.scale.setScalar(Math.max(.05, k)); }
  /* the dumplings: in the bowl, in the air, on a plate, or on their way up on a pair of chopsticks */
  my.dump.forEach((X, i) => { const d = D.dump[i], g = X.g; g.visible = !!d && d.state !== 'eaten'; if (!g.visible) return;
    const bx = B.x + d.sx / L.br * RBM, bz = B.z + d.sy / (L.br * .46) * RBM * ZS, by = B.y + 1.3 + (i % 2) * .3, pl = d.owner === 'j' ? my.PJ : my.PF, me = d.owner === 'j';
    const px = pl.x + d.px / (76 * L.ps) * 3.5, pz = pl.z + d.py / (27 * L.ps) * 2.7, py = pl.y + .38, onPlate = d.state === 'plate' || d.state === 'lift'; let s = .8, ry = d.rot * 2.4 + i * 1.3, tilt = (i % 3 - 1) * .22;
    if (d.state === 'bowl') g.position.set(bx, by, bz);
    else if (d.state === 'fly') { const k = sm(D.fly, me ? 0 : .3, me ? .7 : 1); g.position.set(lerp(bx, px, k), lerp(by, py, k) + Math.sin(k * Math.PI) * 3.6, lerp(bz, pz, k)); ry = lerp(ry, Math.PI / 2 + d.rot * .6, k) + Math.sin(k * Math.PI) * .8; tilt *= 1 - k; s = lerp(.8, 1, k); }
    else { g.position.set(px, py, pz); ry = Math.PI / 2 + d.rot * .6; tilt = 0; s = 1; const a = D.act[d.owner];
      if (d.state === 'lift') { if (!a || a.i !== i || a.t >= .75) { g.visible = false; return; } if (a.t >= .22) { const T = tip(d.owner, t), k = sm(a.t, .22, .3); v.set((T.p[0] - PX0) * U, (FLOOR - T.p[1] - 4) * U, ZP + .5); g.position.lerp(v, k); ry = lerp(ry, 0, k); } } }
    g.rotation.set(0, ry, tilt); g.scale.setScalar(s);
    if (X.vin !== d.vin) { X.vin = d.vin; X.body.material.color.copy(my.c0 || (my.c0 = X.body.material.color.clone())).lerp(my.c1 || (my.c1 = new R.T3.Color('#8a6444').convertSRGBToLinear()), d.vin * .5); X.pool.material.opacity = d.vin * .85; }
    if (X.chi !== d.chi) { X.chi = d.chi; X.glaze.material.opacity = d.chi * .85; for (const m of X.flakes) m.visible = d.chi > 0; }
    X.glaze.visible = d.chi > 0; X.pool.visible = d.vin > 0 && d.state === 'plate'; });
  my.shots.forEach((g, i) => { const s = D.shots[i]; g.visible = !!s && s.t > 0; if (!g.visible) return; const from = R.at(s.k === 'v' ? 'vin' : 'chi'), pl = s.to === 'j' ? my.PJ : my.PF, k = s.t; g.position.set(lerp(from.x, pl.x, k), lerp(from.y, pl.y + .5, k) + Math.sin(k * Math.PI) * 5.5, lerp(from.z, pl.z, k)); for (const m of g.children) m.material.color.set(s.k === 'v' ? 0x0c0605 : 0x8a1a0c); });
  /* the chopstick she is laying across the bowl, with the count on each side */
  { const on = !!(D.line && my.l3 && p === 'split'); my.stick.visible = on; let far = 0;
    if (on) { const [a, b] = my.l3, [na, nb] = sides(D.line), ok = na === 5, len = a.distanceTo(b); far = len; v.subVectors(b, a); my.stick.visible = len > .05; my.stick.position.copy(a).add(b).multiplyScalar(.5); my.stick.scale.set(1, Math.max(.05, len), 1); if (len > .05) my.stick.quaternion.setFromUnitVectors(my.v2.set(0, 1, 0), v.normalize()); my.stick.material.color.set(ok ? 0xbfe0a8 : 0xecd8a8);
      const nx = -v.z, nz = v.x, mid = my.stick.position; [[na, 1], [nb, -1]].forEach(([n, sg], i) => { const el = my.tags[i], q = R.project([mid.x + nx * sg * 2.5, mid.y + .4, mid.z + nz * sg * 2.5]); el.textContent = String(n); el.style.color = ok ? OKC : INK; el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; }); }
    for (const el of my.tags) el.hidden = !(on && far > 2); }
  /* nudges: a ring round whatever wants tapping next */
  { const want = p === 'look' && D.idle > 11 ? [FIND[D.fi].id] : p === 'split' && !D.line ? ['bowl'] : p === 'sauce' && D.taps === 0 ? ['vinegar', 'chili'] : (p === 'eat' && mine('j').length === 5 && !D.act.j) || (p === 'noodles' && D.ns >= 1 && !D.slurping && D.slurp < .05) ? ['plate'] : [];
    my.rings.forEach((m, i) => { const q = NUDGE[want[i]]; m.visible = !!q; if (!q) return; m.position.set(q[0], q[1], q[2]); m.quaternion.copy(R.camera.quaternion); m.scale.setScalar(q[3] * (1 + .06 * pu)); m.material.opacity = .55 + .4 * pu; }); }
  my.bar.visible = p === 'noodles' && D.slurp > 0; my.fill.scale.x = Math.max(.3, 5.9 * D.slurp);
  my.moth.mesh.position.set(6 + Math.sin(t * .8) * 1.6, 17.2 + Math.sin(t * 2.1) * .6, 3 + Math.cos(t * .5) * 1.2); my.mothGlow.position.copy(my.moth.mesh.position); my.mothGlow.material.opacity = .42 + .1 * Math.sin(t * 6);
  R.frame(dt);
}
function frame(dt) {
  if (!L || !SPR) return; if (!R3 && !touched && !D.line && !D.slurping && G.room3 && G.room3.ready('dumplings')) { G.scenes.dumplings.leave(); G.scenes.dumplings.enter(); return; }
  update(dt); if (R3) { frame3(dt); return; }
  const t = G.time, g = cx, p = D.phase, ty = L.ty, pop = id => D.pop[id] || 0;
  g.setTransform(S * G.DPR, 0, 0, S * G.DPR, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.drawImage(SPR.room, 0, 0, VW, VH);
  for (const [i, [x, len]] of L.lanterns.entries()) lantern(g, x, len, t, i === 0 ? pop('lantern') : 0);
  nameBoard(g, L.name.x, L.name.y);
  cat(g, L.cat.x, L.cat.y, t, pop('cat')); tree(g, L.tree.x, L.tree.y, t, pop('tree')); sign(g, L.sign.x, L.sign.y, pop('sign'), t);
  person(g, 'j', t); person(g, 'f', t);
  g.drawImage(SPR.table, 0, ty - 10, VW, VH - ty + 10);
  plate(g, L.pj); plate(g, L.pf);
  /* condiments: the yellow bottle and the jar with its spoon */
  { const v = L.vinegar, k = pop('vinegar'); g.save(); g.translate(v.x, v.y - Math.sin(k * Math.PI) * 10); g.rotate(-Math.sin(k * Math.PI) * .2);
    g.fillStyle = 'rgba(60,40,20,.22)'; ell(g, 4, 2, 26, 7); g.fill(); const gr = g.createLinearGradient(-22, 0, 22, 0); gr.addColorStop(0, '#f6d23c'); gr.addColorStop(1, '#d2a514'); g.fillStyle = gr; rr(g, -22, -66, 44, 66, 9); g.fill();
    g.beginPath(); g.moveTo(-16, -66); g.quadraticCurveTo(-14, -82, -5, -84); g.lineTo(-3, -98); g.lineTo(3, -98); g.lineTo(5, -84); g.quadraticCurveTo(14, -82, 16, -66); g.fill();
    g.fillStyle = '#fbf6ea'; rr(g, -16, -38, 32, 14, 2); g.fill(); g.fillStyle = '#2c2a3d'; g.font = `700 5.4px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Black Vinegar', 0, -30.6); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, -17, -60, 5, 50, 2.5); g.fill(); g.restore(); }
  { const c = L.chili, k = pop('chili'); g.save(); g.translate(c.x, c.y - Math.sin(k * Math.PI) * 6);
    g.fillStyle = 'rgba(60,40,20,.22)'; ell(g, 4, 2, 30, 8); g.fill(); g.strokeStyle = '#8f949c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(4 + Math.sin(k * 14) * 8, -30); g.lineTo(22 + Math.sin(k * 14) * 8, -72); g.stroke(); g.strokeStyle = '#d9dce2'; g.lineWidth = 2.6; g.stroke();
    const gr = g.createLinearGradient(0, -40, 0, 0); gr.addColorStop(0, '#a82414'); gr.addColorStop(1, '#4a100a'); g.fillStyle = gr; rr(g, -24, -40, 48, 40, 7); g.fill(); const r = R(6); for (let i = 0; i < 26; i++) { g.fillStyle = r() < .5 ? '#2e0a06' : '#e0802c'; g.fillRect(-20 + r() * 40, -20 + r() * 17, 2.2, 1.6); }
    g.fillStyle = 'rgba(255,255,255,.2)'; rr(g, -27, -50, 54, 52, 9); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; rr(g, -21, -44, 5, 38, 2.5); g.fill(); g.restore(); }
  /* the order slip, then the food */
  if (p === 'order' && D.order < 2.9) slip(g, L.cxm, ty + 220);
  if (D.arrive > 0) {
    g.globalAlpha = D.arrive; const dy = (1 - sm(D.arrive, 0, 1)) * -30, n = L.noodle, b = L.bowl;
    g.save(); g.translate(n.x, n.y + dy); g.scale(L.nr / 64, L.nr / 64); g.translate(-n.x, -n.y - dy);
    bowl(g, n.x, n.y + dy, 64);
    { g.save(); ell(g, n.x, n.y + 2 + dy, 56, 24); g.clip(); g.fillStyle = '#3a2416'; g.fillRect(n.x - 70, n.y - 30 + dy, 140, 70); const r = R(44), cnt = 2 + 31 * (1 - sm(D.ns, 0, .8)); g.lineCap = 'round';
      for (let i = 0; i < cnt; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .82, x0 = n.x + Math.cos(a) * d * 52, y0 = n.y + 2 + dy + Math.sin(a) * d * 21, a2 = r() * TAU, l = 16 + r() * 16; for (const pass of [0, 1]) { g.strokeStyle = pass ? '#f3dea0' : '#b9944a'; g.lineWidth = pass ? 2.6 : 4.4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a2 + 1) * l * .6, y0 + Math.sin(a2 + 1) * l * .3, x0 + Math.cos(a2) * l, y0 + Math.sin(a2) * l * .45); g.stroke(); } }
      for (let i = 0; i < cnt * .8; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .8, x0 = n.x + Math.cos(a) * d * 50, y0 = n.y + dy + Math.sin(a) * d * 20; g.fillStyle = '#dcf0b4'; ell(g, x0, y0, 3.6, 2.4); g.fill(); g.strokeStyle = '#4f8f38'; g.lineWidth = 1.8; g.stroke(); }
      g.restore(); }
    g.restore();
    bowl(g, b.x, b.y + dy, L.br);
    for (const d of D.dump) if (d.state === 'bowl') dumpling(g, b.x + d.sx, b.y + d.sy + dy, d.rot, 0, 0, true);
    g.globalAlpha = 1;
  }
  for (const d of D.dump) {
    const pl = d.owner === 'j' ? L.pj : L.pf;
    if (d.state === 'plate') dumpling(g, pl.x + d.px, pl.y + d.py, d.rot, d.vin, d.chi, true, L.ds);
    else if (d.state === 'fly') { const k = sm(D.fly, d.owner === 'j' ? 0 : .3, d.owner === 'j' ? .7 : 1); dumpling(g, lerp(L.bowl.x + d.sx, pl.x + d.px, k), lerp(L.bowl.y + d.sy, pl.y + d.py, k) - Math.sin(k * Math.PI) * 70, d.rot + Math.sin(k * Math.PI) * .5, 0, 0, true, lerp(1, L.ds, k)); }
  }
  for (const s of D.shots) if (s.t > 0) { const pl = s.to === 'j' ? L.pj : L.pf, k = s.t, x = lerp(s.x0, pl.x, k), y = lerp(s.y0, pl.y - 6, k) - Math.sin(k * Math.PI) * 110; g.fillStyle = s.k === 'v' ? '#2a1812' : '#b02a16'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 5, y + 6, 2.6, 0, TAU); g.fill(); g.beginPath(); g.arc(x - 6, y + 9, 2, 0, TAU); g.fill(); }
  if (p === 'noodles' || p === 'done') for (const pl of [L.pj, L.pf]) { const me = pl === L.pj, u = sm(D.ns, me ? 0 : .25, me ? .75 : 1), x = lerp(L.noodle.x, pl.x, u), y = lerp(L.noodle.y, pl.y - 3, u) - Math.sin(u * Math.PI) * 60; if (D.ns > (me ? 0 : .25)) pile(g, x, y, (u < 1 ? .8 : 1 - D.slurp) * (L.ps + .15)); }
  arm(g, 'j', t); arm(g, 'f', t);
  /* the line she draws across the bowl, laid down like a chopstick */
  if (D.line && p === 'split') { const l = D.line, [a, b] = sides(l), ok = a === 5, len = Math.hypot(l.x1 - l.x0, l.y1 - l.y0) || 1, nx = -(l.y1 - l.y0) / len, ny = (l.x1 - l.x0) / len, mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2;
    g.lineCap = 'round'; g.strokeStyle = 'rgba(60,40,20,.3)'; g.lineWidth = 7; g.beginPath(); g.moveTo(l.x0 + 2, l.y0 + 3); g.lineTo(l.x1 + 2, l.y1 + 3); g.stroke(); g.strokeStyle = ok ? '#bfe0a8' : '#ecd8a8'; g.lineWidth = 6; g.beginPath(); g.moveTo(l.x0, l.y0); g.lineTo(l.x1, l.y1); g.stroke();
    if (len > 40) { tag(g, String(a), mx + nx * 44, my + ny * 44, 1, ok ? OKC : INK); tag(g, String(b), mx - nx * 44, my - ny * 44, 1, ok ? OKC : INK); } }
  for (const pt of parts) { g.fillStyle = pt.c; g.globalAlpha = Math.min(1, pt.life * 2.5); g.beginPath(); g.arc(pt.x, pt.y, pt.s, 0, TAU); g.fill(); } g.globalAlpha = 1;
  /* nudges */
  const pu = .5 + .5 * Math.sin(t * 5); g.strokeStyle = `rgba(255,250,220,${.55 + .4 * pu})`; g.lineWidth = 3.5;
  if (p === 'look' && D.idle > 11) { const [x, y, rx, ry] = spot(FIND[D.fi].id); ell(g, x, y, rx + 6 + pu * 4, ry + 6 + pu * 4); g.stroke(); }
  if (p === 'split' && !D.line) { ell(g, L.bowl.x, L.bowl.y, L.br + 8 + pu * 4, L.br * .5 + 5 + pu * 3); g.stroke(); }
  if (p === 'sauce' && D.taps === 0) { for (const id of ['vinegar', 'chili']) { const [x, y, rx, ry] = spot(id); ell(g, x, y, rx + 4 + pu * 3, ry + 4 + pu * 3); g.stroke(); } }
  if (p === 'eat' && mine('j').length === 5 && !D.act.j) { ell(g, L.pj.x, L.pj.y, 82 * L.ps + pu * 4, 32 * L.ps + pu * 3); g.stroke(); }
  if (p === 'noodles' && D.ns >= 1 && !D.slurping && D.slurp < .05) { ell(g, L.pj.x, L.pj.y, 82 * L.ps + pu * 4, 32 * L.ps + pu * 3); g.stroke(); }
  if (p === 'noodles' && D.slurp > 0) { g.fillStyle = PAPER; rr(g, L.pj.x - 60, L.pj.y + 36, 120, 12, 6); g.fill(); g.fillStyle = '#f2b45c'; rr(g, L.pj.x - 57, L.pj.y + 39, Math.max(8, 114 * D.slurp), 6, 3); g.fill(); }
  for (const s of says) tag(g, s.text, s.x, s.y, Math.min(1, s.life * 2), s.col);
  flutter(g, moth.x, moth.y, t);
  G.paper(g, .36);
}

/* ------------------------------------------------------------------ input and wiring */
const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; };
const hit = (id, x, y) => { const [sx, sy, rx, ry] = spot(id); return Math.abs(x - sx) < rx + 6 && Math.abs(y - sy) < ry + 6; };
cv.addEventListener('pointerdown', e => {
  if (!active || !L || R3 || !$('ddone').hidden) return; touched = true; const [x, y] = pt(e), p = D.phase;
  if (p === 'look') { if (hit(FIND[D.fi].id, x, y)) found(); else if (FIND.some(f => hit(f.id, x, y)) && D.cool <= 0) { D.cool = 1.2; say('Not that one.', x, y - 40); tone(300, .08, 'triangle', .04); } return; }
  if (p === 'split' && Math.hypot(x - L.bowl.x, y - L.bowl.y) < 210) { D.line = { x0: x, y0: y, x1: x, y1: y }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine without capture */ } e.preventDefault(); return; }
  if (p === 'sauce') { if (hit('vinegar', x, y)) addSauce('v'); else if (hit('chili', x, y)) addSauce('c'); return; }
  if (p === 'eat' && Math.abs(x - L.pj.x) < 96 * L.ps + 14 && Math.abs(y - L.pj.y) < 50) { if (D.queue < mine('j').length) D.queue++; return; }
  if (p === 'noodles' && (Math.hypot(x - L.pj.x, (y - L.pj.y) * 1.5) < 110 || Math.hypot(x - L.noodle.x, (y - L.noodle.y) * 1.5) < 100)) { D.slurping = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine without capture */ } e.preventDefault(); }
});
cv.addEventListener('pointermove', e => { if (!active || !D.line || R3) return; const [x, y] = pt(e); D.line.x1 = x; D.line.y1 = y; });
const letGo = () => { if (D.line && D.phase === 'split') { const l = D.line; D.line = null; if (Math.hypot(l.x1 - l.x0, l.y1 - l.y0) > 50) split(l); } D.line = null; D.slurping = false; };
cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', () => { D.line = null; D.slurping = false; });
addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey || !$('ddone').hidden || (e.key !== ' ' && e.key !== 'Enter')) return; if (e.target && e.target.tagName === 'BUTTON') return; e.preventDefault();
  const p = D.phase; touched = true;
  if (p === 'look') found(); else if (p === 'split') autoSplit(); else if (p === 'sauce') addSauce(D.taps % 2 ? 'c' : 'v');
  else if (p === 'eat' && !e.repeat) { if (D.queue < mine('j').length) D.queue++; } else if (p === 'noodles') D.slurping = true;
});
addEventListener('keyup', e => { if (active && (e.key === ' ' || e.key === 'Enter')) D.slurping = false; });
const soundLabel = () => { $('dsound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('dsound').setAttribute('aria-pressed', G.sound); };
$('dsound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
$('dnext').addEventListener('click', () => { if (D.phase === 'sauce') { D.phase = 'eat'; setStep(); tone(700, .08, 'sine', .05); } });
$('dleave').addEventListener('click', () => G.go('map'));
$('dagain').addEventListener('click', () => { $('ddone').hidden = true; D = fresh(); D.fi = FIND.length - 1; D.phase = 'order'; parts.length = says.length = 0; setStep(); });
$('dback').addEventListener('click', () => { $('ddone').hidden = true; D = fresh(); G.go('map'); });

G.scenes.dumplings = {
  frame, resize: layout,
  enter() { active = true; touched = false; $('dui').hidden = false; R3 = G.room3 ? G.room3.open('dumplings', 'Spicy Village: the two of them sit across the long table from each other. The lucky cat, the lanterns, the little tree, the sign, the sauces, the bowls and the plate can be tapped.') : null; if (R3) set3(); layout(); setStep(); soundLabel(); moth.x = VW - 60; moth.y = L.ty - 214; if (document.fonts && document.fonts.load) { document.fonts.load('700 14px Nunito'); document.fonts.load('800 15px Nunito'); document.fonts.load('italic 600 18px Fraunces'); } },
  leave() { active = false; D.line = null; D.slurping = false; $('dui').hidden = true; if (R3) { for (const el of R3.my.tags || []) el.hidden = true; R3.close(); R3 = null; } },
  debug: { get R3() { return R3; }, get D() { return D; }, get L() { return L; }, get S() { return S; }, spot, found, addSauce, sides, autoSplit, split }
};
})();
