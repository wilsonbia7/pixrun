// gallery: renders each listed obstacle kind alone in the middle lane, a few metres ahead, one screenshot per kind
const { open } = require('./lib');
(async () => {
  const [root, outDir, list, th] = process.argv.slice(2);
  const kinds = list.split(',');
  const { page, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const k of kinds) {
    const r = await page.evaluate(([k, th]) => {
      const X = window.__px(); window.PIXRUN.jump(400); X.resetSpawner(400); for (let i = 0; i < 120; i++) X.update(1 / 60);
      for (const o of X.OBS) X.poolPut(o.obj); X.OBS.length = 0;
      const d = X.dist; try { X.addObs(k, 0, d + 6.5, +th); X.addObs(k, 1, d + 13, +th); X.COINS.length = 0; } catch (e) { return String(e); }
      X.setSpeed(0); for (let i = 0; i < 4; i++) { X.update(1 / 60); X.render(1 / 60); }
      return 'ok';
    }, [k, th || '0']);
    await page.screenshot({ path: outDir + '/' + k + '.png' });
    console.log(k, r);
  }
  await close();
})();
