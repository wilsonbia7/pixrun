const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const r = await page.evaluate(() => {
    const X = window.__px(), seen = new Set(), ev = [];
    let f = 0;
    while (X.dist < 9000 && f++ < 60000) { X.update(1 / 60); for (const p of X.PUS) if (!seen.has(p)) { seen.add(p); ev.push([Math.round(p.z), +X.runTime.toFixed(0), p.type || p.kind]); } }
    return { ev, t: X.runTime };
  });
  const gaps = r.ev.map((e, i) => i ? e[1] - r.ev[i - 1][1] : e[1]);
  console.log(r.ev.length, 'power-ups in', Math.round(r.t), 's;', JSON.stringify(r.ev)); console.log('time gaps (s, spawn-time):', gaps.join(' '));
  await close();
})();
