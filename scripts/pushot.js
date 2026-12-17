// V10-B: node pushot.js <root> <outDir> — power-ups and pads on the road in a few worlds (readability of helpers)
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const SPOTS = [['orman', 900, 'bounceshroom'], ['bataklik', 3700, 'springshroom'], ['saat', 6500, 'boostpad'], ['kul', 12700, 'springpad'], ['ak', 18700, 'springpad']];
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const [n, d, pad] of SPOTS) {
    for (const far of [14, 30]) {
      await page.evaluate(([d, pad, far]) => { const X = window.__px(); window.PIXRUN.jump(d); X.resetSpawner(d + 400); X.ev.resetEvents(); for (let k = 0; k < 60; k++) X.update(1 / 60);
        window.__ev(`OBS.forEach((o) => o.z1 < dist + 80 && (o.gone = true)); PUS.length = 0; COINS.length = 0;
          puPush(-1, dist + ${far} + speed * 0.5, 0, 'magnet'); puPush(0, dist + ${far} + speed * 0.5 + 3, 0, 'shield'); puPush(1, dist + ${far} + speed * 0.5, 0, 'jetpack'); puPush(0, dist + ${far} + speed * 0.5 + 12, 0, 'sjump');
          try { addObs('${pad}', -1, dist + ${far} + speed * 0.5 - 6, themeAt(dist)); window.__padOK = OBS[OBS.length - 1].kind; } catch (e) { window.__padOK = String(e); }`);
        for (let k = 0; k < 30; k++) X.update(1 / 60); X.render(1 / 60); }, [d, pad, far]);
      await page.screenshot({ path: path.join(OUT, n + '_' + far + '.png') }); console.log(n, far, await page.evaluate(() => window.__padOK));
    }
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
