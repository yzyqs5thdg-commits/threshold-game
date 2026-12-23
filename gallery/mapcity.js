/* The people of the city: a hundred or so passers-by, drawn once in pen and wash for each season (summer dresses, autumn coats, winter
   furs and scarves), walking the same pavements the two friends do, standing about where there is something to stand about for, and
   out on the islands lying in the sun. They are paper figures that face the viewer, all of them one draw call. */
(() => {
'use strict';
const G = window.G, k3 = G && G.k3; if (!k3) return; const { T3 } = k3, TAU = Math.PI * 2, CW = 64, CH = 96, INK = '#2a2028';
const rnd = s => () => { s = (s * 16807 + 11) % 2147483647; return (s % 100000) / 100000; };
/*            skin       hair       style   summer     coat       trim       legs       carries   height */
const CAST = [['#eebd98', '#5a3420', 'long', '#f4f0e6', '#c89a62', '#c8322a', '#2c2c3a', 'bags', 1],
  ['#c88e64', '#241a18', 'short', '#4a7ab0', '#23344f', '#e8a02e', '#4a4038', 'coffee', 1.06], ['#f4cbaa', '#a84a24', 'bob', '#e8584a', '#c4282c', '#1f1f28', '#1f1f28', 'beret', .98],
  ['#e8b890', '#d8d4cc', 'short', '#d8d0b8', '#6a6a70', '#4a3428', '#3a3a42', 'cane', 1], ['#8a5a3c', '#1c1416', 'curls', '#f0b8cc', '#f0b92e', '#f0b92e', '#2f4a6a', 'umbrella', .98],
  ['#dca47a', '#2c201c', 'short', '#6aa86a', '#4a7a52', '#e8e0d0', '#3a4a6a', 'pack', 1.02], ['#f2c6a4', '#c88a3a', 'plaits', '#ffd84a', '#d8527a', '#ffffff', '#5a6aa0', 'balloon', .68],
  ['#f0c4a2', '#2a1a16', 'long', '#1f1f28', '#f2a8c2', '#f2a8c2', '#1f1f28', 'shades', 1.02], ['#b87a50', '#1c1614', 'cap', '#c8322a', '#c8322a', '#ffffff', '#33415e', 'pizza', 1.04],
  ['#e0ac84', '#2f7a78', 'scarf', '#d8b46a', '#2f7a78', '#e8c98a', '#3a3a42', 'bags', .98], ['#f0c8a8', '#7a4a2a', 'beard', '#e8e0d0', '#a83c2c', '#23344f', '#33415e', 'guitar', 1.08], ['#d8a070', '#d8a070', 'dog', '#d8a070', '#d8a070', '#c8322a', '#8a5a34', '', 1]];
const F = 3, COLS = 12;                                                        /* standing, and two steps; three wardrobes: summer, spring and autumn, winter */
function person(g, c, wear, step) {
  const [skin, hair, style, sum, coat, trim, leg, prop, tall] = c; g.save(); g.translate(CW / 2, CH - 5); g.scale(tall, tall); g.lineJoin = g.lineCap = 'round';
  const shape = (col, d, lw = 1.7) => { const p = new Path2D(d); g.fillStyle = col; g.fill(p); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p); }, line = (col, d, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.stroke(new Path2D(d)); }, dot = (col, x, y, r) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  if (style === 'dog') { const s = [0, 3, -3][step]; for (const [x, k] of [[-13, 1], [-9, -1], [9, 1], [13, -1]]) line(INK, `M${x} -10L${x + s * k} 0`, 5), line(leg, `M${x} -10L${x + s * k} -1`, 2.6); shape(coat, 'M-17 -19Q-18 -8 -10 -9L12 -9Q18 -9 16 -20Q6 -23 -17 -19Z'); if (wear) shape(trim, 'M-8 -21L8 -22L9 -9L-7 -9Z'); line(INK, 'M-16 -18Q-24 -24 -21 -31', 5); line(coat, 'M-16 -18Q-24 -24 -21 -31', 2.4); shape(coat, 'M10 -20Q10 -34 20 -33Q30 -32 29 -24Q22 -18 14 -16Z'); shape(leg, 'M12 -32Q5 -28 9 -20Q15 -22 16 -30Z'); dot(INK, 21, -28, 1.4); dot(INK, 28.5, -25.5, 2); g.restore(); return; }
  const s = [0, 6, -6][step], long = wear === 2 ? 34 : wear ? 29 : 25, dress = !wear && /long|bob|curls|plaits|scarf/.test(style), top = wear ? coat : sum;
  /* behind: long hair, a pack, a guitar */
  if (prop === 'pack') shape('#c8702a', 'M-15 -62Q-20 -44 -14 -36L-4 -36L-4 -62Z'); if (prop === 'guitar') shape('#8a4a28', 'M-16 -30Q-24 -40 -14 -48L6 -86L11 -83L-2 -44Q-6 -30 -16 -30Z');
  if (style === 'long') shape(hair, 'M-12 -78Q-18 -56 -13 -44L13 -44Q18 -56 12 -78Z'); if (style === 'plaits') { shape(hair, 'M-12 -76L-17 -54L-11 -54L-8 -72Z'); shape(hair, 'M12 -76L17 -54L11 -54L8 -72Z'); }
  /* legs and shoes */
  for (const k of [-1, 1]) { const x = k * 4.6, e = x + s * k; line(INK, `M${x} -34L${e} -3`, 7.6); line(!wear && (dress || prop === 'pack') ? skin : leg, `M${x} -34L${e} -4`, 4.8); line(INK, `M${e - 1} -2L${e + 4.5} -2`, 5.4); if (wear === 2) line(trim === '#ffffff' ? '#8a5a3a' : trim, `M${e} -7L${e} -4`, 5); }
  /* the clothes */
  const arm = (k, sw) => { const x = k * 11, hx = k * 15 + sw, hy = -38; line(INK, `M${x} -58Q${k * 17} -50 ${hx} ${hy}`, 8.4); line(wear || !dress ? top : skin, `M${x} -58Q${k * 17} -50 ${hx} ${hy}`, 5.4); dot(INK, hx, hy + 1, 3.6); dot(wear === 2 ? trim : skin, hx, hy + 1, 2.5); return [hx, hy]; }, h1 = arm(-1, -s * .7);
  if (dress) shape(top, `M-9 -62Q-9 -52 -7 -49L-14 -${50 - long}L14 -${50 - long}L7 -49Q9 -52 9 -62Q0 -57 -9 -62Z`); else if (wear) { shape(top, `M-10 -63Q-12 -48 -13 -${54 - long}L13 -${54 - long}Q12 -48 10 -63Q0 -66 -10 -63Z`); line(INK, `M0 -60L0 -${56 - long}`, 1.2); dot(INK, 3, -52, 1); dot(INK, 3, -45, 1); dot(INK, 3, -38, 1); line(INK, 'M-10 -41L-5 -42M10 -41L6 -42', 1.2); } else { shape(top, 'M-10 -62Q-12 -48 -10 -36L10 -36Q12 -48 10 -62Q0 -58 -10 -62Z'); shape(leg, 'M-10 -38L-10 -25L-1 -25L0 -31L1 -25L10 -25L10 -38Z'); }
  if (dress) for (let i = 0; i < 5; i++) dot('#ffffffaa', -8 + i * 4, -34 + (i % 2) * 5, 1.1); if (wear && prop === 'guitar') { for (let i = 0; i < 3; i++) line('#23344f88', `M-11 -${58 - i * 8}L11 -${58 - i * 8}M${-6 + i * 6} -62L${-6 + i * 6} -30`, 1.6); } const h2 = arm(1, s * .7);
  line(skin, 'M0 -64L0 -68', 6.5); if (prop === 'pack') line('#c8702a', 'M-7 -62L-7 -48M7 -62L7 -48', 2.4);
  if (wear === 2 || (wear && prop === 'bags')) { shape(trim, 'M-9 -68Q0 -61 9 -68L9 -61Q0 -55 -9 -61Z'); shape(trim, 'M4 -61L9 -61L10 -46L5 -46Z'); } if (wear === 2 && prop === 'shades') { shape('#ffe4ee', 'M-13 -66Q0 -54 13 -66L12 -58Q0 -48 -12 -58Z'); }
  /* the head */
  shape(skin, 'M-10 -78Q-10 -66 0 -65Q10 -66 10 -78Q10 -89 0 -89Q-10 -89 -10 -78Z', 1.5); dot('#e8705a55', -5.6, -72, 2.4); dot('#e8705a55', 6.4, -72, 2.4);
  if (prop === 'shades') { line(INK, 'M-7 -77L8 -77', 1.4); dot(INK, -3.6, -76, 3); dot(INK, 4.8, -76, 3); } else { dot(INK, -3, -76, 1.35); dot(INK, 4.4, -76, 1.35); } line('#a8323a', 'M-1 -70Q1.4 -68.4 3.6 -70', 1.5);
  if (style === 'scarf') shape(hair, 'M-12 -72Q-14 -92 0 -92Q14 -92 12 -72Q12 -64 4 -62L-6 -62Q-12 -64 -12 -72M-8 -76Q-7 -66 0 -65.6Q8 -66 8.6 -76Q8 -86 0 -86Q-8 -86 -8 -76Z', 1.4);
  else if (style === 'curls') { for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i * .137); dot(INK, Math.cos(a) * 11, -79 + Math.sin(a) * 10, 5.8); } for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i * .137); dot(hair, Math.cos(a) * 11, -79 + Math.sin(a) * 10, 4.6); } }
  else if (style === 'cap') shape(top, 'M-11 -80Q-10 -92 1 -92Q11 -91 11 -81L18 -80L17 -78L-11 -79Z'); else { const L = style === 'bob' ? -66 : style === 'short' || style === 'beard' ? -78 : -70; shape(hair, `M-11 ${L}Q-15 -93 0 -93Q15 -93 11.5 ${L}Q10 -82 3 -85Q-6 -84 -8.6 -76Z`, 1.4); }
  if (style === 'beard') shape(hair, 'M-9 -73Q-8 -62 1 -61Q9 -62 9.6 -73Q4 -70 1 -71.4Q-4 -70 -9 -73Z', 1.2);
  if (prop === 'beret') shape(trim, 'M-12 -86Q-12 -96 2 -96Q16 -94 13 -86Q0 -90 -12 -86Z'); else if (wear === 2 && !/scarf|cap/.test(style)) { shape(trim === top ? '#fff6ea' : trim, 'M-11.5 -82Q-12 -96 0 -96Q12 -96 11.5 -82Q0 -86 -11.5 -82Z'); dot(INK, 0, -96, 3.6); dot('#fff6ea', 0, -96, 2.6); } else if (!wear && (prop === 'bags' && style === 'long' || prop === 'cane')) { shape('#f0d49a', 'M-18 -83Q0 -90 18 -83Q0 -78 -18 -83Z'); shape('#f0d49a', 'M-9 -85Q-8 -95 0 -95Q8 -95 9 -85Q0 -88 -9 -85Z'); }
  /* what they have with them */
  const [hx, hy] = h2, [gx, gy] = h1; if (prop === 'bags') { line(INK, `M${hx - 3} ${hy + 8}L${hx} ${hy}L${hx + 4} ${hy + 8}`, 1.2); shape('#f2a8c2', `M${hx - 5} ${hy + 8}h11v13h-11Z`, 1.4); shape('#f6e6c0', `M${gx - 6} ${gy + 8}h9v11h-9Z`, 1.4); line(INK, `M${gx - 4} ${gy + 8}L${gx} ${gy}`, 1.2); }
  if (prop === 'coffee') { shape('#fffaf0', `M${hx - 3} ${hy - 9}h7l-1 9h-5Z`, 1.3); line('#8a5a34', `M${hx - 2.4} ${hy - 4.6}h6`, 2.4); } if (prop === 'cane') line(INK, `M${hx - 4} ${hy - 1}Q${hx} ${hy - 7} ${hx + 2} ${hy}L${hx + 3} -1`, 2);
  if (prop === 'umbrella' && wear) { line(INK, `M${hx} ${hy + 3}L6 -88`, 2); shape('#d8322e', 'M-25 -82Q-20 -92 6 -92Q30 -91 31 -80Q25 -85 18 -81Q12 -86 4 -82Q-4 -87 -11 -82Q-18 -87 -25 -82Z'); } if (prop === 'balloon') { line(INK, `M${hx} ${hy}Q${hx + 4} -80 ${hx + 5} -104`, 1); shape('#e0402e', `M${hx + 5} -104Q${hx - 8} -116 ${hx + 3} -128Q${hx + 18} -122 ${hx + 5} -104Z`); }
  if (prop === 'pizza') { shape('#f0dcb0', `M${hx - 14} ${hy - 6}h22v5h-22Z`, 1.3); shape('#f0dcb0', `M${hx - 14} ${hy - 12}h22v5h-22Z`, 1.3); }
  g.restore();
}
/* o: the map's own things. people: { at: [[x, y], …] standing } in the model's millimetres; path(): a fresh walk from one place to another */
k3.city = o => {
  const c = document.createElement('canvas'); c.width = CW * COLS; c.height = CH * F * 3; const g = c.getContext('2d');
  for (let w = 0; w < 3; w++) for (let f = 0; f < F; f++) CAST.forEach((p, i) => { g.save(); g.beginPath(); g.rect(i * CW, (w * F + f) * CH, CW, CH); g.clip(); g.translate(i * CW, (w * F + f) * CH); person(g, p, w, f); g.restore(); });
  const tex = new T3.CanvasTexture(c); tex.generateMipmaps = true; tex.minFilter = T3.LinearMipmapLinearFilter; tex.anisotropy = 4;
  const r = rnd(77), N = o.walkers + o.stand.length, geo = new T3.InstancedBufferGeometry(); geo.setIndex([0, 1, 2, 0, 2, 3]); geo.setAttribute('position', new T3.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3));
  const pos = new T3.InstancedBufferAttribute(new Float32Array(N * 3), 3), how = new T3.InstancedBufferAttribute(new Float32Array(N * 4), 4); pos.setUsage(T3.DynamicDrawUsage); how.setUsage(T3.DynamicDrawUsage); geo.setAttribute('at', pos); geo.setAttribute('how', how); geo.instanceCount = N;      /* how: who, which drawing, which way, how tall */
  const U = { map: { value: tex }, tone: { value: new T3.Color(1, 1, 1) }, wear: { value: 0 } }, m = new T3.ShaderMaterial({ uniforms: U, side: T3.DoubleSide,
    vertexShader: `attribute vec3 at; attribute vec4 how; varying vec2 vU; uniform float wear; void main() { float w = how.y < 0. ? 0. : how.y >= 10. ? 2. : wear, f = mod(abs(how.y), 10.); f = how.y < 0. ? f - 1. : f; vec2 u = vec2(how.z > 0. ? position.x + .5 : .5 - position.x, position.y); vU = vec2((how.x + u.x) / ${COLS}., 1. - (w * ${F}. + f + 1. - u.y) / ${F * 3}.); vec4 v = viewMatrix * vec4(at, 1.); v.xy += vec2(position.x * ${(CW / CH).toFixed(4)}, position.y) * how.w; gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'uniform sampler2D map; uniform vec3 tone; varying vec2 vU; void main() { vec4 c = texture2D(map, vU, -1.); if (c.a < .5) discard; gl_FragColor = vec4(c.rgb / max(c.a, .001) * tone, 1.); }' });
  const mesh = new T3.Mesh(geo, m); mesh.frustumCulled = false; mesh.name = 'city'; o.scene.add(mesh); const P = [];
  for (let i = 0; i < o.walkers; i++) { const who = i % 9 === 8 ? 11 : Math.floor(r() * 11), q = { who, side: (r() < .5 ? -1 : 1) * (2.1 + r() * 1.1), v: (who === 11 ? 4.4 : who === 3 ? 2.4 : 3.2) + r() * 1.4, s: 0, ph: r() * 9, dir: 1, h: .4 + r() * .04 }; Object.assign(q, o.path(null, r)); q.s = r() * q.len; P.push(q); }
  o.stand.forEach(([x, y, z, wear, who], i) => { const p = o.V(x, y, z), n = o.walkers + i; pos.setXYZ(n, p.x, p.y, p.z); how.setXYZW(n, who == null ? Math.floor(r() * 11) : who, wear === 0 ? -1 : wear === 2 ? 10 : 0, r() < .5 ? 1 : -1, .41); }); pos.needsUpdate = how.needsUpdate = true;
  return { mesh, frame(dt, t, still, wear, tone) {
    U.wear.value = wear; U.tone.value.copy(tone);
    for (let i = 0; i < P.length; i++) { const q = P[i]; q.s += dt * q.v * still; if (q.s >= q.len) { q.s = 0; Object.assign(q, o.path(q.to, r)); } const a = o.along(q, q.s / q.len), x = a.x - a.ty * q.side, y = a.y + a.tx * q.side; if (Math.abs(a.tx) > .15) q.dir = a.tx > 0 ? 1 : -1; const f = still ? Math.floor(t * 3.4 + q.ph) % 4 : 0;
      const p = o.V(x, y, null); pos.setXYZ(i, p.x, p.y + .045 + (f % 2 ? .012 : 0), p.z); how.setXYZW(i, q.who, f % 2 ? (f === 1 ? 1 : 2) : 0, q.dir, q.h); }
    pos.needsUpdate = how.needsUpdate = true; } };
};
})();
