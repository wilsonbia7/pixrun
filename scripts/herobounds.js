// the hero's visual height in each state (world-space bounding box of the rig meshes and the robe), against the hitbox tops
const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const top = (label) => page.evaluate((label) => {
    const X = window.__px(), T = X.THREE, b = new T.Box3(), bb = new T.Box3();
    X.RIG.root.updateMatrixWorld(true);
    X.RIG.root.traverse((m) => { if (m.isMesh && m.visible && m.geometry && m !== X.RIG.shield) { let v = true, p = m; while (p) { if (!p.visible) v = false; p = p.parent; } if (v) { const P = m.geometry.attributes.position, q = new T.Vector3(); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); b.expandByPoint(q); } } } });
    return label + ' top ' + (b.max.y - X.PL.y).toFixed(2) + ' bottom ' + (b.min.y - X.PL.y).toFixed(2) + ' halfW ' + Math.max(-b.min.x + X.PL.x, b.max.x - X.PL.x).toFixed(2) + ' ang ' + (X.RIG.spin.rotation.x).toFixed(2) + ' py ' + X.RIG.spin.position.y.toFixed(2) + ' roll ' + (X.PL.roll > 0) + ' air ' + X.PL.air;
  }, label);
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(300); const X = window.__px(); X.resetSpawner(600); X.SP.cursor = 600; });
  await step(100); for (let i = 0; i < 4; i++) { console.log(await top('run' + i)); await step(4); }
  await page.evaluate(() => window.__px().doAction('down'));
  for (let f = 0; f < 46; f += 3) { await step(3); console.log(await top('roll f' + (f + 3))); }
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
