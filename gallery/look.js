/* The look: every 3D picture (the map and each room) is drawn into a buffer first and then finished like a photograph, so that
   bright things glow, the corners fall away a little, and, under water, there is haze, rippling light on everything and shafts of
   sun coming down through it.

     k3.look.render(scene, camera, o)     in place of renderer.render(scene, camera)
       o.bloom (how much glow), o.th (how bright a thing must be before it glows), o.vig (darkening at the corners),
       o.water = { y, shallow, deep, dens, caus, shafts, sun: [x, z] }   under water: y is the height of the surface in the scene

   Under water the things themselves want different surfaces too (see `wet`, further down): k3.look.wet.mat(material, kind)
   gives a material that is lit the way the sea lights things, and k3.look.wet.sea() the surface as seen from below.

   Where the browser cannot do this (no WebGL 2) the scene is drawn straight to the screen as before. */
(() => {
'use strict';
const G = window.G, k3 = G && G.k3; if (!k3 || !k3.ok) return;
const T3 = k3.T3, r = k3.renderer; if (!r.capabilities.isWebGL2) return;
const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const tri = new T3.Mesh(new T3.BufferGeometry().setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new T3.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)));
tri.frustumCulled = false; const flat = new T3.Scene(), ortho = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); flat.add(tri);
const mat = (fs, uniforms, add) => new T3.ShaderMaterial({ extensions: { derivatives: true }, vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: add ? T3.AdditiveBlending : T3.NoBlending, transparent: !!add });
const pass = (m, target) => { tri.material = m; r.setRenderTarget(target); r.render(flat, ortho); };

const AO_GLSL = 'uniform sampler2D ta; uniform float aok; uniform vec2 apx; float shade(vec2 uv) { uv = floor(uv / apx + .5) * apx; return mix(1., (texture2D(ta, uv + apx * vec2(-1., -1.)).r + texture2D(ta, uv + apx * vec2(1., -1.)).r + texture2D(ta, uv + apx * vec2(-1., 1.)).r + texture2D(ta, uv + apx).r) * .25, aok); }\n';
const AO_U = () => ({ ta: { value: null }, aok: { value: 0 }, apx: { value: new T3.Vector2() } });
/* the glow: what is bright is kept, halved four times over (each a soft blur), then added back up through the sizes */
const mBright = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th;
  vec3 keep(vec2 uv) { vec3 c = texture2D(t, uv).rgb; float b = max(c.r, max(c.g, c.b)); return c * smoothstep(th, th + .22, b); }
  void main() { vec2 d = px * .5; gl_FragColor = vec4((keep(vUv + vec2(-d.x, -d.y)) + keep(vUv + vec2(d.x, -d.y)) + keep(vUv + vec2(-d.x, d.y)) + keep(vUv + vec2(d.x, d.y))) * .25, 1.); }`, { t: { value: null }, px: { value: new T3.Vector2() }, th: { value: .8 } });
const mDown = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
  void main() { vec2 d = px; vec3 c = texture2D(t, vUv).rgb * 4. + texture2D(t, vUv + vec2(-d.x, -d.y)).rgb + texture2D(t, vUv + vec2(d.x, -d.y)).rgb + texture2D(t, vUv + vec2(-d.x, d.y)).rgb + texture2D(t, vUv + vec2(d.x, d.y)).rgb; gl_FragColor = vec4(c / 8., 1.); }`, { t: { value: null }, px: { value: new T3.Vector2() } });
const mUp = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float k;
  void main() { vec2 d = px; vec3 c = texture2D(t, vUv + vec2(-d.x, 0.)).rgb + texture2D(t, vUv + vec2(d.x, 0.)).rgb + texture2D(t, vUv + vec2(0., -d.y)).rgb + texture2D(t, vUv + vec2(0., d.y)).rgb
    + (texture2D(t, vUv + vec2(-d.x, -d.y) * .5).rgb + texture2D(t, vUv + vec2(d.x, -d.y) * .5).rgb + texture2D(t, vUv + vec2(-d.x, d.y) * .5).rgb + texture2D(t, vUv + vec2(d.x, d.y) * .5).rgb) * 2.; gl_FragColor = vec4(c / 12. * k, 1.); }`, { t: { value: null }, px: { value: new T3.Vector2() }, k: { value: 1 } }, true);
/* the print: the picture and its glow together, darker towards the corners, with a breath of grain so that soft gradients do not band */
const mOut = mat(AO_GLSL + `varying vec2 vUv; uniform sampler2D t, tg; uniform float bloom, vig, time, crisp, clear; uniform vec2 res;
  float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  void main() { vec3 c = texture2D(t, vUv).rgb, g = texture2D(tg, vUv).rgb; vec2 e = 1. / res;
    /* crisp: each point is set off a little against its four neighbours, less where there is no room left above or below, so nothing rings */
    vec3 n1 = texture2D(t, vUv + vec2(e.x, 0.)).rgb, n2 = texture2D(t, vUv - vec2(e.x, 0.)).rgb, n3 = texture2D(t, vUv + vec2(0., e.y)).rgb, n4 = texture2D(t, vUv - vec2(0., e.y)).rgb, lo = min(c, min(min(n1, n2), min(n3, n4))), hi = max(c, max(max(n1, n2), max(n3, n4))), w = -crisp * sqrt(clamp(min(lo, 1. - hi) / max(hi, vec3(.001)), 0., 1.)) * .2;
    c = clamp((c + (n1 + n2 + n3 + n4) * w) / (1. + 4. * w), 0., 1.); if (aok > 0.) c *= shade(vUv); if (aok < 0.) { gl_FragColor = vec4(vec3(texture2D(ta, vUv).r), 1.); return; } c = 1. - (1. - c) * (1. - clamp(g * bloom, 0., 1.));
    vec2 q = (vUv - .5) * vec2(min(1., res.x / res.y), min(1., res.y / res.x)) * 2.; c *= 1. - vig * smoothstep(.55, 1.5, length(q));
    /* clear: fuller colour, and light and dark a little further apart, turning about a skin tone's shadow side so that no one's face gets darker */
    float l0 = dot(c, vec3(.3, .59, .11)); c = max(vec3(0.), mix(vec3(l0), c, 1. + .14 * clear)); vec3 lc = clamp(c, 0., 1.); c = mix(lc, mix(lc * lc * (1.9 - .0 * lc) + lc * .15, 1. - pow(1. - lc, vec3(1.32)), smoothstep(.12, .5, l0)), .5 * clear);
    c += (h(gl_FragCoord.xy + fract(time) * 61.) - .5) / 255. * 1.6; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, tg: { value: null }, bloom: { value: .3 }, vig: { value: .2 }, crisp: { value: 1 }, clear: { value: 1 }, time: { value: 0 }, res: { value: new T3.Vector2() }, ...AO_U() });

/* shade where things meet: the buffer also keeps how far away every point is, and wherever its neighbours crowd in front of a
   surface (a corner, a crevice, the foot of a wall, under a shelf) less of the sky's light could have reached it */
const mAO = mat(`varying vec2 vUv; uniform highp sampler2D td; uniform mat4 inv; uniform vec2 px, ps; uniform float rad;
  float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  vec3 vp(vec2 uv) { uv = (floor(uv / px) + .5) * px; float d = texture2D(td, uv).x; vec4 v = inv * vec4(uv * 2. - 1., d * 2. - 1., 1.); return v.xyz / v.w; }      /* each distance is taken at the middle of its own dot of the picture, or slopes come out rippled */
  void main() { vec2 uc = vUv + px * .25; float d = texture2D(td, (floor(uc / px) + .5) * px).x; if (d > .99995) { gl_FragColor = vec4(1.); return; }
    vec3 p = vp(uc), a = vp(uc + vec2(px.x, 0.)), b = vp(uc - vec2(px.x, 0.)), c = vp(uc + vec2(0., px.y)), e = vp(uc - vec2(0., px.y));
    vec3 dx = abs(a.z - p.z) < abs(p.z - b.z) ? a - p : p - b, dy = abs(c.z - p.z) < abs(p.z - e.z) ? c - p : p - e, n = normalize(cross(dx, dy));
    vec2 ruv = min(rad * ps / max(.05, -p.z), vec2(.07)); vec2 cell = mod(floor(gl_FragCoord.xy), 4.); float ang = (cell.x + cell.y * 4. + .5) * .3927 * 2.6, occ = 0., r2 = rad * rad, jit = fract((cell.x * 3. + cell.y * 7.) / 16. + .3) / 10.;      /* sixteen turns of the pattern, one to each dot of every four-by-four, which is exactly what the soft copy averages */
    for (int i = 0; i < 10; i++) { float t = float(i) / 10. + jit + .02, an = ang + float(i) * 2.39996; vec3 v = vp(uc + vec2(cos(an), sin(an)) * sqrt(t) * ruv) - p; float dd = dot(v, v);
      occ += max(0., dot(v, n) - .03 * rad - .003 * -p.z) / (dd + r2 * .02) * max(0., 1. - dd / r2); }
    gl_FragColor = vec4(vec3(clamp(1. - occ * rad * .2, 0., 1.)), 1.); }`, { td: { value: null }, inv: { value: new T3.Matrix4() }, px: { value: new T3.Vector2() }, ps: { value: new T3.Vector2() }, rad: { value: .5 } });

/* the hand: the finished picture, drawn over again as if by somebody: in pencil, as a blueprint, in printed dots, on squared paper, as an
   old film, in thick paint, or in stained glass. The outlines come from the distances (a flat thing has none, however it is seen; an
   edge or a fold has), and the hand is never quite steady: everything is drawn afresh about eight times a second, so the lines boil.
   k is how far the drawing has given way to the real thing, each manner in its own way. */
const HANDS = { pencil: 1, blueprint: 2, print: 3, squares: 4, film: 5, paint: 6, glass: 7 };
const mHand = mat(`varying vec2 vUv; uniform sampler2D t; uniform highp sampler2D td; uniform vec2 res; uniform float k, seed, time, dep; uniform int mode;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h2(vec2 p) { return vec2(h(p), h(p + 17.3)); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
  float fb(vec2 p) { return vn(p) * .55 + vn(p * 2.1 + 9.) * .29 + vn(p * 4.3 + 3.) * .16; }
  float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
  vec3 at(vec2 p) { return texture2D(t, p / res).rgb; }
  float dz(vec2 p) { return texture2D(td, p / res).x; }
  float edge(vec2 p, float w) { float e = 0.; if (dep > .5) { float c = dz(p), a = dz(p + vec2(w, 0.)), b = dz(p - vec2(w, 0.)), d = dz(p + vec2(0., w)), f = dz(p - vec2(0., w)); e = smoothstep(.004, .02, (abs(a + b - 2. * c) + abs(d + f - 2. * c)) / max(1e-5, 1. - min(c, min(min(a, b), min(d, f))))); }
    float l = lum(at(p + vec2(w, 0.))) - lum(at(p - vec2(w, 0.))), m = lum(at(p + vec2(0., w))) - lum(at(p - vec2(0., w))); return max(e, smoothstep(.1, .34, length(vec2(l, m))) * .8); }
  float hatch(vec2 p, float a, float gap) { float c = cos(a), s = sin(a); vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x); float y = q.y + (vn(q * vec2(.02, .05) / gap * 5. + seed) - .5) * gap * .8; return smoothstep(.62, .3, abs(fract(y / gap) - .5) * 2.4) * (.45 + .55 * vn(vec2(q.x * .08 / gap * 5., floor(y / gap)))); }
  void main() {
    vec2 p = vUv * res; float S = max(1., min(res.x, res.y) / 620.), asp = res.x / res.y; vec2 c0 = (vUv - .5) * vec2(max(asp, 1.), max(1. / asp, 1.)); vec3 real = at(p), o = real; float m = 0., rim = 0.;
    float flood = k * 1.6 - length(c0) * .62 - fb(vUv * vec2(asp, 1.) * 5.) * .62 + .02; m = smoothstep(0., .035, flood) * step(.0001, k); rim = smoothstep(0., .02, flood) * smoothstep(.075, .02, flood) * step(.0001, k);
    vec2 wob = (vec2(vn(p / (13. * S) + seed * 7.1), vn(p / (13. * S) + 40. + seed * 5.3)) - .5) * 3. * S;
    if (mode == 1) { vec3 paper = vec3(.972, .948, .895) - .035 * fb(p / (2.2 * S)) - .02 * vn(p / 90.); vec3 col = at(p + wob); float l = lum(col), e = edge(p + wob, 1.1 * S), e2 = edge(p + wob * -1.4 + 1.5 * S, 1.1 * S);
      float g = hatch(p, .82, 5.5 * S) * smoothstep(.62, .36, l) * .75 + hatch(p, -.7, 6. * S) * smoothstep(.4, .2, l) * .7 + hatch(p, .1, 5. * S) * smoothstep(.24, .1, l) * .7; g = max(g, max(e * (.72 + .28 * vn(p / (3. * S))), e2 * .32)); o = mix(paper, paper * (.55 + .62 * col), .34); o = mix(o, vec3(.2, .2, .27), clamp(g, 0., 1.) * .86); }
    else if (mode == 2) { vec2 q = p / (26. * S), f = abs(fract(q) - .5), f5 = abs(fract(q / 5.) - .5); float gr = smoothstep(.47, .5, max(f.x, f.y)) * .09 + smoothstep(.49, .5, max(f5.x, f5.y)) * .13, e = edge(p + wob * .35, S), l = lum(real); o = vec3(.075, .24, .5) * (.86 + .22 * fb(p / (60. * S))) + l * vec3(.02, .07, .12) + gr; o = mix(o, vec3(.9, .96, 1.), e * .95); o = mix(o, vec3(.62, .8, .96), hatch(p, .78, 7. * S) * smoothstep(.34, .18, l) * .28);
      float x = k * 1.12 - .04 - vUv.x + (vUv.y - .5) * .1; m = smoothstep(0., .003, x) * step(.0001, k); rim = 0.; o += vec3(.6, .9, 1.) * smoothstep(.05, 0., abs(x)) * step(.0001, k) * (1. - m); real += vec3(.4, .7, .9) * smoothstep(.03, 0., abs(x)) * step(.0001, k) * step(k, .999); }
    else if (mode == 3) { float gs = 6.4 * S; vec3 col = at(p); col = pow(col, vec3(.7)); vec3 ink = vec3(1.); for (int i = 0; i < 3; i++) { float a = i == 0 ? .26 : i == 1 ? 1.3 : 0.; float cc = cos(a), ss = sin(a); vec2 q = vec2(cc * p.x + ss * p.y, cc * p.y - ss * p.x) / gs, ce = (floor(q) + .5) * gs; vec2 w = vec2(cc * ce.x - ss * ce.y, cc * ce.y + ss * ce.x); vec3 s = pow(at(w), vec3(.7)); float v = i == 0 ? s.r : i == 1 ? s.g : s.b; float rr = sqrt(clamp(1. - pow(v, .8), 0., 1.)) * .66, d = length(fract(q) - .5), dot_ = smoothstep(rr + .07, rr - .07, d); if (i == 0) ink.r -= dot_ * .92; else if (i == 1) ink.g -= dot_ * .9; else ink.b -= dot_ * .86; }
      o = mix(ink * vec3(1., .975, .92), floor(col * 6. + .5) / 6., .56); float lz = 0.; if (dep > .5) { vec2 q = p + wob * .4; float w = 1.5 * S, c = dz(q), a = dz(q + vec2(w, 0.)), b = dz(q - vec2(w, 0.)), d = dz(q + vec2(0., w)), f = dz(q - vec2(0., w)); lz = smoothstep(.02, .06, (abs(a + b - 2. * c) + abs(d + f - 2. * c)) / max(1e-5, 1. - min(c, min(min(a, b), min(d, f))))); } o = mix(o, vec3(.09, .07, .13), lz * .92); }
    else if (mode == 4) { float bs = max(1., floor(mix(5., 1., smoothstep(.1, 1., k))) * S); vec2 ce = (floor(p / bs) + .5) * bs; vec3 col = at(ce); vec2 ij = mod(floor(p / bs), 4.); float b = (mod(ij.x * 2. + ij.y * 3. + floor(ij.x * .5) * 1. + floor(ij.y * .5) * 2., 4.) + mod(ij.x + ij.y, 2.) * 4. + .5) / 8. - .5; float n = mix(9., 40., k); vec3 hot = clamp((col - .5) * 1.12 + .5, 0., 1.); hot = mix(vec3(lum(hot)), hot, 1.25); o = floor(clamp(hot + b / n, 0., 1.) * n + .5) / n; float d0 = dz(ce), d1 = dz(ce + vec2(bs, 0.)), d2 = dz(ce - vec2(0., bs)); if (dep > .5) o *= 1. - .5 * (1. - k) * step(.02, (max(d1, d2) - d0) / max(1e-5, 1. - d0)); m = smoothstep(.93, 1., k); rim = 0.; }
    else if (mode == 5) { vec2 j = (h2(vec2(seed, 3.)) - .5) * 2.4 * S; float l = lum(at(p + j)); l = smoothstep(.04, .8, l); l += (h(floor(p / S) + seed * 91.) - .5) * .17; float x = h(vec2(floor(seed * 3.), 5.)) * res.x; l += smoothstep(1.4 * S, 0., abs(p.x - x)) * .35 * step(.45, h(vec2(seed, 8.))); l -= smoothstep(7. * S, 5. * S, length(p - h2(vec2(seed, 1.)) * res)) * .5 * step(.6, h(vec2(seed, 2.))); l *= .93 + .1 * h(vec2(seed, 9.)); l *= 1. - .75 * smoothstep(.42, .95, length(c0) * 1.25); o = mix(vec3(.05, .045, .05), vec3(.98, .94, .84), clamp(l, 0., 1.)); m = smoothstep(.05, .95, k); rim = 0.; }
    else if (mode == 6) { float R0 = 1.7 * S; vec3 best = real; float bv = 1e9; vec2 pp = p + wob * .8; for (int q = 0; q < 4; q++) { vec2 dir = vec2(q == 0 || q == 3 ? 1. : -1., q < 2 ? 1. : -1.); vec3 a = vec3(0.), b = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 s = at(pp + dir * vec2(float(i), float(j)) * R0); a += s; b += s * s; } a /= 16.; b = abs(b / 16. - a * a); float v = b.r + b.g + b.b; if (v < bv) { bv = v; best = a; } }
      float l = lum(best), br = fb(vec2(p.x * .9 + p.y * .5, p.y * .22) / (5. * S)) - .5; o = mix(vec3(l), best, 1.1) * (1. + br * .17) + .015; o = mix(o, vec3(.99, .96, .9), smoothstep(.72, .9, fb(p / (9. * S) + 4.)) * .16); }
    else { float cs = 13. * S; vec2 g = p / cs, i0 = floor(g), bc = vec2(0.); float d1 = 9., d2 = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 ce = i0 + vec2(float(x), float(y)), pt = ce + .12 + .76 * h2(ce); float d = length(g - pt); if (d < d1) { d2 = d1; d1 = d; bc = pt; } else if (d < d2) d2 = d; }
      vec3 col = at(bc * cs) * .5 + at(bc * cs + cs * .22) * .25 + at(bc * cs - cs * .22) * .25; float l = lum(col), v = h(floor(bc * 7.)); col = mix(vec3(l), col, 1.7) * (.95 + .4 * v) + .05; col *= .84 + .34 * smoothstep(-.6, .7, dot(g - bc, vec2(-.6, .8))) + .12 * fb(p / (7. * S)); col += .13 * smoothstep(.93, 1., sin(time * 1.1 + v * 6.3 + bc.x * .2)); float ld = smoothstep(.17, .08, d2 - d1); o = mix(col, vec3(.06, .05, .08) + .1 * smoothstep(.02, .0, d2 - d1), ld); m = smoothstep(0., .12, k * 1.5 - length(c0) * .7 - v * .5) * step(.0001, k); rim = 0.; }
    if (k >= .999) { m = 1.; rim = 0.; } o = mix(o, real, m); o *= 1. - rim * .22; gl_FragColor = vec4(o, 1.); }`,
  { t: { value: null }, td: { value: null }, res: { value: new T3.Vector2() }, k: { value: 0 }, seed: { value: 0 }, time: { value: 0 }, dep: { value: 1 }, mode: { value: 1 } });
const hand = { mode: 0, k: 1, hold: 0, on(name, k) { hand.mode = HANDS[name] || 0; hand.k = k == null ? 0 : k; hand.scene = null; }, scene: null, at: 0 };

/* Some things are not to be drawn over: the girls' faces, photographs, falling snow. They are put down a second time, as they are, on top of the
   finished drawing, wherever nothing stands in front of them (which the kept distances tell). */
const CLEAN = { td: { value: null }, px: { value: new T3.Vector2() }, on: { value: 0 } }, BLANK = new T3.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, T3.RGBAFormat); BLANK.needsUpdate = true; CLEAN.td.value = BLANK; const lit = { scene: null, n: 0 };
function clean(o) {
  o.layers.enable(1); for (const m of [].concat(o.material)) { if (m.userData.clean) continue; m.userData.clean = true; const was = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, rr) => { if (was) was.call(m, sh, rr); sh.uniforms.cTd = CLEAN.td; sh.uniforms.cPx = CLEAN.px; sh.uniforms.cOn = CLEAN.on; sh.fragmentShader = 'uniform highp sampler2D cTd; uniform vec2 cPx; uniform float cOn;\n' + sh.fragmentShader.replace(/void main\(\)\s*\{/, x => x + ' if (cOn > .5 && gl_FragCoord.z > texture2D(cTd, gl_FragCoord.xy * cPx).x + 4e-5) discard;'); };
    m.customProgramCacheKey = () => 'clean' + (key ? key.call(m) : ''); m.needsUpdate = true; } return o;
}
/* what is being pointed at, for the crayon: a box in the scene, where it comes on the screen, and how far round the crayon has gone */
const ringed = { k: 0, x: 0, y: 0, rx: 1, ry: 1 }, rv = new T3.Vector3();
function ring(k, box, camera) {
  ringed.k = 0; if (!(k > .01) || !box || box.isEmpty()) return; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { rv.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); if (rv.z > 1) return; x0 = Math.min(x0, rv.x); x1 = Math.max(x1, rv.x); y0 = Math.min(y0, rv.y); y1 = Math.max(y1, rv.y); }
  if (x1 - x0 > 1.3 || y1 - y0 > 1.5) return; ringed.k = k; ringed.x = (x0 + x1 + 2) / 4 * G.W; ringed.y = (2 - y0 - y1) / 4 * G.H; ringed.rx = (x1 - x0) / 4 * G.W * 1.16 + 8; ringed.ry = (y1 - y0) / 4 * G.H * 1.16 + 8;
}
/* what is kept for the top (layer 1): the two girls, who are drawings already and are never lit, hatched or darkened, and anything marked clean */
function onTop(r, scene, camera, dt) {
  if (lit.scene !== scene || !(lit.n++ % 60)) { lit.scene = scene; scene.traverse(q => { if (q.isLight) q.layers.enable(1); }); }
  const mask = camera.layers.mask, bg = scene.background, ac = r.autoClear, sh = r.shadowMap.needsUpdate; CLEAN.td.value = dt || BLANK; CLEAN.px.value.set(1 / W, 1 / H); CLEAN.on.value = dt ? 1 : 0; r.setRenderTarget(null); scene.background = null; camera.layers.set(1); r.autoClear = false; r.clearDepth(); r.render(scene, camera);
  r.autoClear = ac; camera.layers.mask = mask; scene.background = bg; CLEAN.on.value = 0; CLEAN.td.value = BLANK; r.shadowMap.needsUpdate = sh;
}
function plainly(r, scene, camera) { const m = camera.layers.mask; camera.layers.enable(1); r.setRenderTarget(null); r.render(scene, camera); camera.layers.mask = m; }
/* ink: the whole picture as a drawing in brush pen over flat washes, which is how the map is always seen. The lines come from the distances (on a
   flat wall they change evenly, so only an edge or a fold makes a line) and from where one colour stops and another starts; they are uneven, they
   break off, and the colour does not quite keep inside them. */
const mInk = mat(`varying vec2 vUv; uniform sampler2D t; uniform highp sampler2D td; uniform vec2 res; uniform sampler2D tp; uniform float S, boil, line, grow, rk; uniform vec4 ring; uniform vec3 wash, pen, rc;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
  float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
  vec3 at(vec2 p) { return texture2D(t, p / res).rgb; }
  float dz(vec2 p) { return texture2D(td, p / res).x; }
  vec2 fold(vec2 p, float w) { float c = dz(p), a = dz(p + vec2(w, 0.)), b = dz(p - vec2(w, 0.)), d = dz(p + vec2(0., w)), f = dz(p - vec2(0., w)), n = max(1e-6, 1. - min(c, min(min(a, b), min(d, f)))); float e = (abs(a + b - 2. * c) + abs(d + f - 2. * c)) / n; return vec2(smoothstep(.0026, .01, e), smoothstep(.02, .06, e)); }
  float hatch(vec2 p, float gap) { vec2 q = vec2(.82 * p.x + .57 * p.y, .82 * p.y - .57 * p.x); float y = q.y / gap + (vn(q * .03 / S) - .5) * 1.4; return smoothstep(.2, .1, abs(fract(y) - .5)) * smoothstep(.35, .6, vn(vec2(q.x * .035 / S, floor(y) * 3.7))); }
  float stop_(vec2 p, float w) { vec3 a = at(p + vec2(w, 0.)) - at(p - vec2(w, 0.)), b = at(p + vec2(0., w)) - at(p - vec2(0., w)); return smoothstep(.2, .5, sqrt(dot(a, a) + dot(b, b))); }
  void main() { vec2 p = vUv * res; vec2 wob = (vec2(vn(p / (17. * S) + boil), vn(p / (17. * S) + 40. + boil)) - .5) * 3.4 * S + (vec2(vn(p / (5. * S) + 7.), vn(p / (5. * S) + 90.)) - .5) * 1.1 * S;
    /* the wash: a small patch of the picture at a time, keeping to whichever side of an edge is evener, then brought down to a few tones */
    vec2 q = p + wob * 1.5 + vec2(.9, -.7) * S; vec3 best = at(q); float bv = 1e9; for (int k = 0; k < 4; k++) { vec2 d = vec2(k == 0 || k == 3 ? 1. : -1., k < 2 ? 1. : -1.) * S * 1.15; vec3 a = at(q), b = at(q + d * vec2(1., 0.)), c = at(q + d * vec2(0., 1.)), e = at(q + d), f = at(q + d * 2.), m = (a + b + c + e + f) * .2; vec3 v3 = abs(a - m) + abs(b - m) + abs(c - m) + abs(e - m) + abs(f - m); float v = v3.r + v3.g + v3.b; if (v < bv) { bv = v; best = m; } }
    float l = lum(best), pool = vn(p / (46. * S)) * .6 + vn(p / (19. * S) + 5.) * .4, dry = vn(vec2(p.x + p.y * .4, p.y * 3.2 - p.x * .3) / (7. * S)), n = 7., st = floor(l * n + pool * .9) / n; vec3 col = best * mix(1., clamp((st + .02) / max(l, .04), .8, 1.25), .5);
    col *= (.955 + .1 * pool) * (.975 + .05 * dry); col = mix(vec3(lum(col)), col, 1.04) * wash;
    col *= 1. - .07 * smoothstep(.55, .95, vn(p / (1.15 * S)));                      /* the tooth of the paper */
    /* the two of them are never painted darker than they are lit: no hatching, no grey in the wash (their materials leave a half in the picture's fourth channel) */
    float who = smoothstep(.3, .06, abs(texture2D(tp, vUv).a - .5)); col = mix(col, max(col, best * 1.05), who);
    /* the pen */
    float press = vn(p / (26. * S) + 11.), skip = vn(p / (6.5 * S) + 3.); vec2 e1 = fold(p + wob, (.5 + .5 * press) * S), e2 = fold(p + wob + .6 * S, (.5 + .7 * press) * S); float thin = max(e1.x, stop_(p + wob, .6 * S) * .75) * smoothstep(.16, .42, skip) * (.55 + .4 * press), thick = max(e1.y, e2.y) * smoothstep(.04, .2, skip);
    col *= 1. - .34 * hatch(p, 5.2 * S) * smoothstep(.34, .2, l) * (1. - who);
    float ink = clamp(max(thin * mix(.55, 1., line), thick * mix(.35, 1., line)), 0., 1.) * (.88 + .12 * h(floor(p / S)));
    vec3 paper = vec3(.985, .962, .91) * (1. - .05 * smoothstep(.55, .95, vn(p / (1.15 * S))));
    /* coming into being: the pen goes across the paper first, and then the colour is laid in, spreading from pools with a darker rim as wet paint does */
    if (grow < 1.) { float go = vUv.x * .5 + (1. - vUv.y) * .5 + (vn(p / (70. * S)) - .5) * .5, pn = smoothstep(go - .1, go + .02, grow * 2.1 - .1), wet = grow * 2.6 - .95 - (vn(p / (120. * S) + 21.) * .8 + vn(p / (34. * S) + 9.) * .3 + (1. - vUv.y) * .35), w = smoothstep(0., .05, wet); col = mix(paper, col * (1. - .2 * smoothstep(.16, .03, wet)), w); ink *= pn; }
    /* what is pointed at is ringed in crayon, by hand: round once and a little over */
    if (rk > .01) { vec2 d = (p + wob * 2.2 - ring.xy) / ring.zw; float a = fract(atan(d.y, d.x) / 6.28318 + .62), r = length(d) + (vn(vec2(a * 5., 3.)) - .5) * .1, w = (2.6 + 1.6 * vn(vec2(a * 9., 7.))) * S / min(ring.z, ring.w), on = smoothstep(w, w * .55, abs(r - 1. + a * .07 - .035)) * step(a, rk * 1.05), two = smoothstep(w, w * .55, abs(r - 1.05 + a * .12)) * step(a, rk * 1.5 - .95); col = mix(col, rc, max(on, two) * (.72 + .28 * vn(p / (1.6 * S)))); ink *= 1. - max(on, two) * .8; }
    gl_FragColor = vec4(mix(col, pen + col * .06, ink), 1.); }`, { grow: { value: 1 }, rk: { value: 0 }, ring: { value: new T3.Vector4(0, 0, 1, 1) }, rc: { value: new T3.Vector3(.93, .2, .42) }, t: { value: null }, td: { value: null }, tp: { value: null }, res: { value: new T3.Vector2() }, S: { value: 1 }, line: { value: 1 }, boil: { value: 0 }, wash: { value: new T3.Vector3(1.01, .985, .94) }, pen: { value: new T3.Vector3(.1, .075, .085) } });

/* under water. For every point of the picture the buffer also knows how far away it is, which is enough to put it back in the
   world, and so: a net of light crawls over whatever is near the surface, colour drains with distance (red first) into the blue
   of the water, and the sun comes down in shafts that the view passes through. */
const mWater = mat(AO_GLSL + `varying vec2 vUv; uniform sampler2D t, tc; uniform highp sampler2D td; uniform mat4 inv, cw; uniform vec3 eye, shallow, deep, sunc; uniform vec2 sun; uniform float time, y0, dens, caus, shafts, far;
  float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  float net(vec2 p) { vec2 w = vec2(sin(p.y * .9 + time * .7), cos(p.x * .8 - time * .6)) * .05; float a = texture2D(tc, p * .14 + w + vec2(time * .012, time * .008)).r, b = texture2D(tc, p * .1 - w * 1.3 + vec2(-time * .01, time * .013) + .37).r; return a * b * 2.6 + (a + b) * .55; }
  void main() {
    vec3 c = texture2D(t, vUv).rgb; if (aok > 0.) c *= shade(vUv); float d = texture2D(td, vUv).x; vec4 v = inv * vec4(vUv * 2. - 1., d * 2. - 1., 1.); vec3 p = (cw * vec4(v.xyz / v.w, 1.)).xyz, rd = normalize(p - eye); float dist = d >= .99999 ? far : distance(p, eye);
    if (d < .99999) { float dep = max(0., y0 - p.y); vec3 nn = normalize(cross(dFdx(p), dFdy(p))); float upw = smoothstep(.5, .92, abs(nn.y));      /* the light comes from above: it nets the sand and the tops of things, not their sides */
      c *= 1. + caus * (net(p.xz + sun * dep) - .4) * exp(-dep * .05) * exp(-dist * dens * 1.4) * 1.15 * upw; }
    vec3 ext = exp(-max(0., dist - 1.5) * dens * vec3(1.18, .86, .7)), wc = mix(deep, shallow, smoothstep(-.5, .8, rd.y)) * (.55 + .45 * exp(-max(0., y0 - eye.y) * .05)); c = c * ext + wc * (1. - ext);
    float n = 0., reach = min(dist, far * .6), st = reach / 12., j = h(gl_FragCoord.xy + fract(time * 7.) * 37.);
    for (int i = 0; i < 12; i++) { float s = (float(i) + j) * st; vec3 q = eye + rd * s; float dep = y0 - q.y; if (dep < 0.) continue; vec2 u = (q.xz + sun * dep) * .045; float b = texture2D(tc, u * 2.3 + vec2(time * .011, -time * .007)).r * (.25 + 1.5 * texture2D(tc, u * .6 + vec2(-time * .003, time * .005) + .21).g);
      n += b * exp(-dep * .05) * exp(-s * dens * .6) * st; }
    float toSun = max(0., dot(rd, normalize(vec3(sun.x, 1., sun.y)))); c += sunc * n * shafts * (.55 + 1.6 * toSun * toSun); gl_FragColor = vec4(c, 1.); }`.replace('c = c * ext + wc * (1. - ext);', 'wc *= 1. + .45 * pow(max(0., dot(rd, normalize(vec3(sun.x, 1., sun.y)))), 3.); c = c * ext + wc * (1. - ext);'),
  { t: { value: null }, td: { value: null }, tc: { value: null }, inv: { value: new T3.Matrix4() }, cw: { value: new T3.Matrix4() }, eye: { value: new T3.Vector3() }, shallow: { value: new T3.Color() }, deep: { value: new T3.Color() }, sunc: { value: new T3.Color() }, sun: { value: new T3.Vector2() }, time: { value: 0 }, y0: { value: 10 }, dens: { value: .05 }, caus: { value: 1 }, shafts: { value: .05 }, far: { value: 100 }, ...AO_U() });

/* the net of light itself, made once: red is the bright web that sunlight makes on a sea bed (the borders between scattered cells,
   so it tiles), green is a soft, blotchy cloud for the shafts */
function ripple() {
  const N = 256, C = 7, rnd = G.R(4471), px = [], c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data;
  for (let i = 0; i < C * C; i++) px.push([(i % C + .15 + rnd() * .7) / C, (Math.floor(i / C) + .15 + rnd() * .7) / C]);
  const blobs = Array.from({ length: 22 }, () => [rnd(), rnd(), .06 + rnd() * .1]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; let a = 9, b = 9;
    for (const q of px) { let dx = Math.abs(u - q[0]), dy = Math.abs(v - q[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const e = dx * dx + dy * dy; if (e < a) { b = a; a = e; } else if (e < b) b = e; }
    const edge = Math.sqrt(b) - Math.sqrt(a), web = Math.pow(Math.max(0, 1 - edge * C * 1.5), 2.2); let cl = 0;
    for (const q of blobs) { let dx = Math.abs(u - q[0]), dy = Math.abs(v - q[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); cl += Math.exp(-(dx * dx + dy * dy) / (q[2] * q[2])); }
    const k = (y * N + x) * 4; D[k] = Math.min(255, web * 255); D[k + 1] = Math.min(255, Math.max(0, cl - .25) * 190); D[k + 2] = 0; D[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; return t;
}

let handT = null, W = 0, H = 0, soft = null, deepT = null, wet = null, aoT = null, halves = [], caust = null, bad = false, deepOK = true; const size = new T3.Vector2(), DEF = { ink: 1, line: 1, bloom: .16, th: .92, vig: .16, ao: .7, aor: .36, crisp: .85, clear: 1 };
const target = (w, h, o) => { const t = new T3.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, format: T3.RGBAFormat, depthBuffer: false, stencilBuffer: false }, o)); t.texture.generateMipmaps = false; return t; };
function fit() {
  r.getDrawingBufferSize(size); if (size.x === W && size.y === H) return; W = size.x; H = size.y;
  for (const t of [soft, deepT, wet, aoT, handT, ...halves]) if (t) t.dispose(); handT = null;
  soft = new T3.WebGLMultisampleRenderTarget(W, H, { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, format: T3.RGBAFormat, encoding: T3.sRGBEncoding }); soft.samples = 4; soft.texture.generateMipmaps = false;
  if (deepOK) { soft.depthTexture = new T3.DepthTexture(W, H); soft.depthTexture.type = T3.UnsignedIntType; } aoT = target(Math.ceil(W / 2), Math.ceil(H / 2));      /* smooth edges, for the ordinary case */
  deepT = null; wet = null; halves = []; let w = W, h = H; for (let i = 0; i < 5; i++) { w = Math.ceil(w / 2); h = Math.ceil(h / 2); halves.push(target(w, h)); }
}
/* How sharp. The picture is made as fine as the screen, or half as fine again on an ordinary one, up to a number of points; and only if frame
   after frame is slow, for seconds together, with nothing being fetched or crossed over, does it make do with fewer. One long frame
   says nothing. Each new place starts by trying one step finer again (twice at most, and not on
   a machine that was far too slow for it: there it would only make arriving anywhere slower). */
const FINE = [6.6e6, 3.6e6, 2.2e6, 1.3e6, .4e6], gaps = [];        /* the last is for a machine that cannot manage sixteen pictures a second: soft, but it moves */
let took = 0; let level = 0, last = 0, rest = 0, tries = 0, where = '', weak = false;
k3.px = () => { const d = window.devicePixelRatio || 1; return Math.max(Math.min(d, 1), Math.min(d < 1.5 ? 1.5 : d, Math.sqrt(FINE[level] / Math.max(1, G.W * G.H)))); };
function pace() {
  const now = performance.now(), gap = now - last; last = now; const at = G.scene || ''; if (at !== where) { where = at; gaps.length = 0; took = 0; rest = now + 2500; if (level && tries < 2 && !weak) { level--; tries++; if (k3.level) k3.level(level); return true; } }
  if (gap > 4000 || document.hidden || now < rest || (G.wipe && G.wipe.busy) || (hand.mode && hand.k < 1)) { gaps.length = 0; took = 0; return false; }
  gaps.push(gap); took += gap; if (gaps.length < 90 && !(took > 3500 && gaps.length > 5)) return false; const long = gaps.filter(v => v > 200).length, mid = long > 2 ? took / gaps.length : gaps.slice().sort((a, b) => a - b)[gaps.length >> 1], end = FINE.length - (mid > 60 ? 1 : 2); gaps.length = 0; took = 0; if (mid > 120) weak = true; if (mid < 31 || level >= end) return false; level = Math.min(end, level + (mid > 90 ? 2 : 1)); rest = now + 1500; if (k3.level) k3.level(level); return true;
}
function render(scene, camera, o) {
  if (pace()) { if (G.room3 && G.room3.cur) G.room3.cur.size(); else if (G.scenes.map.resize) G.scenes.map.resize(); }
  if (bad) { plainly(r, scene, camera); return; }
  const drawn = hand.mode && hand.k < 1, now = G.time || 0;
  if (drawn && hand.hold && hand.scene === scene && r.domElement.width === W && r.domElement.height === H && now >= hand.at && now - hand.at < hand.hold) return;      /* a drawing is made a dozen times a second, not sixty, and stays up in between */
  if (drawn) { hand.scene = scene; hand.at = now; }
  try {
    o = o || DEF; fit(); const wa = o.water, t = G.time || 0; let src;
    if (wa) {                                                                                          /* a buffer that also keeps distance (it cannot be smoothed as well, but the water hides that) */
      if (!deepT) { deepT = target(W, H, { depthBuffer: true, encoding: T3.sRGBEncoding }); deepT.depthTexture = new T3.DepthTexture(W, H); deepT.depthTexture.type = T3.UnsignedIntType; wet = target(W, H); }
      if (!caust) caust = ripple();
      r.setRenderTarget(deepT); r.render(scene, camera); const u = mWater.uniforms; u.t.value = deepT.texture; u.td.value = deepT.depthTexture; u.tc.value = caust; u.inv.value.copy(camera.projectionMatrixInverse); u.cw.value.copy(camera.matrixWorld); u.eye.value.setFromMatrixPosition(camera.matrixWorld);
      u.shallow.value.set(wa.shallow || '#3fb6c8'); u.deep.value.set(wa.deep || '#0a3f63'); u.sunc.value.set(wa.sunc || '#dff8ee'); u.sun.value.set(wa.sun ? wa.sun[0] : .22, wa.sun ? wa.sun[1] : .1); u.time.value = G.RM ? 0 : t; u.y0.value = wa.y; u.dens.value = wa.dens == null ? .05 : wa.dens; u.caus.value = wa.caus == null ? 1 : wa.caus; u.shafts.value = wa.shafts == null ? .05 : wa.shafts; u.far.value = wa.far || camera.far;
    } else { r.setRenderTarget(soft); r.render(scene, camera); src = soft.texture; }
    /* the shade of nearness, worked out at half size from the distances */
    const dt = wa ? deepT.depthTexture : soft.depthTexture, aok = dt ? (o.ao == null ? DEF.ao : o.ao) : 0, fin = wa ? mWater.uniforms : mOut.uniforms; mWater.uniforms.aok.value = mOut.uniforms.aok.value = 0;
    if (aok) { const a = mAO.uniforms, e = camera.projectionMatrix.elements; a.td.value = dt; a.inv.value.copy(camera.projectionMatrixInverse); a.px.value.set(1 / W, 1 / H); a.ps.value.set(e[0] * .5, e[5] * .5); a.rad.value = o.aor || DEF.aor; pass(mAO, aoT); fin.ta.value = aoT.texture; fin.aok.value = aok; fin.apx.value.set(1 / aoT.width, 1 / aoT.height); }
    if (wa) { pass(mWater, wet); src = wet.texture; }
    const auto = r.autoClear; let u = mBright.uniforms; u.t.value = src; u.px.value.set(1 / W, 1 / H); u.th.value = o.th == null ? DEF.th : o.th; pass(mBright, halves[0]);
    for (let i = 1; i < halves.length; i++) { u = mDown.uniforms; u.t.value = halves[i - 1].texture; u.px.value.set(1 / halves[i - 1].width, 1 / halves[i - 1].height); pass(mDown, halves[i]); }
    r.autoClear = false; for (let i = halves.length - 1; i > 0; i--) { u = mUp.uniforms; u.t.value = halves[i].texture; u.px.value.set(1 / halves[i].width, 1 / halves[i].height); u.k.value = 1; pass(mUp, halves[i - 1]); } r.autoClear = auto;
    u = mOut.uniforms; u.t.value = src; u.tg.value = halves[0].texture; u.bloom.value = o.bloom == null ? DEF.bloom : o.bloom; u.vig.value = o.vig == null ? DEF.vig : o.vig; u.crisp.value = o.crisp == null ? DEF.crisp : o.crisp; u.clear.value = o.clear == null ? DEF.clear : o.clear; u.time.value = G.RM ? 0 : t; u.res.value.set(W, H);
    if ((o.ink == null ? DEF.ink : o.ink) && dt && !drawn) { if (!handT) handT = target(W, H); pass(mOut, handT); u = mInk.uniforms; u.t.value = handT.texture; u.tp.value = src; u.td.value = dt; u.res.value.set(W, H); u.S.value = Math.max(.8, H / G.H) * (G.W < 600 ? .8 : 1); u.line.value = o.line == null ? DEF.line : o.line; u.boil.value = G.RM ? 0 : Math.floor(t * 3) % 3 * 31; u.grow.value = k3.POP.value; u.rk.value = ringed.k; { const q = W / G.W; u.ring.value.set(ringed.x * q, H - ringed.y * q, Math.max(12, ringed.rx * q), Math.max(12, ringed.ry * q)); } pass(mInk, null); if (k3.POP.value < .62) return; onTop(r, scene, camera, dt); return; }
    if (!drawn) { pass(mOut, null); onTop(r, scene, camera, dt); return; }
    if (!handT) handT = target(W, H); pass(mOut, handT); u = mHand.uniforms; u.t.value = handT.texture; u.td.value = dt || null; u.dep.value = dt ? 1 : 0; u.res.value.set(W, H); u.k.value = hand.k; u.time.value = G.RM ? 0 : t; u.seed.value = G.RM ? 1 : Math.floor(t * 8) % 97 + 1; u.mode.value = hand.mode; pass(mHand, null); onTop(r, scene, camera, dt);
  } catch (err) { bad = true; console.warn('The finishing pass could not be used; scenes are drawn plainly.', err); plainly(r, scene, camera); }
}
/* ------------------------------------------------------------------ under water, the things themselves
   A surface under the sea is not painted a colour: sand lies in ripples, rock is crusted and furred with weed where the light
   reaches it, and the sunlight on all of it comes down through the waves in a moving net, redder light first lost on the way.
   wet.mat(material, kind) gives a copy of a material that is drawn that way. The kinds: 'plain', 'seabed' (sand, turning to rock
   where the table of the bottom says so), 'rock', 'coral', 'soft' and 'kelp' (which also sway, by how far above the bottom each
   point is), 'fish' (dark-backed, pale-bellied, and swimming with their bodies), 'beast' (mottled), and 'body' (lit by the sea,
   otherwise left alone). wet.sea() is the surface from underneath: straight up, a round window of sky with the sun broken up in
   it; further out, where light cannot get through, a mirror of the deep. */
const WU = { wetT: { value: null }, wetC: { value: null }, wetH: { value: null }, wetO: { value: new T3.Vector3() }, wetA: { value: new T3.Vector3(.07, .022, .012) }, wetS: { value: new T3.Vector4(.1, 13, 0, 262) }, wetN: { value: 2 }, wetSun: { value: new T3.Vector2() } };
const KIND = { plain: 0, seabed: 1, rock: 2, coral: 3, soft: 4, kelp: 5, fish: 6, beast: 7, body: 8 };
const W_PARS = `varying vec3 wPos; varying vec3 wNor; varying vec3 oPos; varying vec3 oNor;
uniform sampler2D wetH; uniform vec3 wetO; uniform vec4 wetS; uniform float wetN;
vec2 whm(vec2 xz) { vec2 g = clamp((vec2(xz.x, -xz.y) / wetS.w * .5 + .5) * (wetN - 1.), vec2(0.), vec2(wetN - 1.001)); ivec2 i = ivec2(floor(g)); vec2 f = fract(g);
  vec4 a = texelFetch(wetH, i, 0), b = texelFetch(wetH, i + ivec2(1, 0), 0), c = texelFetch(wetH, i + ivec2(0, 1), 0), d = texelFetch(wetH, i + ivec2(1, 1), 0), m = mix(mix(a, b, f.x), mix(c, d, f.x), f.y); return vec2((m.r * 65280. + m.g * 255.) / 100., m.b); }
`;
const W_FRAG = `uniform sampler2D wetT, wetC; uniform vec3 wetA; uniform vec2 wetSun; uniform float wetF, wetL;
vec4 wtri(vec3 p, vec3 w, float s) { return texture2D(wetT, p.zy * s) * w.x + texture2D(wetT, p.xz * s) * w.y + texture2D(wetT, p.xy * s) * w.z; }
vec3 wbump(vec3 p, vec3 w, float s) { vec2 a = texture2D(wetT, p.zy * s).xy - .5, b = texture2D(wetT, p.xz * s).xy - .5, c = texture2D(wetT, p.xy * s).xy - .5; return vec3(0., a.y, a.x) * w.x + vec3(b.x, 0., b.y) * w.y + vec3(c.x, c.y, 0.) * w.z; }
float wnet(vec2 p, float t) { vec2 w = vec2(sin(p.y * .09 + t * .7), cos(p.x * .08 - t * .6)) * .05; float a = texture2D(wetC, p * .034 + w + vec2(t * .012, t * .008)).r, b = texture2D(wetC, p * .023 - w * 1.3 + vec2(-t * .01, t * .013) + .37).r; return a * b * 2.6 + (a + b) * .55; }
vec3 wrock(vec3 base, vec3 mp, vec3 mn, vec4 t1, vec4 t2, vec4 t3) {
  vec3 c = base * (.5 + 1. * t2.b) * (.75 + .5 * t1.b); c *= .88 + .12 * sin(mp.y * 1.1 + t3.b * 9.); float up = smoothstep(.2, .8, mn.y);
  c = mix(c, vec3(.3, .16, .2) * (.6 + .8 * t1.b), smoothstep(.55, .63, t3.a + (t2.b - .5) * .3) * .7);                 /* a pink-mauve crust */
  c = mix(c, vec3(.12, .15, .055) * (.5 + 1. * t1.b), up * smoothstep(.44, .6, t2.a) * .8);                          /* weed, where the light falls */
  c = mix(c, vec3(.47, .41, .29) * (.8 + .3 * t1.b), up * smoothstep(.46, .26, t2.b) * .6); return c; }               /* sand settled in the hollows */
`;
const W_COLOUR = `
#if WET >= 6
  vec3 mp = oPos, mn = normalize(oNor);
#else
  vec3 mp = (wPos - wetO) / wetS.x, mn = normalize(wNor);
#endif
  vec3 ww = pow(abs(mn), vec3(4.)); ww /= ww.x + ww.y + ww.z; vec3 wbmp = vec3(0.), wc0 = diffuseColor.rgb; float wcav = 1.;
#if WET == 0
  { vec4 t1 = wtri(mp, ww, .21), t2 = wtri(mp, ww, .043); vec3 c = wc0 * (.65 + .6 * t2.b) * (.85 + .3 * t1.b); diffuseColor.rgb = mix(c, c * vec3(.5, .72, .45), smoothstep(.3, .9, mn.y) * smoothstep(.42, .6, t2.a) * .55); wbmp = wbump(mp, ww, .21) * .8; }
#elif WET == 1
  { vec4 t1 = wtri(mp, ww, .21), t2 = wtri(mp, ww, .043), t3 = wtri(mp + 31., ww, .0113); float rk = smoothstep(.3, .6, whm(mp.xz).y + (1. - mn.y) * 1.3 + (t2.b - .5) * .5);
    float rph = dot(mp.xz + (vec2(t3.b, t3.a) - .5) * 34., vec2(.83, .55)) * 2.5 + t2.a * 3.;
    vec3 sand = wc0 * (.8 + .34 * t1.b) * (.93 + .07 * sin(rph)) * (.82 + .36 * t3.b); sand = mix(sand, sand * vec3(.5, .47, .45), smoothstep(.69, .77, t1.a) * .6);
    diffuseColor.rgb = mix(sand, wrock(vec3(.17, .155, .135), mp, mn, t1, t2, t3), rk);
    wbmp = mix(wbump(mp, ww, .21) * .6 + vec3(.83, 0., .55) * cos(rph) * .26, wbump(mp, ww, .21) * 1.4 + wbump(mp, ww, .043) * 2.2, rk); wcav = mix(1., .5 + .7 * t2.b, rk); }
#elif WET == 2
  { vec4 t1 = wtri(mp, ww, .21), t2 = wtri(mp, ww, .043), t3 = wtri(mp + 31., ww, .0113); diffuseColor.rgb = wrock(wc0, mp, mn, t1, t2, t3); wbmp = wbump(mp, ww, .21) * 1.4 + wbump(mp, ww, .043) * 2.2; wcav = .5 + .7 * t2.b; }
#elif WET == 3
  { vec4 t1 = wtri(mp, ww, .5), t2 = wtri(mp, ww, .06); diffuseColor.rgb = wc0 * (.55 + .9 * t1.b) * (.8 + .4 * t2.b) * mix(.72, 1.22, smoothstep(-.3, .9, mn.y)); wbmp = wbump(mp, ww, .5) * 1.6; wcav = .7 + .4 * t1.b; }
#elif WET == 4 || WET == 5
  { vec4 t1 = wtri(mp, ww, .3); diffuseColor.rgb = wc0 * (.6 + .8 * t1.b); }
#elif WET == 6
  { vec4 t1 = wtri(mp, ww, .9); vec3 c = wc0 * (.75 + .5 * t1.b) * mix(1., .5, smoothstep(.15, .9, mn.y)); diffuseColor.rgb = mix(c, vec3(.6, .65, .66), smoothstep(-.1, -.85, mn.y) * .5); }
#elif WET == 7
  { vec4 t1 = wtri(mp, ww, .33), t2 = wtri(mp, ww, .09); diffuseColor.rgb = wc0 * (.62 + .76 * t1.b) * (.8 + .4 * t2.b); }
#endif
`;
const W_NORMAL = `
#if WET < 6
  { vec3 n2 = normalize((viewMatrix * vec4(normalize(normalize(wNor) + wbmp), 0.)).xyz); normal = gl_FrontFacing ? n2 : -n2; }
#endif
`;
const W_LIGHT = `
  { float wd = max(0., wetS.y - wPos.y); vec3 wab = mix(vec3(1.), exp(-wd * wetA), wetF);
    float wcf = mix(1., .42 + 1.9 * wnet((wPos.xz + wetSun * wd) / wetS.x, wetS.z), exp(-wd * .035) * mix(.45, 1., wetF));
    reflectedLight.directDiffuse *= wab * wcf * wetL; reflectedLight.directSpecular *= wab * wcf * wetL; irradiance *= mix(vec3(1.), exp(-wd * wetA * .6), wetF) * wcav; }
#if WET == 8
  irradiance = mix(irradiance, vec3(dot(irradiance, vec3(.3333))) * vec3(1.05, 1., .95), .7);                        /* a person keeps her own colouring: the blue of the water is not laid over her skin */
#endif
`;
const W_VNORMAL = `
  oNor = objectNormal; oPos = position; { vec3 n0 = objectNormal;
#ifdef USE_INSTANCING
    n0 = mat3(instanceMatrix) * n0;
#endif
    wNor = normalize(mat3(modelMatrix) * n0); }
`;
const W_VBEGIN = `
#if WET == 6
  { float ph = 0.;
#ifdef USE_INSTANCING
    ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .9;
#endif
    transformed.x += sin(transformed.z * 1.2 + wetS.z * 9. + ph) * .1 * max(0., .4 - transformed.z); }
#endif
`;
const W_VPROJECT = `
  vec4 wp = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  wp = instanceMatrix * wp;
#endif
  wp = modelMatrix * wp;
#if WET == 4 || WET == 5
  { vec3 mp = (wp.xyz - wetO) / wetS.x; float hh = max(0., mp.y - whm(mp.xz).x), t = wetS.z;
#if WET == 4
    float bend = hh * hh / (hh + 8.) * .1;
#else
    float bend = hh * hh / (hh + 30.) * .15;
#endif
    wp.xz += wetS.x * bend * vec2(sin(t * .9 + mp.x * .05 + mp.z * .04 - hh * .06), cos(t * .7 + mp.x * .045 - mp.z * .06 - hh * .05) * .8); }
#endif
  wPos = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
`;
/* the grain of things, made once and laid over everything from three sides: red and green say which way the surface tips, blue
   is how high it stands (lumps, with pores in them), and the last is a slow blotchiness, for crusts and patches of weed */
function grain() {
  const N = 256, rnd = G.R(9127), c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data, H = new Float32Array(N * N);
  const lat = P => { const v = new Float32Array(P * P); for (let i = 0; i < P * P; i++) v[i] = rnd(); return (x, y) => { x *= P; y *= P; const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = v[(j % P) * P + i % P], b = v[(j % P) * P + (i + 1) % P], d = v[((j + 1) % P) * P + i % P], e = v[((j + 1) % P) * P + (i + 1) % P]; return a + (b - a) * sx + (d - a) * sy + (a - b - d + e) * sx * sy; }; };
  const o = [lat(4), lat(8), lat(16), lat(32), lat(64)], lo = [lat(3), lat(6), lat(12)], C = 14, px = []; for (let i = 0; i < C * C; i++) px.push([(i % C + rnd()) / C, (Math.floor(i / C) + rnd()) / C]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; let h = .42 * o[0](u, v) + .24 * o[1](u, v) + .15 * o[2](u, v) + .11 * o[3](u, v) + .08 * o[4](u, v); h = h * .75 + .25 * (1 - Math.abs(2 * o[1](u + .31, v + .17) - 1));
    let a = 9; const ci = Math.floor(u * C), cj = Math.floor(v * C); for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const q = px[((cj + dj + C) % C) * C + (ci + di + C) % C]; let dx = Math.abs(u - q[0]), dy = Math.abs(v - q[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); a = Math.min(a, dx * dx + dy * dy); }
    H[y * N + x] = h - .16 * Math.max(0, 1 - Math.sqrt(a) * C * 2.6); }
  let mn = 9, mx = -9; for (const h of H) { mn = Math.min(mn, h); mx = Math.max(mx, h); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4, at = (i, j) => H[((j + N) % N) * N + (i + N) % N], u = x / N, v = y / N, b = .5 * lo[0](u, v) + .32 * lo[1](u, v) + .18 * lo[2](u, v);
    D[k] = clamp(128 + (at(x + 1, y) - at(x - 1, y)) * 900, 0, 255); D[k + 1] = clamp(128 + (at(x, y + 1) - at(x, y - 1)) * 900, 0, 255); D[k + 2] = (H[y * N + x] - mn) / (mx - mn) * 255; D[k + 3] = clamp((b - .5) * 2.1 + .5, 0, 1) * 255; }
  const t = new T3.DataTexture(new Uint8Array(D.buffer), N, N, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const { clamp } = G; WU.wetT.value = grain(); if (k3.GRAIN) k3.GRAIN.value = WU.wetT.value;
const wetKit = {
  U: WU, KIND,
  /* the table of the bottom: n by n heights h (in the model's units, across ±s) and, in k, how rocky each is (a digit, 0 to 9) */
  bottom(n, s, h, k) { const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const v = clamp(Math.round(h[i] * 100), 0, 65535); d[i * 4] = v >> 8; d[i * 4 + 1] = v & 255; d[i * 4 + 2] = k ? (k.charCodeAt(i) - 48) * 28 : 0; d[i * 4 + 3] = 255; }
    if (WU.wetH.value) WU.wetH.value.dispose(); const t = new T3.DataTexture(d, n, n, T3.RGBAFormat); t.minFilter = t.magFilter = T3.NearestFilter; t.needsUpdate = true; WU.wetH.value = t; WU.wetN.value = n; WU.wetS.value.w = s; },
  /* each frame: the scale of the model, where its origin is, how high the surface, the hour, and which way the sun's light leans */
  set(K, root, y, time, sun) { if (!caust) caust = ripple(); WU.wetC.value = caust; WU.wetS.value.x = K; WU.wetS.value.y = y; WU.wetS.value.z = time; WU.wetO.value.copy(root); WU.wetSun.value.set(sun[0], sun[1]); },
  mat(src, kind, f, l) {
    const m = src.clone(), n = KIND[kind] == null ? 0 : KIND[kind], own = { value: f == null ? 1 : f }, sun = { value: l == null ? 1 : l }; m.userData = Object.assign({}, src.userData, { wet: kind }); m.extensions = { derivatives: true };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, WU, { wetF: own, wetL: sun }); const D = '#define WET ' + n + '\n';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + D + W_PARS).replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n' + W_VNORMAL).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + W_VBEGIN).replace('#include <project_vertex>', W_VPROJECT);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + D + W_PARS + W_FRAG).replace('#include <color_fragment>', '#include <color_fragment>\n' + W_COLOUR).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + W_NORMAL).replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + W_LIGHT); if (n === 6) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = .4;'); };
    m.customProgramCacheKey = () => 'wet' + n; m.needsUpdate = true; return m;
  },
  sea(o) {
    o = o || {}; const col = c => new T3.Color(c).convertSRGBToLinear();
    return new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: { wetT: WU.wetT, wetS: WU.wetS, sunDir: { value: new T3.Vector3(o.sun ? o.sun[0] : .2, 1, o.sun ? o.sun[1] : -.4).normalize() }, sky: { value: col(o.sky || '#8fd0f0') }, skyH: { value: col(o.skyH || '#d8f2f8') }, deep: { value: col(o.deep || '#0a4a70') }, lit: { value: col(o.lit || '#2a8ab0') } },
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D wetT; uniform vec4 wetS; uniform vec3 sunDir, sky, skyH, deep, lit;
        void main() { vec3 v = normalize(vW - cameraPosition); vec2 p = vW.xz / wetS.x; float t = wetS.z, far = length(vW - cameraPosition) / wetS.x;
          vec2 g = (texture2D(wetT, p * .011 + t * vec2(.011, .006)).xy - .5) + (texture2D(wetT, p * .027 - t * vec2(.009, .013)).xy - .5) * .7 + (texture2D(wetT, p * .071 + t * vec2(-.012, .017)).xy - .5) * .4;
          vec3 n = normalize(vec3(g.x * 2.4, -1., g.y * 2.4)); if (v.y < 0.) { gl_FragColor = vec4(sky, 1.); return; }
          float ci = dot(-v, n), k = 1. - 1.777 * (1. - ci * ci), win = smoothstep(0., .1, k); vec3 r = refract(v, n, 1.333), rf = reflect(v, n);
          float s = max(0., dot(r, sunDir)); vec3 up = mix(skyH, sky, smoothstep(0., .7, r.y)) * 1.5 + vec3(1., .96, .86) * (pow(s, 900.) * 60. + pow(s, 60.) * 1.6 + pow(s, 8.) * .5);
          vec3 down = mix(lit, deep, smoothstep(-.05, -.6, rf.y)) * (.75 + .5 * g.x); vec3 c = mix(down, up, win * (1. - .5 * pow(1. - ci, 3.)));
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` });
  }
};

k3.look = { render, clean, ring, DEF, hand, HANDS, wet: wetKit, get on() { return !bad; } };
})();
