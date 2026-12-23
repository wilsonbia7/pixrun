// every character (or the given indices): front 3/4, back 3/4 and a head close-up, rendered straight (no pixel pass), cropped
// node charsheet.js <build> <outdir> [i,j,...]   then: python3 charsheet.py <outdir> <sheet.png>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, only] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1, w: 600, h: 900 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i > n - 3) X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const cam = (ang, dist, ty, fov) => page.evaluate(([ang, dist, ty, fov]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(fov, X.camera.aspect, 0.05, 100));
    c.fov = fov; c.aspect = X.camera.aspect;
    const q = new X.THREE.Quaternion(); X.RIG.body.getWorldQuaternion(q); const f = new X.THREE.Vector3(Math.sin(ang), 0, -Math.cos(ang)).applyQuaternion(q);
    c.position.set(V.x + f.x * dist, V.y + ty + 0.05, V.z + f.z * dist); c.lookAt(V.x, V.y + ty, V.z); c.updateProjectionMatrix();
    if (!window.__big) { window.__big = 1; X.renderer.setSize(600, 900, false); }
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
  }, [ang, dist, ty, fov]);
  const snap = (n, clip) => page.screenshot({ timeout: 100000, path: path.join(OUT, n + '.png'), clip });
  await step(90);
  await page.evaluate(() => { const X = window.__px(); for (const c of document.querySelectorAll('canvas')) if (c !== X.renderer.domElement) c.style.visibility = 'hidden'; const r = X.renderer, el = r.domElement; window.__rs = [el.width, el.height, r.getPixelRatio()]; });
  console.log('renderer', JSON.stringify(await page.evaluate(() => window.__rs)));
  const n = await ev('CHARS.length');
  const ids = only ? only.split(',').map(Number) : [...Array(n).keys()];
  const vp = page.viewportSize();
  const clip0 = { x: Math.round(vp.width * 0.2), y: Math.round(vp.height * 0.08), width: Math.round(vp.width * 0.6), height: Math.round(vp.height * 0.84) };
  for (const i of ids) {
    await ev(`switchChar(${i})`); await step(70);
    await cam(0.55, 3.6, 0.78, 30); await snap(`c${i}_a`);
    await cam(2.5, 3.6, 0.78, 30); await snap(`c${i}_b`);
    await cam(0.3, 1.5, 1.28, 30); await snap(`c${i}_h`);
  }
  console.log('chars', ids.join(','), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
