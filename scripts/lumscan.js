// brightness census: jump to many distances (all worlds, all times of day), let the scene settle, save a frame each
// node lumscan.js <root> <outDir> <from> <to> <step>   → then: python3 lumstats.py <outDir>
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
(async () => {
  const [root, OUT, A, B, S] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (let d = +A; d <= +B; d += +S) {
    const r = await page.evaluate((d) => { const X = window.__px(); window.PIXRUN.jump(d); X.resetSpawner(d + 20); for (let i = 0; i < 90; i++) X.update(1 / 60); X.render(1 / 60);
      const I = window.PIXRUN.info(); return { d: Math.round(X.dist), th: I.theme, nf: +I.nightF.toFixed(2) }; }, d);
    await page.screenshot({ path: path.join(OUT, 'd' + String(r.d).padStart(5, '0') + '_t' + r.th + '_n' + r.nf + '.png') });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
