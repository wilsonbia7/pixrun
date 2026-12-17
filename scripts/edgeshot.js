// V10-C: node edgeshot.js <root> <outDir> — the road and its edges in each of the eight lands (first loop: land n = theme n)
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (let w = 0; w < 8; w++) {
    const d = w * 3000 + (+process.env.OFF || 2500);
    await page.evaluate((d) => { const X = window.__px(); window.PIXRUN.jump(d); X.resetSpawner(d + 20); X.ev.resetEvents(); for (let k = 0; k < 150; k++) X.update(1 / 60); X.render(1 / 60); }, d);
    await page.screenshot({ path: path.join(OUT, 'w' + w + '.png') });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
