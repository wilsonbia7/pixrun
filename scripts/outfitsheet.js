// every character in its four outfits (front 3/4, straight render): node outfitsheet.js <build> <outdir> [i,j,...]
// then: python3 outfitsheet.py <outdir> <sheet.png>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, only] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1, w: 600, h: 900 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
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
  await step(60);
  await page.evaluate(() => { const X = window.__px(); for (const c of document.querySelectorAll('canvas')) if (c !== X.renderer.domElement) c.style.visibility = 'hidden'; });
  const n = await ev('CHARS.length');
  const ids = only ? only.split(',').map(Number) : [...Array(n).keys()];
  const vp = page.viewportSize();
  const clip = { x: Math.round(vp.width * 0.25), y: Math.round(vp.height * 0.1), width: Math.round(vp.width * 0.5), height: Math.round(vp.height * 0.8) };
  for (const i of ids) for (let k = 0; k < 4; k++) {
    await ev(`OF.view[CHARS[${i}].id] = ${k}; switchChar(${i})`); await step(50);
    await cam(0.5, 3.6, 0.78, 30); await page.screenshot({ path: path.join(OUT, `o${String(i).padStart(2, '0')}_${k}.png`), clip });
  }
  console.log('outfits', ids.join(','), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
