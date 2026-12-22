/* The city. The two of them ride a subway car through their New York: each stop is a place, and the poster on the
   platform wall is the real photo. The last stop comes up above ground, at night, with the moon beside the tower. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { cv, cx, lerp, clamp, sm, wrap, TAU, R, glow, tone } = G;
const $ = id => document.getElementById(id);
const UI = '"Nunito", "Avenir Next", system-ui, sans-serif';
const INK = '#2c2a3d', PAPER = '#fbf3df', SPAN = 2000;
const ST = [
  { id: 'train', name: 'Our train', col: '#d8262c', items: [{ id: 'train', title: 'On the train' }] },
  { id: 'stadium', name: 'The stadium', col: '#27375c', items: [{ id: 'stadium', title: 'The ballgame' }, { id: 'blanket', media: 'clip', title: 'Under the blanket' }] },
  { id: 'gym', name: 'The gym', col: '#6a3058', items: [{ id: 'gym', title: 'Mirror check' }] },
  { id: 'home', name: 'Home', col: '#b3242e', items: [{ id: 'cards', media: 'clip', title: 'The card reading' }] },
  { id: 'river', name: 'East River', col: '#2f7fa8', items: [{ id: 'river', title: 'The study spot' }] },
  { id: 'bridge', name: 'Brooklyn Bridge', col: '#8a6a52', items: [{ id: 'bridge', title: 'Walking the bridge' }] },
  { id: 'park', name: 'Central Park', col: '#3f8a4a', items: [{ id: 'park', title: 'By the pond' }] },
  { id: 'village', name: 'The Village', col: '#c8402c', items: [{ id: 'village', title: 'Ice cream this way' }] },
  { id: 'downtown', name: 'Downtown', col: '#5a5a66', items: [{ id: 'street', title: 'Waiting to cross' }, { id: 'friend', title: "You've got a friend" }] },
  { id: 'spritz', name: 'The pâtisserie', col: '#8e1a2a', items: [{ id: 'spritz', title: 'Two spritzes' }] },
  { id: 'pub', name: 'The pub', col: '#2f6a3c', items: [{ id: 'pub', title: 'At the bar' }] },
  { id: 'rooftop', name: 'The rooftop', col: '#33273c', items: [{ id: 'rooftop', title: 'Candle and moon' }] },
  { id: 'view', name: 'The view', col: '#1c2748', night: true, items: [{ id: 'view', title: 'The top of the city' }, { id: 'selfie', title: 'Cheek to cheek' }, { id: 'moon', title: 'The moon and the tower' }] }
];
const img = {}; for (const s of ST) { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = `media/ny_${s.items[0].id}.jpg`; img[s.id] = im; }
let S = 1, VW = 0, VH = 0, L = null, active = false, view = null, endShown = false, poster = null;
const C = { at: 0, pos: 0, move: null, speed: 0 }, seen = new Set(), moth = { x: 80, y: 200 };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ell = (g, x, y, rx, ry, a0 = 0, a1 = TAU) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0, a1); };

function layout() {
  S = Math.min(G.W / 430, G.H / 720); VW = G.W / S; VH = G.H / S; const wide = VW >= 760, ty = wide ? 70 : 108, wy0 = ty + 76, wh = clamp(VH * .36, 220, 300);
  L = { wide, ty, wy0, wh, wy1: wy0 + wh, seat: wy0 + wh + 100, px: VW * (wide ? .64 : .68), gx: wide ? VW * .2 : 62 };
  if (R3) { R3.inset = { l: 0, t: G.W > G.H ? 46 : 84, r: 0, b: G.W > G.H ? 54 : 70 }; R3.size(); R3.my.cam = ''; }
  $('sui').style.fontSize = clamp(16 * S, 13, 18) + 'px';
}
function setStep() {
  const s = ST[C.at], m = C.move; $('sstep').textContent = m ? `Next stop: ${ST[m.to].name}.` : `This is ${s.name}. Tap the poster to look closer.`;
  $('sstops').textContent = `Stop ${C.at + 1} of ${ST.length}`; $('sprev').disabled = !!m || C.at === 0; $('snext').disabled = !!m || C.at === ST.length - 1; $('slook').disabled = !!m;
}
function ride(to) { if (C.move || to < 0 || to >= ST.length) return; touched = true; C.move = { from: C.at, to, u: 0 }; setStep(); tone(523, .18, 'sine', .06); tone(415, .3, 'sine', .06, .18); }
const vid = $('svid'), pic = $('simg');
function show() { const s = view.st, it = s.items[view.i], clip = it.media === 'clip'; vid.pause(); vid.hidden = !clip; pic.hidden = clip; if (clip) { pic.removeAttribute('src'); vid.muted = !G.sound; vid.loop = true; vid.poster = `media/ny_${it.id}.jpg`; vid.src = `media/ny_${it.id}.mp4`; const p = vid.play(); if (p && p.catch) p.catch(() => { /* she can press play herself */ }); } else { vid.removeAttribute('src'); vid.load(); } $('sno').textContent = s.items.length > 1 ? `${view.i + 1} of ${s.items.length}` : ''; if (!clip) { pic.alt = it.title; pic.src = `media/ny_${it.id}.jpg`; } $('snav').hidden = s.items.length < 2; $('sp').disabled = view.i === 0; $('sn').disabled = view.i === s.items.length - 1; }
function look(i) { if (C.move) return; touched = true; view = { st: ST[C.at], i: typeof i === 'number' ? i : 0 }; seen.add(ST[C.at].id); $('sview').hidden = false; show(); $('sclose').focus(); tone(660, .1, 'sine', .05); }
function closeView() { const s = view && view.st; vid.pause(); vid.removeAttribute('src'); vid.load(); $('sview').hidden = true; pic.removeAttribute('src'); view = null; if (s && s.night && !endShown) { endShown = true; setTimeout(() => { if (active) { $('send').hidden = false; $('sstay').focus(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .9, 'sine', .05, i * .22)); } }, 1200); } }

/* ------------------------------------------------------------------ what passes outside the window */
function outside(g, t) {
  const X = C.pos * SPAN, y0 = L.wy0, h = L.wh, sx = wx => wx - X + L.px, sp = C.speed; poster = null;
  g.fillStyle = '#15161c'; g.fillRect(0, y0, VW, h);
  /* tunnel: cables and lights streaking by */
  g.strokeStyle = 'rgba(90,96,110,.5)'; g.lineWidth = 2; for (const k of [.2, .28, .8]) { g.beginPath(); g.moveTo(0, y0 + h * k); g.lineTo(VW, y0 + h * k); g.stroke(); }
  for (let wx = Math.floor((X - L.px) / 260) * 260; wx < X + VW; wx += 260) { const x = sx(wx), w = 8 + sp * 26; g.fillStyle = 'rgba(255,220,150,.85)'; rr(g, x - w / 2, y0 + h * .14, w, 5, 2.5); g.fill(); g.fillStyle = 'rgba(70,74,86,.8)'; g.fillRect(x + 120, y0, 10 + sp * 10, h); }
  for (let i = 0; i < ST.length; i++) {
    const s = ST[i], c = sx(i * SPAN); if (c < -760 || c > VW + 760) continue; const x0 = c - 620, x1 = c + 620;
    if (s.night) {
      /* above ground at last: the skyline, the lit spire and the orange moon */
      const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2a2f5c'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, h);
      const r = R(77); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,250,235,${.3 + .6 * r()})`; g.fillRect(x0 + r() * 1240, y0 + r() * h * .6, 1.5, 1.5); }
      for (let x = x0; x < x1; x += 14 + r() * 26) { const bw = 12 + r() * 26, bh = h * (.18 + r() * r() * .5); g.fillStyle = r() < .5 ? '#161a36' : '#1e2446'; g.fillRect(x, y0 + h - bh, bw, bh); g.fillStyle = '#ffd98a'; for (let yy = y0 + h - bh + 4; yy < y0 + h - 4; yy += 6) for (let xx = x + 3; xx < x + bw - 3; xx += 5) if (r() < .34) g.fillRect(xx, yy, 2, 3); }
      const tx = c - 250, tb = y0 + h; g.fillStyle = '#1c2a6a'; g.fillRect(tx - 26, tb - h * .62, 52, h * .62); g.fillStyle = '#f08a2c'; g.fillRect(tx - 20, tb - h * .7, 40, h * .09); g.fillStyle = '#39d0e0'; g.fillRect(tx - 9, tb - h * .86, 18, h * .17); g.fillStyle = '#3f6fe8'; g.fillRect(tx - 2.5, tb - h * .99, 5, h * .14);
      g.fillStyle = '#ffd98a'; for (let yy = tb - h * .6; yy < tb - 6; yy += 7) for (let xx = tx - 22; xx < tx + 22; xx += 6) if (r() < .5) g.fillRect(xx, yy, 2.4, 3.4);
      g.globalCompositeOperation = 'lighter'; glow(g, tx, tb - h * .8, 70, '80,160,255', .5); glow(g, tx - 110, y0 + h * .3, 44, '255,170,80', .5); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#f2a54a'; g.beginPath(); g.ellipse(tx - 110, y0 + h * .3, 15, 17, -.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(180,90,30,.4)'; ell(g, tx - 106, y0 + h * .32, 6, 8); g.fill();
    } else {
      g.fillStyle = '#efe9da'; g.fillRect(x0, y0, x1 - x0, h); g.strokeStyle = 'rgba(150,140,120,.3)'; g.lineWidth = 1; g.beginPath(); for (let x = x0; x <= x1; x += 22) { g.moveTo(x, y0); g.lineTo(x, y0 + h); } for (let yy = y0 + 12; yy < y0 + h; yy += 14) { g.moveTo(x0, yy); g.lineTo(x1, yy); } g.stroke();
      g.fillStyle = s.col; g.fillRect(x0, y0 + 14, x1 - x0, 34); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x0, y0 + 14, x1 - x0, 3); g.fillRect(x0, y0 + 45, x1 - x0, 3);
      g.fillStyle = '#fbf6ea'; g.font = `800 19px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const o of [-420, 0, 420]) g.fillText(s.name.toUpperCase(), c + o, y0 + 32);
      g.fillStyle = '#f2cf2c'; g.fillRect(x0, y0 + h - 10, x1 - x0, 10); g.fillStyle = '#3d5a4c'; for (const o of [-330, 330]) { g.fillRect(c + o - 9, y0, 18, h); g.fillStyle = '#4f7462'; g.fillRect(c + o - 9, y0, 5, h); g.fillStyle = '#3d5a4c'; }
    }
    /* the poster: the real photo, framed on the wall */
    const im = img[s.id], ar = im.ok ? im.width / im.height : .75, ph = Math.min(h - 96, 190), pw = Math.min(ph * ar, L.wide ? 250 : 150), ph2 = pw / ar, px = c - pw / 2, py = y0 + 60 + (h - 78 - ph2) / 2;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(px - 5, py - 3, pw + 14, ph2 + 14); g.fillStyle = '#17161a'; g.fillRect(px - 8, py - 8, pw + 16, ph2 + 16); g.fillStyle = '#fbf6ea'; g.fillRect(px - 5, py - 5, pw + 10, ph2 + 10);
    if (im.ok) g.drawImage(im, px, py, pw, ph2); else { g.fillStyle = s.col; g.fillRect(px, py, pw, ph2); }
    if (i === C.at && !C.move) poster = { x: px - 8, y: py - 8, w: pw + 16, h: ph2 + 16 };
  }
}
function seated(g, x, who, t, mv) {
  const seat = L.seat, j = who === 'j', top = j ? (G.janaTop() ? G.janaTop().top : '#22222a') : '#e9e2d0', jeans = j ? '#27375c' : '#4a6a9c', flr = seat + 92, z = L.wide ? 1.3 : 1.12;
  g.save(); g.translate(x, seat); g.scale(z, z); g.translate(-x, -seat);
  g.fillStyle = jeans; rr(g, x - 26, seat - 18, 52, 26, 12); g.fill(); rr(g, x - 24, seat - 2, 19, flr - seat - 4, 8); g.fill(); rr(g, x + 5, seat - 2, 19, flr - seat - 4, 8); g.fill();
  g.fillStyle = j ? '#8a7a5c' : '#f4f0e6'; rr(g, x - 28, flr - 12, 25, 13, 6); g.fill(); rr(g, x + 3, flr - 12, 25, 13, 6); g.fill();
  g.fillStyle = top; rr(g, x - 24, seat - 78, 48, 70, 16); g.fill(); g.fillStyle = G.people[who].skin; g.fillRect(x - 6, seat - 88, 12, 14);
  if (!j) { g.fillStyle = '#1c1a1e'; rr(g, x - 20, seat - 44, 40, 32, 9); g.fill(); g.strokeStyle = '#1c1a1e'; g.lineWidth = 3; g.beginPath(); g.arc(x, seat - 44, 13, Math.PI, 0); g.stroke(); } else { g.fillStyle = '#17161a'; rr(g, x - 22, seat - 34, 44, 20, 9); g.fill(); }
  g.save(); g.translate(x, seat - 114 + Math.sin(t * (j ? 9 : 2) + (j ? 0 : 1)) * (j ? 1.6 : .6) * (G.RM ? 0 : 1)); if (j) g.scale(-1, 1); G.head(g, who, { r: 25, len: 62, expr: j ? 'joy' : 'smile', blink: !G.RM && ((t + (j ? 0 : 1.7)) % 3.6) < .12, flow: 0, t: t + mv }); g.restore();
  g.restore();
}
function update(dt) {
  const t = G.time, m = C.move;
  if (m) { m.u = Math.min(1, m.u + dt / 3.2); const e = m.u * m.u * (3 - 2 * m.u); C.pos = lerp(m.from, m.to, e); C.speed = Math.sin(m.u * Math.PI); if (!G.RM && Math.random() < dt * 14 * C.speed) tone(70 + Math.random() * 40, .08, 'triangle', .03);
    if (m.u >= 1) { C.at = m.to; C.pos = m.to; C.move = null; C.speed = 0; setStep(); tone(659, .22, 'sine', .07); tone(523, .4, 'sine', .07, .22); } }
  moth.x = lerp(moth.x, L.px - 150 + Math.sin(t * .8) * 12, 1 - Math.exp(-dt * 2)); moth.y = lerp(moth.y, L.wy1 + 30 + Math.sin(t * 2.1) * 8, 1 - Math.exp(-dt * 2));
}
/* ------------------------------------------------------------------ the same ride as a stage set (rooms3d.js)
   The model is the car. This adds everything that changes: the two of them on the bench (painted as ever, on a cut-out), the sign
   and the route map, and the whole world outside the windows, which is moved past the car: tunnel lamps, then each stop's
   platform with its name and its pictures hung as posters (every picture of the stop, each the shape of its photo), and at
   the end the open air, with the skyline, the lit spire and the moon. */
let R3 = null, touched = false;
const SPANU = 190, PX0 = 0, SLOT = [[0], [0, 22.8], [-22.8, 0, 22.8]];                                                    /* from one stop to the next, and where a stop's middle comes to rest along the car, and where on its wall the posters go so that each is seen through a window */
function moth3(g, w, h, t) {
  g.translate(w / 2, h / 2); g.scale(w / 98, h / 98); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 46, '255,214,130', .34 + .08 * Math.sin(t * 6)); g.globalCompositeOperation = 'source-over';
  const f = G.RM ? .6 : Math.abs(Math.sin(t * 17)); g.fillStyle = 'rgba(255,246,214,.94)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * (2 + 4.5 * f), -2, 1.6 + 5 * f, 5.4, d * .5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(d * (1.5 + 3 * f), 4, 1.2 + 3 * f, 3.4, d * -.4, 0, TAU); g.fill(); } g.fillStyle = '#ffd874'; ell(g, 0, 0, 2.2, 4.6); g.fill();
}
function led3(g, text) { g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#17161a'; g.fillRect(0, 0, 320, 32); g.fillStyle = '#ffb53c'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 17; g.font = `800 ${fs}px ${UI}`; while (g.measureText(text).width > 300 && fs > 8) { fs--; g.font = `800 ${fs}px ${UI}`; } g.fillText(text, 160, 17); }
function map3(g, wide) {                                                        /* the route map, 1120 by 56 */
  const n = ST.length, mx0 = 46, mx1 = 1074, my = wide ? 19 : 28, k = wide ? 1 : 2.2, m = C.move; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#c9ccd2'; g.fillRect(0, 0, 1120, 56);
  g.lineCap = 'round'; g.strokeStyle = '#fbf6ea'; g.lineWidth = 5 * k; g.beginPath(); g.moveTo(mx0, my); g.lineTo(mx1, my); g.stroke(); g.strokeStyle = '#d8262c'; g.beginPath(); g.moveTo(mx0, my); g.lineTo(lerp(mx0, mx1, C.pos / (n - 1)), my); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  ST.forEach((s, i) => { const x = lerp(mx0, mx1, i / (n - 1)), on = i === C.at && !m; g.fillStyle = seen.has(s.id) ? '#d8262c' : '#fbf6ea'; g.beginPath(); g.arc(x, my, (on ? 8 : 5.5) * k, 0, TAU); g.fill(); g.strokeStyle = '#17161a'; g.lineWidth = 1.6 * k; g.stroke(); if (wide) { g.fillStyle = '#2c2a3d'; g.font = `${on ? 800 : 600} 10px ${UI}`; g.fillText(s.name, x, my + 20); } });
}
function night3(g, w, h) {                                                      /* above ground: the skyline, the lit spire and the orange moon, as the painted window has them */
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2a2f5c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = R(77); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,250,235,${.3 + .6 * r()})`; g.fillRect(r() * w, r() * h * .6, 1.5, 1.5); }
  for (let x = 0; x < w; x += 14 + r() * 26) { const bw = 12 + r() * 26, bh = h * (.18 + r() * r() * .5); g.fillStyle = r() < .5 ? '#161a36' : '#1e2446'; g.fillRect(x, h - bh, bw, bh); g.fillStyle = '#ffd98a'; for (let yy = h - bh + 4; yy < h - 4; yy += 6) for (let xx = x + 3; xx < x + bw - 3; xx += 5) if (r() < .34) g.fillRect(xx, yy, 2, 3); }
  const tx = w / 2 - 250, tb = h; g.fillStyle = '#1c2a6a'; g.fillRect(tx - 26, tb - h * .62, 52, h * .62); g.fillStyle = '#f08a2c'; g.fillRect(tx - 20, tb - h * .7, 40, h * .09); g.fillStyle = '#39d0e0'; g.fillRect(tx - 9, tb - h * .86, 18, h * .17); g.fillStyle = '#3f6fe8'; g.fillRect(tx - 2.5, tb - h * .99, 5, h * .14);
  g.fillStyle = '#ffd98a'; for (let yy = tb - h * .6; yy < tb - 6; yy += 7) for (let xx = tx - 22; xx < tx + 22; xx += 6) if (r() < .5) g.fillRect(xx, yy, 2.4, 3.4);
  g.globalCompositeOperation = 'lighter'; glow(g, tx, tb - h * .8, 70, '80,160,255', .5); glow(g, tx - 110, h * .3, 44, '255,170,80', .5); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#f2a54a'; g.beginPath(); g.ellipse(tx - 110, h * .3, 15, 17, -.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(180,90,30,.4)'; ell(g, tx - 106, h * .32, 6, 8); g.fill();
}
function station3(i) {                                                          /* a stop, made the first time the train is bound for it */
  const R = R3, my = R.my, T3 = R.T3; if (my.st[i]) return my.st[i]; const s = ST[i], wall = R.at('wall'), grp = new T3.Group(), X = my.st[i] = { grp, i, posters: [] }, col = c => new T3.Color(c).convertSRGBToLinear();
  const body = R.named[s.night ? 'deck' : 'station'].clone(); body.visible = true; grp.add(body); R.root.add(grp);
  if (s.night) { const c = document.createElement('canvas'); c.width = 1984; c.height = 414; const g = c.getContext('2d'); g.scale(1.6, 1.6); night3(g, 1240, 259); const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding;
    const sky = new T3.Mesh(new T3.PlaneGeometry(220, 46), new T3.MeshBasicMaterial({ map: tex, toneMapped: false })); sky.position.set(38, wall.y + 19, wall.z - 34); grp.add(sky); }
  else { const c = document.createElement('canvas'); c.width = 2048; c.height = 64; const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding;
    X.paint = () => { const g = c.getContext('2d'); g.fillStyle = s.col; g.fillRect(0, 0, 2048, 64); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, 2048, 5); g.fillRect(0, 59, 2048, 5); g.fillStyle = '#fbf6ea'; g.font = `800 35px ${UI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const o of [-560, 0, 560]) g.fillText(s.name.toUpperCase(), 1024 + o, 34); tex.needsUpdate = true; }; X.paint();
    const band = new T3.Mesh(new T3.PlaneGeometry(104, 3.25), new T3.MeshBasicMaterial({ map: tex, toneMapped: false })); band.position.set(0, wall.y + 20.1, wall.z + .14); grp.add(band); }
  /* its pictures: all of them, side by side, each frame the shape of its photo */
  const ims = s.items.map(() => new Image()); let left = ims.length;
  const hang = () => { if (--left || !R3 || R3.my !== my) return; const dims = ims.map(im => { const a = im.width && im.height ? im.width / im.height : .75, h = a < 1 ? 10.2 : a < 1.5 ? 9.3 : 7.5; return [h * a, h]; }), cy = wall.y + 12.6, dz = s.night ? 1.4 : .22, slot = SLOT[Math.min(3, dims.length) - 1];
    dims.forEach(([w, h], k) => { const it = s.items[k], name = `ny${i}_${k}`, x = slot[k % slot.length] - w / 2; R.data.frames.push({ n: name, p: [x + w / 2, cy, wall.z + dz], u: [1, 0, 0], v: [0, 1, 0], w, h });
      const fr = R.hang(name, `media/ny_${it.id}.jpg`, { tip: it.title, play: it.media === 'clip', tap: () => { if (!busy() && !C.move && C.at === i) look(k); } }); grp.add(fr.mesh); X.posters.push(fr);
      const back = new T3.Mesh(new T3.BoxGeometry(w + 1.1, h + 1.1, .2), new T3.MeshBasicMaterial({ color: col('#17161a') })); back.position.z = -.16; const mat = new T3.Mesh(new T3.PlaneGeometry(w + .6, h + .6), new T3.MeshBasicMaterial({ color: col('#fbf6ea') })); mat.position.z = -.03; fr.mesh.add(back, mat);
      if (s.night) for (const sg of [-1, 1]) { const post = new T3.Mesh(new T3.BoxGeometry(.4, cy - wall.y, .4), new T3.MeshBasicMaterial({ color: col('#2c3a36') })); post.position.set(x + w / 2 + sg * w * .3, (cy + wall.y) / 2 - h * .25, wall.z + dz - .5); grp.add(post); } }); };
  ims.forEach((im, k) => { im.onload = im.onerror = hang; im.src = `media/ny_${s.items[k].id}.jpg`; });
  return X;
}
function set3() {
  const R = R3, my = R.my, T3 = R.T3, col = c => new T3.Color(c).convertSRGBToLinear(); my.cam = ''; my.at = -1; my.ledKey = my.mapKey = '';
  if (my.made) return; my.made = true; my.st = []; R.named.station.visible = false; R.named.deck.visible = false;
  my.led = document.createElement('canvas'); my.led.width = 640; my.led.height = 64; R.hang('led', my.led, { tap: false }); my.map = document.createElement('canvas'); my.map.width = 2240; my.map.height = 112; R.hang('map', my.map, { tap: false });
  const pr = R.at('pair'), mo = R.at('moth'), mp = R.at('map'), tun = R.at('tunnel');
  for (const who of ['f', 'j']) my[who] = R.person(who, { at: [pr.x + (who === 'j' ? 2.75 : -2.75), pr.y, pr.z - .9], h: 14.6, state: Object.assign({ sit: 1, seat: 5.25, yaw: who === 'j' ? -.22 : .22, look: [0, 0], outfit: 'run', bib: false }, who === 'j' ? { base: { top: '#fbf8f0', dark: '#e2dccc', leg: '#4a6694', shoe: '#f4f0e6' } } : { colors: { top: '#23232b', dark: '#131318', leg: '#46618e', shoe: '#8a5a38' } }) }); my.ease = 0;
  my.moth = R.actor({ at: [mo.x, mo.y - 6.45, mo.z], w: 12.9, h: 12.9, cw: 128, ch: 128, shadow: false, turn: 1, draw: moth3 }); my.moth.mesh.material.alphaTest = .01; my.moth.mesh.material.depthWrite = false; my.moth.mesh.renderOrder = 7;
  /* the route map takes taps: behind where the train is for the stop before, ahead of it for the next */
  my.zone = [-1, 1].map(d => { const m = new T3.Mesh(new T3.PlaneGeometry(10, 10), new T3.MeshBasicMaterial({ visible: false })); m.position.set(0, mp.y, mp.z + .5); R.root.add(m); return R.hot(m, { name: d < 0 ? 'prev' : 'next', tip: d < 0 ? 'Back a stop' : 'Next stop', free: true, pad: 1, tap: () => { if (!busy()) ride(C.at + d); } }); });
  /* the tunnel: lamps and ribs that come round again, and three cables */
  const flat = (w, h, c) => new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: col(c), toneMapped: false })); my.lamps = []; my.ribs = []; my.tun = tun;
  for (let k = 0; k < 11; k++) { const m = flat(1.2, .34, '#ffdc96'); m.position.set(0, tun.y + 17.6, tun.z + .2); R.root.add(m); my.lamps.push(m); } for (let k = 0; k < 6; k++) { const m = flat(1.5, 30, '#3a3d48'); m.position.set(0, tun.y + 12, tun.z + .1); R.root.add(m); my.ribs.push(m); }
  my.cables = [16, 14.2, 4.4].map(y => { const m = flat(150, .2, '#5a606e'); m.position.set(0, tun.y + y, tun.z + .05); R.root.add(m); return m; });
  if (document.fonts && document.fonts.load) document.fonts.load('800 19px Nunito').then(() => { for (const X of my.st) if (X && X.paint) X.paint(); my.ledKey = my.mapKey = ''; }).catch(() => { /* the fallback face is fine */ });
}
function frame3(dt) {
  const R = R3, my = R.my, t = G.time, m = C.move, wide = G.W > G.H, n = ST.length;
  /* the stops: the one she is at, the one she is bound for, and its neighbours made ready while the train stands */
  station3(C.at); if (m) station3(m.to); if (!m && my.at !== C.at) { my.at = C.at; for (const j of [C.at - 1, C.at + 1]) if (j >= 0 && j < n) station3(j); R.keysDirty = true; }
  for (const X of my.st) { if (!X) continue; X.grp.position.x = PX0 + (X.i - C.pos) * SPANU; X.grp.visible = Math.abs(X.i - C.pos) < .62; for (const fr of X.posters) fr.hot.on = !m && C.at === X.i; }
  /* the tunnel between them, until the line comes up into the open before the last stop */
  { const X0 = C.pos * SPANU - PX0, end = (n - 1.52) * SPANU, put = (list, gap, off, grow) => { const k0 = Math.floor((X0 - 60) / gap); list.forEach((o, j) => { const X = (k0 + j) * gap + off; o.position.x = X - X0; o.visible = X < end && X > -90; o.scale.x = 1 + grow * C.speed; }); };
    put(my.lamps, 13, 0, 4); put(my.ribs, 26, 6.5, .8); for (const o of my.cables) o.visible = X0 < end - 60; }
  /* the sign and the map */
  { const text = m ? `NEXT STOP: ${ST[m.to].name.toUpperCase()}` : `THIS IS: ${ST[C.at].name.toUpperCase()}`; if (text !== my.ledKey) { my.ledKey = text; led3(my.led.getContext('2d'), text); R.frames.led.tex.needsUpdate = true; }
    const key = `${C.at}|${m ? C.pos.toFixed(3) : ''}|${seen.size}|${wide}`; if (key !== my.mapKey) { my.mapKey = key; map3(my.map.getContext('2d'), wide); R.frames.map.tex.needsUpdate = true; }
    const x0 = -31, x1 = 31, xa = lerp(-28.45, 28.45, C.at / (n - 1)); my.zone.forEach((h, k) => { const a = k ? xa + .9 : x0, b = k ? x1 : xa - .9; h.on = !m && (k ? C.at < n - 1 : C.at > 0); h.o.position.x = (a + b) / 2; h.o.scale.set(Math.max(.5, b - a) / 10, .34, 1); }); }
  /* the car: the straps swing and it shakes a little at speed; on a tall screen the view stays on the two of them and the posters */
  R.mover('straps').on = C.speed; R.root.position.y = G.k3.GROUND + (G.RM ? 0 : Math.sin(t * 31) * .012 * C.speed);
  { const k = ST[m ? m.to : C.at].items.length, want = wide || k > 2 ? 'home' : k > 1 ? 'two' : 'near'; if (want !== my.cam) { my.cam = want; if (want === 'home') R.home(); else R.focus([want === 'two' ? 5.5 : -5.5, R.at('floor').y + 10.4, 0], want === 'two' ? .76 : .47); if (G.RM) R.snap(); } }
  { const mo = R.at('moth'), q = my.moth.mesh.position; q.x = mo.x + Math.sin(t * .8) * 1.2; q.y = mo.y - 6.45 + Math.sin(t * 2.1) * .8; }
  /* the train rocks them; between stops Jana's head goes down on her friend's shoulder, and up again when the doors open */
  { const m = C.move ? 1 : 0, w = G.RM ? 0 : 1, q = my.ease = lerp(my.ease, m, 1 - Math.exp(-dt * 2.2)), rock = Math.sin(G.time * 7.3) * .012 * q * w + Math.sin(G.time * 2.1) * .03 * q * w, j = my.j.state, f = my.f.state; j.roll = .17 * q + rock; j.tilt = .3 * q; j.look = [.12 - .1 * q, .06 * q]; j.expr = q > .6 ? 'joy' : 'smile'; f.roll = -.05 * q + rock; f.tilt = -.12 * q; f.look = [-.12, .04 * q]; }
  R.frame(dt);
}
function frame(dt) {
  if (!L) return; if (!R3 && !touched && !C.move && $('sview').hidden && $('send').hidden && G.room3 && G.room3.ready('city')) { G.scenes.city.leave(); G.scenes.city.enter(); return; }
  update(dt); if (R3) { frame3(dt); return; }
  const t = G.time, g = cx, k = S * G.DPR, sh = G.RM ? 0 : Math.sin(t * 31) * 1.2 * C.speed, y0 = L.wy0, y1 = L.wy1;
  g.setTransform(k, 0, 0, k, 0, sh * k); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  /* the car: steel walls, the long window, the bench */
  let gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#c9ccd2'); gr.addColorStop(.5, '#b4b8c0'); gr.addColorStop(1, '#9a9ea8'); g.fillStyle = gr; g.fillRect(0, -4, VW, VH + 8);
  g.save(); g.beginPath(); g.rect(0, y0, VW, L.wh); g.clip(); outside(g, t); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(VW * .1, y0); g.lineTo(VW * .22, y0); g.lineTo(VW * .1, y1); g.lineTo(-VW * .02, y1); g.fill(); g.restore();
  g.fillStyle = '#8f949c'; g.fillRect(0, y0 - 8, VW, 8); g.fillRect(0, y1, VW, 8); for (let x = VW / 2 % 380 - 380; x < VW + 20; x += 380) { if (Math.abs(x - L.px) < 150) continue; g.fillStyle = '#a9aeb6'; g.fillRect(x - 13, y0, 26, L.wh); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x - 13, y0, 4, L.wh); }
  g.fillStyle = 'rgba(60,64,74,.25)'; g.fillRect(0, y1 + 8, VW, 4);
  /* route map and the sign */
  const m = C.move, cur = ST[C.at], led = m ? `NEXT STOP: ${ST[m.to].name.toUpperCase()}` : `THIS IS: ${cur.name.toUpperCase()}`;
  g.font = `800 12px ${UI}`; const lw = Math.min(VW - 24, g.measureText(led).width + 34); g.fillStyle = '#17161a'; rr(g, VW / 2 - lw / 2, L.ty, lw, 26, 6); g.fill(); g.fillStyle = '#ffb53c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(led, VW / 2, L.ty + 13.5);
  const mw = Math.min(560, VW / 2 - 60), mx0 = L.wide ? VW / 2 - mw : 30, mx1 = L.wide ? VW / 2 + mw : VW - 30, my = L.ty + 46; g.strokeStyle = '#fbf6ea'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx0, my); g.lineTo(mx1, my); g.stroke(); g.strokeStyle = '#d8262c'; g.lineWidth = 5; g.beginPath(); g.moveTo(mx0, my); g.lineTo(lerp(mx0, mx1, C.pos / (ST.length - 1)), my); g.stroke();
  ST.forEach((s, i) => { const x = lerp(mx0, mx1, i / (ST.length - 1)), on = i === C.at && !m; g.fillStyle = seen.has(s.id) ? '#d8262c' : '#fbf6ea'; g.beginPath(); g.arc(x, my, on ? 8 : 5.5, 0, TAU); g.fill(); g.strokeStyle = '#17161a'; g.lineWidth = 1.6; g.stroke(); if (L.wide) { g.fillStyle = '#2c2a3d'; g.font = `${on ? 800 : 600} 9.5px ${UI}`; g.fillText(s.name, x, my + 16); } });
  /* bench, the two of them, the floor */
  const seat = L.seat; g.fillStyle = '#8f949c'; g.fillRect(0, seat + 16, VW, 12); gr = g.createLinearGradient(0, seat - 40, 0, seat + 20); gr.addColorStop(0, '#f08a2c'); gr.addColorStop(1, '#d86a1c'); g.fillStyle = gr; rr(g, -10, seat - 44, VW + 20, 62, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, seat - 44, VW, 4); g.fillStyle = '#f2b02c'; for (let x = VW / 2 % 150 - 150; x < VW; x += 150) g.fillRect(x, seat - 44, 3, 62);
  g.fillStyle = '#3a3c44'; g.fillRect(0, seat + 28, VW, 66); g.fillStyle = '#26272e'; g.fillRect(0, seat + 92, VW, VH - seat); const r = R(13); for (let i = 0; i < VW * .25; i++) { g.fillStyle = `rgba(255,255,255,${.05 + r() * .12})`; g.fillRect(r() * VW, seat + 94 + r() * (VH - seat - 94), 1.6, 1.6); }
  seated(g, L.gx, 'f', t, 0); seated(g, L.gx + (L.wide ? 108 : 92), 'j', t, 1.3);
  /* a pole in the foreground */
  const px = L.wide ? L.gx + 250 : 14; gr = g.createLinearGradient(px - 7, 0, px + 7, 0); gr.addColorStop(0, '#f4f6f8'); gr.addColorStop(.5, '#b4bac4'); gr.addColorStop(1, '#7d838e'); g.fillStyle = gr; g.fillRect(px - 7, -4, 14, VH + 8);
  if (poster) { const pu = .5 + .5 * Math.sin(t * 5); g.strokeStyle = `rgba(255,240,190,${.55 + .4 * pu})`; g.lineWidth = 3; rr(g, poster.x - 5 - pu * 3, poster.y - 5 - pu * 3, poster.w + 10 + pu * 6, poster.h + 10 + pu * 6, 6); g.stroke(); }
  g.globalCompositeOperation = 'lighter'; glow(g, moth.x, moth.y, 46, '255,214,130', .34 + .08 * Math.sin(t * 6)); g.globalCompositeOperation = 'source-over';
  { const f = G.RM ? .6 : Math.abs(Math.sin(t * 17)); g.fillStyle = 'rgba(255,246,214,.94)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(moth.x + d * (2 + 4.5 * f), moth.y - 2, 1.6 + 5 * f, 5.4, d * .5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(moth.x + d * (1.5 + 3 * f), moth.y + 4, 1.2 + 3 * f, 3.4, d * -.4, 0, TAU); g.fill(); } g.fillStyle = '#ffd874'; ell(g, moth.x, moth.y, 2.2, 4.6); g.fill(); }
  G.paper(g, .36);
}

const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; };
const busy = () => !active || !$('sview').hidden || !$('send').hidden;
cv.addEventListener('pointerdown', e => { if (busy() || !poster) return; const [x, y] = pt(e); if (x > poster.x - 14 && x < poster.x + poster.w + 14 && y > poster.y - 14 && y < poster.y + poster.h + 14) look(); });
addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey) return;
  if (!$('sview').hidden) { if (e.key === 'Escape') closeView(); else if (e.key === 'ArrowRight' && view.i < view.st.items.length - 1) { view.i++; show(); } else if (e.key === 'ArrowLeft' && view.i > 0) { view.i--; show(); } return; }
  if (busy() || (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return;
  if (e.key === 'ArrowRight') ride(C.at + 1); else if (e.key === 'ArrowLeft') ride(C.at - 1); else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); look(); }
});
const soundLabel = () => { $('ssound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('ssound').setAttribute('aria-pressed', G.sound); };
$('ssound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
$('sleave').addEventListener('click', () => G.go('map'));
$('sprev').addEventListener('click', () => ride(C.at - 1)); $('snext').addEventListener('click', () => ride(C.at + 1)); $('slook').addEventListener('click', look);
$('sp').addEventListener('click', () => { if (view && view.i > 0) { view.i--; show(); } }); $('sn').addEventListener('click', () => { if (view && view.i < view.st.items.length - 1) { view.i++; show(); } });
$('sclose').addEventListener('click', closeView); $('sview').addEventListener('click', e => { if (e.target === $('sview')) closeView(); });
$('sstay').addEventListener('click', () => { $('send').hidden = true; }); $('sback').addEventListener('click', () => { $('send').hidden = true; G.go('map'); });

G.scenes.city = {
  frame, resize: layout,
  enter() { active = true; touched = false; $('sui').hidden = false; R3 = G.room3 ? G.room3.open('city', 'The subway car, as a small stage set, with the two of them on the bench. The posters on the platform outside the windows can be tapped, and so can the route map over the windows.') : null; layout(); if (R3) set3(); setStep(); soundLabel(); moth.x = L.px - 150; moth.y = L.wy1 + 30; if (document.fonts && document.fonts.load) { document.fonts.load('800 19px Nunito'); document.fonts.load('600 10px Nunito'); } },
  leave() { active = false; if (!$('sview').hidden) closeView(); $('send').hidden = true; $('sui').hidden = true; if (R3) { R3.root.position.y = G.k3.GROUND; R3.close(); R3 = null; } },
  debug: { C, ST, seen, ride, look, get poster() { return poster; }, get S() { return S; }, get R3() { return R3; } }
};
})();
