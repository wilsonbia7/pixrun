// Which rig part is highest during a roll. Usage: node measure3.js <root>
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, init: 'window.__noLoop = true;' });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await sim(page, 300, 1 / 60, 30);
  const r = await page.evaluate(() => {
    const X = window.__px(), T = X.THREE, R = X.RIG, rows = [];
    const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const owner = new Map();
    for (const k of Object.keys(R)) { const o = R[k]; if (o && o.isObject3D) o.traverse((c) => { if (c.isMesh) owner.set(c, k); }); }
    const top = () => {
      R.root.updateMatrixWorld(true);
      const per = {}, b = new T.Box3();
      R.root.traverse((o) => { if (o.isMesh && visible(o)) { o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); const k = owner.get(o) || '?'; per[k] = Math.max(per[k] || -9, +(b.max.y - X.PL.y).toFixed(2)); } });
      return per;
    };
    X.doAction('down');
    for (let i = 0; i < 44; i++) { X.update(1 / 60); X.render(1 / 60); if (i % 6 === 0) rows.push([i, top()]); }
    return { keys: Object.keys(R), rows };
  });
  console.log('keys', r.keys.join(','));
  for (const row of r.rows) console.log(JSON.stringify(row));
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
