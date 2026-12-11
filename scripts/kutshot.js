// V8-A Kut light pictures: node kutshot.js <root> <outDir> — a revive (the pillar, the glow, the ring running out) and a shield hit
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const st = () => ev('JSON.stringify({s: PIXRUN.state(), inv: +PL.inv.toFixed(2), kut: +U.uKut.value.toFixed(2), segs: KUT.segs.filter((s) => s.visible).length, pT: +KUT.pT.toFixed(2), vis: RIG.root.visible})');
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png') }); console.log('shot', n, await st()); };
  await ev('PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(700)'); await step(120); await ev('PIXRUN.god(false)');
  await page.evaluate(() => window.__px().life.die('crash')); await step(95);
  console.log('state', await st());
  await ev('PIXRUN.revive()');
  for (const [n, k] of [['k1', 3], ['k2', 6], ['k3', 10], ['k4', 25], ['k5', 50], ['k6', 60], ['k7', 50], ['k8', 40]]) { await step(k); await shot(n); }
  await step(30); await shot('k9_end');
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
