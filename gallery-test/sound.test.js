/* The sound wakes on a phone too: an iPhone lets a page make sound only from a finished tap, not from the finger going down, and puts it to sleep again when the phone locks. Run: node --test sound.test.js */
'use strict';
const test = require('node:test'), assert = require('node:assert'), { open } = require('./harness.js');
/* a sound that wakes `late` ms after it is asked, and only if it is asked in a finished tap (or a key) */
const phone = late => { const r = AudioContext.prototype.resume, D = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state'); const tap = () => ['touchend', 'click', 'keydown'].includes(window.event && window.event.type); window.awake = false;
  Object.defineProperty(AudioContext.prototype, 'state', { get() { return awake ? D.get.call(this) : 'suspended'; } });
  AudioContext.prototype.resume = function () { return tap() ? new Promise(k => setTimeout(() => r.call(this).then(() => { awake = true; k(); }), late)) : new Promise(() => { /* never */ }); };
  const con = AudioNode.prototype.connect; window.ears = []; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination && !this.ear) { const m = this.context.createAnalyser(); m.fftSize = 2048; con.call(this, m); this.ear = m; ears.push(this); } return con.call(this, d, ...a); };
  window.loud = n => { if (!n || !awake) return 0; const b = new Float32Array(2048); n.ear.getFloatTimeDomainData(b); return Math.max(...b.map(Math.abs)); }; };
test('the cartoon has its sound however late the phone wakes, and joins in at the right place', { timeout: 60000 }, async () => {
  const X = await open({ size: [640, 400], film: true }), p = X.page;
  try {
    await p.evaluate(phone, 2600); await p.waitForTimeout(600); await p.mouse.click(320, 200);
    assert.ok(await X.until(() => G.film.ui && loud(G.film.ui.out) > .02, null, 12000), 'the tune of the cartoon itself can be heard');
    assert.ok(await p.evaluate(() => G.film.ui.t) > .3, 'without the picture having waited for it for ever');
    assert.ok(await p.evaluate(() => ears.filter(n => n !== G.film.ui.out).every(n => loud(n) < .005)), 'and no other tune plays under it'); await p.evaluate(() => { const f = G.film.ui; f.end(true); window.was = f.out; });
    assert.ok(await X.until(() => ears.some(n => n !== was && loud(n) > .01), null, 8000), 'the music of the map follows it'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
test('the places have their music: from the first finished tap, and again after the phone was locked', { timeout: 60000 }, async () => {
  const X = await open({ size: [640, 400] }), p = X.page;
  try {
    await p.evaluate(phone, 50); await p.evaluate(() => G.begin()); await p.mouse.click(5, 390); const hear = () => X.until(() => ears.some(n => loud(n) > .01), null, 8000);
    assert.ok(await hear(), 'music after one tap'); await p.evaluate(() => { awake = false; }); await p.waitForTimeout(300); await p.mouse.click(5, 390); assert.ok(await hear(), 'and after waking the phone'); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
