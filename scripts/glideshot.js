const { open } = require('./lib');
const path = require('path');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 2 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(6620); X.resetSpawner(7000); X.SP.cursor = 7000; });
  await step(200);
  await page.evaluate(() => { const X = window.__px(); X.neb.nebPad({ kind: 'gravvent', lane: 0 }); });
  for (const n of [20, 22, 25]) {
    await step(n);
    const r = await page.evaluate(() => { const X = window.__px(), P = X.PL, V = new X.THREE.Vector3(P.x, P.y + 0.6, 0); X.RIG && X.RIG.getWorldPosition && X.RIG.getWorldPosition(V); V.project(X.camera); return { sx: (V.x + 1) / 2 * X.W, sy: (1 - V.y) / 2 * X.H, y: +P.y.toFixed(2), vy: +P.vy.toFixed(2), gk: +(P.glideK || 0).toFixed(2), gt: +P.glideT.toFixed(2) }; });
    console.log(JSON.stringify(r));
    await page.screenshot({ path: path.join(process.argv[3], 'glide_' + n + '.png'), clip: { x: Math.max(0, r.sx - 95), y: Math.max(0, r.sy - 110), width: 190, height: 190 } });
  }
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
