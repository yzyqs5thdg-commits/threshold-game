/* The photo booth and the rooftop, and the two things in the page that every place hangs from: the frame loop and the way in.
   Run: npm install && npm test   (in this folder; GALLERY_DIR=… points it at another copy of the gallery) */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
const T = { timeout: 300000 }, clean = X => assert.deepStrictEqual(X.errors, [], 'no script errors');

test('photo booth: the room opens, and the two of them walk into the booth', T, async () => {
  const X = await open({ scene: 'booth' });
  try {
    assert.ok(await X.room('booth'), 'the booth room opens in 3D');
    assert.ok(await X.ticking(), 'frames keep coming once the room is open');
    clean(X);
    await X.page.click('#pgo');                                                               /* "Step into the booth" */
    assert.ok(await X.until(() => G.scenes.booth.debug.mode !== 'wall', null, 90000), 'they walk in and the booth screen takes over');
    assert.ok(await X.page.isVisible('#psnap'), 'the "Take photo" button is showing');
    clean(X);
  } finally { await X.close(); }
});

test('rooftop, opened from the map as a visitor does: it opens, and the bag unpacks', T, async () => {
  const X = await open({ scene: 'map' });
  try {
    assert.ok(await X.dolls(), 'the dolls are loaded, as they are for anyone who has been on the map a moment');
    await X.page.evaluate(() => { G.room3.want('rooftop'); });                              /* the map fetches every room in turn; ask for this one now */
    assert.ok(await X.until(() => G.room3.ready('rooftop'), null, 60000), 'the rooftop model has arrived, as it has for anyone who has been on the map a while');
    assert.ok(await X.go('rooftop'), 'the rooftop opens'); clean(X);
    assert.ok(await X.room('rooftop'), 'in 3D'); assert.ok(await X.ticking(), 'and frames keep coming');
    await X.frames('rooftop', 2); await X.page.evaluate(() => G.scenes.rooftop.debug.R3.snap());
    const bag = await X.hot('rooftop', 'bag'); assert.ok(bag && bag.on, 'the bag can be tapped'); await X.tap(bag.x, bag.y);
    assert.ok(await X.until(() => G.scenes.rooftop.debug.T.unpack > 0, null, 20000), 'a tap on the bag starts it unpacking');
    await X.frames('rooftop', 40);
    assert.strictEqual(await X.page.evaluate(() => G.scenes.rooftop.debug.T.phase), 'pour', 'and the wine is next');
    clean(X);
  } finally { await X.close(); }
});

test('rooftop straight after the photo booth', T, async () => {
  const X = await open({ scene: 'booth' });
  try {
    assert.ok(await X.room('booth'), 'the booth room opens in 3D');
    await X.page.click('#pleave'); assert.ok(await X.until(() => location.hash === '#map', null, 10000), 'back on the map');
    assert.ok(await X.go('rooftop'), 'on to the rooftop'); assert.ok(await X.room('rooftop'), 'in 3D');
    assert.ok(await X.ticking(), 'frames keep coming on the rooftop');
    clean(X);
  } finally { await X.close(); }
});

test('a place that goes wrong does not take the page with it', T, async () => {
  const X = await open({ scene: 'map' });
  try {
    assert.ok(await X.ticking(15000), 'frames are coming on the map');
    await X.page.evaluate(() => { const ok = { enter() {}, leave() {}, resize() {}, frame() {} };
      G.scenes.badframe = Object.assign({}, ok, { frame() { throw new Error('a frame that throws'); } }); G.scenes.badenter = Object.assign({}, ok, { enter() { throw new Error('a way in that throws'); } }); G.scenes.fine = ok; });
    assert.ok(await X.go('badframe'), 'into a place whose frame throws'); assert.ok(await X.ticking(), 'the frame loop is still alive in it');
    await X.page.evaluate(() => G.go('badenter')); await X.page.waitForTimeout(1500);
    assert.ok(await X.until(() => !document.querySelector('#fade.on'), null, 5000), 'a place that throws on the way in does not leave the page faded out');
    assert.ok(await X.go('fine'), 'and the next place can still be reached'); assert.ok(await X.ticking(), 'with frames coming');
  } finally { await X.close(); }
});
