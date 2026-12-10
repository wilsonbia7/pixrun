// Min / max visual height of the hero over a whole roll. Usage: node measure4.js <root>
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, init: 'window.__noLoop = true;' });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await sim(page, 300, 1 / 60, 30);
  const r = await page.evaluate(() => {
    const X = window.__px(), T = X.THREE, R = X.RIG;
    const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    let lo = 9, hi = -9; const b = new T.Box3();
    X.doAction('down');
    for (let i = 0; i < 46; i++) { X.update(1 / 60); X.render(1 / 60); if (!(X.PL.roll > 0.02)) continue; R.root.updateMatrixWorld(true);
      R.root.traverse((o) => { if (o.isMesh && visible(o)) { o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); lo = Math.min(lo, b.min.y - X.PL.y); hi = Math.max(hi, b.max.y - X.PL.y); } }); }
    return { lo: +lo.toFixed(3), hi: +hi.toFixed(3), fov: +X.scene.children.length };
  });
  console.log(JSON.stringify(r), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
