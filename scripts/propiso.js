// isolated look at models: node propiso.js <build> <out.png>
const { open, errors } = require(process.cwd() + '/scripts/lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; window.PIXRUN.jump(9300); });
  const r = await page.evaluate(() => window.__ev(`(() => {
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x6a6488);
    sc.add(new THREE.AmbientLight(0xffffff, 1.4)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(3, 6, 5); sc.add(dl);
    const items = [['neb_pipe', -3.5, 0, 4, 1.2], ['neb_sentry', 2.4, 2.2, 4, 0], ['neb_beacon', 5.2, 0, 4, 0], ['neb_lamp', -1.0, 0, 0, 0]];
    for (const [n, x, y, z, ry] of items) { const g = makeNebProp(n); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); }
    const obs = [['laserbar', -3.4, -6], ['lasergate', 0.6, -6], ['gravvent', 4.6, -6], ['gravramp', -3.4, 10], ['magpad', 0.6, 10], ['springpad', 4.6, 10]];
    for (const [k, x, z] of obs) { const g = makeModel(buildObstacle(k), true); g.position.set(x, 0, z); sc.add(g); }
    const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 100); cam.position.set(0.8, 6, 30); cam.lookAt(0.8, 1.5, -2);
    renderer.setRenderTarget(null); renderer.render(sc, cam); return 'ok';
  })()`));
  await page.screenshot({ path: process.argv[3] });
  console.log(r, 'errors', JSON.stringify(errors(logs))); await close();
})();
