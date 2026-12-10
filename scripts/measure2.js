// Per-frame visual top of the hero during a roll, and which mesh is highest. Usage: node measure2.js <root>
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, init: 'window.__noLoop = true;' });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await sim(page, 300, 1 / 60, 30);
  const r = await page.evaluate(() => {
    const X = window.__px(), T = X.THREE, root = X.RIG.root, rows = [];
    const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const top = () => {
      root.updateMatrixWorld(true);
      let best = -1e9, who = '', b = new T.Box3();
      root.traverse((o) => { if (o.isMesh && visible(o)) { o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (b.max.y > best) { best = b.max.y; who = (o.parent && o.parent.name || '') + '/' + (o.name || o.geometry.type) + ' v' + o.geometry.attributes.position.count; } } });
      return [best - X.PL.y, who];
    };
    X.doAction('down');
    for (let i = 0; i < 50; i++) { X.update(1 / 60); X.render(1 / 60); if (i % 4 === 0) { const [t, w] = top(); rows.push([i, +X.PL.roll.toFixed(2), +t.toFixed(2), w]); } }
    return rows;
  });
  for (const row of r) console.log(JSON.stringify(row));
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
