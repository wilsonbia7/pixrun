// close look at the head and plume from the side and from three-quarter behind, while running and while falling
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, close } = await open(root, { dpr: 2 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(300); const X = window.__px(); X.resetSpawner(600); X.SP.cursor = 600; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const cam = (name, dx, dy, dz) => page.evaluate(([dx, dy, dz]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.head.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(22, X.camera.aspect, 0.05, 100));
    c.aspect = X.camera.aspect; c.position.set(V.x + dx, V.y + dy, V.z + dz); c.lookAt(V.x, V.y - 0.05, V.z); for (const cv of document.querySelectorAll('canvas')) if (cv.id !== 'g') cv.style.display = 'none'; c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [dx, dy, dz]);
  await step(120);
  const shots = [];
  for (const [n, a, b, c] of [['run_side', 3.2, 0.15, 0], ['run_back34', 1.9, 0.6, 2.5]]) { await cam(n, a, b, c); await page.screenshot({ path: path.join(OUT, n + '.png') }); }
  await page.evaluate(() => window.__px().doAction('up')); await step(34);
  await cam('fall_side', 3.2, 0.15, 0); await page.screenshot({ path: path.join(OUT, 'fall_side.png') });
  await close();
})();
