// V28: the boss seen from round the ring. node scripts/v28repro.js build/<name> <boss> <out dir>
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[4];
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  await step(30);
  await ev(`PIXRUN.god(true); meyStart(['${process.argv[3]}'], 0)`); await step(200);
  console.log(await ev("ARN.ph + ' ' + RG.on + ' ' + RG.s"));
  
  for (let L = 0; L <= 9; L += 3) {
    for (let q = 0; q < 3 && L > 0; q++) { await ev('PL.laneT = 1; doAction("right")'); await step(12); }
    await step(30);
    const vis = await ev("(() => { const R = arnRig(); let n = 0, m = 0; R.root.traverse((o) => { if (o.isMesh && o.visible) { n++; if (o.frustumCulled) m++; } }); return n + ' meshes, ' + m + ' culled-able, lane ' + PL.lane + ' oL ' + RG.oL + ' bx ' + ARN.bx.toFixed(1) + ' btx ' + ARN.btx.toFixed(1) + ' xr ' + RG.xr.toFixed(1) + ' haz ' + ARN_HAZ.length; })()");
    console.log(vis);
    await page.screenshot({ path: path.join(OUT, 'side_' + L + '.png') });
  }
  await close();
})();
