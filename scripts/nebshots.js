// staged close-ups of the Nebula world: obstacles, interactives, meteor, warp gate, glide, decor
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3];
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const shot = async (name) => { await page.screenshot({ path: path.join(OUT, name + '.png') }); console.log('shot', name); };
  const stage = (D, list) => page.evaluate(([D, list]) => {
    window.PIXRUN.jump(D); const X = window.__px(); X.resetSpawner(D + 400); X.SP.cursor = D + 400;
    for (const [k, lane, dz] of list) X.addObs(k, lane, D + dz, 3);
    return X.OBS.length;
  }, [D, list]);
  await stage(6200, [['biocrystal', -1, 13], ['relicrubble', 0, 19], ['rollog', 1, 24]]); await step(30); await shot('n_low');
  await stage(6250, [['laserbar', -1, 12], ['relicarch', 0, 17], ['lasergate', 1, 21]]); await step(20); await shot('n_high');
  await stage(6300, [['gravramp', -1, 12], ['magpad', 0, 12], ['gravvent', 1, 12], ['springpad', -1, 20], ['corecrate', 0, 20], ['sporepod', 1, 19], ['shardlet', 1, 22]]); await step(20); await shot('n_pads');
  await stage(6350, [['voidpit', 0, 14], ['spiketrap', -1, 12], ['spiketrap', 1, 18]]); await step(10); await shot('n_pit_a'); await step(45); await shot('n_pit_b');
  await stage(6400, [['meteor', 0, 75]]); await step(5); await shot('n_meteor_mark');
  for (let i = 0; i < 80; i++) { await step(1); const ft = await page.evaluate(() => { const o = window.__px().OBS.find((q) => q.kind === 'meteor'); return o ? o.ft : null; }); if (ft > 0.4) break; }
  await shot('n_meteor_fall'); await step(40); await shot('n_meteor_land');
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(6460); X.resetSpawner(6900); X.SP.cursor = 6900; X.neb.placeWarp(6500); });
  await step(20); await shot('n_warp_far'); await step(50); await shot('n_warp_near');
  const sh = await page.evaluate(() => window.__px().NEB.shardsRun); console.log('shards after warp', sh);
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(6620); X.resetSpawner(7000); X.SP.cursor = 7000; X.neb.nebPad({ kind: 'gravvent', lane: 0 }); });
  await step(36); await shot('n_glide'); const gl = await page.evaluate(() => { const P = window.__px().PL; return { y: P.y, vy: P.vy, glideT: P.glideT, k: P.glideK }; }); console.log('glide', JSON.stringify(gl));
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(6720); X.resetSpawner(7100); X.SP.cursor = 7100; X.neb.nebPad({ kind: 'gravramp', lane: 0 }); });
  await step(30); await shot('n_ramp_air');
  // decor gallery
  const names = ['neb_canopy1', 'neb_palm1', 'neb_tendril', 'neb_berry', 'neb_puffball', 'neb_crystal_cyan', 'neb_crystal_amber', 'neb_geode', 'neb_resonator', 'neb_prism', 'neb_starstone', 'neb_core_crystal', 'neb_vein', 'neb_column1', 'neb_column2', 'neb_totem', 'neb_glyph', 'neb_pipe', 'neb_font', 'neb_beacon', 'neb_dpost3', 'neb_lamp', 'neb_ruins', 'sign:3:0'];
  for (let g = 0; g < names.length; g += 6) {
    await page.evaluate(([list, D]) => { const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + 400); X.SP.cursor = D + 400; X.neb.resetProps(D + 300);
      list.forEach((n, i) => X.neb.addProp({ n, x: (i & 1 ? 1 : -1) * 5.6, ry: i & 1 ? -0.6 : 0.6 }, D + 9 + Math.floor(i / 2) * 6, i & 1 ? 1 : -1)); }, [names.slice(g, g + 6), 6800 + g * 20]);
    await step(3); await shot('n_decor' + g / 6);
  }
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.jump(7000); X.resetSpawner(7400); X.SP.cursor = 7400; X.neb.resetProps(7300); X.neb.addProp({ n: 'neb_float_relic', x: -8, y: 5, ry: 0 }, 7022, -1); X.neb.addProp({ n: 'neb_float_ore', x: 7, y: 4, ry: 0 }, 7016, 1); X.neb.addProp({ n: 'neb_sentry', x: 6.5, y: 4.5 }, 7010, 1); X.neb.addProp({ n: 'neb_arch', x: 0 }, 7030, 0); X.neb.addProp({ n: 'neb_island', x: -30, y: 14, ry: 0 }, 7070, -1); });
  await step(3); await shot('n_air_decor');
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
