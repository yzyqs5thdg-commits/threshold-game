/* Punta Cana: the beach in front of the hotel. Nothing to win here either: two lines of photographs and clips hang between
   two palms, pegged up like washing, and tapping one opens it. The sea comes up the sand and goes back; the palms move in the
   wind; the coconuts, the beach ball and the crab can be tapped; and a button turns day into night (the palms lit from below,
   the moon coming up over the water) and back.
   The sand, the palms and everything standing on the beach are modelled in world/rooms/puntacana.py. The sea and the sky are
   made here: the sea is a sheet that is told how high the sand is, so it knows where its own edge is and where to break.
   A 3D-only place: where 3D is not available it says so. */
(() => {
'use strict';
const G = window.G; if (!G) return;
const { lerp, clamp, tone } = G, $ = id => document.getElementById(id);
const ITEMS = [
  { id: 'friends', alt: 'Five friends on the hotel lawn at night, among the lit palms' }, { id: 'moon', alt: 'The moon coming up over the sea' }, { id: 'toast', alt: 'Two glasses of champagne in the hotel lobby' },
  { id: 'beach', clip: true, alt: 'The beach, and the sea coming in' }, { id: 'coconut', alt: 'A green coconut with a straw, held up in front of the beach' }, { id: 'swim', clip: true, wide: true, alt: 'The two of them swimming' },
  { id: 'room', alt: 'In the hotel room, with a towel for a hat' }, { id: 'dusk', clip: true, alt: 'The sea at dusk' }];
let U = null, R3 = null, active = false, night = 0, nightGoal = 0, V = null;
const SUN = [-.42, .76, -.5], MOON = [.005, .0735, -1];                              /* where the sun and the moon are, as [across, up, towards the viewer] */

const SEA_V = `uniform float uTime; uniform sampler2D uShore; uniform vec4 uBox; uniform vec2 uLoHi; varying vec3 vW, vM; varying float vCrest, vStill;
float sandH(vec2 p) { vec2 uv = (p - uBox.xy) * uBox.zw; float h = mix(uLoHi.x, uLoHi.y, texture2D(uShore, clamp(uv, 0., 1.)).r); return mix(h, -9., smoothstep(.85, 1.25, uv.y)); }
void main() { vec2 p = vec2(position.x, -position.z); float still = -sandH(p), near = smoothstep(9., 0., still);
  float lvl = (.5 * sin(uTime * .8 + p.x * .011) + .22 * sin(uTime * 1.5 + p.x * .029 + 2.)) * near, amp = clamp(still * .22, 0., .75);
  float w1 = sin(p.y * .085 + uTime * .8 + .5 * sin(p.x * .013)), w2 = sin(p.y * .19 + uTime * 1.25 - p.x * .021 + 1.);
  float h = lvl + amp * (w1 * .8 + w2 * .35) * smoothstep(1100., 250., p.y); vCrest = w1; vStill = still; vM = vec3(p.x, h, p.y);
  vec4 w = modelMatrix * vec4(position.x, h, position.z, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SEA_F = `uniform float uTime, uChop, uRefl; uniform sampler2D uShore, uGrain; uniform vec4 uBox; uniform vec2 uLoHi; uniform vec3 uSun, uSunC, uTop, uHor, uShallow, uMid, uDeep, uFoam, uHaze; varying vec3 vW, vM; varying float vCrest, vStill;
float sandH(vec2 p) { vec2 uv = (p - uBox.xy) * uBox.zw; float h = mix(uLoHi.x, uLoHi.y, texture2D(uShore, clamp(uv, 0., 1.)).r); return mix(h, -9., smoothstep(.85, 1.25, uv.y)); }
void main() { vec2 p = vM.xz; float depth = vM.y - sandH(p); if (depth < -.03) discard;
  vec3 v = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW), fine = smoothstep(60., 8., dist);
  vec2 a = texture2D(uGrain, p * .011 + uTime * vec2(.005, .011)).rg - .5, b = texture2D(uGrain, p * .034 + uTime * vec2(-.009, .014)).rg - .5, c = texture2D(uGrain, p * .1 + uTime * vec2(.02, .024)).rg - .5;
  vec2 t = (a + b * .7 + c * .45 * fine) * uChop * smoothstep(0., 1.2, depth); vec3 n = normalize(vec3(t.x, 1., -t.y));
  float cs = max(dot(n, v), 0.), F = min(.02 + .98 * pow(1. - cs, 5.), .62); vec3 r = reflect(-v, n); r.y = abs(r.y);
  vec3 sky = mix(uHor, uTop, pow(r.y, .5)); float s = max(dot(r, uSun), 0.); vec3 glit = uSunC * (pow(s, 420.) * 7. + pow(s, 36.) * .3);
  float far = smoothstep(70., 900., p.y), blot = texture2D(uGrain, p * .0035 + .37).a;
  vec3 body = mix(uShallow, uMid, 1. - exp(-depth * .26)); body = mix(body, uDeep, far) * (.82 + .36 * blot);
  float alpha = max(mix(.2, .94, 1. - exp(-depth * .42)), far); vec3 col = mix(body, sky, F * uRefl) + glit;
  float l1 = texture2D(uGrain, p * .05 + uTime * vec2(.004, .03)).b, l2 = texture2D(uGrain, p * .13 - uTime * vec2(.01, -.02)).b, lace = smoothstep(.42, .62, l1) * (.55 + .45 * smoothstep(.3, .7, l2));
  float rim = smoothstep(.5, .06, depth) * (.7 + .3 * l2), wash = smoothstep(2.6, .5, depth) * lace * .85;
  float brk = smoothstep(.5, .96, vCrest) * smoothstep(.9, 2.2, vStill) * smoothstep(7.5, 3.6, vStill) * (.45 + .55 * lace), streak = smoothstep(.2, 1., vCrest) * smoothstep(3., 6., vStill) * smoothstep(40., 12., vStill) * smoothstep(.62, .78, l1) * .14;
  float foam = clamp(max(max(rim, wash), max(brk, streak)), 0., 1.); col = mix(col, uFoam, foam); alpha = max(alpha, foam * .96) * smoothstep(-.03, .16, depth);
  col = mix(col, uHaze, smoothstep(110., 520., dist) * .8); gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
const SKY_F = `uniform float uTime, uStars, uCov; uniform sampler2D uGrain; uniform vec3 uSun, uSunC, uTop, uHor, uHaze, uCloud, uCloudD, uMoon, uMoonC; varying vec3 vD;
void main() { vec3 d = normalize(vD); float h = max(d.y, 0.); vec3 col = mix(uHor, uTop, pow(h, .48)); col = mix(col, uHaze, exp(-h * 11.) * .75);
  float sd = max(dot(d, uSun), 0.); col += uSunC * (pow(sd, 1400.) * 5. + pow(sd, 60.) * .3 + pow(sd, 7.) * .1);
  float md = dot(d, uMoon); col += uMoonC * (pow(max(md, 0.), 500.) * .5 + pow(max(md, 0.), 26.) * .14);
  vec3 sp = d * 110., cell = floor(sp); float hs = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453); vec3 f = fract(sp) - .5;
  col += vec3(.9, .93, 1.) * step(.986, hs) * smoothstep(.22, .0, length(f)) * (.55 + .45 * sin(uTime * 2. + hs * 60.)) * uStars * smoothstep(.02, .2, d.y);
  vec2 cp = d.xz / (d.y + .09) * .26 + uTime * vec2(.0022, .0005); float cn = texture2D(uGrain, cp).a * .62 + texture2D(uGrain, cp * 2.6 + vec2(.31, .12)).a * .27 + texture2D(uGrain, cp * 7.).b * .11;
  float cov = smoothstep(uCov, uCov + .17, cn) * smoothstep(.012, .085, d.y) * smoothstep(.72, .22, d.y); col = mix(col, mix(uCloud, uCloudD, smoothstep(uCov + .08, uCov + .42, cn)), cov * .92);
  float disc = smoothstep(.99938, .99952, md); vec2 mp = d.xy * 60.; float mare = texture2D(uGrain, mp * .05).a; col = mix(col, uMoonC * (1.02 + .4 * mare), disc * uStars);
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
const SWAY = `{ float pr = length(position.xz), pp = modelMatrix[3].x * 7. + modelMatrix[3].z * 3.; float gust = sin(uTime * .9 + pp) * .55 + sin(uTime * 1.7 + pp * 1.3 + pr * .05) * .3 + .25;
  transformed.x += gust * pr * pr * .0019; transformed.z += sin(uTime * 1.3 + pp + 1.7) * pr * pr * .0009;
  transformed.y += sin(uTime * 2.3 + pr * .22 + atan(position.z, position.x) * 3. + pp) * pr * .011 + sin(uTime * 5.3 + position.x * 1.3 + position.z * 1.7) * .07 * smoothstep(5., 20., pr); }`;

/* what changes between day (first of each pair) and night */
const SKYC = { uTop: ['#1f6fd0', '#060a1c'], uHor: ['#a4d2ee', '#1c2848'], uHaze: ['#dcedf2', '#2a3458'], uCloud: ['#ffffff', '#3a4468'], uCloudD: ['#c8d6e2', '#161c34'], uSunC: ['#fff2d0', '#000000'], uMoonC: ['#000000', '#ffdcae'] };
const SEAC = { uTop: ['#3b86d2', '#0a1026'], uHor: ['#cfe6f0', '#2a3558'], uShallow: ['#6fe6d6', '#1c4a58'], uMid: ['#12b4cc', '#0e3048'], uDeep: ['#0a6fb4', '#081c38'], uFoam: ['#ffffff', '#9aa8cc'], uHaze: ['#cfe4ee', '#222c4e'], uSunC: ['#fff4d8', '#ffd9a6'] };
const LIT = { sky: ['#e6f2ff', '#3a4a86'], ground: ['#d9c6a0', '#1e1c2c'], sun: ['#fff2d6', '#a9bcff'] };

function setStep() { if (!U) return; U.btn.night.textContent = nightGoal ? 'Day' : 'Night'; U.btn.night.setAttribute('aria-pressed', !!nightGoal); U.step.textContent = !R3 ? (G.k3 && G.k3.ok ? 'On the way to the beach…' : 'This place needs 3D, which is not available here.') : G.W < 560 ? 'Tap a photo to look closer. Drag to look around.' : 'Tap a photo to look closer. Drag to look around; the coconuts, the ball and the crab can be tapped too.'; }

function set3() {
  const R = R3, T3 = R.T3, my = R.my, C = G.k3.C, K = R.K, d = R.data;
  R.tap = name => { if (!V.root.hidden) return; const m = R.mover(name === 'coconut' ? 'coconut' : name);
    if (name === 'coconut') { tone(330, .12, 'sine', .05); tone(262, .16, 'sine', .05, .12); tone(220, .2, 'sine', .04, .26); }
    else if (name === 'ball') { if (m) m.boost = 7; tone(196, .12, 'triangle', .07); tone(392, .2, 'sine', .05, .05); }
    else if (name === 'crab') { tone(1175, .05, 'square', .02); tone(1397, .05, 'square', .02, .07); tone(1175, .05, 'square', .02, .14); } };
  if (my.made) { R.home(); R.snap(); return; } my.made = true;
  R.camera.far = 640; R.look = { bloom: .28, th: .88, vig: .2, ao: .6, aor: .34 };
  for (const o of R.scene.children) if (o.isMesh && o.material && o.material.isShadowMaterial) o.visible = false;      /* the stage's own floor is not wanted on a beach */
  ITEMS.forEach((c, i) => R.hang(c.id, `media/pc_${c.id}.jpg`, { tap: () => watch(i), tip: c.clip ? 'Watch' : 'Look closer', play: !!c.clip }));
  my.j = R.person('j', { at: R.at('j'), h: 17, turn: .3, state: { dir: -1, outfit: 'skirt' } }); my.f = R.person('f', { at: R.at('f'), h: 16.4, turn: .3, state: { dir: 1, outfit: 'skirt' } });

  /* the sand: darker and smoother where the sea has just been */
  my.wetAt = { value: .9 };
  R.named.sand.traverse(o => { if (!o.isMesh) return; o.castShadow = false; const m = o.material, prev = m.onBeforeCompile; m.onBeforeCompile = sh => { prev(sh); sh.uniforms.pcWet = my.wetAt;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float pcWet;').replace('#include <roughnessmap_fragment>', `{ float pcH = (vWp.y - ${G.k3.GROUND.toFixed(4)}) / ${K.toFixed(4)}, pcK = 1. - smoothstep(pcWet - .35, pcWet + 1.1, pcH); diffuseColor.rgb *= mix(1., .6, pcK); lkR = mix(lkR, .22, pcK * pcK); }\n#include <roughnessmap_fragment>`); }; m.needsUpdate = true; });

  /* the palms' crowns move in the wind, and so do their shadows */
  const TIME = G.k3.TIME, seen = new Set();
  for (const name in R.named) { if (!/^crown\d/.test(name)) continue; R.named[name].traverse(o => { if (!o.isMesh) return;
    const dm = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, side: T3.DoubleSide }); dm.onBeforeCompile = sh => { sh.uniforms.uTime = TIME; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY); }; o.customDepthMaterial = dm;
    for (const m of [].concat(o.material)) { if (seen.has(m)) continue; seen.add(m); const prev = m.onBeforeCompile; m.onBeforeCompile = sh => { prev(sh); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY); }; m.needsUpdate = true; } }); }

  /* the sky: a dome round the viewer, with the sun or the moon in it, a few clouds low down, and stars */
  const GRAIN = G.k3.GRAIN, col = () => ({ value: new T3.Color() }), dir = a => new T3.Vector3().fromArray(a).normalize();
  my.skyU = { uTime: TIME, uGrain: GRAIN, uStars: { value: 0 }, uCov: { value: .57 }, uSun: { value: dir(SUN) }, uMoon: { value: dir(MOON) } }; for (const k in SKYC) my.skyU[k] = col();
  my.sky = new T3.Mesh(new T3.SphereGeometry(560, 40, 20), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, depthTest: false, uniforms: my.skyU, fragmentShader: SKY_F,
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }' })); my.sky.renderOrder = -9; my.sky.frustumCulled = false; R.scene.add(my.sky);

  /* the sea: finely divided near the shore, where it has to rise and fall, and in long strides out to the horizon */
  const S = d.shore, tex = new T3.DataTexture(new Uint8Array(S.h), S.nx, S.ny, T3.LuminanceFormat); tex.minFilter = tex.magFilter = T3.LinearFilter; tex.needsUpdate = true;
  const xs = [], ys = []; for (let i = 0; i <= 150; i++) { const u = i / 75 - 1; xs.push(Math.sign(u) * Math.pow(Math.abs(u), 2.1) * 3200); } for (let j = 0; j <= 84; j++) ys.push(24 + j * 1.75); for (let j = 1; j <= 46; j++) ys.push(171 + 1.75 * j + Math.pow(j / 46, 3.2) * 5600);
  const pos = new Float32Array(xs.length * ys.length * 3), idx = []; ys.forEach((y, j) => xs.forEach((x, i) => { const k = (j * xs.length + i) * 3; pos[k] = x; pos[k + 1] = 0; pos[k + 2] = -y; }));
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { const a = j * xs.length + i, b = a + 1, c = a + xs.length, e = c + 1; idx.push(a, b, e, a, e, c); }
  const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setIndex(idx);
  my.seaU = { uTime: TIME, uGrain: GRAIN, uShore: { value: tex }, uBox: { value: new T3.Vector4(S.x0, S.y0, 1 / (S.x1 - S.x0), 1 / (S.y1 - S.y0)) }, uLoHi: { value: new T3.Vector2(S.lo, S.hi) }, uChop: { value: 1.1 }, uRefl: { value: 1 }, uSun: { value: dir(SUN) } }; for (const k in SEAC) my.seaU[k] = col();
  my.sea = new T3.Mesh(geo, new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, uniforms: my.seaU, vertexShader: SEA_V, fragmentShader: SEA_F })); my.sea.renderOrder = 1; my.sea.frustumCulled = false; R.root.add(my.sea);

  /* evening: a warm lamp at the foot of each near palm */
  my.lamps = []; for (let i = 0; i < 4; i++) { const at = R.at('lamp' + i); if (!at) continue; const p = new T3.PointLight(C('#ffb060'), 0, 7.5, 1.6); p.position.copy(R.world([at.x, at.y + 5, at.z])); R.scene.add(p); my.lamps.push(p); }
  my.far = [...R.mats].filter(m => /^lit_/.test(m.name)); my.len = R.sun.position.length(); my.fill = R.hemi.intensity; my.key = R.sun.intensity; my.c = new T3.Color(); my.c2 = new T3.Color(); my.v = new T3.Vector3(); my.m = new T3.Vector3(); my.applied = -1;
  my.tint = [my.j, my.f]; my.pics = ITEMS.map(c => R.frames[c.id]).filter(Boolean);
}
/* everything that depends on the hour */
function hour(n) {
  const R = R3, my = R.my, C = G.k3.C, mix = (u, pair) => u.value.copy(C(pair[0])).lerp(my.c2.copy(C(pair[1])), n), e = n * n * (3 - 2 * n);
  for (const k in SKYC) mix(my.skyU[k], SKYC[k]); for (const k in SEAC) mix(my.seaU[k], SEAC[k]);
  my.skyU.uStars.value = e; my.skyU.uCov.value = lerp(.57, .6, n); my.seaU.uChop.value = lerp(1.1, .9, n); my.seaU.uRefl.value = lerp(.7, .8, n);
  my.v.fromArray(SUN).normalize().lerp(my.m.fromArray(MOON).normalize(), e).normalize(); my.seaU.uSun.value.copy(my.v);
  R.sun.position.copy(my.v).multiplyScalar(my.len); R.sun.position.y += G.k3.GROUND; R.sun.color.copy(C(LIT.sun[0])).lerp(my.c2.copy(C(LIT.sun[1])), n); R.sun.intensity = my.key * lerp(1, .34, e);
  R.hemi.color.copy(C(LIT.sky[0])).lerp(my.c2.copy(C(LIT.sky[1])), n); R.hemi.groundColor.copy(C(LIT.ground[0])).lerp(my.c2.copy(C(LIT.ground[1])), n); R.hemi.intensity = my.fill * lerp(1, .5, e);
  R.relight(e); for (const m of my.far) { m.emissiveIntensity = lerp(.92, .1, e); } for (const p of my.lamps) p.intensity = e * 1.5;
  for (const a of my.tint) a.mesh.material.color.copy(C('#ffffff')).lerp(my.c2.copy(C('#a9a6c4')), e); for (const f of my.pics) if (f.tex) f.mesh.material.color.copy(C('#f4f4f4')).lerp(my.c2.copy(C('#c9c4c8')), e);
  R.look.bloom = lerp(.28, .5, e); R.look.th = lerp(.88, .8, e); my.wetAt.value = .9;
}
function update(dt) {
  const R = R3, my = R.my; night = Math.abs(nightGoal - night) < .002 ? nightGoal : lerp(night, nightGoal, 1 - Math.exp(-dt * 1.6));
  if (night !== my.applied || my.pics.some(f => f.tex && !f.tinted)) { hour(night); my.applied = night; for (const f of my.pics) if (f.tex) f.tinted = true; }
  my.sky.position.copy(R.camera.position);
}
function layout() { setStep(); if (R3) { const tall = G.H > G.W; R3.inset = { l: 0, t: tall ? 92 : 46, r: 0, b: 62 }; R3.size(); } }
function frame(dt) {
  if (!R3) { const g = G.cx; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#6fc4d8'; g.fillRect(0, 0, G.cv.width, G.cv.height); if (G.room3 && G.room3.ready('puntacana')) open3(); return; }
  update(Math.min(dt, .05)); R3.frame(dt);
}
function open3() { R3 = G.room3 ? G.room3.open('puntacana', 'The beach at Punta Cana: pale sand, clear turquoise water coming up the shore, and coconut palms. Between two palms hang eight photographs and clips on two lines; a thatched sunshade with two loungers stands to one side. Jana and Meher are standing on the sand.') : null; if (R3) { set3(); R3.my.applied = -1; layout(); tone(523, .5, 'sine', .04); tone(659, .6, 'sine', .035, .14); } setStep(); }

/* ------------------------------------------------------------------ looking at a photo or a clip */
function watch(i) {
  if (!V.root.hidden) return; const c = ITEMS[i]; V.cap.textContent = ''; V.root.hidden = false; V.vid.hidden = !c.clip; V.pic.hidden = !!c.clip;
  if (c.clip) { V.vid.classList.toggle('wide', !!c.wide); V.vid.muted = !G.sound; V.vid.loop = true; V.vid.poster = `media/pc_${c.id}.jpg`; V.vid.setAttribute('aria-label', c.alt); V.vid.src = `media/pc_${c.id}.mp4`; const p = V.vid.play(); if (p && p.catch) p.catch(() => { /* she can press play herself */ }); }
  else { V.pic.classList.toggle('wide', !!c.wide); V.pic.alt = c.alt; V.pic.src = `media/pc_${c.id}.jpg`; }
  tone(880, .08, 'sine', .04); V.close.focus();
}
function closeView() { if (!V || V.root.hidden) return; V.vid.pause(); V.vid.removeAttribute('src'); V.vid.load(); V.pic.removeAttribute('src'); V.root.hidden = true; }
function build() {
  U = G.room3.ui('pc', { bar: [['night', 'Night']], end: [] }); U.bar.style.alignContent = 'flex-end'; U.bar.style.justifyContent = 'flex-end';
  const mk = (tag, id) => { const e = document.createElement(tag); e.id = id; return e; };
  V = { root: mk('div', 'pcview'), vid: mk('video', 'pcvid'), pic: mk('img', 'pcimg'), cap: mk('p', 'pccap'), close: mk('button', 'pcclose') }; V.root.className = 'over sheet'; V.root.hidden = true;
  V.vid.playsInline = true; V.vid.setAttribute('playsinline', ''); V.vid.controls = true; V.vid.preload = 'none'; V.pic.alt = ''; V.pic.hidden = true; V.close.type = 'button'; V.close.textContent = 'Close'; V.root.append(V.vid, V.pic, V.cap, V.close); U.root.append(V.root);
  V.close.addEventListener('click', closeView); V.root.addEventListener('click', e => { if (e.target === V.root) closeView(); });
  V.vid.addEventListener('error', () => { if (!V.root.hidden && V.vid.getAttribute('src')) V.cap.textContent = "This clip isn't loaded here."; });
  V.pic.addEventListener('error', () => { if (!V.root.hidden && V.pic.getAttribute('src')) V.cap.textContent = "This photo isn't loaded here."; });
  U.btn.night.addEventListener('click', () => { nightGoal = nightGoal ? 0 : 1; setStep(); tone(nightGoal ? 392 : 523, .3, 'sine', .05); tone(nightGoal ? 294 : 784, .5, 'sine', .04, .12); });
  addEventListener('keydown', e => { if (active && e.key === 'Escape') closeView(); });
}
G.scenes.puntacana = {
  frame, resize: layout,
  enter() { active = true; if (!U && G.room3) build(); if (!U) { setTimeout(() => G.go('map'), 0); return; } U.show(); open3(); },
  leave() { active = false; closeView(); if (U) U.hide(); if (R3) { R3.close(); R3 = null; } },
  debug: { get R3() { return R3; }, get night() { return night; }, set night(v) { nightGoal = v ? 1 : 0; if (v === 1 || v === 0) night = v; setStep(); }, watch, closeView, ITEMS }
};
})();
