/* arrive.js — how a place comes to be there, once the crossing (wipe.js) lifts: drawn in pencil and then painted in, plotted as a
   blueprint, printed in dots, as an old film that finds its colours, or stood up out of the floor like a pop-up book.
   And the brush: a small button in every modelled place that has it drawn over by one hand after another, for as long as she likes.
   The hands themselves are in look.js; the pop-up is in the vertex shader in map3d.js. */
(() => {
'use strict';
const G = window.G, k3 = G && G.k3, L = k3 && k3.look; if (!L) return;
const { hand } = L, { tone, clamp } = G;
/* place: [hand, seconds before it gives way, seconds to give way], pop: seconds */
const HOW = {
  map: { hand: ['pencil', .55, 2] }, kitchen: { pop: 1.5 }, rooftop: { hand: ['paint', .9, 2.2] }, chai: { hand: ['pencil', .7, 2] }, dumplings: { pop: 1.5 }, medal: { hand: ['print', .8, 1.6] },
  mexico: { hand: ['paint', .7, 1.8] }, bahamas: { hand: ['paint', .7, 2] }, frontdoor: { hand: ['pencil', .6, 1.8] }, city: { hand: ['film', .7, 1.8] }, un: { hand: ['blueprint', .6, 1.6] }, table: { hand: ['paint', .6, 1.8] },
  garden: { hand: ['paint', .7, 2.4] }, park: { hand: ['pencil', .7, 2.6] }, wardrobe: { pop: 1.4 }, booth: { hand: ['film', .8, 1.8] }, tarot: { hand: ['glass', 1, 2] }, bar: { hand: ['glass', .8, 1.8] }, jail: { hand: ['film', 1.1, 2.4] },
  lake: { hand: ['pencil', .7, 2.2] }, sled: { hand: ['print', .6, 1.6] }, cake: { pop: 1.6 }, flat: { hand: ['blueprint', .9, 2] }, sneak: { hand: ['film', 1.2, 2.2] }, ring: { hand: ['print', 1, 1.8] }, reef: { hand: ['squares', .7, 1.6] },
  puntacana: { hand: ['print', .7, 1.8] }, walk: { hand: ['film', .7, 2] }, lib: { hand: ['pencil', .8, 2.2] }
};
const HOLD = { pencil: .084, blueprint: 0, print: .084, squares: .067, film: .055, paint: .1, glass: 0 }, ORDER = ['pencil', 'paint', 'print', 'film', 'glass', 'squares', 'blueprint'];
const seenOnce = new Set(); let kept = -1, run = null, ticking = false, held = false;                         /* kept: the hand she has chosen to keep everything in */
addEventListener('pointerdown', () => { held = true; }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { held = false; }, true);
const live = () => hand.mode && hand.k < 1;
function tick(now) {
  const dt = tick.last ? Math.min(.05, (now - tick.last) / 1000) : 0; tick.last = now; let on = false;
  if (run) { on = true; if (!run.wait) { run.t += dt; const [pre, len] = run.span; run.at(clamp((run.t - pre) / len, 0, 1)); if (run.t >= pre + len) { const r = run; run = null; if (r.end) r.end(); } } }
  if (live()) { on = true; hand.hold = held ? .04 : HOLD[ORDER.find(k => L.HANDS[k] === hand.mode)] || 0; }
  if (on || run) requestAnimationFrame(tick); else ticking = false;
}
const start = r => { run = r; r.t = 0; if (!ticking) { ticking = true; tick.last = 0; requestAnimationFrame(tick); } };
const plain = () => { hand.mode = 0; hand.k = 1; k3.POP.value = 1; };
/* the place has changed, behind the crossing: put it in the state it arrives in */
function set(id) {
  run = null; k3.POP.value = 1; const how = HOW[id], R = G.room3 && G.room3.cur, has = id === 'map' ? !!k3.ok : !!R; seen(); if (!has || !L.on) { plain(); return; }
  if (kept >= 0) { hand.on(ORDER[kept], 0); start({ wait: true, span: [0, 1], at() {} }); return; }
  plain(); if (!how || G.RM) return; const been = seenOnce.has(id) ? .55 : 1; seenOnce.add(id);        /* the second time round it is quicker about it */
  if (how.pop && R) { const b = new k3.T3.Box3().setFromObject(R.root), s = b.getSize(new k3.T3.Vector3()), c = b.getCenter(new k3.T3.Vector3()); k3.POPC.value.set(c.x, c.z, Math.min(16, Math.hypot(s.x, s.z) / 2), G.room3.GROUND + .01); k3.POP.value = 0; start({ wait: true, span: [.1, how.pop * (been + 1) / 2], at(k) { k3.POP.value = k; }, end() { k3.POP.value = 1; } }); }
  else if (how.hand) { hand.on(how.hand[0], 0); start({ wait: true, span: how.hand.slice(1).map(q => q * been), at(k) { hand.k = k * k * (3 - 2 * k) * .999; }, end: plain }); }
}
/* the brush is there wherever there is a model to draw */
const seen = () => { btn.hidden = !L.on || [...document.querySelectorAll('.over.sheet:not([hidden])')].some(e => e.getClientRects().length) || !((G.room3 && G.room3.cur) || (G.started && !k3.cv3.hidden)); };
/* the opening (film.js) leaves the island as a drawing, until she opens the map */
const sketch = () => { hand.on('pencil', 0); start({ wait: true, span: [.1, 2.4], at(k) { hand.k = k * k * (3 - 2 * k) * .999; }, end: plain }); };
/* …and the crossing begins to lift: let it happen */
const go = () => { if (run) run.wait = false; };
if (G.wipe) G.wipe.run.opened = go;

/* the brush */
const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'brush'; btn.hidden = true; btn.setAttribute('aria-label', 'Draw this place in another way'); btn.title = 'Draw it another way';
btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2c2a3d" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 3.6c-4 1.6-8.2 5.2-10.6 9l2 2c3.8-2.4 7.2-6.8 8.6-11z"/><path d="M8.4 13.7c-2 .2-3 1.500-3.200 3.200-.1 1.300-.8 2.200-2 2.700 2.800 1.500 7.300.9 7.700-3.200" fill="#e0457b" stroke="#2c2a3d"/></svg>';
btn.style.cssText = 'position:fixed;left:12px;top:50%;margin-top:-20px;width:40px;height:40px;padding:0;border-radius:50%;display:grid;place-items:center;z-index:4'; document.body.append(btn);
btn.addEventListener('click', () => {
  const next = kept + 1 >= ORDER.length ? -1 : kept + 1, was = live(); [523, 587, 659, 740, 784, 880, 988, 1047][next + 1] && tone([523, 587, 659, 740, 784, 880, 988, 1047][next + 1], .3, 'sine', .04); kept = next; k3.POP.value = 1; btn.firstChild.style.transform = `rotate(${(next + 1) * 45}deg)`;
  const on = () => { if (kept < 0) { plain(); return; } hand.on(ORDER[kept], .999); if (G.RM) { hand.k = 0; return; } start({ span: [0, .8], at(k) { hand.k = (1 - k) * .999; }, end() { hand.k = 0; } }); };
  if (was && !G.RM) { const k0 = hand.k; start({ span: [0, kept < 0 ? 1.1 : .45], at(k) { hand.k = (k0 + (1 - k0) * k) * .999; }, end: on }); } else on();
});
btn.firstChild.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)';
setInterval(seen, 700);
G.arrive = { set, go, sketch, HOW, ORDER, get kept() { return kept; } };
})();
