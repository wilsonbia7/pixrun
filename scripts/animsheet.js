// V29: filmstrips of the hero's movement, side and back views. node scripts/animsheet.js <build> <outdir> [char index]
// then: python3 scripts/animsheet.py <outdir> <sheet.png>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, ch] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1, w: 400, h: 600 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const tick = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const cam = (ang, dist, ty) => page.evaluate(([ang, dist, ty]) => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__hc || (window.__hc = new X.THREE.PerspectiveCamera(30, X.camera.aspect, 0.05, 100));
    c.aspect = X.camera.aspect; const f = new X.THREE.Vector3(Math.sin(ang), 0, -Math.cos(ang));
    c.position.set(V.x + f.x * dist, (window.__gy || V.y) + ty, V.z + f.z * dist); c.lookAt(V.x, (window.__gy || V.y) + ty, V.z); c.updateProjectionMatrix();
    const hid = []; for (const o of X.scene.children) if (o !== X.RIG.root && !o.isLight && o.visible) { o.visible = false; hid.push(o); }
    const bg = X.scene.background; X.scene.background = new X.THREE.Color(0x2a2f3a);
    X.renderer.setRenderTarget(null); X.renderer.render(X.scene, c);
    for (const o of hid) o.visible = true; X.scene.background = bg;
  }, [ang, dist, ty]);
  const snap = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await tick(60);
  if (ch) { await ev(`switchChar(${ch})`); await tick(30); }
  await page.evaluate(() => { const X = window.__px(); for (const c of document.querySelectorAll('canvas')) if (c !== X.renderer.domElement) c.style.visibility = 'hidden'; });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await tick(240);
  await ev('OBS.length = 0; GOD = true');
  await page.evaluate(() => { window.__gy = window.__px().RIG.root.position.y; });
  // one stride, 10 frames, from the side
  const per = await ev('2 * Math.PI / (7 + speed * 0.42)');
  for (let i = 0; i < 10; i++) { await ev('OBS.length = 0'); await page.evaluate((t) => { const X = window.__px(); const n = Math.max(1, Math.round(t * 60)); for (let k = 0; k < n; k++) { X.update(t / n); X.render(t / n); } }, per / 10); await cam(Math.PI / 2, 5.2, 0.95); await snap('run_' + i); }
  // a lane change, from behind
  const seq = async (name, act, n, every, ang) => { await ev('OBS.length = 0'); await tick(30); await page.evaluate((a) => window.PIXRUN.act(a), act); for (let i = 0; i < n; i++) { await tick(every); await cam(ang, 6, 0.95); await snap(name + '_' + i); } };
  await ev('PL.lane = 0; PL.x = 0; PL.toX = 0'); await tick(30);
  await seq('lane', 'right', 10, 2, Math.PI);
  await seq('lane2', 'left', 10, 2, Math.PI);
  await seq('jump', 'up', 10, 4, Math.PI / 2);
  await seq('slide', 'down', 10, 4, Math.PI / 2);
  console.log('per', per.toFixed(3), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
