// the four characters: menu with the selector, menu idle from front / 3-4 / back, a head close-up, and a running crop in game
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const cam = (ang, dist, ty, fov) => page.evaluate(([ang, dist, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 100));
    c.fov = fov; c.aspect = X.camera.aspect;
    const q = new X.THREE.Quaternion(); X.RIG.body.getWorldQuaternion(q); const f = new X.THREE.Vector3(Math.sin(ang), 0, -Math.cos(ang)).applyQuaternion(q);
    c.position.set(V.x + f.x * dist, V.y + ty + 0.05, V.z + f.z * dist); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [ang, dist, ty, fov]);
  const snap = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await step(90);
  for (let i = 0; i < 4; i++) {
    await ev(`switchChar(${i})`); await step(70);
    await step(1); await snap(`ch${i}_menu`);
    for (const [n, a] of [['front', 0], ['34', 0.75], ['back', 3.14]]) { await cam(a, 4.2, 0.8, 30); await snap(`ch${i}_${n}`); }
    await cam(0.4, 1.9, 1.3, 30); await snap(`ch${i}_head`);
  }
  await ev(`PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(300); resetSpawner(dist + 400); SP.cursor = dist + 400;`);
  for (let i = 0; i < 4; i++) { await ev(`switchChar(${i})`); await step(60); await snap(`ch${i}_game`); await cam(2.6, 4.2, 0.8, 30); await snap(`ch${i}_run`); }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
