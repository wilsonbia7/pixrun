// v6-D: the new worlds from the run camera: natural runs by day and night, staged obstacles, blocks, movers, ramps and steps
// node scripts/v6dshots.js <build> <outDir> [only]
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3]; require('fs').mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[4] || '';
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n, re) => page.evaluate(([n, re]) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % re === re - 1) X.render(1 / 60); } }, [n, re || 1]);
  const shot = async (name) => { await page.screenshot({ path: path.join(OUT, name + '.png') }); const i = await page.evaluate(() => { const X = window.__px(); return { d: Math.round(X.dist), th: X.curTheme, obs: X.OBS.length, props: X.PROPS.length }; }); console.log('shot', name, JSON.stringify(i)); };
  const go = (D, clear) => page.evaluate(([D, clear]) => { const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + (clear ? 400 : 25)); if (clear) X.SP.cursor = D + 400; if (X.neb) X.neb.resetProps(D); for (let i = 0; i < (clear ? 70 : 3); i++) { X.update(1 / 60); if (clear && i % 10 === 9) X.render(1 / 60); } }, [D, clear]);
  const stage = (D, th, list) => page.evaluate(([D, th, list]) => { const X = window.__px(); for (const [k, lane, dz] of list) X.addObs(k, lane, X.dist + dz - 3, th); return X.OBS.length; }, [D, th, list]);
  const want = (k) => !ONLY || ONLY.split(',').includes(k); const PICK = process.argv[5] || '';
  // natural runs: day and night in every world
  const RUNS = [['w1_day', 4466], ['w1_dusk', 4788], ['w1_night', 5166], ['w2_day', 7266], ['w2_dusk', 7588], ['w2_night', 7966], ['w3_day', 10066], ['w3_night', 10766], ['w0_day', 1666]];
  if (want('runs')) for (const [n, D] of RUNS) { await go(D, false); await step(150, 30); await shot(n + '_a'); await step(110, 30); await shot(n + '_b'); }
  // staged obstacles
  const SETS = {
    sw_low: [1, [['sw_root', -1, 12], ['sw_stakes', 0, 17], ['sw_bones', 1, 22]]], sw_high: [1, [['sw_vines', -1, 12], ['sw_net', 0, 17], ['sw_mudpit', 1, 15]]],
    sw_small: [1, [['sw_toadstool', -1, 10], ['sw_lily', 0, 12], ['sw_toadstool', 1, 14], ['sw_lily', 1, 18]]],
    ck_low: [2, [['ck_gear', -1, 12], ['ck_rubble', 0, 17], ['ck_bell', 1, 22]]], ck_high: [2, [['ck_beam', -1, 12], ['ck_hands', 0, 17], ['ck_crack', 1, 15]]],
    ck_small: [2, [['ck_cog', -1, 10], ['ck_lamp', 0, 12], ['ck_cog', 1, 14], ['ck_lamp', 1, 18]]],
    fo_low: [0, [['mosslog', -1, 10], ['boulder', 0, 14], ['stumps', 1, 18]]], fo_high: [0, [['vinearch', -1, 10], ['logbridge', 0, 14], ['bog', 1, 12]]],
    fo_small: [0, [['shrooms', -1, 9], ['thorn', 0, 11], ['shrooms', 1, 13]]],
    cr_mix: [3, [['crystals', -1, 12], ['crystalarch', 0, 17], ['shard', 1, 14]]]
  };
  const BASE = { 0: [1600, 2366], 1: [4300, 5166], 2: [7100, 7966], 3: [10000, 10766] };
  if (want('obs')) for (const [n, [th, list]] of Object.entries(SETS).filter(([n]) => !PICK || n.startsWith(PICK))) for (const [tod, D] of [['day', BASE[th][0]], ['night', BASE[th][1]]]) { await go(D, true); await stage(D, th, list); await step(4, 2); await shot(n + '_' + tod); }
  // blocks, movers, ramps, steps
  if (want('blocks')) for (const th of [1, 2]) for (const [tod, D] of [['day', BASE[th][0] + 40], ['night', BASE[th][1] + 40]]) {
    await go(D, true);
    await page.evaluate(([D, th]) => { const X = window.__px();
      const b = X.blockObj(th, false, 3); b.position.set(X.laneX(-1), 0, X.zOf(X.dist + 13)); b.visible = true;
      const m = X.blockObj(th, true, 3); m.position.set(X.laneX(1), 0, X.zOf(X.dist + 9)); m.visible = true;
      window.__ev('(() => { const r = poolGet("ramp:" + ' + th + ', () => makeModel(cached("ramp:" + ' + th + ', () => buildRamp(' + th + ')))); r.position.set(laneX(0), 0, zOf(dist + 7)); r.visible = true; })()');
      const s = X.blockObj(th, false, 2, 'step'); s.position.set(X.laneX(0), 0, X.zOf(X.dist + 23)); s.visible = true;
    }, [D, th]);
    await step(3, 1); await shot('blk' + th + '_' + tod);

  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
