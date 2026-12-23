/* The rooms that are painted by hand on the shared stage (stage.js): each is played from the first tap to its keepsake, with real taps on the picture. */
const { test } = require('node:test'), assert = require('node:assert'), { open } = require('./harness');
const T = { timeout: 170000 };
const play = async (scene, f, opts) => {
  const X = await open({ scene, size: [1000, 640], still: true }), p = X.page;
  const at = (x, y) => p.evaluate(([s, x, y]) => G.scenes[s].debug.V.px(x, y), [scene, x, y]), tap = async (x, y) => { await p.mouse.click(...await at(x, y)); }, d = (f, a) => p.evaluate(f, a), step = n => X.step(n, .05);
  try { await d(o => { G.begin(); G.arrive.set = () => {}; if (o) { const s = G.scenes[o.id]; s.leave(); s.enter(o.opts); } }, opts ? { id: scene, opts } : null); await step(6); await f({ X, p, d, tap, step }); assert.deepEqual(X.errors, [], 'no script errors'); } finally { await X.close(); }
};

test('the jail: a face, the mugshot, six pairs, and out', T, () => play('jail', async ({ p, d, tap, step }) => {
  await p.click('[data-face=side]'); await tap(-292, 280); await step(50); assert.ok(await d(() => !!G.scenes.jail.debug.T.mug), 'the camera takes the photograph'); assert.ok(await p.isVisible('#jlgrid'), 'the bars shut and the cards are dealt');
  await tap(252, 220); await step(2); assert.equal(await d(() => G.scenes.jail.debug.T.water), 2, 'the cooler gives a peek'); await step(40); await tap(318, 260); assert.ok(await d(() => G.scenes.jail.debug.T.awake > 0), 'the guard can be woken');
  for (let i = 0; i < 6; i++) { const [a, b] = await d(() => { const c = G.scenes.jail.debug.T.cards, a = c.findIndex(q => !q.done), b = c.findIndex(q => !q.done && q.k === c[a].k && q.side !== c[a].side); return [a, b]; }); await p.click(`#jlgrid button:nth-child(${a + 1})`); await p.click(`#jlgrid button:nth-child(${b + 1})`); await step(3); }
  await step(90); assert.ok(await p.isVisible('#jlend'), 'free to go');
}, { arrested: true }));

test('the assembly: eight resolutions, voted on the desk, each picture hung', T, () => play('un', async ({ p, d, tap, step }) => {
  for (let i = 0; i < 8; i++) { await tap([-98, 0, 98][i % 3], 318); await step(64); const v = await p.isVisible('#uview'); assert.equal(v, i < 7, 'picture ' + (i + 1)); if (v) await p.click('#uclose'); await step(2); }
  assert.ok(await p.isVisible('#uend'), 'adopted unanimously'); await p.click('#ustay'); await tap(-240, -196); assert.ok(await p.isVisible('#uview'), 'a picture on the wall opens again'); await d(() => document.getElementById('uclose').click());
}));

test('table for two: eleven courses, then the window, the flowers and the frames', T, () => play('table', async ({ p, tap, step }) => {
  for (let i = 0; i < 11; i++) { await step(34); await tap(0, 240); await step(50); assert.ok(await p.isVisible('#tbview'), 'course ' + (i + 1)); await p.click('#tbclose'); await step(2); }
  assert.ok(await p.isVisible('#tbend'), 'the menu is found'); await p.click('#tbstay'); for (const [x, y] of [[0, -240], [-300, 180], [-260, -250], [260, -250], [-346, -70], [346, -70]]) { await tap(x, y); assert.ok(await p.isVisible('#tbview'), `something opens at ${x}, ${y}`); await p.click('#tbclose'); }
}));

test('the photo booth: a strip acted out again, then four poses of our own and the strip kept in the window', T, () => play('booth', async ({ p, d, step, tap }) => {
  const mode = () => d(() => G.scenes.booth.debug.mode), mid = q => [q.cx || q.x + q.w / 2, q.y + q.h / 2]; await tap(...mid(await d(() => G.scenes.booth.debug.stripRect(4)))); await step(30); assert.equal(await mode(), 'play', 'the strip is acted out');
  await p.click('#pskip'); await step(2); assert.ok(await p.isVisible('#pview'), 'the real strip'); await p.click('#pclose'); assert.equal(await mode(), 'wall');
  await tap(...mid(await d(() => G.scenes.booth.debug.L.easel))); assert.ok(await p.isVisible('#pview'), 'the painting'); await p.click('#pclose');
  await tap(...mid(await d(() => G.scenes.booth.debug.L.door))); await step(30); assert.equal(await mode(), 'in', 'in through the curtain');
  for (let i = 0; i < 4; i++) { await p.click(`#pbody .chip:nth-child(${i * 2 + 2})`); await p.click('#psnap'); await step(46); } await step(60); assert.ok(await p.isVisible('#pout'), 'the strip is printed'); await p.click('#pback');
  await tap(...mid(await d(() => G.scenes.booth.debug.L.disp))); assert.ok(await p.isVisible('#pout'), 'and it is kept in the window');
}));
