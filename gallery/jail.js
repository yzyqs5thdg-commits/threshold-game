/* The jail. One round too many at the bar and the two of them are booked: mugshots first, then a cell guarded by
   a sleeping pigeon in a cap. Drink some water, pass the sobriety test, and bail is paid in scallion dumplings. */
(() => {
'use strict';
const G = window.G; if (!G || !G.stage) return;
const { cv, cx, lerp, clamp, sm, TAU, tone } = G;
const $ = id => document.getElementById(id);
const UI = '"Nunito", "Avenir Next", system-ui, sans-serif', DISPLAY = '"Fraunces", "Iowan Old Style", Georgia, serif';
const FACES = [{ id: 'innocent', name: 'Innocent' }, { id: 'side', name: 'Side-eye' }, { id: 'tongue', name: 'Tongue out' }, { id: 'laugh', name: 'Can’t keep a straight face' }];
const CHARGES = ['Drunk and extremely loud', 'Singing on the subway', 'Ordering one more. Four times.', 'Telling the bartender she is our best friend', 'Attempted adoption of a pigeon', 'Dancing at Table for two', 'Calling a wine flight research', 'Impersonating a UN delegate', 'Crying about how much we love each other'];
/* the sobriety test is a memory game made of things Jana has really said: each pair is the start of a line and how it ended */
const QUOTES = [
  ['TSA: Are you drunk?????', 'Just little tipsy'],
  ['Meher: Do you have a coin?', 'No, but I have an Adderall pill'],
  ['Meher: That\u2019s so rude', 'Thank you so much'],
  ['Meher: Come sit next to me', 'I\u2019m okay'],
  ['If you were a character,', 'you\u2019d be a witch'],
  ['I know I\u2019m kind of quiet', 'but in my head I\u2019m singing Lana Del Rey'],
  ['There were 2 seconds of silence, so', 'Opa Gangnam Style'],
  ['I won\u2019t speak', 'Periodddd'],
  ['Why are you so short?', 'There was a war so I stopped growing'],
  ['How God speaks of me:', '11/10, would smash'],
  ['4 drinks is my maximum', 'Cheers to that'],
  ['Go pray to whatever god you pray to', 'and then pray to mine'],
  ['Do you want your ashes scattered in the C line', 'so that way you\u2019ll go on forever'],
  ['My therapists were like', 'we\u2019re going to friendssss. Clock itttt'],
  ['I\u2019m not a refugee no more, my country got freed', 'Yeahhhhhh babyyyy'],
  ['Screams in a bar:', 'I\u2019M JUST HORNYYYYYYYY'],
  ['Mars was', 'underground ????'],
  ['Urgabhiyysjaburhggh, I wanna be a part of it', 'NEW YORK, NEW YORK'],
  ['Bakri. Halal bakri,', 'YMCAAAAAA'],
  ['Your answers', 'have been prayed'],
  ['If I was the president of Syria and you were the president of India,', 'we\u2019d be allies <3'],
  ['No matter what you say, I know deep down', 'I \u201ctouch\u201d your soul'],
  ['You\u2019ve stopped writing about me,', 'I\u2019m sad'],
  ['Meher: When you come to India you\u2019re gonna sm fun', 'Lo lu luh x3'],
  ['I\u2019m so happy. I know we\u2019re not doing anything', 'but I\u2019m so happy we\u2019re here'],
  ['Meher: I\u2019m going kill myself', 'Can I watch'],
  ['Showed me a traumatic meme about killing kids', 'because you have means to make more'],
  ['Have you ever poured 7 up on people dying from tear gas.', 'No??? Fuck u!!'],
  ['We will jump off a building together', 'making a Heart'],
  ['All the explosions impacted my ear drumsss.', 'Clockkk ittttt. Pooja what is this behaviour'],
  ['I had a pregnancy scare', 'before I had sex'],
  ['Cried for 2 hours about her hair', 'and spoke to my grandma about it'],
  ['I think we\u2019re getting harassed a lot', 'in the Bahamas'],
  ['JUST FUCKING SLAPPED ME', 'AT HEIGHTS'],
  ['\u201cA package deal\u201d', 'Rich Lauria, Columbia Professor, 2026'],
  ['Aliya: You both love', 'annoying each other'],
  ['I\u2019ve been to so many therapist, in different countries Saraha,', 'there\u2019s no help khalas'],
  ['I kinda wanna make out with someone', 'to get ready for the Bahamas'],
  ['Slurp (ew).', 'Hey now hey now'],
  ['Took a picture of herself', 'and said same'],
  ['Jana zoned out when I was talking.', 'Then laughed at me'],
  ['I\u2019ve already', 'trauma dumped her'],
  ['Hit my hand', '\ud83d\ude21\ud83d\ude21\ud83d\ude21']
];
const NEED = 6;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let L = null, active = false, T = null, says = [], parts = [], flash = 0;
const fresh = arrested => { const pool = CHARGES.slice(), ch = []; while (ch.length < 3) ch.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return { ph: 'mug', t: 0, face: 'innocent', door: 0, water: 3, found: 0, wob: 0, joy: 0, cards: null, pick: [], lock: 0, peek: 0, msg: '', shown: false, arrested, charges: arrested ? ch : ['Nothing yet. Suspiciously sober.'], mug: null, awake: 0, lights: arrested ? 3 : 0 }; };
const faceOf = () => FACES.find(f => f.id === T.face) || FACES[0];

/* ------------------------------------------------------------------ the station, painted: a wall to stand against, which bars turn into a cell */
const Q = G.stage, A = G.park, X = G.dream, K = G.cast, Tn = G.toon, { P, fill, rnd } = K, { box, dot, gouache } = Tn, { el, inside } = X, { sh, pen, INK } = A, { sin, cos, PI, min, max, abs } = Math;
const V = Q.view(752, 800, 1140), HX = 100, HY = -104, KG = .56, FL = 296, GUARD = [318, 344];
function layout() {
  const land = G.W > G.H * 1.1, left = land ? Math.round(max(G.W * .56, G.W - 620)) : 12, gt = land ? 66 : Math.round(G.H * .46), rowH = land ? clamp((G.H - gt - 96 - 18) / 4, 56, 108) : clamp((G.H - gt - 84 - 18) / 4, 50, 98), gr = $('jlgrid');
  gr.style.left = left + 'px'; gr.style.top = gt + 'px'; gr.style.width = (land ? G.W - left - 16 : G.W - 24) + 'px'; gr.style.gridAutoRows = rowH + 'px'; L = { land, cell: land ? left - 4 : gt - 2 }; $('jlui').style.fontSize = clamp(16 * min(G.W / 430, G.H / 720), 13, 18) + 'px'; fit();
}
function fit() { const k = T ? sm(T.door) : 0, l = L.land; V.fit(0, l ? 34 : lerp(96, 88, k), l ? lerp(G.W, L.cell, k) : G.W, l ? G.H - lerp(138, 84, k) : lerp(G.H - 168, L.cell, k)); }
function lineup(g) { /* the wall with the heights on it */
  const p = box(-214, -372, 428, 668, 0, 1); fill(g, p, '#f6ead2'); inside(g, p, () => { ['6\'0"', '5\'8"', '5\'4"', '5\'0"', '4\'8"', '4\'4"'].forEach((s, i) => { const y = -300 + i * 64; pen(g, `M-214 ${y} H214`, 3, 'rgba(90,50,80,.42)'); pen(g, `M-214 ${y + 32} h34 M214 ${y + 32} h-34`, 2.4, 'rgba(90,50,80,.35)'); g.fillStyle = 'rgba(90,50,80,.75)'; g.font = `800 19px ${UI}`; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(s, -206, y - 3); g.textAlign = 'right'; g.fillText(s, 206, y - 3); }); }); pen(g, p, 3);
}
function room(g) {
  const r = rnd(7), B = [-1150, -760, 2300, FL + 760]; g.save(); Q.bricks(g, ...B, '#7fb4ae', 12, 1.5); g.restore();
  sh(g, box(-1160, 88, 2320, FL - 88, 0, 1), '#3f7a80', 2.6); sh(g, box(-1160, 78, 2320, 14, 0, 1), '#f2c86a', 2.4); for (let x = -1140; x < 1140; x += 92) pen(g, `M${x} 94 V${FL}`, 2.4, 'rgba(30,40,80,.35)');
  Q.boards(g, 2400, FL, 1100, '#c88a62', 4, 0); sh(g, box(-1160, FL - 12, 2320, 16, 0, 1), '#2f5a66', 2.4); lineup(g); sh(g, box(-228, -386, 456, 18, 1, 2), '#b86a44', 2.6); for (const x of [-228, 212]) sh(g, box(x, -380, 16, 676, 0, 1), '#b86a44', 2.6);
  /* right: a barred window with the moon, and the water cooler */ g.save(); g.translate(300, -232); sh(g, box(-66, -78, 132, 156, 1, 2), '#b86a44', 2.8); const w = box(-54, -66, 108, 132, 0, 1); fill(g, w, '#26306c'); inside(g, w, () => { for (let i = 0; i < 16; i++) dot(g, -54 + r() * 108, -66 + r() * 100, 1.2 + r() * 1.6, '#fff'); dot(g, 16, -26, 23, '#fff2c0'); dot(g, 8, -31, 21, '#26306c'); fill(g, P('M-54 66 V34 H-30 V14 H-8 V40 H12 V22 H36 V48 H54 V66 Z'), '#141a44'); for (const [a, b] of [[-24, 24], [-16, 34], [20, 32], [28, 42], [-42, 46]]) { g.fillStyle = '#ffd86c'; g.fillRect(a, b, 5, 7); } }); for (const x of [-28, 0, 28]) { pen(g, `M${x} -66 V66`, 11); pen(g, `M${x} -66 V66`, 6.4, '#9aa4b8'); } pen(g, w, 2.8); g.restore();
  g.save(); g.translate(252, FL + 14); fill(g, el(4, 2, 46, 9), 'rgba(50,20,50,.3)'); sh(g, box(-34, -128, 68, 128, .6, 3), '#fff4e0', 2.8); sh(g, box(-20, -112, 40, 34, .5, 3), '#5ab0c0', 2.2); sh(g, box(-14, -98, 8, 12, 0, 1), '#e8405c', 1.8); sh(g, box(6, -98, 8, 12, 0, 1), '#4a7ad8', 1.8); const b = P('M-13 -128 V-140 C-34 -146 -34 -160 -32 -176 V-206 Q0 -222 32 -206 V-176 C34 -160 34 -146 13 -140 V-128 Z'); fill(g, b, '#bfe8f4'); inside(g, b, () => { g.fillStyle = '#7cc8e8'; g.fillRect(-40, -184, 80, 60); pen(g, 'M-22 -200 V-152', 6, 'rgba(255,255,255,.8)'); }); pen(g, b, 2.8); g.restore();
  /* left: the board the charges hang on, and one small mouse who lives here */ sh(g, box(-374, -268, 146, 232, 1, 6), '#b86a44', 2.8); gouache(g, box(-364, -258, 126, 212, 0, 1), '#e8b070', 6, { box: [-364, -258, -238, -46], n: 14 }); { const x = -262, y = FL - 12; fill(g, P(`M${x - 24} ${y} V${y - 20} A24 24 0 0 1 ${x + 24} ${y - 20} V${y} Z`), '#241a30'); sh(g, `M${x - 14} ${y} C${x - 18} ${y - 26} ${x + 12} ${y - 28} ${x + 14} ${y} Z`, '#c8b4b8', 2); for (const d of [-1, 1]) { sh(g, el(x - 1 + d * 11, y - 23, 7, 7), '#f0b4bc', 1.8); dot(g, x - 1 + d * 5, y - 13, 2.4, INK); } dot(g, x, y - 7, 2.4, '#e8607c'); }
  /* further along on a wide screen: a desk with a typewriter and a box of doughnuts; a filing cabinet, a clock */
  g.save(); g.translate(-590, FL + 40); fill(g, el(0, 2, 170, 14), 'rgba(50,20,50,.3)'); sh(g, box(-150, -128, 300, 128, .6, 4), '#a85c40', 2.8); for (const x of [-138, 50]) for (const y of [-100, -52]) { sh(g, box(x, y, 88, 40, .5, 2), '#c87650', 2.2); dot(g, x + 44, y + 20, 5, '#ffd23c'); } sh(g, box(-166, -144, 332, 20, .6, 3), '#d88a58', 2.8); sh(g, 'M-46 -144 L-36 -182 H36 L46 -144 Z', '#3a5a8a', 2.6); sh(g, box(-26, -218, 52, 44, 0, 1), '#fffaf0', 2.2); pen(g, 'M-16 -206 h30 M-16 -197 h22', 2.2, 'rgba(90,50,80,.6)'); for (let i = 0; i < 10; i++) dot(g, -28 + (i % 5) * 14, -166 + (i / 5 | 0) * 11, 4, '#fff4e0'); pen(g, 'M-112 -144 V-196 L-84 -226', 6); pen(g, 'M-112 -144 V-196 L-84 -226', 2.6, '#ffd23c'); sh(g, 'M-104 -240 Q-66 -262 -48 -218 L-84 -206 Z', '#e8405c', 2.6); sh(g, 'M66 -144 L72 -160 H136 L142 -144 Z', '#f7a8c0', 2.4); for (const [x, c] of [[84, '#e8588c'], [104, '#8a4a3c'], [124, '#ffd23c']]) { sh(g, el(x, -164, 13, 8), c, 2); fill(g, el(x, -165, 4, 2), '#fff4e0'); } g.restore();
  g.save(); g.translate(600, FL + 30); fill(g, el(0, 2, 100, 12), 'rgba(50,20,50,.3)'); sh(g, box(-84, -260, 168, 260, .6, 5), '#7a8ab8', 2.8); for (let i = 0; i < 3; i++) { sh(g, box(-72, -248 + i * 82, 144, 74, .5, i + 2), '#98a8d0', 2.2); sh(g, box(-22, -232 + i * 82, 44, 18, 0, 1), '#fffaf0', 1.8); pen(g, `M-20 ${-196 + i * 82} h40`, 5.5); pen(g, `M-20 ${-196 + i * 82} h40`, 2.4, '#ffd23c'); } g.restore(); Q.pot(g, 560, FL - 226, .55, 'flowers', 4); sh(g, el(470, -240, 50, 50), '#fffaf0', 3); for (let i = 0; i < 12; i++) dot(g, 470 + cos(i * PI / 6) * 40, -240 + sin(i * PI / 6) * 40, 2.6, INK); pen(g, 'M470 -240 L470 -270 M470 -240 L490 -228', 4); dot(g, 470, -240, 4, '#e8405c');
}
/* the charge sheet, with the photograph clipped to it, laid out 300 by 340 */
function wrapText(g, text, x, y, maxW, lh) { let line = '', n = 0; for (const word of text.split(' ')) { if (line && g.measureText(line + ' ' + word).width > maxW) { g.fillText(line, x, y + n * lh); n++; line = word; } else line = line ? line + ' ' + word : word; } g.fillText(line, x, y + n * lh); return n + 1; }
function charges(g) {
  sh(g, box(0, 0, 300, 440, 1, 3), '#fffaf0', 4); g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'top'; g.font = `800 30px ${UI}`; g.fillText('CHARGES', 24, 30); pen(g, 'M24 68 H150', 5, '#e8405c'); g.fillStyle = INK; g.font = `700 25px ${UI}`; let y = 84; for (const c of T.charges) { dot(g, 28, y + 13, 4, '#e8405c'); g.fillStyle = INK; y += wrapText(g, c, 42, y, 240, 29) * 29 + 7; }
  if (T.mug) { g.save(); g.translate(176, y > 270 ? 322 : 280); g.rotate(.06); sh(g, box(-6, -6, 116, 92, 0, 1), '#fff', 3); g.drawImage(T.mug, 0, 0, 104, 80); g.restore(); } g.font = `italic 600 25px ${DISPLAY}`; g.fillStyle = '#2f7a4a'; wrapText(g, 'Bail: ten scallion dumplings', 24, 340, T.mug ? 140 : 250, 28);
  sh(g, box(118, -14, 64, 28, 1, 2), '#a8b0c0', 3.4);
}
const FACE = { innocent: ['smile', { mouth: 'pout', brow: .9, lid: 1 }, .05], side: ['smirk', { gx: 1 }, 0], tongue: ['tongue', { mouth: 'tongue', happy: 0, blink: 0 }, .16], laugh: ['laugh', {}, .12], cell: ['smile', { mouth: 'pout', brow: .5 }, .05], oops: ['o', {}, -.12], free: ['joy', {}, .08] };
/* the two of them against the wall; lift: how high the boards are; grip: hands on the bars */
function pair(g, t, key, lift, grip, still) {
  const at = {}; for (const who of ['j', 'f']) { const d = who === 'j' ? 1 : -1, x = -d * HX, [e, o, tilt] = FACE[key], drunk = T.arrested && !still ? 1 + T.water * .3 : .4, y = HY + (key === 'laugh' ? -abs(sin(t * 12 + d)) * 5 : 0) + (key === 'free' ? -abs(sin(t * 6 + d)) * 12 : 0), J = Q.pose(who, t, d, { roll: d * -.02 + sin(t * 1.4 + d) * .022 * drunk + sin(t * 20) * .04 * T.wob + d * tilt * .3 }), by = lerp(250, 88, lift);
    if (key === 'free') { Q.hand(J, d, 'near', x, y, KG, x + d * 84, y - 70, 'open'); Q.hand(J, d, 'far', x, y, KG, x - d * 104, y - 60, 'open'); } else if (grip) { Q.hand(J, d, 'near', x, y, KG, x + d * 58, 96, 'fist'); Q.hand(J, d, 'far', x, y, KG, x - d * 72, 74, 'fist'); } else if (lift > .5) { Q.hand(J, d, 'near', x, y, KG, x + d * 60, by + 2, 'hold'); Q.hand(J, d, 'far', x, y, KG, x - d * 60, by + 2, 'hold'); }
    fill(g, el(x, 384, 78, 13), 'rgba(50,20,50,.3)'); Q.girl(g, who, x, y, KG, J, Q.mood(e, t, who, d, Object.assign({}, o, { gx: o.gx ? d : 0, tilt: tilt * d + sin(t * 1.2 + d) * .03, blush: T.arrested ? .8 : .3 }))); if (lift > .02) { g.save(); g.globalAlpha = min(1, lift * 2); g.translate(x, by); g.rotate(d * -.03 + sin(t * 1.3 + d) * .01); sh(g, box(-60, -28, 120, 58, .6, 3), '#241a30', 2.8); g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 11px ${UI}`; g.fillText('DEPT. OF TIPSY', 0, -13); g.font = `800 20px ${UI}`; g.fillText(who === 'j' ? 'No. 1502' : 'No. 1503', 0, 10); g.restore(); if (lift > .5) for (const q of [-1, 1]) for (let i = 0; i < 4; i++) sh(g, el(x + q * 57, by - 9 + i * 8.6, 8, 4.6), K.CAST[who].skin, 1.8); } at[who] = [x, y]; } return at;
}
function photo() { const c = document.createElement('canvas'); c.width = 416; c.height = 320; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(.97, .97); g.translate(214, 190); lineup(g); pair(g, G.time, faceOf().id, 1, false, true); return c; }

/* ------------------------------------------------------------------ what happens */
function deal() { const rest = shuffle(QUOTES.slice(1)).slice(0, NEED - 1), set = [QUOTES[0], ...rest], cards = []; set.forEach((q, k) => { cards.push({ k, side: 0, text: q[0], full: q, up: false, done: false }); cards.push({ k, side: 1, text: q[1], full: q, up: false, done: false }); }); T.cards = shuffle(cards); T.pick = []; T.found = 0; T.msg = '';
  const gr = $('jlgrid'); gr.textContent = ''; T.cards.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => flip(i)); gr.append(b); }); paint(); }
function paint() { const bs = $('jlgrid').children; T.cards.forEach((c, i) => { const b = bs[i], open = c.up || c.done || T.peek > 0; b.className = 'jlcard ' + (open ? (c.side ? 'a' : 'q') : 'down') + (c.done ? ' done' : '') + (open && c.text.length > 40 ? ' long' : ''); b.textContent = open ? c.text : '?'; b.setAttribute('aria-label', open ? c.text : `Card ${i + 1}, face down`); b.disabled = c.done; }); }
function setStep() {
  const p = T.ph; $('jlstep').textContent = p === 'mug' ? (T.arrested ? 'Booked. Mugshots first: pick a face.' : 'Just visiting? Mugshots anyway. Pick a face.') : p === 'flash' ? 'Hold it\u2026' : p === 'cell' ? (T.msg || `Sobriety test: match what you said to how you finished it. ${T.found} of ${NEED}.`) : 'Free to go.';
  $('jlfaces').hidden = p !== 'mug'; $('jlwater').hidden = p !== 'cell'; $('jldo').hidden = p !== 'mug'; $('jlwater').textContent = `Drink water for a peek (${T.water} left)`; $('jlwater').disabled = !T.water || T.peek > 0;
  for (const b of document.querySelectorAll('#jlfaces button')) b.setAttribute('aria-pressed', b.dataset.face === T.face);
}
function act() { if (T.ph !== 'mug') return; T.ph = 'flash'; T.t = 0; flash = 1.25; tone(1568, .05, 'square', .05); tone(220, .12, 'triangle', .07, .03); T.mug = photo(); setStep(); }
function flip(i) {
  if (T.ph !== 'cell' || T.lock > 0 || T.peek > 0) return; const c = T.cards[i]; if (!c || c.up || c.done) return; c.up = true; T.pick.push(c); tone(620 + T.pick.length * 120, .07, 'sine', .05);
  if (T.pick.length === 2) { const [a, b] = T.pick, q = a.side ? b : a, e = a.side ? a : b;
    if (a.k === b.k && a.side !== b.side) { a.done = b.done = true; T.pick = []; T.found++; T.joy = 1.6; T.msg = `\u201c${a.full[0]} ${a.full[1]}\u201d Correct. ${T.found} of ${NEED}.`; tone(659, .14, 'sine', .07); tone(988, .2, 'sine', .06, .1); if (T.found >= NEED) T.lock = .9; }
    else { T.lock = a.side === b.side ? .9 : 1.7; T.wob = 1; T.msg = a.side === b.side ? 'One start and one ending, please.' : `\u201c${q.text} ${e.text}\u201d You did not say that.`; tone(150, .2, 'sawtooth', .05); } }
  paint(); setStep();
}
function water() { if (T.ph !== 'cell' || !T.water || T.peek > 0 || T.lock > 0) return; T.water--; T.peek = 1.8; T.msg = 'Hydrating. Look quickly.'; tone(700, .08, 'sine', .05); tone(560, .08, 'sine', .05, .1); tone(440, .12, 'sine', .05, .2); paint(); setStep(); }
function release() { T.ph = 'free'; T.t = 0; T.awake = 3; [523, 659, 784, 1047].forEach((f, i) => tone(f, .4, 'sine', .06, i * .12)); for (let i = 0; i < 5; i++) tone(1800 + (i % 2) * 300, .05, 'square', .02, .5 + i * .07); if (!G.RM) for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 160; parts.push({ x: 0, y: -60, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: 1 + Math.random(), c: ['#e0604a', '#f2c21c', '#2f8a8c', '#f4a8c0', '#fbf3df'][i % 5] }); } setStep(); }
function update(dt) {
  T.t += dt; flash = Math.max(0, flash - dt * 3.2); T.wob = Math.max(0, T.wob - dt * 1.2); T.joy = Math.max(0, T.joy - dt); T.awake = Math.max(0, T.awake - (T.ph === 'free' ? 0 : dt)); T.lights = Math.max(0, T.lights - dt);
  T.door = clamp(T.door + (T.ph === 'cell' ? 1 : -1) * dt * (G.RM ? 20 : 1.5), 0, 1);
  if (T.ph === 'flash' && T.t > 1.1) { T.ph = 'cell'; T.t = 0; for (let i = 0; i < 3; i++) tone(110 - i * 12, .22, 'square', .07, .5 + i * .05); deal(); setStep(); }
  { const show = T.ph === 'cell' && T.door > .9; if (show !== T.shown) { T.shown = show; $('jlgrid').hidden = !show; } }
  if (T.peek > 0) { T.peek -= dt; if (T.peek <= 0) { T.peek = 0; T.msg = ''; paint(); setStep(); } }
  if (T.lock > 0) { T.lock -= dt; if (T.lock <= 0) { T.lock = 0; if (T.found >= NEED) release(); else { for (const c of T.pick) c.up = false; T.pick = []; T.msg = ''; paint(); setStep(); } } }
  if (T.ph === 'free' && T.t > 2.6 && $('jlend').hidden) { $('jlend').hidden = false; $('jlmap').focus(); }
  for (const q of says) q.life -= dt; says = says.filter(q => q.life > 0);
  for (const q of parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 220 * dt; } parts = parts.filter(q => q.life > 0);
}
/* ------------------------------------------------------------------ every frame */
function frame(dt) {
  if (!L || !T) return; update(dt); if (T.door > 0 || T.fitted !== T.door) { T.fitted = T.door; fit(); } const g = cx, on = G.RM ? 0 : 1, t = G.time * on; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#c88a62'; g.fillRect(0, 0, cv.width, cv.height); V.on(g); V.lay(g, 'room', [-1140, -760, 2280, 1700], room);
  /* the lamp over the wall */ const sw = sin(t * .9) * .05; g.save(); g.translate(0, max(-470, V.top - 30)); g.rotate(sw); const ly = -430 - max(-470, V.top - 30); pen(g, `M0 0 V${ly}`, 3.4); Tn.glow(g, 0, ly + 30, 230, 'rgba(255,232,160,.6)'); dot(g, 0, ly + 26, 11, '#fff8dc'); sh(g, `M-46 ${ly + 26} Q-40 ${ly - 6} 0 ${ly - 8} Q40 ${ly - 6} 46 ${ly + 26} Z`, '#3f9a7a', 2.8); g.restore();
  V.lay(g, 'sheet' + T.charges[0] + !!T.mug, [-366, -262, 134, 200], g => { g.translate(-360, -250); g.scale(.408, .408); charges(g); });
  const mug = T.ph === 'mug' || T.ph === 'flash', key = mug ? faceOf().id : T.ph === 'free' || T.joy > 0 ? 'free' : T.wob > .3 ? 'oops' : 'cell', d = sm(T.door); T.lift = lerp(T.lift == null ? 1 : T.lift, mug ? 1 : 0, 1 - Math.exp(-dt * 7)); const grip = d > .95 && key !== 'free';
  pair(g, t, key === 'free' && T.ph !== 'free' ? 'laugh' : key, T.lift, grip);
  if (d > 0) { g.save(); g.beginPath(); g.rect(-214, -372, 428, 780); g.clip(); g.translate((1 - d) * 440, 0); for (let i = 0; i <= 10; i++) { const x = -214 + i * 42.8; pen(g, `M${x} -372 V396`, 13); pen(g, `M${x} -372 V396`, 8.4, '#8a94ac'); pen(g, `M${x - 2} -372 V396`, 2, '#d8e0ee'); } for (const y of [-330, 300]) sh(g, box(-222, y, 444, 18, 0, 1), '#6a7492', 2.8); sh(g, box(-24, 176, 48, 64, 1, 3), '#ffc84c', 2.8); dot(g, 0, 200, 8, INK); pen(g, 'M0 202 V222', 6); g.restore();
    if (grip) for (const who of ['j', 'f']) { const q = who === 'j' ? 1 : -1; for (const [x, y] of [[-q * 42.8, 96], [-q * 171.2, 74]]) for (let i = 0; i < 4; i++) sh(g, el(x, y - 13 + i * 9, 11, 5), K.CAST[who].skin, 2); } }
  /* the guard, on a stool in the corner, with the keys */
  { const [x, y] = GUARD, up = T.awake > 0, k = .72, jig = up ? sin(t * 22) * .3 : sin(t * 1.4) * .05; fill(g, el(x, y + 44, 54, 9), 'rgba(50,20,50,.3)'); pen(g, `M${x - 24} ${y} L${x - 36} ${y + 44} M${x + 24} ${y} L${x + 36} ${y + 44} M${x - 30} ${y + 24} H${x + 30}`, 9); pen(g, `M${x - 24} ${y} L${x - 36} ${y + 44} M${x + 24} ${y} L${x + 36} ${y + 44} M${x - 30} ${y + 24} H${x + 30}`, 4.6, '#c87650'); sh(g, el(x, y, 46, 10), '#e8405c', 2.8);
    const bob = up ? -abs(sin(t * 9)) * 7 : sin(t * 1.6) * 1.6, tl = up ? 0 : -.06; g.save(); g.translate(x, y - 2 + bob); g.rotate(tl); g.scale(k, k); const s = V.sheet('guard' + up, 300, 340, g => { g.translate(0, 140); G.dream.guest({ sheet: V.sheet }, g, 'pigeon', null, 0, 0, 1, up ? 1 : 0); if (!up) { for (const q of [-1, 1]) { dot(g, 4 + q * 15, -192, 12.5, '#8f95b8'); pen(g, `M${4 + q * 15 - 9} -190 q9 8 18 0`, 4); } } sh(g, 'M-34 -206 C-36 -244 44 -244 42 -206 Q4 -194 -34 -206 Z', '#2a3a7c', 3); sh(g, 'M-36 -208 Q4 -192 44 -208 L48 -196 Q4 -178 -38 -196 Z', '#1a2450', 3); Tn.star(g, 4, -222, 9, '#ffd23c'); }); g.drawImage(s, -150, -170 - 140, 300, 340); g.save(); g.translate(-46, -44); g.rotate(jig); pen(g, el(0, 8, 12, 12), 7); pen(g, el(0, 8, 12, 12), 3.4, '#ffd23c'); for (const a of [-.45, .1, .6]) { g.save(); g.translate(0, 18); g.rotate(a); pen(g, 'M0 0 V30 M0 20 h8 M0 28 h7', 6.4); pen(g, 'M0 0 V30 M0 20 h8 M0 28 h7', 3, '#ffd23c'); g.restore(); } g.restore(); g.restore(); if (!up) Q.zzz(g, x - 26, y - 176, t, -1); }
  /* the camera, in front, until the photograph is taken */
  if (T.lift > .02) { g.save(); g.translate(-292 - (1 - T.lift) * 500, 402); g.scale(.92, .92); fill(g, el(0, 2, 64, 10), 'rgba(50,20,50,.3)'); for (const a of ['M0 -128 L-50 0', 'M0 -128 L50 0', 'M0 -128 L6 4']) { pen(g, a, 11); pen(g, a, 6, '#c87650'); } sh(g, 'M-62 -214 H6 L34 -224 V-132 L6 -142 H-62 Z', '#3a3050', 2.8); for (let i = 0; i < 4; i++) pen(g, `M${-46 + i * 13} -212 V-144`, 4, '#7a4a7c'); sh(g, box(30, -230, 30, 104, 1, 3), '#c87650', 2.8); sh(g, el(64, -178, 13, 26), '#ffc84c', 2.6); sh(g, el(67, -178, 8, 18), '#5ab0c0', 2.2); sh(g, 'M-18 -222 L-28 -262 H32 L20 -222 Z', '#a8b0c0', 2.6); sh(g, el(2, -266, 34, 13), '#fff4c8', 2.6); if (T.ph === 'mug') Tn.glow(g, 2, -266, 54 + sin(t * 4) * 8, 'rgba(255,240,170,.7)'); g.restore(); }
  for (const q of says) Q.say(g, q.text, q.x, q.y - (2 - q.life) * 10, q.life * 2);
  for (const q of parts) { g.save(); g.globalAlpha = clamp(q.life, 0, 1); g.translate(q.x, q.y); g.rotate(q.life * 9); g.fillStyle = q.c; g.fillRect(-5, -3, 10, 6); g.restore(); }
  /* the lights of the car that brought them in: along the ceiling only, never over them */
  if (T.lights > 0 && on) { const c = sin(t * 9) > 0, a = min(1, T.lights); Tn.glow(g, c ? V.left : V.right, V.top + 60, 380, c ? 'rgba(255,60,80,.9)' : 'rgba(80,110,255,.9)', a); }
  if (flash > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,252,240,${min(1, flash) * (on ? .96 : .5)})`; g.fillRect(0, 0, cv.width, cv.height); }
}
const coo = () => { T.awake = max(T.awake, 1.8); says.push({ text: 'Coo.', x: GUARD[0] - 50, y: GUARD[1] - 210, life: 2 }); tone(420, .12, 'sine', .05); tone(360, .16, 'sine', .05, .12); };
V.taps(() => active && T, () => [[GUARD[0] - 50, GUARD[1] - 190, 100, 230, coo], ...(T.ph === 'mug' ? [[-360, 130, 130, 280, act], [-210, -200, 420, 600, act]] : []), ...(T.ph === 'cell' ? [[210, 90, 80, 226, water]] : [])]);
{ const box = $('jlfaces'); for (const f of FACES) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.face = f.id; b.textContent = f.name; b.addEventListener('click', () => { if (T && T.ph === 'mug') { T.face = f.id; tone(784, .08, 'sine', .05); setStep(); } }); box.append(b); } }
$('jldo').addEventListener('click', act); $('jlwater').addEventListener('click', water);
addEventListener('keydown', e => { if (!active || !T || e.metaKey || e.ctrlKey || (e.target && e.target.tagName === 'BUTTON')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act(); } });
$('jlmap').addEventListener('click', () => G.go('map')); $('jlbarbtn').addEventListener('click', () => G.go('bar')); $('jlleave').addEventListener('click', () => G.go('map'));
const soundLabel = () => { $('jlsound').textContent = G.sound ? 'Sound on' : 'Sound off'; $('jlsound').setAttribute('aria-pressed', G.sound); };
$('jlsound').addEventListener('click', () => { G.sound = !G.sound; soundLabel(); });
G.scenes.jail = {
  frame, resize: layout,
  enter(o) { active = true; $('jlui').hidden = false; $('jlend').hidden = true; soundLabel(); says = []; parts = []; flash = 0; $('jlgrid').hidden = true; T = fresh(!!(o && o.arrested)); cv.setAttribute('aria-label', 'The jail: a wall to be photographed against, a camera, the charge sheet, a water cooler and a pigeon asleep on guard. The camera, the cooler and the guard can be tapped.'); layout(); setStep(); },
  leave() { active = false; $('jlend').hidden = true; $('jlgrid').hidden = true; $('jlui').hidden = true; V.clear(); },
  debug: { act, water, flip, get T() { return T; }, get L() { return L; }, V, pass() { const a = T.cards.findIndex(c => !c.done && !c.up), b = T.cards.findIndex(c => !c.done && c.k === T.cards[a].k && c.side !== T.cards[a].side); flip(a); flip(b); } }
};
})();
