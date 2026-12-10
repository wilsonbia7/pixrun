const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2]);
  const r = await page.evaluate(() => {
    const X = window.__px(), out = {};
    for (const v of ['plat', 'ruin', '']) {
      const ts = [];
      for (let rows = 1; rows <= 14; rows++) {
        const t0 = performance.now();
        const o = X.blockObj(0, false, rows + 20, v);   // unseen sizes -> force a fresh build
        ts.push(+(performance.now() - t0).toFixed(1));
        X.poolPut(o);
      }
      out[v || 'plain'] = ts;
    }
    return out;
  });
  for (const k in r) console.log(k.padEnd(6), 'max', Math.max(...r[k]).toFixed(1), 'ms  avg', (r[k].reduce((a, b) => a + b, 0) / r[k].length).toFixed(1), 'ms ', r[k].join(' '));
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
