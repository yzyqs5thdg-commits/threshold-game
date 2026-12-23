/* The cartoon, a sheet of moments: node film.js <out.png> <W>x<H> [seconds …] */
'use strict';
const { open } = require('./harness.js');
(async () => { const [out, wh, ...ts] = process.argv.slice(2), [w, h] = wh.split('x').map(Number), X = await open({ size: [w, h], still: true, film: true });
  const b = await X.page.evaluate(([w, h, ts]) => { if (!ts.length) for (let t = .5; t < G.film.LEN; t += 1.1) ts.push(t); const n = w > h ? 5 : 8, c = document.createElement('canvas'), k = document.createElement('canvas'); k.width = w; k.height = h; c.width = n * w; c.height = Math.ceil(ts.length / n) * h; const g = c.getContext('2d'); ts.forEach((t, i) => { G.film.at(k.getContext('2d'), w, h, +t); g.drawImage(k, i % n * w, Math.floor(i / n) * h); }); return c.toDataURL().split(',')[1]; }, [w, h, ts]);
  require('fs').writeFileSync(out, Buffer.from(b, 'base64')); console.log(X.errors.join('|')); await X.close(); })().catch(e => { console.log('FAIL', e.message); process.exit(1); });
