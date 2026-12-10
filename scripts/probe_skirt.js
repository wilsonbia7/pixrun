const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  await sim(page, 300, 1 / 60, 0);
  const r = await page.evaluate(() => {
    const X = window.__px(), P = X.PL, S = X.RIG.skirt;
    for (let i = 0; i < 120 && P.air; i++) X.update(1 / 60);
    X.doAction('down');
    for (let i = 0; i < 14; i++) X.update(1 / 60);
    X.render(1 / 60);
    S.geometry.computeBoundingBox();
    const wp = new THREE.Vector3(); S.getWorldPosition(wp);
    const b = X.RIG.body.scale;
    return { bb: S.geometry.boundingBox, wp, sc: S.scale.x, vis: S.visible, par: S.parent === X.RIG.root, body: [b.x, b.y], roll: P.roll, mat: S.material.type, op: S.material.opacity };
  });
  console.log(JSON.stringify(r));
  await page.screenshot({ path: 'shots/skirt_a.png', clip: { x: 95, y: 470, width: 200, height: 330 } });
  await page.evaluate(() => { const X = window.__px(); X.RIG.skirt.material = new THREE.MeshBasicMaterial({ color: 0xff0000 }); X.render(1 / 60); });
  await page.screenshot({ path: 'shots/skirt_b.png', clip: { x: 95, y: 470, width: 200, height: 330 } });
  console.log('errors', errors(logs)); await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
