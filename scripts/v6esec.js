// v6-E: train runs and section signs from the run camera
// node scripts/v6esec.js <build> <outDir>
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3]; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n, re) => page.evaluate(([n, re]) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % re === re - 1) X.render(1 / 60); } }, [n, re || 1]);
  const shot = async (name) => { await page.screenshot({ path: path.join(OUT, name + '.png') }); const d = await page.evaluate(() => Math.round(window.__px().dist)); console.log(name, d); };
  const go = (D) => page.evaluate((D) => { const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + 400); X.SP.cursor = D + 400; for (let i = 0; i < 70; i++) { X.update(1 / 60); if (i % 10 === 9) X.render(1 / 60); } }, D);
  const place = (rows, dz) => page.evaluate(([rows, dz]) => { const X = window.__px(); X.placePattern(rows, X.dist + dz, false); }, [rows, dz]);
  const TR = ['c..', 'cBB', 'LBB', 'c.B', 'c.B', 'ccB', '.c.', 'Bc.', 'BH.', 'Bc.', 'Bc.', 'Bcc', '..c', '.Bc', 'BBL', 'B.c', 'B.c', 'Bcc'];
  for (const [n, D] of [['tr_forest', 2400], ['tr_swamp', 4400], ['tr_clock', 7300], ['tr_core', 10300]]) {
    await go(D); await place(TR, 22);
    await step(20, 10); await shot(n + '_0'); await step(40, 10); await shot(n + '_1');
  }
  // section signs: a natural run, shots as the first sign comes up (warm → first section at 150 m)
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(3020); X.resetSpawner(3060); });
  for (let k = 0; k < 6; k++) { await step(45, 15); await shot('sign_' + k); }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
