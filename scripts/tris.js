// Break down visible triangles per pool key / object in each theme.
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
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror] ' + (e.stack || e.message)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  await page.waitForFunction(() => window.PIXRUN && window.PIXRUN.state() === 'menu', null, { timeout: 120000 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const d of [300, 2300, 4300]) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d);
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const X = window.__px(); const by = {};
      const tri = (g) => { if (!g) return 0; const n = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0); return n / 3; };
      X.scene.traverse((o) => {
        if (!o.isMesh || !o.visible) return;
        let p = o, vis = true; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
        if (!vis) return;
        let k = o.userData.pk; let q = o; while (!k && q.parent) { q = q.parent; k = q.userData.pk; }
        k = (k || o.name || o.type).replace(/:\d+$/, ':N');
        const inst = o.isInstancedMesh ? o.count : 1;
        if (!by[k]) by[k] = { n: 0, tris: 0, shadow: 0 };
        by[k].n++; by[k].tris += tri(o.geometry) * inst; if (o.castShadow) by[k].shadow += tri(o.geometry) * inst;
      });
      const arr = Object.entries(by).sort((a, b) => b[1].tris - a[1].tris).slice(0, 14).map(([k, v]) => k + ' x' + v.n + ' ' + Math.round(v.tris / 1000) + 'k (shadow ' + Math.round(v.shadow / 1000) + 'k)');
      const tot = Object.values(by).reduce((s, v) => s + v.tris, 0);
      return { theme: window.PIXRUN.info().theme, total: Math.round(tot / 1000) + 'k', top: arr };
    });
    console.log(JSON.stringify(r, null, 1));
  }
  await browser.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
