// FOV check on several screen shapes: all three lanes must stay in view. Usage: node aspects.js <root> <outPrefix>
const { open, errors } = require('./lib');
(async () => {
  const [root, pre] = [process.argv[2], process.argv[3]];
  for (const [w, h, tag] of [[360, 800, '20x9'], [412, 915, '20x9b'], [390, 844, 'base'], [768, 1024, 'tablet'], [600, 960, '16x10']]) {
    const { page, logs, close } = await open(root, { w, h });
    await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
    await page.waitForTimeout(6000);
    const r = await page.evaluate(() => {
      const X = window.__px(), cam = X.camera, V = new X.THREE.Vector3();
      // project the outer lane edges 6 m ahead of the hero at road level: x = ±(2.6 + 1.15)
      const pts = [-3.75, 3.75].map((x) => { V.set(x, 0, -6); V.project(cam); return +V.x.toFixed(3); });
      return { fov: +cam.fov.toFixed(1), aspect: +cam.aspect.toFixed(3), edgesNdc: pts };
    });
    await page.screenshot({ path: pre + '_' + tag + '.png' });
    console.log(tag, w + 'x' + h, JSON.stringify(r), 'errors', JSON.stringify(errors(logs)));
    await close();
  }
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
