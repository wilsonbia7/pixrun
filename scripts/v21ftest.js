// V21-F: GİZLİ MAĞARA. node scripts/v21ftest.js build/<name> [shots dir]
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % 6 === 5) X.render(1 / 60); } }, n);
  const shot = async (n) => { if (OUT) { await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: path.join(OUT, n + '.png') }); } };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const until = async (cond, max) => { for (let i = 0; i < (max || 200); i++) { if (await ev(cond)) return true; await step(5); } return false; };
  await step(30);
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(30);
  await ev('PIXRUN.jump(100); __px().resetSpawner(170)'); await step(30);
  const lay = "(() => { for (let w = 0; w < 12; w++) { AYR.done.add(w); GZ.done.add(w); } if (!GZ.on) gzLay(SP.cursor); return GZ.zR; })()";
  // 1: passing by leaves it shut
  await ev(lay);
  ok(await ev("GZ.on && OBS.some((o) => o.kind === 'gz_rune') && PROPS.some((p) => p.n.startsWith('gz:'))"), 'the rune and the door are laid');
  await ev('PL.lane = -GZ.lane');
  await until('dist > GZ.zR - 14', 400); await shot('gz_door');
  await until('!GZ.on', 400);
  ok(await ev('!GZ.open && !GATES.some((g) => g.gz)'), 'running past it leaves it shut');
  // 2: a jump over the rune opens it
  await step(30); await ev(lay);
  const k0 = await ev('SAVE.keys'), c0 = await ev('coinsRun'), bk0 = await ev('SAVE.bk');
  await ev('PL.lane = GZ.lane');
  await until('dist > GZ.zR - 0.35 * speed - 0.5', 400); await ev("doAction('up')");
  await until('GZ.open || dist > GZ.zR + 3', 100);
  ok(await ev('GZ.open && GATES.filter((g) => g.gz).length === 5'), 'a jump over the rune opens the cave');
  ok(await ev("!OBS.some((o) => (o.z1 + o.z2) / 2 > GZ.zC0 && (o.z1 + o.z2) / 2 < GZ.zC1 && o.kind !== 'gz_chest') && OBS.some((o) => o.kind === 'gz_chest')"), 'the cave is clear, the chest waits at its end');
  ok(await ev('COINS.filter((c) => !c.taken && c.z > GZ.zC0 && c.z < GZ.zC1).length') > 100, 'a river of gold runs through it');
  await until('dist > GZ.zC0 + 20', 400); await shot('gz_inside');
  ok(await ev('tunnelK() > 0.9'), 'the light dims inside');
  await until('GZ.paid', 400); await step(20); await shot('gz_chest');
  ok(await ev('SAVE.keys') >= k0 + 1 && await ev('coinsRun') >= c0 + 400, 'the chest pays gold and a key');
  ok(await ev(`(SAVE.bk & ~${bk0}) & (1 << 11)`) > 0, 'a new Yol Defteri page');
  ok(await ev('YQ.r.secret === 1'), 'the road mission counts it');
  await until('!GZ.on', 400); await step(60);
  ok(await ev('tunnelK() < 0.2'), 'out in the light again');
  // natural: about half the lands hold one
  ok(await ev('[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((w) => hash(w * 4241 + 7) <= 0.55).length') >= 3, 'several lands hold a hidden cave');
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await close();
})();
