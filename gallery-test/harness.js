/* Opens the gallery in a headless browser the way the artifact host does: index.html is a fragment, wrapped in a bare page.
   The photographs are not in the repository, so requests for media/ come back 404; nothing here depends on them. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const ROOT = path.resolve(process.env.GALLERY_DIR || path.join(__dirname, '..', 'gallery')) + path.sep;      /* GALLERY_DIR: another copy of the gallery, say an older checkout */
const THREE = process.env.THREE_DIR || path.dirname(require.resolve('three/package.json'));
const MEDIA = process.env.MEDIA_DIR && path.resolve(process.env.MEDIA_DIR) + path.sep;                        /* MEDIA_DIR: a folder of the photographs, if you have them */
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.128.0/';
const TYPES = { '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html' };

/* still: the page's own frame loop is held, and only step() moves it. Software rendering is slow, so a page that is not drawing all the time is many times quicker to work with. */
exports.open = async ({ scene = 'map', size = [800, 450], touch = false, still = false, film = false, calm = false, dpr = 1 } = {}) => {
  const page0 = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:14px system-ui}[hidden]{display:none!important}</style></head><body>' + fs.readFileSync(ROOT + 'index.html', 'utf8') + '</body></html>';
  const server = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page0); }
    const f = MEDIA && u.startsWith('/media/') ? path.join(MEDIA, path.basename(u)) : path.join(ROOT, u); if (!(f.startsWith(ROOT) || (MEDIA && f.startsWith(MEDIA))) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => server.listen(0, ok));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: touch, deviceScaleFactor: dpr, reducedMotion: calm ? 'reduce' : 'no-preference' })).newPage();
  await page.route(CDN + '**', rt => rt.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(THREE, rt.request().url().slice(CDN.length))) }));
  await page.route('https://fonts.googleapis.com/**', rt => rt.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  /* script errors, thrown or reported (the frame loop reports a place whose frame fails, and carries on); a missing photograph is neither */
  if (still) await page.addInitScript(() => { let q = [], t = 0; window.requestAnimationFrame = f => { q.push(f); return q.length; }; window.__step = (n, dt) => { for (let i = 0; i < n; i++) { t += dt * 1000; const a = q; q = []; for (const f of a) f(t); } }; });
  const step = (n = 1, dt = .05) => page.evaluate(([n, dt]) => window.__step(n, dt), [n, dt]);
  const errors = []; page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push(e.message + ' @ ' + ((e.stack || '').split('\n')[1] || '').trim().replace(/https?:\/\/localhost:\d+\//, '')));
  let peopleIn = false; page.on('requestfinished', q => { if (/world\/people\.json/.test(q.url())) peopleIn = true; });
  await page.goto(`http://localhost:${server.address().port}/#${scene}`);

  if (!film) await page.evaluate(() => G.film && G.film.stop());                       /* film: true leaves the opening on */

  /* poll in the page until f is true; rendering is in software here, so everything is slow and nothing is timed tightly */
  const until = async (f, arg, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(200); } return false; };
  /* the engine's clock only advances while its frame loop is alive */
  const ticking = async (ms = 6000) => { const t0 = await page.evaluate(() => G.time); return until(t => G.time > t + .1, t0, ms); };
  const room = (id, ms) => until(id => !!(G.scenes[id].debug && G.scenes[id].debug.R3), id, ms);
  const go = async id => { await page.evaluate(([id, still]) => { if (still) G.wipe = null; G.go(id); }, [id, still]);      /* with frames held, there is nobody to play the crossing */
    return await until(id => location.hash === '#' + id, id, 12000) && until(() => !G.wipe || !G.wipe.busy, null, 45000); };
  /* where a tappable thing in a 3D room is on screen */
  const hot = (id, name, n = 0) => page.evaluate(([id, name, n]) => { const R = G.scenes[id].debug.R3, h = R && R.hots.filter(h => h.name === name)[n]; if (!h) return null;
    const v = new R.T3.Vector3(); h.proxy.getWorldPosition(v); v.project(R.camera); const r = G.k3.cv3.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, on: h.on }; }, [id, name, n]);
  const tap = (x, y) => touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  /* the two dolls' model fetched and built: what a visitor who has been anywhere at all already has by the time she opens a room */
  const dolls = async (ms = 30000) => { await page.evaluate(() => G.doll.load()); const t = Date.now(); while (!peopleIn && Date.now() - t < ms) await page.waitForTimeout(200); await page.waitForTimeout(400); return peopleIn; };
  /* run a place's frames by hand, so that a test does not wait on the speed of software rendering */
  const frames = (id, n, dt = .05) => page.evaluate(([id, n, dt]) => { for (let i = 0; i < n; i++) G.scenes[id].frame(dt); }, [id, n, dt]);
  return { page, errors, until, ticking, room, go, hot, tap, dolls, frames, step, close: async () => { await browser.close(); server.close(); } };
};
