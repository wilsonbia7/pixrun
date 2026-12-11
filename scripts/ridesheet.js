// the horse and the bird with their rider, rendered straight from a few angles: node ridesheet.js <build> <outdir> [char]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, ch] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1, w: 600, h: 900 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const until = async (cond, max = 3000) => { for (let i = 0; i < max; i += 10) { if (await ev(cond)) return true; await step(10); } return false; };
  const cam = (ang, dist, ty, fov) => page.evaluate(([ang, dist, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 200));
    c.fov = fov; c.aspect = X.camera.aspect;
    const f = new X.THREE.Vector3(Math.sin(ang), 0, -Math.cos(ang));
    c.position.set(V.x + f.x * dist, V.y + ty + dist * 0.12, V.z + f.z * dist); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    if (!window.__big) { window.__big = 1; X.renderer.setSize(600, 900, false); }
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [ang, dist, ty, fov]);
  const snap = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await page.evaluate(() => { const X = window.__px(); for (const c of document.querySelectorAll('canvas')) if (c !== X.renderer.domElement) c.style.visibility = 'hidden'; });
  if (ch) await ev(`switchChar(${ch})`);
  await ev('PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(2230)');
  await until("HORSE.ph === 'ride'"); await step(40);
  const views = [[0.0, 4.2, 0.9], [0.7, 4.2, 0.9], [PI2 = Math.PI / 2, 4.4, 0.9], [2.4, 4.2, 0.9], [Math.PI, 4.2, 0.9], [0.4, 1.9, 1.5]];
  for (let i = 0; i < views.length; i++) { await step(3); await cam(views[i][0], views[i][1], views[i][2], 32); await snap('h' + i); }
  await ev('doAction("up")'); await step(16); await cam(Math.PI / 2, 4.6, 0.9, 34); await snap('h_air');
  await ev('PIXRUN.start(); PIXRUN.jump(3150)');
  await until("ANKA.ph === 'carry'"); await step(80);
  const av = [[0.0, 8, 0.6], [0.8, 8, 0.6], [Math.PI / 2, 8, 0.6], [2.5, 8, 1.2], [Math.PI, 9, 1.5], [0.4, 2.6, 1.2]];
  for (let i = 0; i < av.length; i++) { await step(3); await cam(av[i][0], av[i][1], av[i][2], 40); await snap('a' + i); }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
