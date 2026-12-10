const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = process.argv[2];
function serve(root) { return new Promise((res) => { const srv = http.createServer((req, rsp) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(rsp); }); srv.listen(0, '127.0.0.1', () => res(srv)); }); }
(async () => {
  const srv = await serve(ROOT);
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  await page.waitForFunction(() => window.PIXRUN && window.PIXRUN.state() === 'menu', null, { timeout: 120000 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.evaluate(() => window.PIXRUN.jump(300));
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => {
    const X = window.__px(); const rev = new Map();
    for (const k in X.GEO) { const g = X.GEO[k]; if (g && g.isBufferGeometry) rev.set(g, k); else if (g && g.geo) rev.set(g.geo, k); }
    const tri = (g) => { if (!g) return 0; const n = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0); return n / 3; };
    const by = {};
    X.scene.traverse((o) => {
      if (!o.isMesh) return; let p = o; while (p) { if (!p.visible) return; p = p.parent; }
      let k = o.userData.pk; let q = o; while (!k && q.parent) { q = q.parent; k = q.userData.pk; }
      if (k) return;
      const key = rev.get(o.geometry) || ('?' + o.geometry.type + ':' + (o.material && o.material.type));
      const kk = key.replace(/:\d+$/, ':N');
      if (!by[kk]) by[kk] = { n: 0, tris: 0, shadowCast: 0 };
      by[kk].n++; by[kk].tris += tri(o.geometry) * (o.isInstancedMesh ? o.count : 1); if (o.castShadow) by[kk].shadowCast++;
    });
    return Object.entries(by).sort((a, b) => b[1].tris - a[1].tris).slice(0, 12).map(([k, v]) => k + ' x' + v.n + ' ' + Math.round(v.tris / 1000) + 'k castShadow=' + v.shadowCast);
  });
  console.log(r.join('\n'));
  await browser.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
