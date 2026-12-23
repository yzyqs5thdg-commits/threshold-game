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

test('Maggi night: bowls are filled by dragging, tapping and keys, a wrong one does not count, and eight make the keepsake', { timeout: 240000 }, async () => {
  const X = await open({ scene: 'kitchen', size: [700, 440], still: true }), p = X.page, my = (f, a) => p.evaluate(f, a);
  const at = id => my(id => { const m = G.scenes.kitchen.my, c = id === 'bowl' ? { x: m.bowl.x, y: m.L.bowl + 30 } : m.L.cells.find(c => c.id === id); return [G.W / 2 + c.x * m.s, G.H / 2 + c.y * m.s]; }, id), bowl = () => my(() => { const b = G.scenes.kitchen.my.bowl; return { base: b.base, done: b.done, wrong: b.wrong, tops: b.tops }; }), served = () => my(() => G.scenes.kitchen.my.served);
  try {
    await p.evaluate(() => { G.begin(); G.arrive.set = () => {}; }); await X.step(5, .05); assert.ok(await press(p, 'Start cooking')); await X.step(100, .05);
    /* the first order is always a plain one: drag the ladle over */
    const a = await at('regular'); let b = await at('bowl'); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); await X.step(2, .05); b = await at('bowl'); await p.mouse.move(...b); await p.mouse.up(); assert.equal((await bowl()).done, true, 'dragged'); await X.step(30, .05); assert.equal(await served(), 1);
    /* the second is spicy: a tap on the wrong pot does not count, and the order stays */
    await X.step(60, .05); await p.mouse.click(...await at('regular')); await X.step(10, .05); assert.equal((await bowl()).wrong, true, 'tapped, and wrong'); await X.step(60, .05); assert.equal(await served(), 1); assert.equal(await my(() => G.scenes.kitchen.my.order.base), 'spicy');
    for (let n = 1; n < 8; n++) { assert.equal(await served(), n); await X.step(10, .05); const keys = await my(() => { const o = G.scenes.kitchen.my.order, l = ['regular', 'spicy', 'scallion', 'cheese', 'cream', 'chilli'], k = [l.indexOf(o.base) + 1]; for (const t in o.tops) for (let i = 0; i < o.tops[t]; i++) k.push(l.indexOf(t) + 1); return k; }); for (const k of keys) { await p.keyboard.press(String(k)); await X.step(8, .05); } await X.step(40, .05); }
    assert.equal(await served(), 8); assert.ok(await my(() => { const e = document.querySelector('#kitchentui .sheet'); return !e.hidden && /Keepsake found: the recipe card/.test(e.textContent); }), 'the keepsake'); assert.ok(await press(p, 'Make one for us')); await X.step(60, .05); assert.equal(await my(() => G.scene), 'maggi'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
