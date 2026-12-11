// power-ups: the four pickups on the road, each active on the hero (game view + a close 3/4 view), the doves' flight poses,
// spores on the mushrooms and the wind stone. usage: node scripts/pushots.js <build> <outDir>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const cam = (ang, d, ty, fov) => page.evaluate(([ang, d, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 200));
    c.fov = fov; c.aspect = X.camera.aspect;
    c.position.set(V.x + Math.sin(ang) * d, V.y + ty + 0.3, V.z - Math.cos(ang) * d); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [ang, d, ty, fov]);
  const snap = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await ev(`PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(400); resetSpawner(dist + 400); SP.cursor = dist + 400;`);
  await step(150);
  // pickups on the road, one per lane plus one more
  await ev(`SP.lastPU = -1e9; PU_BAG.q = ['magnet']; addPU(-1, dist + 14); SP.lastPU = -1e9; PU_BAG.q = ['shield']; addPU(0, dist + 14); SP.lastPU = -1e9; PU_BAG.q = ['jetpack']; addPU(1, dist + 14); SP.lastPU = -1e9; PU_BAG.q = ['sjump']; addPU(0, dist + 24);`);
  await step(2); await snap('pu_road');
  await page.evaluate(() => { const X = window.__px(); X.setSpeed(0.001); });
  await cam(3.14, 9, 1.0, 34); await snap('pu_road_close');
  await ev(`for (const p of PUS) { p.taken = true; } speed = speedFor(dist);`);
  // each power-up active on the hero
  for (const t of ['magnet', 'shield', 'sjump']) {
    await ev(`clearPU(); activatePU('${t}');`); await step(40);
    if (t === 'sjump') { await ev(`doAction('up')`); await step(16); }
    await snap('act_' + t); await cam(2.4, 3.6, 0.9, 34); await snap('act_' + t + '_close');
    await step(60);
  }
  // the doves: arrival, then each pose
  await ev(`clearPU(); activatePU('jetpack');`); await step(14); await snap('fly_in'); await cam(2.5, 4.4, 1.4, 40); await snap('fly_in_close');
  for (let v = 0; v < 5; v++) { await ev(`FLY.v = ${v}; FLY.pv = ${v}; FLY.t = 0.5; FLY.dur = 9;`); await step(30); await cam(2.6, 4.8, 1.5, 38); await snap('fly_pose' + v); }
  await step(1); await snap('fly_game');
  await ev(`ACTIVE.jetpack = 0.05`); await step(30); await cam(2.6, 5.5, 2.5, 44); await snap('fly_out');
  // helpers: mushrooms with spores, the wind stone
  await ev(`for (const o of OBS) o.gone = true; addObs('bounceshroom', -1, dist + 16, themeAt(dist)); addObs('springshroom', 1, dist + 16, themeAt(dist)); addObs('boostpad', 0, dist + 20, themeAt(dist));`);
  await step(40); await snap('helpers');
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})();
