// Measure the hero's visual size vs. lane and hitbox. Usage: node measure.js <root>
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, init: 'window.__noLoop = true;' });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await sim(page, 300, 1 / 60, 30);
  const r = await page.evaluate(() => {
    const X = window.__px(), T = X.THREE, root = X.RIG.root, out = {};
    const meas = (tag) => {
      root.updateMatrixWorld(true);
      // only visible meshes of the body (skip power-up attachments that are hidden)
      const b = new T.Box3(), tmp = new T.Box3();
      root.traverse((o) => { if (o.isMesh && o.visible && o.geometry) { let vis = true, p = o; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis) return; o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); b.union(tmp); } });
      out[tag] = { w: +(b.max.x - b.min.x).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), y0: +(b.min.y - X.PL.y).toFixed(2) };
    };
    const ws = [];
    for (let i = 0; i < 40; i++) { X.update(1 / 60); X.render(1 / 60); meas('run'); ws.push(out.run.w); }
    out.runWmin = Math.min(...ws); out.runWmax = Math.max(...ws);
    X.doAction("down"); for (let i = 0; i < 12; i++) { X.update(1 / 60); X.render(1 / 60); } meas('roll');
    for (let i = 0; i < 60; i++) X.update(1 / 60);
    X.doAction("up"); for (let i = 0; i < 18; i++) { X.update(1 / 60); X.render(1 / 60); } meas('jump');
    out.scale = root.scale.x;
    return out;
  });
  console.log(JSON.stringify(r), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
