/* The look: every 3D picture (the map and each room) is drawn into a buffer first and then finished like a photograph, so that
   bright things glow, the corners fall away a little, and, under water, there is haze, rippling light on everything and shafts of
   sun coming down through it.

     k3.look.render(scene, camera, o)     in place of renderer.render(scene, camera)
       o.bloom (how much glow), o.th (how bright a thing must be before it glows), o.vig (darkening at the corners),
       o.water = { y, shallow, deep, dens, caus, shafts, sun: [x, z] }   under water: y is the height of the surface in the scene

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
const mOut = mat(`varying vec2 vUv; uniform sampler2D t, tg; uniform float bloom, vig, time; uniform vec2 res;
  float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  void main() { vec3 c = texture2D(t, vUv).rgb, g = texture2D(tg, vUv).rgb; c = 1. - (1. - c) * (1. - clamp(g * bloom, 0., 1.));
    vec2 q = (vUv - .5) * vec2(min(1., res.x / res.y), min(1., res.y / res.x)) * 2.; c *= 1. - vig * smoothstep(.55, 1.5, length(q));
    c += (h(gl_FragCoord.xy + fract(time) * 61.) - .5) / 255. * 1.6; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, tg: { value: null }, bloom: { value: .3 }, vig: { value: .2 }, time: { value: 0 }, res: { value: new T3.Vector2() } });

/* under water. For every point of the picture the buffer also knows how far away it is, which is enough to put it back in the
   world, and so: a net of light crawls over whatever is near the surface, colour drains with distance (red first) into the blue
   of the water, and the sun comes down in shafts that the view passes through. */
const mWater = mat(`varying vec2 vUv; uniform sampler2D t, td, tc; uniform mat4 inv, cw; uniform vec3 eye, shallow, deep, sunc; uniform vec2 sun; uniform float time, y0, dens, caus, shafts, far;
  float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  float net(vec2 p) { vec2 w = vec2(sin(p.y * .9 + time * .7), cos(p.x * .8 - time * .6)) * .05; float a = texture2D(tc, p * .14 + w + vec2(time * .012, time * .008)).r, b = texture2D(tc, p * .1 - w * 1.3 + vec2(-time * .01, time * .013) + .37).r; return a * b * 2.6 + (a + b) * .55; }
  void main() {
    vec3 c = texture2D(t, vUv).rgb; float d = texture2D(td, vUv).x; vec4 v = inv * vec4(vUv * 2. - 1., d * 2. - 1., 1.); vec3 p = (cw * vec4(v.xyz / v.w, 1.)).xyz, rd = normalize(p - eye); float dist = d >= .99999 ? far : distance(p, eye);
    if (d < .99999) { float dep = max(0., y0 - p.y); vec3 nn = normalize(cross(dFdx(p), dFdy(p))); float upw = smoothstep(.5, .92, abs(nn.y));      /* the light comes from above: it nets the sand and the tops of things, not their sides */
      c *= 1. + caus * (net(p.xz + sun * dep) - .4) * exp(-dep * .05) * exp(-dist * dens * 1.4) * 1.15 * upw; }
    vec3 ext = exp(-max(0., dist - 1.5) * dens * vec3(1.18, .86, .7)), wc = mix(deep, shallow, smoothstep(-.5, .8, rd.y)) * (.55 + .45 * exp(-max(0., y0 - eye.y) * .05)); c = c * ext + wc * (1. - ext);
    float n = 0., reach = min(dist, far * .6), st = reach / 12., j = h(gl_FragCoord.xy + fract(time * 7.) * 37.);
    for (int i = 0; i < 12; i++) { float s = (float(i) + j) * st; vec3 q = eye + rd * s; float dep = y0 - q.y; if (dep < 0.) continue; vec2 u = (q.xz + sun * dep) * .045; float b = texture2D(tc, u * 2.3 + vec2(time * .011, -time * .007)).r * (.25 + 1.5 * texture2D(tc, u * .6 + vec2(-time * .003, time * .005) + .21).g);
      n += b * exp(-dep * .05) * exp(-s * dens * .6) * st; }
    float toSun = max(0., dot(rd, normalize(vec3(sun.x, 1., sun.y)))); c += sunc * n * shafts * (.55 + 1.6 * toSun * toSun); gl_FragColor = vec4(c, 1.); }`,
  { t: { value: null }, td: { value: null }, tc: { value: null }, inv: { value: new T3.Matrix4() }, cw: { value: new T3.Matrix4() }, eye: { value: new T3.Vector3() }, shallow: { value: new T3.Color() }, deep: { value: new T3.Color() }, sunc: { value: new T3.Color() }, sun: { value: new T3.Vector2() }, time: { value: 0 }, y0: { value: 10 }, dens: { value: .05 }, caus: { value: 1 }, shafts: { value: .05 }, far: { value: 100 } });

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

let W = 0, H = 0, soft = null, deepT = null, wet = null, halves = [], caust = null, bad = false; const size = new T3.Vector2(), DEF = { bloom: .24, th: .9, vig: .2 };
const target = (w, h, o) => { const t = new T3.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, format: T3.RGBAFormat, depthBuffer: false, stencilBuffer: false }, o)); t.texture.generateMipmaps = false; return t; };
function fit() {
  r.getDrawingBufferSize(size); if (size.x === W && size.y === H) return; W = size.x; H = size.y;
  for (const t of [soft, deepT, wet, ...halves]) if (t) t.dispose();
  soft = new T3.WebGLMultisampleRenderTarget(W, H, { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, format: T3.RGBAFormat, encoding: T3.sRGBEncoding }); soft.samples = 4; soft.texture.generateMipmaps = false;      /* smooth edges, for the ordinary case */
  deepT = null; wet = null; halves = []; let w = W, h = H; for (let i = 0; i < 5; i++) { w = Math.ceil(w / 2); h = Math.ceil(h / 2); halves.push(target(w, h)); }
}
function render(scene, camera, o) {
  if (bad) { r.setRenderTarget(null); r.render(scene, camera); return; }
  try {
    o = o || DEF; fit(); const wa = o.water, t = G.time || 0; let src;
    if (wa) {                                                                                          /* a buffer that also keeps distance (it cannot be smoothed as well, but the water hides that) */
      if (!deepT) { deepT = target(W, H, { depthBuffer: true, encoding: T3.sRGBEncoding }); deepT.depthTexture = new T3.DepthTexture(W, H); deepT.depthTexture.type = T3.UnsignedIntType; wet = target(W, H); }
      if (!caust) caust = ripple();
      r.setRenderTarget(deepT); r.render(scene, camera); const u = mWater.uniforms; u.t.value = deepT.texture; u.td.value = deepT.depthTexture; u.tc.value = caust; u.inv.value.copy(camera.projectionMatrixInverse); u.cw.value.copy(camera.matrixWorld); u.eye.value.setFromMatrixPosition(camera.matrixWorld);
      u.shallow.value.set(wa.shallow || '#3fb6c8'); u.deep.value.set(wa.deep || '#0a3f63'); u.sunc.value.set(wa.sunc || '#dff8ee'); u.sun.value.set(wa.sun ? wa.sun[0] : .22, wa.sun ? wa.sun[1] : .1); u.time.value = G.RM ? 0 : t; u.y0.value = wa.y; u.dens.value = wa.dens == null ? .05 : wa.dens; u.caus.value = wa.caus == null ? 1 : wa.caus; u.shafts.value = wa.shafts == null ? .05 : wa.shafts; u.far.value = wa.far || camera.far;
      pass(mWater, wet); src = wet.texture;
    } else { r.setRenderTarget(soft); r.render(scene, camera); src = soft.texture; }
    const auto = r.autoClear; let u = mBright.uniforms; u.t.value = src; u.px.value.set(1 / W, 1 / H); u.th.value = o.th == null ? DEF.th : o.th; pass(mBright, halves[0]);
    for (let i = 1; i < halves.length; i++) { u = mDown.uniforms; u.t.value = halves[i - 1].texture; u.px.value.set(1 / halves[i - 1].width, 1 / halves[i - 1].height); pass(mDown, halves[i]); }
    r.autoClear = false; for (let i = halves.length - 1; i > 0; i--) { u = mUp.uniforms; u.t.value = halves[i].texture; u.px.value.set(1 / halves[i].width, 1 / halves[i].height); u.k.value = 1; pass(mUp, halves[i - 1]); } r.autoClear = auto;
    u = mOut.uniforms; u.t.value = src; u.tg.value = halves[0].texture; u.bloom.value = o.bloom == null ? DEF.bloom : o.bloom; u.vig.value = o.vig == null ? DEF.vig : o.vig; u.time.value = G.RM ? 0 : t; u.res.value.set(W, H); pass(mOut, null);
  } catch (err) { bad = true; console.warn('The finishing pass could not be used; scenes are drawn plainly.', err); r.setRenderTarget(null); r.render(scene, camera); }
}
k3.look = { render, DEF, get on() { return !bad; } };
})();
