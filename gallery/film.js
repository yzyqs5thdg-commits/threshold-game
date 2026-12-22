/* film.js — the opening. One line, never lifted from the paper, that is the sea, then an aeroplane, a city, supper, a toast, a boat, the two
   of them; and at last the shore of the island, drawn in pencil, which fills with colour when she opens the map. A tap goes straight there.
   It also covers the time the island takes to load. Nothing here is a picture file: each drawing is a path, and the line is walked from one to the next. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, sm, R, TAU } = G, c01 = v => clamp(v, 0, 1);
const wave = 'c60 0 70 -90 120 -90 c45 0 40 55 8 50 c-30 -5 -10 -40 20 -30 c20 8 10 70 52 70 ';
/* each: the line, on a sheet 1000 by 600; the washes of colour laid under it [x, y, across, down, colour]; and how long it stays */
const SHOTS = [
  { d: 'M0 430 ' + wave.repeat(5), wash: [[330, 420, 300, 70, '#7cc4cf'], [700, 440, 280, 80, '#4f9fc0'], [560, 180, 70, 70, '#f6c66a']], stay: .35 },
  { d: 'M0 470 C200 470 330 440 420 360 C500 290 470 190 400 200 C330 210 350 320 450 330 C560 340 640 270 700 215 L685 165 L728 192 L800 150 L715 62 L752 50 L860 118 L930 85 C962 74 976 96 950 110 L882 150 L902 272 L870 282 L820 186 L742 232 L700 215 C780 330 900 440 1000 470', wash: [[380, 250, 230, 100, '#cfe3ee'], [830, 150, 130, 80, '#f0a08a'], [620, 420, 260, 50, '#bcd8e6']], stay: .4 },
  { d: 'M0 470 H150 V300 H220 V230 H290 V360 H340 V180 H375 V140 H395 V50 V140 H415 V180 H450 V330 H510 V300 H500 V250 L530 212 L560 250 V300 H550 V380 H620 V210 L660 130 L700 210 V400 H760 V290 H840 V470 H1000', wash: [[260, 370, 130, 110, '#c56a78'], [400, 300, 90, 170, '#f0a070'], [660, 320, 110, 150, '#8a6aa8'], [790, 390, 90, 80, '#e58a72'], [540, 150, 60, 60, '#fbd98a']], stay: .45 },
  { d: 'M0 470 H400 C290 440 250 370 240 290 H330 C330 225 400 225 400 290 C400 210 480 210 480 290 C480 218 560 218 560 290 L820 92 L838 108 L612 290 H760 C750 370 710 440 600 470 H1000', wash: [[500, 380, 235, 90, '#c8452f'], [440, 262, 130, 42, '#f4cf62'], [500, 130, 120, 60, '#f3e6d2']], stay: .4 },
  { d: 'M0 480 H250 H380 H315 V350 C220 350 215 250 235 160 H395 C415 250 410 350 315 350 V480 H655 V350 C560 350 555 250 575 160 H735 C755 250 750 350 655 350 V480 H600 H720 H1000', wash: [[315, 285, 78, 64, '#f0a63c'], [655, 285, 78, 64, '#8c1f38'], [485, 120, 60, 50, '#fbe3a0']], stay: .45 },
  { d: 'M0 430 C120 415 220 445 340 430 L300 370 L480 370 L480 110 C610 180 655 280 655 345 L480 345 L480 370 L705 370 C692 410 668 430 640 430 C760 445 880 415 1000 430', wash: [[560, 260, 95, 110, '#fbf0d8'], [500, 398, 190, 34, '#d8573f'], [500, 465, 420, 46, '#5fb4c8'], [250, 170, 70, 70, '#f8b850']], stay: .35 },
  { d: 'M0 570 H175 C185 480 235 440 300 425 C240 400 215 330 232 250 C250 140 320 92 400 95 C330 130 300 200 310 262 C320 330 368 362 412 356 C462 345 482 290 478 230 C474 170 440 128 400 95 C500 90 545 170 538 260 C534 330 560 380 536 425 C520 330 528 210 560 160 C590 104 640 82 690 95 C622 120 592 200 600 262 C610 330 656 360 702 353 C752 345 776 290 772 230 C770 170 735 122 690 95 C790 85 842 170 836 270 C832 340 850 390 830 430 C880 446 908 490 914 570 H1000',
    wash: [[352, 520, 172, 88, '#cdb48e'], [732, 520, 172, 88, '#3b4880'], [388, 255, 158, 172, '#3a3348'], [690, 258, 156, 176, '#b0713c'], [396, 238, 88, 122, '#e8be98', 1], [690, 240, 88, 122, '#f7d7bf', 1]], stay: 1, faces: [[394, 245], [688, 245]] },
  { d: 'M0 430 C200 430 380 440 500 470 C380 380 300 300 320 210 C340 120 460 120 500 220 C540 120 660 120 680 210 C700 300 620 380 500 470 C620 440 800 430 1000 430', wash: [[500, 280, 170, 150, '#e0457b']], stay: .4 },
  { d: 'M0 452 C90 440 150 470 240 440 C310 415 330 455 410 438 C480 424 540 462 610 440 C690 415 730 460 800 444 C870 430 930 456 1000 446', wash: [], stay: .15 }
];
const N = 560, SIDE = 40, MORPH = .72;
function trace(d) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), n = N - 2 * SIDE, P = new Float32Array(N * 2); for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / (n - 1)); P[(i + SIDE) * 2] = q.x; P[(i + SIDE) * 2 + 1] = q.y; }
  for (let i = 0; i < SIDE; i++) { const a = -900 * (1 - i / SIDE), b = 1000 + 900 * (i + 1) / SIDE; P[i * 2] = a; P[i * 2 + 1] = P[SIDE * 2 + 1] + Math.sin(a * .02) * 6; P[(N - SIDE + i) * 2] = b; P[(N - SIDE + i) * 2 + 1] = P[(N - SIDE - 1) * 2 + 1] + Math.sin(b * .02) * 6; } return P; }
/* a wash: thin layers of an uneven shape, one over another, each with a darker edge where the water stopped */
function washes(list, s, W, H, ox, oy, r) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.globalCompositeOperation = 'multiply';
  for (const [x, y, a, b, col, lift] of list) { const v = r() * 9; if (lift) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(ox + x * s, oy + y * s, a * .97 * s, b * .97 * s, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'multiply'; }        /* lifted: the paper is dry there before this colour goes on */
    for (let k = 0; k < 5; k++) { g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * TAU, e = (1 - k * .055) * (1 + .09 * Math.sin(q * 3 + v + k) + .055 * Math.sin(q * 7 - v * 2 + k * 2) + .03 * Math.sin(q * 17 + v * 5 + k * 3)); g.lineTo(ox + (x + Math.cos(q) * a * e) * s, oy + (y + Math.sin(q) * b * e) * s); } g.closePath(); g.globalAlpha = .2; g.fillStyle = col; g.fill(); if (k < 2) { g.globalAlpha = .13; g.strokeStyle = col; g.lineWidth = 3 * s + 1; g.stroke(); } } }
  return c;
}
let on = false, still = null;
function play() {
  if (on || G.RM) return false; on = true;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), title = document.getElementById('title'), hud = document.getElementById('mapui'); cv.id = 'film'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A line drawing that turns from the sea into an aeroplane, a city, supper, two glasses, a boat and two friends. Tap to skip it.');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:7;cursor:pointer;touch-action:manipulation;transition:opacity 1s ease'; document.body.append(cv); document.body.classList.add('drawn'); title.classList.add('wait');
  let W, H, s, ox, oy, S, F, paper, t = 0, last = 0, over = 0, gone = false, quick = false; const P = SHOTS.map(q => trace(q.d)), cur = new Float32Array(N * 2), r = R(12), nz = Array.from({ length: 256 }, () => r() - .5);
  const fit = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = cv.width = Math.round(G.W * d); H = cv.height = Math.round(G.H * d); s = Math.min(W / 760, H / 700); ox = W / 2 - 500 * s; oy = H * .5 - 310 * s; S = SHOTS.map((q, i) => null); F = d;
    paper = document.createElement('canvas'); paper.width = W; paper.height = H; const p = paper.getContext('2d'); p.fillStyle = '#f8f2e4'; p.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { p.fillStyle = i % 2 ? 'rgba(120,95,60,.05)' : 'rgba(255,255,255,.35)'; p.fillRect(r() * W, r() * H, 1 + r() * 3 * d, 1 + r() * d); } const v = p.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, Math.hypot(W, H) * .6); v.addColorStop(0, 'rgba(140,110,70,0)'); v.addColorStop(1, 'rgba(140,110,70,.16)'); p.fillStyle = v; p.fillRect(0, 0, W, H); };
  fit(); const start = 1.15, times = []; let at = start; SHOTS.forEach((q, i) => { times.push(at); at += q.stay + MORPH; }); const len = at - MORPH + .1;
  const wash = i => S[i] || (S[i] = washes(SHOTS[i].wash, s, W, H, ox, oy, R(40 + i)));
  const paint = () => {
    let i = 0; while (i < SHOTS.length - 1 && t >= times[i + 1] - MORPH) i++; const m = i > 0 ? c01((t - (times[i] - MORPH)) / MORPH) : 1, A = P[Math.max(0, i - 1)], B = P[i], boil = Math.floor(t * 9), drawnTo = t < start ? Math.floor(N * Math.pow(t / start, .8)) : N; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(paper, 0, 0);
    g.globalCompositeOperation = 'multiply'; if (i > 0 && m < 1) { g.globalAlpha = Math.pow(1 - m, 2); g.drawImage(wash(i - 1), 0, 0); } const b = i === 0 ? c01((t - .6) / .7) : c01((m - .35) / .65); if (b > 0 && SHOTS[i].wash.length) { g.globalAlpha = b; const k = .93 + .07 * sm(b); g.setTransform(k, 0, 0, k, W / 2 * (1 - k), H / 2 * (1 - k)); g.drawImage(wash(i), 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (let n = 0; n < N; n++) { const u = n / N, q = sm(c01(m * 1.7 - u * .7)), fl = Math.sin(q * Math.PI), j = (n >> 2) + boil * 37, jx = nz[j & 255] * 2.6, jy = nz[(j + 91) & 255] * 2.6; let x = lerp(A[n * 2], B[n * 2], q), y = lerp(A[n * 2 + 1], B[n * 2 + 1], q); x += Math.sin(u * 19 + t * 3) * 26 * fl; y += Math.cos(u * 15 - t * 4) * 34 * fl; cur[n * 2] = ox + (x + jx) * s; cur[n * 2 + 1] = oy + (y + jy + (i === 0 ? Math.sin(x * .012 - t * 4) * 7 : 0)) * s; }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2c2a3d'; for (let n = 1; n < drawnTo; n += 3) { g.lineWidth = s * (4.6 + nz[(n * 3 + boil) & 255] * 2.6); g.beginPath(); g.moveTo(cur[n * 2 - 2], cur[n * 2 - 1]); for (let q = n; q < Math.min(n + 3, drawnTo); q++) g.lineTo(cur[q * 2], cur[q * 2 + 1]); g.stroke(); }
    const f = SHOTS[i].faces, a = f ? c01((m - .75) * 4) * (i < SHOTS.length - 1 ? 1 : 1) : 0; if (a > 0) { g.globalAlpha = a; g.lineWidth = s * 4.6; f.forEach(([x, y], n) => { const X = ox + x * s, Y = oy + y * s, w = Math.sin(t * 3 + n) * 2 * s; for (const d of [-1, 1]) { g.beginPath(); g.arc(X + d * 34 * s, Y + 8 * s + w, 14 * s, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.fillStyle = 'rgba(224,90,110,.28)'; g.beginPath(); g.arc(X + d * 44 * s, Y + 30 * s + w, 13 * s, 0, TAU); g.fill(); } g.beginPath(); g.arc(X, Y + 30 * s + w, 17 * s, Math.PI * .1, Math.PI * .9); g.stroke(); }); g.globalAlpha = 1; }
  };
  const ready = () => !G.k3 || !G.k3.ok || !G.k3.mapReady || G.k3.mapReady();
  /* the island behind is drawn a few times as soon as it has loaded, so that everything is ready; then it waits, and the line has the machine to itself */
  let warm = 0; still = () => !gone && ready() && ++warm > 3;
  const finish = () => { if (gone) return; gone = true; if (G.scenes.map && location.hash.slice(1) !== '' && location.hash !== '#map') { cv.remove(); done(); return; } if (G.arrive && G.k3 && G.k3.ok && !G.started) G.arrive.sketch(); else document.body.classList.remove('drawn');
    /* let the pencil map be drawn once underneath before the paper goes */
    requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.opacity = 0; cv.style.pointerEvents = 'none'; title.classList.remove('wait'); setTimeout(() => { cv.remove(); done(); }, 1050); })); };
  const done = () => { on = false; removeEventListener('resize', fit); };
  const tick = now => { const dt = Math.min(.08, last ? (now - last) / 1000 : .016); last = now; t += dt * (quick ? 3 : 1); try { paint(); } catch (err) { console.error('the opening failed', err); gone = false; finish(); return; } if (t >= len) { over += dt; if (ready() || over > 9) { finish(); } } if (on && cv.isConnected && !(gone && cv.style.opacity === '0' && over > 1.2)) requestAnimationFrame(tick); };
  cv.addEventListener('pointerdown', () => { if (t < times[times.length - 1] - MORPH) { t = times[times.length - 1] - MORPH; } quick = true; });
  addEventListener('keydown', function k(e) { if (!on) { removeEventListener('keydown', k); return; } if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { t = Math.max(t, times[times.length - 1]); e.preventDefault(); } }); addEventListener('resize', fit); 
  /* the whole of it once; after that she has seen it, and only the end is drawn */
  try { if (localStorage.getItem('jana-film')) t = times[6] - MORPH; localStorage.setItem('jana-film', '1'); } catch (e) { /* then it is simply shown again */ }
  requestAnimationFrame(tick);
  play.at = v => { t = v; paint(); }; play.len = len; play.cv = cv; play.times = times; return true;
}
/* put it away at once, and leave the map as it is */
function stop() { if (!on) return; on = false; play.cv.remove(); document.getElementById('title').classList.remove('wait'); document.body.classList.remove('drawn'); }
G.film = { play, stop, SHOTS, get hold() { return on && !!still && still(); } };
})();
