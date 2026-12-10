const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], {});
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  await sim(page, 300, 1 / 60, 0);
  const r = await page.evaluate(() => {
    const X = window.__px(), P = X.PL, out = [];
    for (let i = 0; i < 120 && P.air; i++) X.update(1 / 60);
    X.doAction('down');
    for (let i = 0; i < 40; i++) { X.update(1 / 60); X.render(1 / 60); if (i % 5 === 0) out.push(['slide', i, P.roll.toFixed(2), (P.slideK || 0).toFixed(2), X.RIG.skirt.scale.x.toFixed(2), X.RIG.skirt.visible, P.air, P.y.toFixed(2)].join(' ')); }
    for (let i = 0; i < 60; i++) X.update(1 / 60);
    X.doAction('up');
    for (let i = 0; i < 10; i++) X.update(1 / 60);
    X.doAction(P.lane > -1 ? 'left' : 'right');
    for (let i = 0; i < 30; i++) { X.update(1 / 60); if (i % 5 === 0) out.push(['side', i, P.x.toFixed(2), P.y.toFixed(2), P.sideT.toFixed(2), P.lane].join(' ')); }
    return out;
  });
  console.log(r.join('\n')); console.log('errors', errors(logs)); await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
