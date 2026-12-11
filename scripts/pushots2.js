// close looks: each pickup on the road, the arm shield from the left, the flight poses from the side and front.
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const look = (tx, ty, tz, ang, d, h, fov) => page.evaluate(([tx, ty, tz, ang, d, h, fov]) => {
    const X = window.__px();
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 200));
    c.fov = fov; c.aspect = X.camera.aspect;
    c.position.set(tx + Math.sin(ang) * d, ty + h, tz - Math.cos(ang) * d); c.lookAt(tx, ty, tz); c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [tx, ty, tz, ang, d, h, fov]);
  const hero = (ang, d, ty, fov) => page.evaluate(() => { const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V); return [V.x, V.y, V.z]; }).then(([x, y, z]) => look(x, y + ty, z, ang, d, 0.3, fov));
  const snap = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await ev(`PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(400); resetSpawner(dist + 400); SP.cursor = dist + 400;`);
  await step(150);
  const T = ['magnet', 'shield', 'jetpack', 'sjump'];
  await ev(T.map((t, i) => `SP.lastPU = -1e9; PU_BAG.q = ['${t}']; addPU(${i % 3 - 1}, dist + 20 + ${i} * 7);`).join(''));
  await page.evaluate(() => window.__px().setSpeed(0.001));
  await step(30);
  const ps = await ev(`PUS.filter(p => !p.taken).map(p => { const V = new THREE.Vector3(); (p.mesh || p.obj || p.g).getWorldPosition(V); return [p.type, V.x, V.y, V.z]; })`);
  console.log('pus', JSON.stringify(ps));
  for (const [t, x, y, z] of ps) { await look(x, y + 1.0, z, 2.7, 2.8, 0.5, 40); await snap('pick_' + t); }
  await ev(`for (const p of PUS) p.taken = true; speed = speedFor(dist);`);
  await ev(`clearPU(); activatePU('shield');`); await step(40);
  await hero(-2.3, 3.0, 1.0, 36); await snap('shield_backleft');
  await hero(-0.7, 3.0, 1.0, 36); await snap('shield_frontleft');
  await ev(`clearPU(); activatePU('jetpack');`); await step(60);
  for (let v = 0; v < 5; v++) {
    await ev(`FLY.v = ${v}; FLY.pv = ${v}; FLY.t = 0.5; FLY.dur = 9;`); await step(30);
    await hero(-1.57, 5, 1.4, 40); await snap('pose' + v + '_side'); await hero(0.5, 5, 1.4, 40); await snap('pose' + v + '_front');
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})();
