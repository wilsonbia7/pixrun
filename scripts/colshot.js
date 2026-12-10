// Collapsing boardwalk: warning distances/times at two speeds + screenshots of each phase. Usage: node colshot.js <root> <outPrefix> [dpr]
const { open, errors } = require('./lib');
(async () => {
  const [root, pre, dpr] = [process.argv[2], process.argv[3], +(process.argv[4] || 1)];
  const { page, logs, close } = await open(root, { dpr });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  for (const [d0, shots, pat] of [[1690, true, 0]]) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d0);
    await page.waitForTimeout(800);
    const info = await page.evaluate(([pat]) => {
      window.__noLoop = true;
      const X = window.__px(), d = X.dist;
      X.setSpeed(X.speedFor(d));
      for (const o of X.OBS) if (o.z2 > d - 2 && !o.gone) { o.gone = true; if (o.obj) o.obj.visible = false; }
      X.placePattern(X.COLLAPSE_PATS[pat], d + 78, false);
      const cols = X.OBS.filter((o) => o.kind === 'collapse' && !o.gone);
      return { d, speed: X.speed, zone: X.zoneAt(d + 78), cols: cols.map((o) => [o.lane, +(o.z1 - d).toFixed(1), +(o.z2 - o.z1).toFixed(1)]) };
    }, [pat]);
    console.log('at', Math.round(d0), JSON.stringify(info));
    const marks = shots ? [68, 58, 50, 43, 36, 28] : [];
    const ev = [];
    for (let step = 0; step < 600; step++) {
      const r = await page.evaluate(() => {
        const X = window.__px(); const out = [];
        for (let i = 0; i < 3; i++) {
          const L = X.OBS.filter((o) => o.kind === 'collapse' && !o.gone), before = L.map((o) => o.col.s);
          X.update(1 / 60);
          L.forEach((o, k) => { if (o.col.s !== before[k]) out.push({ lane: o.lane, s: o.col.s, ahead: +(o.z1 - X.dist).toFixed(1), v: +X.speed.toFixed(1), secs: +((o.z1 - X.dist) / X.speed).toFixed(2) }); });
        }
        const c = X.OBS.find((o) => o.kind === 'collapse' && !o.gone);
        return { out, ahead: c ? c.z1 - X.dist : -99, state: X.STATE };
      });
      ev.push(...r.out);
      if (marks.length && r.ahead <= marks[0]) { await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: pre + '_' + marks[0] + 'm.png' }); marks.shift(); }
      if (r.ahead < 5 || r.state !== 'run') break;
    }
    console.log('  events', JSON.stringify(ev));
    await page.evaluate(() => { window.__noLoop = false; });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
