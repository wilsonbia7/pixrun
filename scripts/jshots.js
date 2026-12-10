// Screenshots: crate alley + bounce chain ahead, then mid-hop. Usage: node jshots.js <root> <outPrefix> [dpr]
const { open, errors } = require('./lib');
(async () => {
  const [root, pre, dpr] = [process.argv[2], process.argv[3], +(process.argv[4] || 2)];
  const { page, logs, close } = await open(root, { dpr });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.PIXRUN.jump(380));
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    window.__noLoop = true;
    const X = window.__px(), d = X.dist;
    for (const o of X.OBS) if (!o.gone) { o.gone = true; if (o.obj) o.obj.visible = false; }
    X.COINS.length = 0;
    X.addObs('crate', 0, d + 9, 0); X.addObs('crate', -1, d + 13, 0); X.addObs('crate', 1, d + 13, 0);
    const ci = X.PATS.findIndex((p) => p.slice(1).some((r) => r.includes('P')));
    X.placePattern(X.PATS[ci].slice(1), d + 16, true);
    for (let i = 0; i < 3; i++) X.render(1 / 60);
  });
  await page.screenshot({ path: pre + '_ahead.png' });
  // run into the chain: steer to each next pad
  const r = await page.evaluate(() => {
    const X = window.__px(), P = X.PL, pads = X.OBS.filter((o) => o.kind === 'bounceshroom' && !o.gone).sort((a, b) => a.z1 - b.z1);
    for (let i = 0; i < 40 && P.lane !== pads[0].lane; i++) { X.doAction(pads[0].lane < P.lane ? 'left' : 'right'); for (let k = 0; k < 12; k++) X.update(1 / 60); }
    let last = null, hops = 0;
    for (let i = 0; i < 600; i++) {
      if (P.hopTz != null && P.hopTz !== last) { last = P.hopTz; hops++; const nx = pads.find((o) => Math.abs((o.z1 + o.z2) / 2 - P.hopTz) < 0.01); if (nx && nx.lane !== P.lane) X.doAction(nx.lane < P.lane ? 'left' : 'right'); }
      X.update(1 / 60);
      if (hops === 2 && P.vy < 2 && P.vy > -1 && P.air) break;
    }
    X.render(1 / 60);
    return { hops, y: +P.y.toFixed(2), vy: +P.vy.toFixed(2) };
  });
  console.log('midhop', JSON.stringify(r));
  await page.screenshot({ path: pre + '_hop.png' });
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
