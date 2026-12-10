// World gate from the run camera: normal and with the jetpack (sign must clear the hero).
const { open, sim, errors } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3]; require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(process.argv[2]);
  const gz = await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(1925); return 0; });
  await sim(page, 90, 1 / 60, 30);
  let g = await page.evaluate(() => { const X = window.__px(); return { dist: X.dist, th: X.themeAt(X.dist) }; });
  console.log('gates', JSON.stringify(g));
  await page.screenshot({ path: path.join(OUT, 'gate_far.png') });
  await sim(page, 60, 1 / 60, 30);
  await page.screenshot({ path: path.join(OUT, 'gate_near.png') });
  await page.evaluate(() => { window.PIXRUN.jump(3910); window.PIXRUN.pu('jetpack'); });
  await sim(page, 150, 1 / 60, 30);
  g = await page.evaluate(() => { const X = window.__px(); return { dist: X.dist, y: X.PL ? X.PL.y : null }; });
  console.log('jet', JSON.stringify(g));
  await page.screenshot({ path: path.join(OUT, 'gate_jet.png') });
  await sim(page, 40, 1 / 60, 20);
  g = await page.evaluate(() => { const X = window.__px(); return { dist: X.dist, y: X.PL ? X.PL.y : null }; });
  console.log('jet2', JSON.stringify(g));
  await page.screenshot({ path: path.join(OUT, 'gate_jet2.png') });
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
