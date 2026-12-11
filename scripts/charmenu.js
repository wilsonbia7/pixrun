// menu + running screenshots for chosen characters: node charmenu.js <root> <outDir> [ids]
const { open, errors } = require('./lib');
(async () => {
  const [root, out, ids] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.waitForTimeout(3000);
  const fit = await page.evaluate(() => window.__ev(`(() => { const w = Math.min(W - 64, 210); return CHARS.map((c) => [c.id, textW(c.name, 2) <= w - 12 ? 2 : 1, textW(c.name, 1), textW(c.sub, 1), w]); })()`));
  console.log('W', await page.evaluate(() => window.__ev('W')), 'fit', JSON.stringify(fit.filter((f) => f[3] > f[4] - 4 || f[2] > f[4] - 4)));
  const list = (ids || '').split(',').filter(Boolean).map(Number);
  for (const i of list) {
    await page.evaluate((i) => window.__ev(`switchChar(${i} - (SAVE.char || 0))`), i);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/m${i}.png` });
  }
  // start a run with the last one and shoot it running
  await page.evaluate(() => window.__ev('startRun ? startRun() : onButton("play")'));
  for (let k = 0; k < 3; k++) { await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/r${k}.png` }); }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
