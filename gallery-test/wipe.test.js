/* The crossings between places (gallery/wipe.js). At its middle every one must hide the whole screen, or the change of scenery shows;
   at either end it must be gone. SHEET=<folder> also saves a contact sheet of them, for looking at. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { open } = require('./harness.js');
const STOPS = [[0, .02], [0, .25], [0, .5], [0, .75], [0, 1], [1, 0], [1, .3], [1, .6], [1, .85], [1, 1]];
for (const [name, W, H] of [['desktop', 1280, 720], ['phone', 390, 844]]) test('every crossing covers the screen and clears it: ' + name, async () => {
  const X = await open({ size: [W, H], still: true });
  try {
    const got = await X.page.evaluate(async ([W, H, STOPS]) => {
      const out = { bad: [], sheets: [], ids: Object.keys(G.wipe.WIPES), places: Object.keys(G.scenes), ms: {} }, s = .4, c = document.createElement('canvas'); c.width = W * s; c.height = H * s; const g = c.getContext('2d', { willReadFrequently: true });
      let sheet, sg; const per = 6, tw = W > H ? 200 : 120, th = Math.round(tw * H / W);
      out.ids.forEach((id, n) => {
        if (n % per === 0) { sheet = document.createElement('canvas'); sheet.width = (tw + 4) * STOPS.length + 60; sheet.height = (th + 4) * per; sg = sheet.getContext('2d'); sg.fillStyle = '#7a7f8a'; sg.fillRect(0, 0, 9999, 9999); sg.font = '11px sans-serif'; }
        const w = G.wipe.WIPES[id], fn = w.make(W, H, G.R(5)); sg.fillStyle = '#fff'; sg.fillText(id, 2, (n % per) * (th + 4) + 20); let ms = 0;
        STOPS.forEach(([o, k], i) => { const t0 = performance.now(); G.wipe.draw(g, w, fn, W, H, s, k, o ? w.in + .15 + k * w.out : k * w.in, !!o); const d = g.getImageData(0, 0, c.width, c.height).data; ms = Math.max(ms, performance.now() - t0);
          let open = 0, any = 0; for (let j = 3; j < d.length; j += 4) { if (d[j] < 250) open++; if (d[j] > 5) any++; } const N = d.length / 4;
          if (((!o && k === 1) || (o && k === 0)) && open) out.bad.push(`${id} ${o ? 'leaving' : 'closed'}: ${(open / N * 100).toFixed(2)}% shows through`); if (o && k === 1 && any / N > .005) out.bad.push(`${id}: ${(any / N * 100).toFixed(1)}% left behind`); if (!o && k === .02 && any / N > .35) out.bad.push(`${id}: starts with ${(any / N * 100).toFixed(0)}% covered`);
          sg.drawImage(c, 60 + i * (tw + 4), (n % per) * (th + 4), tw, th); });
        out.ms[id] = Math.round(ms); if (n % per === per - 1 || n === out.ids.length - 1) out.sheets.push(sheet.toDataURL('image/png').split(',')[1]);
      }); return out;
    }, [W, H, STOPS]);
    if (process.env.SHEET) { fs.mkdirSync(process.env.SHEET, { recursive: true }); got.sheets.forEach((b, i) => fs.writeFileSync(path.join(process.env.SHEET, `${name}${i}.png`), Buffer.from(b, 'base64'))); console.log(name, JSON.stringify(got.ms)); }
    assert.deepEqual(got.places.filter(p => !got.ids.includes(p)), [], 'every place has a crossing'); assert.deepEqual(got.bad, []); assert.deepEqual(X.errors, []);
  } finally { await X.close(); }
});
