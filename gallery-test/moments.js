/* Some moments in the games where the two friends do something: node moments.js <out folder> <WxH> <bar|jail|table|un|city …> */
'use strict';
const { open } = require('./harness.js'), fs = require('fs'), path = require('path');
const click = id => { const b = document.getElementById(id); if (b) b.click(); return !!b; };
const DO = {
  bar: async (X, shot) => { const p = X.page; const add = async () => { for (let i = 0; i < 4; i++) { await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(q => /^Add /.test(q.textContent) && q.offsetParent); if (b) b.click(); }); await X.step(14, .05); } await p.evaluate(click, 'zserve'); await X.step(26, .05); }; await add(); await shot('one'); await add(); await shot('two'); await X.step(20, .05); await shot('toast'); await X.step(16, .05); await shot('after'); },
  jail: async (X, shot) => { const p = X.page; for (const n of [1, 2, 3]) { await p.evaluate(n => { const b = [...document.querySelectorAll('button')].filter(q => /Side|Tongue|straight/.test(q.textContent) && q.offsetParent); b[n - 1].click(); }, n); await X.step(8, .05); await shot('face' + n); } await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(q => /mugshot/i.test(q.textContent) && q.offsetParent); b.click(); }); await X.step(40, .05); await shot('taken'); },
  table: async (X, shot) => { await X.step(60, .05); await shot('wait'); const h = await X.hot('table', 'cloche'); if (h) await X.tap(h.x, h.y); await X.step(14, .05); await shot('lift'); await X.step(12, .05); await shot('lift2'); },
  un: async (X, shot) => { await X.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(q => /In favour/.test(q.textContent) && q.offsetParent); b.click(); }); await X.step(16, .05); await shot('vote'); },
  city: async (X, shot) => { const p = X.page; await shot('sit'); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(q => /Next stop/.test(q.textContent) && q.offsetParent); b.click(); }); await X.step(30, .05); await shot('ride'); }
};
(async () => { const [out, wh, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const X = await open({ size: wh.split('x').map(Number), still: true, touch: false }), p = X.page;
  /* a long wait in a game is stepped without drawing it: only the last frame is drawn, which is the one that is looked at */
  const step = X.step; X.step = async (n, dt) => { if (n > 2) { await p.evaluate(() => { const L = G.k3.look; L.kept = L.kept || L.render; L.render = () => {}; }); await step(n - 2, dt); await p.evaluate(() => { G.k3.look.render = G.k3.look.kept; }); } await step(Math.min(n, 2), dt); };
  await p.evaluate(() => { G.begin(); G.arrive.set = () => {}; G.k3.look.hand.mode = 0; });
  for (const id of ids) { await p.evaluate(id => G.room3.want(id), id); await X.until(id => G.room3.ready(id), id, 60000); await X.go(id); await X.step(6); await DO[id](X, n => p.screenshot({ path: path.join(out, id + '-' + n + '.png') })).catch(e => console.log(id, 'stopped', e.message.slice(0, 200))); console.log(id, X.errors.splice(0).join(' | ').slice(0, 400)); }
  await X.close(); })().catch(e => { console.log('FAIL', e.message); process.exit(1); });
