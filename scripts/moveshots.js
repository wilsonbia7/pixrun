// every form of every move, forced through its bag, seen from the side mid-move; slides and rolls report their visual top
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, only] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const cam = (ang, dist, ty, fov) => page.evaluate(([ang, dist, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 100));
    c.fov = fov; c.aspect = X.camera.aspect;
    c.position.set(V.x + Math.sin(ang) * dist, V.y + ty + 0.1, V.z - Math.cos(ang) * dist); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [ang, dist, ty, fov]);
  const top = () => page.evaluate(() => {
    const X = window.__px(), T = X.THREE, b = new T.Box3();
    X.RIG.root.updateMatrixWorld(true);
    X.RIG.root.traverse((m) => { if (m.isMesh && m.geometry && m !== X.RIG.shield) { let v = true, p = m; while (p) { if (!p.visible) v = false; p = p.parent; } if (v) { const P = m.geometry.attributes.position, q = new T.Vector3(); for (let i = 0; i < P.count; i += 2) { q.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); b.expandByPoint(q); } } } });
    return [+(b.max.y - X.PL.y).toFixed(2), +(b.min.y - X.PL.y).toFixed(2)];
  });
  const snap = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await ev(`PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(300); resetSpawner(dist + 2000); SP.cursor = dist + 2000; for (const o of OBS) o.gone = true;`);
  await step(120);
  const settle = async () => { await ev(`PL.roll = 0; PL.flip = 0; PL.sideT = -1; MV.laneT = 9; MV.pickT = 9; MV.fxT = 9; MV.fxNext = 99; clearPU();`); await step(50); };
  const fam = only ? only.split(',') : ['lane', 'roll', 'jump', 'sj', 'flip', 'air', 'pick', 'fx'];
  if (fam.includes('lane')) for (let v = 0; v < 5; v++) { await settle(); await ev(`if (PL.lane > 0) { PL.lane = -1; PL.x = laneX(-1); } AV.lane.q = [${v}]; doAction('right');`); await step(10); await cam(0.6, 4.6, 0.8, 34); await snap('lane' + v); }
  if (fam.includes('roll')) for (let v = 0; v < 5; v++) {
    await settle(); await ev(`AV.roll.q = [${v}]; doAction('down');`); let mx = -9;
    for (let f = 0; f < 40; f += 2) { await step(2); const t = await top(); if (t[0] > mx) mx = t[0]; if (f === 14) { await cam(0.75, 4.4, 0.6, 34); await snap('roll' + v); } }
    console.log('roll', v, 'max top over the roll', mx);
  }
  if (fam.includes('jump')) for (let v = 0; v < 5; v++) { await settle(); await ev(`AV.jump.q = [${v}]; doAction('up');`); await step(12); await cam(1.57, 4.8, 0.8, 34); await snap('jump' + v + 'a'); await step(22); await cam(1.57, 4.8, 0.8, 34); await snap('jump' + v + 'b'); await step(40); }
  if (fam.includes('sj')) for (let v = 0; v < 5; v++) { await settle(); await ev(`activatePU('sjump'); MV.pickT = 9; AV.sj.q = [${v}]; doAction('up');`); await step(24); await cam(1.2, 5.5, 0.8, 38); await snap('sj' + v + 'a'); await step(18); await cam(1.2, 5.5, 0.8, 38); await snap('sj' + v + 'b'); await step(60); }
  if (fam.includes('flip')) for (let v = 0; v < 5; v++) { await settle(); await ev(`PL.air = true; PL.vy = 13; AV.flip.q = [${v}]; startFlip();`); await step(20); await cam(1.2, 5.2, 0.8, 38); await snap('flip' + v); await step(60); }
  if (fam.includes('air')) for (let v = 0; v < 4; v++) { await settle(); await ev(`if (PL.lane > 0) { PL.lane = -1; PL.x = laneX(-1); } PL.air = true; PL.vy = 12; AV.air.q = [${v}]; doAction('right');`); await step(12); await cam(0.6, 5, 0.8, 36); await snap('air' + v); await step(60); }
  if (fam.includes('pick')) for (let v = 0; v < 5; v++) { await settle(); await ev(`AV.pick.q = [${v}]; activatePU('magnet');`); await step(18); await cam(0.6, 4.4, 0.9, 34); await snap('pick' + v); }
  if (fam.includes('fx')) for (let v = 0; v < 5; v++) { await settle(); await ev(`MV.fx = ${v}; MV.fxT = 0;`); await step(30); await cam(0.6, 4.4, 0.9, 34); await snap('fx' + v); }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
