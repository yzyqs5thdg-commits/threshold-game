/* With less movement asked for: no crossing, no film, no drawing hand; every place still opens. node calm.js <out> */
'use strict';
const { open } = require('./harness.js'), path = require('path');
(async () => { const X = await open({ calm: true, film: true, size: [700, 420] }), p = X.page; console.log('film:', await p.evaluate(() => !!document.getElementById('film')), 'RM', await p.evaluate(() => G.RM)); await p.evaluate(() => G.begin());
  for (const id of ['walk', 'bar', 'lib']) { const t = Date.now(), ok = await X.go(id); await p.waitForTimeout(900); console.log(id, ok, Date.now() - t, 'ms', 'wipe', await p.evaluate(() => G.wipe.busy), 'hand', await p.evaluate(() => G.k3.look.hand.mode)); await p.screenshot({ path: path.join(process.argv[2], 'calm-' + id + '.png') }); }
  console.log(X.errors); await X.close(); })().catch(e => { console.log('FAIL', e.message); process.exit(1); });
