// V8-A before/after: node lookcmp.js <root> <outDir> — the same spots in every world (crystal road, night roads, skies)
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const SPOTS = [['f_night', 1000], ['s_day', 3080], ['s_night', 3800], ['c_day', 7000], ['c_night', 6700], ['k_day', 9800], ['k_night', 9150]];
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const [n, d] of SPOTS) {
    await page.evaluate((d) => { const X = window.__px(); window.PIXRUN.jump(d); X.resetSpawner(d + 20); X.ev.resetEvents(); for (let k = 0; k < 150; k++) X.update(1 / 60); X.render(1 / 60); }, d);
    await page.screenshot({ path: path.join(OUT, n + '.png') });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
