// Slime hero screenshots: menu (front), run, slide, jump, flip phases, side roll, jetpack, ghost.
const { open, sim, errors } = require('./lib');
const path = require('path'), fs = require('fs');
(async () => {
  const OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(process.argv[2], { dpr: 2 });
  const shot = async (n, clip) => page.screenshot({ path: path.join(OUT, n + '.png'), clip });
  const hero = { x: 95, y: 470, width: 200, height: 330 };
  await page.waitForTimeout(2500);
  await shot('menu');
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });   // freeze the real loop: only sim() advances time
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  await sim(page, 260, 1 / 60, 20);
  await page.evaluate(() => window.PIXRUN.jump(150));
  await sim(page, 120, 1 / 60, 20);
  for (let i = 0; i < 3; i++) { await step(7); await shot('run' + i, hero); }
  await page.evaluate(() => window.__px().doAction('down'));
  await step(12); await shot('slide', hero);
  await sim(page, 60, 1 / 60, 10);
  await page.evaluate(() => window.__px().doAction('up'));
  await step(12); await shot('jump', { x: 95, y: 330, width: 200, height: 470 });
  await sim(page, 50, 1 / 60, 10);
  await page.evaluate(() => window.PIXRUN.pu('sjump'));
  await sim(page, 30, 1 / 60, 10);
  await page.evaluate(() => window.__px().doAction('up'));
  const fl = [];
  for (let i = 0; i < 6; i++) { await step(i ? 7 : 6); fl.push(await page.evaluate(() => { const P = window.__px().PL; return [+P.flip.toFixed(2), +P.flipT.toFixed(2), +P.flipDur.toFixed(2), P.flipN, +P.y.toFixed(2)]; })); await shot('flip' + i, { x: 45, y: 200, width: 300, height: 600 }); }
  console.log('flip', JSON.stringify(fl));
  await sim(page, 60, 1 / 60, 10);
  await page.evaluate(() => window.__px().doAction('up'));
  await sim(page, 10, 1 / 60, 1);
  await page.evaluate(() => window.__px().doAction('left'));
  for (let i = 0; i < 3; i++) { await step(5); await shot('side' + i, { x: 0, y: 250, width: 390, height: 550 }); }
  await sim(page, 80, 1 / 60, 10);
  await page.evaluate(() => window.PIXRUN.pu('jetpack'));
  await sim(page, 90, 1 / 60, 10); await step(1); await shot('jet');
  await sim(page, 420, 1 / 60, 30);
  await page.evaluate(() => window.PIXRUN.pu('ghost'));
  await sim(page, 30, 1 / 60, 5); await step(1); await shot('ghost', hero);
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
