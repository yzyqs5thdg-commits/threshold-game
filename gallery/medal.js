/* medal.js — our first 5K, painted. The wall with the clips and photos in their frames, the two of them getting ready by the bench; then the race itself through the
   park in November: past the river and the bridge, under the viaduct, by the church tower and the pier, jumping the cones and the leaf piles, a turkey in front the
   whole way, and under the green arch together. Then the medal goes on its hook. */
(() => {
'use strict';
const G = window.G, S0 = G && G.stage, A = G && G.park, X = G && G.dream, K = G && G.cast, T0 = G && G.toon, W = G && G.girl; if (!S0 || !X || !W) return;
const { cv, lerp, clamp, sm, wrap, R, tone } = G, { P: Q, fill, rnd } = K, { box, dot, glow, star } = T0, { el, inside, rr, heart } = X, { sh, pen, INK, leaves } = A, { sin, cos, max, min, abs, PI, hypot, floor, ceil } = Math, TAU = PI * 2, $ = id => document.getElementById(id);
const V = S0.view(1240, 800, 1500), still = () => (G.RM ? 0 : 1), AUT = ['#ffb42c', '#f0703c', '#ffd85c', '#d8482c', '#e89038'];
const ITEMS = [
  { id: 'finish', kind: 'clip', title: 'Coming up to the finish', tall: true }, { id: 'medal', kind: 'clip', title: 'Medal on', tall: true }, { id: 'us', kind: 'clip', title: 'All of us, medals up', tall: false },
  { id: 'train1', kind: 'photo', title: 'Training days', tall: true }, { id: 'train2', kind: 'photo', title: 'Training days, the four of us', tall: false }
];
const TOTAL = 9200, SPEED = 232, GAP = 62;
let L = null, active = false;
const img = {}; for (const c of ITEMS) { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = `media/${c.id}.jpg`; img[c.id] = im; }
const M = { phase: 'room', earned: false, dist: 0, v: 0, y: 0, vy: 0, fy: 0, fvy: 0, ph: 0, slow: 0, obs: [], ft: 0, mt: 0, cool: 0, ty: 0, tvy: 0 }, parts = [], says = [];
const text = (g, s, x, y, z, c) => { g.font = `900 ${z}px Nunito, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

/* Z: how many units one of the run's own steps is; gy: where her feet are; jx: where she runs */
function layout() {
  const tall = G.H > G.W * 1.05; V.fit(0, 0, G.W, G.H, tall ? 620 : 1240, tall ? 1100 : 790);
  const F = (x, y, w, h) => ({ x, y, w, h });
  L = tall ? { tall, frames: [F(-284, -508, 136, 242), F(-116, -508, 136, 242), F(54, -508, 230, 130), F(54, -342, 146, 195), F(-284, -230, 236, 177)], hook: { x: 250, y: -340 }, bib: { x: 52, y: -84, k: .86 }, floor: 196, bench: { x: 0, y: 420 }, feet: 474, k: .46, gx: 196, Z: 1.62, gy: 330, jx: -96 }
    : { tall, frames: [F(-432, -336, 116, 206), F(-276, -336, 116, 206), F(-120, -336, 232, 131), F(152, -336, 138, 184), F(330, -336, 230, 172)], hook: { x: -530, y: -336 }, bib: { x: -4, y: -122, k: .9 }, floor: 148, bench: { x: 0, y: 262 }, feet: 330, k: .44, gx: 288, Z: 2, gy: 262, jx: -250 };
  $('mui').style.fontSize = clamp(16 * min(G.W / 430, G.H / 720), 13, 18) + 'px';
}

/* ------------------------------------------------------------------ the medal, the number, the kit, the turkey */
function turkey(g, x, y, k, ph, d = 1, air) { g.save(); g.translate(x, y); g.scale(k * d, k); g.rotate(sin(ph * 2) * .05); for (const p of [0, PI]) { const a = air ? (p ? -.7 : .8) : sin(ph + p) * .95, u = -6 + sin(a) * 22, v = -30 + cos(a) * 25 - max(0, cos(ph + p)) * 7; pen(g, `M${-4} -36 L${u} ${v}`, 9); pen(g, `M-4 -36 L${u} ${v}`, 4.6, '#ffb42c'); sh(g, `M${u - 9} ${v - 5} h14 q12 3 13 11 h-27 Z`, '#ff5a8c', 2.8); } const f = sin(ph * 2) * .06; for (let i = 0; i < 7; i++) { g.save(); g.translate(-16, -58); g.rotate(-1.72 + i * .3 + f * (i - 3)); sh(g, 'M-7 -14 C-19 -52 -13 -76 0 -78 C13 -76 19 -52 7 -14 Z', ['#d8482c', '#ffb42c', '#8a4a34'][i % 3], 2.8); fill(g, el(0, -64, 6, 7), '#fff0c8'); g.restore(); } sh(g, 'M-44 -58 C-46 -24 -20 -18 0 -20 C28 -20 40 -40 30 -62 C20 -84 -36 -92 -44 -58 Z', '#a85c3c', 3.4); sh(g, 'M-30 -60 C-18 -72 4 -66 2 -50 C-4 -34 -30 -36 -30 -60 Z', '#7a3c2c', 2.6); sh(g, 'M12 -64 C18 -84 16 -98 18 -106 C22 -124 50 -122 50 -102 C50 -88 40 -84 38 -58 Q24 -46 12 -64 Z', '#c87850', 3.2); sh(g, 'M48 -104 L68 -96 L48 -90 Z', '#ffc83c', 2.6); sh(g, 'M46 -92 q9 12 1 21 q-9 -7 -1 -21 Z', '#f03c4c', 2.4); sh(g, 'M17 -113 Q34 -125 51 -111 L50 -102 Q34 -114 17 -103 Z', '#ff5a8c', 2.6); sh(g, el(38, -101, 6.4, 7), '#fff', 2.2); dot(g, 40, -100, 3, INK); g.restore(); }
function medalPic(g) { const d = s => Q(`M0 ${-s} L${s} 0 L0 ${s} L${-s} 0 Z`); sh(g, d(92), '#ffc83c', 4); fill(g, Q('M0 -88 L88 0 L74 0 L0 -74 Z'), '#fff0a8'); inside(g, d(76), () => { fill(g, box(-80, -80, 160, 90, 0, 1), '#ffa85c'); fill(g, el(0, -6, 34, 34), '#fff0a0'); fill(g, box(-80, 6, 160, 90, 0, 1), '#e8643c'); const r = rnd(2); for (const [x, y] of [[-50, -14], [48, -16], [-34, -36], [36, -40]]) { pen(g, `M${x} ${y + 34} V${y}`, 5, '#8a4a34'); leaves(g, x, y - 6, 17, 14, ['#c83c2c', '#e8643c', '#ffb42c', '#ffd85c'], r, 26); } }); pen(g, d(76), 3); turkey(g, -6, 38, .62, .8); sh(g, 'M-98 32 L-70 28 V58 L-98 62 L-88 47 Z', '#c83c2c', 3); sh(g, 'M98 32 L70 28 V58 L98 62 L88 47 Z', '#c83c2c', 3); sh(g, 'M-76 26 Q0 12 76 26 V56 Q0 42 -76 56 Z', '#ff7a3c', 3.2); text(g, 'TURKEY TROT', 0, 35, 18, '#fff'); sh(g, rr(-21, 53, 42, 25, 7), '#ff7a3c', 3); text(g, '5K', 0, 66, 17, '#fff'); }
const medal = (g, x, y, k) => { const s = 210 * k; g.drawImage(V.sheet('medal', 210, 210, medalPic, 2), x - s / 2, y - s / 2, s, s); };
function bib(g, x, y, k, num) { g.save(); g.translate(x, y); g.scale(k, k); g.rotate(-.04); sh(g, box(-72, -50, 144, 100, 0, 1), '#fff', 3.4); fill(g, box(-70, -48, 140, 21, 0, 1), '#6a4ad0'); fill(g, box(-70, 28, 140, 20, 0, 1), '#6a4ad0'); text(g, num, 0, 2, 47, INK); for (let i = 0; i < 5; i++) fill(g, star(-48 + i * 24, 38, 6, .45, 5), '#ffd85c'); for (const a of [-1, 1]) dot(g, a * 60, -39, 5, INK), dot(g, a * 60, -39, 3, '#ffd23c'); g.restore(); }
function shoe(g, x, y, c, d = 1, k = 1) { g.save(); g.translate(x, y); g.scale(d * k, k); sh(g, 'M-42 -12 C-44 -42 -34 -52 -18 -50 L-4 -34 C14 -32 36 -26 44 -12 Z', c, 3.4); sh(g, 'M-44 -13 H46 Q50 0 38 1 H-36 Q-48 0 -44 -13 Z', '#fff', 3.2); for (let i = 0; i < 3; i++) pen(g, `M${-12 + i * 9} ${-44 + i * 5} l11 -7`, 3.6, '#fff'); pen(g, 'M-32 -30 q12 10 30 8', 4, '#ffb42c'); g.restore(); }

/* ------------------------------------------------------------------ the two of them: Jana in plum, number 1502; Meher in black with a white edge */
const FIT = { j: { top: { neck: 'scoop', f: ['#9a3f6c', 'rib', '#7c2c54'], sl: 'long', f2: '#6c2850', hem: 400 }, low: { f: '#74305a', k: 25, h: 16, len: 836 }, shoes: { kind: 'sneaker', f: '#fff', mark: '#9a3f6c', big: 1 }, neck: W.FITS.skirt.j.neck, ear: g => K.hoops(g, {}, 14) }, f: { top: { neck: 'cami', f: '#2c2836', x: 'lace', xc: '#fff', hem: 400 }, low: { f: '#2c2836', k: 25, h: 16, len: 836 }, shoes: { kind: 'sneaker', f: '#fff', mark: '#ff7a3c', big: 1 }, ear: g => K.hoops(g, {}, 14) } };
const number = who => g => { sh(g, 'M-50 284 H50 V354 H-50 Z', '#fff', 3.4); fill(g, Q('M-48 286 H48 V299 H-48 Z M-48 341 H48 V352 H-48 Z'), '#6a4ad0'); text(g, who === 'j' ? '1502' : '1504', 0, 321, 37, INK); }, ribbon = g => { const s = 'M-46 186 L0 286 L46 186'; pen(g, s, 19); pen(g, s, 12.4, '#ff7a3c'); medal(g, 0, 324, .44); };
function runner(g, x, y, k, who, o) {
  const t = G.time, d = o.d || 1, ph = o.ph || 0, own = G.closet && G.closet.worn && G.closet.worn(who), [w, f] = own || [FIT[who], { hair: 'pony' }], leg = p => o.cheer ? [0, 0] : o.air ? [p === ph ? -.95 : .55, 1.1] : [(-.78 * sin(p) - .1) * o.v, (.3 + max(0, cos(p + .4)) * 1.15) * o.v], arm = p => o.cheer ? [0, 2.5 + sin(t * 9 + p) * .12 * still(), -.3] : [.95 * sin(p) * o.v, .12, -1.45 * o.v];
  const J = W.stand({ turn: d * (o.cheer ? .22 : 1.02), lean: o.cheer ? 0 : .14 * o.v, bob: o.cheer ? abs(sin(t * 6 + (who === 'j' ? 0 : 1))) * 22 * still() : abs(sin(ph)) * 18 * o.v, lL: leg(ph), lR: leg(ph + PI), aL: arm(ph), aR: arm(ph + PI), hs: .77, how: o.cheer ? 'up' : 'rest', ground: 1 });
  const face = Object.assign({ long: 1.1, pony: -d }, S0.mood(o.expr, t, who, d), f, { t: d * .5, sway: -d * 74 * o.v * (o.cheer ? 0 : 1) + sin(t * 1.6) * 5 * still(), over: q => { number(who)(q); if (o.medal) ribbon(q); } }); g.save(); g.translate(x, y); g.scale(k, k); g.translate(0, -W.FLOOR); W.paint(g, who, J, face, w); g.restore();
}

/* ------------------------------------------------------------------ the wall */
function roomPic(g) {
  const l = V.left - 4, w = V.right - V.left + 8, F = L.floor, q = g.createLinearGradient(0, V.top, 0, F); q.addColorStop(0, '#ffb878'); q.addColorStop(1, '#ffdca4'); g.fillStyle = q; g.fillRect(l, V.top - 4, w, F - V.top + 4); const r = rnd(7);
  /* wallpaper of leaves */ for (let j = 0; j * 66 < F - V.top; j++) for (let i = 0; i * 78 < w; i++) { g.save(); g.translate(l + i * 78 + (j % 2) * 39, V.top + 30 + j * 66); g.rotate(r() * 6); fill(g, Q('M0 -15 C12 -9 12 7 0 14 C-12 7 -12 -9 0 -15 Z'), ['rgba(255,238,190,.75)', 'rgba(255,150,90,.4)'][(i + j) % 2]); pen(g, 'M0 -10 V20', 2, 'rgba(255,238,190,.75)'); g.restore(); }
  /* panels, a rail, the floor */ sh(g, box(l, F - 112, w, 112, 0, 1), '#3a9c8c', 3.4); for (let i = 0; i * 128 < w; i++) { sh(g, box(l + i * 128 + 12, F - 92, 104, 72, 0, 1), '#50b8a4', 2.8); pen(g, `M${l + i * 128 + 20} ${F - 84} h88`, 3, 'rgba(255,255,255,.4)'); } sh(g, box(l, F - 124, w, 14, 0, 1), '#fff0d0', 3.2); sh(g, box(l, F - 15, w, 16, 0, 1), '#fff0d0', 3); const u = g.createLinearGradient(0, F, 0, V.bottom); u.addColorStop(0, '#c87848'); u.addColorStop(1, '#e8a064'); g.fillStyle = u; g.fillRect(l, F, w, V.bottom - F + 4); pen(g, `M${l} ${F} h${w}`, 3.4); for (let j = 0, y = F; y < V.bottom; j++, y += 30 + j * 9) { pen(g, `M${l} ${y} h${w}`, 2.6, '#8a4a34'); for (let i = 0; i < 8; i++) { const x = l + ((i + (j % 2) * .5) / 7) * w; pen(g, `M${x} ${y} v${30 + j * 9}`, 2.6, '#8a4a34'); } }
  /* a round rug, orange and plum */ const { x, y } = L.bench, rw = L.tall ? 292 : 470; for (const [k, c] of [[1, '#8a3a6c'], [.86, '#ff9a4c'], [.68, '#ffe0a0'], [.5, '#e8643c']]) sh(g, el(x, y + (L.tall ? 58 : 62), rw * k, rw * k * .19), c, 3);
  /* the frames, a ribbon over the corner of each */ for (const f of L.frames) { fill(g, box(f.x - 8, f.y - 4, f.w + 24, f.h + 24, 0, 1), 'rgba(170,70,40,.35)'); sh(g, box(f.x - 13, f.y - 13, f.w + 26, f.h + 26, 0, 1), '#ffc83c', 3.6); sh(g, box(f.x - 5, f.y - 5, f.w + 10, f.h + 10, 0, 1), '#fff8e8', 2.6); for (const a of [0, 1]) for (const b of [0, 1]) dot(g, f.x - 9 + a * (f.w + 18), f.y - 9 + b * (f.h + 18), 3, '#fff4c0'); }
  bib(g, L.bib.x, L.bib.y, L.bib.k, '1502');
}
function bench(g) { const { x, y } = L.bench, w = 104; for (const d of [-1, 1]) { pen(g, `M${x + d * (w - 18)} ${y} l${d * 9} 54`, 13); pen(g, `M${x + d * (w - 18)} ${y} l${d * 9} 54`, 7, '#a85c34'); } sh(g, rr(x - w, y - 9, w * 2, 22, 8), '#e8a058', 3.6); pen(g, `M${x - w + 14} ${y - 1} h${w * 1.3}`, 3, '#ffd89c'); for (const [a, c, d] of [[-64, '#9a3f6c', 1], [-30, '#9a3f6c', 1], [26, '#4a4460', 1], [60, '#4a4460', 1]]) shoe(g, x + a, y - 10, c, d, .8); }

/* ------------------------------------------------------------------ the park in November. Everything is as wide as it repeats */
const TW = 1600, wrapped = f => g => { for (const o of [-TW, 0, TW]) { g.save(); g.translate(o, 0); f(g); g.restore(); } };
function skyPic(g, w, h) { const q = g.createLinearGradient(0, -h / 2, 0, h / 2); q.addColorStop(0, '#4aa8ec'); q.addColorStop(.6, '#bfe8fa'); q.addColorStop(1, '#fff0cc'); g.fillStyle = q; g.fillRect(-w / 2, -h / 2, w, h); }
const cloud = g => { for (const [x, y, r] of [[-60, 8, 30], [-22, -12, 40], [28, -4, 36], [66, 10, 26]]) sh(g, el(x, y, r, r * .8), '#fff', 3); fill(g, Q('M-84 10 Q0 40 88 12 V-4 H-84 Z'), '#fff'); fill(g, el(-26, -14, 30, 24), '#fff'); fill(g, el(20, -2, 40, 24), '#fff'); fill(g, Q('M-80 18 Q0 40 84 18 Q0 28 -80 18 Z'), '#cfe4fa'); };
/* the river, the cliffs on the far side, the grey bridge with its two towers; stands on y = 0 */
const farPic = wrapped(g => { const r = rnd(3); fill(g, box(-TW / 2, -100, TW + 2, 110, 0, 1), '#5ab0e0'); for (let i = 0; i < 46; i++) pen(g, `M${-TW / 2 + r() * TW} ${-70 + r() * 66} q14 -6 28 0`, 2.6, r() > .5 ? '#a8dcf4' : '#3a8cc8'); let d = `M${-TW / 2} -88`; for (let i = 0; i <= 20; i++) d += ` L${-TW / 2 + i * TW / 20} ${-134 - sin(i / 20 * TAU * 2) * 13 - (i % 2) * 5}`; sh(g, d + ` V-88 Z`, '#b86a5c', 2.6); for (let i = 0; i < 40; i++) { const x = -TW / 2 + i * TW / 40; leaves(g, x, -138 - sin(i / 40 * TAU * 2) * 13, 30, 17, ['#a83c34', '#d8643c', '#f0a03c', '#ffd070'], r, 26); } for (const x of [-300, 300]) { sh(g, box(x - 26, -330, 52, 240, 0, 1), '#a8b4cc', 3); for (let j = 0; j < 4; j++) { pen(g, `M${x - 24} ${-320 + j * 54} l48 50 M${x + 24} ${-320 + j * 54} l-48 50`, 2.6, '#7a88ac'); pen(g, `M${x - 26} ${-268 + j * 54} h52`, 3); } sh(g, box(x - 32, -340, 64, 13, 0, 1), '#c4d0e4', 2.8); } const c = 'M-620 -182 Q-460 -210 -300 -334 Q0 -30 300 -334 Q460 -210 620 -182'; pen(g, c, 6); pen(g, c, 2.4, '#c4d0e4'); for (let i = -13; i < 14; i++) { const x = i * 21, y = -334 + 152 * (1 - (x / 300) ** 2); pen(g, `M${x} ${y} V-170`, 2, '#7a88ac'); } sh(g, box(-640, -174, 1280, 16, 0, 1), '#8a98b8', 3); for (let i = 0; i < 40; i++) pen(g, `M${-640 + i * 32} -158 l16 -14 l16 14`, 2, '#c4d0e4'); for (const [x, k] of [[-660, 1], [560, .8]]) { g.save(); g.translate(x, -32); g.scale(k, k); sh(g, 'M-42 0 H44 L32 17 H-30 Z', '#fff', 2.8); sh(g, 'M-2 -6 V-72 L38 -8 Z', '#fff', 2.6); sh(g, 'M-7 -6 V-58 L-34 -8 Z', '#ff8a7c', 2.6); g.restore(); } });
/* grass on the slope and the trees at the back of the lawn */
const lawnPic = wrapped(g => { const r = rnd(11); const e = `M${-TW / 2 - 4} -26 Q${-TW / 4} -54 0 -26 T${TW / 2 + 4} -26`; fill(g, Q(e + ` V60 H${-TW / 2 - 4} Z`), '#a8c84c'); pen(g, e, 3); for (let i = 0; i < 130; i++) { const x = -TW / 2 + r() * TW; pen(g, `M${x} ${-4 + r() * 46} l3 -8 l3 8`, 2.2, r() > .5 ? '#7aa438' : '#d4e878'); } for (let i = 0; i < 90; i++) fill(g, el(-TW / 2 + r() * TW, -6 + r() * 50, 5, 3), AUT[floor(r() * 5)]); for (let i = 0; i < 13; i++) { const x = -TW / 2 + 60 + i * TW / 13, k = .8 + r() * .4; pen(g, `M${x} -20 V${-104 * k}`, 12); pen(g, `M${x} -20 V${-104 * k}`, 7, '#8a5a44'); leaves(g, x, -138 * k, 62 * k, 52 * k, [['#a83428', '#d8482c', '#f0703c', '#ffa060'], ['#c87820', '#f0a02c', '#ffc83c', '#ffe88c'], ['#7a8c2c', '#a8b83c', '#d0d85c', '#f0f09c']][i % 3], r, 90); } });
/* a plane tree: patches of bark, few leaves left. Three of them */
const plane = s => g => { const r = rnd(s * 5 + 1); g.translate(0, 320); const br = []; const limb = (x, y, a, l, w) => { const x1 = x + cos(a) * l, y1 = y + sin(a) * l; br.push([x, y, x1, y1, w]); if (w < 5) return; const n = w > 13 ? 3 : 2; for (let i = 0; i < n; i++) limb(x1, y1, a + (i - (n - 1) / 2) * .62 + (r() - .5) * .3, l * (.66 + r() * .16), w * .6); }; limb(0, 0, -PI / 2 + (r() - .5) * .14, 176, 34); for (const [x, y, a, b, w] of br) pen(g, `M${x} ${y} L${a} ${b}`, w + 6); for (const [x, y, a, b, w] of br) pen(g, `M${x} ${y} L${a} ${b}`, w, '#d8c8b0'); for (let i = 0; i < 26; i++) { const y = -8 - r() * 190; fill(g, el((r() - .5) * 21, y, 4 + r() * 4, 6 + r() * 7), ['#a89478', '#f4ecd8', '#8a9a74'][i % 3]); } const e = br.filter(b => b[4] < 13); for (const b of e) leaves(g, b[2], b[3], 34, 26, s % 2 ? ['#c86420', '#f0963c', '#ffc04c', '#ffe08c'] : ['#a83c28', '#e0582c', '#f48a44', '#ffc070'], r, 24); fill(g, el(0, 2, 56, 11), 'rgba(110,60,50,.28)'); };
/* the ground under them: the path, thick with leaves */
const pathPic = wrapped(g => { const r = rnd(21), h = 150, H = h / 2; fill(g, box(-TW / 2, -H, TW + 2, h, 0, 1), '#c8b4b8'); for (let i = 0; i < 60; i++) fill(g, el(-TW / 2 + r() * TW, -H + r() * h, 26 + r() * 40, 3 + r() * 5), r() > .5 ? '#d8c8c8' : '#b8a0a8'); for (let i = 0; i < 420; i++) { const x = -TW / 2 + r() * TW, u = r(), y = u < .4 ? -H + r() * 22 : u < .7 ? H - r() * 26 : -H + r() * h; g.save(); g.translate(x, y); g.rotate(r() * 6); g.scale(1, .6); sh(g, 'M0 -9 L4 -3 L10 -4 L6 2 L8 8 L0 5 L-8 8 L-6 2 L-10 -4 L-4 -3 Z', AUT[floor(r() * 5)], 1.4); g.restore(); } pen(g, `M${-TW / 2 - 4} ${-H} H${TW / 2 + 4}`, 3.4); });
const nearPic = wrapped(g => { const r = rnd(31); let d = `M${-TW / 2} -62`; for (let i = 0; i <= 50; i++) d += ` L${-TW / 2 + i * TW / 50} ${-62 - (i % 2) * 12}`; fill(g, Q(d + ` V190 H${-TW / 2} Z`), '#8ab83c'); pen(g, d, 3.4); for (let i = 0; i < 90; i++) { const x = -TW / 2 + r() * TW, y = -40 + r() * 190; pen(g, `M${x} ${y} q2 -13 -4 -22 M${x} ${y} q3 -13 9 -19`, 3, r() > .5 ? '#5c8c28' : '#c4e068'); } for (let i = 0; i < 110; i++) { g.save(); g.translate(-TW / 2 + r() * TW, -40 + r() * 190); g.rotate(r() * 6); sh(g, 'M0 -14 L6 -5 L16 -6 L9 3 L12 13 L0 8 L-12 13 L-9 3 L-16 -6 L-6 -5 Z', AUT[floor(r() * 5)], 2); g.restore(); } });
/* what goes by on the way, one for each kilometre; each stands on y = 0 of its own sheet */
const SIGHT = [
  [.12, 640, 420, g => { /* the green viaduct, all arches */ for (let i = 0; i < 2; i++) { const x = -300 + i * 300; sh(g, `M${x} -400 h300 v60 q-10 -4 -28 0 C${x + 262} -250 ${x + 38} -250 ${x + 28} -340 q-18 -4 -28 0 Z`, '#6ab0a4', 3.4); for (let j = 0; j < 8; j++) pen(g, `M${x + 24 + j * 34} -372 l17 -20 l17 20`, 3, '#4a8a84'); sh(g, box(x + 2, -346, 26, 346, 0, 1), '#5a9c94', 3.2); sh(g, box(x + 270, -346, 26, 346, 0, 1), '#5a9c94', 3.2); for (let j = 0; j < 9; j++) for (const a of [15, 283]) dot(g, x + a, -330 + j * 38, 3, '#a8dcd0'); } sh(g, box(-310, -414, 620, 22, 0, 1), '#8accc0', 3.4); for (const [x, c] of [[-220, '#ffc83c'], [-90, '#ff6a7c'], [130, '#5ab0f0']]) { sh(g, `M${x - 34} -414 v-15 h12 l9 -17 h28 l11 17 h12 v15 Z`, c, 2.8); fill(g, box(x - 11, -442, 22, 12, 0, 1), '#dff4ff'); } }],
  [.33, 380, 560, g => { /* the church: its tall tower, the long roof beside it */ sh(g, box(-170, -170, 220, 170, 0, 1), '#e0c8b0', 3.2); sh(g, 'M-184 -168 L-60 -250 L64 -168 Z', '#8a7a9c', 3.2); for (let i = 0; i < 4; i++) sh(g, `M${-150 + i * 48} -20 V-108 q14 -26 28 0 V-20 Z`, ['#6a8ae8', '#e85c7c', '#ffc84c', '#5ac0a0'][i], 2.8); sh(g, box(30, -430, 130, 430, 0, 1), '#ecd8c0', 3.4); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) sh(g, `M${48 + i * 52} ${-50 - j * 96} v-54 q20 -28 40 0 v54 Z`, j === 3 ? '#5a4a78' : '#8a7ab0', 2.8); for (const a of [30, 72, 118, 160]) sh(g, `M${a - 9} -430 l9 -36 l9 36 Z`, '#d8bca0', 2.6); sh(g, 'M50 -432 L95 -540 L140 -432 Z', '#7a8cb8', 3.2); pen(g, 'M95 -540 v-18 M87 -550 h16', 4); for (const y of [-120, -218, -314]) pen(g, `M30 ${y} h130`, 3); }],
  [.55, 560, 330, g => { /* the pier: a table, two plastic cups, bulbs on a line */ sh(g, box(-280, -20, 560, 20, 0, 1), '#c88a5c', 3.2); for (let i = 0; i < 12; i++) pen(g, `M${-270 + i * 48} -20 v20`, 2.4); for (const x of [-250, 0, 250]) { pen(g, `M${x} -20 V-270`, 10); pen(g, `M${x} -20 V-270`, 5, '#dce4f4'); } for (const a of [-250, 0]) { pen(g, `M${a} -266 Q${a + 125} -206 ${a + 250} -266`, 3); for (let i = 1; i < 8; i++) { const u = i / 8, x = a + 250 * u, y = -266 + 120 * u * (1 - u) * 2; dot(g, x, y + 9, 8, INK); dot(g, x, y + 9, 5.6, '#ffe88c'); } } for (const x of [-120, 130]) { sh(g, box(x - 74, -92, 148, 13, 0, 1), '#8ab8e8', 3.2); pen(g, `M${x - 44} -80 L${x - 58} -20 M${x + 44} -80 L${x + 58} -20`, 8); for (const d of [-20, 26]) { sh(g, `M${x + d - 11} -126 h22 l-4 34 h-14 Z`, '#ffb42c', 2.6); fill(g, box(x + d - 9, -125, 18, 7, 0, 1), '#fff'); } } }],
  [.76, 520, 320, g => { /* the playground */ sh(g, box(-60, -168, 100, 13, 0, 1), '#ffc83c', 3); for (const x of [-54, 34]) { pen(g, `M${x} 0 V-240`, 12); pen(g, `M${x} 0 V-240`, 6.4, '#e8503c'); } sh(g, 'M-76 -238 L-10 -296 L56 -238 Z', '#5ab0f0', 3.2); const s = 'M40 -160 C120 -150 120 -30 220 -14'; pen(g, s, 34); pen(g, s, 26, '#ff8ab0'); pen(g, s, 8, '#ffc4d8'); for (let i = 0; i < 5; i++) pen(g, `M-54 ${-20 - i * 30} h-44`, 6); pen(g, 'M-98 0 V-160', 7); pen(g, 'M-240 0 L-200 -200 H-120 L-86 0', 11); pen(g, 'M-240 0 L-200 -200 H-120 L-86 0', 5.4, '#5ac0a0'); for (const x of [-184, -140]) { pen(g, `M${x} -196 V-66`, 3); } sh(g, box(-198, -68, 72, 11, 0, 1), '#8a4a34', 2.8); }]
];
/* the bright green arch you run in under, with its banner. far: the leg on the other side of the path and the beam */
const tube = (g, s, w) => { pen(g, s, w + 7); pen(g, s, w, '#a8d02c'); g.save(); g.translate(-w * .14, -w * .06); pen(g, s, w * .5, '#c8ec4c'); g.restore(); g.save(); g.translate(-w * .27, -w * .1); pen(g, s, w * .13, 'rgba(255,255,255,.85)'); g.restore(); };
function archFar(g, x, y) { tube(g, `M${x + 190} ${y - 92} V${y - 400} Q${x + 188} ${y - 446} ${x + 150} ${y - 446} L${x - 60} ${y - 420}`, 50); }
function archNear(g, x, y) { tube(g, `M${x - 100} ${y + 62} V${y - 372} Q${x - 100} ${y - 418} ${x - 60} ${y - 420}`, 58); g.save(); g.translate(x + 56, y - 352); g.transform(1, -.115, 0, 1, 0, 0); pen(g, 'M-100 -48 V-74 M100 -48 V-74', 4); sh(g, box(-116, -52, 232, 112, 0, 1), '#8a3c28', 3.6); inside(g, box(-116, -52, 232, 112, 0, 1), () => { fill(g, el(60, 60, 190, 74), '#e8643c'); fill(g, el(-40, 78, 150, 56), '#ffb42c'); const r = rnd(4); for (let i = 0; i < 16; i++) fill(g, el((r() - .5) * 230, -40 + r() * 90, 7, 4), AUT[i % 5]); }); text(g, 'TURKEY TROT', 0, -14, 32, INK); text(g, 'TURKEY TROT', 0, -17, 32, '#fff'); text(g, '5K · FINISH', 0, 26, 25, INK); text(g, '5K · FINISH', 0, 24, 25, '#fff8a8'); g.restore(); }
const cone = (g, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); fill(g, el(4, 0, 32, 7), 'rgba(110,50,60,.28)'); sh(g, box(-27, -9, 54, 11, 0, 1), '#e8501c', 3); sh(g, 'M-18 -9 L-6 -66 H6 L18 -9 Z', '#ff7a2c', 3.2); fill(g, Q('M-13.4 -26 L-10 -43 H10 L13.4 -26 Z'), '#fff'); pen(g, 'M-6 -58 L-11 -34', 3.4, 'rgba(255,255,255,.7)'); g.restore(); };
const pile = g => { const r = rnd(8); g.translate(0, 34); fill(g, el(0, 2, 90, 11), 'rgba(110,50,60,.28)'); for (let i = 0; i < 90; i++) { const a = r() * PI, k = Math.sqrt(1 - i / 100); g.save(); g.translate(cos(a) * k * 82 * r() ** .3, -sin(a) * k * 46 * r() ** .4); g.rotate(r() * 6); sh(g, 'M0 -13 L5 -4 L15 -6 L8 3 L11 12 L0 7 L-11 12 L-8 3 L-15 -6 L-5 -4 Z', AUT[floor(r() * 5)], 1.8); g.restore(); } };

/* ------------------------------------------------------------------ play */
function say(text, x, y) { says.push({ text, x, y, life: 1.8 }); }
function burst(x, y, n) { if (G.RM) return; const cs = AUT; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 380; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 240, life: 1.4, c: cs[Math.random() * 5 | 0], s: 3 + Math.random() * 4, r: Math.random() * 6 }); } }
function setStep() {
  const p = M.phase;
  $('mstep').textContent = p === 'room' ? (M.earned ? 'Tap the shoes to run it again.' : 'Tap the shoes to run the 5K.') : p === 'run' ? 'Tap to jump.' : 'Finished. Together.';
  $('mdist').hidden = p === 'room';
}
function startRun() {
  const r = R((Math.random() * 1e9) | 0); M.obs = []; let x = 760;
  while (x < TOTAL - 520) { M.obs.push({ x, kind: r() < .68 ? 'cone' : 'pile', hit: false }); x += 400 + r() * 300; }
  Object.assign(M, { phase: 'run', dist: 0, v: 0, y: 0, vy: 0, fy: 0, fvy: 0, ty: 0, tvy: 0, ph: 0, slow: 0, ft: 0, mt: 0 }); parts.length = says.length = 0; setStep(); tone(660, .1, 'sine', .06); tone(880, .16, 'sine', .06, .12);
}
function jump() { if (M.phase === 'run' && M.y === 0) { M.vy = 540; tone(440, .12, 'sine', .05, 0, 1.5); } }
function update(dt) {
  const p = M.phase, jx = 0; M.cool -= dt;
  if (p === 'run' || p === 'finish') {
    const target = p === 'run' ? SPEED * (M.slow > 0 ? .45 : 1) : 0; M.v = lerp(M.v, target, 1 - Math.exp(-dt * (p === 'run' ? 3 : 1.6))); M.slow -= dt;
    M.dist += M.v * dt; M.ph += M.v * dt * .052;
    for (const who of ['', 'f', 't']) { const yk = who + 'y', vk = who + 'vy'; if (M[yk] > 0 || M[vk] > 0) { M[vk] -= 1500 * dt; M[yk] = Math.max(0, M[yk] + M[vk] * dt); if (M[yk] === 0) M[vk] = 0; } }
    for (const o of M.obs) {
      const sx = o.x - M.dist + jx, half = o.kind === 'cone' ? 15 : 38, tall = o.kind === 'cone' ? 30 : 16;
      if (!o.fj && sx - (jx - GAP) < SPEED * .27 + half && M.fy === 0) { o.fj = true; M.fvy = 540; }
      if (!o.tj && sx - 122 < SPEED * .27 + half && M.ty === 0) { o.tj = true; M.tvy = 520; }
      if (!o.hit && Math.abs(sx - jx) < half + 8 && M.y < tall) { o.hit = true; M.slow = 1; say('Oof.', L.jx, L.gy - 212 * L.Z); tone(196, .12, 'triangle', .07, 0, .7); burst(L.jx + sx * L.Z, L.gy - 20, 10); }
    }
    $('mdist').textContent = `${Math.min(5, M.dist / TOTAL * 5).toFixed(1)} km`;
    if (p === 'run' && M.dist >= TOTAL) { M.phase = 'finish'; M.ft = 0; setStep(); burst(L.jx + 120, L.gy - 340, 60); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .5, 'sine', .07, i * .13)); }
    if (p === 'finish') { M.ft += dt; if (M.ft > 2.3) { M.phase = 'medal'; M.mt = 0; tone(1568, .6, 'sine', .08); tone(2349, .5, 'sine', .04, .02); } }
  }
  if (p === 'medal') { M.mt += dt; if (M.mt > 2 && $('mcard').hidden) { $('mcard').hidden = false; $('mhang').focus(); } }
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; q.vy += 420 * dt; q.vx *= 1 - dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 5; if (q.life <= 0) parts.splice(i, 1); }
  for (let i = says.length - 1; i >= 0; i--) { const q = says[i]; q.life -= dt; q.y -= 14 * dt; if (q.life <= 0) says.splice(i, 1); }
}

/* ------------------------------------------------------------------ the picture */
const beast = (g, k, a, x, y, s, up, d = 1, tilt = 0) => X.guest({ sheet: V.sheet, gk: 1 }, g, k, a, x, y, s, up, d, tilt);
function drawRoom(g) {
  const t = G.time, w = V.right - V.left + 8, h = V.bottom - V.top + 8, cy = (V.top + V.bottom) / 2, k = L.k; g.drawImage(V.sheet('room', w, h, q => { q.translate(0, -cy); roomPic(q); }), V.left - 4, cy - h / 2, w, h);
  L.frames.forEach((f, i) => { const c = ITEMS[i], im = img[c.id]; g.save(); g.beginPath(); g.rect(f.x, f.y, f.w, f.h); g.clip(); if (im.ok) { const s = max(f.w / im.width, f.h / im.height); g.drawImage(im, f.x + (f.w - im.width * s) / 2, f.y + (f.h - im.height * s) / 2, im.width * s, im.height * s); } else { fill(g, box(f.x, f.y, f.w, f.h, 0, 1), '#ffd89c'); } g.restore(); pen(g, box(f.x, f.y, f.w, f.h, 0, 1), 2.8); if (c.kind === 'clip') { const x = f.x + f.w / 2, y = f.y + f.h - 26, u = 1 + .06 * sin(t * 3 + i) * still(); sh(g, el(x, y, 19 * u, 19 * u), '#fff8e8', 3); sh(g, `M${x - 6} ${y - 9} L${x + 10} ${y} L${x - 6} ${y + 9} Z`, '#ff7a3c', 2.2); } });
  /* the hook */ { const { x, y } = L.hook; if (M.earned) { g.save(); g.translate(x, y); g.rotate(sin(t * 1.4) * .035 * still()); const s = 'M-4 0 L-17 108 M4 0 L17 108'; pen(g, s, 17); pen(g, s, 11, '#ff7a3c'); medal(g, 0, 160, .66); g.restore(); } else { g.setLineDash([9, 8]); pen(g, `M${x} ${y + 8} V${y + 104} L${x + 48} ${y + 154} L${x} ${y + 204} L${x - 48} ${y + 154} L${x} ${y + 104}`, 3.6, '#c86a3c'); g.setLineDash([]); } sh(g, el(x, y, 10, 10), '#ffc83c', 3); dot(g, x - 3, y - 3, 3, '#fff'); }
  /* warming up */ const u = t * 1.2 * still(); for (const [who, d] of [['f', 1], ['j', -1]]) { const c = who === 'f' ? -1 : 1, s = sin(u + (who === 'j' ? 1.6 : 0)), J = W.stand({ turn: d * .3, roll: s * .17, bob: 0, lL: [0, 0, .12], lR: [0, 0, .12], hs: .77, ground: 1 }), up = s * d > 0 ? 'R' : 'L'; for (const q of ['L', 'R']) { const m = J.arm[q].p[0][0] > J.neck[0] ? 1 : -1, hi = clamp(s * -m * 1.6, 0, 1); W.put(J, q, lerp(m * 38, m * 66, hi), lerp(148, -226, hi), m, hi > .5 ? 'open' : 'rest'); } const own = G.closet && G.closet.worn && G.closet.worn(who), [cl, hair] = own || [FIT[who], { hair: 'pony' }]; fill(g, el(c * L.gx, L.feet + 2, 80, 13), 'rgba(110,40,50,.3)'); g.save(); g.translate(c * L.gx, L.feet); g.scale(k, k); g.translate(0, -W.FLOOR); W.paint(g, who, J, Object.assign({ long: 1.1, pony: -d }, S0.mood(M.earned ? 'joy' : 'smile', t, who, d), hair, { over: M.earned ? ribbon : q => number(who)(q) }), cl); g.restore(); }
  bench(g); const pu = .5 + .5 * sin(t * 5), { x, y } = L.bench; for (const [z, c] of [[8, 'rgba(120,30,50,.45)'], [4.6, '#fff8c0']]) pen(g, el(x, y - 30, 118 + pu * 7, 52 + pu * 6), z, c); turkey(g, L.tall ? 104 : 150, L.feet + 8 - abs(sin(t * 5)) * 7 * still(), L.tall ? .6 : .72, t * 6 * still(), -1);
}
const band = (g, id, h, pic, y, off) => { const s = V.sheet(id, TW, h, pic, 1); for (let x = V.left - wrap(off, TW); x < V.right; x += TW) g.drawImage(s, x, y, TW + 1, h); };
function drawRun(g) {
  const t = G.time, d = M.dist * L.Z, y0 = L.gy, hz = y0 - 96, w = V.right - V.left + 8, H = V.bottom - V.top + 8, vw = V.right - V.left, fin = M.phase !== 'run', at = u => L.jx + (u - M.dist) * L.Z;
  g.drawImage(V.sheet('sky', 60, H, q => skyPic(q, 64, H), 1), V.left - 4, V.top - 4, w, H); for (const [i, k] of [.8, 1.15, .65].entries()) { const x = wrap(i * 560 - d * .03 + t * 5 * still(), vw + 400) - 200 + V.left, y = V.top + 120 + (i * 83) % 150; g.save(); g.translate(x, y); g.scale(k, k); g.drawImage(V.sheet('cloud', 220, 110, cloud), -110, -55, 220, 110); g.restore(); }
  band(g, 'far', 400, q => { q.translate(0, 190); farPic(q); }, hz - 40 - 390, d * .12);
  /* the sights, further off than the path */ SIGHT.forEach(([u, sw, shh, f], i) => { const x = L.jx + 260 + (u * TOTAL * L.Z - d) * .55; if (x < V.left - sw / 2 || x > V.right + sw / 2) return; g.drawImage(V.sheet('sight' + i, sw + 40, shh + 60, q => { q.translate(0, (shh + 60) / 2 - 8); f(q); }), x - sw / 2 - 20, hz - 14 - shh - 52, sw + 40, shh + 60); });
  band(g, 'lawn', 300, q => { q.translate(0, 90); lawnPic(q); }, hz - 236, d * .55);
  { const n = 430, k0 = floor((d * .82 - 500) / n); for (let k = k0; k < k0 + ceil(vw / n) + 3; k++) { const x = V.left + k * n - d * .82 + (((k * 37) % 90) + 90) % 90, s = ((k * 7) % 3 + 3) % 3, z = .86 + (((k * 13) % 5 + 5) % 5) * .05; g.drawImage(V.sheet('plane' + s, 860, 680, plane(s)), x - 430 * z, hz + 10 - 660 * z, 860 * z, 680 * z); } }
  band(g, 'path', 156, pathPic, hz - 4, d);
  /* on the grass by the path: friends with bells, a post for each kilometre, someone in red who holds the course */
  const kinds = ['cat', 'rat', 'swan', 'turtle', 'raccoon', 'squirrel', 'pup', 'pigeon'], acc = ['bow', 'cone', 'crown', 'shades', 'chain', 'hearts', 'bow', 'cone']; for (let i = 0; i < 26; i++) { const u = i < 14 ? 520 + i * 600 : TOTAL - 420 + (i - 14) * 72, x = at(u); if (x < V.left - 120 || x > V.right + 120 || abs(u - TOTAL + 20) < 80) continue; const b = abs(sin(t * 7 + i)) * 11 * still(); beast(g, kinds[(i * 3) % 8], acc[(i * 5) % 8], x, hz + 6 - b, .58, (t * 2 + i | 0) % 2, i % 2 ? 1 : -1); if (i % 3 === 0) { pen(g, `M${x + 42} ${hz - 30 - b} V${hz - 156 - b}`, 6); sh(g, box(x + 2, hz - 196 - b, 84, 54, 0, 1), ['#fff8c0', '#ffd0e0', '#d0f0ff'][i % 9 / 3 | 0], 3); if (i % 2) sh(g, heart(x + 44, hz - 171 - b, 18), '#ff5a7c', 2.6); else text(g, 'GO!', x + 44, hz - 168 - b, 30, '#e8503c'); } }
  for (let km = 1; km < 5; km++) { const x = at(TOTAL * km / 5); if (x < V.left - 60 || x > V.right + 60) continue; pen(g, `M${x} ${hz + 12} v-120`, 11); pen(g, `M${x} ${hz + 12} v-120`, 6, '#c87848'); sh(g, rr(x - 42, hz - 164, 84, 58, 12), '#ff7a3c', 3.4); text(g, km + 'K', x, hz - 134, 34, '#fff'); }
  const ax = at(TOTAL - 20), arch = ax > V.left - 320 && ax < V.right + 320; for (let i = 1; i < 6; i++) { const x = at(TOTAL - 66 - i * 74); if (x > V.left - 40 && x < V.right + 40) cone(g, x, hz + 14, .72); } if (arch) archFar(g, ax, y0);
  for (const o of M.obs) { const x = at(o.x); if (x < V.left - 120 || x > V.right + 120) continue; if (o.kind === 'cone') cone(g, x, y0 + 4, L.Z * .54); else { const k = L.Z * .5; g.drawImage(V.sheet('pile', 200, 110, pile), x - 100 * k, y0 + 6 - 89 * k, 200 * k, 110 * k); } }
  /* the turkey, always just ahead; then the two of them */
  const k = L.Z * .19, slow = M.v < 30 && fin, v = slow ? 0 : clamp(M.v / 160, .25, 1), md = M.phase === 'medal' || (fin && M.ft > 1.5), wob = M.slow > 0 ? sin(t * 30) * 5 * still() : 0; if (still()) for (let i = 0; i < 5; i++) if (v > .6 && !M.y) { const u = (t * 3 + i / 5) % 1; g.globalAlpha = (1 - u) * .7; g.save(); g.translate(L.jx - 30 - u * 90, y0 - 4 - sin(u * PI) * 24); g.rotate(u * 6 + i); fill(g, el(0, 0, 7, 4), AUT[i]); g.restore(); g.globalAlpha = 1; }
  const tx = fin ? lerp(L.jx + 124 * L.Z, L.jx + 78 * L.Z, sm(M.ft, .2, 1.2)) : L.jx + (122 + sin(t * .7) * 12) * L.Z; fill(g, el(tx, y0 - 12, 34, 7), 'rgba(110,40,60,.3)'); turkey(g, tx, y0 - 12 - M.ty * L.Z - (slow ? abs(sin(t * 7)) * 14 * still() : 0), L.Z * .43, slow ? 0 : M.ph, slow ? -1 : 1, M.ty > 0);
  for (const [who, x, y, u, p] of [['f', L.jx - GAP * L.Z, y0 - 16, M.fy, M.ph + 1.9], ['j', L.jx + wob, y0 + 6, M.y, M.ph]]) { const z = 1 - u * .003; fill(g, el(x, y, 62 * k * 2.4 * z, 11 * z), 'rgba(110,40,60,.3)'); runner(g, x, y - u * L.Z * .74, k, who, { ph: p, v, air: u > 0, cheer: slow, medal: md, expr: slow ? 'joy' : who === 'j' && M.slow > 0 ? 'wow' : u > 0 ? 'joy' : 'grin' }); }
  if (arch) archNear(g, ax, y0); fill(g, box(V.left - 4, y0 + 200, w, V.bottom - y0, 0, 1), '#8ab83c'); band(g, 'near', 260, q => { q.translate(0, -50); nearPic(q); }, y0 + 40, d * 1.12);
  if (still()) { const r = R(5); for (let i = 0; i < 20; i++) { const x = wrap(r() * (vw + 160) - d * 1.1 - t * 50, vw + 160) + V.left - 80, y = wrap(r() * H + t * (40 + r() * 50), H) + V.top; g.save(); g.translate(x + sin(t * 1.4 + i) * 22, y); g.rotate(t * 2 + i); g.scale(1, .3 + abs(sin(t * 2 + i)) * .7); sh(g, 'M0 -10 L4 -3 L12 -4 L7 2 L9 9 L0 6 L-9 9 L-7 2 L-12 -4 L-4 -3 Z', AUT[i % 5], 1.6); g.restore(); } }
  if (M.phase === 'medal') { const u = sm(M.mt, 0, 1.1), x = L.tall ? 0 : 190, y = L.tall ? -300 : -190; g.save(); g.translate(x, y); g.scale(max(.01, u), max(.01, u)); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * TAU / 16 + t * .25 * still()); fill(g, Q('M-15 -84 L-34 -230 H34 L15 -84 Z'), i % 2 ? 'rgba(255,240,150,.85)' : 'rgba(255,255,255,.65)'); g.restore(); } g.rotate(sin(t * 1.6) * .06 * still()); const s = 'M-9 -340 L-26 -90 M9 -340 L26 -90'; pen(g, s, 25); pen(g, s, 17, '#ff7a3c'); medal(g, 0, 0, 1.35); g.restore(); }
}
function draw(g) {
  if (M.phase === 'room') drawRoom(g); else drawRun(g);
  for (const q of parts) { g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.globalAlpha = min(1, q.life * 1.6); sh(g, q.s > 5 ? star(0, 0, q.s * 1.6, .45, 5) : el(0, 0, q.s * 1.6, q.s), q.c, 1.6); g.restore(); } g.globalAlpha = 1;
  for (const s of says) S0.say(g, s.text, clamp(s.x, V.left + 120, V.right - 120), s.y, min(1, s.life * 2), 1.2);
}

/* ------------------------------------------------------------------ the clip viewer, input and wiring */
const vid = $('mvid'), pic = $('mimg');
function watch(i) {
  const c = ITEMS[i], photo = c.kind === 'photo'; $('mcap').textContent = ''; $('mview').hidden = false; vid.hidden = photo; pic.hidden = !photo;
  if (photo) { pic.classList.toggle('wide', !c.tall); pic.alt = c.title; pic.src = `media/${c.id}.jpg`; }
  else { vid.classList.toggle('wide', !c.tall); vid.muted = !G.sound; vid.loop = true; vid.poster = `media/${c.id}.jpg`; vid.src = `media/${c.id}.mp4`; const p = vid.play(); if (p && p.catch) p.catch(() => { /* she can press play herself */ }); }
  $('mclose').focus();
}
function closeView() { vid.pause(); vid.removeAttribute('src'); vid.load(); pic.removeAttribute('src'); $('mview').hidden = true; }
vid.addEventListener('error', () => { if (!$('mview').hidden && vid.getAttribute('src')) $('mcap').textContent = "This clip isn't loaded here."; });
pic.addEventListener('error', () => { if (!$('mview').hidden && pic.getAttribute('src')) $('mcap').textContent = "This photo isn't loaded here."; });
cv.addEventListener('pointerdown', e => {
  if (!active || !L || !$('mcard').hidden || !$('mview').hidden) return; const [x, y] = V.at(e);
  if (M.phase === 'run') { jump(); e.preventDefault(); return; }
  if (M.phase !== 'room') return;
  const i = L.frames.findIndex(f => x > f.x - 14 && x < f.x + f.w + 14 && y > f.y - 14 && y < f.y + f.h + 14); if (i >= 0) { watch(i); return; }
  if (abs(x - L.bench.x) < 140 && abs(y - (L.bench.y - 20)) < 84) startRun();
});
addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape' && !$('mview').hidden) { closeView(); return; }
  if (!$('mcard').hidden || !$('mview').hidden || (e.target && e.target.tagName === 'BUTTON')) return;
  if (M.phase === 'run' && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) jump(); }
  else if (M.phase === 'room') { const i = '12345'.indexOf(e.key); if (i >= 0) watch(i); else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); startRun(); } }
});
const soundLabel = () => { $('msound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('msound').setAttribute('aria-pressed', G.sound); };
$('msound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
$('mleave').addEventListener('click', () => { if (M.phase !== 'room') { M.phase = 'room'; setStep(); } else G.go('map'); });
$('mhang').addEventListener('click', () => { $('mcard').hidden = true; M.earned = true; M.phase = 'room'; setStep(); burst(L.hook.x, L.hook.y + 150, 30); });
$('mclose').addEventListener('click', closeView);
$('mview').addEventListener('click', e => { if (e.target === $('mview')) closeView(); });

G.scenes.medal = {
  resize: layout, frame(dt) { if (!L) return; update(min(dt, .05)); draw(V.on(G.cx)); G.cx.setTransform(1, 0, 0, 1, 0, 0); },
  enter() { active = true; $('mui').hidden = false; M.phase = 'room'; layout(); setStep(); soundLabel(); cv.setAttribute('aria-label', 'The medal room: clips and photos from the first 5K in gold frames, and Jana and Meher warming up by a bench. The frames and the running shoes on the bench can be tapped.'); },
  leave() { active = false; if (!$('mview').hidden) closeView(); $('mcard').hidden = true; $('mui').hidden = true; V.clear(); },
  debug: { V, M, get L() { return L; }, startRun, jump, watch, TOTAL }
};
})();
