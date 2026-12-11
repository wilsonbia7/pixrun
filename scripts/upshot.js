// V7-A skills page: node upshot.js <build> <outdir> — menu with the YETENEKLER button, the page, two purchases, a refused one
const { open, errors } = require('./lib');
(async () => {
  const [root, out] = process.argv.slice(2);
  require('fs').mkdirSync(out, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.__ev("SAVE.coins = 5000; SAVE.upMag = 0; SAVE.upShd = 0; SAVE.upJet = 0; SAVE.upSj = 0;"));
  await page.waitForTimeout(300);
  await page.screenshot({ path: out + '/1_menu.png' });
  await page.evaluate(() => window.__ev("onButton('upOpen')"));
  await page.waitForTimeout(300);
  await page.screenshot({ path: out + '/2_page.png' });
  const r = await page.evaluate(() => window.__ev(`onButton('up1'); onButton('up1'); onButton('up0'); const a = JSON.stringify({ coins: SAVE.coins, shd: SAVE.upShd, mag: SAVE.upMag, dur: PU_DUR }); onButton('up1'); a`));
  console.log(r);
  await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/3_bought.png' });
  const st = await page.evaluate(() => window.__ev("onButton('upNone'); const s1 = STATE; onButton('upClose'); [s1, STATE, UPUI.open, JSON.parse(localStorage.getItem(SAVE_KEY)).upShd]"));
  console.log('after outside tap / close:', JSON.stringify(st));
  await page.evaluate(() => window.__ev("PIXRUN.start()"));
  await page.waitForTimeout(800);
  console.log('run shield dur', await page.evaluate(() => window.__ev("activatePU('shield'); [PU_DUR.shield, ACTIVE.shield]")));
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
