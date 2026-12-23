/* The music house: a record plays in the room itself, nothing on the page leads out of the game, and one left on goes along to the next place. Run: node --test music.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
test('the listening room: a record plays in here, stays on from place to place if asked, and stops when the needle is lifted', { timeout: 110000 }, async () => {
  const X = await open({ scene: 'vinyl', size: [900, 600], still: true }), p = X.page, my = (f, a) => p.evaluate(f, a), playing = () => my(() => G.music.playing);
  try {
    await my(() => { G.begin(); G.sound = true; }); await p.mouse.click(5, 300); await X.step(10, .05); assert.ok(await X.until(() => G.scene === 'vinyl'), 'the room opens');
    for (const i of [0, 1, 2]) {
      await my(i => G.vinyl.choose(i), i); await X.step(60, .05); assert.equal(await my(() => G.scenes.vinyl.my.ph), 'needle', 'the record is on the plate'); await p.keyboard.press('Enter'); await X.step(30, .05);
      assert.ok(await X.until(i => G.music.playing === 'rec' + (i + 1), i, 10000), 'record ' + (i + 1) + ' plays'); await X.step(70, .05);
      assert.equal(await my(() => document.querySelectorAll('#vinyltui a[href]').length), 0, 'and nothing here leads out of the game');
    }
    const press = t => p.locator('#vinyltui .trbar button', { hasText: t }).click(), go = async id => { await my(id => G.go(id), id); await X.until(id => { window.__step(2, .05); return G.scene === id; }, id, 20000); };
    await go('rooftop'); await p.waitForTimeout(300); assert.notEqual(await playing(), 'rec3', 'by itself it stays behind');
    await go('vinyl'); await my(() => G.vinyl.choose(1)); await X.step(60, .05); await p.keyboard.press('Enter'); await X.step(100, .05); await X.until(() => G.music.playing === 'rec2', null, 10000);
    await press('Keep it playing'); await go('rooftop'); await p.waitForTimeout(300); assert.equal(await playing(), 'rec2', 'asked to, it comes along');
    await go('vinyl'); await X.step(4, .05); assert.equal(await my(() => G.scenes.vinyl.my.on), 1, 'and it is still turning when we come back'); await press('Lift the needle'); await p.waitForTimeout(300); assert.notEqual(await playing(), 'rec2', 'until the needle is lifted');
    for (const id of ['rec1', 'rec2', 'rec3']) { const r = await my(id => G.music.render(id, 5), id); assert.ok(!r.nan && r.rms > .01 && r.peak < 1, id + ' can be heard, and does not crack: ' + JSON.stringify(r)); console.log(JSON.stringify(r)); }
    assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
