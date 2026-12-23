/* toon-room.js — what the drawn rooms have in common: a stage measured from its middle, 1000 high, that fills any screen (700 across is always seen; the
   painting goes on to 900 either side and 800 up and down); pictures kept once painted; a finger or a mouse, in the stage's own measure; the Map and Sound buttons;
   and foley: small noises made on the spot, some that go on until they are told to stop. */
(() => {
'use strict';
const G = window.G; if (!G || !G.toon) return; const { min, max } = Math;

/* ---- foley */
let buf = null, bus = null; const ac = () => { if (!G.sound) return null; const a = G.audio(); if (!a) return null; if (!buf) { buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = buf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; bus = a.createGain(); bus.gain.value = .9; bus.connect(a.destination); } return a; };
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
const FX = {
  noise(d, v, type = 'bandpass', f = 1000, o = {}) { const a = ac(); if (!a) return; const t = a.currentTime + (o.when || 0), s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; l.type = type; l.Q.value = o.q || .8; l.frequency.setValueAtTime(f, t); if (o.to) l.frequency.exponentialRampToValueAtTime(o.to, t + d); env(g, t, o.a || .004, d, v); s.connect(l); l.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + d + (o.a || 0) + .1); },
  tone(f, d, v, o = {}) { const a = ac(); if (!a) return; const t = a.currentTime + (o.when || 0), s = a.createOscillator(), g = a.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || d)); env(g, t, o.a || .004, d, v); s.connect(g); g.connect(bus); s.start(t); s.stop(t + d + (o.a || 0) + .1); },
  bell(f, v = .07, d = 1.6, when = 0) { [1, 2.76, 5.4].forEach((k, i) => FX.tone(f * k, d / (i + 1), v / (i + 1), { when })); },
  bubble(v = .05, f = 300, when = 0) { FX.tone(f * (.8 + Math.random() * .6), .07 + Math.random() * .05, v, { to: f * (1.8 + Math.random()), when }); },
  /* one that goes on: returns something to turn up, turn down and stop */
  loop(type, f, q = .8, o = {}) { const a = ac(); if (!a) return { set() {}, tune() {}, stop() {} }; const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = o.rate || 1; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l); l.connect(g); g.connect(bus); s.start(0, Math.random()); let on = true; return { set(v, k = .12) { if (on) g.gain.setTargetAtTime(G.sound ? v : 0, a.currentTime, k); }, tune(v) { if (on) l.frequency.setTargetAtTime(v, a.currentTime, .1); }, stop() { if (!on) return; on = false; g.gain.setTargetAtTime(0, a.currentTime, .1); s.stop(a.currentTime + .7); } }; }
};
G.fx = FX;

/* ---- a room. def: { label, enter(my), leave(my), frame(g, t, dt, my), down(x, y, my), move, up, key(name, my) }; what it needs to remember is in my */
G.toonRoom = (id, def) => {
  const ui = document.createElement('div'); ui.id = id + 'tui'; ui.className = 'trui'; ui.hidden = true; ui.innerHTML = `<div class="over trhud"><button class="small out" type="button">Back to the map</button><button class="small snd" type="button" aria-pressed="true">Sound</button></div><div class="trbar"></div><p class="sr" aria-live="polite"></p>`; document.body.append(ui);
  const [out, snd] = ui.querySelectorAll('button'), bar = ui.querySelector('.trbar'), live = ui.querySelector('.sr'), cv = G.cv, my = { ui, bar, s: 1, w: 1600, h: 1000, t: 0 }; let on = false, store = new Map(), was = '', oldLabel = '', way = null;
  /* where the button in the corner goes: another place, or (f) something of the room's own */
  my.back = (to, f) => { way = f || (() => G.go(to)); out.classList.toggle('park', to === 'park'); out.textContent = `Back to the ${to}`; }; my.back('map');
  out.addEventListener('click', () => way()); const label = () => snd.setAttribute('aria-pressed', G.sound); snd.addEventListener('click', () => { G.sound = !G.sound; label(); if (def.sound) def.sound(my); });
  const fit = () => { const W = G.W, H = G.H, s = min(max(W / 1700, H / 1500), W / 700, H / 1000); my.s = max(s, W / 1800); my.w = W / my.s; my.h = H / my.s; const k = `${W}x${H}x${G.DPR}`; if (k !== was) { was = k; store = new Map(); if (def.fit) def.fit(my); } };
  /* a picture painted once at the size it is shown */
  my.sheet = (name, w, h, f, k = 1) => { let c = store.get(name); if (!c) { c = document.createElement('canvas'); const s = min(my.s * G.DPR * k, 3600 / max(w, h)); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const g = c.getContext('2d'); g.scale(s, s); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; f(g); c.w = w; c.h = h; store.set(name, c); } return c; }; my.forget = name => store.delete(name);
  my.say = s => { live.textContent = s; };
  /* buttons under the picture: [[words, what it does, quiet?], …] */
  my.buttons = list => { bar.textContent = ''; for (const [t, f, alt] of list || []) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (alt) b.className = 'alt'; b.addEventListener('click', f); bar.append(b); } };
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - G.W / 2) / my.s, (e.clientY - r.top - G.H / 2) / my.s]; }; let held = null;
  cv.addEventListener('pointerdown', e => { if (!on) return; held = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* it still works */ } const [x, y] = pt(e); my.x = x; my.y = y; if (def.down) def.down(x, y, my); }); cv.addEventListener('pointermove', e => { if (!on) return; const [x, y] = pt(e); const dx = x - (my.x || 0), dy = y - (my.y || 0); my.x = x; my.y = y; if (def.move) def.move(x, y, my, held === e.pointerId, dx, dy); if (def.hot && e.pointerType === 'mouse') cv.style.cursor = def.hot(x, y, my) ? 'pointer' : ''; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (!on || held !== e.pointerId) return; held = null; const [x, y] = pt(e); if (def.up) def.up(x, y, my); });
  addEventListener('keydown', e => { if (!on || e.target.closest && e.target.closest('button, a, input') && e.key !== 'Escape') return; if (def.key && def.key(e.key, my)) e.preventDefault(); });
  return G.scenes[id] = { my,
    enter(o) { on = true; my.opts = o || {}; my.back(my.opts.back || 'map'); ui.hidden = false; label(); fit(); my.t = 0; oldLabel = cv.getAttribute('aria-label') || ''; cv.setAttribute('aria-label', def.label); my.buttons([]); def.enter(my); }, leave() { on = false; held = null; ui.hidden = true; cv.style.cursor = ''; cv.setAttribute('aria-label', oldLabel); if (def.leave) def.leave(my); store = new Map(); was = ''; },
    resize() { if (on) fit(); }, frame(dt) { fit(); my.t += dt; const g = G.cx, k = my.s * G.DPR; g.setTransform(k, 0, 0, k, G.cv.width / 2, G.cv.height / 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.lineCap = g.lineJoin = 'round'; def.frame(g, my.t, dt, my); g.setTransform(1, 0, 0, 1, 0, 0); } };
};
})();
