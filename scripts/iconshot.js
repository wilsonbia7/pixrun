// renders the hero head close-ups for the app icons: node scripts/iconshot.js build/<debug build> app/ikon_kaynak
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const grab = (ang, dist, ty, fov) => page.evaluate(([ang, dist, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 100);
    const q = new X.THREE.Quaternion(); X.RIG.body.getWorldQuaternion(q); const f = new X.THREE.Vector3(Math.sin(ang), 0, -Math.cos(ang)).applyQuaternion(q);
    c.position.set(V.x + f.x * dist, V.y + ty + 0.05, V.z + f.z * dist); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
    return 0;
  }, [ang, dist, ty, fov]);
  await step(90);
  await ev('switchChar(0)'); await step(70);
  const out = [];
  for (const [n, a, d, ty, fov] of [['a', 0.35, 2.2, 1.25, 30], ['d', 0.35, 3.3, 1.25, 30]]) {
    await grab(a, d, ty, fov); const el = await page.$('#g'); await el.screenshot({ path: path.join(OUT, 'head_' + n + '.png') }); out.push(n);
  }
  console.log(JSON.stringify(out), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
