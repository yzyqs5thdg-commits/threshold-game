/* Stills of the flat pictures: node still.js <out folder> <WxH> <place[:selector to point at]…> */
'use strict';
const { open } = require('./harness.js'), fs = require('fs'), path = require('path');
(async () => { const [out, wh, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const X = await open({ size: wh.split('x').map(Number), still: true, touch: false }), p = X.page; await p.evaluate(() => { G.begin(); G.arrive.set = () => {}; });
  for (const q of ids) { const [id, n] = q.split(':'); await X.go(id); await X.step(20, .1); if (n) { await p.evaluate(([id, n]) => document.querySelectorAll('#' + id + 'pick button')[n].focus(), [id, +n]); await X.step(50, .1); } const t0 = Date.now(); await X.step(10, .1); console.log(q, (Date.now() - t0) / 10, 'ms a frame', X.errors.splice(0).join(' | ').slice(0, 300)); await p.screenshot({ path: path.join(out, q.replace(':', '') + '-' + wh + '.png') }); }
  await X.close(); })().catch(e => { console.log('FAIL', e.message); process.exit(1); });
