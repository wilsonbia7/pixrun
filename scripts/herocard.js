// close design views of the hero (direct render, no pixel pipeline): menu idle from front / 3-4 / side / back, a head close-up, and
// in-game crops through the real pipeline (run, jump, roll)
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 2 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const cam = (name, ang, dist, ty, fov) => page.evaluate(([ang, dist, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const yaw = X.RIG.root.rotation.y + (X.RIG.body ? 0 : 0);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 100));
    c.fov = fov; c.aspect = X.camera.aspect;
    // ang 0 = in front of the hero (the hero faces -z in its own frame)
    const q = new X.THREE.Quaternion(); X.RIG.body.getWorldQuaternion(q); const f = new X.THREE.Vector3(Math.sin(ang), 0, -Math.cos(ang)).applyQuaternion(q);
    c.position.set(V.x + f.x * dist, V.y + ty + 0.05, V.z + f.z * dist); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [ang, dist, ty, fov]);
  const snap = async (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await step(90);
  for (const [n, a] of [['a_front', 0], ['a_34', 0.75], ['a_side', 1.57], ['a_back34', 2.4], ['a_back', 3.14]]) { await cam(n, a, 4.6, 0.8, 30); await snap(n); }
  await cam('a_head', 0.35, 2.0, 1.33, 30); await snap('a_head');
  await cam('a_headside', 1.57, 2.0, 1.33, 30); await snap('a_headside');
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(300); const X = window.__px(); X.resetSpawner(900); X.SP.cursor = 900; });
  await step(110); await cam('b_run34', 2.5, 4.6, 0.8, 30); await snap('b_run34'); await cam('b_runside', 1.57, 4.6, 0.8, 30); await snap('b_runside');
  await step(1); await snap('c_game_run');
  await page.evaluate(() => window.__px().doAction('up')); await step(14); await snap('c_game_jump');
  await step(50); await page.evaluate(() => window.__px().doAction('down')); await step(12); await snap('c_game_roll');
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
