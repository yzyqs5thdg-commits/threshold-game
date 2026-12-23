/* The music: a small jazz band in the page, and a tune of its own for every place. Nothing here is a recording or a copy of a
   song. Each place has a style (swing, a jazz waltz, a ballad, bossa nova, stride, a funky vamp, calypso, a bolero, a dreamy
   one for under the sea), a key, a tempo and a line-up, and its melody is written by the page from the place's name, so it is
   the same tune every visit and a different one everywhere else. The head is played, then a chorus of something like a solo,
   then the head again. It follows the Sound button, keeps quiet while a clip with sound is playing, and fades between places.
   The instruments are made from oscillators and noise: an upright bass, brushes and a ride cymbal, an electric piano, a
   vibraphone, a piano, a nylon guitar, an organ, a steel pan, a celesta, a muted trumpet, a clarinet, a flute and a tenor. */
(() => {
'use strict';
const G = window.G; if (!G) return;

/* ------------------------------------------------------------------ what each place plays */
const TUNES = {
  road: { style: 'swing', key: 10, bpm: 116, lead: 'clarinet', comp: 'piano' },
  map: { style: 'swing', key: 5, bpm: 128, lead: 'vibes', comp: 'rhodes' },
  frontdoor: { style: 'waltz', key: 3, bpm: 144, lead: 'vibes', comp: 'piano' },
  flat: { style: 'ballad', key: 7, bpm: 84, lead: 'piano', comp: 'rhodes', swing: true },
  kitchen: { style: 'stride', key: 0, bpm: 152, lead: 'piano', comp: 'piano' },
  chai: { style: 'bossa', key: 2, minor: true, bpm: 126, lead: 'flute', comp: 'guitar' },
  cake: { style: 'stride', key: 7, bpm: 168, lead: 'celesta', comp: 'piano' },
  booth: { style: 'funk', key: 4, minor: true, bpm: 100, lead: 'vibes', comp: 'organ' },
  bar: { style: 'swing', form: 'blues', key: 1, bpm: 104, lead: 'trumpet', comp: 'piano' },
  jail: { style: 'swing', form: 'blues', key: 0, minor: true, bpm: 88, lead: 'clarinet', comp: 'piano' },
  sneak: { style: 'swing', key: 7, minor: true, bpm: 184, lead: 'trumpet', comp: 'vibes' },
  tarot: { style: 'waltz', key: 9, minor: true, bpm: 126, lead: 'vibes', comp: 'rhodes' },
  rooftop: { style: 'ballad', key: 8, bpm: 66, lead: 'sax', comp: 'rhodes' },
  garden: { style: 'waltz', key: 5, bpm: 156, lead: 'flute', comp: 'guitar' },
  park: { style: 'swing', key: 5, bpm: 132, lead: 'flute', comp: 'guitar' },
  sled: { style: 'waltz', key: 7, bpm: 150, lead: 'vibes', comp: 'piano' },
  lake: { style: 'waltz', key: 2, bpm: 112, lead: 'clarinet', comp: 'guitar' },
  un: { style: 'swing', key: 8, bpm: 124, lead: 'piano', comp: 'rhodes' },
  medal: { style: 'swing', key: 0, bpm: 172, lead: 'trumpet', comp: 'piano' },
  ring: { style: 'funk', key: 9, minor: true, bpm: 112, lead: 'trumpet', comp: 'organ' },
  city: { style: 'swing', key: 3, bpm: 200, lead: 'vibes', comp: 'piano' },
  table: { style: 'bossa', key: 7, bpm: 132, lead: 'clarinet', comp: 'guitar' },
  dumplings: { style: 'swing', key: 9, bpm: 118, lead: 'vibes', comp: 'guitar', pent: true },
  bahamas: { style: 'calypso', key: 0, bpm: 118, lead: 'pan', comp: 'guitar' },
  mexico: { style: 'latin', key: 2, minor: true, bpm: 96, lead: 'trumpet', comp: 'guitar' },
  maggi: { style: 'waltz', key: 5, bpm: 100, lead: 'piano', comp: 'piano', wet: .42 },
  /* the three records in the listening room: a slow one with the room full of echo, a waltz at closing time, a drive after dark */
  rec1: { style: 'haze', key: 3, bpm: 66, lead: 'echo', comp: 'echo', wet: .7, A: '0:maj7 | 0:maj7 | 4:m7 | 4:m7 | 5:maj7 | 5:maj7 | 5:m6 | 0:maj7', B: '9:m7 | 5:maj7 | 0:maj7 | 7:sus | 9:m7 | 5:maj7 | 2:m7 | 7:sus' },
  rec2: { style: 'saloon', key: 7, bpm: 156, lead: 'harp', comp: 'piano', wet: .26, A: '0:6 | 9:m7 | 2:m7 | 7:7 | 0:6 | 4:7 | 9:m7 | 7:7', B: '5:maj7 | 5:m6 | 4:m7 | 9:7 | 2:7 | 2:7 | 7:sus | 7:7' },
  rec3: { style: 'desert', key: 4, minor: true, bpm: 74, lead: 'twang', comp: 'twelve', wet: .4, A: '0:m7 | 10:7 | 8:maj7 | 7:7 | 0:m7 | 3:maj7 | 5:m7 | 7:7b9', B: '8:maj7 | 10:7 | 0:m7 | 0:m7 | 8:maj7 | 5:m7 | 7:7 | 7:7b9' },
  winter: { style: 'swing', key: 8, bpm: 108, lead: 'celesta', comp: 'rhodes', wet: .34 },
  balloon: { style: 'dream', key: 9, bpm: 84, lead: 'celesta', comp: 'vibes', wet: .5 },
  dream: { style: 'waltz', key: 1, bpm: 138, lead: 'celesta', comp: 'piano', wet: .4 },
  globes: { style: 'waltz', key: 0, bpm: 96, lead: 'celesta', comp: 'celesta', wet: .4 },
  reef: { style: 'dream', key: 4, bpm: 70, lead: 'vibes', comp: 'vibes', wet: .55 },
  puntacana: { style: 'calypso', key: 5, bpm: 126, lead: 'pan', comp: 'piano' },
  wardrobe: { style: 'funk', key: 3, bpm: 108, lead: 'vibes', comp: 'rhodes' },
  walk: { style: 'swing', key: 4, bpm: 112, lead: 'vibes', comp: 'guitar' },
  walk_b: { style: 'swing', key: 8, bpm: 126, lead: 'trumpet', comp: 'piano' },
  walk_a: { style: 'bossa', key: 3, bpm: 120, lead: 'flute', comp: 'guitar' },
  walk_r: { style: 'ballad', key: 1, bpm: 70, lead: 'sax', comp: 'rhodes' },
  lib: { style: 'ballad', key: 5, bpm: 62, lead: 'celesta', comp: 'rhodes' },
  lib_u: { style: 'bossa', key: 10, bpm: 104, lead: 'vibes', comp: 'guitar' },
  lib_q: { style: 'waltz', key: 0, bpm: 138, lead: 'vibes', comp: 'piano' },
  lib_p: { style: 'stride', key: 8, bpm: 132, lead: 'clarinet', comp: 'piano' } };

/* ------------------------------------------------------------------ harmony */
const QUAL = { maj7: [0, 4, 7, 11, 14], maj9: [0, 4, 7, 11, 14], 6: [0, 4, 7, 9, 14], m7: [0, 3, 7, 10, 14], m9: [0, 3, 7, 10, 14], m6: [0, 3, 7, 9, 14], 7: [0, 4, 7, 10, 14], 9: [0, 4, 7, 10, 14],
  '7b9': [0, 4, 7, 10, 13], '7#5': [0, 4, 8, 10, 14], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], sus: [0, 5, 7, 10, 14] };
const VOICE = { maj7: [4, 11, 14, 7], maj9: [4, 11, 14, 7], 6: [4, 9, 14, 7], m7: [3, 10, 14, 7], m9: [3, 10, 14, 7], m6: [3, 9, 14, 7], 7: [4, 10, 14, 9], 9: [4, 10, 14, 7],
  '7b9': [4, 10, 13, 7], '7#5': [4, 8, 10, 14], m7b5: [3, 6, 10, 0], dim7: [0, 3, 6, 9], sus: [5, 10, 14, 7] };
const PROG = {
  A: ['0:maj7 | 9:m7 | 2:m7 | 7:7 | 4:m7 9:7 | 2:m7 7:7 | 0:6 | 2:m7 7:7', '0:maj7 | 0:7 | 5:maj7 | 5:m7 10:7 | 4:m7 | 9:7 | 2:m7 7:7 | 0:6',
    '2:m7 | 7:7 | 0:maj7 | 0:maj7 | 2:m7 | 7:7 | 0:6 | 9:7b9', '0:maj7 1:dim7 | 2:m7 3:dim7 | 4:m7 | 9:7 | 2:m7 | 7:7 | 0:maj7 9:m7 | 2:m7 7:7',
    '0:6 9:m7 | 2:m7 7:7 | 0:6 9:m7 | 2:m7 7:7 | 0:7 | 5:maj7 | 5:m6 | 2:m7 7:7'],
  B: ['5:maj7 | 5:maj7 | 4:m7 | 9:7 | 2:m7 | 2:m7 | 7:7 | 7:7#5', '4:7 | 4:7 | 9:7 | 9:7 | 2:7 | 2:7 | 7:7 | 7:7', '7:m7 0:7 | 5:maj7 | 10:m7 3:7 | 8:maj7 | 2:m7 | 7:7 | 0:maj7 | 2:m7 7:7'],
  mA: ['0:m9 | 0:m6 | 5:m7 | 10:7 | 3:maj7 | 8:maj7 | 2:m7b5 | 7:7b9', '0:m7 | 5:m7 | 2:m7b5 7:7b9 | 0:m7 | 8:7 | 7:7b9 | 0:m6 | 2:m7b5 7:7b9', '0:m9 | 8:7 | 0:m9 | 8:7 | 5:m7 | 7:7b9 | 0:m6 | 7:7#5'],
  mB: ['5:m7 10:7 | 3:maj7 | 8:maj7 | 2:m7b5 | 7:7b9 | 0:m7 | 5:m7 | 7:7b9', '8:maj7 | 8:maj7 | 3:maj7 | 3:maj7 | 2:m7b5 | 7:7b9 | 0:m6 | 7:7b9'],
  blues: ['0:7 | 5:7 | 0:7 | 0:7 | 5:7 | 5:7 | 0:7 | 9:7 | 2:m7 | 7:7 | 0:7 9:7 | 2:m7 7:7'],
  mblues: ['0:m7 | 0:m7 | 0:m7 | 0:m7 | 5:m7 | 5:m7 | 0:m7 | 0:m7 | 8:7 | 7:7b9 | 0:m6 | 7:7b9'],
  funkA: ['0:9 | 0:9 | 5:9 | 5:9 | 0:9 | 0:9 | 7:9 | 5:9'], funkB: ['5:maj7 | 4:m7 | 2:m7 | 7:sus | 5:maj7 | 4:m7 | 2:m7 | 7:9'],
  mfunkA: ['0:m9 | 0:m9 | 5:9 | 5:9 | 0:m9 | 0:m9 | 5:9 | 7:7#5'], mfunkB: ['8:maj7 | 8:maj7 | 10:9 | 10:9 | 0:m9 | 0:m9 | 7:7#5 | 7:7#5'],
  calyA: ['0:6 | 0:6 | 7:7 | 7:7 | 7:7 | 7:7 | 0:6 | 0:6'], calyB: ['5:6 | 5:6 | 0:6 | 9:7 | 2:m7 | 7:7 | 0:6 | 7:7'],
  dreamA: ['0:maj9 | 0:maj9 | 9:m9 | 9:m9 | 5:maj9 | 5:maj9 | 7:sus | 7:9'], dreamB: ['4:m9 | 9:m9 | 2:m9 | 7:sus | 5:maj9 | 4:m9 | 2:m9 | 7:sus'] };
const parse = s => s.split('|').map(b => b.trim().split(/\s+/).map(c => { const [d, q] = c.split(':'); return { d: +d, q }; }));
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PENT = [0, 2, 4, 7, 9];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12), mod = (a, n) => ((a % n) + n) % n;
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (R, a) => a[Math.floor(R() * a.length)];

/* ------------------------------------------------------------------ the instruments */
let AC = null, OUT = null, VERB = null, NOISE = null;
const gain = v => { const g = AC.createGain(); g.gain.value = v; return g; };
const osc = (type, f, t, end) => { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end); return o; };
const filt = (type, f, q) => { const b = AC.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; };
function adsr(p, t, a, v, dec, s, len, r) { p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a); if (dec) p.setTargetAtTime(v * s, t + a, dec / 3); const off = t + Math.max(len, a + .01); p.setTargetAtTime(0, off, r / 4); return off + r * 1.3 + .05; }
function vib(o, f, t, end, depth, rate, delay) { const l = osc('sine', rate || 5.4, t, end), g = gain(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * depth, t + (delay || .3)); l.connect(g); g.connect(o.frequency); }
function nz(ch, t, dur, type, f, q, v, a) { a = a || .001; const s = AC.createBufferSource(); s.buffer = NOISE; const b = filt(type, f, q), g = gain(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a, dur / 4); s.connect(b); b.connect(g); g.connect(ch); s.start(t, Math.random() * 1.5); s.stop(t + a + dur * 1.4 + .05); }
function ping(ch, t, type, f, f1, tc, v, len) { const g = gain(0); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t, tc); const o = osc(type, f, t, t + (len || tc * 6)); if (f1) o.frequency.setTargetAtTime(f1, t, .02); o.connect(g); g.connect(ch); }

const INST = {
  bass: { k: .95, lo: 31, hi: 52, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), lp = filt('lowpass', Math.min(f * 9, 2400), 1.2); lp.frequency.setTargetAtTime(f * 2.6, t, .08);
    const end = adsr(g.gain, t, .006, v, .5, .45, Math.min(d, 1.8), .09), b = gain(.8); osc('triangle', f, t, end).connect(lp); osc('sine', f, t, end).connect(b); b.connect(lp); lp.connect(g); g.connect(ch); ping(ch, t, 'sine', f * 2, 0, .015, v * .35, .08); } },
  rhodes: { k: .55, lo: 55, hi: 81, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .004, v, 1.6, .3, d, .3), c = osc('sine', f, t, end), mo = osc('sine', f, t, end), mg = gain(0);
    mg.gain.setValueAtTime(f * 1.3 * (.5 + v), t); mg.gain.setTargetAtTime(f * .16, t, .2); mo.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(ch); ping(ch, t, 'sine', f * 4.02, 0, .05, v * .1, .3); } },
  vibes: { k: .55, lo: 57, hi: 86, trem: [5.2, .24], play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .002, v, 2.4, 0, d + .3, .5); osc('sine', f, t, end).connect(g); g.connect(ch); ping(ch, t, 'sine', f * 4, 0, .12, v * .22, .7); ping(ch, t, 'sine', f * 9.9, 0, .03, v * .05, .2); } },
  piano: { k: .6, lo: 52, hi: 88, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), lp = filt('lowpass', f * 7, .5); lp.frequency.setTargetAtTime(f * 2.4, t, .3); const end = adsr(g.gain, t, .003, v, 1.4, .18, d, .18), s2 = gain(.35);
    osc('triangle', f, t, end).connect(lp); osc('sine', f * 2, t, end).connect(s2); s2.connect(lp); lp.connect(g); g.connect(ch); nz(ch, t, .02, 'lowpass', 2500, .5, v * .08); } },
  celesta: { k: .5, lo: 67, hi: 96, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .002, v, 1.1, 0, d, .3), b = gain(.3); osc('sine', f, t, end).connect(g); osc('sine', f * 4, t, end).connect(b); b.connect(g); g.connect(ch); } },
  guitar: { k: .62, lo: 48, hi: 79, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), lp = filt('lowpass', f * 5, .7); lp.frequency.setTargetAtTime(f * 1.8, t, .15); const end = adsr(g.gain, t, .002, v, .6, .12, d, .15), b = gain(.3);
    osc('triangle', f, t, end).connect(lp); osc('sine', f * 2, t, end).connect(b); b.connect(lp); lp.connect(g); g.connect(ch); } },
  organ: { k: .2, lo: 52, hi: 84, trem: [6.4, .16], play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .008, v, 0, 1, d, .06); for (const [h, w] of [[1, 1], [2, .7], [3, .45], [4, .3], [6, .12]]) { const b = gain(w); osc('sine', f * h, t, end).connect(b); b.connect(g); } g.connect(ch); ping(ch, t, 'sine', f * 3, 0, .01, v * .5, .05); } },
  pan: { k: .55, lo: 60, hi: 88, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .003, v, 1.1, 0, d + .1, .3), o = osc('sine', f * .985, t, end), b = gain(.45); o.frequency.setTargetAtTime(f, t, .01); o.connect(g);
    osc('sine', f * 2, t, end).connect(b); b.connect(g); g.connect(ch); ping(ch, t, 'sine', f * 3.02, 0, .08, v * .2, .4); } },
  trumpet: { k: 2.0, lo: 58, hi: 82, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .035, v, .3, .75, d, .07), o = osc('sawtooth', f, t, end), lp = filt('lowpass', 900, .8), bp = filt('bandpass', 1700, 1.6);
    lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(3400, t + .06); lp.frequency.setTargetAtTime(2200, t + .06, .2); vib(o, f, t, end, .007, 5.6, Math.min(.35, d)); o.connect(lp); lp.connect(bp); bp.connect(g); g.connect(ch); } },
  clarinet: { k: .55, lo: 52, hi: 81, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .04, v, .3, .85, d, .07), o = osc('square', f, t, end), lp = filt('lowpass', f * 3.2, .5); vib(o, f, t, end, .004, 5, .3); o.connect(lp); lp.connect(g); g.connect(ch); } },
  flute: { k: .58, lo: 64, hi: 93, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .07, v, .3, .85, d, .1), o = osc('sine', f, t, end), b = gain(.18); vib(o, f, t, end, .006, 5, .25); o.connect(g); const o2 = osc('triangle', f, t, end); o2.connect(b); b.connect(g); g.connect(ch);
    const s = AC.createBufferSource(); s.buffer = NOISE; const bp = filt('bandpass', f * 1.5, 2), ng = gain(0); adsr(ng.gain, t, .05, v * .14, .2, .5, d, .1); s.connect(bp); bp.connect(ng); ng.connect(ch); s.start(t, Math.random()); s.stop(end); } },
  sax: { k: .8, lo: 48, hi: 76, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .05, v, .4, .8, d, .12), o = osc('sawtooth', f, t, end), lp = filt('lowpass', f * 2, 2);
    lp.frequency.setValueAtTime(f * 2, t); lp.frequency.linearRampToValueAtTime(f * 5, t + .07); lp.frequency.setTargetAtTime(f * 3, t + .07, .25); vib(o, f, t, end, .008, 5.2, Math.min(.4, d)); o.connect(lp); lp.connect(g); g.connect(ch); } } };
Object.assign(INST, {
  echo: { k: .5, lo: 55, hi: 81, trem: [4.4, .2], play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), lp = filt('lowpass', f * 4.4, .5), end = adsr(g.gain, t, .012, v, 2.2, .3, d + .3, .7); osc('triangle', f * 1.0025, t, end).connect(lp); osc('triangle', f * .9975, t, end).connect(lp); lp.connect(g); g.connect(ch); ping(ch, t + .34, 'triangle', f, 0, .3, v * .16, 1.2); } },
  harp: { k: .34, lo: 62, hi: 86, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .05, v, .3, .82, d, .09), bp = filt('bandpass', 1500, .7), lp = filt('lowpass', 3600, .5); for (const k of [1, 1.004]) { const o = osc('sawtooth', f, t, end); o.frequency.setValueAtTime(f * k * .975, t); o.frequency.setTargetAtTime(f * k, t, .03); vib(o, f, t, end, .008, 5.4, .22); o.connect(bp); } bp.connect(lp); lp.connect(g); g.connect(ch); } },
  twelve: { k: .4, lo: 48, hi: 84, play(ch, t, m, d, v) { INST.guitar.play(ch, t, m, d, v); INST.guitar.play(ch, t + .008, m + 12, d * .8, v * .42); ping(ch, t, 'triangle', mtof(m) * 3.01, 0, .03, v * .12, .2); } },
  twang: { k: .5, lo: 55, hi: 81, play(ch, t, m, d, v) { const f = mtof(m), g = gain(0), end = adsr(g.gain, t, .004, v, 1.2, .4, d, .2), o = osc('sawtooth', f, t, end), lp = filt('lowpass', f * 6, 2.2); o.frequency.setValueAtTime(f * .955, t); o.frequency.setTargetAtTime(f, t, .035); vib(o, f, t, end, .007, 5.2, .28); lp.frequency.setTargetAtTime(f * 2.6, t, .2); o.connect(lp); lp.connect(g); g.connect(ch); } } });
const DRUM = {
  ride: (c, t, v) => { nz(c, t, .7, 'bandpass', 8200, .6, v); nz(c, t, .05, 'highpass', 5000, .7, v * .5); },
  hat: (c, t, v, open) => nz(c, t, open ? .25 : .045, 'highpass', 7500, .8, v),
  chick: (c, t, v) => nz(c, t, .05, 'bandpass', 5200, 1.4, v),
  brush: (c, t, d, v) => nz(c, t, d, 'bandpass', 3000, .5, v, d * .4),
  tap: (c, t, v) => nz(c, t, .1, 'bandpass', 2600, .7, v),
  snare: (c, t, v) => { nz(c, t, .16, 'bandpass', 1900, .8, v); ping(c, t, 'triangle', 185, 150, .03, v * .6, .15); },
  kick: (c, t, v) => ping(c, t, 'sine', 110, 44, .07, v, .35),
  rim: (c, t, v) => { ping(c, t, 'triangle', 1750, 0, .012, v, .08); nz(c, t, .02, 'bandpass', 3200, 1, v * .5); },
  conga: (c, t, p, v) => ping(c, t, 'sine', p * 1.5, p, .06, v, .4),
  shaker: (c, t, v) => nz(c, t, .05, 'highpass', 6000, .6, v, .018),
  clave: (c, t, v) => ping(c, t, 'sine', 2500, 0, .02, v, .12) };

/* ------------------------------------------------------------------ writing the tune */
const CELLS = {
  4: { head: [[[0, 1], [1, 1], [2, 2]], [[0, .5], [.5, .5], [1, 1], [2, 1.5]], [[.5, .5], [1, 1], [2, .5], [2.5, 1.5]], [[0, 2.5], [2.5, .5], [3, 1]], [[0, 1.5], [1.5, 2.5]],
    [[1, .5], [1.5, .5], [2, 1], [3, 1]], [[0, .5], [.5, 1], [1.5, .5], [2, 2]], [[0, 1], [1.5, .5], [2, .5], [2.5, 1.5]]],
    busy: [[[0, .5], [.5, .5], [1, .5], [1.5, .5], [2, .5], [2.5, .5], [3, 1]], [[.5, .5], [1, .5], [1.5, .5], [2, .5], [2.5, .5], [3, .5], [3.5, .5]], [[0, .5], [.5, .5], [1, 1], [2, .5], [2.5, .5], [3, .5], [3.5, .5]],
      [[0, 1], [1, .5], [1.5, .5], [2, .5], [2.5, 1.5]], [[0, .5], [.5, .5], [1, .5], [1.5, .5], [2, 2]], [[1, .5], [1.5, .5], [2, .5], [2.5, .5], [3, 1]], [[0, 1.5], [2, .5], [2.5, .5], [3, .5], [3.5, .5]]],
    long: [[0, 3]], pickup: [[3, .5], [3.5, .5]] },
  3: { head: [[[0, 1], [1, 1], [2, 1]], [[0, 2], [2, 1]], [[0, .5], [.5, .5], [1, 2]], [[1, 1], [2, 1]], [[0, 1.5], [1.5, .5], [2, 1]], [[.5, .5], [1, .5], [1.5, 1.5]]],
    busy: [[[0, .5], [.5, .5], [1, .5], [1.5, .5], [2, 1]], [[0, 1], [1, .5], [1.5, .5], [2, .5], [2.5, .5]], [[.5, .5], [1, .5], [1.5, .5], [2, .5], [2.5, .5]], [[0, .5], [.5, .5], [1, 1], [2, .5], [2.5, .5]]],
    long: [[0, 2.5]], pickup: [[2, .5], [2.5, .5]] } };
function chordAt(T, ch) { const root = mod(T.key + ch.d, 12), iv = QUAL[ch.q] || QUAL[7]; return { root, q: ch.q, tones: iv.map(i => mod(root + i, 12)) }; }
function allowed(T, c) {
  const sc = (T.pent ? PENT : T.minor ? MIN : MAJ).map(i => mod(T.key + i, 12)), ct = new Set(c.tones), out = new Set(ct);
  for (const p of sc) if (!ct.has(p) && !c.tones.some(x => mod(p - x, 12) === 1 || mod(x - p, 12) === 1)) out.add(p);
  if (T.pent) for (const p of [...out]) if (!sc.includes(p) && p !== c.tones[0] && p !== c.tones[1] && p !== c.tones[2]) out.delete(p);
  return out;
}
function nearest(set, target, lo, hi, avoid) { let best = null, bd = 1e9; for (let m = lo; m <= hi; m++) if (set.has(mod(m, 12))) { const d = Math.abs(m - target) + (m === avoid ? 2.5 : 0); if (d < bd) { bd = d; best = m; } } return best == null ? target : best; }
function phrase(R, T, bars, busy) {
  const C = CELLS[T.bpb], inst = INST[T.lead], lo = inst.lo, hi = inst.hi, n = bars.length, mid = Math.round((lo + hi) / 2) - (T.style === 'ballad' ? 2 : 0);
  const cell = list => ({ notes: pick(R, list), steps: null });
  const steps = k => { const out = []; for (let i = 0; i < k; i++) out.push(pick(R, [-2, -1, -1, 0, 1, 1, 2, 3, -3, 1, -1])); return out; };
  const plan = [];
  if (busy) for (let i = 0; i < n; i++) plan.push(i % 8 === 7 || i === n - 1 ? cell([C.pickup, []]) : cell(C.busy));
  else { const head = /ballad|dream|haze|desert/.test(T.style) ? C.head.filter(c => c.length <= 4) : C.head;
    for (let i = 0; i < n; i += 8) { const a = cell(head), b = cell(head), c = cell(head), d = cell(head);
      const blk = n - i === 12 ? [a, b, a, b, a, b, c, d, c, d, { notes: C.long }, { notes: [] }] : [a, b, a, b, c, d, { notes: C.long }, { notes: R() < .5 ? C.pickup : [] }]; for (const x of blk) if (plan.length < n) plan.push(x); } }
  const out = []; let cur = mid, k = 0;
  plan.forEach((p, bi) => {
    const evs = []; if (!p.steps) p.steps = steps(p.notes.length);
    p.notes.forEach(([pos, len], j) => {
      const segs = bars[bi], seg = segs.length > 1 && pos >= T.bpb / 2 ? segs[1] : segs[0], c = chordAt(T, seg), strong = (pos % 2 === 0 && T.bpb === 4) || (pos === 0) || len >= 1.5;
      let st = p.steps[j]; const arch = bi % 8 < 4 ? 1 : -1; if (cur > hi - 5) st = -Math.abs(st) || -1; else if (cur < lo + 5) st = Math.abs(st) || 1; else if (R() < .25) st = arch * Math.abs(st);
      const set = strong ? new Set(c.tones.slice(0, 4)) : allowed(T, c), target = k === 0 ? mid : cur + st * 2;
      const m = nearest(set, target, lo, hi, st !== 0 ? cur : null); cur = m; k++;
      evs.push({ p: pos, len, m, v: (strong ? .92 : .76) + (R() - .5) * .14 }); });
    out.push(evs); });
  return out;
}
function voicing(c, prev) {
  const pcs = (VOICE[c.q] || VOICE[7]).map(i => mod(c.root + i, 12)); let best = null, bs = 1e9;
  for (let base = 50; base <= 62; base++) { const v = pcs.map(p => { let m = base + mod(p - base, 12); return m; }).sort((a, b) => a - b); if (v[v.length - 1] - v[0] > 14) continue; const mean = v.reduce((a, b) => a + b, 0) / v.length, s = Math.abs(mean - prev); if (s < bs) { bs = s; best = v; } }
  return best || pcs.map(p => 55 + mod(p - 55, 12));
}
function build(id, alt) {
  const T = Object.assign({ wet: .22 }, TUNES[id] || TUNES.map), R = rng(hash(id + (alt ? '#' + alt : '')));
  T.bpb = T.style === 'waltz' || T.style === 'dream' || T.style === 'saloon' ? 3 : 4; T.swing = T.style === 'swing' || T.style === 'waltz' || T.style === 'stride' || T.swing ? (T.bpm > 160 ? .6 : .65) : T.style === 'funk' ? .53 : .5;
  let sec;
  if (T.A) sec = { A: parse(T.A), B: parse(T.B) }, T.order = ['A', 'A', 'B', 'A'];
  else if (T.form === 'blues') sec = { A: parse(pick(R, PROG[T.minor ? 'mblues' : 'blues'])) }, T.order = ['A'];
  else if (T.style === 'funk') sec = { A: parse(pick(R, PROG[T.minor ? 'mfunkA' : 'funkA'])), B: parse(pick(R, PROG[T.minor ? 'mfunkB' : 'funkB'])) }, T.order = ['A', 'A', 'B', 'A'];
  else if (T.style === 'calypso') sec = { A: parse(pick(R, PROG.calyA)), B: parse(pick(R, PROG.calyB)) }, T.order = ['A', 'B', 'A', 'B'];
  else if (T.style === 'dream') sec = { A: parse(PROG.dreamA[0]), B: parse(PROG.dreamB[0]) }, T.order = ['A', 'B'];
  else sec = { A: parse(pick(R, PROG[T.minor ? 'mA' : 'A'])), B: parse(pick(R, PROG[T.minor ? 'mB' : 'B'])) }, T.order = ['A', 'A', 'B', 'A'];
  T.sec = sec; T.head = {}; for (const k in sec) T.head[k] = phrase(R, T, sec[k], false); T.R = R; return T;
}

/* ------------------------------------------------------------------ the band */
function Band(id, alt) {
  const T = this.T = build(id, alt), bus = this.bus = gain(0), send = gain(T.wet); bus.connect(OUT); send.connect(VERB); this.id = id; this.lfos = [];
  const chan = (name, inst, level, pan) => { const g = gain(level), p = AC.createStereoPanner ? AC.createStereoPanner() : null; let last = g; if (p) { p.pan.value = pan; g.connect(p); last = p; } last.connect(bus); last.connect(send);
    const I = INST[inst]; if (I && I.trem) { const l = AC.createOscillator(), lg = gain(I.trem[1] * level); l.frequency.value = I.trem[0]; l.connect(lg); lg.connect(g.gain); l.start(); this.lfos.push(l); } return g; };
  this.ch = { bass: chan('bass', 'bass', .25, -.08), comp: chan('comp', T.comp, .3, .32), lead: chan('lead', T.lead, .3, -.18), drums: chan('drums', null, .75, .12) };
  this.sec = 0; this.bar = 0; this.round = 0; this.solo = null; this.prev = 58; this.next = 0;
}
Band.prototype.stop = function (t) { this.bus.gain.cancelScheduledValues(t); this.bus.gain.setValueAtTime(this.bus.gain.value, t); this.bus.gain.linearRampToValueAtTime(0, t + .9); const l = this.lfos, b = this.bus; setTimeout(() => { for (const o of l) try { o.stop(); } catch (e) { /* gone */ } try { b.disconnect(); } catch (e) { /* gone */ } }, 2500); };
Band.prototype.barAt = function (t0) {
  const T = this.T, R = T.R, beat = 60 / T.bpm, B = T.bpb, lbl = T.order[this.sec], bars = T.sec[lbl], segs = bars[this.bar];
  const nb = this.bar + 1 < bars.length ? bars[this.bar + 1] : T.sec[T.order[(this.sec + 1) % T.order.length]][0], nextRoot = chordAt(T, nb[0]).root;
  const s = T.swing, sw = p => { const b = Math.floor(p + 1e-6), f = p - b; return b + (f <= .5 ? f * 2 * s : s + (f - .5) * 2 * (1 - s)); }, at = p => t0 + sw(p) * beat;
  const ch = this.ch, D = ch.drums, bn = this.round * 1000 + this.sec * 100 + this.bar, alt = bn % 2;
  const parts = segs.map((sg, i) => ({ c: chordAt(T, sg), p: i * (segs.length > 1 ? (B === 3 ? 2 : B / 2) : 0), n: segs.length > 1 ? (i === 0 ? (B === 3 ? 2 : B / 2) : (B === 3 ? 1 : B / 2)) : B }));
  const play = (who, p, m, len, v) => { const I = INST.bass; I.play(ch.bass, at(p), m, len * beat, v * I.k); };
  /* drums */
  const st = T.style;
  if (st === 'swing' || st === 'waltz') { const ride = B === 4 ? [[0, .8], [1, .7], [1.5, .45], [2, .8], [3, .7], [3.5, .45]] : [[0, .8], [1, .65], [1.5, .4], [2, .65]]; for (const [p, v] of ride) DRUM.ride(D, at(p), v * .16);
    for (const p of B === 4 ? [1, 3] : [1, 2]) DRUM.chick(D, at(p), .14); if (R() < .4) DRUM.tap(D, at(pick(R, [1.5, 2.5, 3.5, .5]) % B), .05); if (R() < .15) DRUM.kick(D, at(B - 1), .12); }
  else if (st === 'ballad') { for (let p = 0; p < B; p++) DRUM.brush(D, at(p), beat * .95, .09); for (const p of [1, 3]) DRUM.tap(D, at(p), .1); }
  else if (st === 'bossa') { for (const p of alt ? [1, 2.5] : [0, 1.5, 3]) DRUM.rim(D, at(p), .18); for (let p = 0; p < 4; p += .5) DRUM.hat(D, at(p), p % 1 ? .05 : .08); for (const p of [0, 1.5, 2, 3.5]) DRUM.kick(D, at(p), .18); }
  else if (st === 'funk') { for (let p = 0; p < 4; p += .25) DRUM.hat(D, at(p), p % .5 ? .03 : .07, p === 3.5 && alt); for (const p of [1, 3]) DRUM.snare(D, at(p), .22); for (const p of alt ? [0, .75, 2.5] : [0, 2, 2.75]) DRUM.kick(D, at(p), .4); if (R() < .5) DRUM.snare(D, at(pick(R, [1.75, 3.25, 3.75])), .05); }
  else if (st === 'stride') { for (const p of [1, 3]) { DRUM.chick(D, at(p), .12); DRUM.tap(D, at(p), .05); } for (const p of [0, 2]) DRUM.kick(D, at(p), .14); }
  else if (st === 'calypso') { for (let p = 0; p < 4; p += .5) DRUM.shaker(D, at(p), p % 1 ? .06 : .1); for (const [p, h] of [[1, 0], [1.5, 1], [2.5, 1], [3, 0], [3.5, 1]]) DRUM.conga(D, at(p), h ? 330 : 220, .2); for (const p of [0, 2]) DRUM.kick(D, at(p), .25); }
  else if (st === 'latin') { for (const p of alt ? [1, 2] : [0, 1.5, 3]) DRUM.clave(D, at(p), .12); for (let p = 0; p < 4; p += .5) DRUM.shaker(D, at(p), .06); for (const [p, h] of [[.5, 1], [1.5, 1], [2, 0], [3.5, 1]]) DRUM.conga(D, at(p), h ? 360 : 240, .15); DRUM.kick(D, at(0), .2); }
  else if (st === 'haze') { DRUM.kick(D, at(0), .34); DRUM.kick(D, at(2.5), .2); for (const p of [1, 3]) { DRUM.tap(D, at(p), .16); DRUM.rim(D, at(p), .05); } for (let p = 0; p < 4; p += .5) DRUM.hat(D, at(p), p % 1 ? .022 : .04); }
  else if (st === 'saloon') { DRUM.kick(D, at(0), .16); for (const p of [1, 2]) DRUM.brush(D, at(p), beat * .5, .06); if (this.bar % 4 === 3) DRUM.tap(D, at(2.5), .07); }
  else if (st === 'desert') { DRUM.kick(D, at(0), .32); DRUM.kick(D, at(1.75), .16); DRUM.kick(D, at(2.5), .22); for (const p of [1, 3]) DRUM.snare(D, at(p), .13); for (let p = 0; p < 4; p += .5) DRUM.shaker(D, at(p), p % 1 ? .07 : .045); if (this.bar % 8 === 7) for (const [p, f] of [[3, 200], [3.25, 170], [3.5, 140], [3.75, 110]]) DRUM.conga(D, at(p), f, .2); }
  else if (st === 'dream' && this.bar % 2 === 0) DRUM.shaker(D, at(0), .03);
  /* bass */
  for (const [i, pt] of parts.entries()) {
    const r0 = 36 + mod(pt.c.root - 36, 12), nr = i + 1 < parts.length ? parts[i + 1].c.root : nextRoot, fifth = r0 + 7 > 50 ? r0 - 5 : r0 + 7, third = r0 + mod(pt.c.tones[1] - pt.c.root, 12);
    const near = x => { const a = 36 + mod(x - 36, 12); return Math.abs(a - r0) > 6 ? (a > r0 ? a - 12 : a + 12) : a; }, appr = near(nr) + (R() < .5 ? 1 : -1);
    if (st === 'stride') { for (let j = 0; j < pt.n; j += 2) play('bass', pt.p + j, j % 4 ? fifth : r0, .8, .9); }
    else if (st === 'swing' || st === 'waltz' || (st === 'ballad' && T.swing > .55)) { const line = pt.n >= 4 ? [r0, pick(R, [third, fifth]), pick(R, [fifth, r0 + 12 > 52 ? r0 + 2 : r0 + 9, third + 2]), appr] : pt.n === 3 ? [r0, pick(R, [third, fifth]), appr] : pt.n === 2 ? [r0, appr] : [r0];
      if (st === 'ballad') play('bass', pt.p, r0, pt.n * .9, .9); else line.forEach((m, j) => play('bass', pt.p + j, m, .95, j === 0 ? .95 : .8)); }
    else if (st === 'haze') { for (let j = 0; j < pt.n; j++) play('bass', pt.p + j, r0, .9, j ? .62 : .85); }
    else if (st === 'saloon') play('bass', pt.p, this.bar % 2 ? fifth : r0, .9, .9);
    else if (st === 'desert') [[0, 1.4, r0], [1.75, .6, r0], [2.5, 1, fifth], [3.5, .5, appr]].forEach(([p, l, m]) => { if (p < pt.n) play('bass', pt.p + p, m, l, .85); });
    else if (st === 'ballad' || st === 'dream') { play('bass', pt.p, r0, pt.n > 2 ? 2 : pt.n, .9); if (pt.n >= 4) play('bass', pt.p + 2, R() < .5 ? fifth : appr, 2, .75); }
    else if (st === 'bossa' || st === 'latin') { if (pt.n >= 4) [[0, 1.5, r0], [1.5, .5, fifth], [2, 1.5, fifth], [3.5, .5, appr]].forEach(([p, l, m]) => play('bass', pt.p + p, m, l, .85)); else [[0, 1.5, r0], [1.5, .5, fifth]].forEach(([p, l, m]) => play('bass', pt.p + p, m, l, .85)); }
    else if (st === 'funk') { const pat = alt ? [[0, .4, r0], [.75, .2, r0 + 12], [1.5, .4, r0 + 10], [2.5, .2, r0], [3, .4, fifth], [3.75, .2, r0 + 12]] : [[0, .6, r0], [1, .2, r0], [1.75, .2, r0 + 12], [2.5, .4, r0 + 10], [3.25, .2, fifth], [3.5, .4, appr]]; for (const [p, l, m] of pat) if (p < pt.p + pt.n && p >= pt.p - .01 || parts.length === 1) play('bass', p, m > 55 ? m - 12 : m, l, .9); }
    else if (st === 'calypso') { if (pt.n >= 4) [[0, .9, r0], [1.5, .4, fifth], [2, .9, fifth], [3, .5, third], [3.5, .4, appr]].forEach(([p, l, m]) => play('bass', pt.p + p, m, l, .85)); else play('bass', pt.p, r0, pt.n * .8, .85); }
  }
  /* comping */
  const CI = INST[T.comp];
  const hit = (p, len, c, v, strum) => { const vo = voicing(c, this.prev); this.prev = vo.reduce((a, b) => a + b, 0) / vo.length; vo.forEach((m, j) => CI.play(ch.comp, at(p) + (strum ? j * .014 : 0), m, len * beat, v * CI.k * (.85 + .3 * R()))); };
  for (const pt of parts) {
    const c = pt.c, within = list => list.filter(([p]) => p < pt.n - .01);
    if (st === 'swing' || st === 'waltz') { const pats = B === 4 ? [[[0, .6]], [[0, .4], [1.5, .4]], [[1, .3], [3, .3]], [[1.5, .4], [3.5, .3]], [[2.5, .5]], []] : [[[1, .4], [2, .4]], [[0, .9]], [[1.5, .4]], [[.5, .3], [2, .4]]]; for (const [p, l] of within(pick(R, pats))) hit(pt.p + p, l, c, .6, T.comp === 'guitar'); }
    else if (st === 'ballad') hit(pt.p, pt.n * .95, c, .5);
    else if (st === 'bossa') for (const [p, l] of within(alt ? [[1, .45], [2.5, .45]] : [[0, .45], [1.5, .45], [3, .45]])) hit(pt.p + p, l, c, .6, true);
    else if (st === 'funk') for (const [p, l] of within(alt ? [[0, .2], [.75, .15], [1.5, .2], [2.75, .15], [3.5, .3]] : [[.5, .15], [1, .2], [2, .2], [2.5, .15], [3.25, .2]])) hit(pt.p + p, l, c, .55);
    else if (st === 'stride') for (let j = 1; j < pt.n; j += 2) hit(pt.p + j, .4, c, .5);
    else if (st === 'calypso') for (const [p, l] of within([[0, .25], [.75, .25], [1.5, .4], [2.5, .25], [3, .25], [3.5, .4]])) hit(pt.p + p, l, c, .45, true);
    else if (st === 'saloon') { hit(pt.p + 1, .5, c, .46); hit(pt.p + 2, .5, c, .4); if (alt) { const vo = voicing(c, this.prev); CI.play(ch.comp, at(pt.p + 2.5), vo[3] + 12, beat * .5, .3 * CI.k); } }
    else if (st === 'haze') { const vo = voicing(c, this.prev), arp = [vo[0], vo[2], vo[3], vo[1], vo[2], vo[3], vo[2], vo[1]]; for (let j = 0; j < pt.n * 2; j++) CI.play(ch.comp, at(pt.p + j / 2), arp[j % 8], beat * 1.4, .34 * CI.k); }
    else if (st === 'desert') { const vo = voicing(c, this.prev), arp = [vo[0] - 12, vo[1], vo[2], vo[3], vo[1], vo[2], vo[0], vo[2], vo[0] - 12, vo[2], vo[3], vo[1], vo[2], vo[3], vo[2], vo[1]]; for (let j = 0; j < pt.n * 4; j++) CI.play(ch.comp, at(pt.p + j / 4), arp[j % 16], beat * .9, (j % 4 ? .3 : .44) * CI.k); }
    else if (st === 'latin' || st === 'dream') { const vo = voicing(c, this.prev), arp = [vo[0] - 12, vo[0], vo[1], vo[2], vo[3], vo[2], vo[1], vo[0]]; for (let j = 0; j < pt.n * 2; j++) CI.play(ch.comp, at(pt.p + j / 2), arp[j % arp.length], beat * (st === 'dream' ? 1.6 : .7), (st === 'dream' ? .32 : .45) * CI.k); }
  }
  /* the tune, or a chorus of something new */
  const evs = this.round % 3 === 1 && this.solo ? this.solo[this.sec][this.bar] : T.head[lbl][this.bar], LI = INST[T.lead], legato = /vibes|pan|celesta|piano|guitar/.test(T.lead) ? 1.1 : .9;
  for (const e of evs || []) LI.play(ch.lead, at(e.p), e.m, e.len * beat * legato, e.v * LI.k * (this.round % 3 === 1 ? .85 : 1));
  /* on to the next bar, the next section, the next time round */
  this.bar++; if (this.bar >= bars.length) { this.bar = 0; this.sec++; if (this.sec >= T.order.length) { this.sec = 0; this.round++; if (this.round % 3 === 1) { const R2 = rng(hash(this.id + ':' + this.round)); this.solo = T.order.map(l => phrase(R2, T, T.sec[l], true)); } } }
  return beat * B;
};

/* ------------------------------------------------------------------ playing it */
const LEVEL = .32; let band = null, wantId = null, override = null, record = null, alt = 0, timer = 0, duck = 1, primed = false;
function impulse(ctx, sec, decay) { const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; }
function graph(ctx) {
  const out = ctx.createGain(), comp = ctx.createDynamicsCompressor(), warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 9000; comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
  out.connect(warm); warm.connect(comp); comp.connect(ctx.destination); const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 2.4, 2.8); const vg = ctx.createGain(); vg.gain.value = .8; verb.connect(vg); vg.connect(out);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return { out, verb, noise };
}
let live = null;
function init() { if (live) return true; const ctx = G.audio && G.audio(); if (!ctx) return false; AC = ctx; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* an iPhone with its silent switch on stays silent */ } ctx.addEventListener('statechange', sync); const g = graph(ctx); live = { ctx, out: g.out, verb: g.verb, noise: g.noise }; OUT = g.out; VERB = g.verb; NOISE = g.noise; OUT.gain.value = 0; return true; }
const film = () => !!(G.film && G.film.ui && !G.film.ui.done);        /* the cartoon has a tune of its own */
const on = () => G.sound && !document.hidden && primed && !film(), loudness = id => (/^rec/.test(id) ? 2.1 : 1);        /* a record is there to be listened to; the rest is background */
function level() { if (!live) return; const t = AC.currentTime; OUT.gain.cancelScheduledValues(t); OUT.gain.setValueAtTime(OUT.gain.value, t); OUT.gain.linearRampToValueAtTime(on() ? LEVEL * duck : 0, t + (on() ? 1.2 : .35)); }
function tick() {
  if (!live || !on()) return; const t = AC.currentTime, id = override || record || wantId;
  if (!band || band.id !== id || band.alt !== alt) { if (band) band.stop(t); band = id && TUNES[id] ? new Band(id, alt) : null; if (band) { band.alt = alt; band.next = t + .15; band.bus.gain.setValueAtTime(0, t); band.bus.gain.linearRampToValueAtTime(loudness(id), t + 1.4); } }
  if (!band) return; if (band.next < t - .2) band.next = t + .1;                                                   /* it fell behind (the tab slept): pick up from now */
  let guard = 0; while (band.next < t + .35 && guard++ < 4) band.next += band.barAt(band.next);
}
function sync() { if (G.sound && !primed) return; if (G.sound && !init()) return; level(); if (on() && !timer) timer = setInterval(tick, 60); if (!on() && timer) { clearInterval(timer); timer = 0; } if (on()) tick(); }
/* a page may make sound only once it is touched; an iPhone counts a finished tap, not the finger going down, and lets the sound sleep when it is locked. So it is asked for at every touch until it is on */
function wake() { if (primed && AC.state === 'running' || !init()) return; const first = !primed; primed = true; const r = AC.resume && AC.resume(); if (r && r.then) r.then(sync, () => { /* at the next touch */ }); if (first) sync(); }
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (primed && !document.hidden) wake(); sync(); });
/* a clip with its own sound: the band waits */
const loud = new Set(); const media = e => { const v = e.target; if (!(v instanceof HTMLMediaElement)) return; if (e.type === 'play' || e.type === 'volumechange') { if (!v.paused && !v.muted) loud.add(v); else loud.delete(v); } else loud.delete(v); const d = loud.size ? 0 : 1; if (d !== duck) { duck = d; level(); } };
for (const ev of ['play', 'pause', 'ended', 'volumechange', 'emptied']) document.addEventListener(ev, media, true);

G.music = {
  scene(name) { wantId = name; override = null; alt = 0; if (on()) tick(); },
  set(id) { override = id || null; if (on()) tick(); },                                                            /* a place with more than one tune (the walk's routes) */
  keep(id) { record = id || null; if (on()) tick(); }, get kept() { return record; },                                /* a record left on: it goes on playing from place to place, until a place has something of its own to play */
  next() { alt = (alt + 1) % 4; if (on()) tick(); },                                                              /* the bar's jukebox: another tune in the same style */
  sync, TUNES, get playing() { return band ? band.id + (band.alt ? '#' + band.alt : '') : null; },
  /* for checking: play `secs` of a place's tune into a silent context and say how loud it got */
  render(id, secs, a, only) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new O(2, Math.ceil(44100 * secs), 44100), keep = [AC, OUT, VERB, NOISE], g = graph(ctx);
    AC = ctx; OUT = g.out; VERB = g.verb; NOISE = g.noise; OUT.gain.value = LEVEL; const b = new Band(id, a || 0); b.bus.gain.value = loudness(id); if (only) for (const k in b.ch) if (k !== only) b.ch[k].gain.value = 0; let t = .05, bars = 0; while (t < secs - .1) { t += b.barAt(t); bars++; }
    [AC, OUT, VERB, NOISE] = keep;
    return ctx.startRendering().then(buf => { let peak = 0, sum = 0; const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) { const x = Math.abs(d[i]); if (x > peak) peak = x; sum += x * x; } return { id, bars, peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), nan: d.some(Number.isNaN) }; });
  } };
})();
