// V10-A: node camcmp.js <root> <outDir> — the same road spots under several camera settings (CAMV) for comparison
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const SPOTS = [['orman', 640], ['bataklik', 3500], ['saat', 6300], ['kul', 12600]];
const SETS = { eski: { half: 0.41, y: 3.55, z: 4.15, ly: 1.05, lz: -7.5 }, yeni: {} , genis: { half: 0.56, y: 4.2, z: 5.4, ly: 1.2, lz: -11 } };
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const [n, d] of SPOTS) for (const [sn, cv] of Object.entries(SETS)) {
    await page.evaluate(([d, cv]) => { window.__ev('Object.assign(camv(), ' + JSON.stringify(cv) + ', {}); CAMV = Object.assign({ half: 0.5, y: 3.9, z: 4.9, ly: 1.15, lz: -9.5, min: 58, max: 92 }, ' + JSON.stringify(cv) + '); onResized();');
      const X = window.__px(); window.PIXRUN.jump(d); X.resetSpawner(d + 20); X.ev.resetEvents(); for (let k = 0; k < 150; k++) X.update(1 / 60); X.render(1 / 60); }, [d, cv]);
    await page.screenshot({ path: path.join(OUT, n + '_' + sn + '.png') });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
