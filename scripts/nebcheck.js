// targeted checks of the Nebula interactives: warp pass reward, ring chain, beacon warning, core crate shards, shards saved at game over
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const goTo = (D) => page.evaluate((D) => { const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + 400); X.SP.cursor = D + 400; X.PL.lane = 0; X.PL.tl = 0; }, D);
  const until = async (fn, arg, max) => { for (let i = 0; i < max; i++) { await step(1); if (await page.evaluate(fn, arg)) return i + 1; } return -1; };

  // A. warp gate: +1 shard, rings behind it chain up
  await goTo(6470); await step(20);
  const s0 = await page.evaluate(() => { const X = window.__px(); X.neb.placeWarp(6500); return X.NEB.shardsRun; });
  await until((z) => window.__px().dist > z, 6522, 600);
  const a = await page.evaluate(() => { const X = window.__px(); return { sh: X.NEB.shardsRun, chain: X.NEB.ringChain, taken: X.NEB.rings.filter((r) => r.taken).length, theme: X.curTheme }; });
  ok(a.sh === s0 + 1, `warp kapısı +1 parça (önce ${s0}, sonra ${a.sh})`);
  ok(a.chain === 5, `kapı arkası 5 halka zinciri (zincir ${a.chain}, kalan ${a.taken})`);
  ok(a.theme === 3, `tema nebula (${a.theme})`);

  // B. beacon: warns for a hazard in its lane, stays calm with none / with a pad
  await goTo(6600); await step(5);
  await page.evaluate(() => { const X = window.__px(); X.neb.resetProps(6900); X.neb.addProp({ n: 'neb_beacon', x: -(4.4 + 0.95) }, 6640, -1); X.neb.addProp({ n: 'neb_beacon', x: 4.4 + 0.95 }, 6640, 1); X.addObs('biocrystal', -1, 6648, 3); X.addObs('magpad', 1, 6648, 3); });
  let wl = 0, wr = 0;
  for (let i = 0; i < 20; i++) { await step(1); const w = await page.evaluate(() => { const X = window.__px(); const r = {}; for (const p of X.PROPS) { const u = p.obj && p.obj.userData; if (u && u.warnB && p.z === 6640) r[p.side] = u.warnB.visible; } return r; }); if (w[-1]) wl++; if (w[1]) wr++; }
  ok(wl > 8, `işaret direği tehlikede yanıp sönüyor (sol ${wl}/20 kare)`);
  ok(wr === 0, `pedin yanındaki direk sakin (sağ ${wr}/20 kare)`);
  await page.screenshot({ path: path.join(OUT, 'c_beacon.png') });

  // C. core crate: breaking it from above gives 1-2 shards, running into it gives none
  await goTo(6700); await step(5);
  const c0 = await page.evaluate(() => { const X = window.__px(); X.addObs('corecrate', 0, 6716, 3); return X.NEB.shardsRun; });
  await until(() => { const X = window.__px(); const o = X.OBS.find((q) => q.kind === 'corecrate'); return !o || o.z1 - X.dist < X.speed * 0.25; }, 0, 300);
  await page.evaluate(() => window.__px().doAction('down'));
  await until(() => { const X = window.__px(); return !X.OBS.some((q) => q.kind === 'corecrate' && !q.gone); }, 0, 200);
  await step(30);
  const c1 = await page.evaluate(() => window.__px().NEB.shardsRun);
  ok(c1 - c0 >= 1 && c1 - c0 <= 2, `kayarak kırılan çekirdek sandık parça verdi (+${c1 - c0})`);
  await goTo(6800); await step(5);
  const d0 = await page.evaluate(() => { const X = window.__px(); X.addObs('corecrate', 0, 6812, 3); return X.NEB.shardsRun; });
  await until((z) => window.__px().dist > z, 6815, 300); await step(10);
  const d1 = await page.evaluate(() => window.__px().NEB.shardsRun);
  ok(d1 === d0, `koşarak çarpılan sandık parça vermedi (+${d1 - d0})`);
  await page.screenshot({ path: path.join(OUT, 'c_hud.png') });

  // D. game over: the run's shards are banked and shown
  const save0 = await page.evaluate(() => window.__px().SAVE.shards || 0);
  const runSh = await page.evaluate(() => window.__px().NEB.shardsRun);
  await goTo(6900); await step(5);
  await page.evaluate(() => { const X = window.__px(); window.PIXRUN.god(false); for (const l of [-1, 0, 1]) X.addObs('biocrystal', l, 6912, 3); });
  const died = await until(() => window.__px().STATE !== 'run', 0, 400);
  await step(150);
  const g = await page.evaluate(() => { const X = window.__px(); return { st: X.STATE, save: X.SAVE.shards, ls: JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /pix/i.test(k)) || 'null') || '{}').shards }; });
  ok(died > 0, `ölüm gerçekleşti (durum ${g.st})`);
  ok(g.save === save0 + runSh, `parçalar kasaya eklendi (${save0} + ${runSh} = ${g.save})`);
  ok(g.ls === g.save, `localStorage'a yazıldı (${g.ls})`);
  await page.screenshot({ path: path.join(OUT, 'c_over.png') });
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
