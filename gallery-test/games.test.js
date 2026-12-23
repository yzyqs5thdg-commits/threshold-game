/* The drawn games, played from one end to the other, frame by frame. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
const press = (p, name) => p.evaluate(name => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === name && b.offsetParent !== null); if (!b) return false; b.click(); return true; }, name);

test('the reading: a question, a shuffle, three cards, and they are the Sun, the Star and the Magician', { timeout: 240000 }, async () => {
  const X = await open({ scene: 'tarot', size: [700, 440], still: true }), p = X.page, my = f => p.evaluate(f);
  try {
    await p.evaluate(() => { G.begin(); G.arrive.set = () => {}; }); await X.step(20, .05); assert.equal(await my(() => G.scenes.tarot.my.ph), 'ask');
    assert.ok(await press(p, 'Shuffle the cards')); await X.step(80, .05); assert.equal(await my(() => G.scenes.tarot.my.ph), 'pick'); assert.equal(await my(() => G.scenes.tarot.my.fan.length), 9);
    for (let i = 0; i < 3; i++) { assert.ok(await press(p, 'Draw a card'), 'card ' + i); await X.step(20, .05); } assert.equal(await my(() => G.scenes.tarot.my.ph), 'turn');
    const said = []; for (let i = 0; i < 3; i++) { assert.ok(await press(p, 'Turn a card over'), 'turn ' + i); said.push(await my(() => document.querySelector('#tarottui .sr').textContent)); await X.step(20, .05); } assert.deepEqual(said.slice(0, 2), ['The Sun.', 'The Star.']); assert.match(said[2], /Magician/);
    await X.step(80, .05); assert.ok(await my(() => { const e = document.querySelector('#tarottui .sheet'); return !e.hidden && /The Sun, the Star, the Magician/.test(e.textContent) && /Keepsake found: the three cards/.test(e.textContent); }), 'the keepsake');
    assert.ok(await press(p, 'Read again')); await X.step(4, .05); assert.equal(await my(() => G.scenes.tarot.my.ph), 'ask'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
