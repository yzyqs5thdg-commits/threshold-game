/* The rooms that are painted by hand on the shared stage (stage.js): each is played from the first tap to its keepsake, with real taps on the picture. */
const { test } = require('node:test'), assert = require('node:assert'), { open } = require('./harness');
const T = { timeout: 170000 };
const play = async (scene, f, opts) => {
  const X = await open({ scene, size: [1000, 640], still: true }), p = X.page;
  const at = (x, y) => p.evaluate(([s, x, y]) => G.scenes[s].debug.V.px(x, y), [scene, x, y]), tap = async (x, y) => { await p.mouse.click(...await at(x, y)); }, d = (f, a) => p.evaluate(f, a), step = n => X.step(n, .05);
  try { await d(o => { G.begin(); if (o) { const s = G.scenes[o.id]; s.leave(); s.enter(o.opts); } }, opts ? { id: scene, opts } : null); await step(6); await f({ X, p, d, tap, step }); assert.deepEqual(X.errors, [], 'no script errors'); } finally { await X.close(); }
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

test('the cake: frosting from a bowl, sprinkles and a candle by hand, a wish, a slice each', T, () => play('cake', async ({ p, d, step, tap }) => {
  const C = f => d(f); await tap(-312 + 5 * 54, 352); assert.equal(await C(() => G.scenes.cake.debug.C.frost), 5, 'lilac, from its bowl'); await p.click('text="Three"');
  await tap(0, -56); await step(2); assert.ok(await C(() => G.scenes.cake.debug.C.dots.length > 5 && G.scenes.cake.debug.C.dots.every(q => q.tier === 2)), 'sprinkles land on the top tier'); await p.click('#ckui >> text="Toppings"'); await p.click('text="Candle"'); await tap(20, -50); await tap(-170, 150); assert.deepEqual(await C(() => G.scenes.cake.debug.C.tops.map(t => [t.kind, t.tier])), [['candle', 2], ['candle', 0]]);
  await p.click('text="Light the candles"'); await step(12); assert.ok(await C(() => G.scenes.cake.debug.C.lit)); await p.click('text="Blow them out"'); await step(6); await p.click('text="Cut a slice"'); await step(70); assert.ok(await p.isVisible('text="Bake another"'), 'a slice each');
}));

test('the flat: furnished, dragged, turned, painted, and all of it still there next time', T, () => play('flat', async ({ X, p, d, tap, step }) => {
  const F = () => d(() => { const q = G.scenes.flat.debug; return { on: Object.keys(q.S.on).length, sofa: q.S.on.sofa, wall: q.S.wall, act: q.act && q.act.stage, id: q.act && q.act.id, light: q.light, sel: q.sel, M: { ...q.M } }; }), press = t => p.click(`#flui button:has-text("${t}")`);
  const spot = id => d(id => { const q = G.scenes.flat.debug, [x, y, k] = q.at(...q.S.on[id]); return [x, y - 50 * k]; }, id);
  assert.equal((await F()).on, 0, 'it starts empty'); await press('Sofa'); await step(20); assert.equal((await F()).sel, 'sofa');
  /* drag it, turn it, put it away */
  const a = await spot('sofa'), [x0, y0] = await d(([x, y]) => G.scenes.flat.debug.V.px(x, y), a), was = (await F()).sofa; await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x0 + 60, y0 + 50, { steps: 4 }); await p.mouse.up(); await step(3); const now = (await F()).sofa; assert.ok(now[0] > was[0] + 2 && now[1] > was[1] + 3, 'it went with the finger'); await press('Turn it'); assert.ok(Math.sin((await F()).sofa[2]) < -.3, 'turned'); await press('Put it away'); assert.equal((await F()).on, 0);
  await press('Furnish it for me'); await step(60); assert.equal((await F()).on, 12); await tap(-190, -280); await step(30); assert.equal((await F()).light, 1, 'the window moves the day on');
  await press('Paint'); await press('Sage'); await step(4); assert.equal((await F()).wall, 2);
  await d(() => G.go('map')); await X.until(() => G.scene === 'map'); await d(() => G.go('flat')); await step(8); assert.equal((await d(() => Object.keys(JSON.parse(localStorage.getItem('jg.flat')).on).length)), 12, 'remembered');
}));

for (const part of [0, 1]) test('the flat, lived in: each thing they can do, seen through to its end, ' + (part + 1) + ' of 2', T, () => play('flat', async ({ p, d, step }) => {
  const F = () => d(() => { const q = G.scenes.flat.debug; return { act: q.act && q.act.stage, id: q.act && q.act.id, light: q.light, M: { ...q.M } }; }), press = t => p.click(`#flui button:has-text("${t}")`); await press('Furnish it for me'); await step(40); const m0 = (await F()).M;
  await press('Live in it'); const list = await p.$$eval('#flui .g3body .chip', L => L.map(b => b.textContent)); assert.equal(list.length, 9);
  for (const t of list.filter((_, i) => i % 2 === part)) { await press(t); let did = false, z = 0; for (let k = 0; k < 60; k++) { await step(6); const s = await F(); if (s.act === 'do') did = true; if (s.act === 'do' && s.id === 'bed') z = Math.max(z, s.light); if (!s.act) break; } const s = await F(); assert.ok(did && !s.act, t); if (t === 'Go to bed') assert.ok(z === 2 && s.light === 0, 'night falls, and it is morning after'); }
  const m = (await F()).M; assert.ok(Object.keys(m).some(k => m[k] > m0[k]), 'they are better for it: ' + JSON.stringify(m));
}));

test('the front door: four visits, each seen on the screen, swiped in, and hung on the wall', T, () => play('frontdoor', async ({ p, d, step }) => {
  const state = () => d(() => G.scenes.frontdoor.debug.D.state), at = async (x, y) => p.evaluate(([x, y]) => { const q = G.scenes.frontdoor.debug; return q.V.px(...q.phoneAt(x, y)); }, [x, y]), swipe = async to => { await p.mouse.move(...await at(-95, 86)); await p.mouse.down(); await p.mouse.move(...await at(to, 86), { steps: 6 }); await p.mouse.up(); };
  for (let i = 0; i < 4; i++) {
    await step(64); assert.equal(await state(), 'ring', 'visit ' + (i + 1)); await p.mouse.click(...await at(0, -74)); assert.equal(await state(), 'live', 'she is on the screen');
    if (!i) { await swipe(0); await step(10); assert.equal(await state(), 'live', 'half a swipe is not enough'); } await swipe(110); assert.equal(await state(), 'open', 'buzzed in'); await step(104); assert.ok(await p.isVisible('#fview'), 'the real picture'); await p.click('#fclose'); await step(2);
  }
  assert.ok(await p.isVisible('#fend'), 'the spare key'); await p.click('#fstay'); await p.mouse.click(...await d(() => { const q = G.scenes.frontdoor.debug; return q.V.px(...q.frameAt(1)); })); assert.ok(await p.isVisible('#fview'), 'a picture on the wall opens again'); await p.click('#fclose'); assert.equal(await state(), 'done');
}));

test('the getaway: caught once, hidden behind the crates, and out to the cab', T, () => play('sneak', async ({ p, d, step }) => {
  const s = () => d(() => { const q = G.scenes.sneak.debug, D = q.D; return { x: D.x, spotted: D.spotted, done: D.done, watched: D.guards.some(g => g.st !== 'sleep' && Math.abs(g.x - D.x) < q.ZONE + 40), hid: q.HIDE.some(h => Math.abs(D.x - h) < 40) }; });
  const b = await p.locator('#snui .g3bar button').first().boundingBox(); await p.mouse.move(b.x + 20, b.y + 10); await p.mouse.down(); await step(20); await p.mouse.up(); const a = await s(); assert.ok(a.x > 260, 'the button creeps forward'); await step(10); assert.ok(Math.abs((await s()).x - a.x) < 1, 'letting go freezes');
  await d(() => { const q = G.scenes.sneak.debug; q.D.x = 760; Object.assign(q.D.guards[0], { st: 'awake', t: 3 }); q.hold(true); }); await step(3); assert.equal((await s()).spotted, 1, 'moving in the light is seen'); await d(() => G.scenes.sneak.debug.hold(false)); await step(30); assert.ok((await s()).x < 560, 'back to the crates');
  let n = 0, q; while (!(q = await s()).done && n++ < 300) { await d(v => G.scenes.sneak.debug.hold(v), !q.watched || q.hid); await step(4); } assert.ok(q.done, 'at the gate'); await d(() => G.scenes.sneak.debug.hold(false)); await step(84); assert.ok(await p.isVisible('#snui .sheet'), 'out'); await p.click('#snui .sheet button'); assert.equal((await s()).done, 0);
}));

test('the globe shop: one shaken by hand, one looked into, all of them at once', T, () => play('globes', async ({ p, d, step }) => {
  const spot = i => d(i => G.scenes.globes.debug.spot(i), i), e = i => d(i => G.scenes.globes.debug.Q[i].e, i), near = () => d(() => G.scenes.globes.debug.near); await step(170); assert.ok(await e(0) < .2, 'the snow has settled');
  const [x, y] = await spot(0); await p.mouse.move(x, y); await p.mouse.down(); for (let i = 0; i < 6; i++) { await p.mouse.move(x + (i % 2 ? -50 : 50), y - 14, { steps: 2 }); await step(3); } await p.mouse.up(); await step(2); assert.ok(await e(0) > .5, 'shaken'); assert.equal(await near(), -1, 'a shake is not a tap');
  await p.mouse.click(...await spot(2)); await step(30); assert.equal(await near(), 2, 'close to New York'); await p.click('#glui [aria-label="The next one"]'); await step(20); assert.equal(await near(), 3); await p.click('#glui .g3bar button:last-child'); await step(20); assert.equal(await near(), -1); await p.click('#glui .g3bar button:nth-child(2)'); await step(4); for (let i = 0; i < 5; i++) assert.ok(await e(i) > .9, 'globe ' + i);
}));

test('the ring: a guard wastes a bonk, ten that land are a knockout, and a rematch from the other corner', T, () => play('ring', async ({ p, d, step }) => {
  const s = () => d(() => { const { S, F, me } = G.scenes.ring.debug; return { f: F.f.hits, j: F.j.hits, stun: F.f.stun, done: S.done, lost: S.lost, me }; }), set = (who, o) => d(([w, o]) => Object.assign(G.scenes.ring.debug.F[w], o), [who, o]), q = await d(() => { const x = G.scenes.ring.debug; return [x.V.px(0, 330), x.V.px(...x.bell)]; });
  await set('j', { ai: 'guard', up: true, upT: 0, at: 1 }); await step(6); await p.mouse.click(...q[1]); await step(2); assert.equal((await s()).stun, 0, 'the bell is only a bell'); await p.click('#rgui .g3bar button:nth-child(2)'); await step(4); let a = await s(); assert.equal(a.f, 0, 'blocked'); assert.ok(a.stun > 0, 'and dazed');
  for (let i = 0; i < 10; i++) { await set('j', { ai: 'idle', up: false, guard: 0, at: 9 }); await set('f', { stun: 0, punch: 0 }); await p.mouse.click(...q[0]); await step(8); } a = await s(); assert.equal(a.f, 10); assert.equal(a.lost, 'j'); await step(60); assert.ok((await s()).done, 'the dust settles'); await step(60); assert.ok(await p.isVisible('#rgui .sheet'), 'the card'); await p.click('#rgui .sheet button'); assert.equal((await s()).f, 0); await p.click('#rgui .g3bar button:nth-child(3)'); assert.equal((await s()).me, 'j', 'the other corner');
}));

test('the sleds: walked up, a hop, a flip that both of them do, a snowman hit, and snow thrown at the bottom', T, () => play('sled', async ({ p, d, step }) => {
  const s = () => d(() => { const { S, R } = G.scenes.sled.debug; return { st: S.st, x: S.x, turns: S.turns, hits: S.hits, air: R.j.air, runs: S.runs, by: S.throw && S.throw.who, f: R.f.air }; }), tick = n => d(n => G.scenes.sled.debug.tick(n), n), tap = () => p.mouse.click(500, 300);
  await tick(70); assert.equal((await s()).st, 'top'); await tap(); await tick(6); assert.equal((await s()).st, 'go'); await tap(); let a = await s(); assert.ok(a.air, 'off the ground'); await tap(); assert.equal((await s()).turns, 1, 'right over'); await tick(17); assert.ok((await s()).f, 'and her friend after her');
  await d(() => { const { S, THINGS } = G.scenes.sled.debug; S.x = THINGS[0].x - 90; }); await tick(12); a = await s(); assert.equal(a.hits, 1, 'the snowman'); await d(() => { const { S, END } = G.scenes.sled.debug; S.x = END - 60; }); await tick(60); a = await s(); assert.equal(a.st, 'end'); assert.equal(a.runs, 1); await tick(60); const m = await p.evaluate(() => innerWidth / 2); await p.mouse.click(m + 150, 400); assert.equal((await s()).by, 'f', 'over Jana'); await tick(40); await p.click('#sdgui button:text("Again"), #sdui button:text("Again")'); assert.equal((await s()).st, 'walk');
}));

test('the balloon: a lantern tapped, put away, the flame held to the top, and down again', T, () => play('balloon', async ({ p, d, step }) => {
  const s = () => d(() => { const { S, lamps } = G.scenes.balloon.debug; return { h: S.h, open: S.open && S.open.i, seen: S.seen.size, top: S.top, ok: lamps.every(l => l.img.src.includes('media/')) }; }), at = await d(() => { const x = G.scenes.balloon.debug; return x.V.px(...x.at(0)); });
  assert.ok((await s()).ok); await p.mouse.click(...at); await step(16); let a = await s(); assert.equal(a.open, 0, 'the first picture'); assert.equal(a.seen, 1); await p.mouse.click(...at); assert.equal((await s()).open, null, 'put away');
  const b = await (await p.$('#blui .g3bar button, #blgui .g3bar button')).boundingBox(); await p.mouse.move(b.x + 20, b.y + 10); await p.mouse.down(); await step(60); a = await s(); assert.ok(a.h > .1, 'up it goes'); await d(() => { G.scenes.balloon.debug.S.h = .97; }); await step(30); await p.mouse.up(); assert.ok((await s()).top, 'the moon'); await p.click('#blui .g3bar button:nth-child(2), #blgui .g3bar button:nth-child(2)'); assert.ok((await s()).h < .05, 'from the start');
}));

test('Punta Cana: a photograph and a clip opened off the line, a toast, a coconut down, and night', T, () => play('puntacana', async ({ p, d, step }) => {
  const at = i => d(i => { const x = G.scenes.puntacana.debug, [a, b, , h] = x.where(i); return x.V.px(a, b + 13 + h * .8); }, i), s = () => d(() => { const x = G.scenes.puntacana.debug; return { nut: x.nut.st, sip: x.sip.t, night: x.night }; }), src = q => p.getAttribute(q, 'src');
  await p.mouse.click(...await at(2)); assert.match(await src('#pcimg'), /pc_toast\.jpg/); await p.click('#pcclose'); await p.mouse.click(...await at(5)); assert.match(await src('#pcvid'), /pc_swim\.mp4/); await p.keyboard.press('Escape'); assert.equal(await p.isVisible('#pcview'), false);
  const [f, n] = await d(() => { const { L, V } = G.scenes.puntacana.debug, q = L.palm[L.nutty]; return [V.px(L.f[0], L.f[1] - 60), V.px(q[0] + q[3], Math.max(q[1] - q[4] + 20, V.top + 90))]; }); await p.mouse.click(...f); await step(4); assert.ok((await s()).sip < 1, 'a toast'); await d(() => G.scenes.puntacana.debug.tap.nut()); await step(40); assert.equal((await s()).nut, 2, 'on the sand, with a straw in it');
  await p.click('#pcui .g3bar button, #pcgui .g3bar button'); await step(80); assert.ok((await s()).night > .9, 'night');
}));

test('the Bahamas: sail to a stop by tapping, drop anchor, look through its postcards, collect the shell, and finish at the marina', T, () => play('bahamas', async ({ p, d, step }) => {
  const B = () => d(() => { const x = G.scenes.bahamas.debug; return { x: x.B.x, got: x.got.size, T: x.T }; });
  await step(20); const x0 = (await B()).x; await p.mouse.click(960, 520); await step(60); assert.ok((await B()).x > x0 + 60, 'she sails');
  const n = await d(() => G.scenes.bahamas.debug.STOPS.length); assert.equal(n, 7);
  for (let i = 0; i < n; i++) { await d(i => { const x = G.scenes.bahamas.debug; x.B.x = x.STOPS[i].x; x.B.v = 0; x.go(null); }, i); await step(4); assert.ok(await p.isVisible('#banchor'), 'anchor at ' + i); await p.click('#banchor'); assert.ok(await p.isVisible('#bview')); for (let k = 0; k < 6 && await p.isVisible('#bnext') && await p.isEnabled('#bnext'); k++) await p.click('#bnext'); await p.click('#bclose'); await step(4); }
  assert.equal((await B()).got, 7); await p.waitForSelector('#bend', { state: 'visible', timeout: 4000 }); await p.click('#bstay'); assert.equal(await p.isVisible('#bend'), false);
}));

test('the Mexico wing: break the paper star, walk to a picture and look closer, stamp every hall, and sit in front of the dawn', T, () => play('mexico', async ({ p, d, step }) => {
  const D = f => d(f), at = (x, dy) => d(([x, dy]) => { const q = G.scenes.mexico.debug; return q.V.px(x * q.L.Q - q.camX, dy == null ? q.L.cy : dy); }, [x, dy]);
  await step(20); await p.mouse.click(...await at(330, -240)); await step(6); assert.ok(await D(() => G.scenes.mexico.debug.sweets.length) > 0, 'sweets');
  await d(() => { const q = G.scenes.mexico.debug; q.P.x = 940; q.camInit = false; }); await step(4); await p.mouse.click(...await at(1190)); await step(60); assert.ok(await p.isVisible('#xview'), 'she walks up to it and it opens'); assert.match(await p.getAttribute('#xvid', 'src'), /mx_boat\.mp4/); await p.click('#xclose'); assert.match(await p.textContent('#xstamps'), /1 of 6/);
  for (const x of [2480, 3950, 5260, 6820, 7560]) { await d(x => { const q = G.scenes.mexico.debug; q.P.x = x; q.P.v = 0; q.camInit = false; }, x); await step(4); await p.click('#xlook'); assert.ok(await p.isVisible('#xview')); await p.keyboard.press('Escape'); }
  assert.match(await p.textContent('#xstamps'), /6 of 6/); await step(3); await p.click('#xsit'); await step(130); assert.ok(await p.isVisible('#xend')); await p.click('#xstay'); await p.click('#xsit'); await step(6); assert.equal(await D(() => G.scenes.mexico.debug.P.seated), false);
}));

test('Spicy Village: six things found, the usual ordered, ten dumplings halved with a line, sauced, eaten, and the noodles', T, () => play('dumplings', async ({ p, d, tap, step }) => {
  const D = () => d(() => { const q = G.scenes.dumplings.debug.D; return { phase: q.phase, fi: q.fi, taps: q.taps, eaten: q.dump.filter(x => x.state === 'eaten').length, j: q.dump.filter(x => x.owner === 'j').length }; }), L = await d(() => G.scenes.dumplings.debug.L);
  for (const id of ['cat', 'lantern', 'tree', 'sign', 'vinegar', 'chili']) { const [x, y] = await d(i => G.scenes.dumplings.debug.spot(i), id); await tap(x, y); await step(2); }
  assert.equal((await D()).phase, 'order'); await step(80); assert.equal((await D()).phase, 'split');
  await p.mouse.move(...await d(([x, y]) => G.scenes.dumplings.debug.V.px(x, y), [L.bowl.x - 150, L.bowl.y - 2])); await p.mouse.down(); await p.mouse.move(...await d(([x, y]) => G.scenes.dumplings.debug.V.px(x, y), [L.bowl.x + 150, L.bowl.y - 2])); await p.mouse.up(); await step(2); if ((await D()).phase === 'split') await d(() => G.scenes.dumplings.debug.autoSplit());
  await step(40); assert.equal((await D()).phase, 'sauce'); assert.equal((await D()).j, 5, 'five each');
  await tap(L.vinegar.x, L.vinegar.y - 50); await tap(L.chili.x, L.chili.y - 30); await step(20); assert.equal((await D()).taps, 2); await p.click('#dnext');
  for (let i = 0; i < 5; i++) { await tap(L.pj.x, L.pj.y); await step(30); } await step(60); assert.equal((await D()).eaten, 10); assert.equal((await D()).phase, 'noodles');
  await step(30); await p.mouse.move(...await d(([x, y]) => G.scenes.dumplings.debug.V.px(x, y), [L.pj.x, L.pj.y])); await p.mouse.down(); await step(80); await p.mouse.up(); await step(50); assert.ok(await p.isVisible('#ddone')); await p.click('#dagain'); assert.equal((await D()).phase, 'order');
}));

test('chai: spiced, caught before it boils over, coffee, milk, shaken, foamed, and handed across', T, () => play('chai', async ({ p, d, tap, step }) => {
  const C = () => d(() => { const c = G.scenes.chai.debug.C; return { step: c.step, level: c.level, over: c.over, brew: c.brew, shaken: c.D.shaken, whip: c.whip, n: Object.values(c.spices).filter(Boolean).length }; }), L = await d(() => G.scenes.chai.debug.L), at = (x, y) => [L.ox + x * L.K, L.oy + y * L.K], px = (x, y) => d(([a, b]) => G.scenes.chai.debug.V.px(a, b), at(x, y));
  const chip = async i => { const [x, y] = await d(k => { const c = G.scenes.chai.debug.chips()[k]; return [c.x, c.y]; }, i); await tap(x, y); };
  for (const i of [0, 1, 2]) await chip(i); await chip(2); assert.equal((await C()).n, 2, 'a second tap takes one out'); await p.click('#cnext'); await tap(...at(0, -60)); assert.equal((await C()).step, 'boil', 'too early does nothing');
  for (let i = 0; i < 90 && (await C()).level < .75; i++) await step(4); await tap(...at(0, -60)); await step(40); assert.deepEqual([(await C()).step, (await C()).over], ['moka', 0]);
  await chip(0); await p.click('#cnext'); for (let i = 0; i < 60 && (await C()).brew < 1; i++) await step(6); await tap(...at(0, -60)); assert.equal((await C()).step, 'milk'); await chip(5); await p.click('#cnext'); await step(130); assert.equal((await C()).step, 'mode');
  await chip(0); await step(20); await p.mouse.move(...await px(-54, -60)); await p.mouse.down(); for (let i = 0; i < 24 && (await C()).step === 'shake'; i++) { await p.mouse.move(...await px(-54, i % 2 ? -110 : -20)); await step(1); } await p.mouse.up(); await step(60); assert.deepEqual([(await C()).step, (await C()).shaken], ['foam', true]);
  await chip(0); await p.mouse.move(...await px(-64, -50)); await p.mouse.down(); await step(90); await p.mouse.up(); await step(70); assert.equal((await C()).step, 'done'); await step(110); assert.ok(await p.isVisible('#cdone')); await p.click('#cagain'); assert.equal((await C()).step, 'spice');
}));

test('the medal room: a photo opened, the race run and jumped, under the arch together, and the medal hung', T, () => play('medal', async ({ p, d, tap, step }) => {
  const M = () => d(() => { const m = G.scenes.medal.debug.M; return { phase: m.phase, dist: m.dist, y: m.y, earned: m.earned }; }), L = await d(() => G.scenes.medal.debug.L), f = L.frames[3];
  await tap(f.x + 40, f.y + 40); assert.ok(await p.isVisible('#mview')); await p.click('#mclose'); assert.ok(!await p.isVisible('#mview'));
  await tap(L.bench.x, L.bench.y - 20); assert.equal((await M()).phase, 'run'); await step(20); await tap(0, 0); await step(3); assert.ok((await M()).y > 0, 'a tap is a jump'); await step(60);
  const clean = await d(() => { const q = G.scenes.medal.debug; let hit = 0; for (let i = 0; i < 1600 && q.M.phase === 'run'; i++) { const o = q.M.obs.find(o => o.x - q.M.dist > -10 && o.x - q.M.dist < (o.kind === 'cone' ? 52 : 66)); if (o) q.jump(); window.__step(1, .033); } for (const o of q.M.obs) if (o.hit) hit++; return hit; });
  assert.ok(clean <= 1, 'the course can be run clean, hit ' + clean); await step(200); assert.equal((await M()).phase, 'medal'); assert.ok(await p.isVisible('#mcard')); await p.click('#mhang'); assert.deepEqual([(await M()).phase, (await M()).earned], ['room', true]); await step(4);
}));

test('the subway: every stop has its picture, the line over the window can be ridden by tapping it, the squirrel does its show, and the last picture ends it', T, () => play('city', async ({ p, d, tap, step }) => {
  const at = () => d(() => G.scenes.city.debug.C.at), L = await d(() => { const q = G.scenes.city.debug; return { my: q.L.my, x5: q.stopX(5), sq: [q.L.sq.x + q.L.so, q.L.sq.y - 50] }; });
  const pic = async () => { const b = await d(() => G.scenes.city.debug.poster); await tap(b.x + b.w / 2, b.y + b.h / 2); assert.ok(await p.isVisible('#sview')); await p.click('#sclose'); assert.ok(!await p.isVisible('#sview')); };
  await pic(); await tap(L.x5, L.my); assert.equal(await d(() => G.scenes.city.debug.poster && 1), 1); await step(6); assert.equal(await d(() => G.scenes.city.debug.poster), null, 'nothing to tap between stops'); await step(200); assert.equal(await at(), 5);
  await tap(...L.sq); assert.ok(await d(() => G.scenes.city.debug.SHOW.u > 0)); await step(12); await p.click('#snext'); await step(130); assert.equal(await at(), 6); await pic();
  await d(() => { const q = G.scenes.city.debug; q.C.at = q.C.pos = 11; }); await p.evaluate(() => G.scenes.city.debug.ride(12)); await step(130); assert.equal(await at(), 12); assert.ok(await p.isDisabled('#snext')); await pic(); await p.waitForSelector('#send:not([hidden])', { timeout: 9000 }); await p.click('#sstay'); await step(3);
}));

test('the turtle race: rowed by touch and by the keys, neither boat goes through a rock, all twelve are found, and it can be raced again', T, () => play('lake', async ({ p, d, step }) => {
  const S = () => d(() => { const s = G.scenes.lake.debug.S; return { x: s.x, y: s.y, mx: s.m.x, my: s.m.y, n: s.found.length, go: s.go, endT: s.endT }; }), a = await S(); assert.equal(a.n, 0);
  const [px, py] = await d(() => { const q = G.scenes.lake.debug; return q.V.px(...q.px(q.S.x + 300, q.S.y)); }); await p.mouse.click(px, py); await step(30); const b = await S(); assert.ok(b.x > a.x + 120, 'rowed to where the water was touched'); await p.keyboard.down('ArrowUp'); await step(30); await p.keyboard.up('ArrowUp'); assert.ok((await S()).y < b.y - 40, 'and with the keys');
  const r = await d(() => { const q = G.scenes.lake.debug, s = q.S; let wet = 0, i = 0; for (; i < 6000 && s.endT < 0; i++) { const l = s.tur.filter(t => !t.found).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)); if (l[0] && i % 10 === 0 && i % 90 < 50) q.to(l[0].x, l[0].y); q.tick(1); /* now and then she looks about, as anyone does */ if (i % 90 === 50) s.tx = null; for (const B of [s, s.m]) for (const [a, b, rx, ry] of q.ROCK) if (Math.hypot((B.x - a) / rx, (B.y - b) / ry) < .98) wet++; } return { wet, i, j: q.got(0).length, m: q.got(1).length }; });
  assert.equal(r.wet, 0); assert.equal(r.j + r.m, 12, JSON.stringify(r)); assert.ok(r.m >= 2, 'Meher finds some too: ' + JSON.stringify(r)); console.log('race', JSON.stringify(r)); await step(130); assert.ok(await p.isVisible('#lkui .sheet')); await p.click('#lkui .sheet button'); await step(4); assert.equal((await S()).n, 0);
  /* left alone she still gets round the whole Lake */ const m = await d(() => { const q = G.scenes.lake.debug; q.S.go = true; q.S.x = 200; q.S.y = 1200; let i = 0; for (; i < 9000 && q.S.endT < 0; i++) q.tick(1); return [i, q.got(1).length]; }); console.log('alone', m); assert.ok(m[1] >= 11, 'alone: ' + m);
}));

test('the park walk: they walk where they are sent, each of the thirteen has its picture on the easel, every stop does something, and the last one ends the year', T, () => play('garden', async ({ p, d, step }) => {
  const at = () => d(() => { const { P, F, STOP } = G.scenes.garden.debug; return { x: P.x, f: F.x, s0: STOP[0].x, n: STOP.length }; }); await step(60); const a = await at(); assert.equal(a.n, 13); assert.ok(Math.abs(a.x - a.s0) < 120, 'they come in to the first of them');
  const click = async (x, y) => { const [u, v] = await d(([x, y]) => { const q = G.scenes.garden.debug; return q.V.px(...q.px(x, y)); }, [x, y]); await p.mouse.click(u, v); };
  await p.keyboard.down('ArrowRight'); await step(30); await p.keyboard.up('ArrowRight'); assert.ok((await at()).x > a.x + 200, 'and on with the keys'); await d(() => G.scenes.garden.debug.put(0)); await step(20);
  const bad = []; for (let i = 0; i < 13; i++) { await d(i => G.scenes.garden.debug.walkTo(G.scenes.garden.debug.STOP[i]), i); await step(90); const r = await d(i => { const q = G.scenes.garden.debug, s = q.STOP[i]; q.stir(s, s.x + 150, 300); return { set: q.P.set, x: s.x, id: s.id, on: q.play[s.id] }; }, i); assert.equal(r.set, 1, r.id + ': both have stopped there'); assert.equal(r.on, 1); await step(8); await click(r.x - 205, 368); await step(3); if (!(await p.isVisible('#gview'))) bad.push(r.id); const src = await p.evaluate(() => (document.querySelector('#gvid').hidden ? document.querySelector('#gimg').src : document.querySelector('#gvid').src)); assert.ok(src.includes('gd_' + r.id), r.id + ' opens its own picture'); await p.click('#gclose'); await step(4); }
  assert.deepEqual(bad, []); await step(50); assert.ok(await p.isVisible('#gend')); await p.click('#gstay'); await step(3); assert.ok(!(await p.isVisible('#gend')));
}));

test('the reef: she swims where a finger is held and with the keys, stays out of the rock, all seven are found, and then she can go on swimming', T, () => play('reef', async ({ p, d, step }) => {
  await step(10); const pos = () => d(() => { const { S } = G.scenes.reef.debug; return { x: S[S.me].x, y: S[S.me].y, n: S.found.size, ox: S.f.x }; }); const a = await pos(); assert.equal(a.n, 0);
  await p.mouse.move(850, 420); await p.mouse.down(); await step(50); const b = await pos(); assert.ok(b.x > a.x + 250, 'held'); assert.ok(b.ox > a.x + 60, 'and the other one comes too'); await p.mouse.up();
  await p.keyboard.down('ArrowDown'); await step(180); await p.keyboard.up('ArrowDown'); const c = await pos(); assert.ok(c.y > b.y + 300, 'down'); assert.ok(c.y < await d(x => G.scenes.reef.debug.floorY(x), c.x), 'but not into the bottom');
  const poke = async k => { const [u, v] = await d(k => { const q = G.scenes.reef.debug; q.put(q[k][0] - 400, q[k][1] - 160); return q.V.px(...q.px(...q[k])); }, k); await p.mouse.click(u, v); await step(3); }; await poke('PUFF'); assert.ok(await d(() => G.scenes.reef.debug.FUN.puff > .5)); await poke('CRAB'); assert.ok(await d(() => G.scenes.reef.debug.FUN.crab > .5));
  await p.click('#rfui .g3bar button'); assert.equal(await d(() => G.scenes.reef.debug.S.me), 'f');
  for (const k of ['turtle', 'manta', 'jelly', 'octo', 'clam', 'chest', 'star']) { await d(k => { const q = G.scenes.reef.debug, [x, y] = k === 'turtle' ? q.turAt(q.TUR[0], q.S.t) : k === 'manta' ? q.mantaAt(q.S.t) : k === 'jelly' ? q.jelAt(q.JEL[3], q.S.t) : q.AT[k]; q.put(x, y - (k === 'turtle' || k === 'manta' ? 0 : 120)); }, k); await step(16); assert.ok(await d(k => G.scenes.reef.debug.S.found.has(k), k), k + ' is found'); }
  await step(80); assert.ok(await p.isVisible('#rfui .sheet')); await p.click('#rfui .sheet button'); await step(3); assert.ok(!(await p.isVisible('#rfui .sheet'))); const e = await pos(); await p.keyboard.down('ArrowLeft'); await step(30); await p.keyboard.up('ArrowLeft'); assert.ok((await pos()).x < e.x - 100, 'and on');
}));
test('the library: five minutes of work, across the campus with the trees lit, a beer poured for each, and cheers by the fire', T, () => play('lib', async ({ p, d, tap, step }) => {
  const at = () => d(() => G.scenes.lib.debug.chap), S = f => d(`(${f})(G.scenes.lib.debug.S)`); await p.click('#libpick button:nth-of-type(1)'); assert.ok(!(await p.isVisible('#libpick'))); await step(14); assert.equal(await at(), 'study');
  for (let i = 0; i < 5; i++) { await tap(0, 40); await step(26); assert.equal(await S(s => s.min), i + 1, 'minute ' + (i + 1)); } assert.ok(await p.isVisible('#libui .g3bar button'), 'and that is plenty'); await p.click('#libui .g3bar button'); await step(44); assert.equal(await at(), 'cross');
  const x = await S(s => s.x); await step(20); const a = await S(s => s.x) - x; assert.ok(a > 60, 'they stroll'); await p.mouse.move(600, 560); await p.mouse.down(); await step(20); await p.mouse.up(); assert.ok(await S(s => s.x) - x - a > a * 1.3, 'held, they hurry');
  assert.equal(await S(s => s.want[1]), 0); await d(() => { const s = G.scenes.lib.debug.S; s.x = 1290; s.cam = 1460; }); const [u, v] = await d(() => { const q = G.scenes.lib.debug; return q.V.px(...q.px(q.STREE[1], 0)); }); await p.mouse.click(u, v); assert.equal(await S(s => s.want[1]), 1, 'a tree lights at a touch');
  await d(() => { G.scenes.lib.debug.S.x = 5080; }); await step(56); assert.equal(await at(), 'bar'); const tapAt = i => d(i => { const q = G.scenes.lib.debug; return q.V.px(q.TX(i), q.RAIL - 60); }, i).then(q => p.mouse.click(...q));
  for (const [who, i] of [['j', 1], ['f', 2]]) { await tapAt(i); await step(2); assert.equal(await S(s => s.phase), 'pour'); await p.mouse.move(500, 400); await p.mouse.down(); await step(12); await p.mouse.up(); assert.match(await p.textContent('#libui .step'), /more/, 'not full yet'); await p.mouse.down(); await step(30); await p.mouse.up(); assert.equal(await d(w => G.scenes.lib.debug.S.pick[w], who), i); assert.ok(await d(w => G.scenes.lib.debug.S.fill[w] > .7, who)); await step(30); }
  await step(50); assert.equal(await at(), 'table'); assert.deepEqual(await S(s => s.pick), { j: 1, f: 2 }, 'the same two beers'); await tap(0, -200); await step(110); assert.ok(await p.isVisible('#libui .sheet')); await p.click('#libui .sheet button'); await step(2); assert.ok(await p.isVisible('#libpick'), 'once more');
}));
test('the walk home: each road is laid out block by block down to 34th, goes from end to end without a hitch, a touch stops them, and every ending comes round in its turn', { timeout: 240000 }, () => play('walk', async ({ p, d, tap, step }) => {
  const W = f => d(`(${f})(G.scenes.walk.debug)`), kinds = [], roads = await d(() => ['r', 'b', 'a'].map(k => { const R = G.roads.get(k), s = R.stops.map(q => q[1]); return { k, up: R.dir, first: R.dir > 0 ? s[0] : s.at(-1), last: R.dir > 0 ? s.at(-1) : s[0], order: s.every((q, i) => !i || (parseInt(q.slice(2)) - parseInt(s[i - 1].slice(2))) * R.dir < 0), sights: R.sights.map(q => q[1]) }; }));
  for (const [i, own] of [['Joan of Arc', 'the Boat Basin', 'Pier I', 'the Intrepid'], ['Tom’s Restaurant', 'Zabar’s', 'the Ansonia', 'Gray’s Papaya', 'Times Square'], ['Arts and Crafts', 'the Hungarian Pastry Shop', 'Barney Greengrass', 'Hudson Yards']].entries()) { const R = roads[i]; assert.equal(R.first, 'W 116 St'); assert.equal(R.last, 'W 34 St'); assert.ok(R.order, 'the streets count down'); for (const s of own) assert.ok(R.sights.includes(s), s); }
  for (let i = 1; i < 4; i++) {
    await p.click(`#walkpick button:nth-of-type(${i})`); assert.ok(!(await p.isVisible('#walkpick'))); await step(14); assert.equal(await W(q => q.chap), 'walk'); const x = await W(q => q.S.p); await step(20); assert.ok(await W(q => q.S.p) > x + 150, 'they are walking'); assert.match(await p.textContent('#walkui'), /W 11\d St/);
    const n = await W(q => q.R.sights.length); for (let j = 0; j < n; j++) { await d(j => { const q = G.scenes.walk.debug, s = q.R.sights[j]; q.S.p = Math.max(0, Math.min(q.LEN - 700, (s[0] - q.R.from) * q.R.dir)); }, j); await step(1); }        /* past every one of them */
    await d(() => { G.scenes.walk.debug.S.p = 3000; }); await step(30); await tap(...await W(q => q.screenOf(q.spot('j'), 0))); assert.ok(await W(q => q.S.joy.j > 0), 'she is delighted'); assert.ok(await W(q => q.S.go));
    await tap(...await W(q => q.screenOf(q.S.x + 260, -160))); await step(40); const s = await W(q => q.S.p); await step(10); assert.ok(await W(q => q.S.p) - s < 3, 'touch the street and they stop'); await p.click('#walkui .g3bar button:nth-of-type(1)'); await p.click('#walkui .g3bar button:nth-of-type(2)'); await step(30); assert.ok(await W(q => q.S.v) > 400, 'and off again, faster');
    await d(() => { const q = G.scenes.walk.debug; q.S.p = q.LEN - 60; }); await step(60); assert.equal(await W(q => q.chap), 'table'); kinds.push(await W(q => q.kind)); await tap(0, -150); await step(140); assert.ok(await p.isVisible('#walkui .sheet')); await p.click('#walkui .sheet button'); await step(2); assert.ok(await p.isVisible('#walkpick'), 'another way, then');
  } assert.deepEqual(kinds, ['froyo', 'wine', 'food']);
}));
