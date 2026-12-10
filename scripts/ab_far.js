// A/B: same frame rendered with near deco vs. all-far (sparse) deco, to judge how far the cheap version can come.
const { open, errors } = require('./lib');
const fs = require('fs');
(async () => {
  const { page, logs, close } = await open(process.argv[2] || 'build/dbg', { dpr: 3 });
  const out = process.argv[3] || 'shots/v1/ab';
  await page.evaluate(() => { window.__px().idleWarm(60000); window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  for (const d of [300, 1050]) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d);
    await page.waitForTimeout(2500);
    const [a, b] = await page.evaluate(() => {
      const X = window.__px(), c = X.renderer.domElement, grab = () => c.toDataURL('image/png');
      X.setQ(0, false);
      X.render(0); const a = grab();
      X.QUAL.sparse = true; for (const t of X.TILES) t.far = null; X.render(0); const b = grab();
      X.QUAL.sparse = false; for (const t of X.TILES) t.far = null;
      return [a, b];
    });
    fs.writeFileSync(out + '_' + d + '_near.png', Buffer.from(a.split(',')[1], 'base64'));
    fs.writeFileSync(out + '_' + d + '_far.png', Buffer.from(b.split(',')[1], 'base64'));
  }
  console.log('errors:', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
