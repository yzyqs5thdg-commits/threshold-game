/* toon-girl.js — the two of them from the opening film, whole, in any pose and any clothes: standing, walking, running, sitting, dancing, seen from the front, the
   side or behind. Every place in the gallery draws them with this, so they are the same two girls everywhere.

   It is given where the joints are (J) and draws round them, in the measure of toon-body.js: shoulders at 224, waist 372, hips 480, floor 938, across the page and
   down it. J: { neck, hip: places on the page; rot, kx, ky: how the trunk is turned, squeezed by turning and stretched; head: where the neck enters the head;
   turn: which way the trunk faces (0 to us, a quarter turn to the right is 1.57); back: seen from behind; arm / leg: { L, R: { p: three places, z: how much
   nearer than she is } } }. s.behind: her face is turned away.

     G.girl.paint(g, who, J, face, clothes, part)   part: 'all', or 'body', 'legs', 'arms' where they are to be put down one in front of another
     G.girl.stand(pose)                             the joints of someone standing, walking, running or cheering
     G.girl.fit(who, state)                         what she has on
     G.girl.dressed(who, outfit)                    the clothes for one of the outfits in a list (people.js, booth.js)
     G.girl.upper(dx, dy, turn), G.girl.reach(J, d, at, how, angle)    head and shoulders, and a hand put somewhere
     G.girl.look(expr, t, who)                      her face for one of the names the places use: smile, joy, grin, happy, yum
   and G.figure, G.head and G.headFront, which every place already calls. */
(() => {
'use strict';
const G = window.G, K = G && G.cast, B = G && G.body; if (!K || !B) return;
const { sin, cos, max, min, abs, PI, hypot, atan2, sqrt } = Math, TAU = PI * 2, { CAST, INK, COAT, fill, line, smooth, lock, fur, hand, face, hairBack, hairFront, hoops } = K, { P, cloth, cut, top, coat0, SHOES, SLEEVES, sleeve, half, handAt, bowAt } = B;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => max(a, min(b, v)), HEAD = .7, THIGH = 206, SHIN = 212, FLOOR = 480 + THIGH + SHIN + 40, HIP = 480;        /* she is six heads tall */

/* ---- her clothes. The film's: big fur coats, and what goes under them; a running kit; a summer skirt. Anything a place asks for in colours of its own is cut from
   those colours; whatever has been chosen in the closet comes before all of it. */
const chain = g => { line(g, P('M-44 192 Q0 250 44 192'), 2.8, '#d9a02e'); g.fillStyle = '#f2c14a'; g.beginPath(); g.arc(0, 221, 5, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }, ring = g => hoops(g, {}, 23), DENIM = ['#46618e', 'denim', '#2c4066'];
const FITS = {
  coat: { j: { top: { neck: 'scoop', f: '#241722', hem: 384 }, low: { f: DENIM, k: 26, h: 21, len: 846 }, coat: { f: '#f6e7cd', fur: COAT.j, hem: 540 }, shoes: { kind: 'boot', f: ['#7a2438', 'leather'], up: 704 }, neck: chain, ear: ring },
    f: { top: { neck: 'scoop', f: '#c22138', hem: 384 }, low: { f: ['#2c2734', 'leather'], k: 25, h: 20, len: 846 }, coat: { f: '#241c2a', fur: COAT.f, hem: 540 }, shoes: { kind: 'boot', f: ['#5a3524', 'leather'], up: 704 }, neck: chain, ear: ring } },
  run: { j: { top: { neck: 'tank', f: ['#a8508e', 'rib', '#8a3a74'], hem: 392 }, low: { f: '#5a2a50', k: 24, h: 15, len: 830 }, shoes: { kind: 'sneaker', f: '#f7f0e4', mark: '#d84a8c', big: 1 }, hair: 'pony' },
    f: { top: { neck: 'tank', f: ['#3a3a48', 'rib', '#24242e'], hem: 392 }, low: { f: '#24242e', k: 24, h: 15, len: 830 }, shoes: { kind: 'sneaker', f: '#f7f0e4', mark: '#e8843c', big: 1 }, hair: 'pony' } },
  skirt: { j: { top: { neck: 'cami', f: '#fdf3e0', hem: 372, x: 'lace', xc: '#fff' }, low: { f: ['#fbf0c8', 'floral', '#f08aa8', '#7fb0e0'], hem: 640, w: 150, bow: 1, bowc: '#f7a8c0' }, shoes: { kind: 'sneaker', f: '#f7f0e4', mark: '#f08aa8' }, neck: chain, ear: ring },
    f: { dress: { neck: 'square', f: ['#fffaf0', 'daisy', '#f7d777'], sl: 'puff', sk: { hem: 640, w: 150 }, sash: '#f2b84a' }, shoes: { kind: 'sneaker', f: '#f7f0e4', mark: '#f2b84a' }, neck: chain, ear: ring } }
};
const cuts = {
  coat: (w, c, n) => ({ top: { neck: 'crew', f: n.trim || c.dark, hem: 384 }, low: { f: c.leg, k: 26, h: 21, len: 846 }, coat: { f: c.top, lapel: c.trim || c.dark, hem: 560, flare: 8, btn: '#f2c14a', two: 1, collar: c.trim || c.dark }, shoes: { kind: 'boot', f: [c.shoe, 'leather'], up: 720 }, ear: ring }),
  run: (w, c, n) => ({ top: Object.assign({ neck: n.off ? 'off' : n.bare ? 'tank' : w === 'j' ? 'scoop' : 'crew', f: n.knit ? [c.top, 'cable', c.dark] : c.top, f2: c.top, sl: n.bare ? 0 : 'long', hem: 384 }, n.lace ? { x: ['lace', 'ruffle'], xc: '#fff' } : n.buttons ? { x: 'buttons', xc: '#f2c14a', neck: 'v' } : {}), low: { f: c.leg, k: 25, h: 21, len: 846, belt: '#5a3524' }, shoes: { kind: 'boot', f: [c.shoe, 'leather'], up: 760 }, neck: chain, ear: ring }),
  skirt: (w, c, n) => ({ dress: { neck: n.kind === 'dress' ? 'sweet' : 'scoop', straps: 1, f: c.top, sk: { hem: 620, w: 140 } }, shoes: { kind: 'heel', f: c.shoe, strap: 1 }, neck: chain, ear: ring })
};
/* going out: what they wear where a place asks for neither coats nor running kit */
FITS.out = { j: { top: { neck: 'off', f: ['#fbf4e6', 'rib', '#e4d6bc'], sl: 'long', hem: 384 }, low: { f: DENIM, k: 27, h: 23, len: 846, belt: '#7a4a2c' }, shoes: { kind: 'boot', f: ['#7a2438', 'leather'], up: 760 }, neck: chain, ear: ring }, f: { top: { neck: 'square', f: ['#1f1a24', 'velvet'], sl: 'long', hem: 384 }, low: { f: ['#c9a06a', 'croc', '#a87f4a'], hem: 566, w: 104, wave: 0, belt: '#1f1a24' }, tights: '#2c2430', shoes: { kind: 'boot', f: ['#1f1a24', 'leather'], up: 700 }, neck: chain, ear: ring } };
/* for the ring, and for under the water */
const MASK = c => ({ hat(g) { const p = P('M-88 -34 Q0 -52 92 -34 C102 -10 96 26 74 38 Q44 48 24 30 Q4 14 -16 30 Q-40 48 -70 38 C-94 26 -98 -10 -88 -34 Z'), q = P('M-76 -23 Q0 -39 80 -23 C87 -6 82 18 66 26 Q44 34 30 19 Q4 -2 -22 19 Q-38 34 -62 26 C-80 18 -84 -6 -76 -23 Z'); fill(g, q, 'rgba(190,240,255,.2)'); line(g, q, 15); line(g, q, 8.4, c); fill(g, P('M-64 -20 L-46 -23 L-58 4 L-72 6 Z M36 -26 L46 -25 L34 2 L28 -2 Z'), 'rgba(255,255,255,.62)'); for (const d of [-1, 1]) { line(g, P(`M${d * 84} -6 L${d * 108} -12`), 15); line(g, P(`M${d * 84} -6 L${d * 108} -12`), 8, c); } const n = P('M40 66 Q84 88 102 40 L112 -122 Q112 -150 128 -164'); line(g, n, 20); line(g, n, 13, '#d4f43c'); line(g, P('M108 -34 L112 -110'), 3.4, '#fbffd0'); line(g, P('M112 -122 Q112 -150 128 -164'), 13, '#ff7a4c'); }, strap(g) { line(g, P('M-104 -8 Q0 16 104 -8'), 15); line(g, P('M-104 -8 Q0 16 104 -8'), 9, c); } });
FITS.box = { j: { top: { neck: 'tank', f: ['#d84a9c', 'rib', '#b83484'], hem: 392 }, low: { f: ['#f7d54a', 'satin', '#e0b020'], k: 50, h: 56, len: 574, belt: '#fff8ee', side: '#d84a9c' }, shoes: { kind: 'boot', f: ['#d84a9c', 'leather'], up: 730 }, glove: '#e2303c', hair: 'pony', ear: ring }, f: { top: { neck: 'tank', f: ['#26242e', 'rib', '#14121a'], hem: 392 }, low: { f: ['#5a4ad0', 'satin', '#4334a8'], k: 50, h: 56, len: 574, belt: '#fff8ee', side: '#f7d54a' }, shoes: { kind: 'boot', f: ['#5a4ad0', 'leather'], up: 730 }, glove: '#2f6ad8', hair: 'pony', ear: ring } };
FITS.swim = { j: Object.assign({ top: { neck: 'cami', f: ['#9cc0f0', 'pin', '#fff'], hem: 392, bow: 1 }, low: { f: '#26222e', k: 50, h: 56, len: 560 }, shoes: { kind: 'fin', f: '#5ab8f4', rib: '#2f7cc4' }, ear: ring }, MASK('#3a3648')), f: Object.assign({ top: { neck: 'cami', f: ['#e8432e', 'polka', '#fff'], hem: 384 }, low: { f: ['#e8432e', 'polka', '#fff'], hem: 540, w: 118, bow: 1, bowc: '#f7d54a' }, shoes: { kind: 'fin', f: '#f2b93a', rib: '#cf8f18' }, ear: ring }, MASK('#3a3648')) };
cuts.dress = cuts.skirt; const made = new Map();
/* → [clothes, extras for the face (hair, make-up), a name for the whole of it] */
function fit(who, st = {}) {
  const kit = /^(swim|box)$/.test(st.outfit), own = !kit && !st.colors && G.closet && G.closet.worn && G.closet.worn(who); if (own) return own; if (st.wear) return st.wear;
  const lk = !kit && who === 'j' && !st.colors && G.look && G.look.outfit !== 'auto' ? G.wardrobe.outfit.find(q => q.id === G.look.outfit) : null, kind = lk ? (lk.kind === 'top' ? 'run' : lk.kind) : st.outfit === 'run' && st.bib === false && !st.run ? 'out' : st.outfit || 'coat', c = lk ? lk.c : st.colors || st.base, hair = who === 'j' && G.look ? { straight: 'straight', pony: 'pony', bun: 'bun', braid: 'braids' }[st.hair || G.look.hair] : 0;
  const key = [who, kind, lk ? lk.id : '', c ? c.top + c.leg + c.shoe : '', hair || '', who === 'j' && G.look ? G.look.lips + G.look.mascara : ''].join('|'); let r = made.get(key); if (r) return r;
  const w = lk && lk.spots ? Object.assign({}, FITS.coat[who], { coat: { f: '#c99a5a', fur: ['#c99a5a', '#5a3418', '#e8c088'], hem: 540 } }) : lk && lk.scarf ? Object.assign({}, FITS.coat[who], { coat: { f: '#22222a', fur: ['#22222a', '#0f0f14', '#4a4a58'], hem: 540 } }) : c ? cuts[kind === 'out' ? 'run' : kind](who, c, lk || {}) : FITS[kind][who];
  const s = { hair: hair || w.hair || 0, mk: {} }; if (who === 'j' && G.look) { const l = G.look.lips; if (l === 'pink') s.mk = { lip: '#e8839c', lipD: '#d8697a' }; else if (l === 'berry') s.mk = { lip: '#a02e58', lipD: '#7e2044' }; }
  r = [w, s, key]; made.set(key, r); return r;
}

/* the clothes for an outfit out of a list: { kind, c: { top, dark, leg, shoe }, dots, pins, jacket, … } */
const sets = new Map();
function dressed(who, o) {
  const key = who + JSON.stringify(o); let w = sets.get(key); if (w) return w; const c = Object.assign({ leg: '#3a3a44', shoe: '#3a2c20' }, o.c), kind = !o.kind || o.kind === 'top' ? 'run' : o.kind;
  if (o.jacket) w = Object.assign(cuts.run(who, Object.assign({}, c, { top: '#f4ede2', dark: '#d8ccb8' }), { bare: 1 }), { coat: { f: [c.top, 'leather'], lapel: c.dark, hem: 430, collar: c.dark, btn: '#d9b45a' } });
  else if (o.spots || o.scarf) w = Object.assign({}, FITS.coat[who], { coat: o.spots ? { f: '#c99a5a', fur: ['#c99a5a', '#5a3418', '#e8c088'], hem: 540 } : { f: '#22222a', fur: ['#22222a', '#0f0f14', '#4a4a58'], hem: 540 } });
  else { w = cuts[kind](who, c, o); if (o.dots) w.top = Object.assign({}, w.top, { neck: 'halter', f: [c.top, 'polka', '#fff'] }); if (o.pins) w.top = Object.assign({}, w.top, { f: [c.top, 'pin', '#b8b4c4'] }); }
  sets.set(key, w); return w;
}

/* ---- her face for a mood. Blinks come at uneven times; the two of them never together */
const blinks = (t, who) => { const p = who === 'f' ? 4.3 : 3.7, u = (t + (who === 'f' ? 1.9 : 0)) % p; return u < .11 || (u > .28 && u < .36 && (t / p | 0) % 3 === 1); };
function look(expr, t, who, still) {
  const b = !still && blinks(t, who); switch (expr) {
    case 'joy': return { mouth: 'open', happy: 1, brow: .7 }; case 'laugh': return { mouth: 'open', happy: 1, brow: .8 }; case 'grin': return { mouth: 'grin', blink: b, brow: .5, lid: .92 }; case 'tongue': return { mouth: 'grin', happy: 1 };
    case 'happy': return { mouth: 'smile', happy: 1, brow: .4 }; case 'yum': return { mouth: 'smile', happy: 1, brow: .6 }; case 'o': case 'wow': return { mouth: 'o', blink: b, brow: 1, lid: 1 }; case 'talk': return { mouth: 'talk', mo: abs(sin(t * 11)), blink: b, lid: .86 };
    case 'smirk': return { mouth: 'smirk', lid: .6, blink: b, browSide: 1 }; default: return { mouth: 'smile', blink: b, lid: .86, brow: .15 }; }
}

/* ---- a limb: round the joints, with a width at each place along it */
function tube(p, W, u0 = 0, u1 = 2, n = 14) {
  const L = [], R = [], at = u => { const i = u < 1 ? 0 : 1, k = u - i; return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; }, dir = i => { const x = p[i + 1][0] - p[i][0], y = p[i + 1][1] - p[i][1], h = hypot(x, y) || 1; return h < 6 ? [0, 1] : [x / h, y / h]; }, d0 = dir(0), d1 = dir(1);
  for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), q = at(u), k = clamp((u - .72) / .56, 0, 1), e = k * k * (3 - 2 * k); let nx = lerp(d0[0], d1[0], e), ny = lerp(d0[1], d1[1], e); const h = hypot(nx, ny) || 1; nx /= h; ny /= h; const w = W(u); L.push([q[0] - ny * w, q[1] + nx * w]); R.unshift([q[0] + ny * w, q[1] - nx * w]); }
  const s = 'M' + L[0].map(f1).join(' ') + bend(L) + 'L' + R[0].map(f1).join(' ') + bend(R) + 'Z'; return K.P(s);
}
const f1 = v => v.toFixed(1), bend = l => { let s = ''; for (let i = 1; i < l.length - 1; i++) s += `Q${f1(l[i][0])} ${f1(l[i][1])} ${f1((l[i][0] + l[i + 1][0]) / 2)} ${f1((l[i][1] + l[i + 1][1]) / 2)}`; const e = l[l.length - 1]; return s + `L${f1(e[0])} ${f1(e[1])}`; };
const knots = l => u => { for (let i = 1; i < l.length; i++) if (u <= l[i][0]) { const a = l[i - 1], b = l[i], k = (u - a[0]) / (b[0] - a[0] || 1); return lerp(a[1], b[1], k * k * (3 - 2 * k)); } return l[l.length - 1][1]; };
const LEG = knots([[0, 34], [.14, 39], [.25, 38], [.5, 31], [.85, 20.5], [1, 19], [1.1, 18.5], [1.36, 23], [1.6, 17.5], [1.82, 10.8], [2, 9.6]]), ARM = knots([[0, 18], [.3, 16.5], [.9, 12.4], [1, 12.4], [1.3, 13], [1.8, 9.4], [2, 9]]);
const along = (p, u) => { const i = u < 1 ? 0 : 1, k = min(1, u - i); return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; }, down = y => y < 660 ? (y - HIP) / 180 : 1 + (y - 660) / 186;
/* the shadow down one side of a limb, in ink wash, and its outline */
const inked = (g, p, f, sh, lw = 4.2, dx = -9) => { g.fillStyle = f; g.fill(p); if (sh) { g.save(); g.clip(p); g.translate(dx, 5); g.lineWidth = 12; g.strokeStyle = sh; g.globalAlpha = .5; g.stroke(p); g.restore(); } line(g, p, lw); };

function legD(g, who, C, L, w, J) {
  const p = L.p, lo = w.low && (w.low.k || w.low.len) ? w.low : null, sh = w.shoes, side = abs(J.turn) > .75 && abs(J.turn) < 2.4, d = side ? (sin(J.turn) >= 0 ? 1 : -1) : L.k, a = clamp(atan2(p[1][0] - p[2][0], p[2][1] - p[1][1]), -1.5, 1.5) * (hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) < 60 ? .3 : side ? 1 : .8);
  if (sh && sh.kind === 'fin') { const b = atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]) - PI / 2; g.save(); g.translate(p[2][0], p[2][1]); g.rotate(b); const q = P('M-15 -16 C-20 10 -26 34 -40 74 Q-50 122 -44 168 Q-22 184 -8 170 Q8 188 22 170 Q38 180 46 164 Q48 118 38 74 C26 34 20 10 15 -16 Z'); g.fillStyle = cloth(sh.f); g.fill(q); g.save(); g.clip(q); for (const x of [-22, 0, 22]) line(g, P(`M${x * .5} 30 L${x * 1.3} 176`), 7, sh.rib); g.lineWidth = 12; g.strokeStyle = 'rgba(40,10,50,.22)'; g.translate(-8, 0); g.stroke(q); g.restore(); line(g, q, 4.2); g.restore(); }
  const shoe = kind => { if (!sh || sh.kind === 'fin' || (kind === 'boot') !== (sh.kind === 'boot')) return; g.save(); g.translate(p[2][0], p[2][1]); g.rotate(a); g.scale(J.back && !side ? .8 : .92, .95); g.translate(-d * 48, -846); SHOES[sh.kind](g, d, Object.assign({ who }, sh)); g.restore(); };
  if (!sh) { g.save(); g.translate(p[2][0], p[2][1]); g.rotate(a); g.translate(-d * 48, -846); const q = P(`M${d * 37} 838 C${d * 34} 860 ${d * 34} 874 ${d * 44} 882 L${d * 84} 884 C${d * 92} 876 ${d * 74} 860 ${d * 58} 838 Z`); inked(g, q, C.skin); g.restore(); }
  if (sh && sh.kind !== 'boot') shoe();
  const full = tube(p, LEG); inked(g, full, w.tights ? cloth(w.tights) : C.skin, w.tights ? 'rgba(40,10,40,.5)' : C.shade); if (!w.tights) line(g, K.P(`M${f1(p[1][0] - 9)} ${f1(p[1][1] + 6)} q9 7 18 0`), 2.4, C.shade);
  const wide = lo && (lo.h || 22) > 23; if (!lo) shoe('boot');
  if (lo) { const u = down(lo.len || 846), kw = lo.k || 26, hw = lo.h || 22, wd = knots([[0, 34], [.14, 41], [.25, 41], [.5, 34], [1, min(kw, hw + 5)], [1.4, max(hw, lerp(kw, hw, .4))], [2, hw]]), end = u >= 1.98 ? (wide ? 2.12 : 2.04) : u, q = tube(p, x => wd(min(2, x)), 0, end); g.fillStyle = cloth(lo.f); g.fill(q); g.save(); g.clip(q); g.translate(-10, 5); g.lineWidth = 16; g.strokeStyle = 'rgba(40,10,50,.24)'; g.stroke(q); g.translate(10, -5); const k = along(p, 1); line(g, K.P(`M${f1(k[0] - kw * .8)} ${f1(k[1] - 4)} q${kw * .7} 9 ${kw * 1.3} 1 M${f1(k[0] - kw * .7)} ${f1(k[1] + 9)} q${kw * .5} 7 ${kw} 2`), 2.4, 'rgba(30,10,40,.36)'); if (lo.side) { g.translate(L.k * kw * .8, 0); line(g, K.P(`M${p[0].map(f1).join(' ')} L${p[1].map(f1).join(' ')} L${p[2].map(f1).join(' ')}`), 8, lo.side); } g.restore(); line(g, q, 4.2); }
  if (lo && !wide) shoe('boot');
  if (wide) { /* a wide hem falls over the boot */ g.save(); g.beginPath(); g.rect(-900, along(p, 2.0)[1] - 4, 1800, 400); g.clip(); shoe('boot'); g.restore(); }
  if (w.warm) { const q = tube(p, knots([[1.1, 34], [1.5, 30], [1.95, 33]]), 1.12, 1.96); g.fillStyle = cloth(w.warm.f); g.fill(q); line(g, q, 4); }
}
/* a skirt hangs from her waist and lies over whatever her legs are doing */
function skirtD(g, w, J, C) {
  const o = w.dress ? Object.assign({}, w.dress.sk, { f: w.dress.sk.f || w.dress.f }) : w.low; if (!o || o.k || o.len) return; const f = o.f, hem = o.hem || 560, u = clamp(down(hem), .2, 1.9), T = J.T, ql = along(J.leg.L.p, u), qr = along(J.leg.R.p, u), dv = [0, 0]; for (const L of [J.leg.L, J.leg.R]) { const a = u < 1 ? L.p[0] : L.p[1], b = u < 1 ? L.p[1] : L.p[2], h = hypot(b[0] - a[0], b[1] - a[1]); if (h > 40) { dv[0] += (b[0] - a[0]) / h; dv[1] += (b[1] - a[1]) / h; } else dv[1] += .5; }
  const h = hypot(dv[0], dv[1]) || 1, dx = dv[0] / h, dy = dv[1] / h, nx = dy, ny = -dx, pr = q => q[0] * nx + q[1] * ny, [a, b] = pr(ql) < pr(qr) ? [ql, qr] : [qr, ql], e = max(34, (o.w || 110) - 48) * (J.sit > .5 ? .8 : 1), sw = J.swing || 0, E1 = [a[0] - nx * e + sw, a[1] - ny * e], E2 = [b[0] + nx * e + sw, b[1] + ny * e], y0 = o.low ? 408 : 380, under = J.sit > .5 && abs(E1[1] - E2[1]) > 30 ? (E1[1] > E2[1] ? E1 : E2) : null, wl = T(-60, y0), wr = T(60, y0), hl = T(-94, 462), hr = T(94, 462), n = 7;
  let d = `M${wl.map(f1).join(' ')} Q${T(-84, y0 + 34).map(f1).join(' ')} ${hl.map(f1).join(' ')} ${under === E1 ? `Q${T(-104, 520).map(f1).join(' ')} ` : 'L'}${E1.map(f1).join(' ')}`; for (let i = 1; i <= n; i++) { const m = [lerp(E1[0], E2[0], (i - .5) / n) + dx * 15, lerp(E1[1], E2[1], (i - .5) / n) + dy * 15], q = [lerp(E1[0], E2[0], i / n), lerp(E1[1], E2[1], i / n)]; d += ` Q${m.map(f1).join(' ')} ${q.map(f1).join(' ')}`; } d += (under === E2 ? ` Q${T(104, 520).map(f1).join(' ')} ` : ' L') + `${hr.map(f1).join(' ')} Q${T(84, y0 + 34).map(f1).join(' ')} ${wr.map(f1).join(' ')} Z`;
  const p = K.P(d), mx = (hl[0] + hr[0]) / 2; g.save(); g.translate(mx, 0); g.fillStyle = cloth(f); g.save(); g.translate(-mx, 0); g.fill(p); g.clip(p); for (let i = 1; i < n; i++) { const k = i / n, a2 = [lerp(E1[0], E2[0], k), lerp(E1[1], E2[1], k)], b2 = [lerp(wl[0], wr[0], k), lerp(wl[1], wr[1], k)]; line(g, K.P(`M${a2.map(f1).join(' ')} Q${f1(lerp(a2[0], lerp(hl[0], hr[0], k), .6))} ${f1(lerp(a2[1], hl[1], .6))} ${f1(lerp(b2[0], a2[0], .22))} ${f1(lerp(b2[1], a2[1], .22))}`), i % 2 ? 2.4 : 9, i % 2 ? 'rgba(40,10,40,.34)' : 'rgba(60,20,60,.12)'); } g.lineWidth = 26; g.strokeStyle = 'rgba(60,20,60,.14)'; g.translate(-10, 0); g.stroke(p); g.restore(); g.restore(); line(g, p, 4.2);
  J.F(() => { const q = P(`M-60 ${y0 - 6} H60 L62 ${y0 + 10} H-62 Z`); g.fillStyle = cloth(o.belt || (w.dress && w.dress.sash) || f); g.fill(q); line(g, q, 3.4); if (o.bow || (w.dress && w.dress.sash)) bowAt(g, o.bow === 1 ? 0 : 44, y0 + 4, .6, o.bowc || (w.dress && w.dress.sash) || f); });
}
/* one bone, rounded at both ends */
const bone = (a, b, r1, r2) => { const h = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h, ny = (b[0] - a[0]) / h, q = new Path2D(), t = atan2(ny, nx); q.moveTo(a[0] + nx * r1, a[1] + ny * r1); q.arc(a[0], a[1], r1, t, t + PI); q.lineTo(b[0] - nx * r2, b[1] - ny * r2); q.arc(b[0], b[1], r2, t + PI, t + TAU); q.closePath(); return q; };
/* an arm held up in front of her is two drawings: the upper arm, which her hair falls over like the rest of her, and the forearm, which is nearer than anything */
function halfArm(g, who, C, A, w, fore) {
  const [a, b, c] = A.p, k = A.k, co = w.coat && !w.coat.cape && w.coat, d = w.dress || w.top, sl = d && !(d.neck === 'one' && k < 0) && d.sl, long = /long|bell|bishop|flare/.test(sl || ''), f = co ? co.f : long ? d.f2 || d.f : 0, at = fore ? b : a, end = fore ? [lerp(b[0], c[0], .8), lerp(b[1], c[1], .8)] : b, cloth0 = (x, y) => { if (co && co.fur) { const h = hypot(end[0] - at[0], end[1] - at[1]) || 1, nx = -(end[1] - at[1]) / h, ny = (end[0] - at[0]) / h, q = (p, r) => [p[0] + nx * r, p[1] + ny * r], m = [lerp(at[0], end[0], .5), lerp(at[1], end[1], .5)]; fur(g, [q(at, -x), q(m, -x * 1.04), q(end, -y), q(end, y), q(m, x * 1.04), q(at, x)], ...co.fur, 5, 11); } else { const p = bone(at, end, x, y); g.fillStyle = cloth(f); g.fill(p); g.save(); g.clip(p); g.translate(k * -8, 5); g.lineWidth = 12; g.strokeStyle = 'rgba(30,10,40,.2)'; g.stroke(p); g.restore(); line(g, p, 4.2); } };
  if (!fore) { inked(g, bone(a, b, 17, 13), C.skin, C.shade, 4, k * -7); if (f) cloth0(24, 20); else if (sl && SLEEVES[sl]) SLEEVES[sl](g, [a, [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5)], b], d.f2 || d.f); return; }
  /* the forearm runs into the hand without a line between them */
  const h = hypot(c[0] - b[0], c[1] - b[1]) || 1, ux = (c[0] - b[0]) / h, uy = (c[1] - b[1]) / h; inked(g, bone(b, c, 13, 9.4), C.skin, C.shade, 4, k * -6); if (how1(A) !== 'none') { const z = .68 * (A.hs || 1); g.save(); g.translate(c[0], c[1]); g.rotate(atan2(uy, ux) + PI / 2 + (A.turn || 0)); g.scale(z, z); g.translate(0, -26); hand(g, who, how1(A), A.flip || k * -1); g.restore(); const e = q => [c[0] + ux * q, c[1] + uy * q]; line(g, P(`M${e(-16).join(' ')} L${e(7).join(' ')}`), 15, C.skin); }
  if (f) { cloth0(21, 18); if (!(co && co.fur)) { const nx = -uy, ny = ux, q = v => [end[0] + ux * v, end[1] + uy * v]; line(g, P(`M${[-1, 1].map(m => { const e = q(6); return (e[0] + nx * m * 16) + ' ' + (e[1] + ny * m * 16); }).join(' L')}`), 3); } }
}
const how1 = A => A.how || 'open';
function armD(g, who, C, A, w, how, turn, join) {
  const p = A.p, skin = tube(p, ARM), pts = [p[0], [p[1][0] * 1.5 - (p[0][0] + p[2][0]) * .25, p[1][1] * 1.5 - (p[0][1] + p[2][1]) * .25], p[2]], a = atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]), k = A.k;
  g.save(); g.translate(p[2][0], p[2][1]); g.rotate(a - PI / 2 + (turn || 0)); if (how === 'rest') { g.translate(0, 3); g.scale(1.06, 1.06); handAt(g, C, -k); } else if (!w.glove && how !== 'none') { const z = .68 * (A.hs || 1); g.rotate(PI); g.scale(z, z); g.translate(0, -26); hand(g, who, how, A.flip || k * -1); } g.restore();
  inked(g, skin, C.skin, C.shade, 4, k * -7); { const q = new Path2D(); q.arc(p[0][0], p[0][1], 16, 0, TAU); g.fillStyle = C.skin; g.fill(q); }
  const co = w.coat, d = w.dress || w.top, sl = d && SLEEVES[d.sl]; if (sl && !(d.neck === 'one' && k < 0)) sl(g, pts, d.f2 || d.f);
  if (w.glove) { g.save(); g.translate(p[2][0], p[2][1]); g.rotate(a - PI / 2); g.scale(k * 1.12, 1.12); const cf = P('M-21 -34 Q0 -42 21 -34 L25 4 H-25 Z'), th = P('M-30 24 C-60 14 -66 42 -52 60 C-44 70 -32 64 -28 52 Z'), m = P('M-27 2 C-48 12 -52 62 -34 86 C-16 106 28 106 42 82 C54 58 48 14 27 2 Z'); fill(g, th, w.glove); line(g, th, 4.2); fill(g, m, w.glove); g.save(); g.clip(m); fill(g, P('M-60 60 C-20 84 20 80 60 44 V120 H-60 Z'), 'rgba(60,0,30,.24)'); g.globalAlpha = .75; g.beginPath(); g.ellipse(20, 30, 8, 17, -.4, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.restore(); line(g, m, 4.4); line(g, P('M-22 58 Q4 70 32 54'), 3); fill(g, cf, '#fff8ee'); line(g, cf, 4); line(g, P('M-19 -20 Q0 -27 19 -20'), 2.6, w.glove); g.restore(); }
  if (join) { const f = co && !co.cape ? (co.fur ? null : co.f) : sl ? d.f2 || d.f : 0; if (f) { const q = new Path2D(); q.ellipse(p[0][0], p[0][1] + 2, 20, 17, 0, 0, TAU); g.fillStyle = cloth(f); g.fill(q); } }
  if (co && !co.cape) { if (co.fur) { const S = 8, l = [], r = []; for (let i = 0; i <= S; i++) { const u = i / S * 1.72, q = along(p, u), v = along(p, u + .05), dx = v[0] - q[0], dy = v[1] - q[1], h = hypot(dx, dy) || 1, W = lerp(34, 28, i / S) * (i === 0 ? .6 : 1); l.push([q[0] + dy / h * W, q[1] - dx / h * W]); r.unshift([q[0] - dy / h * W, q[1] + dx / h * W]); } fur(g, [...l, ...r], ...co.fur, 5, 11); } else { (SLEEVES[co.sl || 'long'])(g, pts, co.f); } if (co.cuff) { const q = along(p, 1.8), c = cos(a), s = sin(a), at = (x, y) => [q[0] + c * x - s * y, q[1] + s * x + c * y]; fur(g, [at(-15, -26), at(12, -24), at(14, 24), at(-15, 26)], ...co.cuff, 8, 12); } }
}
/* from behind: hair from the crown to her back, parted, and nothing of her face but the edge of a cheek */
function behind(g, who, s) {
  const C = s.dye ? Object.assign({}, CAST[who], s.dye) : CAST[who], sw = s.sway || 0, L = s.long || 1, V = who === 'f' ? 1.1 : 1; hairBack(g, who, s); if (/pony|bun|braids/.test(s.hair || '')) { const p = P(`M${-98 * V} -20 C${-108 * V} -150 ${108 * V} -150 ${98 * V} -20 C${96 * V} 40 60 84 0 88 C-60 84 ${-96 * V} 40 ${-98 * V} -20 Z`), q = g.createLinearGradient(0, -130, 0, 90); q.addColorStop(0, C.hair[1]); q.addColorStop(1, C.hair[0]); fill(g, p, q); g.save(); g.clip(p); for (let i = -5; i <= 5; i++) line(g, P(`M${i * 20} 100 Q${i * 24} -20 ${i * 5} -128`), abs(i) % 2 ? 2 : 4, abs(i) % 2 ? C.line : C.streak); g.restore(); line(g, p, 4.6, C.line); if (s.hair === 'pony') { for (const [x, l, w, ph] of [[-16, 330, 36, .4], [18, 320, 34, 2.2], [2, 352, 40, 3.6]]) lock(g, C, 0, -70, x, l * L * .9, w, 16, ph + (s.wob || 0), sw * 1.3, { curl: x }); g.fillStyle = '#f0508c'; g.beginPath(); g.ellipse(0, -66, 26, 12, 0, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = C.line; g.stroke(); } return; }
  const amp = who === 'f' ? 20 : 14; for (const [x, dx, l, w, ph] of [[-78, -34, 356, 38, .4], [78, 34, 360, 38, 2.1], [-50, -26, 392, 42, 3.1], [50, 26, 396, 42, 4.6], [-18, -14, 404, 40, 5.4], [20, 12, 410, 40, 1.2]]) lock(g, C, x * .5 * V, -112, (dx + x * .5) * V, l * L, w, amp, ph + (s.wob || 0), sw, { curl: x * -.12 });
  const p = P(`M0 -130 C${-60 * V} -138 ${-112 * V} -96 ${-116 * V} -20 C${-60} -50 -30 -84 0 -118 C30 -84 60 -50 ${116 * V} -20 C${112 * V} -96 ${60 * V} -138 0 -130 Z`), q = g.createLinearGradient(0, -136, 0, -20); q.addColorStop(0, C.hair[0]); q.addColorStop(1, C.hair[1]); fill(g, p, q); g.save(); g.clip(p); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) line(g, P(`M${d * 3} ${-122 + i * 2} C${d * (30 + i * 10)} ${-128 + i * 8} ${d * (70 + i * 9)} ${-96 + i * 8} ${d * (92 + i * 7)} ${-30 + i * 4}`), i % 2 ? 3 : 1.8, i % 2 ? C.hi : C.line); g.restore(); line(g, p, 4.4, C.line);
}

function paint(g, who, J, s0, w, part = 'all') {
  const s = Object.assign({ wob: 0, sway: 0 }, s0), C = s.mk ? Object.assign({}, CAST[who], s.mk) : CAST[who], all = part === 'all', back = J.back, rear = s.behind == null ? back : s.behind; g.lineCap = g.lineJoin = 'round';
  const F = J.F = f => { g.save(); g.translate(J.neck[0], J.neck[1]); g.rotate(J.rot); g.scale(J.kx, J.ky); g.translate(0, -185); f(); g.restore(); };
  const H = J.head, headed = f => { g.save(); g.translate(H[0], H[1]); g.rotate((s.tilt || 0) + J.rot * (J.free ? 1 : .5)); g.scale(J.hs || HEAD, J.hs || HEAD); g.translate(0, -168 + (s.bob || 0)); f(); g.restore(); };
  const lap = J.sit > .5 && J.leg.L ? Math.sign((J.leg.L.p[1][0] + J.leg.R.p[1][0]) / 2 - H[0]) || 1 : 0, arms = ['L', 'R'].map(k => J.arm[k]).sort((a, b) => a.z - b.z), drawArm = (A, join) => armD(g, who, C, A, w, A.how || 'rest', A.turn, join), high = A => A.p[2][1] < H[1] + 70, front = A => A.front;
  if (part === 'arms') { for (const A of arms) if (front(A)) { if (A.split) halfArm(g, who, C, A, w, 1); else drawArm(A); } return; }
  if (part === 'head') { headed(() => { if (rear) { behind(g, who, s); if (typeof w.strap === 'function') w.strap(g); } else { face(g, who, s); hairFront(g, who, s); for (const k of ['ear', 'eyes', 'hat']) if (typeof w[k] === 'function') w[k](g, who); } }); return; }                    /* over the back of a chair, say */
  const legs = ['L', 'R'].map(k => J.leg[k]).sort((a, b) => a.z - b.z), below = () => { for (const L of legs) legD(g, who, C, L, w, J); };
  if (part === 'legs') { below(); skirtD(g, w, J, C); return; }
  if (J.ground) { const x = (J.leg.L.p[2][0] + J.leg.R.p[2][0]) / 2; g.fillStyle = 'rgba(60,20,50,.24)'; g.beginPath(); g.ellipse(x, FLOOR + 6, 150, 17, 0, 0, TAU); g.fill(); }
  const beside = A => abs(A.p[1][0] - J.neck[0]) > 66 * J.kx && abs(A.p[2][0] - J.hip[0]) > 50, isFar = A => !A.split && !(!all && front(A)) && (A.behind || ((A.z < -24 || beside(A)) && !high(A))), far = arms.filter(isFar), rest = arms.filter(A => !isFar(A) && (all || !front(A)));
  if (!rear) headed(() => hairBack(g, who, s));
  if (w.coat && !w.coat.cape && !back) F(() => { const h = (w.coat.hem || 520) - (J.sit > .5 ? 60 : 0), p = P(`M-60 190 H60 L98 300 L${104 + (w.coat.flare || 0)} ${h} H${-104 - (w.coat.flare || 0)} L-98 300 Z`); fill(g, p, w.coat.fur ? w.coat.fur[1] : '#3c1432'); line(g, p, 4); });
  for (const A of far) drawArm(A); if (part !== 'bust' && (all || !J.apart)) below();
  /* the trunk and what is on it */
  const trunk = () => { const b = P(`M-64 178 C-96 188 -108 202 -104 222 C-88 250 -86 262 -86 292 C-82 330 -58 345 -57 372 C-60 410 -86 430 -86 478 Q-60 ${lap ? 490 : 506} 0 ${lap ? 490 : 506} Q60 ${lap ? 490 : 506} 86 478 C86 430 60 410 57 372 C58 345 82 330 86 292 C86 262 88 250 104 222 C108 202 96 188 64 178 Z`); fill(g, b, C.skin); line(g, b, 4.2); };
  /* the neck belongs to both: its foot is on the shoulders and its top is in the head, so it bends when she tips her head, and the face never leaves it */
  const neck = () => { const hs = J.hs || HEAD, a = (s.tilt || 0) + J.rot * (J.free ? 1 : .5), ca = cos(a), sa = sin(a), U = (x, y) => { x /= hs; y = -y / hs + (s.bob || 0); return [H[0] + hs * (ca * x - sa * y), H[1] + hs * (sa * x + ca * y)]; }, V = J.T, at = (...l) => l.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' '), up = d => `C${at(V(d * 30, 160), U(d * 23, 38), U(d * 26, 84))}`, dn = d => `C${at(U(d * 23, 38), V(d * 30, 160), V(d * 64, 178))}`;
    const n = P(`M${at(V(-64, 178))} ${up(-1)} L${at(U(26, 84))} ${dn(1)} L${at(V(56, 206))} L${at(V(-56, 206))} Z`); fill(g, n, C.skin); if (!back) { g.save(); g.clip(n); g.save(); g.globalAlpha = .7; headed(() => fill(g, P(`M-90 20 H90 V104 Q${(s.t || 0) * 28} 146 -44 102 Z`), C.shade)); g.restore(); F(() => line(g, P('M-42 194 Q-20 204 -8 210 M42 194 Q20 204 8 210'), 2.6, C.shade)); g.restore(); } line(g, P(`M${at(V(-64, 178))} ${up(-1)} M${at(U(26, 84))} ${dn(1)}`), 4.2); };
  F(trunk); neck(); const lo = w.low; if (lo && (lo.k || lo.len)) F(() => { const y = lo.low ? 408 : 380, p = P(`M-60 ${y} H60 C70 ${y + 24} 90 440 89 484 ${lap ? 'C88 506 66 512 40 510 H-40 C-66 512 -88 506 -89 484' : 'Q58 516 0 508 Q-58 516 -89 484'} C-90 440 -70 ${y + 24} -60 ${y} Z`); g.fillStyle = cloth(lo.f); g.fill(p); line(g, K.P(`M-86 484 C-90 440 -70 ${y + 24} -60 ${y} M86 484 C90 440 70 ${y + 24} 60 ${y}`), 4.2); if (lap) line(g, P(`M${-lap * 88} 482 C${-lap * 88} 506 ${-lap * 66} 511 ${-lap * 30} 510`), 4.2); if (!J.sit) line(g, P(`M0 ${y + 14} V500`), 2.6, 'rgba(30,10,40,.55)'); const q = P(`M-60 ${y - 6} H60 L63 ${y + 12} H-63 Z`); g.fillStyle = cloth(lo.belt || lo.f); g.fill(q); line(g, q, 3.4); if (lo.belt && !back) { g.beginPath(); g.roundRect(-12, y - 8, 24, 22, 4); g.lineWidth = 4; g.strokeStyle = '#f2c14a'; g.stroke(); } });
  if (part !== 'bust' && (all || !J.apart)) skirtD(g, w, J, C);
  F(() => { const d = w.dress ? Object.assign({}, w.dress, { hem: 384 }) : w.top; if (d) top(g, who, Object.assign({}, d, { sl: 0 }, back ? { x: 0, neck: /cami|sweet|tube|halter|plunge/.test(d.neck) ? 'tube' : 'crew' } : {}), { [-1]: B.ARMS(-1), 1: B.ARMS(1) }); if (!back && typeof w.neck === 'function') w.neck(g, who);
    if (w.coat) { const h = min(w.coat.hem || 520, J.sit > .5 ? 500 : 900); if (back) { const e = 14 + (w.coat.wide || 0), l = [[-50, 176], [50, 176], [106, 200], [106 + e, 300], [104 + e, h], [0, h + 6], [-104 - e, h], [-106 - e, 300], [-106, 200]]; if (w.coat.fur) fur(g, l, ...w.coat.fur, 14, 14); else { const p = smooth(l); cut(g, p, w.coat.f, { w: 120, y0: 180, y1: h }); line(g, P(`M0 210 V${h}`), 2.6, 'rgba(40,10,40,.4)'); } } else if (w.coat.cape) B.coat(g, w.coat, { [-1]: B.ARMS(-1), 1: B.ARMS(1) }); else { coat0(g, Object.assign({}, w.coat, { hem: h }), null); if (w.coat.hemfur) { const x = half(480) + 14; fur(g, [[-x, h - 14], [0, h - 6], [x, h - 14], [x, h + 16], [0, h + 22], [-x, h + 16]], ...w.coat.hemfur, 9, 12); } } }
    if (s.over && !back) s.over(g); });
  for (const A of arms) if (A.split) halfArm(g, who, C, A, w, 0); for (const A of rest) if ((back || !high(A)) && !A.split) drawArm(A, true);        /* from behind, her hair falls over them */
  headed(() => { if (rear) { behind(g, who, s); if (typeof w.strap === 'function') w.strap(g); return; } face(g, who, s); hairFront(g, who, s); if (typeof w.ear === 'function') w.ear(g, who); if (typeof w.eyes === 'function') w.eyes(g, who); if (typeof w.hat === 'function') w.hat(g, who); if (s.on) s.on(g); });
  for (const A of rest) if (A.split) halfArm(g, who, C, A, w, 1); else if (!back && high(A)) drawArm(A);
}

/* ---- what may be on her front besides: a number to race in, a medal, a delegate's card */
const FRONT = {
  bib(g) { const p = P('M-46 268 H46 V338 H-46 Z'); fill(g, p, '#fffdf6'); fill(g, P('M-46 268 H46 V282 H-46 Z'), '#f0508c'); g.font = '900 40px "Arial Black", Nunito, system-ui'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText('26', 0, 324); line(g, p, 3.4); },
  medal(g) { line(g, P('M-44 184 L0 304 L44 184'), 17); line(g, P('M-44 184 L0 304 L44 184'), 11, '#f0743c'); g.beginPath(); g.arc(0, 326, 30, 0, TAU); g.fillStyle = '#f7c948'; g.fill(); g.lineWidth = 4.2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 326, 20, 0, TAU); g.lineWidth = 3; g.strokeStyle = '#c98a1c'; g.stroke(); fill(g, P('M0 312 l4 9 10 1 -8 7 3 10 -9 -5 -9 5 3 -10 -8 -7 10 -1 Z'), '#c98a1c'); },
  badge(g) { line(g, P('M-42 186 L0 300 L42 186'), 9); line(g, P('M-42 186 L0 300 L42 186'), 5, '#3f78d8'); const p = P('M-26 298 H26 V366 H-26 Z'); fill(g, p, '#cfe4f8'); fill(g, P('M-26 298 H26 V314 H-26 Z'), '#3f78d8'); g.beginPath(); g.arc(0, 334, 9, 0, TAU); g.fillStyle = '#8fb4dc'; g.fill(); line(g, P('M-14 354 H14'), 3, '#8fb4dc'); line(g, p, 3.6); }
}, over = st => { const l = []; if (st.bib) l.push(FRONT.bib); if (st.badge) l.push(FRONT.badge); if (st.medal) l.push(FRONT.medal); return l.length ? g => { for (const f of l) f(g); } : null; };

/* ---- joints, worked out: turns about the three axes, then seen from the front. Lengths in the drawing's own measure */
const rx = (v, a) => [v[0], v[1] * cos(a) - v[2] * sin(a), v[1] * sin(a) + v[2] * cos(a)], ry = (v, a) => [v[0] * cos(a) + v[2] * sin(a), v[1], v[2] * cos(a) - v[0] * sin(a)], rz = (v, a) => [v[0] * cos(a) - v[1] * sin(a), v[0] * sin(a) + v[1] * cos(a), v[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function stand(o) {
  const q = Object.assign({ turn: 0, lean: 0, roll: 0, bob: 0, aL: [0, .1, -.1], aR: [0, .1, -.1], lL: [0, 0], lR: [0, 0], leg: 1 }, o), hipY = (THIGH + SHIN) * q.leg + 40 + q.bob, S = v => { const r = ry(v, q.turn); return [r[0], FLOOR - hipY - r[1], r[2]]; }, body = v => rx(rz(v, q.roll), q.lean), J = { turn: q.turn, back: cos(q.turn) < -.35, arm: {}, leg: {}, hs: q.hs || HEAD, sit: 0, ground: q.ground };
  J.hip = S([q.hip || 0, 0, 0]); J.neck = S(body([0, 295, 0])); J.head = S(body([0, 312, 0])); tidy(J);
  for (const k of ['L', 'R']) { const m = k === 'L' ? 1 : -1, a = q['a' + k], up = v => ry(rx(rz(v, a[1] * m), a[0]), (a[3] || 0) * m), sh = [m * 92, 256, 0], el = add(sh, up([0, -128, 0])), ha = add(el, up(rx([0, -118, 0], a[2]))), P3 = [sh, el, ha].map(v => S(body(v))); J.arm[k] = { p: P3, z: P3[2][2] * .6 + P3[0][2] * .4, k: m * (cos(q.turn) < 0 ? -1 : 1), how: q.how, turn: 0 };
    const l = q['l' + k], th = v => rx(rz(v, (l[2] == null ? -.045 : l[2]) * m), l[0]), h = [m * 44, 0, 0], kn = add(h, th([0, -THIGH * q.leg, 0])), an = add(kn, th(rx([0, -SHIN * q.leg, 0], l[1]))), L3 = [h, kn, an].map(S); J.leg[k] = { p: L3, z: L3[0][2] + L3[1][2] * .3, k: m * (cos(q.turn) < 0 ? -1 : 1) }; }
  return J;
}
/* standing about: her weight on one leg, and a hand on her hip (Jana) or loose at her side */
function relax(J, who, dir) { const side = J.arm.L.p[0][0] * dir < J.arm.R.p[0][0] * dir ? 'L' : 'R', A = J.arm[side], d = -dir; if (who === 'j') { A.p[1] = [A.p[0][0] + d * 74, A.p[0][1] + 104, 0]; A.p[2] = [J.hip[0] + d * 92, J.hip[1] - 74, 0]; A.z = -30; A.turn = d * -.5; } }
/* the trunk between the hips and the neck: which way it slants, how far it is squeezed by being turned */
function tidy(J) { const dx = J.hip[0] - J.neck[0], dy = J.hip[1] - J.neck[1]; J.rot = -atan2(dx, dy); J.ky = clamp(hypot(dx, dy) / 295, .55, 1.25); J.kx = max(.72, .97 * sqrt(1 - .62 * sin(J.turn) ** 2)); const c = cos(J.rot), n = sin(J.rot); J.T = (x, y) => { x *= J.kx; y = (y - 185) * J.ky; return [J.neck[0] + c * x - n * y, J.neck[1] + n * x + c * y]; }; return J; }

/* the hand k ('L' or 'R') goes to (x, y) from its shoulder, and the elbow bends out to the side d */
function put(J, k, x, y, d, how, turn = 0) { const A = J.arm[k], s = A.p[0], h = hypot(x, y) || 1, m = min(1, h / 240), b = sqrt(max(0, 1 - m * m)) * 96; A.p[2] = [s[0] + x, s[1] + y, 0]; A.p[1] = [s[0] + x * .5 - d * y / h * b, s[1] + y * .5 + d * x / h * b, 0]; A.how = how; A.turn = turn; A.z = 30; }

/* ---- the names the places already use */
const swing = (o, t, who) => { const walk = o.cheer ? 0 : o.run ? 1 : o.walk || 0, ph = o.phase || 0; return { walk, ph }; };
function figure(g, x, y, who, o = {}) {
  const t = o.t == null ? G.time || 0 : o.t, dir = o.dir || 1, { walk, ph } = swing(o, t, who), run = !!o.run, still = G.RM, [w, f] = fit(who, o), one = p => o.cheer ? [0, 0] : !run && !o.air && walk < .05 ? (p === ph ? [-.16, .3, .02] : [.02, 0, -.075]) : o.air ? [p === ph ? -.95 : .55, 1.1] : run ? [-.78 * sin(p) - .1, .3 + max(0, cos(p + .4)) * 1.15] : [-.5 * sin(p) * walk, .8 * max(0, cos(p)) * walk], arm = p => o.cheer ? [0, 2.55 + (still ? 0 : sin(t * 9 + p) * .12), -.3] : run ? [.95 * sin(p), .12, -1.45] : [.5 * sin(p) * walk, .14, -.22 - .25 * walk];
  const idle = !run && !o.cheer && walk < .05, J = stand({ turn: dir * (o.cheer ? .2 : run ? 1.1 : lerp(.42, .95, clamp(walk, 0, 1))), lean: run && !o.cheer ? .16 : .04 * walk, bob: o.cheer ? abs(sin(t * 6)) * 24 : walk > .05 ? abs(sin(ph)) * 16 * walk : 0, lL: one(ph), lR: one(ph + PI), aL: arm(ph), aR: arm(ph + PI), roll: idle ? dir * -.045 : 0, hip: idle ? dir * -14 : 0, hs: o.hs || .77, how: o.cheer ? 'up' : 'rest', ground: 1 });
  if (idle) relax(J, who, dir); if (o.pose) o.pose(J);
  const s = Object.assign({ t: dir * .55, tilt: still ? 0 : sin(t * 1.3 + (who === 'f' ? 2 : 0)) * .03, wob: still ? 0 : t * .5, sway: -dir * 42 * walk * (run ? 1.7 : 1) + (still ? 0 : sin(t * 1.6) * 5), long: f.short || 1.12, pony: -dir }, f, look(o.expr || (o.cheer ? 'joy' : 'smile'), t, who, still), { over: over({ bib: (o.outfit === 'run' && o.bib !== false && !o.colors), medal: o.medal }) }), k = .114 * (o.sc || 1.3);
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(0, -FLOOR); paint(g, who, J, s, w); if (o.after) o.after(g, J); g.restore();
}
/* only a head, for a place that draws the rest itself. r: how big the old round head was */
function heads(g, who, o, t) {
  const r = o.r || 17, k = r / 104, T = o.t == null ? G.time || 0 : o.t, [w, f] = fit(who, {}), up = o.up || o.helmet || o.mask, s = Object.assign({ wob: G.RM ? 0 : T * .4, sway: (o.flow || 0) * 130, long: clamp((o.len || r * 3.2) / (r * 3.5), .42, 1.1) }, f, look(o.expr || 'smile', T, who, true), { t, blink: o.blink, gx: o.gaze || 0, gy: o.gy || 0 }); if (up) s.hair = 'bun'; if (o.hairCol) s.dye = { hair: [o.hairCol, o.hairCol, o.hairCol] };
  g.save(); if (o.x != null) g.translate(o.x, o.y); if (o.tilt) { g.translate(0, r * 1.3); g.rotate(o.tilt); g.translate(0, -r * 1.3); } g.scale(k, k); g.lineCap = g.lineJoin = 'round'; hairBack(g, who, s); const C = CAST[who], n = P('M-25 84 C-22 120 -24 140 -34 158 H34 C24 140 22 120 25 84 Z'); fill(g, n, C.skin); line(g, n, 4.2); face(g, who, s); hairFront(g, who, s); if (typeof w.ear === 'function' && !up) w.ear(g, who); g.restore();
}
/* where the trunk ends, when it is drawn no shorter than it can be */
const seat = J => J.T(0, 470);
/* for a photograph: head and shoulders, the head moved by (dx, dy) from over the middle of her, and her shoulders after it. (0, 0) is the middle of her face, and the head is PHOTO times its full size */
const PHOTO = .82;
function upper(dx, dy, turn = 0) { const y = 168 * PHOTO, J = { turn, back: false, arm: {}, leg: {}, hs: PHOTO, sit: 0, ground: false, head: [dx, dy + y], neck: [dx * .62, y + 17 + dy * .3], hip: [0, y + 312] }; tidy(J); for (const [k, m] of [['L', 1], ['R', -1]]) J.arm[k] = { p: [J.T(m * 92, 224), J.T(m * 112, 352), J.T(m * 106, 470)], z: -10, k: m, how: 'rest', turn: 0 }; return J; }
/* put the hand on the side d (1: the right of the page) at a place; angle: which way its fingers point (0: up). The forearm comes up to it in line with the fingers, near to us, so the elbow is wherever that leaves it */
function reach(J, d, at, how, angle, o = {}) {
  const A = J.arm[d > 0 ? 'L' : 'R'], a = J.T(d * 92, 224), t = angle == null ? 0 : angle, l = 122, e = o.up ? [a[0] + d * 86, a[1] - 128] : [at[0] - sin(t) * l * .9 + d * 10, at[1] + cos(t) * l + (cos(t) < .5 ? 34 : 0)];
  Object.assign(A, { p: [a, e, at], how, front: !o.behind, split: !o.behind, behind: o.behind, z: o.behind ? -90 : 200, hs: o.size || 1.3, flip: o.flip }); A.turn = angle == null ? 0 : angle - (atan2(at[1] - e[1], at[0] - e[0]) + PI / 2); return A;
}
G.girl = { paint, dressed, upper, reach, put, PHOTO, stand, tidy, seat, relax, fit, look, over, figure, HEAD, FLOOR, FITS };
G.figure = figure; G.head = (g, who, o = {}) => heads(g, who, o, .5); G.headFront = (g, who, o = {}) => heads(g, who, o, 0);
})();
