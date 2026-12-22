/* The opening (gallery/film.js): it plays, gives way to the island in pencil with the title on it, and opening the map fills it with colour.
   And with less movement asked for, none of it happens and the map still opens. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
const SHOT = process.env.SHOT;
test('the opening ends in a pencil island, and opening the map paints it', async () => {
  const X = await open({ size: [800, 450], still: true, film: true }), p = X.page;
  try {
    await X.step(2, .05); assert.ok(await p.evaluate(() => !!document.getElementById('film')), 'the film is on'); assert.ok(await p.evaluate(() => document.getElementById('title').classList.contains('wait')), 'the title waits for it');
    await p.mouse.click(400, 200); assert.ok(await X.until(() => { window.__step(1, .05); return G.k3.mapReady() && G.arrive && G.k3.look.hand.mode === 1 && document.getElementById('film') && document.getElementById('film').style.opacity === '0'; }, null, 40000), 'a tap goes on to the pencil island');
    assert.ok(await X.until(() => !document.getElementById('film'), null, 5000), 'the paper is gone'); await X.step(1); if (SHOT) await p.screenshot({ path: SHOT + '-1.png' });
    await p.click('#begin'); assert.equal(await p.evaluate(() => G.started), true); await X.step(26, .05); if (SHOT) await p.screenshot({ path: SHOT + '-2.png' }); const k = await p.evaluate(() => G.k3.look.hand.k); assert.ok(k > .1 && k < 1, 'colour is coming in: ' + k); await X.step(30, .05); assert.equal(await p.evaluate(() => G.k3.look.hand.mode), 0, 'and is all there'); if (SHOT) await p.screenshot({ path: SHOT + '-3.png' });
    assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('a crossing is played through for real, and the place is there after it', async () => {
  const X = await open({ size: [640, 360], still: true }), p = X.page;
  try {
    await p.evaluate(() => { G.begin(); G.room3.want('chai'); }); await X.until(() => { window.__step(1, .05); return G.k3.mapReady(); }, null, 40000); await X.until(() => G.room3.ready('chai'), null, 30000);
    await p.evaluate(() => { G.go('chai'); }); await X.step(6); assert.deepEqual(await p.evaluate(() => [G.wipe.busy, location.hash]), [true, '#map'], 'covering first');
    await X.step(22); assert.equal(await p.evaluate(() => location.hash), '#chai'); await X.step(25); assert.equal(await p.evaluate(() => G.wipe.busy), false, 'the cover is off'); assert.equal(await p.evaluate(() => document.getElementById('wipe').hidden), true);
    /* the brush: once through every hand and back to the place itself */
    for (let i = 0; i < 7; i++) { await p.click('#brush'); await X.step(28, .05); assert.equal(await p.evaluate(() => G.k3.look.hand.mode > 0 && G.k3.look.hand.k === 0), true, 'hand ' + i); } await p.click('#brush'); await X.step(28, .05); assert.equal(await p.evaluate(() => G.k3.look.hand.mode), 0);
    assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
