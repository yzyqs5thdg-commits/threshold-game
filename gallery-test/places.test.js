/* Every place, opened one after another in one visit with the dolls already loaded, as a visitor wandering the map has them.
   Slow (a few minutes in software rendering). Run: npm run test:places */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');

test('every place opens, and runs a few frames, without a script error', { timeout: 900000 }, async () => {
  const X = await open({ scene: 'map' }), bad = [];
  try {
    const ids = await X.page.evaluate(() => Object.keys(G.scenes).filter(id => id !== 'map'));
    if (process.env.PART) { const [i, n] = process.env.PART.split('/').map(Number); ids.splice(0, ids.length, ...ids.filter((_, k) => k % n === i)); }        /* PART=0/3, 1/3, 2/3: a third of them each, side by side */
    if (process.env.ONLY) ids.splice(0, ids.length, ...process.env.ONLY.split(','));        /* ONLY=bar,jail: just those */
    for (const id of ids) {
      const has3 = await X.page.evaluate(id => window.ROOMS.indexOf(id) >= 0 && !!G.room3.want(id), id);
      if (has3) await X.until(id => G.room3.ready(id), id, 60000);
      const n = X.errors.length, there = await X.go(id);
      if (there) { await X.page.waitForTimeout(300); await X.frames(id, 6).catch(e => X.errors.push(String(e.message).split('\n')[0])); }
      const opened = has3 ? await X.page.evaluate(id => { const d = G.scenes[id].debug; return !d || !('R3' in d) || !!d.R3; }, id) : true;
      const errs = X.errors.slice(n); if (!there) errs.unshift('never arrived'); if (!opened) errs.push('its 3D room did not open');
      if (errs.length) bad.push(id + ': ' + errs.join(' | ')); console.log(errs.length ? 'FAIL' : 'ok  ', id, errs.join(' | ').slice(0, 300));
      if (!there) await X.until(() => !document.querySelector('#fade.on'), null, 5000);
    }
    assert.deepStrictEqual(bad, [], 'places with errors');
  } finally { await X.close(); }
});
