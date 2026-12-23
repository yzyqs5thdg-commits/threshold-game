/* flat.js — the flat: empty to begin with. Bring things in from the panel, drag them across the boards, turn them, paint the walls; then the two of them live in it:
   they eat, sleep, dance, read and talk, sent or by themselves, and four small meters fill. Tap the window and the day goes by. What is where is remembered on
   this device. Everything in it is painted in flat-paint.js. */
(() => {
'use strict';
const G = window.G, S = G && G.stage, F = G && G.flat; if (!F) return;
const { lerp, clamp, tone } = G, { P, fill } = G.cast, { glow, dot } = G.toon, { sh, pen, INK } = G.park, { el } = G.dream, B = G.girl, { sin, cos, abs, max, min, PI, hypot, random } = Math, { E } = F, HW = 33, HD = 22, KG = .288;
/* id, name, what it is for, where it goes when the flat is furnished for her [x, towards us, turn] */
const ITEMS = [['sofa', 'Sofa', 'chat', [-7.5, -16.5, 0]], ['bed', 'Bed', 'rest', [-23, -11, 0]], ['dining', 'Table for two', 'eat', [16.5, 5, 0]], ['fridge', 'Fridge', 'eat', [24.5, -20, 0]], ['shelf', 'Shelf', 'fun', [15.6, -20.5, 0]], ['tv', 'Television', 'fun', [-26.5, 22, 0]],
  ['player', 'Record player', 'fun', [28, 18, -PI / 2]], ['chair', 'Armchair', 'chat', [-8, 4, 0]], ['rug', 'Rug', '', [-2, 13, 0]], ['lamp', 'Lamp', '', [6.6, -19, 0]], ['plant', 'Plants', '', [-30.6, -20, 0]], ['cat', 'The cat', 'fun', [2, 19, -PI / 2]]];
const BY = Object.fromEntries(ITEMS.map(q => [q[0], q])), NEEDS = [['eat', 'Fed', 'Have something to eat'], ['rest', 'Rested', 'Have a rest'], ['fun', 'Fun', 'Have some fun'], ['chat', 'Company', 'Sit and talk']], DO = { fridge: 'Raid the fridge', shelf: 'Read', tv: 'Watch something', player: 'Dance', cat: 'Fuss over the cat' };
const WALLS = [['Cream', '#f7efe2'], ['Blush', '#f6d2d0'], ['Sage', '#cfe0c6'], ['Sky', '#cbe2f0'], ['Butter', '#f8e8a8'], ['Lilac', '#dccff0']], FLOORS = [['Oak', '#c99a62'], ['Walnut', '#875438'], ['Ash', '#dcc9ae'], ['Rosewood', '#ad6658']];
let U = null, active = false, sel = null, act = null, drag = null, pops = {}, light = 0, was = null, mix = 1, quiet = 0, talk = null, zs = 0;
const V = S.view(920, 800, 1000), D = { on: {}, wall: 0, floor: 1, lamp: 1 }, M = { eat: .35, rest: .35, fun: .35, chat: .35 }, who = { j: { x: 60, z: 10, d: -1 }, f: { x: -60, z: 9, d: 1 } };
try { const q = JSON.parse(localStorage.getItem('jg.flat') || 'null'); if (q && q.on) { for (const id in q.on) if (BY[id] && Array.isArray(q.on[id])) D.on[id] = q.on[id].slice(0, 3).map(Number); D.wall = clamp(q.wall | 0, 0, WALLS.length - 1); D.floor = clamp(q.floor | 0, 0, FLOORS.length - 1); if ('lamp' in q) D.lamp = q.lamp ? 1 : 0; } } catch (e) { /* a private window: it starts empty */ }
const save = () => { try { localStorage.setItem('jg.flat', JSON.stringify(D)); } catch (e) { /* not being able to save is fine */ } };

/* ---- where a place on the floor is on the stage: x across, z towards us */
const deep = z => (z + HD) / (2 * HD), at = (x, z) => { const u = deep(z); return [x * 13.2 * lerp(.97, 1.06, u), lerp(110, 372, u), lerp(.86, 1.12, u)]; }, floorAt = (X, Y) => { const u = clamp((Y - 110) / 262, 0, 1); return [X / (13.2 * lerp(.97, 1.06, u)), u * 2 * HD - HD]; };
const left = q => sin(q[2]) < -.3, room = id => E[id].w / 2 / 13.2 * .8, count = () => Object.keys(D.on).length;
function setStep() { const cosy = NEEDS.every(n => M[n[0]] > .6); U.step.textContent = act ? (act.stage === 'go' ? 'On their way.' : (DO[act.id] || NEEDS.find(n => n[0] === act.need)[2]) + '.') : !count() ? 'An empty flat. Bring something in.' : cosy ? 'Home.' : sel ? BY[sel][1] : 'Drag things around.'; }
const refresh = () => { if (U) { U.render(); setStep(); } };
function place(id, to) { D.on[id] = (to || BY[id][3]).slice(); pops[id] = 0; save(); refresh(); tone(196, .09, 'sine', .09, .16); tone(660, .08, 'sine', .04); tone(880, .12, 'sine', .035, .07); quiet = 0; }
function away(id) { delete D.on[id]; if (sel === id) sel = null; if (act && act.id === id) act = null; save(); refresh(); tone(330, .1, 'sine', .04); }
function select(id) { if (sel === id) return; sel = id; if (id) { tone(784, .06, 'sine', .04); U.tab = 'home'; } refresh(); }
function turn(id) { D.on[id][2] = left(D.on[id]) ? 0 : -PI / 2; pops[id] = .4; save(); tone(700, .06, 'sine', .04); }
function use(need, id) { id = id && D.on[id] ? id : (ITEMS.find(q => q[2] === need && D.on[q[0]]) || [])[0]; if (!id) { tone(180, .1, 'square', .03); return; } act = { id, need, stage: 'go', t: 0, tick: 0 }; quiet = 0; tone(587, .1, 'sine', .05); refresh(); }
function day(n) { if (n === light) return; was = light; light = n; mix = G.RM ? 1 : 0; tone([660, 587, 440][n], .5, 'sine', .05); tone([990, 880, 660][n], .6, 'sine', .03, .1); }
function lampOn() { D.lamp = D.lamp ? 0 : 1; save(); tone(D.lamp ? 1200 : 700, .03, 'square', .03); }

/* ---- bits in the air: hearts, notes, steam, water, corn. Each { x, y, vx, vy, t, kind } */
let bits = []; const puff = (kind, x, y, n = 1, sp = 30) => { if (G.RM) return; for (let i = 0; i < n; i++) bits.push({ kind, x: x + (random() - .5) * sp, y: y + (random() - .5) * sp * .5, vx: (random() - .5) * 34, vy: -34 - random() * 40, t: 0, s: random() * 6 }); };
function draw1(g, b) { const a = clamp((1.5 - b.t) * 2, 0, 1); g.save(); g.globalAlpha = a; g.translate(b.x + sin(b.t * 4 + b.s) * 5, b.y); if (b.kind === 'heart') { g.scale(.8, .8); sh(g, 'M0 9 C-17 -3 -11 -15 0 -7 C11 -15 17 -3 0 9 Z', '#ff5a7c', 2.4); } else if (b.kind === 'note') { g.rotate(sin(b.t * 5 + b.s) * .2); pen(g, 'M5 6 V-16 L17 -20 V2', 3.4); dot(g, 1, 7, 5, INK); dot(g, 13, 3, 5, INK); } else if (b.kind === 'steam') pen(g, 'M0 8 q-7 -8 0 -15 q7 -8 0 -15', 4, 'rgba(255,255,255,.85)'); else if (b.kind === 'drop') { sh(g, 'M0 -8 Q7 3 0 6 Q-7 3 0 -8 Z', '#6ab8e8', 1.7); } else if (b.kind === 'corn') { for (const [x, y] of [[-3, 0], [3, 1], [0, -4]]) dot(g, x, y, 4.4, INK); for (const [x, y] of [[-3, 0], [3, 1], [0, -4]]) dot(g, x, y, 3, '#fff2c0'); } else { sh(g, 'M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z', '#ffd86c', 1.6); } g.restore(); }

/* ---- the two of them at whatever they are doing. All of it is measured from the thing itself, so it goes where the thing goes */
const face = (e, t, w, o) => S.mood(e, t, w, 0, o);
function person(g, w, x, y, J, f, from = 'floor', k = KG) { const [c, h] = S.wear(w, 'home'); g.save(); g.translate(x, y); g.scale(k, k); g.translate(from === 'hip' ? -J.hip[0] : 0, from === 'hip' ? -J.hip[1] : -B.FLOOR); B.paint(g, w, J, Object.assign({ long: 1.12 }, h, f), c); g.restore(); }
function sits(g, w, x, y, d, t, e, o = {}) { const n = w === 'f' ? 2 : 0, J = B.stand({ turn: d * (o.turn == null ? .5 : o.turn), roll: sin(t * 1.3 + n) * .02 + d * -.03, bob: 0, lL: [-1.36, 1.36, -.06], lR: [-1.28, 1.3, -.06], aL: [-.5, .16, -.75], aR: [-.5, .16, -.75], hs: .82 }); if (o.arm) o.arm(J, KG); person(g, w, x, y, J, face(e, t, w, { t: d * (o.look == null ? .5 : o.look), tilt: sin(t * 1.1 + n) * .05 + (o.tilt || 0) }), 'hip'); return J; }
/* on the floor with her legs crossed; the hands are where o.arms puts them */
function lounge(g, w, x, y, d, t, e, o = {}) { const [c] = S.wear(w, 'home'), up = c.top || c.dress || {}, n = w === 'f' ? 2 : 0; g.save(); g.translate(x, y - 556 * KG); g.scale(KG, KG); g.fillStyle = 'rgba(50,20,50,.25)'; g.beginPath(); g.ellipse(0, 552, 250, 26, 0, 0, 7); g.fill(); G.body.sit(g, w, Object.assign(face(e, t, w), { t: d * .5, tilt: sin(t * 1.2 + n) * .05 + (o.tilt || 0), arms: o.arms, hands: o.hands, between: o.between, long: 1.1, over: o.over }), { top: { neck: up.neck || 'crew', f: up.f || '#f6ead6', sl: 'long', hem: 440 }, low: (c.low && c.low.f) || '#33303c', neck: c.neck, ear: c.ear, sock: '#fbf4e8' }); g.restore(); }
const near = (J, d) => (d > 0 ? 'L' : 'R');
const book = (c, page) => g => { g.save(); g.translate(0, 372); sh(g, 'M-84 -52 Q-40 -66 0 -44 Q40 -66 84 -52 V44 Q40 30 0 50 Q-40 30 -84 44 Z', c, 5); pen(g, 'M0 -44 V50', 5); if (page > .02 && page < .98) { const x = cos(page * PI) * 80; sh(g, `M0 -44 Q${x * .5} ${-70 - sin(page * PI) * 40} ${x} ${-52 - sin(page * PI) * 26} V${44 - sin(page * PI) * 26} Q${x * .5} 20 0 50 Z`, '#fffaf0', 4); } g.restore(); };
const fork = (g, x, y, a, full) => { g.save(); g.translate(x, y); g.rotate(a); pen(g, 'M0 14 V-12', 4.4); pen(g, 'M0 14 V-12', 2, '#e8e4ee'); pen(g, 'M-4 -23 V-15 Q0 -9 4 -15 V-23 M0 -23 V-12', 1.7, '#8a8494'); if (full) { sh(g, el(0, -19, 5.5, 4), '#fbe6ae', 1.6); } g.restore(); };
const PLAY = {
  /* on the sofa: one of them talks, with her hands, and the other laughs */
  sofa(g, t, a) { const T = (t / 1.7 | 0) % 2 ? 'j' : 'f', h = sin(t * 6) * 22; for (const [w, i, d] of [['f', 0, 1], ['j', 1, -1]]) { const [x, y] = E.sofa.sit[i], on = T === w; sits(g, w, x, y, d, t, on ? 'talk' : 'joy', { arm: J => { if (on) B.put(J, near(J, d), d * 92, 40 + h, d, 'up'); } }); } a.say = T; },
  chair(g, t, a) { const T = (t / 1.7 | 0) % 2 ? 'j' : 'f', h = sin(t * 6) * 22; sits(g, 'j', 2, -66, -1, t, T === 'j' ? 'talk' : 'joy', { arm: J => { if (T === 'j') B.put(J, 'R', -92, 40 + h, -1, 'up'); } }); lounge(g, 'f', -146, 14, 1, t, T === 'f' ? 'talk' : 'joy'); a.say = T; },
  /* asleep, with the quilt up to their chins */
  bed(g, t) { const b = G.RM ? 0 : sin(t * 1.6) * 1.6; for (const [w, x, d] of [['f', -58, 1], ['j', 58, -1]]) { g.save(); g.translate(x, -150 + b * .5); G.head(g, w, { r: 27, t, expr: 'smile', blink: 1, tilt: d * .16, len: 62 }); g.restore(); } g.save(); g.translate(0, b); E.bed.over(g); g.restore(); for (const [x, d] of [[-58, -1], [58, 1]]) S.zzz(g, x + d * 12, -196, t + (d > 0 ? .8 : 0), d); },
  dining(g, t) { E.dining.back(g); for (const [w, x, d, n] of [['f', -112, 1, 0], ['j', 112, -1, 1.4]]) { const u = (sin(t * 2.1 + n) + 1) / 2, y = -74; const J = sits(g, w, x, y, d, t, u > .75 ? 'yum' : 'smile', { turn: .75, look: .6, arm: J => B.put(J, near(J, d), d * lerp(128, 44, u), lerp(60, -78, u), d, 'hold') }), p = J.arm[near(J, d)].p[2]; fork(g, x + (p[0] - J.hip[0]) * KG, y + (p[1] - J.hip[1]) * KG - 8, lerp(d * 1.9, d * -.5, u), u > .25 && cos(t * 2.1 + n) > 0); } E.dining.table(g); if (!G.RM) for (const x of [-64, 64]) { g.save(); g.globalAlpha = .5 + .3 * sin(t * 2 + x); g.translate(x + sin(t * 1.4 + x) * 3, -130); pen(g, 'M-7 6 q-6 -9 0 -17 M7 4 q6 -9 0 -17', 3.4, '#fff'); g.restore(); } },
  /* what is left of the cake, at the open door */
  fridge(g, t) { E.fridge.open(g, 1); for (const [w, x, d, n] of [['f', -118, 1, 0], ['j', 96, -1, 1.6]]) { const u = (sin(t * 2.4 + n) + 1) / 2, J = S.pose(w, t, d, { turn: d * .55 }), k = near(J, d); B.put(J, k, d * lerp(104, 40, u), lerp(40, -92, u), d, 'hold'); person(g, w, x, 16, J, face(u > .7 ? 'yum' : 'grin', t, w, { t: d * .45 })); const p = J.arm[k].p[2]; g.save(); g.translate(x + p[0] * KG, 16 + (p[1] - B.FLOOR) * KG - 12); if (w === 'j') { sh(g, 'M-11 4 L12 4 L8 -12 L-9 -8 Z', '#fff2dc', 2); pen(g, 'M-10 -2 H11', 3, '#e86a8c'); dot(g, 0, -13, 3.4, '#d8303c'); } else { sh(g, 'M-12 4 Q-14 -8 0 -13 Q14 -8 12 4 Z', '#fff4e4', 2); pen(g, 'M0 -13 l-4 7 M0 -13 l4 7 M0 -13 v8', 1.4); } g.restore(); } },
  shelf(g, t, a, by) { for (const [w, x, d] of by(96, 104)) { const [c, n] = w === 'f' ? ['#3f8f88', 0] : ['#e8b64c', 2.3], u = clamp(((t + n) % 3.2) / .6, 0, 1); lounge(g, w, x, 40, d * .3, t, w === 'f' ? 'smile' : (t % 5 > 3.6 ? 'wow' : 'smile'), { tilt: .04 * d, arms: { [-1]: [[-94, 224], [-142, 330], [-78, 392]], 1: [[94, 224], [142, 330], [78, 392]] }, hands: { [-1]: 'hold', 1: 'hold' }, between: book(c, u) }); } },
  /* one each side of it, a bowl of popcorn in front */
  tv(g, t, a, by) { const L = by(172, 182); a.bowl = (L[0][1] + L[1][1]) / 2; for (const [w, x, d] of L) lounge(g, w, x, 8, d, t, w === 'f' ? ((t + 1) % 4 > 3 ? 'wow' : 'smile') : (t % 3) > 1.9 ? 'joy' : 'smile', { arms: { [d]: [[d * 94, 224], [d * 150, 320], [d * 96, 250 + sin(t * 3 + (w === 'f' ? 0 : 2)) * 60]] } }); F.bowl(g, a.bowl, 22, 1.1, 'yellow', 'dip', 1); for (let i = 0; i < 11; i++) { const x = a.bowl - 20 + (i * 17 % 41), y = -1 - (i * 7 % 13); dot(g, x, y, 6, INK); dot(g, x, y, 4.6, '#fff4cc'); } },
  player(g, t, a, by) { for (const [w, x, d] of by(156, 162)) { const q = t * 5.4 + (w === 'f' ? 0 : .5), s = sin(q), J = B.stand({ turn: d * .3, hip: s * 30, roll: s * -.09, bob: abs(cos(q)) * -16, aL: [0, 1.5 + s * .8, -1.1], aR: [0, 1.5 - s * .8, -1.1], lL: [-.34 * max(0, s), .7 * max(0, s), -.1], lR: [-.34 * max(0, -s), .7 * max(0, -s), -.1], hs: .8, ground: 1, how: 'up' }); person(g, w, x + s * 9, 14, J, face('joy', t, w, { t: d * .3, tilt: s * .1, sway: s * -34 })); } },
  cat(g, t, a, by) { for (const [w, x, d] of by(112, 122)) lounge(g, w, x, 14, d, t, w === 'f' ? 'happy' : 'joy', abs(x) < 130 ? { arms: { [d]: [[d * 94, 224], [d * 176, 320], [d * 288, 384 + sin(t * 4 + d) * 14]] }, hands: { [d]: 'flat' }, tilt: .08 * d } : { tilt: .08 * d }); }
};
/* where they go beside a thing: one on either side of it, or both on the side that has room. → [her, where, which way she faces] for each */
function sides(x, k, fl, a, b) { let lo = (-450 - x) / k, hi = (450 - x) / k; if (fl < 0) [lo, hi] = [-hi, -lo]; return -a - 74 < lo ? [['j', b + 132, -1], ['f', b, -1]] : b + 74 > hi ? [['f', -a - 132, 1], ['j', -a, 1]] : [['f', -a, 1], ['j', b, -1]]; }
/* what comes off it while they do it, and how it sounds */
function tick(id, x, y, k) {
  if (id === 'sofa' || id === 'chair') { if (random() < .5) puff('heart', x, y - 230 * k, 1, 60); tone(320 + random() * 240, .07, 'triangle', .02); return .55; }
  if (id === 'dining') { tone(1900 + random() * 500, .03, 'sine', .025); return .5; } if (id === 'fridge') { puff('spark', x, y - 150 * k, 1, 90); return .6; } if (id === 'bed') return 9;
  if (id === 'tv') { puff('corn', x + (act.bowl || 0) * k * (left(D.on.tv) ? -1 : 1), y - 6, 2, 40); tone(700 + random() * 700, .03, 'square', .012); return .35; } if (id === 'shelf') { tone(2400, .05, 'sine', .008); return 1.6; } if (id === 'cat') { puff('heart', x, y - 90 * k, 1, 50); tone(58, .3, 'sawtooth', .02); return .42; }
  puff('note', x, y - 170 * k, 1, 90); const i = zs++ % 16, f = [392, 494, 587, 494, 440, 523, 659, 523, 349, 440, 523, 440, 392, 494, 587, 740][i]; tone(f, .2, 'triangle', .045); if (!(i % 2)) tone(f / 4, .2, 'sine', .06); return .278;
}

/* ---- the picture */
const key = n => `room${D.wall}.${D.floor}.${n}`;
function backdrop(g, n) { const l = max(-1000, V.left - 4), r = min(1000, V.right + 4), t = V.top - 4, b = min(1690, V.bottom + 4), w = max(-l, r); const W = r - l, H = b - t, c = V.sheet(key(n), W, H, q => { q.translate(-l - W / 2, -t - H / 2); F.room(q, w + 4, WALLS[D.wall][1], FLOORS[D.floor][1], n); }, 1.25); g.drawImage(c, l, t, W, H); }
const TINT = [0, 'rgba(255,110,90,.09)', 'rgba(56,38,120,.4)'];
function thing(g, id, n) { const e = E[id], w = e.w + 150, h = e.h + 70; const c = V.sheet(id + n, w, h, q => { q.translate(0, h / 2 - 34); e.art(q); if (TINT[n]) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = TINT[n]; q.fillRect(-w, -h * 2, w * 2, h * 3); } }, 1.5); g.drawImage(c, -w / 2, -h + 34, w, h); }
function item(g, id, t) {
  const q = D.on[id], e = E[id], [x, y, k] = at(q[0], q[1]), p = pops[id] == null ? 1 : pops[id], u = clamp(p / .5, 0, 1), up = drag && drag.id === id && drag.moved ? 9 : 0, sq = p < 1 && !G.RM ? 1 + sin(p * 13) * .13 * (1 - p) : 1, fl = left(q) ? -1 : 1, doing = act && act.id === id && act.stage === 'do', n = light;
  if (sel === id) { g.save(); g.globalAlpha = .9; g.setLineDash([11, 9]); g.lineDashOffset = -t * 16; pen(g, el(x, y - (e.flat ? 52 * k : 4), (e.w / 2 + 20) * k, e.flat ? 66 * k : 22 * k), 4.6, '#fff8e8'); g.lineDashOffset = -t * 16; pen(g, el(x, y - (e.flat ? 52 * k : 4), (e.w / 2 + 20) * k, e.flat ? 66 * k : 22 * k), 2.2, '#e8405c'); g.restore(); }
  g.save(); g.translate(x, y - (1 - u) * (1 - u) * 260 - up); g.scale(k * fl / sq, k * sq); if (p < .5) g.globalAlpha *= clamp(u * 2, 0, 1);
  if (!(doing && id === 'dining')) thing(g, id, n); if (id === 'lamp') { if (D.lamp && (n || 1)) e.live(g, t, n > 0 || D.lamp > 0 && n > 0); } else if (e.live) e.live(g, t, doing);
  if (doing) { if (act.t < .3 && !G.RM) { const s = 1 + sin(act.t / .3 * PI) * .05; g.scale(1 / s, s); } PLAY[id](g, t, act, (a, b) => sides(x, k, fl, a, b)); } g.restore(); return [x, y, k];
}
function stroll(g, w, t) { const a = who[w], [x, y, k] = [a.x, 0, 0], u = deep(a.z), Y = lerp(110, 372, u), s = lerp(.86, 1.12, u); g.save(); g.translate(x, Y); g.scale(1, .22); g.fillStyle = 'rgba(50,20,50,.28)'; g.beginPath(); g.arc(0, 0, 40 * s, 0, 7); g.fill(); g.restore(); G.figure(g, x, Y, w, { sc: KG / .114 * s, dir: a.d, walk: a.w || 0, phase: a.p || 0, outfit: 'home', t, expr: a.e }); }
function walk(a, gx, gz, dt) { const dx = gx - a.x, dz = (gz - a.z) * 6, d = hypot(dx, dz); if (d < 4) { a.w = max(0, (a.w || 0) - dt * 6); return true; } const st = min(d, 150 * dt); a.x += dx / d * st; a.z += dz / d * st / 6; a.p = (a.p || 0) + dt * 9; a.w = min(1, (a.w || 0) + dt * 6); if (abs(dx) > 3) a.d = dx > 0 ? 1 : -1; return false; }
/* the view leans in on whatever they are at */
const cam = { z: 1, x: 0, y: 0 }; function lean(dt) { const on = act && act.stage === 'do', q = on && D.on[act.id], tz = on ? 1.42 : 1, u = G.RM ? 1 : 1 - Math.exp(-dt * 3.2); let x = 0, y = 0; if (q) { const [a, b, k] = at(q[0], q[1]); x = a; y = b - 110 * k; } cam.z = lerp(cam.z, tz, u); const m = 1 - 1 / cam.z; cam.x = clamp(lerp(cam.x, x, u), V.left * m, V.right * m); cam.y = clamp(lerp(cam.y, y, u), V.top * m, V.bottom * m); }
let idle = 2; const goal = { j: [70, 12], f: [-60, 10] };
function live(dt) {
  const t = G.time; for (const k in M) M[k] = max(0, M[k] - dt * .004); for (const id in pops) if (pops[id] < 1) pops[id] = min(1, pops[id] + dt * 1.6); if (mix < 1) mix = min(1, mix + dt * 1.2); quiet += dt; if (act && !D.on[act.id]) act = null;
  if (act) { const q = D.on[act.id], [x, y, k] = at(q[0], q[1]), h = (E[act.id].w / 2 + 26) * k; act.t += dt;
    if (act.stage === 'go') { const z = clamp(q[1] + 2.5, -HD + 3, HD), a = walk(who.f, clamp(x - h, -440, 440), z, dt), b = walk(who.j, clamp(x + h, -440, 440), z, dt); if (a && b || act.t > 6) { act.stage = 'do'; act.t = 0; act.tick = 0; if (act.need === 'rest') { act.from = light; day(2); } setStep(); tone(523, .1, 'sine', .04); } }
    else { M[act.need] = min(1, M[act.need] + dt * .13); act.tick -= dt; if (act.tick <= 0) act.tick = tick(act.id, x, y, k); if (act.t > (act.id === 'player' ? 7.2 : 6)) { for (const [w, s] of [['f', -1], ['j', 1]]) Object.assign(who[w], { x: clamp(x + s * h * .8, -430, 430), z: clamp(q[1] + 3, -HD + 3, HD), d: -s, w: 0 }); goal.f = [who.f.x, who.f.z]; goal.j = [who.j.x, who.j.z]; if (act.need === 'rest') day(0); act = null; idle = 2.5; quiet = min(quiet, 4); refresh(); [659, 784].forEach((f, i) => tone(f, .14, 'sine', .05, i * .1)); } } }
  else { idle -= dt; if (idle <= 0) { idle = 4 + random() * 4; const x = random() * 560 - 280, z = lerp(4, HD - 1, random()); goal.f = [x - 48, z]; goal.j = [x + 48, z + 1]; } if (walk(who.f, ...goal.f, dt) & walk(who.j, ...goal.j, dt)) { const d = who.j.x > who.f.x ? 1 : -1; who.f.d = d; who.j.d = -d; }
    /* left alone they see to themselves: whatever is lowest, if there is something in the flat for it */
    if (quiet > 14 && !drag) { const n = NEEDS.map(q => q[0]).filter(n => ITEMS.some(q => q[2] === n && D.on[q[0]])).sort((a, b) => M[a] - M[b])[0]; quiet = 0; if (n && M[n] < .75) { const L = ITEMS.filter(q => q[2] === n && D.on[q[0]]); use(n, L[random() * L.length | 0][0]); } } }
  for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.kind === 'corn' || b.kind === 'drop' ? 190 : 14) * dt; } bits = bits.filter(b => b.t < 1.5); return t;
}
function frame(dt) {
  dt = min(dt, .05); const t = live(dt), g = V.on(G.cx); lean(dt); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); if (mix < 1 && was != null) backdrop(g, was); g.globalAlpha = mix; backdrop(g, light); g.globalAlpha = 1;
  if (light && D.on.lamp && D.lamp) { const [x, y, k] = at(...D.on.lamp); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 190 * k, 330, 'rgba(255,196,110,.36)'); g.translate(x, y); g.scale(1, .28); glow(g, 0, 0, 250, 'rgba(255,196,110,.4)'); g.restore(); }
  /* what stands in the way of it goes faint */
  const on = act && act.stage === 'do' && D.on[act.id], veil = on ? min(1, act.t * 2.5) * .8 : 0, hides = id => { if (!on || id === act.id || E[id].flat || D.on[id][1] <= on[1] + 3) return false; const [x, y, k] = at(...on), [a, b, c] = at(...D.on[id]); return abs(a - x) < (E[act.id].w / 2 + 70) * k + E[id].w / 2 * c && b - E[id].h * c < y; };
  const L = Object.keys(D.on).map(id => [E[id].flat ? -99 : D.on[id][1] + (on && id === act.id ? 3 : 0), () => { g.globalAlpha = hides(id) ? 1 - veil : 1; item(g, id, t); g.globalAlpha = 1; }]); if (!(act && act.stage === 'do')) for (const w of ['f', 'j']) L.push([who[w].z, () => stroll(g, w, t)]); L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1]();
  for (const b of bits) draw1(g, b);
  if (act && act.stage === 'do' && act.say) { const q = D.on[act.id], [x, y, k] = at(q[0], q[1]), s = (act.say === 'f' ? -1 : 1) * (left(q) ? -1 : 1), u = act.t % 1.7; S.say(g, ['no!', 'ha!', '…', 'so.', 'stop.'][(act.t / 1.7 | 0) % 5], x + s * (act.id === 'chair' ? (s < 0 ? 146 : 40) : 100) * k, y - (act.id === 'chair' && act.say === 'f' ? 190 : 258) * k, min(1, u * 5, (1.7 - u) * 5), 1.15); }
  if (U.bars && U.tab === 'live') for (const [k] of NEEDS) U.bars[k].style.width = Math.round(M[k] * 100) + '%'; g.setTransform(1, 0, 0, 1, 0, 0);
}

/* ---- fingers */
const hit = (x, y) => Object.keys(D.on).sort((a, b) => (E[b].flat ? -99 : D.on[b][1]) - (E[a].flat ? -99 : D.on[a][1])).find(id => { const q = D.on[id], e = E[id], [X, Y, k] = at(q[0], q[1]), w = (e.w / 2 + 4) * k; return e.flat ? hypot((x - X) / w, (y - Y + 52 * k) / (54 * k)) < 1 : abs(x - X) < w && y < Y + 10 && y > Y - e.h * k; });
const pane = (x, y) => { const w = F.WIN; return x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h; };
V.grab({ active: () => active, down(x, y) { quiet = 0; x = x / cam.z + cam.x; y = y / cam.z + cam.y; const id = hit(x, y); if (!id) { if (pane(x, y)) day((light + 1) % 3); else select(null); return false; } const q = D.on[id], [X, Y] = at(q[0], q[1]); drag = { id, dx: x - X, dy: y - Y, x, y }; if (id === 'cat') { tone(720, .12, 'triangle', .05); tone(560, .2, 'triangle', .04, .1); puff('heart', X, Y - 90, 1); } select(id); return true; },
  move(x, y) { if (!drag || !D.on[drag.id]) return; x = x / cam.z + cam.x; y = y / cam.z + cam.y; if (!drag.moved && hypot(x - drag.x, y - drag.y) < 7) return; drag.moved = true; const q = D.on[drag.id], [a, b] = floorAt(x - drag.dx, y - drag.dy), r = room(drag.id); q[0] = clamp(a, -HW + r, HW - r + 2); q[1] = clamp(b, -HD, HD); quiet = 0; }, up() { if (drag && drag.moved) { save(); tone(130, .08, 'sine', .1); pops[drag.id] = .55; } drag = null; } });

/* ---- the panel: every thing is a small picture of itself */
const thumbs = {}; function thumb(id) { if (thumbs[id]) return thumbs[id]; const e = E[id], c = document.createElement('canvas'), k = min(112 / (e.w + 16), 92 / (e.h + 14)); c.width = 128; c.height = 104; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.translate(id === 'shelf' || id === 'tv' || id === 'player' ? 60 : 64, 98 - (id === 'rug' ? 24 : 4)); g.scale(k, k); e.art(g); if (e.live) e.live(g, 1, false); return thumbs[id] = c; }
function build() {
  U = S.ui('fl', { tabs: [['home', 'Furnish'], ['paint', 'Paint'], ['live', 'Live in it']], foot: [['all', 'Furnish it for me'], ['none', 'Empty it', true]], end: [] });
  U.fill = tab => { U.bars = null;
    if (tab === 'home') { if (sel && D.on[sel]) { const row = U.head(BY[sel][1]), n = BY[sel][2]; if (n) U.chip(row, DO[sel] || NEEDS.find(q => q[0] === n)[2], null, null, () => use(n, sel)); if (sel === 'lamp') U.chip(row, 'Light', null, !!D.lamp, () => { lampOn(); U.render(); }); if (sel === 'plant') U.chip(row, 'Water them', null, null, () => { const [x, y] = at(...D.on.plant); puff('drop', x, y - 190, 12, 110); pops.plant = .6; for (let i = 0; i < 4; i++) tone(900 + i * 130, .05, 'sine', .03, i * .08); }); U.chip(row, 'Turn it', null, null, () => turn(sel)); U.chip(row, 'Put it away', null, null, () => away(sel)); }
      const row = U.head('Bring in'); row.classList.add('pics'); for (const [id, name] of ITEMS) { const b = U.chip(row, name, null, !!D.on[id], () => { if (D.on[id]) away(id); else { sel = id; place(id); } }); b.prepend(thumb(id)); } }
    else if (tab === 'paint') { let row = U.head('Walls'); WALLS.forEach(([n, c], i) => U.chip(row, n, c, D.wall === i, () => coat('wall', i))); row = U.head('Floor'); FLOORS.forEach(([n, c], i) => U.chip(row, n, c, D.floor === i, () => coat('floor', i))); }
    else { const h = document.createElement('h3'); h.textContent = 'How they are'; U.body.append(h); U.bars = {}; for (const [k, name] of NEEDS) { const r = document.createElement('div'), i = document.createElement('i'), b = document.createElement('b'); r.className = 'g3meter'; r.append(name, i); i.append(b); b.style.width = Math.round(M[k] * 100) + '%'; U.bars[k] = b; U.body.append(r); }
      const row = U.head('Send them to'); for (const [id, name, n] of ITEMS) if (n && D.on[id]) { const b = U.chip(row, DO[id] || { sofa: 'Talk on the sofa', chair: 'Talk by the armchair', bed: 'Go to bed', dining: 'Eat at the table' }[id], null, null, () => use(n, id)); b.disabled = !!act; if (act) b.style.opacity = .45; } if (!row.children.length) U.note('Bring something in first.'); }
  };
  U.btn.all.addEventListener('click', () => { sel = null; ITEMS.forEach(([id, , , to], i) => { D.on[id] = to.slice(); pops[id] = G.RM ? 1 : -i * .11; }); save(); refresh(); quiet = 0; [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'sine', .05, i * .08)); });
  U.btn.none.addEventListener('click', () => { D.on = {}; sel = null; act = null; save(); refresh(); tone(262, .14, 'sine', .05); });
}
function coat(k, i) { if (D[k] === i) return; V.forget(key(light)); D[k] = i; save(); tone(784, .08, 'sine', .05); refresh(); }
function layout() { if (U) V.fit(...U.free()); }
G.scenes.flat = {
  frame, resize: layout,
  enter() { active = true; if (!U) build(); sel = null; act = null; drag = null; bits = []; light = 0; mix = 1; quiet = 0; pops = {}; Object.assign(cam, { z: 1, x: 0, y: 0 }); U.show(); setStep(); layout(); G.cv.setAttribute('aria-label', 'The flat, to furnish and live in. Things can be dragged across the floor; the panel does the same.'); },
  leave() { active = false; if (U) U.hide(); V.clear(); drag = null; },
  debug: { S: D, M, V, place, away, use, turn, day, at, get act() { return act; }, get light() { return light; }, get sel() { return sel; } }
};
})();
