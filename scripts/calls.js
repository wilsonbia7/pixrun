// Draw-call breakdown: shadow pass vs main pass vs post, and main-pass draws by object key (frustum-tested).
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2] || 'build/dbg');
  await page.evaluate(() => { window.__px().idleWarm(60000); window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  for (const d of [300, 2300, 4300]) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d);
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const X = window.__px(), R = X.renderer, sm = R.shadowMap, o1 = sm.render, o2 = R.render;
      let sh = 0; const per = [];
      sm.render = function (...a) { const c0 = R.info.render.calls; o1.apply(sm, a); sh += R.info.render.calls - c0; };
      R.render = function (s, c) { const c0 = R.info.render.calls; o2.call(R, s, c); per.push((s === X.scene ? 'scene' : 'q') + ':' + (R.info.render.calls - c0)); };
      X.update(1 / 60); X.render(1 / 60);
      sm.render = o1; R.render = o2;
      // main-pass draws by key (frustum test)
      const cam = X.scene.children.find((o) => o.isCamera) || null;
      const fr = new THREE.Frustum(), m = new THREE.Matrix4();
      const camera = window.__cam || null;
      return { shadow: sh, per: per.join(' '), total: R.info.render.calls };
    });
    console.log(d, JSON.stringify(r));
  }
  console.log('errors:', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
