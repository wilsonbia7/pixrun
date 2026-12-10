// Screenshots: menu, pause panel, and each world, at a phone-like DPR. Usage: node shots.js <root> <outPrefix> [dpr]
const { open, errors } = require('./lib');
(async () => {
  const [root, pre, dpr] = [process.argv[2], process.argv[3], +(process.argv[4] || 3)];
  const { page, logs, close } = await open(root, { dpr });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: pre + '_menu.png' });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(4000);
  for (const [d, name] of [[300, 'jungle'], [1050, 'jungle_night'], [2300, 'canyon'], [4300, 'moon']]) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d);
    await page.waitForTimeout(3000);
    await page.screenshot({ path: pre + '_' + name + '.png' });
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(800);
  await page.screenshot({ path: pre + '_pause.png' });
  console.log('state', await page.evaluate(() => window.PIXRUN.state()), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
