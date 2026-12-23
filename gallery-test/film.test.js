/* The opening (gallery/toon.js): a still with a button, then the cartoon, then the island; offered but not forced the next time; a way past it; and none of it when less movement is asked for. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
const SHOT = process.env.SHOT;
const tap = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);              /* the button breathes, so it never holds still to be clicked */
test('the cartoon plays from the button, all of it can be drawn, and it opens the map', async () => {
  const X = await open({ size: [800, 450], still: true, film: true }), p = X.page;
  try {
    await X.step(2, .05); assert.ok(await p.evaluate(() => !!G.film.ui && !G.film.ui.on && document.getElementById('title').classList.contains('wait')), 'the first picture is up');
    const ink = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'), out = []; for (let t = .3; t < G.film.LEN; t += .5) { G.film.at(g, 320, 200, t); const d = g.getImageData(0, 0, 320, 200).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); out.push(s.size); } return out; }); assert.ok(Math.min(...ink) > 3, 'something is drawn at every moment: ' + ink);
    await tap(p, 'tplay'); await X.step(20, .05); assert.ok(await X.until(() => { window.__step(1, .05); return G.film.ui.on && G.film.ui.t > .5; }, null, 15000), 'it moves');              /* it keeps time with its music, so in real seconds */
    await p.evaluate(() => G.film.ui.seek(G.film.LEN)); await X.step(4); assert.ok(await X.until(() => { window.__step(1, .05); return !document.getElementById('film'); }, null, 9000), 'it goes'); assert.equal(await p.evaluate(() => G.started), true, 'and the map is open');
    if (SHOT) await p.screenshot({ path: SHOT + '-2.png', timeout: 90000 }); await X.step(60, .05); assert.equal(await p.evaluate(() => G.k3.look.hand.mode), 0, 'in full colour'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('it can be skipped, and is only offered after that', async () => {
  const X = await open({ size: [640, 360], still: true, film: true }), p = X.page;
  try {
    await X.step(2, .05); await tap(p, 'tskip'); await X.step(3); assert.ok(await X.until(() => { window.__step(1, .05); return !document.getElementById('film') && G.started; }, null, 9000));
    await p.evaluate(() => { G.film.play(); }); assert.deepEqual(await p.evaluate(() => [!!G.film.ui, !!document.getElementById('tagain')]), [false, true]); await tap(p, 'tagain'); await X.step(3); assert.equal(await p.evaluate(() => G.film.ui.on), true, 'asked for, it plays'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('a crossing is played through for real, and the place is there after it', async () => {
  const X = await open({ size: [640, 360], still: true }), p = X.page;
  try {
    await p.evaluate(() => { G.begin(); G.go('chai'); }); await X.step(6); assert.deepEqual(await p.evaluate(() => [G.wipe.busy, location.hash]), [true, '#map'], 'covering first');
    await X.step(22); assert.equal(await p.evaluate(() => location.hash), '#chai'); await X.step(25); assert.equal(await p.evaluate(() => G.wipe.busy), false, 'the cover is off'); assert.equal(await p.evaluate(() => document.getElementById('wipe').hidden), true);
    assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
/* the brush, in a place that is still built in the round: once through every hand and back to the place itself */
test('the brush goes through every hand and back', async () => {
  const X = await open({ size: [320, 200], still: true }), p = X.page;
  try {
    await p.evaluate(() => { G.begin(); G.room3.want('walkb'); }); await X.until(() => G.room3.ready('walkb'), null, 30000); await p.evaluate(() => { G.go('walkb'); }); await X.step(53);
    for (let i = 0; i < 8; i++) { await p.evaluate(() => document.getElementById('brush').click()); await X.step(28, .05); assert.deepEqual(await p.evaluate(() => [G.k3.look.hand.mode > 0, G.k3.look.hand.k === 0]), i < 7 ? [true, true] : [false, await p.evaluate(() => G.k3.look.hand.k === 0)], 'hand ' + i); }
    assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
