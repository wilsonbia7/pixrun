const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const out = await page.evaluate(() => {
    const X = window.__px(), T = X.trap; window.PIXRUN.jump(400); X.resetSpawner(400); X.setSpeed(15); for (let i = 0; i < 60; i++) X.update(1 / 60);
    for (const o of X.OBS) X.poolPut(o.obj); X.OBS.length = 0; X.COINS.length = 0;
    T.TG.next = 0; T.tgPlan(X.dist + 2, 3000);
    const rk = T.TG.atk[0], zc = (rk.z1 + rk.z2) / 2, v = new X.THREE.Vector3(), res = [];
    for (const a of [40, 34, 31, 28, 24, 20, 17, 15.5, 14, 10]) {
      let n = 0; while (zc - X.dist > a && n++ < 20000) { X.setSpeed(15); X.update(1 / 60); }
      X.render(1 / 60); const U = rk.obj.userData; U.rock.getWorldPosition(v); const w = v.clone(); v.project(X.camera);
      res.push({ a: +(zc - X.dist).toFixed(1), vis: U.rock.visible, ring: U.ring.visible, w: [w.x, w.y, w.z].map((q) => +q.toFixed(1)), scr: [Math.round((v.x + 1) * 195), Math.round((1 - v.y) * 422)], p0: rk.tr.p0 && [rk.tr.p0.x, rk.tr.p0.y].map((q) => +q.toFixed(1)), held: T.TG.R.held.visible });
    }
    return res;
  });
  for (const r of out) console.log(JSON.stringify(r));
  await close();
})();
