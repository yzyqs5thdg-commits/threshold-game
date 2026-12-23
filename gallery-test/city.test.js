/* The map: the city paints itself in, every place on it can be walked to by tapping it, the sliders change it, and it can be looked about in with a finger, a wheel and the keys. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js'), T = { timeout: 170000 };
const D = 'G.scenes.map.debug';
test('it is painted in, goes round the year and through the day, and nothing hides a place', T, async () => {
  const X = await open({ size: [1280, 800], still: true }), p = X.page;
  try {
    await p.evaluate(() => G.begin()); await X.step(4); assert.ok(await p.evaluate(D + '.painting[0] > 40'), 'a house at a time'); let n = 0; while (!(await p.evaluate(D + '.ready')) && n++ < 90) await X.step(6); assert.ok(n < 90, 'finished');
    assert.equal(await p.evaluate(D + '.season'), 1); for (const [i, want] of [[2, 3], [1, 2], [3, 0], [0, 1]]) { await p.click(`#mapsky button[data-y="${i}"]`); for (let k = 0; k < 60 && (await p.evaluate(D + '.season')) !== want; k++) await X.step(5); assert.equal(await p.evaluate(D + '.season'), want, 'season ' + i); assert.equal(await p.evaluate(() => G.season), i); }
    const mean = () => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d'); g.drawImage(G.cv, 0, 0, 64, 40); const d = g.getImageData(0, 0, 64, 40).data; let r = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i] + d[i + 1]; b += d[i + 2]; } return [r / 5120, b / 2560]; });
    const noon = await mean(); await p.fill('#mapday', '1'); await X.step(40); const dusk = await mean(); assert.ok(dusk[0] < noon[0] - 15, `evening is darker: ${noon} ${dusk}`); await p.fill('#mapday', '0.5'); await X.step(30);
    /* each place answers to the middle of itself */
    const lost = await p.evaluate(() => { const m = G.scenes.map.debug; return m.HERO.filter(h => { const a = m.placeAt(h.x, h.by - h.h * .4); return a !== h && !(h.id === 'garden' && a.id === 'lake'); }).map(h => h.id); }); assert.deepEqual(lost, []);
    /* every scene there is a way to; every way leads somewhere */
    assert.deepEqual(await p.evaluate(() => G.scenes.map.debug.PLACES.filter(q => !G.scenes[q.id]).map(q => q.id)), []); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('tapping walks there: by the steps, by boat, and back again', T, async () => {
  const X = await open({ size: [390, 844], still: true, touch: true }), p = X.page;
  try {
    await p.evaluate(() => { G.begin(); G.scenes.map.debug.finish(); }); await X.step(3);
    /* all routes join up, stay in the city, and only the boat goes on the water */
    const bad = await p.evaluate(() => { const m = G.scenes.map.debug, out = []; for (const a of m.HERO) for (const b of m.HERO) { const r = m.route(a.id, b.id); if (r.some(q => !(q[0] >= 0 && q[0] <= 3500 && q[1] > 700 && q[1] < 2290)) || r.some(q => q[1] > 1740 && !q[2])) out.push(a.id + '>' + b.id); } return out; }); assert.deepEqual(bad, []);
    const go = async (id, scene) => { await p.evaluate(id => { const m = G.scenes.map.debug, h = m.HERO.find(q => q.id === id); m.look(h.x, h.by - 100, .5); }, id); await X.step(2); const [x, y] = await p.evaluate(id => G.scenes.map.debug.project(id), id); await p.touchscreen.tap(x, y); await X.step(2); assert.equal(await p.evaluate(D + '.trip && ' + D + '.trip.id'), id, 'off to ' + id); let k = 0; while (k++ < 60 && (await p.evaluate(() => location.hash)) === '#map') await X.step(4); assert.equal(await p.evaluate(() => location.hash), '#' + scene); await X.step(40); assert.equal(await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('jana-seen')).includes(G.scenes.map.debug.cur); } catch (e) { return false; } }), true, 'a star for it'); await p.evaluate(() => G.go('map')); k = 0; while (k++ < 60 && (await p.evaluate(() => location.hash)) !== '#map') await X.step(4); await X.step(40); assert.equal(await p.evaluate(D + '.cur'), id); };
    await go('vinyl', 'vinyl'); await go('dream', 'dream'); await go('garden', 'park'); await go('kitchen', 'maggi'); await go('jail', 'jail');
    const boat = await p.evaluate(() => { const m = G.scenes.map.debug; m.travel('mexico'); let wet = 0, z = 0; for (let i = 0; i < 90 && m.trip && !m.trip.wait; i++) { window.__step(1, .05); } return m.trip && m.trip.id; }); assert.equal(boat, 'mexico'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('looking about: drag, wheel, keys, the buttons for a keyboard, and the things that only want poking', T, async () => {
  const X = await open({ size: [1000, 640], still: true }), p = X.page, cam = () => p.evaluate(() => { const c = G.scenes.map.debug.to; return [c.x, c.y, c.z]; });
  try {
    await p.evaluate(() => { G.begin(); G.scenes.map.debug.finish(); }); await X.step(3); const a = await cam(); await p.mouse.move(500, 300); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -400); await X.step(20); const b = await cam(); assert.ok(b[2] > a[2] * 1.2, 'closer');
    await p.mouse.down(); await p.mouse.move(400, 260, { steps: 5 }); await p.mouse.up(); await X.step(10); const c = await cam(); assert.ok(c[0] > b[0] + 60, 'dragged'); assert.equal(await p.evaluate(D + '.trip'), null, 'a drag is not a tap'); await p.keyboard.press('ArrowLeft'); assert.ok((await cam())[0] < c[0]);
    await X.step(8); for (let i = 0; i < 40 && (await p.evaluate(D + '.painting[2]')) !== 0; i++) await X.step(3); assert.equal(await p.evaluate(D + '.painting[2]'), 0, 'painted finer once she is close');
    assert.equal(await p.evaluate(() => { const m = G.scenes.map.debug; return m.poke(1175, 260) && m.me.bird.pop > 0 && m.poke(2340, 2150) && m.me.whale.pop > 0; }), true); const j = await p.evaluate(D + '.me.dream.joke'); assert.ok(await p.evaluate(() => { const m = G.scenes.map.debug, h = m.HERO.find(q => q.id === 'dream'); return m.poke(h.x + 345, h.by - 30); })); assert.equal(await p.evaluate(D + '.me.dream.joke'), j + 1, 'a new sign on the lawn'); await X.step(10);
    assert.equal(await p.evaluate(() => document.querySelectorAll('#places button').length), await p.evaluate(D + '.HERO.length')); await p.focus('#places button[data-id=bar]'); await p.keyboard.press('Enter'); assert.equal(await p.evaluate(D + '.trip.id'), 'bar'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('without movement it is all there at once, and going somewhere takes no time', T, async () => {
  const X = await open({ size: [800, 500], still: true, calm: true }), p = X.page;
  try { await p.evaluate(() => G.begin()); let n = 0; while (!(await p.evaluate(D + '.ready')) && n++ < 60) await X.step(6); await p.evaluate(D + ".travel('globes')"); await X.step(6); assert.ok(await X.until(() => { window.__step(1, .05); return location.hash === '#globes'; }, null, 12000)); assert.deepEqual(X.errors, []); } finally { await X.close(); }
});
