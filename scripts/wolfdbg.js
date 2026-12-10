const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const r = await page.evaluate(() => {
    const X = window.__px(), E = X.ev; window.PIXRUN.jump(1050); X.resetSpawner(1070); for (let k = 0; k < 30; k++) X.update(1 / 60);
    E.resetEvents(); E.EV_LIST[6].f(); const ev = E.ROADEV[0];
    let g = 0; while (ev.z - X.dist > 60 && g++ < 900) X.update(1 / 60);
    X.render(1 / 60); const o = ev.objs[0]; o.updateMatrixWorld(true);
    const v = new X.THREE.Vector3(); o.getWorldPosition(v); const p = v.clone().project(X.camera);
    const blocks = X.OBS.filter((b) => (b.type === 'block' || b.type === 'moving') && b.z2 > ev.z - 40 && b.z1 < ev.z + 10).map((b) => [b.lane, Math.round(b.z1 - X.dist), Math.round(b.z2 - X.dist)]);
    return { cam: [X.camera.aspect, X.camera.fov, ...X.camera.position.toArray(), X.camera.rotation.x, X.camera.rotation.y, X.camera.rotation.z].map((a) => +a.toFixed(3)), vis: o.visible, inScene: o.parent === X.scene, pos: o.position.toArray().map((a) => +a.toFixed(1)), sc: o.scale.x, ndc: [p.x, p.y].map((a) => +a.toFixed(2)), side: ev.side, rel: ev.z - X.dist, blocks, cursor: X.SP.cursor - X.dist };
  });
  console.log(JSON.stringify(r)); await page.screenshot({ path: process.argv[3] }); await close();
})();
