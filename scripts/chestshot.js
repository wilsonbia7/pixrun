// chestshot: the SANDIKLAR tab, the opening scene (İLAHİ forced) and the TEÇHİZAT page with weapon looks
const { open } = require('./lib');
const fs = require('fs');
(async () => {
  const [root, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const shot = (n) => page.screenshot({ path: dir + '/' + n + '.png', timeout: 300000 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  await step(10);
  await page.evaluate(() => window.__ev(`SAVE.coins = 20000; SAVE.keys = 3; onButton('shOpen'); onButton('shTab2'); onButton('chSel5');`));
  await step(10); await shot('ch_tab');
  await page.evaluate(() => window.__ev(`(() => { const r = Math.random; Math.random = () => 0.999; chestBuy(5, false); Math.random = r; })()`));
  await step(30); await shot('ch_shake');
  await step(45); await shot('ch_open');
  await step(60); await shot('ch_reveal');
  await page.evaluate(() => window.__ev(`choTap(); onButton('shClose'); SAVE.eq = { silah: 'kilic2' }; eqCalc(); SAVE.wskin = 'varak'; eqRebuild(); onButton('eqOpen');`));
  await step(30); await shot('eq_skins');
  console.log(logs.filter((l) => /error/i.test(l)).join('\n'));
  await close();
})();
