// Screenshots of the zone hazards, placed by hand in front of the hero. Usage: node hshots.js <root> <outPrefix> [dpr]
const { open, errors } = require('./lib');
(async () => {
  const [root, pre, dpr] = [process.argv[2], process.argv[3], +(process.argv[4] || 2)];
  const { page, logs, close } = await open(root, { dpr });
  const zones = await page.evaluate(() => { const X = window.__px(), out = []; for (let b = 0; b < 20; b++) out.push(X.zoneAt(b * 100 + 50)); return out; });
  console.log('zones per 100 m block:', zones.join(''));
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3500);
  const sets = [
    ['bridge', 1300, [['plankgap', 0, 9], ['mosslog', -1, 16], ['plankgap', 1, 22]]],
    ['ford', 300, [['roller', 0, 8], ['deeppool', -1, 14], ['roller', 1, 21]]],
    ['ruin', 6900, [['column', -1, 9], ['ruinarch', 0, 12], ['spikepit', 1, 17], ['wall', 0, 24]]]
  ];
  for (const [name, z, items] of sets) {
    await page.evaluate((d) => window.PIXRUN.jump(d), z + 30);
    await page.waitForTimeout(1500);
    const r = await page.evaluate((items) => {
      window.__noLoop = true;
      const X = window.__px(), d = X.dist;
      for (const o of X.OBS) if (o.z2 > d - 2 && o.z1 < d + 60 && !o.gone) { o.gone = true; if (o.obj) o.obj.visible = false; }
      for (const c of X.COINS) if (c.z > d && c.z < d + 60 && c.obj) c.obj.visible = false;
      const placed = [];
      for (const [k, lane, a] of items) {
        if (k === 'wall') { const g = X.blockObj(0, false, 4, 'ruin'); g.position.set(X.laneX(lane), 0, X.zOf(d + a)); placed.push('wall'); continue; }
        X.addObs(k, lane, d + a, 0); placed.push(k);
      }
      for (let i = 0; i < 3; i++) X.render(0.016);
      return { placed, zone: X.zoneAt(d + 15), dist: d };
    }, items);
    console.log(name, JSON.stringify(r));
    await page.screenshot({ path: pre + '_' + name + '.png' });
    await page.evaluate(() => { window.__noLoop = false; });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
