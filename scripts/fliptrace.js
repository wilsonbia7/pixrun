// Per-frame flip trace inside one evaluate (no real rAF frames interleaved).
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], {});
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await sim(page, 200, 1 / 60, 0);
  const run = (kind) => page.evaluate((kind) => {
    const X = window.__px(), P = X.PL, out = [];
    for (let i = 0; i < 90 && P.air; i++) X.update(1 / 60);
    for (let i = 0; i < 30; i++) X.update(1 / 60);
    if (kind === 'sjump') window.PIXRUN.pu('sjump');
    X.doAction('up');
    for (let i = 0; i < 140; i++) {
      X.update(1 / 60);
      if (i % 4 === 0 || !P.air) out.push([i, +P.y.toFixed(2), +P.vy.toFixed(1), +P.flip.toFixed(2), +P.flipT.toFixed(2), +P.flipDur.toFixed(2), P.flipN, P.flipQ ? 1 : 0, P.air ? 1 : 0].join(' '));
      if (!P.air) break;
    }
    return out;
  }, kind);
  console.log('SJUMP\n' + (await run('sjump')).join('\n'));
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
