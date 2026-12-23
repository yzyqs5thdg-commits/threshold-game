/* Photographs every place, for looking at: node survey.js <out folder> <width>x<height> [ids…]   (MEDIA_DIR for the photographs) */
'use strict';
const { open } = require('./harness.js'), fs = require('fs'), path = require('path');
(async () => {
  const [out, wh, ...want] = process.argv.slice(2), size = wh.split('x').map(Number); fs.mkdirSync(out, { recursive: true });
  const X = await open({ scene: 'map', size, touch: size[1] > size[0], still: true }), p = X.page;
  const ids = want.length ? want : await p.evaluate(() => Object.keys(G.scenes));
  for (const id of ids) {
    const t0 = Date.now();
    if (id !== 'map') await X.go(id); else await X.until(() => { window.__step(1, .05); return G.scenes.map.debug.ready; }, null, 40000);
    await p.waitForTimeout(250); await X.step(+process.env.FRAMES || 3); await p.waitForTimeout(150);
    await p.evaluate(() => { window.__step(2, .05); }).catch(e => X.errors.push(e.message.split('\n')[0]));
    await p.screenshot({ path: path.join(out, id + '.png'), timeout: 60000 }).catch(() => console.log('noshot', id));
    console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's', X.errors.splice(0).join(' | ').slice(0, 200));
  }
  await X.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
