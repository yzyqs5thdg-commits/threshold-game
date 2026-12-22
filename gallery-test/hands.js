/* Looks at the hands and the pop-up in some places: node hands.js <out> <WxH> <place:hand:k …>   (hand 'pop' is the pop-up) */
'use strict';
const { open } = require('./harness.js'), fs = require('fs'), path = require('path');
(async () => { const [out, wh, ...want] = process.argv.slice(2), size = wh.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
  const X = await open({ scene: 'map', size, still: true }), p = X.page; await X.dolls(); let was = '';
  for (const w of want) { const [id, hand, k] = w.split(':');
    if (id !== was) { was = id; await p.evaluate(id => window.ROOMS.indexOf(id) >= 0 && G.room3.want(id), id); if (id !== 'map') { await X.until(id => G.room3.ready(id), id, 60000); await X.go(id); } else await X.until(() => { window.__step(1, .05); return G.k3 && G.k3.ok && G.scenes.map.debug; }, null, 40000); await X.step(3); await p.evaluate(id => { const d = G.scenes[id].debug, R = d && d.R3; if (R && R.snap) R.snap(); }, id); }
    await p.evaluate(([id, hand, k]) => { const h = G.k3.look.hand; G.arrive.set(id); if (hand === 'pop') { h.mode = 0; const c = G.room3.cur; const b = new G.k3.T3.Box3().setFromObject(c.root), s = b.getSize(new G.k3.T3.Vector3()); G.k3.POPC.value.set(0, 0, Math.min(16, Math.hypot(s.x, s.z) / 2), G.room3.GROUND + .01); G.k3.POP.value = +k; } else { G.k3.POP.value = 1; h.on(hand, +k); h.hold = 0; } window.__step(1, .05); if (hand !== 'pop') h.k = +k; else G.k3.POP.value = +k; window.__step(1, .05); }, [id, hand, k]);
    await p.screenshot({ path: path.join(out, `${id}-${hand}-${k}.png`) }); console.log(w, X.errors.splice(0).join(' | ').slice(0, 900)); }
  await X.close(); })().catch(e => { console.log('FAIL', e.message); process.exit(1); });
