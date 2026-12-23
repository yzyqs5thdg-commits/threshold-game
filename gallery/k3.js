/* k3.js — what the modelled rooms (rooms3d.js) are made with: the one renderer and its canvas, the paint every surface is given, the lamps, and the smoke, steam,
   petals and sparks. As each place is painted by hand it stops needing any of this. */
(() => {
'use strict';
const G = window.G, T3 = window.THREE; if (!G || !T3 || !T3.GLTFLoader) return;
const { lerp, TAU } = G, K = .1, GROUND = .56, SEALINE = .362, C = hex => new T3.Color(hex).convertSRGBToLinear();      /* K: millimetres in a model to units in the scene */
const cv3 = document.createElement('canvas'); cv3.id = 'scene3d'; cv3.hidden = true; G.cv.after(cv3); let renderer = null, lost = false;

/* ------------------------------------------------------------------ shading
   Normals that run smoothly over anything curved and break cleanly at a real corner. */
function creased(geo, deg) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, nv = p.length / 3, nf = nv / 3, fn = new Float32Array(nf * 3), fu = new Float32Array(nf * 3), cosT = Math.cos(deg * Math.PI / 180), at = new Map(), lists = new Array(nv), out = new Float32Array(nv * 3);
  for (let f = 0; f < nf; f++) { const i = f * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1;
    fn[f * 3] = x; fn[f * 3 + 1] = y; fn[f * 3 + 2] = z; fu[f * 3] = x / l; fu[f * 3 + 1] = y / l; fu[f * 3 + 2] = z / l;
    for (let k = 0; k < 3; k++) { const key = (Math.round(p[i + k * 3] * 40) + 32768) + (Math.round(p[i + k * 3 + 1] * 40) + 32768) * 65536 + (Math.round(p[i + k * 3 + 2] * 40) + 32768) * 4294967296; let a = at.get(key); if (!a) at.set(key, a = []); a.push(f); lists[f * 3 + k] = a; } }
  for (let v = 0; v < nv; v++) { const f = (v / 3) | 0; let x = 0, y = 0, z = 0; for (const q of lists[v]) if (fu[f * 3] * fu[q * 3] + fu[f * 3 + 1] * fu[q * 3 + 1] + fu[f * 3 + 2] * fu[q * 3 + 2] >= cosT) { x += fn[q * 3]; y += fn[q * 3 + 1]; z += fn[q * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; out[v * 3] = x / l; out[v * 3 + 1] = y / l; out[v * 3 + 2] = z / l; }
  g.setAttribute('normal', new T3.BufferAttribute(out, 3)); return g;
}
/* Paint for the surfaces, worked out from where each point is in the world: grain everywhere, shade gathering towards the ground,
   and courses of brick, roof tiles, planks, paving and thatch where the material calls for them. A material's name says what it is
   ('brick_a85a44'): the part before the underscore picks the paint, and for a few (glass, bulbs, neon, flags) how it behaves. */
const TIME = { value: 0 }, POP = { value: 1 }, NIGHT = { value: 0 }, GRAIN = { value: null }; let ENV = null;
const LOOK = { metal: 'Metal', plain: 'Plain', brick: 'Brick', tile: 'Tile', plank: 'Plank', stone: 'Stone', leaf: 'Leaf', land: 'Land', shingle: 'Shingle', stucco: 'Stucco', pave: 'Pave', check: 'Check', thatch: 'Thatch', bark: 'Bark', grass: 'Grass', glass: 'Glass', glassd: 'Glass', curtain: 'Curtain', water: 'Water', sand: 'Stucco' };
const EMIS = { curtain: 'Curtain', bulb: 'Bulb', neon: 'Neon' };
const kindOf = m => (m.name === 'land' ? 'land' : m.name.split('_')[0] || 'plain');
const GLSL = `
uniform float uTime; uniform float uNight; uniform sampler2D uGrain; uniform float uDet;
float lkH = 0., lkR = 1.; vec3 lkB = vec3(0.);                 /* what a paint adds besides colour: how far the surface stands out, how dull or polished it is, and which way its grain tips it */
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
vec3 faceN(vec3 p){ return abs(normalize(cross(dFdx(p), dFdy(p)))); }
vec3 triW(vec3 p){ vec3 w = faceN(p); w *= w; w *= w; return w / (w.x + w.y + w.z); }
vec4 gtri(vec3 p, vec3 w, float s){ return texture2D(uGrain, p.zy * s) * w.x + texture2D(uGrain, p.xz * s) * w.y + texture2D(uGrain, p.xy * s) * w.z; }
vec3 gbump(vec3 p, vec3 w, float s){ vec2 a = texture2D(uGrain, p.zy * s).xy - .5, b = texture2D(uGrain, p.xz * s).xy - .5, c = texture2D(uGrain, p.xy * s).xy - .5; return vec3(0., a.y, a.x) * w.x + vec3(b.x, 0., b.y) * w.y + vec3(c.x, c.y, 0.) * w.z; }
float along(vec3 p, vec3 n){ return n.x > n.z ? p.z : p.x; }
float inset(float f, float e){ return smoothstep(0., e, f) * smoothstep(1., 1. - e, f); }
float ground(vec3 p){ return mix(.72, 1., smoothstep(GROUND, GROUND + 1.1, p.y)); }
vec3 lookPlain(vec3 p, vec3 c){ vec3 w = triW(p); float g = texture2D(uGrain, p.zy * .9, 2.).b * w.x + texture2D(uGrain, p.xz * .9, 2.).b * w.y + texture2D(uGrain, p.xy * .9, 2.).b * w.z; lkB = gbump(p, w, 2.3) * .13; lkR = .86 + .3 * g; return c * mix(1., .93 + .13 * g, uDet) * (.97 + .05 * vn(p.xz * 8. + p.y * 6.)) * ground(p); }
vec3 lookStucco(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 1.1), f = gtri(p, w, 5.); lkB = gbump(p, w, 1.1) * .5 + gbump(p, w, 5.) * .4; lkR = 1.1; return c * (.86 + .2 * g.b) * (.92 + .16 * f.b) * ground(p); }
vec3 lookBrick(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y > .7) return lookPlain(p, c); vec3 w = triW(p); float u = along(p, n), row = floor(p.y / .14), q = u / .36 + mod(row, 2.) * .5, face = inset(fract(q), .07) * inset(fract(p.y / .14), .15), id = h21(vec2(floor(q), row));
  vec4 g = gtri(p, w, 5.); lkH = face * (.011 + .005 * g.b); lkB = gbump(p, w, 5.) * .45; lkR = mix(1.15, .92 + .25 * g.b, face); return mix(c * .6 + .06, c * (.8 + .36 * id) * (.8 + .34 * g.b), face) * ground(p); }
vec3 lookTile(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y < .2 || n.y > .97) return lookPlain(p, c); vec3 w = triW(p); float u = along(p, n), row = floor(p.y / .1), ty = fract(p.y / .1), q = u / .17 + mod(row, 2.) * .5, tx = fract(q); vec4 g = gtri(p, w, 6.);
  lkH = smoothstep(0., .14, ty) * (1.2 - ty) * .016 * inset(tx, .1); lkB = gbump(p, w, 6.) * .3; lkR = .7 + .3 * g.b; return c * mix(.6, 1.06, smoothstep(0., .3, ty)) * (1. - .25 * (1. - inset(tx, .09))) * (.88 + .2 * h21(vec2(floor(q), row))) * (.88 + .22 * g.b); }
vec3 lookShingle(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y > .97) return lookPlain(p, c); vec3 w = triW(p); float u = along(p, n), row = floor(p.y / .12), ty = fract(p.y / .12), tx = fract(u / .2 + mod(row, 2.) * .5) - .5; vec4 g = gtri(p, w, 6.);
  float d = ty - (.5 - sqrt(max(0., .25 - tx * tx))) * .7; lkH = smoothstep(0., .2, d) * .012; lkB = gbump(p, w, 6.) * .35; return c * mix(.58, 1.05, smoothstep(0., .22, d)) * (.9 + .18 * h21(vec2(floor(u / .2 + mod(row, 2.) * .5), row))) * (.88 + .22 * g.b); }
vec3 lookPlank(vec3 p, vec3 c){ vec3 n = faceN(p); bool flat_ = n.y > .7; float u = flat_ ? p.x : p.y, l = flat_ ? p.z : along(p, n), id = floor(u / .16), f = fract(u / .16); vec3 a = flat_ ? vec3(1., 0., 0.) : vec3(0., 1., 0.), b = flat_ ? vec3(0., 0., 1.) : (n.x > n.z ? vec3(0., 0., 1.) : vec3(1., 0., 0.));
  vec4 g = texture2D(uGrain, vec2(u * 5.5 + h21(vec2(id, 3.)) * 7., l * .55 + h21(vec2(id, 9.)) * 5.)); float gap = inset(f, .07); lkH = gap * .006; lkB = (a * (g.r - .5) * 1.5 + b * (g.g - .5) * .2) * .55; lkR = .72 + .4 * g.b;
  return c * mix(.6, 1., gap) * (.83 + .3 * g.b) * mix(.9, 1.04, smoothstep(.3, .62, g.a)) * (.92 + .16 * h21(vec2(id, 1.))) * ground(p); }
vec3 lookStone(vec3 p, vec3 c){ vec3 n = faceN(p); vec3 w = triW(p); vec4 g = gtri(p, w, 2.), f = gtri(p, w, 7.); lkB = gbump(p, w, 2.) * .8 + gbump(p, w, 7.) * .5; lkR = 1.05; vec3 o = c * (.78 + .34 * g.b) * (.9 + .2 * f.b); if (n.y > .7) return o * ground(p);
  float u = along(p, n), row = floor(p.y / .24), q = u / .5 + mod(row, 2.) * .5, face = inset(fract(q), .045) * inset(fract(p.y / .24), .09); lkH = face * (.014 + .008 * g.b); return mix(o * .62, o * (.9 + .2 * h21(vec2(floor(q), row))), face) * ground(p); }
vec3 lookPave(vec3 p, vec3 c){ vec3 n = faceN(p); if (n.y < .7) return lookPlain(p, c * .9); vec2 q = p.xz / .21, f = fract(q); float face = inset(f.x, .07) * inset(f.y, .07); vec4 g = texture2D(uGrain, p.xz * 2.6); lkH = face * .008; lkB = vec3(g.r - .5, 0., g.g - .5) * .6; lkR = .85 + .3 * g.b;
  return c * mix(.62, .9 + .16 * h21(floor(q)), face) * (.84 + .3 * g.b); }
vec3 lookCheck(vec3 p, vec3 c){ vec3 n = faceN(p); vec2 q = (n.y > .7 ? p.xz : vec2(along(p, n), p.y)) / .1, f = fract(q); float face = inset(f.x, .05) * inset(f.y, .05); lkH = face * .003; lkR = .42; return mix(vec3(.94), c, mod(floor(q.x) + floor(q.y), 2.)) * mix(.7, 1., face) * (.96 + .06 * vn(p.xz * 20.)); }
vec3 lookThatch(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 6.); lkB = gbump(p, w, 6.) * 1.2; lkH = fract(p.y / .17) * .02; return c * (.74 + .3 * vn(vec2((p.x + p.z) * 26., p.y * 3.)) + .16 * g.b) * mix(.66, 1.06, smoothstep(0., .6, fract(p.y / .17))); }
vec3 lookBark(vec3 p, vec3 c){ vec3 n = faceN(p); float u = along(p, n); vec4 g = texture2D(uGrain, vec2(u * 5.5, p.y * .75)), f = texture2D(uGrain, vec2(u * 17., p.y * 3.1)); float ridge = smoothstep(.3, .68, g.b * .7 + f.b * .3);
  lkH = ridge * .012; lkB = vec3(g.r - .5, (g.g - .5) * .25, g.r - .5) * 1.5 + vec3(f.r - .5, 0., f.g - .5) * .6; lkR = 1.12; return c * mix(.5, 1.12, ridge) * (.84 + .3 * f.b) * mix(vec3(1.), vec3(.86, 1., .8), smoothstep(.6, .85, g.a) * .3) * ground(p); }
vec3 lookGrass(vec3 p, vec3 c){ vec4 g = texture2D(uGrain, p.xz * 1.7), g2 = texture2D(uGrain, p.xz * .29 + .37), f = texture2D(uGrain, vec2(p.x * 13. + p.z * 3., p.z * 4.6)); lkB = vec3(g.r - .5, 0., g.g - .5) * 1.1 + vec3(f.r - .5, 0., f.g - .5) * .8; lkR = 1.05;
  vec3 o = c * (.8 + .4 * g.b) * (.86 + .28 * g2.b) * (.88 + .24 * f.b); return mix(o, o * vec3(1.16, 1.05, .68), smoothstep(.5, .8, g2.a) * .32); }
vec3 lookLeaf(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 2.2), f = gtri(p, w, 8.); lkB = gbump(p, w, 2.2) * 1.3 + gbump(p, w, 8.) * .7; lkR = .8 + .3 * f.b; return mix(c, c * vec3(1.18, 1.06, .62), smoothstep(.45, .8, g.a) * .4) * (.68 + .5 * g.b) * (.86 + .26 * f.b) * mix(.72, 1.06, smoothstep(GROUND + .2, GROUND + 1.1, p.y)); }
vec3 lookGlass(vec3 p, vec3 c){ float d = (p.x + p.z) * 1.1 + p.y * 1.5, s = .5 + .5 * sin(d * 6.283); return c * mix(.86, 1.06, smoothstep(GROUND, GROUND + 3.4, p.y)) * (.94 + .1 * vn(p.xz * 5. + p.y * 5.)) + vec3(.1) * s * s * s * (1. - uNight); }
vec2 pane(vec3 p){ vec3 n = faceN(p); return vec2(along(p, n) / .115, p.y / .15); }
vec3 lookCurtain(vec3 p, vec3 c){ vec2 q = pane(p), f = fract(q); return mix(c * (.84 + .26 * h21(floor(q))), c * .5, clamp(step(f.x, .1) + step(f.y, .22), 0., 1.)); }
float emisCurtain(vec3 p){ vec2 q = pane(p), f = fract(q); return step(.1, f.x) * step(.22, f.y) * step(.5, h21(floor(q) + 7.)); }
float emisBulb(vec3 p){ return .62 + .38 * sin(uTime * 2.6 + h21(floor(p.xz * 11.)) * 6.283); }
float emisNeon(vec3 p){ return 1. - .35 * step(.94, fract(uTime * .31)) * step(.5, fract(uTime * 11.)); }
vec3 lookMetal(vec3 p, vec3 c){ vec3 w = triW(p); vec4 g = gtri(p, w, 3.); lkB = gbump(p, w, 11.) * .08; lkR = .7 + .7 * g.b; return c * (.9 + .16 * g.b); }
vec3 lookWater(vec3 p, vec3 c){ vec2 a = texture2D(uGrain, p.xz * .8 + uTime * vec2(.02, .013)).rg - .5, b = texture2D(uGrain, p.xz * 2.1 - uTime * vec2(.03, .021)).rg - .5; lkB = vec3(a.x + b.x * .6, 0., a.y + b.y * .6) * 1.5; lkR = .5;
  float w = vn(p.xz * 9. + vec2(uTime * .5, uTime * .3)) + vn(p.xz * 17. - vec2(uTime * .4, 0.)); return c * (.84 + .18 * w) + vec3(.45) * smoothstep(1.5, 1.7, w); }
vec3 lookLand(vec3 p, vec3 c){
  vec4 g = texture2D(uGrain, p.xz * 1.9), g2 = texture2D(uGrain, p.xz * .31 + .4);
  vec3 o = c * (.9 + .14 * vn(p.xz * 13.)) * (.8 + .4 * g.b) * (.84 + .32 * g2.b); float up = step(GROUND - .004, p.y), warm = c.r - c.g; o = mix(o, o * vec3(1.16, 1.04, .7), smoothstep(.5, .8, g2.a) * .35 * smoothstep(.02, .1, -warm));
  lkB = vec3(g.r - .5, 0., g.g - .5) * .9;
  /* the paths are cobbled, with a darker kerb where they meet the grass */
  float road = smoothstep(.03, .1, warm) * up; vec2 q = p.xz / .1; q.x += mod(floor(q.y), 2.) * .5; vec2 f = fract(q) - .5;
  float cob = smoothstep(.5, .34, max(abs(f.x), abs(f.y)) + .1 * length(f)); o = mix(o, c * mix(.62, .9 + .2 * h21(floor(q)), cob) * (.84 + .3 * g.b), road); lkH = cob * road * .012;
  o = mix(o, c * .66, smoothstep(-.02, .03, warm) * (1. - smoothstep(.03, .09, warm)) * up * .7);
  /* flowers in the grass */
  vec2 gq = p.xz / .17, id = floor(gq); float pick = h21(id), spot = smoothstep(.17, .07, length(fract(gq) - (.25 + .5 * vec2(h21(id + 3.1), h21(id + 7.7)))));
  o = mix(o, pick > .975 ? vec3(1., .45, .62) : pick > .95 ? vec3(1., .86, .25) : vec3(1.), spot * step(.92, pick) * smoothstep(.02, .1, -warm) * up);
  /* and the tide coming and going on the sand */
  float tide = SEALINE + .007 * sin(uTime * .8 + p.x * .5 + p.z * .35); o = mix(o, vec3(1.), .55 * exp(-pow((p.y - tide) / .0045, 2.)));
  /* under the water the sand goes dark with the sea at night */
  return o * mix(vec3(1.), vec3(.32, .11, .22), uNight * smoothstep(SEALINE, SEALINE - .3, p.y)); }
/* the surface tipped by its grain and by whatever stands out of it (bricks from their mortar, planks from their gaps) */
vec3 relief(vec3 vpos, vec3 n, vec3 wp){ float keep = uDet * smoothstep(.09, .02, length(fwidth(wp))); n = normalize(n + (viewMatrix * vec4(lkB, 0.)).xyz * keep);
  vec2 dH = vec2(dFdx(lkH), dFdy(lkH)) * keep; vec3 sx = dFdx(vpos), sy = dFdy(vpos), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1) * (gl_FrontFacing ? 1. : -1.); return normalize(abs(det) * n - sign(det) * (dH.x * r1 + dH.y * r2)); }`;
function dress(m) {
  const kind = m.userData.kind || (m.userData.kind = kindOf(m)), look = LOOK[kind] || 'Plain', em = EMIS[kind], det = m.userData.det || (m.userData.det = { value: 1 });
  const cloth = kind === 'flag' ? 'transformed.z += sin(transformed.x * .9 - uTime * 5. + modelMatrix[3].x * 3.) * .1 * transformed.x;' : kind === 'hang' ? 'transformed.z += sin(transformed.x * .5 + uTime * 2.4 + modelMatrix[3].x) * .14 * max(0., -transformed.y);' : kind === 'sway' ? 'transformed.z += sin(transformed.x * .55 + uTime * 2.6 + modelMatrix[3].z) * .22;' : kind === 'leaf' ? 'float lw = uTime * 2.3 + dot(position, vec3(.83, .57, .71)) + modelMatrix[3].x * 7.; transformed += uSway * vec3(sin(lw) + .6 * sin(uTime * .9 + modelMatrix[3].x * 3. + position.y * .05), .5 * cos(lw * 1.31), cos(lw * .77));' : '';
  m.extensions = { derivatives: true };
  m.onBeforeCompile = sh => { sh.uniforms.uTime = TIME; sh.uniforms.uNight = NIGHT; sh.uniforms.uGrain = GRAIN; sh.uniforms.uDet = det; sh.uniforms.uSway = m.userData.sway || (m.userData.sway = { value: 0 });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nuniform float uTime, uSway;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + cloth).replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n#define GROUND ' + GROUND.toFixed(3) + '\n#define SEALINE ' + SEALINE.toFixed(4) + '\n' + GLSL).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = ' + 'look' + look + '(vWp, diffuseColor.rgb);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * mix(1., lkR, uDet), .06, 1.);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = relief(-vViewPosition, normal, vWp);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (em ? 'totalEmissiveRadiance *= emis' + em + '(vWp);' : ''));
    if (m.userData.body) sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = .5;'); };
  m.customProgramCacheKey = () => 'look' + (m.userData.body ? 'body' : '') + look + (em || '') + (cloth ? kind : '');
}

/* What polished things reflect: a sky that pales to the horizon, a low sun, a window's worth of brightness to one side, and the
   dark of the ground below. Nothing in particular, but metal and glass need something to shine with. */
function surround() {
  try { const s = new T3.Scene(); s.add(new T3.Mesh(new T3.SphereGeometry(50, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; void main() { vec3 n = normalize(d); float h = n.y; vec3 c = h > 0. ? mix(vec3(.95, .93, .9), vec3(.42, .6, .9), smoothstep(0., .8, h)) : mix(vec3(.5, .46, .4), vec3(.15, .14, .13), smoothstep(0., -.7, h));
        c += vec3(1., .95, .85) * (pow(max(0., dot(n, normalize(vec3(.5, .7, .4)))), 40.) * 6. + smoothstep(.06, 0., abs(h - .02)) * .5) + vec3(2.5) * smoothstep(.93, .97, dot(n, normalize(vec3(-.6, .5, -.5)))); gl_FragColor = vec4(c, 1.);
        #include <encodings_fragment>
      }` })));
    const pm = new T3.PMREMGenerator(renderer), t = pm.fromScene(s, .02).texture; pm.dispose(); return t; } catch (err) { return null; }
}
/* Take a model in: smooth its normals, say what casts a shadow, and set every material up for its kind. */
/* Things that stand in many places (the trees, mostly) are in the model once, with a line for each place they stand. Here they are
   gathered into one piece for each kind of paint, so that drawing them is no more work than if they had all been modelled. */
function gather(root, cell) {                                               /* cell: also split by how far along x, so what is out of view is not drawn */
  const src = root.children.filter(o => o.name.startsWith('copy_')); if (!src.length) return; root.updateMatrixWorld(true);
  const inv = new T3.Matrix4().copy(root.matrixWorld).invert(), flat = new Map(), by = new Map();
  for (const o of src) o.traverse(c => { if (!c.isMesh) return; let g = flat.get(c.geometry); if (!g) flat.set(c.geometry, g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry).attributes.position.array);
    const m = new T3.Matrix4().multiplyMatrices(inv, c.matrixWorld).elements, key = cell ? c.material.uuid + '|' + Math.floor(m[12] / cell) : c.material; let e = by.get(key); if (!e) by.set(key, e = { n: 0, parts: [], mat: c.material }); e.parts.push([g, m]); e.n += g.length; });
  for (const e of by.values()) { const mat = e.mat, out = new Float32Array(e.n); let k = 0;
    for (const [g, m] of e.parts) for (let i = 0; i < g.length; i += 3) { const x = g[i], y = g[i + 1], z = g[i + 2]; out[k++] = m[0] * x + m[4] * y + m[8] * z + m[12]; out[k++] = m[1] * x + m[5] * y + m[9] * z + m[13]; out[k++] = m[2] * x + m[6] * y + m[10] * z + m[14]; }
    const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(out, 3)); const mesh = new T3.Mesh(geo, mat); mesh.name = 'deco_copies'; root.add(mesh); }
  for (const o of src) root.remove(o);
}
const CREASED = new WeakMap();                                              /* the same model stood in several places is smoothed once */
function adopt(root, mats) {
  root.traverse(o => { if (!o.isMesh) return; const land = o.material.name === 'land'; if (land) o.geometry.computeVertexNormals(); else { const g0 = o.geometry; let g1 = CREASED.get(g0); if (!g1) CREASED.set(g0, g1 = creased(g0, 42)); o.geometry = g1; } const k = kindOf(o.material); o.castShadow = !land && !/^(clear|beam|glass|glassd|glow|bulb|neon|water|flag|hang|sway|lit)$/.test(k); o.receiveShadow = k !== 'beam' && k !== 'lit'; if (k === 'clear' || k === 'beam') o.renderOrder = 2; mats.add(o.material); });
  for (const m of mats) { if (m.userData.kind) continue; const k = m.userData.kind = kindOf(m), c0 = m.userData.c0 = m.color.clone(); m.flatShading = false; m.metalness = k === 'metal' ? (ENV ? .88 : .3) : 0; m.side = T3.DoubleSide; const env = !ENV ? 0 : k === 'metal' ? 1 : k === 'clear' ? .9 : k === 'water' ? .55 : /^(glass|glassd)$/.test(k) ? .45 : 0; if (env) { m.envMap = ENV; m.envMapIntensity = m.userData.env = env; }
    m.roughness = k === 'metal' ? (ENV ? .3 : .38) : /^(glass|glassd|curtain|water|clear)$/.test(k) ? .18 : k === 'land' ? .95 : .82;
    if (k === 'clear') { m.transparent = true; m.opacity = .42; m.depthWrite = false; } if (k === 'beam') { m.transparent = true; m.opacity = .16; m.depthWrite = false; m.blending = T3.AdditiveBlending; m.emissive.copy(m.color); m.fog = false; }
    if (k === 'lit') { m.emissive.copy(c0); m.emissiveIntensity = .92; m.color.copy(c0).multiplyScalar(.12); }                      /* a screen, or the sky through a window: it shows its own colour whatever the light */
    dress(m); m.needsUpdate = true; }
  return mats;
}
/* How the lit kinds look for a given hour: n is 0 by day and 1 at night (indoors, how far the lamps are up). */
function mood(mats, n, lit = 0) {
  NIGHT.value = n;
  for (const m of mats) { const k = m.userData.kind, c0 = m.userData.c0; if (m.userData.env) m.envMapIntensity = m.userData.env * lerp(1, .4, n);
    if (k === 'glass') { const w = Math.max(n, lit); m.color.copy(c0).lerp(C(0xffd98a), w).lerp(C(0xe8862a), lit); m.emissive.copy(C(0x7fb0cc).lerp(C(0xffc86a), w).lerp(C(0xf08a28), lit)); m.emissiveIntensity = lerp(.22, 1.5, n) + lit * .35; }
    else if (k === 'glassd') { m.emissive.copy(C(0x6f9ac0)); m.emissiveIntensity = lerp(.2, .1, n); }
    else if (k === 'curtain') { m.emissive.copy(C(0xffd98a)); m.emissiveIntensity = n * 1.5; }
    else if (k === 'glow') { m.emissive.copy(c0); m.emissiveIntensity = .1 + n * 1.5; }
    else if (k === 'bulb') { m.emissive.copy(c0); m.emissiveIntensity = .3 + n * 1.5; }
    else if (k === 'neon') { m.emissive.copy(c0); m.emissiveIntensity = .75 + n * 1.5; }
    else if (k === 'water') { m.color.copy(c0).lerp(C(0x1c3a70), n * .7); }
    else if (k === 'beam') { m.opacity = .05 + n * .2; } }
}

/* ------------------------------------------------------------------ smoke, steam, petals, sparks and lamplight
   Two clouds of points (one that glows, one that does not), fed by emitters the model lists. The rooms have their own (rooms3d.js). */
const FXK = {
  smoke: { n: 2.2, life: [2.6, 3.6], v: [.06, .5, 0], jit: .05, s: [.24, .95], col: [.84, .84, .88], a: .5, cell: 0, dark: 1 },
  steam: { n: 3, life: [1.3, 2], v: [.03, .55, 0], jit: .06, s: [.16, .62], col: [1, 1, 1], a: .55, cell: 0, dark: 1 },
  jet: { n: 30, life: [.85, 1.15], v: [0, 1.55, 0], jit: .3, g: -3.6, s: [.075, .05], col: [.86, .95, 1], a: .9, cell: 1, dark: 1 },
  spout: { n: 18, life: [1, 1.4], v: [0, 1.5, 0], jit: .2, g: -2.6, s: [.1, .22], col: [1, 1, 1], a: .8, cell: 0, above: 1, dark: 1 },
  snow: { n: 6, life: [3, 4], v: [.02, -.3, 0], jit: .03, s: [.06, .06], col: [1, 1, 1], a: .95, cell: 1, sway: .12 },
  petal: { n: 5, life: [5, 7], v: [.12, -.2, .05], jit: .07, s: [.11, .11], col: [1, .76, .85], a: .95, cell: 3, sway: .25, dark: 1 },
  leaf: { n: 1.1, life: [4, 6], v: [.1, -.26, .04], jit: .08, s: [.13, .13], cols: [[.92, .6, .2], [.86, .42, .2], [.95, .76, .3]], a: .95, cell: 6, sway: .3, dark: 1 },
  confetti: { n: 6, life: [3, 4.5], v: [0, -.36, 0], jit: .16, s: [.08, .08], cols: [[1, .35, .4], [1, .82, .2], [.3, .75, .85], [.7, .85, .2], [1, 1, 1], [1, .55, .75]], a: 1, cell: 5, sway: .3, dark: 1 },
  bubble: { n: 2.5, life: [1.6, 2.4], v: [0, .3, 0], jit: .05, s: [.07, .13], col: [1, .96, .88], a: .85, cell: 7, sway: .12 },
  heart: { n: 1.6, life: [1.8, 2.6], v: [0, .34, 0], jit: .07, s: [.14, .26], col: [1, .38, .52], a: 1, cell: 2, sway: .12, hover: 1 },
  note: { n: .7, life: [2.2, 3], v: [.08, .34, 0], jit: .05, s: [.2, .27], col: [.16, .16, .22], a: .9, cell: 8, sway: .14 },
  pour: { n: 60, life: [.3, .42], v: [0, -.5, 0], jit: .025, g: -5, s: [.07, .05], col: [1, 1, 1], a: .95, cell: 1 },
  crumb: { n: 20, life: [.5, .8], v: [0, .5, 0], jit: .5, g: -4, s: [.05, .04], col: [1, 1, 1], a: 1, cell: 5 },
  spark: { add: 1, n: 2.5, life: [.5, .9], v: [0, .06, 0], jit: .03, s: [.06, .3], col: [1, .9, .5], a: 1, cell: 4 },
  flame: { add: 1, n: 10, life: [.3, .55], v: [0, .5, 0], jit: .05, s: [.3, .06], col: [1, .5, .14], a: .8, cell: 0 },
  fly: { add: 1, n: 2.5, life: [3, 5], v: [0, .02, 0], jit: .1, s: [.1, .1], col: [.9, 1, .4], a: 1, cell: 0, sway: .5, night: 1 }
};
function fxAtlas() {                                                             /* the shapes a particle can have, on one small sheet */
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), at = i => [(i % 4) * 64 + 32, ((i / 4) | 0) * 64 + 32]; g.fillStyle = g.strokeStyle = '#fff'; let x, y;
  [x, y] = at(0); { const gr = g.createRadialGradient(x, y, 0, x, y, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 32, y - 32, 64, 64); g.fillStyle = '#fff'; }
  [x, y] = at(1); g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill();
  [x, y] = at(2); g.beginPath(); g.moveTo(x, y + 22); g.bezierCurveTo(x - 34, y - 2, x - 20, y - 30, x, y - 10); g.bezierCurveTo(x + 20, y - 30, x + 34, y - 2, x, y + 22); g.fill();
  [x, y] = at(3); g.save(); g.translate(x, y); g.rotate(.6); g.beginPath(); g.ellipse(0, 0, 24, 12, 0, 0, TAU); g.fill(); g.restore();
  [x, y] = at(4); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 6 : 28; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill();
  [x, y] = at(5); g.fillRect(x - 18, y - 12, 36, 24);
  [x, y] = at(6); g.save(); g.translate(x, y); g.rotate(-.5); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -20, 26, 0); g.quadraticCurveTo(0, 20, -26, 0); g.fill(); g.restore();
  [x, y] = at(7); g.lineWidth = 5; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.stroke(); g.beginPath(); g.arc(x - 8, y - 8, 4, 0, TAU); g.fill();
  [x, y] = at(8); g.beginPath(); g.ellipse(x - 8, y + 16, 11, 8, -.4, 0, TAU); g.fill(); g.fillRect(x, y - 22, 5, 40); g.beginPath(); g.moveTo(x, y - 22); g.quadraticCurveTo(x + 22, y - 16, x + 20, y + 2); g.quadraticCurveTo(x + 14, y - 8, x, y - 8); g.fill();
  const t = new T3.CanvasTexture(c); t.minFilter = T3.LinearFilter; return t;
}
let fxSheet = null;
function makeFx(scene) {
  const F = { scale: { value: 1 }, em: [], glows: [] }; fxSheet = fxSheet || fxAtlas();
  const mat = add => new T3.ShaderMaterial({ uniforms: { map: { value: fxSheet }, scale: F.scale }, transparent: true, depthWrite: false, blending: add ? T3.AdditiveBlending : T3.NormalBlending,
    vertexShader: 'attribute float size; attribute vec4 col; attribute float cell; varying vec4 vCol; varying float vCell; uniform float scale; void main(){ vCol = col; vCell = cell; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec4 vCol; varying float vCell; void main(){ vec2 uv = (vec2(mod(vCell, 4.), 3. - floor(vCell / 4.)) + vec2(gl_PointCoord.x, 1. - gl_PointCoord.y)) / 4.; float a = texture2D(map, uv).a * vCol.a; if (a < .01) discard; gl_FragColor = vec4(vCol.rgb, a); }' });
  const points = (n, m, order) => { const geo = new T3.BufferGeometry(), a = { pos: new Float32Array(n * 3), col: new Float32Array(n * 4), size: new Float32Array(n), cell: new Float32Array(n) };
    geo.setAttribute('position', new T3.BufferAttribute(a.pos, 3)); geo.setAttribute('col', new T3.BufferAttribute(a.col, 4)); geo.setAttribute('size', new T3.BufferAttribute(a.size, 1)); geo.setAttribute('cell', new T3.BufferAttribute(a.cell, 1));
    const pts = new T3.Points(geo, m); pts.frustumCulled = false; pts.renderOrder = order; scene.add(pts); return { n, a, geo, pts, next: 0, st: new Float32Array(n * 12) }; };   /* per particle: velocity 3, age, life, size from and to, alpha, gravity, sway, seed, flag */
  F.sets = [points(1500, mat(false), 6), points(700, mat(true), 6)];
  F.spawn = (kind, p, o) => {
    const k = FXK[kind], set = F.sets[k.add ? 1 : 0], i = set.next; set.next = (i + 1) % set.n; const st = set.st, j = i * 12, sc = (o && o.s) || 1, r = (o && o.r) || 0, c = (o && o.c) || (k.cols ? k.cols[(Math.random() * k.cols.length) | 0] : k.col), an = Math.random() * TAU, rr = r * Math.sqrt(Math.random());
    set.a.pos[i * 3] = p.x + Math.cos(an) * rr; set.a.pos[i * 3 + 1] = p.y; set.a.pos[i * 3 + 2] = p.z + Math.sin(an) * rr;
    st[j] = (k.v[0] + (Math.random() - .5) * 2 * k.jit) * sc; st[j + 1] = (k.v[1] + (Math.random() - .5) * k.jit) * sc; st[j + 2] = (k.v[2] + (Math.random() - .5) * 2 * k.jit) * sc; st[j + 3] = 0; st[j + 4] = lerp(k.life[0], k.life[1], Math.random());
    st[j + 5] = k.s[0] * sc; st[j + 6] = k.s[1] * sc; st[j + 7] = k.a; st[j + 8] = (k.g || 0) * sc; st[j + 9] = (k.sway || 0) * sc; st[j + 10] = Math.random() * TAU; st[j + 11] = k.dark ? 1 : 0;
    set.a.col[i * 4] = c[0]; set.a.col[i * 4 + 1] = c[1]; set.a.col[i * 4 + 2] = c[2]; set.a.col[i * 4 + 3] = 0; set.a.cell[i] = k.cell; };
  F.burst = (kind, p, n, r, o) => { if (G.RM) return; for (let i = 0; i < n; i++) F.spawn(kind, p, Object.assign({ r: r == null ? .3 : r }, o)); };
  /* an emitter is fixed to an object and moves with it; `hov` (if given) says how awake that object is, for the kinds that only show then */
  F.add = (e, obj, hov) => { const it = { k: e.k, obj, hov, p: new T3.Vector3().fromArray(e.p), o: e, on: 1, acc: Math.random(), w: new T3.Vector3() }; (e.k === 'glow' ? F.glows : F.em).push(it); return it; };
  /* lamplight: one soft point of light at every lamp, lantern and candle */
  F.finish = () => { const n = F.glows.length; F.lit = points(Math.max(1, n), F.sets[1].pts.material, 5); F.glows.forEach((gl, i) => { const c = gl.o.c || [1, .86, .55]; F.lit.a.col.set([c[0], c[1], c[2], 0], i * 4); F.lit.a.size[i] = (gl.o.s || 6) * K * 2; }); F.lit.geo.attributes.size.needsUpdate = true; };
  F.frame = (dt, t, still, night, floor) => {
    const dim = 1 - .5 * night;
    for (const e of F.em) { const k = FXK[e.k]; if (!k) continue; let rate = k.n * (e.o.n || 1) * still * (typeof e.on === 'function' ? e.on() : e.on); if (k.night) rate *= night; if (k.hover) rate *= e.hov ? e.hov() : 0; if (rate < .01) continue;
      e.acc += rate * dt; if (e.acc < 1) continue; e.obj.localToWorld(e.w.copy(e.p)); if (k.above && e.w.y < floor + .2) { e.acc = 0; continue; } while (e.acc >= 1) { e.acc -= 1; F.spawn(e.k, e.w, e.o); } }
    for (const set of F.sets) { const st = set.st, P = set.a.pos, C = set.a.col, S = set.a.size;
      for (let i = 0; i < set.n; i++) { const j = i * 12, life = st[j + 4]; if (!life) continue; const age = (st[j + 3] += dt); if (age >= life) { st[j + 4] = 0; S[i] = 0; C[i * 4 + 3] = 0; continue; }
        const u = age / life; st[j + 1] += st[j + 8] * dt; const sw = st[j + 9] ? Math.sin(age * 2.6 + st[j + 10]) * st[j + 9] : 0; P[i * 3] += (st[j] + sw) * dt; P[i * 3 + 1] += st[j + 1] * dt; P[i * 3 + 2] += (st[j + 2] + sw * .6) * dt;
        S[i] = lerp(st[j + 5], st[j + 6], u); C[i * 4 + 3] = st[j + 7] * Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5) * (st[j + 11] ? dim : 1); if (st[j + 8] && P[i * 3 + 1] < floor && st[j + 1] < 0) st[j + 4] = age; }
      set.geo.attributes.position.needsUpdate = set.geo.attributes.col.needsUpdate = set.geo.attributes.size.needsUpdate = set.geo.attributes.cell.needsUpdate = true; }
    if (!F.lit) return; F.lit.pts.visible = night > .02 && F.glows.length > 0; if (!F.lit.pts.visible) return;
    F.glows.forEach((gl, i) => { gl.obj.localToWorld(gl.w.copy(gl.p)); F.lit.a.pos[i * 3] = gl.w.x; F.lit.a.pos[i * 3 + 1] = gl.w.y; F.lit.a.pos[i * 3 + 2] = gl.w.z; F.lit.a.col[i * 4 + 3] = night * (.3 + .04 * Math.sin(t * 7 + i * 1.7) * still) * (typeof gl.on === 'function' ? gl.on() : gl.on); });
    F.lit.geo.attributes.position.needsUpdate = F.lit.geo.attributes.col.needsUpdate = true; };
  return F;
}
try {
  renderer = new T3.WebGLRenderer({ canvas: cv3, antialias: true, powerPreference: 'high-performance' });
  renderer.outputEncoding = T3.sRGBEncoding; renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  GRAIN.value = new T3.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1, T3.RGBAFormat); GRAIN.value.needsUpdate = true; ENV = surround();
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
} catch (err) { lost = true; }
G.k3 = { T3, K, C, GROUND, creased, adopt, dress, gather, mood, makeFx, TIME, POP, NIGHT, GRAIN, cv3, get renderer() { return renderer; }, get ok() { return !!renderer && !lost; } };
})();
