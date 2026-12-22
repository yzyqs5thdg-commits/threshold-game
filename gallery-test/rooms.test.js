/* The photo booth and the rooftop, and the frame loop they both hang from.
   Run: npm install && npm test   (in this folder) */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
const T = { timeout: 240000 };

test('photo booth: the room opens, and the two of them walk into the booth', T, async () => {
  const X = await open({ scene: 'booth' });
  try {
    assert.ok(await X.room('booth'), 'the booth room opens in 3D');
    assert.ok(await X.ticking(), 'frames keep coming once the room is open');
    assert.deepStrictEqual(X.errors, [], 'no script errors');
    await X.page.click('#pgo');                                                               /* "Step into the booth" */
    assert.ok(await X.until(() => G.scenes.booth.debug.mode !== 'wall', null, 60000), 'they walk in and the booth screen takes over');
    assert.ok(await X.page.isVisible('#psnap'), 'the "Take photo" button is showing');
    assert.deepStrictEqual(X.errors, [], 'no script errors');
  } finally { await X.close(); }
});

test('rooftop, reached by way of the photo booth: the bag unpacks', T, async () => {
  const X = await open({ scene: 'booth' });
  try {
    assert.ok(await X.room('booth'), 'the booth room opens in 3D');
    await X.page.click('#pleave'); assert.ok(await X.until(() => location.hash === '#map', null, 8000), 'back on the map');
    assert.ok(await X.go('rooftop'), 'on to the rooftop'); assert.ok(await X.room('rooftop'), 'the rooftop opens in 3D');
    assert.ok(await X.ticking(), 'frames keep coming on the rooftop');
    const bag = await X.hot('rooftop', 'bag'); assert.ok(bag && bag.on, 'the bag can be tapped'); await X.tap(bag.x, bag.y);
    assert.ok(await X.until(() => G.scenes.rooftop.debug.T.phase === 'pour', null, 60000), 'the bag unpacks and the wine is next');
    assert.deepStrictEqual(X.errors, [], 'no script errors');
  } finally { await X.close(); }
});

test('one place throwing does not stop the page for every place after it', T, async () => {
  const X = await open({ scene: 'map' });
  try {
    assert.ok(await X.ticking(), 'frames are coming on the map');
    await X.page.evaluate(() => { G.scenes.boom = { enter() {}, leave() {}, resize() {}, frame() { throw new Error('boom'); } }; });
    assert.ok(await X.go('boom'), 'into a place whose frame throws');
    assert.ok(await X.ticking(), 'the frame loop is still alive in it');
    assert.ok(await X.go('rooftop'), 'on to the rooftop'); assert.ok(await X.room('rooftop'), 'the rooftop opens in 3D');
    assert.ok(await X.ticking(), 'frames keep coming on the rooftop');
  } finally { await X.close(); }
});
