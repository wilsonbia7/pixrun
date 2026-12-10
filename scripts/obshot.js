// look at the new forest pieces: a log sled (shifter), a runaway log wagon (mover), a plank platform without railings
const { open } = require('./lib');
(async () => {
  const [root, out] = process.argv.slice(2);
  const { page, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const r = await page.evaluate(() => {
    const X = window.__px(); window.PIXRUN.jump(400); X.resetSpawner(400); for (let k = 0; k < 240; k++) X.update(1 / 60);
    for (const o of X.OBS) X.poolPut(o.obj); X.OBS.length = 0; X.COINS.length = X.COINS.length;
    const d = X.dist;
    X.addObs("shifter", 0, d + 12, 0);
    const mv = X.blockObj(0, true, 3); mv.position.set(X.laneX(-1), 0, X.zOf(d + 16)); mv.visible = true;
    const pl = X.blockObj(0, false, 4, 'plat'); pl.position.set(X.laneX(1), 0, X.zOf(d + 14)); pl.visible = true;
    X.setSpeed(0); for (let k = 0; k < 3; k++) X.render(1 / 60);
    return { n: X.OBS.length };
  });
  console.log(JSON.stringify(r));
  await page.screenshot({ path: out }); await close();
})();
