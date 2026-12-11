// UI stress: huge numbers, every power-up timer, the Shadow warning, tutorial + world card + big text + floating texts at once,
// on a small and a tall phone. usage: node scripts/uistress.js <build> <outDir>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  for (const [w, h] of [[360, 640], [412, 915]]) {
    const { page, logs, close } = await open(root, { w, h });
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; PIXRUN.god(true); PIXRUN.start(); });
    const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
    await step(170);
    await page.evaluate(() => window.__ev(`
      coinsRun = 999999; score = 123456789; SAVE.kut = 99; if (typeof NEB !== 'undefined') NEB.shardsRun = 9999;
      for (const t of PU_TYPES) ACTIVE[t] = PU_DUR[t] * 0.6;
      GL.t = 5; tutorialT = 3; worldCard(1, 2, dist); WCARD.t = 1;
      bigText('GÖLGE PEŞİNDE!', 3); nearMiss(); floatText('SANDIK +250', W / 2, H * 0.5, 1, 2); floatText('KIL PAYI +50', W / 2, H * 0.5, 1, 2); floatText('KOMBO x3', W / 2 + 10, H * 0.5, 1, 2);
    `));
    await step(12);
    await page.screenshot({ path: path.join(OUT, `ui_${w}x${h}.png`) });
    await page.evaluate(() => window.__ev('pauseGame()'));
    await page.evaluate(() => { const X = window.__px(); X.render(1 / 60); });
    await page.screenshot({ path: path.join(OUT, `ui_pause_${w}x${h}.png`) });
    console.log(w, h, 'errors', JSON.stringify(errors(logs)));
    await close();
  }
})();
