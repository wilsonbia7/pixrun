// ambience check: force each event of EV_LIST at a distance where it belongs, bring it into view, save a frame
// node evshots.js <root> <outDir>
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const PLAN = [[0, 1500, 'crows'], [1, 1050, 'bats'], [2, 1600, 'eagle'], [3, 3800, 'serpent'], [6, 1050, 'wolf'], [7, 1100, 'stag'], [8, 2300, 'wisps'], [9, 1550, 'balbal'], [10, 1650, 'roost']];
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const [i, d, name] of PLAN) {
    for (const rel of [48, 30, 18]) {
      const r = await page.evaluate(([i, d, rel]) => {
        const X = window.__px(), E = X.ev; window.PIXRUN.jump(d); X.resetSpawner(d + 20); for (let k = 0; k < 30; k++) X.update(1 / 60);
        let ok = false, tries = 0; while (tries++ < 12) { E.resetEvents(); ok = E.EV_LIST[i].c(); E.EV_LIST[i].f(); if (E.ROADEV.length || E.EVT.length) break; for (let k = 0; k < 40; k++) X.update(1 / 60); }
        const ev = E.ROADEV.length ? E.ROADEV[E.ROADEV.length - 1] : E.EVT[E.EVT.length - 1];
        if (E.ROADEV.length) { let g = 0; while (ev.z - X.dist > rel && g++ < 900) X.update(1 / 60); } else { ev.t = 0; if ('x' in ev) ev.x = (ev.dir || 1) * (rel - 40) * 0.5; for (let k = 0; k < 60; k++) X.update(1 / 60); }
        X.render(1 / 60);
        return { ok, n: E.EVT.length + E.ROADEV.length, rel: Math.round((ev.z || 0) - X.dist), x: ev.x, side: ev.side };
      }, [i, d, rel]);
      console.log(name, rel, JSON.stringify(r));
      await page.screenshot({ path: path.join(OUT, name + '_' + rel + '.png') });
    }
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
