// Per-theme render stats (draw calls / triangles across all passes) at each quality level + errors.
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2] || 'build/dbg', { dpr: +(process.argv[3] || 1) });
  await page.evaluate(() => { window.__px().idleWarm(60000); window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3500);
  const out = [];
  for (const d of (process.argv[4] ? process.argv[4].split(",").map(Number) : [300, 2300, 4300])) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d);
    await page.waitForTimeout(1500);
    for (const q of [0, 4]) {
      const r = await page.evaluate((q) => {
        const X = window.__px(); X.setQ(q, false);
        let calls = 0, tris = 0, ms = 0;
        for (let i = 0; i < 6; i++) { const t0 = performance.now(); X.update(1 / 60); X.render(1 / 60); ms += performance.now() - t0; const inf = X.renderer.info.render; calls += inf.calls; tris += inf.triangles; }
        return { d: Math.round(X.dist), zone: X.zoneAt ? X.zoneAt(X.dist + 60) : -1, theme: window.PIXRUN.info().theme, q, calls: Math.round(calls / 6), tris: Math.round(tris / 6000) + 'k', ms: +(ms / 6).toFixed(1), gw: X.renderer.domElement.width + 'x' + X.renderer.domElement.height };
      }, q);
      out.push(r);
    }
  }
  console.table(out);
  console.log('errors:', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
