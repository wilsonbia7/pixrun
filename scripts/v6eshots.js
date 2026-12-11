// v6-E: the biome traps from the run camera, staged as patterns ahead of the runner, shot as they approach
// node scripts/v6eshots.js <build> <outDir> [setPrefix]
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3]; require('fs').mkdirSync(OUT, { recursive: true });
const PICK = process.argv[4] || '';
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n, re) => page.evaluate(([n, re]) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % re === re - 1) X.render(1 / 60); } }, [n, re || 1]);
  const shot = async (name) => { await page.screenshot({ path: path.join(OUT, name + '.png') }); const i = await page.evaluate(() => { const X = window.__px(); return { d: Math.round(X.dist), v: Math.round(X.speed), th: X.curTheme, obs: X.OBS.length, a: X.OBS.filter((o) => o.type !== 'deco').map((o) => Math.round((o.z1 + o.z2) / 2 - X.dist)).slice(0, 4) }; }); console.log(name, JSON.stringify(i)); };
  const go = (D) => page.evaluate((D) => { const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + 400); X.SP.cursor = D + 400; if (X.neb) X.neb.resetProps(D); for (let i = 0; i < 70; i++) { X.update(1 / 60); if (i % 10 === 9) X.render(1 / 60); } }, D);
  const place = (rows, dz) => page.evaluate(([rows, dz]) => { const X = window.__px(); X.placePattern(rows, X.dist + dz, false); return X.OBS.length; }, [rows, dz]);
  // [name, world, dayDist, rows, dz, frames between shots]
  const SETS = [
    ['sw_geyser', 1, 4300, ['...', 'G.G', '...', '...', '.G.'], 30, [30, 40, 30]],
    ['sw_cauldron', 1, 4300, ['...', '.Y.', '...', '...', 'Y.Y'], 30, [30, 40, 30]],
    ['sw_drift', 1, 4300, ['...', 'O.O', '...', '...', '.O.'], 30, [30, 40, 30]],
    ['sw_rot', 1, 4300, ['...', 'X.c', 'X.c', 'XXc', '...'], 30, [30, 40, 30]],
    ['ck_piston', 2, 7100, ['...', 'GG.', '...', '...', '..G'], 30, [30, 40, 30]],
    ['ck_pend', 2, 7100, ['...', 'Y.Y', '...', '...', '.Y.'], 30, [30, 40, 30]],
    ['ck_sweep', 2, 7100, ['...', 'W..', '...', '...', '...'], 70, [60, 45, 30]],
    ['ck_sweeph', 2, 7100, ['...', 'w..', '...', '...', '...'], 70, [60, 45, 30]],
    ['ck_gear', 2, 7100, ['...', 'O.O', '...', '...', '.O.'], 30, [30, 40, 30]],
    ['ck_crack', 2, 7100, ['...', 'X.c', 'X.c', 'XXc', '...'], 30, [30, 40, 30]],
    ['cr_crack', 3, 10000, ['...', 'X.c', 'X.c', 'XXc', '...'], 30, [30, 40, 30]]
  ];
  for (const [n, th, D, rows, dz, fr] of SETS.filter((s) => !PICK || s[0].startsWith(PICK))) {
    for (const [tod, DD] of [['day', D], ['night', D + 866]]) {
      if (tod === 'night' && !/sw_geyser|ck_piston|ck_pend|sw_cauldron|ck_crack|cr_crack/.test(n)) continue;
      await go(DD); await place(rows, dz);
      for (let k = 0; k < fr.length; k++) { await step(fr[k], 10); await shot(n + '_' + tod + '_' + k); }
    }
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
