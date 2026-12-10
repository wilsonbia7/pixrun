const { open } = require('./lib');
const path = require('path');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 2 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(6620); X.resetSpawner(7000); X.SP.cursor = 7000; });
  await step(200);
  await page.evaluate((k) => { const X = window.__px(); X.neb.nebPad({ kind: k, lane: 0 }); }, process.argv[4] || 'gravvent');
  for (let f = 0; f < 6; f++) {
    await step(4);
    const r = await page.evaluate(() => { const X = window.__px(), P = X.PL, R = X.RIG, f3 = (e) => [e.x, e.y, e.z].map((v) => +v.toFixed(2)); const V = new X.THREE.Vector3(); R.root.getWorldPosition(V); V.y += 0.6; V.project(X.camera);
      return { sx: (V.x + 1) / 2 * X.W, sy: (1 - V.y) / 2 * X.H, y: +P.y.toFixed(2), vy: +P.vy.toFixed(2), flip: +(P.flip || 0).toFixed(2), root: f3(R.root.rotation), spin: f3(R.spin.rotation), body: f3(R.body.rotation), neck: f3(R.neck.rotation) }; });
    console.log(JSON.stringify(r));
    await page.screenshot({ path: path.join(process.argv[3], 'g2_' + f + '.png'), clip: { x: Math.max(0, r.sx - 80), y: Math.max(0, r.sy - 90), width: 160, height: 160 } });
  }
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
