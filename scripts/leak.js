// Measure resource growth across several runs (possible leak check).
const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = process.argv[2];
function serve(root) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
(async () => {
  const srv = await serve(ROOT);
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl', '--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror] ' + (e.stack || e.message)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  await page.waitForFunction(() => window.PIXRUN && window.PIXRUN.state() === 'menu', null, { timeout: 120000 });
  const snap = () => page.evaluate(() => {
    const X = window.__px(); let n = 0; X.scene.traverse(() => n++); const renderer = X.renderer;
    return { state: X.STATE, fps: +X.fps.toFixed(1), geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures, prog: renderer.info.programs.length, sceneNodes: n, obs: X.OBS.length, coins: X.COINS.length, props: X.PROPS.length, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
  });
  console.log('menu', JSON.stringify(await snap()));
  for (let cycle = 0; cycle < 5; cycle++) {
    await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
    await page.waitForTimeout(3000);
    await page.evaluate((c) => window.PIXRUN.jump(800 + 1300 * c), cycle);
    await page.waitForTimeout(3000);
    console.log('run ' + cycle, JSON.stringify(await snap()));
    await page.evaluate(() => { window.PIXRUN.god(false); window.PIXRUN.stumble(); });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.PIXRUN.stumble());
    await page.waitForFunction(() => window.PIXRUN.state() === 'over', null, { timeout: 60000 });
    await page.waitForTimeout(800);
    console.log('over' + cycle, JSON.stringify(await snap()));
  }
  await browser.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
