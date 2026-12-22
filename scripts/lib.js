// Shared helpers for Pixrun headless tests.
const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
function serve(root) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
async function open(root, opts = {}) {
  root = [root, path.join(__dirname, '..', root)].map((r) => path.resolve(r)).find((r) => fs.existsSync(path.join(r, 'index.html'))); if (!root) throw new Error('no such build');
  const srv = await serve(path.resolve(root));
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await browser.newContext({ viewport: { width: opts.w || 390, height: opts.h || 844 }, deviceScaleFactor: opts.dpr || 1, hasTouch: true, isMobile: true });
  if (opts.init) await ctx.addInitScript(opts.init);
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => logs.push('[' + m.type() + '] ' + m.text()));
  page.on('pageerror', (e) => logs.push('[pageerror] ' + (e.stack || e.message)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/' + (opts.query || ''), { timeout: 120000 });
  // a script that does not even start must not cost the whole wait
  for (let i = 0; ; i++) {
    if (await page.evaluate(() => !!(window.PIXRUN && window.PIXRUN.state() === 'menu'))) break;
    if (i > 720 || (i > 8 && logs.some((l) => l.startsWith('[pageerror]')) && !(await page.evaluate(() => !!window.PIXRUN)))) { await browser.close(); srv.close(); throw new Error('no menu: ' + logs.filter((l) => l.startsWith('[pageerror]')).slice(0, 3).join(' | ')); }
    await page.waitForTimeout(250);
  }
  // FAST=n: the whole frame's logic runs as always, but only every n-th frame is drawn by the (software) GPU
  if (+process.env.FAST > 1) await page.evaluate((n) => { const px = window.__px; if (!px) return; const R = px().renderer, draw = R.render; let k = 0, skip = false; R.render = function (...a) { if (!skip) return draw.apply(this, a); };
    window.__px = () => { const X = px(), rr = X.render; X.render = (d) => { skip = ++k % n !== 0; try { return rr(d); } finally { skip = false; } }; return X; }; }, +process.env.FAST);
  return { page, logs, close: async () => { await browser.close(); srv.close(); } };
}
// run the game logic fast: n fixed steps of dt, render every `renderEvery` steps
async function sim(page, n, dt = 1 / 60, renderEvery = 0) {
  return page.evaluate(([n, dt, re]) => {
    const X = window.__px();
    for (let i = 0; i < n; i++) { X.update(dt); if (re && i % re === 0) X.render(dt); }
    return { dist: X.dist, state: X.STATE };
  }, [n, dt, renderEvery]);
}
function errors(logs) { return logs.filter((l) => l.startsWith('[pageerror]') || l.startsWith('[error]')); }
module.exports = { open, sim, errors, serve };
