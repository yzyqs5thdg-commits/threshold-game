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

test('rooftop, opened from the map as a visitor does: the bag, the wine, the toast, the sunset and the tower, all by touch', T, async () => {
  const X = await open({ scene: 'map' });
  try {
    assert.ok(await X.go('rooftop'), 'the rooftop opens'); clean(X); assert.ok(await X.ticking(), 'and frames keep coming');
    const my = (f, a) => X.page.evaluate(f, a), at = (x, y) => my(([x, y]) => { const m = G.scenes.rooftop.my; return [x * m.s + G.W / 2, y * m.s + G.H / 2]; }, [x, y]), tap = async (x, y) => { await X.page.mouse.click(...await at(x, y)); }, ph = () => my(() => G.scenes.rooftop.my.ph), till = (p, ms = 60000) => X.until(p => G.scenes.rooftop.my.ph === p, p, ms);
    await tap(0, 280); assert.ok(await till('pour'), 'a tap on the bag unpacks it, and the wine is next');
    const drag = async (x0, x1) => { await X.page.mouse.move(...await at(x0, 210)); await X.page.mouse.down(); await X.page.mouse.move(...await at(x1, 160), { steps: 4 }); };
    await drag(-30, 84); await X.page.waitForTimeout(900); await X.page.mouse.up(); assert.deepEqual(await my(() => G.scenes.rooftop.my.fill), { j: 0, f: 0 }, 'orange does not go in the red glass');
    await drag(-30, -84); assert.ok(await X.until(() => G.scenes.rooftop.my.fill.j >= 1, null, 60000), 'orange for Jana'); await X.page.mouse.up(); await drag(32, 84); assert.ok(await till('cheers'), 'red for Meher'); await X.page.mouse.up();
    await tap(0, 240); assert.ok(await till('dusk'), 'cheers, then the sun starts to go'); await my(() => { G.scenes.rooftop.my.e = .97; }); assert.ok(await till('tower'), 'it gets dark, and the tower winks');
    for (let r = 0; r < 3; r++) { assert.ok(await X.until(r => { const m = G.scenes.rooftop.my; return m.round === r && m.at === 0 && !m.show; }, r, 60000), 'round ' + (r + 1)); for (const i of await my(() => G.scenes.rooftop.my.seq.slice())) await tap(...await my(i => G.scenes.rooftop.debug.spot(i), i)); }
    assert.ok(await X.until(() => { const e = document.querySelector('#rooftoptui .sheet'); return e && !e.hidden; }, null, 60000), 'the cork is found'); clean(X);
  } finally { await X.close(); }
});

test('rooftop straight after the photo booth', T, async () => {
  const X = await open({ scene: 'booth' });
  try {
    assert.ok(await X.room('booth'), 'the booth room opens in 3D');
    await X.page.click('#pleave'); assert.ok(await X.until(() => location.hash === '#map', null, 45000), 'back on the map');
    assert.ok(await X.go('rooftop'), 'on to the rooftop'); assert.ok(await X.ticking(), 'frames keep coming on the rooftop');
    clean(X);
  } finally { await X.close(); }
});

test('the bar: bottles, the bell, two drinks, a toast; and one too many ends at the jail', T, async () => {
  const X = await open({ scene: 'bar', size: [1000, 640], still: true }), p = X.page, d = f => p.evaluate(f);
  try {
    await d(() => { G.begin(); G.arrive.set = () => {}; }); await X.step(8, .05); const tap = async (x, y) => { const [a, b] = await p.evaluate(([x, y]) => { const L = G.scenes.bar.debug.L; return [x * L.s + L.cx, y * L.s + L.cy]; }, [x, y]); await p.mouse.click(a, b); };
    for (let r = 0; r < 2; r++) { await tap(-150, 280); await X.step(20, .05); await tap(-150, 280); await X.step(20, .05); assert.equal(await d(() => G.scenes.bar.debug.D.total), 2, 'two pours from the bottle'); await tap(0, 162); await X.step(4, .05); assert.ok(await p.evaluate(w => !!G.scenes.bar.debug.served[w], r ? 'f' : 'j'), 'the bell serves it'); }
    await X.step(120, .05); assert.ok(await p.isVisible('#zend'), 'cheers, and the coaster is found');
    for (let k = 0; k < 2; k++) { await p.click(k ? '#zmore' : '#zmore').catch(() => {}); for (let r = 0; r < 2; r++) { for (let i = 0; i < 3; i++) { await d(() => G.scenes.bar.debug.add('mezcal')); await X.step(20, .05); } await d(() => G.scenes.bar.debug.serve()); await X.step(8, .05); } await X.step(120, .05); if (await p.isVisible('#zbust')) break; }
    assert.ok(await p.isVisible('#zbust'), 'one too many'); clean(X);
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
