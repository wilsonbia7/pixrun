// Screenshots of each forest zone (approach + inside). Usage: node zshots.js <root> <outPrefix> [dpr]
const { open, errors } = require('./lib');
(async () => {
  const [root, pre, dpr] = [process.argv[2], process.argv[3], +(process.argv[4] || 2)];
  const { page, logs, close } = await open(root, { dpr });
  const zones = await page.evaluate(() => { const X = window.__px(), out = []; for (let b = 0; b < 20; b++) out.push(X.zoneAt(b * 100 + 50)); return out; });
  console.log('zones per 100 m block:', zones.join(''));
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3500);
  const names = ['stone', 'bridge', 'ford', 'ruin'];
  for (const z of [1, 2, 3]) {
    const b = zones.indexOf(z); if (b < 0) { console.log('no zone', z); continue; }
    for (const [off, tag] of [[-30, 'in'], [40, 'mid']]) {
      await page.evaluate((d) => window.PIXRUN.jump(d), b * 100 + off);
      await page.waitForTimeout(2200);
      await page.screenshot({ path: pre + '_' + names[z] + '_' + tag + '.png' });
    }
  }
  const cam = await page.evaluate(() => { const X = window.__px(); return { fov: +X.camera.fov.toFixed(2), aspect: +X.camera.aspect.toFixed(3) }; });
  console.log('camera', JSON.stringify(cam), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
