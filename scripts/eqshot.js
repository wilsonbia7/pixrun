// eqshot: the TEÇHİZAT page and the hero holding equipped weapons (node scripts/eqshot.js build/<ad> <klasör>)
const { open } = require('./lib');
const fs = require('fs');
(async () => {
  const [root, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  await step(20);
  await page.evaluate(() => window.__ev(`SAVE.eq = { silah: 'balta3', migfer: 'migfer2', zirh: 'zirh1', tilsim: 'tilsim3' }; eqRebuild(); onButton('eqOpen'); eqPick(0); EQUI.sel = 0;`));
  await step(20);
  await page.screenshot({ path: dir + '/eq_page.png', timeout: 300000 });
  await page.evaluate(() => window.__ev(`eqPick(1)`)); await step(10);
  await page.screenshot({ path: dir + '/eq_page_migfer.png', timeout: 300000 });
  for (const w of ['kilic2', 'mizrak3', 'balyoz1', 'yay3', 'asa2', 'cift3']) {
    await page.evaluate((w) => window.__ev(`EQUI.open = false; SAVE.eq.silah = '${w}'; eqRebuild();`), w);
    await step(30);
    await page.screenshot({ path: dir + '/hero_' + w + '.png', clip: { x: 95, y: 300, width: 200, height: 260 }, timeout: 300000 });
  }
  console.log(logs.filter((l) => /error/i.test(l)).join('\n'));
  await close();
})();
