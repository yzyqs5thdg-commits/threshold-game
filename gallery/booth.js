/* The photo booth. Their real strips hang on a line along the wall, the portrait painted at the Met stands on an easel,
   and inside the booth Jana picks four poses for the two of them and a strip prints out for her to keep. */
(() => {
'use strict';
const G = window.G; if (!G || !G.stage) return;
const { cv, cx, lerp, clamp, sm, TAU, R, tone } = G, Q = G.stage, V = Q.view(1236, 672, 1100), X = G.dream, { P, fill, rnd } = G.cast, { box, dot, glow } = G.toon, { el, inside } = X, { sh, pen } = G.park;
const $ = id => document.getElementById(id);
const UI = '"Nunito", "Avenir Next", system-ui, sans-serif', DISPLAY = '"Fraunces", "Iowan Old Style", Georgia, serif';
const INK = '#2c2a3d';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ell = (g, x, y, rx, ry, a0 = 0, a1 = TAU) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0, a1); };

/* the real strips, in the order they hang, and last the portrait painted at the Met; a = width over height */
const ITEMS = [
  { id: 'wburg', a: .355, rot: -.02 }, { id: 'jargee1', a: .334, rot: .015 }, { id: 'amnh', a: .39, rot: -.01 }, { id: 'shades', a: .411, rot: .02 }, { id: 'guin', a: .364, rot: -.012 },
  { id: 'colour', a: .347, rot: -.015 }, { id: 'jargee2', a: .343, rot: .01 }, { id: 'nyc', a: .361, rot: -.02 }, { id: 'hot', a: .328, rot: .014 }, { id: 'iny', a: .323, rot: .018 },
  { id: 'met', a: 1.566, rot: 0 }
];
const MET = ITEMS.length - 1;
const img = {}; for (const s of ITEMS) { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = `media/pb_${s.id}.jpg`; img[s.id] = im; }

/* ------------------------------------------------------------------ poses
   x is measured towards the other person, in head radii from the head's centre. eyes are [outer, inner].
   hands: [kind, x, y, turn, thumb on the far side, where the arm comes from] */
const POSES = [
  { id: 'cheek', name: 'Cheek to cheek', j: { dx: .3, tilt: .17 }, f: { dx: .3, tilt: .17 } },
  { id: 'kiss', name: 'Blow a kiss', fx: 'hearts', j: { dx: .1, tilt: .06, eyes: ['happy', 'happy'], mouth: 'kiss', hands: [['open', -.3, 1.46, .5, 0, -.9]] }, f: { dx: .1, tilt: .1, eyes: ['open', 'happy'], mouth: 'kiss', hands: [['open', -.3, 1.46, .5, 0, -.9]] } },
  { id: 'heart', name: 'Heart hands', fx: 'heart', j: { dx: .2, tilt: .14, eyes: ['happy', 'happy'], mouth: 'grin' }, f: { dx: .2, tilt: .14 } },
  { id: 'laugh', name: 'Can\u2019t stop laughing', j: { dx: .3, tilt: .22, expr: 'joy' }, f: { dx: .22, tilt: .1, dy: .1, expr: 'joy' } },
  { id: 'chin', name: 'Chin in hands', j: { gaze: .9, mouth: 'pout', hands: [['open', -.6, 1.0, -.3, 1, -.25, .86], ['open', .6, 1.0, .3, 0, .25, .86]] }, f: { gaze: .9, mouth: 'pout', hands: [['open', -.6, 1.0, -.3, 1, -.25, .86], ['open', .6, 1.0, .3, 0, .25, .86]] } },
  { id: 'wink', name: 'Wink, tongue out', j: { dx: .2, tilt: .14, eyes: ['open', 'happy'], mouth: 'tongue' }, f: { dx: .14, tilt: .08, mouth: 'pout', hands: [['open', -.8, .7, -.1, 1, -1.2]] } },
  { id: 'peace', name: 'Peace', j: { dx: .18, tilt: .12, eyes: ['happy', 'happy'], mouth: 'grin', hands: [['peace', -1.2, .95, -.16, 1, -1.5]] }, f: { dx: .18, tilt: .12, mouth: 'grin', hands: [['peace', -1.2, .95, -.16, 1, -1.5]] } },
  { id: 'side', name: 'Side-eye', j: { dx: .14, tilt: -.05, gaze: 1, mouth: 'smirk' }, f: { dx: .14, tilt: -.05, gaze: 1, mouth: 'pout' } },
  { id: 'oops', name: 'Oops', j: { dx: .12, tilt: .08, gaze: .6, mouth: 'o', hands: [['open', -.24, 1.04, .45, 0, -.9]] }, f: { dx: .12, tilt: .08, gaze: .6, mouth: 'o', hands: [['open', -.24, 1.04, .45, 0, -.9]] } }
];
const POSE = Object.fromEntries(POSES.map(p => [p.id, p]));
/* what her friend wears in the booth: each one is from a real strip, or from the Met portrait */
const FOUT = [
  { id: 'tank', name: 'Black tank', bare: true, c: { top: '#1f1f25', dark: '#0d0d11' } },
  { id: 'cami', name: 'Cream knit cami', bare: true, c: { top: '#efe6d2', dark: '#cbbfa4' } },
  { id: 'dots', name: 'Red polka-dot halter', bare: true, dots: true, c: { top: '#8e1e2c', dark: '#641420' } },
  { id: 'pins', name: 'Black pinstripe top', bare: true, pins: true, c: { top: '#1f1f25', dark: '#0d0d11' } },
  { id: 'wine', name: 'Burgundy tank', bare: true, c: { top: '#6a2238', dark: '#4a1626' } },
  { id: 'red', name: 'Red top', c: { top: '#b8262c', dark: '#8a171d' } },
  { id: 'knit', name: 'Black sweater', knit: true, c: { top: '#26262d', dark: '#0f0f13' } },
  { id: 'olive', name: 'Olive jacket', jacket: true, c: { top: '#5d6c3e', dark: '#3d4a27' } },
  { id: 'pink', name: 'Pink dress', bare: true, c: { top: '#d8527a', dark: '#ac385c' } },
  { id: 'camel', name: 'Camel coat', kind: 'coat', c: { top: '#cdb48e', dark: '#a98f69', trim: '#a98f69' } }
];
const FILMS = [{ id: 'colour', name: 'Colour', sw: '#e8709c' }, { id: 'bw', name: 'Black and white', sw: '#8a8a90' }, { id: 'blue', name: 'Blue', sw: '#5f9ad8' }, { id: 'flash', name: 'Warm flash', sw: '#f2c27a' }];
const EDGES = [{ id: 'white', name: 'White', sw: '#fbfaf5' }, { id: 'black', name: 'Black film', sw: '#131217' }, { id: 'night', name: 'Starry', sw: '#232a5c' }];
const BGS = [{ id: 'grey', name: 'Pale grey', sw: '#dfe0e4' }, { id: 'blue', name: 'Sky blue', sw: '#bcd8ee' }, { id: 'butter', name: 'Butter yellow', sw: '#f6e7a8' }, { id: 'pink', name: 'Pink', sw: '#f4c6d2' }];
const SHADES = [{ id: 'off', name: 'No sunglasses' }, { id: 'on', name: 'Sunglasses on' }];
const OPTS = { film: FILMS, edge: EDGES, bg: BGS, fout: FOUT, fsh: SHADES };
const st = { film: 'colour', edge: 'white', bg: 'grey', fout: 'tank', fsh: 'off' };
let last = null;

/* ------------------------------------------------------------------ the real strips, acted out
   One entry per strip: who sits on the left, what they wore, the film, and each photograph's pose in order.
   Hands are { k, x, y, rot, far, from, s } with optional ax, ay (where the arm starts) and behind. */
const hd = (k, x, y, rot, far, from, s, more) => Object.assign({ k, x, y, rot, far, from, s }, more);
const BK = { c: { top: '#222228', dark: '#0d0d11' } }, BKV = { bare: true, buttons: true, c: { top: '#1f1f25', dark: '#0d0d11' } }, WH = { lace: true, c: { top: '#fbf8f0', dark: '#e2dccc' } }, WT = { bare: true, c: { top: '#f4f1ea', dark: '#cfc8b8' } }, BL = { bare: true, c: { top: '#3f5fa8', dark: '#2c4684' } };
const FO = id => FOUT.find(q => q.id === id);
const REEL = {
  wburg: { left: 'f', film: 'bw', bg: '#cfd2d6', jo: BK, fo: FO('knit'), look: { hair: 'pony' }, frames: [
    { f: { dx: .34, tilt: .2, eyes: ['blink', 'blink'] }, j: { dx: .3, tilt: .16, eyes: ['happy', 'happy'] } },
    { f: { dx: .2, dy: .25, tilt: .1, mouth: 'o', hands: [hd('open', -.15, 1.0, .5, 0, -.9)] }, j: { dx: .12, dy: .1, tilt: .06, gaze: .4, eyes: ['open', 'open'], mouth: 'joy', hands: [hd('open', -.45, 1.55, 1.0, 0, -1.2)] } },
    { f: { dx: .3, tilt: .18, gaze: .5, gy: -1, mouth: 'smirk' }, j: { dx: .3, tilt: .2, eyes: ['blink', 'blink'], mouth: 'pout' } },
    { f: { dx: .36, dy: .55, tilt: .3, expr: 'joy' }, j: { dx: .3, dy: .4, tilt: .12, expr: 'joy' } }] },
  amnh: { left: 'j', film: 'colour', bg: '#d5ddd3', jo: BK, fo: FO('olive'), look: { hair: 'wavy', shades: 'on', lips: 'red' }, frames: [
    { j: { dx: .26, tilt: .14 }, f: { dx: .2, tilt: .1, gy: .6 } },
    { j: { dx: .3, tilt: .2, mouth: 'grin' }, f: { dx: .52, dy: .35, tilt: .36, eyes: ['happy', 'happy'], hands: [hd('peace', -.95, .8, -.2, 1, -1.5)] } },
    { j: { dx: .25, dy: .55, tilt: .1, mouth: 'grin' }, f: { dx: .25, dy: .6, tilt: .12 } }] },
  shades: { left: 'j', film: 'bw', bg: '#e4e4e4', jo: WH, fo: FO('tank'), fsh: 'on', look: { hair: 'wavy' }, frames: [
    { j: { dx: .3, tilt: .14 }, f: { dx: .3, tilt: .2 } },
    { j: { dx: .62, dy: .4, tilt: .4, eyes: ['happy', 'happy'], mouth: 'grin' }, f: { dx: .12, tilt: .12, mouth: 'grin', hands: [hd('open', -.78, .78, -.45, 1, -1.3)] } },
    { j: { dx: .15, dy: .2, tilt: .05, mouth: 'kiss', hands: [hd('open', -.25, 1.3, .45, 0, -.9)] }, f: { dx: .25, dy: .4, tilt: .36, mouth: 'pout' } },
    { j: { dx: .3, dy: .55, tilt: .25, expr: 'joy', hands: [hd('gun', .75, 1.55, 1.25, 0, .3)] }, f: { dx: .1, dy: .2, tilt: .1, mouth: 'pout', hands: [hd('gun', .35, 1.6, 1.35, 0, -.6)] } }] },
  jargee1: { left: 'j', film: 'flash', bg: '#d9dbe2', jo: BKV, fo: FO('tank'), look: { hair: 'wavy' }, frames: [
    { j: { dx: .1, tilt: -.1, eyes: ['blink', 'blink'], armUp: true }, f: { dx: .25, tilt: .16, eyes: ['blink', 'blink'] } },
    { j: { dx: .3, tilt: .16, eyes: ['happy', 'open'], mouth: 'pout' }, f: { dx: .55, dy: .2, tilt: .34, eyes: ['blink', 'blink'], mouth: 'kiss' } },
    { j: { dx: .3, dy: .35, tilt: .1, mouth: 'pout', hands: [hd('open', .4, 1.22, 1.3, 0, -.6)] }, f: { dx: .25, dy: .3, tilt: .1, gaze: .9, mouth: 'pout', hands: [hd('open', -.6, 1.05, -.8, 1, -.2, .9), hd('open', .6, 1.05, .8, 0, .2, .9)] } },
    { j: { dx: .2, dy: .1, tilt: .12, gaze: 1, mouth: 'smirk' }, f: { dx: .5, dy: .35, tilt: .3, gaze: .9, mouth: 'pout' }, front: 'f' }] },
  jargee2: { left: 'j', film: 'flash', bg: '#d9dbe2', jo: BKV, fo: FO('tank'), look: { hair: 'wavy' }, frames: [
    { j: { dx: .25, tilt: .14, eyes: ['happy', 'happy'], mouth: 'grin', hands: [hd('open', 0, 1.0, .3, 0, -.8)] }, f: { dx: .2, tilt: .1, mouth: 'o', hands: [hd('open', -.15, 1.0, .4, 0, -.9)] } },
    { fx: 'heart', j: { dx: .2, tilt: .12, eyes: ['open', 'happy'] }, f: { dx: .15, tilt: .2, eyes: ['blink', 'blink'] } },
    { j: { dx: .42, dy: .2, tilt: .2, expr: 'joy', hands: [hd('open', 2.75, 1.85, 1.9, 0, 0, 1, { ax: 1.0, ay: 1.9, behind: true })] }, f: { dx: .55, dy: .45, tilt: .36, eyes: ['happy', 'happy'], mouth: 'grin' } },
    { j: { dx: .15, tilt: .08, gaze: .6, gy: -1, mouth: 'pout', hands: [hd('point', .12, 1.7, .05, 1, -.5)] }, f: { dx: .3, dy: .25, tilt: .2, eyes: ['blink', 'blink'], hands: [hd('fist', .05, 1.3, 1.3, 0, -.9)] } }] },
  colour: { left: 'f', film: 'colour', bg: '#bcd8ee', jo: BK, fo: FO('red'), look: { hair: 'wavy' }, frames: [
    { f: { dx: .58, dy: .2, tilt: .36, eyes: ['happy', 'happy'] }, j: { dx: .2, dy: .25, tilt: .1, eyes: ['happy', 'happy'], mouth: 'grin', hands: [hd('open', .4, 1.42, -.5, 0, .6)] } },
    { film: 'bw', bg: '#e9e6e2', f: { dx: .25, dy: .3, tilt: .1, hands: [hd('fist', 0, 1.32, .2, 0, -.4)] }, j: { dx: .2, dy: .15, tilt: .12, mouth: 'kiss', hands: [hd('open', .12, 1.4, -.9, 1, .6)] } },
    { bg: '#f3e6a0', f: { dx: .62, dy: .1, tilt: .3, gaze: 1, eyes: ['blink', 'blink'] }, j: { dx: .25, dy: .3, tilt: .15, expr: 'joy' } },
    { f: { dx: .2, dy: .2, tilt: .1, gaze: .7, mouth: 'o', hands: [hd('open', .1, .95, -.3, 1, .3, 1.1)] }, j: { dx: .2, dy: .3, tilt: .1, mouth: 'grin', hands: [hd('open', -.1, .12, 1.3, 0, -1.3, 1.15)] } }] },
  nyc: { left: 'j', film: 'colour', bg: '#e6e4e0', jo: BKV, fo: FO('cami'), look: { hair: 'wavy', lips: 'red' }, frames: [
    { j: { dx: .55, dy: .1, tilt: -.1 }, f: { dx: -1.7, dy: .3, tilt: .1 } },
    { j: { dx: .3, dy: .3, tilt: .2, expr: 'joy' }, f: { dx: .5, dy: .15, tilt: .25, mouth: 'grin', hands: [hd('point', 1.9, 2.0, 2.2, 0, 0, 1.7, { ax: .9, ay: 1.7 })] }, front: 'f' },
    { j: { dx: .36, dy: .6, tilt: .2, eyes: ['happy', 'happy'], mouth: 'grin' }, f: { dx: .4, dy: .45, tilt: .25, eyes: ['happy', 'happy'], mouth: 'grin' } }] },
  iny: { left: 'f', film: 'blue', bg: '#dfe0e4', jo: WT, fo: FO('tank'), fup: true, look: { hair: 'pony', liner: 'wing' }, frames: [
    { f: { dx: .3, tilt: .2, eyes: ['blink', 'blink'], mouth: 'smirk' }, j: { dx: .3, tilt: .1, eyes: ['happy', 'happy'], hands: [hd('open', -.55, 1.25, -1.1, 1, -1.2, .9)] } },
    { f: { dx: .3, tilt: .16 }, j: { dx: .3, tilt: .14, eyes: ['happy', 'open'], mouth: 'tongue' } },
    { f: { dx: .2, dy: .2, tilt: .1, mouth: 'pout', hands: [hd('open', -.78, .72, -.1, 1, -1.2)] }, j: { dx: .25, tilt: .1, mouth: 'kiss', hands: [hd('point', -1.0, 1.35, 2.6, 1, -1.7)] } }] },
  guin: { left: 'f', film: 'violet', bg: '#d5d8ee', jo: BL, fo: FO('pink'), look: { hair: 'wavy' }, frames: [
    { f: { dx: .2, dy: .2, tilt: .1 }, j: { dx: .3, tilt: .22, eyes: ['blink', 'blink'], mouth: 'pout', hands: [hd('peace', -.95, -.3, -.45, 1, -1.8)] } },
    { f: { dx: .62, dy: .55, tilt: .4, eyes: ['happy', 'happy'] }, j: { dx: .2, dy: .15, tilt: .15, eyes: ['blink', 'blink'], mouth: 'smirk', hands: [hd('open', .6, 1.15, -.3, 0, .4, .9)] } },
    { f: { dx: .36, dy: .6, tilt: .2, gaze: 1, mouth: 'pout', hands: [hd('peace', .6, 1.45, .2, 0, .3, .85)] }, j: { dx: .25, dy: .3, tilt: .2, eyes: ['happy', 'open'], mouth: 'joy' } }] },
  hot: { left: 'f', film: 'colour', bg: '#cdd3df', jo: BKV, fo: FO('knit'), look: { hair: 'wavy' }, frames: [
    { f: { dx: .15, dy: .1, gaze: .2, gy: -1, mouth: 'kiss', prop: { k: 'cup', x: .1, y: 1.85, straw: 1 }, hands: [hd('fist', .1, 2.35, 0, 0, -.3)] }, j: { dx: .3, tilt: .2, eyes: ['blink', 'blink'], mouth: 'smirk', prop: { k: 'cup', x: -.55, y: 2.0 }, hands: [hd('fist', -.55, 2.5, 0, 1, -.9)] } },
    { f: { dx: .3, dy: .25, tilt: .15, gaze: 1, mouth: 'smirk' }, j: { dx: .3, dy: .2, tilt: .2, expr: 'joy', hands: [hd('open', .1, 1.4, -1.0, 1, .7)] } },
    { f: { dx: .52, dy: .35, tilt: .35, eyes: ['happy', 'happy'], prop: { k: 'card', x: -.95, y: .7, rot: .2 }, hands: [hd('fist', -1.0, .12, 3.0, 0, -1.9, .9)] }, j: { dx: .3, dy: .4, tilt: .15, eyes: ['happy', 'happy'], prop: { k: 'card', x: -.15, y: 1.5, rot: -.25 }, hands: [hd('fist', .3, 1.25, -1.1, 1, .5, .9)] } }] }
};
const START = { j: { dx: -3.4 }, f: { dx: -3.4 } };
const NUM = ['dx', 'dy', 'tilt', 'gaze', 'gy'];
const HND = d => (Array.isArray(d) ? { k: d[0], x: d[1], y: d[2], rot: d[3], far: d[4], from: d[5], s: d[6] } : d);
/* halfway between two poses: heads glide, hands drop away and the new ones come up, faces change in the middle */
function mixPose(A, B, u) { const e = sm(clamp(u, 0, 1)), late = u >= .45, out = { fx: late ? B.fx : A.fx, front: late ? B.front : A.front };
  for (const who of ['j', 'f']) { const a = A[who] || {}, b = B[who] || {}, o = Object.assign({}, late ? b : a); for (const n of NUM) o[n] = lerp(a[n] || 0, b[n] || 0, e); o.ha = late ? sm((u - .45) / .55) : 1 - sm(u / .45); out[who] = o; } return out; }
const reelSet = (reel, n) => { const f = reel.frames[clamp(n, 0, reel.frames.length - 1)]; return { film: f.film || reel.film, bg: f.bg || reel.bg, jo: reel.jo, fo: reel.fo, fsh: reel.fsh, fup: reel.fup, left: reel.left }; };
const reelLook = reel => Object.assign({ hair: 'wavy', shades: 'off', liner: 'none' }, reel.look);
try { const sv = JSON.parse(localStorage.getItem('jana-booth') || 'null'); if (sv) { for (const key in st) if (sv.set && OPTS[key].some(q => q.id === sv.set[key])) st[key] = sv.set[key]; if (sv.last && Array.isArray(sv.last.poses) && sv.last.poses.length === 4 && sv.last.poses.every(p => POSE[p])) last = sv.last; } } catch (e) { /* a fresh booth */ }
const keep = () => { try { localStorage.setItem('jana-booth', JSON.stringify({ set: st, last })); } catch (e) { /* it lasts for this visit */ } };

let S = 1, VW = 0, VH = 0, L = null, SPR = null, active = false, mode = 'wall', hover = null, focus = -1, view = -1;
let tab = 'pose', sel = 'cheek', shots = [], thumbs = [], cd = null, flash = 0, pr = null, pl = null, walk = null;

/* ------------------------------------------------------------------ the two of them, from the chest up */
function heartPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.2, x, y - s * .4); g.bezierCurveTo(x + s * .8, y - s * 1.2, x + s * 1.5, y - s * .1, x, y + s * .9); g.closePath(); }
function scarf(g, x, y, r) { g.save(); g.translate(x, y); g.fillStyle = '#f6f2e8'; ell(g, 0, r * 1.66, r * .66, r * .28); g.fill(); g.strokeStyle = G.cast.INK; g.lineWidth = Math.max(1, r * .042); g.stroke(); g.beginPath(); g.moveTo(-r * .4, r * 1.6); g.quadraticCurveTo(0, r * 1.8, r * .4, r * 1.6); g.stroke(); g.fillStyle = '#f6f2e8'; g.beginPath(); g.roundRect(r * .12, r * 1.74, r * .4, r * 1.6, r * .08); g.fill(); g.stroke(); g.restore(); }

/* a drink with a straw, and a little card on a lanyard */
function cup(g, x, y, s, straw) {
  g.save(); g.translate(x, y); g.lineJoin = 'round'; const side = () => { g.beginPath(); g.moveTo(-s * .58, -s * .95); g.lineTo(s * .58, -s * .95); g.lineTo(s * .44, s * .95); g.lineTo(-s * .44, s * .95); g.closePath(); };
  g.fillStyle = 'rgba(236,246,240,.82)'; side(); g.fill(); g.save(); side(); g.clip(); g.fillStyle = '#9cc763'; g.fillRect(-s, -s * .55, s * 2, s * 2); g.fillStyle = '#4f8a3c'; for (const [lx, ly, a] of [[-.2, -.1, .5], [.22, .3, -.6], [-.1, .6, 1.2], [.2, -.3, .2]]) { g.beginPath(); g.ellipse(s * lx, s * ly, s * .22, s * .1, a, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.55)'; for (const [lx, ly] of [[-.28, .2], [.1, 0], [.26, .62], [-.14, -.36]]) g.fillRect(s * lx, s * ly, s * .2, s * .2); g.restore();
  g.strokeStyle = G.cast.INK; g.lineWidth = Math.max(1, s * .08); side(); g.stroke();
  if (straw) { g.strokeStyle = '#c8262c'; g.lineWidth = Math.max(1.4, s * .15); g.lineCap = 'round'; g.beginPath(); g.moveTo(s * .1, s * .2); g.lineTo(straw[0], straw[1]); g.stroke(); }
  g.restore();
}
function card(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = '#3f8fd0'; g.lineWidth = Math.max(1.2, s * .1); g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * .12, -s * .7); g.quadraticCurveTo(-s * .5, -s * 1.3, -s * .2, -s * 1.9); g.moveTo(s * .12, -s * .7); g.quadraticCurveTo(s * .5, -s * 1.3, s * .1, -s * 1.9); g.stroke();
  g.fillStyle = '#f4f8fb'; g.beginPath(); g.roundRect(-s * .5, -s * .7, s, s * 1.4, s * .08); g.fill(); g.strokeStyle = G.cast.INK; g.lineWidth = Math.max(1, s * .06); g.stroke();
  g.fillStyle = '#4f9ad8'; g.beginPath(); g.roundRect(-s * .5, -s * .7, s, s * .4, [s * .08, s * .08, 0, 0]); g.fill(); g.fillStyle = '#b9c6d2'; g.beginPath(); g.arc(-s * .16, s * .02, s * .15, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-s * .16, s * .34, s * .2, s * .14, 0, Math.PI, 0); g.fill(); g.fillRect(s * .1, -s * .08, s * .28, s * .06); g.fillRect(s * .1, s * .08, s * .22, s * .06); g.fillRect(-s * .36, s * .48, s * .72, s * .06);
  g.restore();
}
const jOut = () => { const o = G.wardrobe.outfit.find(q => q.id === G.look.outfit); return o && o.c ? o : G.wardrobe.outfit.find(q => q.id === 'tank'); };
const fOut = s => FOUT.find(q => q.id === s.fout) || FOUT[0];

/* one photograph: w by h, set s, a pose (or the id of one), and a time (a still uses a fixed one) */
function shot(g, w, h, s, P, t, live) {
  if (typeof P === 'string') P = POSE[P] || POSES[0];
  const r = h * .19, u = r * .5, bg = s.bg && s.bg[0] === '#' ? s.bg : (BGS.find(q => q.id === s.bg) || BGS[0]).sw, left = s.left || 'j';
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  let gr;
  { g.fillStyle = bg; g.fillRect(0, 0, w, h);
    gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(.6, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(40,40,70,.14)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(60,60,90,.035)'; g.lineWidth = w * .012; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(w * i / 7, 0); g.lineTo(w * i / 7 + w * .01, h); g.stroke(); } }
  const mk = (who, sg, bx) => { const p = Object.assign({}, P[who]), bob = live && !G.RM ? Math.sin(t * 1.5 + (who === 'f' ? 1.4 : 0)) * r * .018 : 0; if (p.dx > 0) p.dx *= .68; const hx = bx + sg * (p.dx || 0) * r, hy = h * .4 + (p.dy || 0) * r + bob;
    return { who, sg, p, hx, hy, bx: bx + sg * (p.dx || 0) * r * .55, by: h * .4 + (p.dy || 0) * r * .6, o: who === 'j' ? (s.jo || jOut()) : (s.fo || fOut(s)), drop: (1 - (p.ha == null ? 1 : p.ha)) * r * 3.6 }; };
  const pR = mk(left === 'j' ? 'f' : 'j', -1, w * .71), pL = mk(left, 1, w * .29), ppl = P.front === pR.who ? [pL, pR] : [pR, pL];
  const hands = q => (q.p.hands || []).map(HND);
  const wrist = (q, H) => { const hu = u * (H.s || 1), px = q.hx + q.sg * H.x * r, py = q.hy + H.y * r + q.drop, a = q.sg * H.rot; return { hu, a, wx: px - Math.sin(a) * hu * .5, wy: py + Math.cos(a) * hu * .5 }; };
  /* the two of them are the cartoon's own (toon-girl.js): K is one of its units on this page, and at(q, x, y) a place on the page as she counts it, from the middle of her face */
  const D = G.girl, K = r / (104 * D.PHOTO), at = (q, x, y) => [(x - q.bx) / K, (y - q.by) / K], FACE = { joy: 'open', kiss: 'kiss' }, heartAt = [w / 2, h * .4 + r * 2.02 + Math.max(pL.drop, pR.drop)], hs = r * .8, beat = live && !G.RM ? 1 + .035 * Math.sin(t * 5) : 1, so = hs * 1.22 * beat, si = hs * .6 * beat;
  const draw = (q, part) => { g.save(); g.translate(q.bx, q.by); g.scale(K, K); D.paint(g, q.who, q.J, q.s, q.w, part); g.restore(); };
  for (const q of ppl) {
    const p = q.p, T = live && !G.RM ? t + (q.who === 'f' ? 1.9 : 0) : 1, blink = T % 3.7 < .12, eyes = p.eyes ? (q.sg > 0 ? p.eyes.slice() : [p.eyes[1], p.eyes[0]]) : ['open', 'open'], own = (q.who === 'j' ? !s.jo : !s.fo && !st.chosen) && G.closet && G.closet.worn && G.closet.worn(q.who), [, look0] = D.fit(q.who, {}), shut = eyes.filter(e => e === 'happy').length;
    q.w = own ? own[0] : D.dressed(q.who, q.o); q.J = D.upper(...at(q, q.hx, q.hy), q.sg * .22);
    q.s = Object.assign({ wob: live && !G.RM ? t * .5 : 1.2, sway: live && !G.RM ? Math.sin(t * 1.4 + (q.who === 'f' ? 2 : 0)) * 5 : 0, t: q.sg * .2, long: .98, lid: .84 }, look0, D.look(p.expr || 'smile', t, q.who, true), { tilt: q.sg * (p.tilt || 0), gx: q.sg * (p.gaze || 0), gy: p.gy || 0 });
    if (q.who === 'f' && s.fup) q.s.hair = 'bun'; if (q.who === 'f' ? s.fsh === 'on' : G.look.shades === 'on') q.s.shades = q.who === 'f' ? 2 : 1; if (p.mouth) { q.s.mouth = FACE[p.mouth] || p.mouth; if (p.mouth === 'joy') q.s.happy = 1; }
    if (p.eyes) { q.s.happy = shut === 2 ? 1 : 0; q.s.winkSide = shut === 1 ? (eyes[1] === 'happy' ? 1 : -1) : 0; q.s.blink = eyes[0] === 'blink' && eyes[1] === 'blink'; } if (blink) q.s.blink = true;
    if (p.armUp) { const d = -q.sg; D.reach(q.J, d, [d * 66, -52], 'none', null, { behind: true, up: true }); }
    q.H = hands(q).map(H => { const W = wrist(q, H), c = q.sg * (H.from == null ? H.x : H.from || H.x) >= 0 ? 1 : -1; return D.reach(q.J, c, at(q, W.wx, W.wy), H.k, W.a, { size: 1.34 * (H.s || 1), flip: (q.sg > 0 ? !H.far : !!H.far) ? 1 : -1, behind: H.behind && 'far' }); });
    if (P.fx === 'heart') for (const d of [-1, 1]) if (d === q.sg) D.reach(q.J, d, at(q, heartAt[0] - q.sg * so * .95, heartAt[1] + so * .3), 'none', null);
  }
  const people = () => ppl.forEach((q, i) => {
    if (i === 0) for (const o2 of ppl) if (o2.H.some(A => A.behind === 'far')) { for (const A of o2.H) A.front = A.behind === 'far'; draw(o2, 'arms'); for (const A of o2.H) A.front = A.behind !== 'far'; }
    const kept = {}; for (const c of ['L', 'R']) if (q.J.arm[c].behind === 'far') { kept[c] = q.J.arm[c]; q.J.arm[c] = Object.assign({}, kept[c], { front: true }); } draw(q, 'bust'); Object.assign(q.J.arm, kept); if (q.o.scarf) scarf(g, q.bx, q.by, r); }); people();
  for (const q of ppl) { const pp = q.p.prop; if (!pp) continue; const x = q.hx + q.sg * pp.x * r, y = q.hy + pp.y * r + q.drop; if (pp.k === 'cup') cup(g, x, y, r * .5, pp.straw ? [q.hx - x, q.hy + r * .66 - y] : null); else card(g, x, y, r * .7, q.sg * (pp.rot || 0)); }
  for (const q of ppl) draw(q, 'arms');
  if (P.fx === 'heart') {
    /* heart hands: each of them curls one hand, and the gap between the two is the heart */
    const [hx, hy] = heartAt, INK = G.cast.INK, lw = Math.max(1.2, r * .042);
    for (const q of ppl) { const d = -q.sg, C = G.cast.CAST[q.who]; g.save(); g.beginPath(); g.rect(d < 0 ? hx - so * 2 : hx, hy - so * 2, so * 2, so * 4); g.clip(); g.lineJoin = 'round'; heartPath(g, hx, hy, so); g.fillStyle = C.skin; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 2; g.stroke();
      g.lineCap = 'round'; g.lineWidth = lw * .8; for (const [ax, ay] of [[.3, -.72], [.62, -.7], [.83, -.44], [.82, -.06]]) { g.beginPath(); g.moveTo(hx + d * so * ax * .96, hy + so * ay * .96); g.lineTo(hx + d * so * ax * .66, hy + so * (ay * .66 + .03)); g.stroke(); } g.restore(); }
    g.save(); heartPath(g, hx, hy + hs * .05, si); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, w, h); people(); g.restore(); heartPath(g, hx, hy + hs * .05, si); g.strokeStyle = INK; g.lineWidth = lw * 1.3; g.stroke();
  }
  if (P.fx === 'hearts') for (let i = 0; i < 4; i++) { const k = live && !G.RM ? (t * .35 + i / 4) % 1 : [.25, .55, .8, .42][i], x = w * (.5 + [-.05, .04, -.02, .07][i]) + Math.sin(k * 7 + i) * r * .16, y = h * (.6 - k * .52); g.globalAlpha = Math.min(1, (1 - k) * 2.4, k * 6); g.fillStyle = i % 2 ? '#e8527a' : '#f2849a'; heartPath(g, x, y, r * (.1 + .08 * k)); g.fill(); } g.globalAlpha = 1;
  /* the film */
  if (s.film === 'bw' || s.film === 'blue') { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
  if (s.film === 'blue') { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a4cdf2'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.fillStyle = '#0c1d4c'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
  if (s.film === 'bw') { g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
  if (s.film === 'violet') { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ddd2f6'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.fillStyle = '#141032'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
  if (s.film === 'flash') { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffeeda'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; gr = g.createRadialGradient(w / 2, h * .4, 0, w / 2, h * .4, w * .5); gr.addColorStop(0, 'rgba(255,250,236,.26)'); gr.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  gr = g.createRadialGradient(w / 2, h * .45, w * .34, w / 2, h / 2, w * .78); gr.addColorStop(0, 'rgba(20,16,30,0)'); gr.addColorStop(1, `rgba(20,16,30,${s.film === 'flash' ? .42 : .24})`); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.restore();
}

/* ------------------------------------------------------------------ the strip */
const dims = fw => { const m = fw * .07, fh = fw * .75, gap = fw * .05, foot = fw * .3; return { m, fh, gap, foot, W: fw + 2 * m, H: m + 4 * fh + 3 * gap + foot }; };
const today = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()} ${z(d.getMonth() + 1)} ${z(d.getDate())}`; };
function withLook(look, fn) { const was = Object.assign({}, G.look); if (look) for (const key in was) if (G.wardrobe[key].some(q => q.id === look[key])) G.look[key] = look[key]; try { fn(); } finally { Object.assign(G.look, was); } }
function drawStrip(g, rec, fw) {
  const d = dims(fw), dark = rec.edge !== 'white';
  if (rec.edge === 'night') { const gr = g.createLinearGradient(0, 0, 0, d.H); gr.addColorStop(0, '#141a3e'); gr.addColorStop(1, '#2c2358'); g.fillStyle = gr; g.fillRect(0, 0, d.W, d.H); const rnd = R(404); for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,246,214,${.3 + rnd() * .7})`; g.beginPath(); g.arc(rnd() * d.W, rnd() * d.H, fw * (.002 + rnd() * .004), 0, TAU); g.fill(); } }
  else { g.fillStyle = dark ? '#131217' : '#fbfaf5'; g.fillRect(0, 0, d.W, d.H); }
  withLook(rec.look, () => { for (let i = 0; i < 4; i++) { g.save(); g.translate(d.m, d.m + i * (d.fh + d.gap)); if (rec.poses[i]) shot(g, fw, d.fh, rec, rec.poses[i], 3 + i * 1.3, false); else { g.fillStyle = dark ? '#2a2830' : '#e9e6dc'; g.fillRect(0, 0, fw, d.fh); } g.strokeStyle = dark ? 'rgba(255,255,255,.16)' : 'rgba(30,26,40,.2)'; g.lineWidth = Math.max(.5, fw * .004); g.strokeRect(0, 0, fw, d.fh); g.restore(); } });
  if (rec.edge === 'black') { g.fillStyle = '#fbfaf5'; for (let i = 0; i < 4; i++) { const y = d.m + i * (d.fh + d.gap) + d.fh * .5; g.beginPath(); g.moveTo(d.m * .28, y + d.m * .22); g.lineTo(d.m * .72, y + d.m * .22); g.lineTo(d.m * .5, y - d.m * .22); g.fill(); } }
  const fy = d.H - d.foot + d.gap * .4, mid = d.W / 2; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#d8402c'; g.beginPath(); g.arc(mid, fy + d.foot * .2, fw * .026, 0, TAU); g.fill(); g.beginPath(); g.moveTo(mid - fw * .022, fy + d.foot * .23); g.lineTo(mid, fy + d.foot * .36); g.lineTo(mid + fw * .022, fy + d.foot * .23); g.fill(); g.fillStyle = dark ? '#131217' : '#fbfaf5'; g.beginPath(); g.arc(mid, fy + d.foot * .2, fw * .01, 0, TAU); g.fill();
  g.fillStyle = dark ? '#f2cf62' : 'rgba(44,42,61,.6)'; g.font = `700 ${fw * .06}px ${UI}`; g.fillText(rec.date || today(), mid, fy + d.foot * .62);
}
const record = () => ({ poses: shots.slice(0, 4), film: st.film, edge: st.edge, bg: st.bg, fout: st.fout, fsh: st.fsh, look: Object.assign({}, G.look), date: today() });
function stripCanvas(rec, fw) { const d = dims(fw), c = document.createElement('canvas'); c.width = Math.round(d.W); c.height = Math.round(d.H); drawStrip(c.getContext('2d'), rec, fw); return c; }
function mineSprite() { SPR.mine = last ? G.spr(dims(100).W, dims(100).H, g => drawStrip(g, last, 100), clamp(L.disp.w / dims(100).W * V.s * G.DPR, .5, 3)) : null; }

/* ------------------------------------------------------------------ layout: the wall is on the stage's own measure (V), the booth's screen on the page's (S) */
const WIDE = { wide: 1, wall: 176, rows: [[-600, 232, -276]], th: 208, booth: { x: 270, y: -276, w: 326, h: 526 }, door: { x: 286, y: -212, w: 182, h: 410 }, disp: { x: 489, y: -148, w: 86 }, easel: { x: -592, y: -8, w: 240, h: 153 }, girls: [-108, 44, 322, 2.62], print: [-312, -30, 104, 142], arrow: [204, 0], bird: [190, 292], lamps: [-460, -190, 80, 760], lampY: -330 },
  TALL = { wall: 440, rows: [[-336, 336, -500], [-336, 336, -196]], th: 262, booth: { x: 16, y: 126, w: 312, h: 400 }, door: { x: 30, y: 190, w: 170, h: 286 }, disp: { x: 222, y: 238, w: 74 }, easel: { x: -330, y: 118, w: 246, h: 157 }, girls: [-258, -122, 566, 2.22], print: [-1000, 0, 100, 134], arrow: [-30, 148], bird: [322, 566], lamps: [-190, 190], lampY: -566 };
for (const q of [WIDE, TALL]) q.disp.h = q.disp.w / (dims(100).W / dims(100).H); WIDE.gum = [-168, 232, .82];
function layout() {
  S = Math.min(G.W / 430, G.H / 720); VW = G.W / S; VH = G.H / S; const land = G.W > G.H, wide = G.W > G.H * 1.05; L = Object.assign({}, wide ? WIDE : TALL);
  V.fit(0, wide ? 50 : 74, G.W, G.H - (wide ? 58 : 74), wide ? 1236 : 700, wide ? 672 : 1140); if (V.wide !== wide) { V.wide = wide; V.forget('room'); }
  /* inside the booth: the screen sits in whatever the panel leaves free */
  const prc = $('ppanel').getBoundingClientRect(), crc = cv.getBoundingClientRect(), shown = mode === 'in' && !$('ppanel').hidden && prc.width > 0;
  const fw = land && shown ? (prc.left - crc.left) / S : VW, fh = !land && shown ? (prc.top - crc.top) / S : VH, top = land ? 62 : 74, tH = land ? 70 : 46, avail = fh - top - 14 - tH - 22;
  const sw = Math.min(fw - (land ? 90 : 36), avail * 4 / 3), sh = sw * .75, sx = (fw - sw) / 2, sy = top + Math.max(0, (avail - sh) * (shown ? .5 : .4)), tw = tH * 4 / 3, tg = Math.min(14, (sw - tw * 4) / 3);
  L.in = { fw, fh, x: sx, y: sy, w: sw, h: sh, tH, tw, tg, tx: sx + (sw - (tw * 4 + tg * 3)) / 2, ty: sy + sh + 24 };
  const q = clamp(S * G.DPR, 1, 2.5);
  SPR = { inside: G.spr(VW, VH, drawInside, Math.min(q, 1.5)) };
  mineSprite(); thumbs = mode === 'play' && pl ? thumbs.map((q, i) => reelThumb(pl.reel, i)) : shots.map(mkThumb); if (pr && pr.rec) pr.spr = outSprite(pr.rec);
  $('pui').style.fontSize = clamp(16 * S, 13, 18) + 'px';
}
const mkThumb = id => G.spr(L.in.tw, L.in.tH, (g, w, h) => shot(g, w, h, st, id, 3, false), clamp(S * G.DPR, 1, 3));
const reelThumb = (reel, n) => { let c; withLook(reelLook(reel), () => { c = G.spr(L.in.tw, L.in.tH, (g, w, h) => shot(g, w, h, reelSet(reel, n), reel.frames[n], 3, false), clamp(S * G.DPR, 1, 3)); }); return c; };
const outSprite = rec => { const fw = 200, d = dims(fw); return G.spr(d.W, d.H, g => drawStrip(g, rec, fw), clamp(S * G.DPR * 1.2, 1, 3)); };

/* ------------------------------------------------------------------ the room with the booth in it, painted on the shared stage (stage.js) */
const lineY = u => 16 * Math.sin(u * Math.PI);
const stripRect = i => { const s = ITEMS[i], per = MET / L.rows.length, r = L.rows[Math.floor(i / per)], u = (i % per + .5) / per, w = L.th * s.a, x = lerp(r[0], r[1], u); return { x: x - w / 2, y: r[2] + lineY(u) + 7, w, h: L.th, cx: x }; };
const heart = (x, y, s) => P(`M${x} ${y + s} C${x - s * 1.7} ${y - s * .1} ${x - s * .8} ${y - s * 1.3} ${x} ${y - s * .4} C${x + s * .8} ${y - s * 1.3} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s} Z`);
/* a print of a strip, with the two of them in all four */
function print(g, x, y, w, h) {
  fill(g, box(x + 5, y + 7, w, h, 0, 1), 'rgba(40,30,60,.25)'); sh(g, box(x - 7, y - 7, w + 14, h + 14, .6, 2), '#f2b84a', 2.6); sh(g, box(x, y, w, h, 0, 1), '#fff8ea', 2);
  ['#a8d4f0', '#ffc4d4', '#ffe690', '#c8ecc8'].forEach((c, i) => { const a = x + w * (.08 + (i % 2) * .44), b = y + h * (.07 + (i > 1) * .35), p = P(box(a, b, w * .4, h * .31, 0, 1)); fill(g, p, c); inside(g, p, () => { for (const who of ['j', 'f']) { const d = who === 'j' ? 1 : -1, k = w * .00115; Q.girl(g, who, a + w * (.2 - d * .075), b + h * .15, k, Q.pose(who, 1, d), { tilt: d * [.1, -.06, .2, .12][i], t: d * [.3, .1, .4, .2][i], happy: i === 2 ? 1 : 0, mouth: ['smile', 'tongue', 'open', 'kiss'][i], sway: 0, wob: 1 }, 'out'); } }); pen(g, p, 1.8); });
  g.fillStyle = INK; g.font = `800 ${w * .13}px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4 PHOTOS', x + w / 2, y + h * .84); sh(g, heart(x + w / 2, y + h * .93, w * .045), '#e8486c', 1.4);
}
function gumballs(g, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k); fill(g, el(6, 2, 44, 10), 'rgba(50,20,50,.28)'); sh(g, 'M-30 0 L-21 -62 H21 L30 0 Q0 8 -30 0 Z', '#d8344c', 3); pen(g, 'M-16 -4 L-12 -56', 4, '#ff8a8a'); sh(g, box(-12, -44, 24, 20, .6, 2), '#d8dce6', 2.2); pen(g, 'M0 -40 V-28 M-6 -34 H6', 3); sh(g, box(-9, -18, 18, 11, .4, 3), '#4a2438', 2); sh(g, box(-27, -74, 54, 14, .5, 4), '#b8243c', 2.6);
  const b = P('M-22 -76 C-54 -92 -46 -154 0 -154 C46 -154 54 -92 22 -76 Z'), r = rnd(8); fill(g, b, 'rgba(236,250,255,.9)'); inside(g, b, () => { for (let i = 0; i < 74; i++) { const v = -78 - r() * 52, a = (r() - .5) * 78; sh(g, el(a, v, 6.4, 6.4), ['#ff6a5c', '#ffcf3c', '#3cb0b0', '#ff9ac0', '#8ad05c', '#6a8ae8', '#fff4e0'][i % 7], 1.3); dot(g, a - 2, v - 2, 1.6, 'rgba(255,255,255,.9)'); } pen(g, 'M-28 -100 Q-30 -132 -8 -142', 6, 'rgba(255,255,255,.75)'); }); pen(g, b, 3); sh(g, 'M-20 -154 Q0 -176 20 -154 Z', '#d8344c', 2.6); sh(g, el(0, -168, 6, 6), '#f2b84a', 2); g.restore();
}
function jukebox(g, x, y) {
  g.save(); g.translate(x, y); fill(g, el(8, 4, 110, 16), 'rgba(50,20,50,.28)'); sh(g, 'M-96 0 V-196 C-96 -300 96 -300 96 -196 V0 Z', '#a8483c', 3.4); for (const [i, c] of ['#ffcf4a', '#ff7a5c', '#ff8ac0', '#7ac8e8'].entries()) { const q = 86 - i * 9; pen(g, `M${-q} -10 V-196 C${-q} ${-288 + i * 10} ${q} ${-288 + i * 10} ${q} -196 V-10`, 7, INK); pen(g, `M${-q} -10 V-196 C${-q} ${-288 + i * 10} ${q} ${-288 + i * 10} ${q} -196 V-10`, 5, c); }
  const p = P('M-50 -120 V-194 C-50 -246 50 -246 50 -194 V-120 Z'); fill(g, p, '#4a2a5c'); inside(g, p, () => { for (let i = 0; i < 5; i++) { sh(g, el(-34 + i * 17, -172, 5, 26), '#2a2036', 1.6); } sh(g, el(0, -146, 40, 10), '#2a2036', 2); sh(g, el(0, -146, 14, 4), '#ff8a5c', 1.4); }); pen(g, p, 3); sh(g, box(-54, -118, 108, 24, .4, 2), '#fff4dc', 2.4); for (let i = 0; i < 8; i++) sh(g, box(-49 + i * 12.6, -113, 9, 14, 0, 1), ['#ff8ac0', '#ffcf4a', '#7ac8e8', '#ff7a5c'][i % 4], 1.2); sh(g, box(-46, -84, 92, 70, .5, 3), '#7a2c3c', 2.6); for (let i = 0; i < 7; i++) pen(g, `M${-36 + i * 12} -78 V-20`, 3.4, '#f2b84a'); g.restore();
}
function room(g) {
  const r = rnd(26), w = box(-1160, -1010, 2320, 1010 + L.wall, 0, 1), F = L.wall; fill(g, w, '#58aaa6');
  inside(g, w, () => { for (let i = 0; i < 170; i++) { g.globalAlpha = .12; pen(g, `M${-1150 + r() * 2300} ${-1000 + r() * (1000 + F)} q60 ${(r() - .5) * 26} ${120 + r() * 200} ${(r() - .5) * 14}`, 14 + r() * 36, ['#8ad4c8', '#2f7f88', '#b0e4d0', '#4a9aa0'][i % 4]); } g.globalAlpha = 1;
    /* the wallpaper: a daisy and a leaf, over and over, each put on by hand */
    for (let j = 0; j < 26; j++) for (let i = -16; i < 17; i++) { const x = i * 72 + (j % 2) * 36 + (r() - .5) * 5, y = -980 + j * 52 + (r() - .5) * 5; if (y > F - 90) continue; g.globalAlpha = .42; if ((i + j) % 2) { for (let a = 0; a < 6; a++) fill(g, el(x + Math.cos(a * 1.047) * 5.4, y + Math.sin(a * 1.047) * 5.4, 3.5, 3.5), '#e8fff0'); fill(g, el(x, y, 3, 3), '#ffd86c'); } else { pen(g, `M${x} ${y + 9} V${y - 7} M${x} ${y + 3} q-8 -2 -9 -9 M${x} ${y} q8 -2 9 -9`, 2.2, '#c8f0dc'); } } g.globalAlpha = 1; });
  /* a rail to hang things from, wooden panels below, and the boards' skirting */
  const y0 = F - 84; sh(g, box(-1160, y0 - 12, 2320, 14, 0, 1), '#d88a5c', 2.6); fill(g, box(-1160, y0, 2320, 84, 0, 1), '#b8604c'); for (let x = -1150; x < 1150; x += 92) { sh(g, box(x + 8, y0 + 14, 76, 50, .5, x + 2000), '#c8745a', 2.4); pen(g, `M${x + 16} ${y0 + 56} V${y0 + 22} H${x + 76}`, 3, 'rgba(255,214,170,.55)'); for (let i = 0; i < 2; i++) pen(g, `M${x + 22 + r() * 20} ${y0 + 30 + i * 16} q16 -5 34 1`, 1.6, 'rgba(100,34,50,.3)'); } pen(g, `M-1160 ${y0 + 1} H1160`, 2.6);
  /* a chequered floor, going away from us */
  const f = P(`M-1160 ${F} H1160 V1010 H-1160 Z`); fill(g, f, '#fff0d8'); inside(g, f, () => { const yk = k => F + 26 * k + 7.5 * k * k, sc = y => 1 + (y - F) / 300; for (let k = 0; k < 9; k++) { const a = yk(k), b = yk(k + 1); for (let i = -20; i < 20; i++) { if ((i + k) % 2) fill(g, P(`M${i * 58 * sc(a)} ${a} H${(i + 1) * 58 * sc(a)} L${(i + 1) * 58 * sc(b)} ${b} H${i * 58 * sc(b)} Z`), ['#7a4a6c', '#6c4064', '#84527a'][Math.floor(r() * 3)]); } pen(g, `M-1160 ${a} H1160`, 1.4, 'rgba(74,36,64,.3)'); }
    for (let i = 0; i < 60; i++) pen(g, `M${-1100 + r() * 2200} ${F + 10 + r() * 340} q30 -5 ${50 + r() * 70} 0`, 5, r() < .5 ? 'rgba(255,255,255,.16)' : 'rgba(255,190,150,.16)'); g.fillStyle = 'rgba(70,24,60,.2)'; g.fillRect(-1160, F, 2320, 13); }); pen(g, `M-1160 ${F} H1160`, 3.4);
  /* along the wall */
  print(g, ...L.print); if (L.gum) gumballs(g, ...L.gum);
  if (L.wide) {
    jukebox(g, -800, F + 34); Q.pot(g, -668, F + 30, 1, 'palm', 3); Q.pot(g, 672, F + 40, 1.15, 'olive', 5);
    /* the street outside, towards evening */
    for (const d of [1, -1]) { const x = d * 1000 - (d > 0 ? 130 : 60), p = P(box(x - 90, -270, 180, 300, 0, 1)); sh(g, box(x - 104, -284, 208, 328, .5, 2), '#d88a5c', 3); g.save(); inside(g, p, () => { g.translate(x, 0); Q.sky(g, 260, 700, 1, 40); Q.city(g, 260, 40, 5 + d, { k: .8, ex: -30, cx: 60 }); }); g.restore(); pen(g, p, 3); pen(g, `M${x} -270 V30 M${x - 90} -120 H${x + 90}`, 8); pen(g, `M${x} -270 V30 M${x - 90} -120 H${x + 90}`, 4, '#e8a070'); sh(g, box(x - 114, 38, 228, 14, 0, 1), '#e8a070', 2.6); }
  }
  /* the line, and the easel with its stool of paints */
  for (const [a, b, y] of L.rows) { let d = ''; for (let i = 0; i <= 24; i++) d += `${i ? 'L' : 'M'}${lerp(a - 14, b + 14, i / 24)} ${y + lineY(i / 24)}`; pen(g, d, 4.4); pen(g, d, 2.2, '#fff0d0'); for (const x of [a - 14, b + 14]) { sh(g, el(x, y, 7, 7), '#f2b84a', 2.2); dot(g, x - 2, y - 2, 2, '#fff4d0'); } }
  const E = L.easel, cx0 = E.x + E.w / 2, ft = F + 74; fill(g, el(cx0, ft, E.w * .5, 13), 'rgba(50,20,50,.24)'); const leg = d => { pen(g, d, 13); pen(g, d, 8, '#c88a54'); pen(g, d, 2, 'rgba(255,230,180,.7)'); }; leg(`M${cx0} ${E.y - 34} L${cx0 + 8} ${ft - 26}`); leg(`M${cx0 - 6} ${E.y - 40} L${cx0 - E.w * .4} ${ft}`); leg(`M${cx0 + 6} ${E.y - 40} L${cx0 + E.w * .4} ${ft}`); sh(g, box(E.x - 14, E.y + E.h + 6, E.w + 28, 13, .5, 1), '#b0703c', 2.6); sh(g, box(cx0 - 16, E.y - 48, 32, 20, .5, 2), '#b0703c', 2.6);
  if (L.wide) { const x = E.x + E.w + 34, y = ft + 6; fill(g, el(x + 4, y, 32, 8), 'rgba(50,20,50,.24)'); for (const q of [-1, 0, 1]) { pen(g, `M${x + q * 14} ${y - 54} L${x + q * 24} ${y - Math.abs(q) * 0}`, 9); pen(g, `M${x + q * 14} ${y - 54} L${x + q * 24} ${y}`, 5, '#c88a54'); } sh(g, el(x, y - 56, 32, 9), '#e0a468', 2.6); for (const [a, c] of [[-12, '#e8486c'], [-4, '#3a78d0'], [5, '#ffcf3c'], [13, '#4ab06c']]) { pen(g, `M${x - 8 + a * .3} ${y - 66} L${x - 8 + a} ${y - 112}`, 4.6); pen(g, `M${x - 8 + a * .3} ${y - 66} L${x - 8 + a} ${y - 112}`, 2.2, '#f0d0a0'); sh(g, el(x - 8 + a, y - 114, 3.6, 7), c, 1.5); } sh(g, `M${x - 20} ${y - 86} H${x + 4} L${x + 2} ${y - 60} H${x - 18} Z`, '#a8d8ec', 2.4); sh(g, el(x + 18, y - 62, 11, 5), '#fff4dc', 1.8); for (const [a, c] of [[12, '#e8486c'], [18, '#3a78d0'], [24, '#ffcf3c']]) dot(g, x + a, y - 63, 2.2, c); for (const [a, b, c] of [[-60, 6, '#e8486c'], [-84, 14, '#3a78d0'], [-104, 4, '#ffcf3c'], [-40, 18, '#ff9ac0']]) fill(g, el(x + a, y + b, 7, 2.6), c); }
  booth(g);
}
/* the booth itself, all but the curtain, the bulbs and the strip in its window */
function booth(g) {
  const { x, y, w, h } = L.booth, D = L.door, W = L.disp, b = y + h, r = rnd(5), px = D.x + D.w + 14, pw = x + w - 12 - px;
  fill(g, el(x + w / 2 + 10, b + 2, w * .6, 18), 'rgba(50,20,50,.32)'); sh(g, box(x - 8, b - 20, w + 16, 22, .5, 1), '#5a3a5c', 3);
  const p = P(box(x, y + 40, w, h - 58, .6, 2)); fill(g, p, '#ffeccb'); inside(g, p, () => { for (let i = 0; i < 46; i++) { g.globalAlpha = .2; pen(g, `M${x + r() * w} ${y + 50 + r() * h} q4 40 -3 ${60 + r() * 60}`, 6 + r() * 14, ['#fff8e8', '#ffd0a0', '#f8dcb8'][i % 3]); } g.globalAlpha = 1; for (const [a, c, q] of [[0, '#ff7a5c', 15], [18, '#ffc24a', 11], [32, '#3fa8a8', 9]]) { fill(g, box(x - 4, b - 110 + a, w + 8, q, 0, 1), c); pen(g, `M${x} ${b - 110 + a} H${x + w} M${x} ${b - 110 + a + q} H${x + w}`, 1.4, 'rgba(74,36,64,.45)'); } g.fillStyle = 'rgba(190,90,90,.16)'; g.fillRect(x + w - 15, y, 15, h); g.fillRect(x, y + 60, w, 12); }); pen(g, p, 3.4);
  sh(g, box(x + 4, b - 46, w - 8, 24, .3, 3), '#e8bc64', 2.6); pen(g, `M${x + 10} ${b - 40} H${x + w - 10}`, 3, '#fff0b8'); for (let a = x + 15; a < x + w - 8; a += 20) sh(g, el(a, b - 33, 2.6, 2.6), '#a8743c', 1.2);
  /* the sign, scalloped, with its row of bulbs */
  const n = 6, c = w + 36; let d = `M${x - 18} ${y + 46} V${y + 8}`; for (let i = 0; i < n; i++) d += ` Q${x - 18 + c * (i + .5) / n} ${y - 20 - Math.sin((i + .5) / n * Math.PI) * 26} ${x - 18 + c * (i + 1) / n} ${y + 8 - Math.sin((i + 1) / n * Math.PI) * 12 * (i < n - 1)}`; d += ` V${y + 46} Z`; sh(g, d, '#e0384c', 3.4); sh(g, box(x - 6, y + 2, w + 12, 32, 1, 4), '#4a1c34', 2.8); g.font = `italic 700 ${Math.min(30, w * .105)}px ${DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,170,90,.35)'; g.fillText('PHOTOS', x + w / 2 + 2, y + 21); g.fillStyle = '#ffe9a0'; g.fillText('PHOTOS', x + w / 2, y + 19); for (const q of [-1, 1]) sh(g, heart(x + w / 2 + q * w * .36, y + 18, 6.5), '#ff8ab0', 1.6);
  /* the doorway: warm light, a stool */
  const o = P(box(D.x, D.y, D.w, D.h, 0, 1)); fill(g, o, '#7a2c4c'); inside(g, o, () => { glow(g, D.x + D.w / 2, D.y + D.h * .45, D.w * .95, 'rgba(255,214,150,.9)', .8); for (let i = 1; i < 6; i++) pen(g, `M${D.x + D.w * i / 6} ${D.y} V${D.y + D.h}`, 2, 'rgba(74,20,50,.3)'); const X0 = D.x + D.w / 2, Y0 = D.y + D.h - 78; pen(g, `M${X0} ${Y0} V${D.y + D.h}`, 13); pen(g, `M${X0} ${Y0} V${D.y + D.h}`, 7, '#d8dce6'); sh(g, el(X0, D.y + D.h - 4, 30, 8), '#d8dce6', 2.4); sh(g, `M${X0 - 38} ${Y0} v10 q38 14 76 0 v-10 Z`, '#c8304c', 2.6); sh(g, el(X0, Y0, 38, 11), '#ff6a7a', 2.6); }); pen(g, o, 3.4);
  sh(g, el(D.x + D.w / 2, b + 20, D.w * .66, 13), '#c8304c', 2.8); pen(g, el(D.x + D.w / 2, b + 19, D.w * .52, 8.5), 2.4, '#ffd86c');
  /* the side with the lens, the newest strip, the coin box and the slot they drop from */
  const m = px + pw / 2; sh(g, el(m, D.y + 22, 19, 19), '#5a3a5c', 2.8); sh(g, el(m, D.y + 22, 12, 12), '#7ab8d8', 2.2); dot(g, m - 4, D.y + 18, 3.6, '#fff'); sh(g, box(W.x - 8, W.y - 8, W.w + 16, W.h + 16, .5, 5), '#5a3a5c', 2.8);
  const cy = W.y + W.h + 20; sh(g, box(m - 17, cy, 34, 32, .5, 6), '#e8bc64', 2.4); pen(g, `M${m} ${cy + 7} V${cy + 24}`, 5); dot(g, m + 10, cy + 8, 3, '#ff6a5c'); const sy = b - 140 + (L.wide ? 0 : 4); sh(g, box(px + 4, sy, pw - 8, 17, .5, 7), '#4a1c34', 2.6);
}
const TARGETS = () => [...ITEMS.map((s, i) => i), ...(last ? ['mine'] : []), 'booth'];
const isHot = k => hover === k || (focus >= 0 && TARGETS()[focus] === k), halo = (g, x, y, q) => glow(g, x, y, q, 'rgba(255,240,170,.95)', .8);
function drawWall(g, t) {
  const on = G.RM ? 0 : 1, B = L.booth, D = L.door, W = L.disp, u = walk ? clamp(walk.u, 0, 1) : 0, open = sm(clamp((u - .3) / .4, 0, 1)); V.on(g); V.lay(g, 'room', [-1150, -1000, 2300, 2000], room);
  /* lamps down from the ceiling */ for (const x of L.lamps) { const y = L.lampY, q = Math.sin(t * .8 + x) * 3 * on; if (V.top > y - 20) continue; pen(g, `M${x} ${V.top - 10} L${x + q} ${y - 26}`, 4); glow(g, x + q, y + 12, 120, 'rgba(255,232,150,.7)', .6); sh(g, `M${x + q - 40} ${y + 6} Q${x + q - 34} ${y - 28} ${x + q} ${y - 32} Q${x + q + 34} ${y - 28} ${x + q + 40} ${y + 6} Z`, '#ff8a5c', 3); sh(g, el(x + q, y + 7, 40, 7), '#fff0b0', 2.2); }
  /* bulbs round the sign, one after another, and a neon arrow to the door */
  for (let i = 0, n = Math.floor((B.w + 26) / 24); i < n; i++) { const x = B.x - 10 + (B.w + 20) * i / (n - 1), q = on ? .5 + .5 * Math.sin(t * 4 - i * .9) : 1; if (q > .3) glow(g, x, B.y + 41, 18, 'rgba(255,220,120,.9)', q * .8); sh(g, el(x, B.y + 41, 5, 5), q > .5 ? '#fff4b8' : '#ffc86a', 1.8); }
  { const [x, y] = L.arrow, run = on ? Math.floor(t * 3) % 4 : 3, d = `M${x - 46} ${y - 18} Q${x - 6} ${y - 34} ${x + 26} ${y + 2} M${x + 30} ${y - 24} L${x + 28} ${y + 4} L${x + 1} ${y + 1}`; glow(g, x - 6, y - 8, 70, 'rgba(255,130,180,.8)', on ? .6 + .15 * Math.sin(t * 5) : .7); pen(g, d, 11); pen(g, d, 7, '#ff6aa0'); pen(g, d, 2.6, '#fff0f4'); for (let i = 0; i < 3; i++) sh(g, el(x - 42 + i * 19, y + 16 + i * 4, 4.6, 4.6), i <= run ? '#ffe67a' : '#a85a7c', 1.8); }
  /* the curtain, drawn aside for them */
  if (isHot('booth')) halo(g, D.x + D.w / 2, D.y + D.h * .5, D.h * .72);
  g.save(); g.beginPath(); g.rect(D.x, D.y, D.w, D.h); g.clip(); { const n = 7, cw = D.w * (1 - open * .72) / n, len = D.h * .72; for (let i = 0; i < n; i++) { const x = D.x + i * cw, sw = Math.sin(t * 1.4 + i * .8) * 3 * on + open * 6, h = len + (i % 2) * 5; sh(g, `M${x} ${D.y - 6} H${x + cw + 1} Q${x + cw + 3 + sw * .4} ${D.y + h * .6} ${x + cw + 1 + sw} ${D.y + h} Q${x + cw * .5 + sw} ${D.y + h + 9} ${x + sw} ${D.y + h} Q${x + sw * .4 - 2} ${D.y + h * .6} ${x} ${D.y - 6} Z`, i % 2 ? '#d8344c' : '#ee5464', 2.4); pen(g, `M${x + cw * .3} ${D.y + 8} Q${x + cw * .25 + sw * .4} ${D.y + h * .6} ${x + cw * .3 + sw} ${D.y + h - 14}`, 2.4, 'rgba(255,190,180,.7)'); } } g.restore();
  pen(g, `M${D.x - 4} ${D.y + 2} H${D.x + D.w + 4}`, 9); pen(g, `M${D.x - 4} ${D.y + 2} H${D.x + D.w + 4}`, 5, '#d8dce6'); if (isHot('booth')) pen(g, box(D.x - 3, D.y - 3, D.w + 6, D.h + 6, 0, 1), 5, '#ffe67a');
  /* the newest strip she made, in the window on the booth */
  if (isHot('mine')) halo(g, W.x + W.w / 2, W.y + W.h / 2, W.h * .8); if (SPR.mine) g.drawImage(SPR.mine, W.x, W.y, W.w, W.h); else { g.fillStyle = '#fffaf0'; g.fillRect(W.x, W.y, W.w, W.h); const d = dims(W.w / 1.14); for (let i = 0; i < 4; i++) { const a = W.x + d.m, b = W.y + d.m + i * (d.fh + d.gap), q = W.w - 2 * d.m; g.fillStyle = ['#a8d4f0', '#ffc4d4', '#ffe690', '#c8ecc8'][i]; g.fillRect(a, b, q, d.fh); fill(g, heart(a + q / 2, b + d.fh * .5, d.fh * .2), '#fff'); } } pen(g, box(W.x, W.y, W.w, W.h, 0, 1), 2);
  /* the painting on the easel */
  const E = L.easel, hot = isHot(MET), up = hot ? 4 : 0; if (hot) halo(g, E.x + E.w / 2, E.y + E.h / 2, E.w * .8); sh(g, box(E.x - 8, E.y - 8 - up, E.w + 16, E.h + 16, .5, 1), '#fffaf0', 3); if (img.met.ok) g.drawImage(img.met, E.x, E.y - up, E.w, E.h); pen(g, box(E.x, E.y - up, E.w, E.h, 0, 1), 1.8);
  /* the strips, pegged to the line */
  for (let i = 0; i < MET; i++) { const s = ITEMS[i], q = stripRect(i), hot = isHot(i); g.save(); g.translate(q.cx, q.y - 7); g.rotate((Math.sin(t * .9 + i * 1.7) * .02 + (hot ? Math.sin(t * 7) * .03 : 0)) * on + s.rot); if (hot) { halo(g, 0, q.h / 2, q.h * .7); g.scale(1.06, 1.06); }
    g.fillStyle = 'rgba(30,40,70,.28)'; g.fillRect(-q.w / 2 + 5, 14, q.w, q.h); g.fillStyle = '#fff8ea'; g.fillRect(-q.w / 2, 7, q.w, q.h); if (img[s.id].ok) g.drawImage(img[s.id], -q.w / 2, 7, q.w, q.h); pen(g, box(-q.w / 2, 7, q.w, q.h, 0, 1), 2.2); sh(g, box(-5, -9, 10, 26, .4, i + 1), ['#ffb05c', '#ff8ab0', '#8ad0c8'][i % 3], 2); pen(g, 'M-5 4 H5', 1.6); g.restore(); }
  /* a regular, waiting for a turn */ X.guest({ sheet: V.sheet }, g, 'pigeon', 'bow', ...L.bird, .42, 0, -1, Math.sin(t * .7) * .06);
  /* the two of them, on their way in */
  const k = sm(u), ph = u * 13, at = D.x + D.w / 2; g.globalAlpha = walk ? clamp((1 - u) * 4, 0, 1) : 1; for (const [who, x, y, p] of [['f', L.girls[0], L.girls[2], 1.4], ['j', L.girls[1], L.girls[2] + 8, 0]]) { const a = lerp(x, at + (who === 'j' ? 14 : -14), k), b = lerp(y, B.y + B.h + 16, k), q = L.girls[3] * (1 - .08 * k); fill(g, el(a, b, 52, 9), 'rgba(50,20,50,.26)'); G.figure(g, a, b, who, { dir: 1, sc: q, walk: walk ? 1 : 0, phase: ph + p, outfit: 'coat' }); } g.globalAlpha = 1;
}
function drawInside(g, w, h) {
  const n = Math.ceil(w / 40); fill(g, box(-4, -4, w + 8, h + 8, 0, 1), '#c8304c'); for (let i = 0; i < n; i++) { const x = i * 40; sh(g, `M${x} -4 C${x + 5} ${h * .3} ${x - 4} ${h * .7} ${x + 2} ${h + 4} H${x + 42} C${x + 36} ${h * .7} ${x + 45} ${h * .3} ${x + 40} -4 Z`, i % 2 ? '#c42e4a' : '#d8445a', 2); pen(g, `M${x + 12} 0 C${x + 16} ${h * .3} ${x + 8} ${h * .7} ${x + 13} ${h}`, 3, 'rgba(255,170,160,.45)'); pen(g, `M${x + 31} 0 C${x + 35} ${h * .3} ${x + 28} ${h * .7} ${x + 33} ${h}`, 5, 'rgba(110,16,50,.28)'); }
}

/* ------------------------------------------------------------------ drawing a frame */
function frame(dt) {
  if (!L || !SPR) return; const t = G.time, g = cx; update(dt);
  if (mode === 'wall') drawWall(g, t); else { g.setTransform(S * G.DPR, 0, 0, S * G.DPR, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; drawIn(g, t); }
  if (flash > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,252,240,${Math.min(1, flash) * (G.RM ? .5 : .96)})`; g.fillRect(0, 0, cv.width, cv.height); }
  G.paper(g, .32);
}
function drawIn(g, t) {
  g.drawImage(SPR.inside, 0, 0, VW, VH); const I = L.in;
  if (mode === 'print' || mode === 'done') {
    /* the strip drops out of the slot */
    const real = pr.real ? img[pr.real.id] : null, sp = real || pr.spr, sh = Math.min(VH - 150, 560), sw = sh * (pr.real ? pr.real.a : sp.uw / sp.uh), x = VW / 2 - sw / 2, top = 74, k = mode === 'done' ? 1 : sm(clamp(pr.u, 0, 1)), jig = mode === 'print' && !G.RM ? Math.sin(t * 40) * .8 : 0;
    g.save(); g.beginPath(); g.rect(0, top, VW, VH); g.clip(); g.fillStyle = 'rgba(14,6,10,.35)'; g.fillRect(x + 6, top - sh + k * (sh + 16) + 6, sw, sh); if (real && !real.ok) { g.fillStyle = '#f4f1e8'; g.fillRect(x + jig, top - sh + k * (sh + 16), sw, sh); } else g.drawImage(sp, x + jig, top - sh + k * (sh + 16), sw, sh);
    if (k < 1) { g.fillStyle = `rgba(251,250,245,${(1 - k) * .9})`; g.fillRect(x + jig, top - sh + k * (sh + 16), sw, sh); } g.restore();
    g.fillStyle = '#17141c'; rr(g, x - 22, top - 16, sw + 44, 18, 8); g.fill(); g.fillStyle = '#3a3440'; rr(g, x - 14, top - 4, sw + 28, 4, 2); g.fill(); return;
  }
  /* the screen */
  g.fillStyle = 'rgba(14,6,10,.4)'; rr(g, I.x - 10, I.y - 8, I.w + 28, I.h + 30, 16); g.fill(); g.fillStyle = '#1c1a22'; rr(g, I.x - 13, I.y - 13, I.w + 26, I.h + 26, 15); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.2; g.stroke();
  g.save(); g.translate(I.x, I.y); if (mode === 'play') withLook(reelLook(pl.reel), () => shot(g, I.w, I.h, reelSet(pl.reel, pl.n), pl.pose, t, true)); else shot(g, I.w, I.h, st, sel, t, true); g.restore();
  /* the lens and its light */
  const lx = I.x + I.w / 2, lyy = I.y - 30; g.fillStyle = '#17141c'; g.beginPath(); g.arc(lx, lyy, 11, 0, TAU); g.fill(); g.fillStyle = '#3d5a78'; g.beginPath(); g.arc(lx, lyy, 6.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(lx - 2, lyy - 2, 2, 0, TAU); g.fill();
  const hold = mode === 'play' && pl.ph === 'hold', lit = (cd && (cd.t % .7) < .4) || (hold && (pl.u % .42) < .24); g.fillStyle = lit ? '#ff5a4a' : '#5a1a1a'; g.beginPath(); g.arc(lx + 24, lyy, 4, 0, TAU); g.fill(); if (lit) { g.globalCompositeOperation = 'lighter'; glow(g, lx + 24, lyy, 16, 'rgba(255,90,70,.8)', .7); g.globalCompositeOperation = 'source-over'; }
  if (cd || hold) { const n = 3 - Math.min(2, Math.floor(cd ? cd.t / .7 : pl.u / .42)), k = cd ? (cd.t % .7) / .7 : (pl.u % .42) / .42, sz = I.h * .5 * (G.RM ? 1 : 1.18 - .18 * sm(Math.min(1, k * 3))); g.globalAlpha = 1 - Math.max(0, k - .7) / .3; g.font = `600 ${sz}px ${DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(20,16,30,.45)'; g.fillText(n, I.x + I.w / 2 + 3, I.y + I.h / 2 + 4); g.fillStyle = '#fffaf0'; g.fillText(n, I.x + I.w / 2, I.y + I.h / 2); g.globalAlpha = 1; }
  /* the four frames of this strip, filling up */
  const tn = mode === 'play' ? pl.reel.frames.length : 4, nx = mode === 'play' ? thumbs.length : shots.length, tx0 = I.x + (I.w - (tn * I.tw + (tn - 1) * I.tg)) / 2;
  for (let i = 0; i < tn; i++) { const x = tx0 + i * (I.tw + I.tg), y = I.ty; g.fillStyle = '#fbfaf5'; rr(g, x - 3, y - 3, I.tw + 6, I.tH + 6, 3); g.fill();
    if (thumbs[i]) g.drawImage(thumbs[i], x, y, I.tw, I.tH); else { g.fillStyle = i === nx ? '#3a2630' : '#2a1c24'; g.fillRect(x, y, I.tw, I.tH); g.fillStyle = i === nx ? '#ffe9a8' : 'rgba(255,255,255,.35)'; g.font = `800 ${I.tH * .42}px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x + I.tw / 2, y + I.tH / 2 + 1); } }
}

/* ------------------------------------------------------------------ taking the pictures */
const setStep = () => { $('psound').hidden = $('pleave').hidden = mode !== 'wall'; $('pstep').textContent = mode === 'wall' ? 'Tap a strip to watch it happen again, or step into the booth.' : mode === 'play' ? (pl.ph === 'hold' ? 'Hold still…' : `Photo ${pl.n + 1} of ${pl.reel.frames.length}`) : cd ? 'Hold still…' : mode === 'print' ? 'Printing…' : mode === 'done' ? (pr && pr.real ? 'And here it is.' : 'Your strip is ready.') : shots.length ? `Photo ${shots.length + 1} of 4. Pick the next pose.` : 'Pick a pose, then take the photo. Four make a strip.'; };
const whirr = () => { for (let i = 0; i < 6; i++) tone(180 + i * 14, .2, 'sawtooth', .018, .35 + i * .22); };
function play(i) {
  const it = ITEMS[i]; if (!REEL[it.id]) { openView(i); return; }
  pl = { i, it, reel: REEL[it.id], n: 0, ph: 'move', u: 0, beep: -1, from: START, pose: START }; shots = []; thumbs = []; cd = null; pr = null; walk = null; mode = 'play';
  $('pview').hidden = true; $('pout').hidden = true; $('pbar').hidden = true; $('ppanel').hidden = true; $('pwall').hidden = false; $('pskip').hidden = false; layout(); setStep();
}
function endPlay(now) { pr = { real: pl.it, u: now ? 2 : 0 }; $('pskip').hidden = true; if (now) { mode = 'done'; openView(pl.i); } else { mode = 'print'; whirr(); } setStep(); }
function update(dt) {
  flash = Math.max(0, flash - dt * 3.2);
  if (walk) { walk.u += dt / (G.RM ? .05 : .95); if (walk.u >= 1) { const k = walk.k; walk = null; if (k === 'booth') stepIn(); else play(k); } }
  if (mode === 'play') { const fr = pl.reel.frames; pl.u += dt;
    if (pl.ph === 'move') { const u = Math.min(1, pl.u / (G.RM ? .05 : pl.n ? 1.0 : 1.35)); pl.pose = mixPose(pl.from, fr[pl.n], u); if (u >= 1) { pl.pose = fr[pl.n]; pl.ph = 'hold'; pl.u = 0; pl.beep = -1; setStep(); } }
    else if (pl.ph === 'hold') { const b = Math.floor(pl.u / .42); if (b !== pl.beep && b < 3) { pl.beep = b; tone(660, .09, 'square', .035); } if (pl.u >= 1.26) { flash = 1.25; tone(1568, .05, 'square', .05); tone(220, .12, 'triangle', .07, .03); thumbs.push(reelThumb(pl.reel, pl.n)); pl.ph = 'flash'; pl.u = 0; setStep(); } }
    else if (pl.u >= .8) { pl.n++; if (pl.n >= fr.length) { pl.n = fr.length - 1; endPlay(false); } else { pl.from = fr[pl.n - 1]; pl.ph = 'move'; pl.u = 0; setStep(); } } }
  if (cd) { const was = Math.floor(cd.t / .7); cd.t += dt; const now = Math.floor(cd.t / .7); if (now !== was && now < 3) tone(660, .09, 'square', .035);
    if (cd.t >= 2.1) { cd = null; flash = 1.25; tone(1568, .05, 'square', .05); tone(220, .12, 'triangle', .07, .03); shots.push(sel); thumbs.push(mkThumb(sel));
      if (shots.length >= 4) { last = record(); keep(); mineSprite(); pr = { rec: last, u: 0, spr: outSprite(last) }; mode = 'print'; $('ppanel').hidden = true; $('pwall').hidden = true; whirr(); }
      else { const left = POSES.filter(p => !shots.includes(p.id)), at = POSES.findIndex(p => p.id === sel); sel = (left.find(p => POSES.indexOf(p) > at) || left[0] || POSES[0]).id; }
      render(); setStep(); } }
  if (mode === 'print') { pr.u += dt / (G.RM ? .3 : 1.9); if (pr.u >= 1.25) { mode = 'done'; if (pr.real) openView(pl.i); else { showOut(); tone(784, .14, 'sine', .06); tone(1175, .3, 'sine', .05, .1); } setStep(); } }
}
function snap() { if (mode !== 'in' || cd || shots.length >= 4) return; cd = { t: 0 }; tone(660, .09, 'square', .035); render(); setStep(); }
function showOut() {
  const c = stripCanvas(pr.rec, 600), im = $('poutimg'), slot = $('poutslot'); slot.querySelectorAll('canvas').forEach(n => n.remove()); im.hidden = false;
  im.onerror = () => { im.hidden = true; slot.append(c); }; try { im.src = c.toDataURL('image/jpeg', .93); } catch (e) { im.onerror(); }
  $('pout').hidden = false; $('pmore').focus();
}
function restart() { shots = []; thumbs = []; cd = null; pr = null; pl = null; walk = null; sel = POSES[0].id; mode = 'in'; $('pout').hidden = true; $('ppanel').hidden = false; $('pwall').hidden = false; $('pskip').hidden = true; $('pbar').hidden = true; layout(); render(); setStep(); }
function toWall() { cd = null; pr = null; pl = null; walk = null; shots = []; thumbs = []; mode = 'wall'; $('pview').hidden = true; $('pout').hidden = true; $('ppanel').hidden = true; $('pwall').hidden = true; $('pskip').hidden = true; $('pbar').hidden = false; hover = null; focus = -1; layout(); setStep(); }

/* the panel: poses, what they wear, and the film */
const TABS = { pose: [['pose', 'Strike a pose']], look: [['jout', 'You'], ['fout', 'Me'], ['fsh', 'My sunglasses']], film: [['film', 'Film'], ['edge', 'Strip'], ['bg', 'Backdrop']] };
function render() {
  const body = $('pbody'); body.textContent = '';
  for (const [key, title] of TABS[tab]) {
    const h = document.createElement('h3'); h.textContent = title; body.append(h); const row = document.createElement('div'); row.className = 'chips';
    const list = key === 'pose' ? POSES : key === 'jout' ? G.wardrobe.outfit.filter(o => o.c) : OPTS[key], cur = key === 'pose' ? sel : key === 'jout' ? jOut().id : st[key];
    for (const o of list) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', cur === o.id); const sw = o.sw || (o.c && o.c.top); if (sw) { const d = document.createElement('span'); d.className = 'sw'; d.style.background = sw; b.append(d); } b.append(o.name);
      b.addEventListener('click', () => { if (cd) return; if (key === 'pose') sel = o.id; else if (key === 'jout') G.setLook('outfit', o.id); else { st[key] = o.id; keep(); } if (key !== 'pose') thumbs = shots.map(mkThumb); tone(784, .08, 'sine', .05); render(); }); row.append(b); }
    body.append(row);
  }
  if (tab === 'look') { const p = document.createElement('p'); p.className = 'soft'; p.textContent = 'Hair and make-up are in the wardrobe, on the map.'; body.append(p); }
  for (const b of document.querySelectorAll('#ptabs button')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  const sn = $('psnap'); sn.textContent = cd ? 'Smile…' : `Take photo ${Math.min(4, shots.length + 1)} of 4`; sn.disabled = !!cd || shots.length >= 4; $('pagain').hidden = !shots.length || !!cd;
}

/* looking closer at a real strip */
function openView(i) { view = i; const im = $('pimg'), it = ITEMS[i]; im.src = `media/pb_${it.id}.jpg`; im.alt = it.id === 'met' ? 'The watercolour portrait of the two of us, painted at the Met' : 'Our real photo booth strip'; $('pwatch').hidden = !REEL[it.id]; $('pview').hidden = false; $('pclose').focus(); tone(784, .16, 'sine', .06); tone(1175, .3, 'sine', .04, .08); }
function closeView() { $('pview').hidden = true; $('pimg').removeAttribute('src'); view = -1; if (mode !== 'wall' && active) toWall(); }
function openMine() { pr = { rec: last, u: 1, spr: outSprite(last) }; showOut(); }

/* ------------------------------------------------------------------ input and wiring */
const within = (q, x, y, pad = 4) => x > q.x - pad && x < q.x + q.w + pad && y > q.y - pad && y < q.y + q.h + pad;
function pick(x, y) { for (let i = 0; i < MET; i++) if (within(stripRect(i), x, y, 2)) return i; if (within(L.easel, x, y, 8)) return MET; if (last && within(L.disp, x, y, 6)) return 'mine'; if (within(L.booth, x, y, 0)) return 'booth'; return null; }
function act(k) { if (k == null || walk) return; if (k === 'mine') openMine(); else if (k === MET) openView(k); else { walk = { k, u: 0 }; hover = null; focus = -1; tone(523, .1, 'sine', .06); tone(784, .18, 'sine', .05, .1); } }
function stepIn() { restart(); }
const busy = () => !active || !$('pview').hidden || !$('pout').hidden;
cv.addEventListener('pointerdown', e => { if (busy() || !L) return; const [x, y] = V.at(e); if (mode === 'wall') act(pick(x, y)); });
cv.addEventListener('pointermove', e => { if (busy() || !L || mode !== 'wall' || e.pointerType !== 'mouse') return; const [x, y] = V.at(e), k = pick(x, y); if (k !== hover) { hover = k; focus = -1; } cv.style.cursor = k == null ? '' : 'pointer'; });
addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey) return;
  if (!$('pview').hidden) { if (e.key === 'Escape') closeView(); return; }
  if (!$('pout').hidden || mode !== 'wall' || (e.target && e.target.tagName === 'BUTTON')) return; const T = TARGETS();
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { focus = (focus + 1) % T.length; hover = null; e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { focus = (focus + T.length - 1) % T.length; hover = null; e.preventDefault(); }
  else if ((e.key === 'Enter' || e.key === ' ') && focus >= 0) { e.preventDefault(); act(T[focus]); }
});
for (const b of document.querySelectorAll('#ptabs button')) b.addEventListener('click', () => { tab = b.dataset.tab; render(); });
$('psnap').addEventListener('click', snap); $('pagain').addEventListener('click', restart);
$('pgo').addEventListener('click', () => act('booth')); $('pwall').addEventListener('click', toWall);
$('pmore').addEventListener('click', restart); $('pback').addEventListener('click', toWall);
$('pclose').addEventListener('click', closeView); $('pview').addEventListener('click', e => { if (e.target === $('pview')) closeView(); });
$('pwatch').addEventListener('click', () => { const i = view; $('pview').hidden = true; $('pimg').removeAttribute('src'); view = -1; play(i); }); $('pskip').addEventListener('click', () => { if (mode === 'play') endPlay(true); });
$('pleave').addEventListener('click', () => G.go('map'));
const soundLabel = () => { $('psound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('psound').setAttribute('aria-pressed', G.sound); };
$('psound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });

G.scenes.booth = {
  frame, resize: layout,
  enter() { active = true; $('pui').hidden = false; soundLabel(); toWall(); if (document.fonts && document.fonts.load) { document.fonts.load(`italic 600 20px Fraunces`).then(() => { if (active) { V.forget('room'); layout(); } }).catch(() => { /* the fallback serif is fine */ }); document.fonts.load('700 14px Nunito'); } },
  leave() { active = false; cd = null; walk = null; closeView(); $('pout').hidden = true; $('pui').hidden = true; V.clear(); },
  debug: { V, act: k => act(k), toWall: () => toWall(), play, get pl() { return pl; }, MET, POSES, ITEMS, REEL, reelSet, reelLook, withLook, mixPose, START, st, shot, snap, stepIn, get L() { return L; }, get mode() { return mode; }, get shots() { return shots; }, get last() { return last; }, stripRect, set sel(v) { sel = v; render(); } }
};
})();
