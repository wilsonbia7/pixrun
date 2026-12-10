// Count collapsing sections spawned in bridge zones with a forced chance. Usage: node colcount.js <root> [p]
const { open, errors } = require('./lib');
(async () => {
  const root = process.argv[2], p = +(process.argv[3] || 1);
  const { page, logs, close } = await open(root, { init: `window.__colP = ${p};` });
  const r = await page.evaluate(() => {
    window.__noLoop = true; window.PIXRUN.god(true); window.PIXRUN.start();
    const X = window.__px(), seen = new Set(), zones = {};
    window.PIXRUN.jump(600);
    for (let i = 0; i < 60 * 80 && X.dist < 1850; i++) {
      X.update(1 / 60);
      for (const o of X.OBS) if (o.kind === 'collapse' && !seen.has(o)) { seen.add(o); const b = Math.floor(o.z1 / 100) * 100; zones[b] = (zones[b] || 0) + 1; }
    }
    return { dist: X.dist, count: seen.size, zones, state: X.STATE };
  });
  console.log(JSON.stringify(r), 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
