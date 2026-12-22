// V21-G: DÜŞMAN KAMPI. node scripts/v21gtest.js build/<name> [shots dir]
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
  // a land with warriors of its own: the swamp (toads)
  const lay = "(() => { for (let w = 0; w < 12; w++) { AYR.done.add(w); GZ.done.add(w); KMP.done.add(w); } kmpLay(SP.cursor, 1); return KMP.zA; })()";
  await ev(lay);
  ok(await ev("KMP.on && KMP.n >= 3 && KMP.n <= 5 && KMP.objs.length === KMP.n && KMP.objs.every((o) => /^mn_/.test(o.kind))"), 'the camp sends 3 to 5 warriors ' + await ev('KMP.n'));
  ok(await ev("PROPS.filter((p) => p.n.startsWith('kmp:')).length === 5"), 'tents, fire, rack and sign stand at the roadside');
  ok(await ev("KMP.objs.every((o, i, a) => !OBS.some((q) => q !== o && q.type !== 'small' && q.kind !== 'cr_markvis' && q.z1 < o.z2 + 2 && q.z2 > o.z1 - 2))"), 'each warrior is alone in its row');
  // strike every one: put the hero in its lane in reach and tap
  await until('dist > KMP.zA - 16', 400); await shot('kmp_camp');
  for (let i = 0; i < 5; i++) {
    if (!(await ev(`!!KMP.objs[${i}]`))) break;
    await ev(`PL.lane = KMP.objs[${i}].lane`);
    await until(`KMP.objs[${i}].z1 - dist < 4.5`, 300);
    await ev(`stkHit(KMP.objs[${i}], false)`); await step(10);
    if (i === 1) await shot('kmp_fight');
  }
  ok(await ev('KMP.k === KMP.n'), 'every warrior struck is counted ' + await ev('KMP.k + "/" + KMP.n'));
  const k0 = await ev('SAVE.keys'), c0 = await ev('coinsRun');
  await ev('PL.lane = 1'); await until('KMP.paid', 400); await step(10); await shot('kmp_loot');
  ok(await ev('SAVE.keys') >= k0 + 1 && await ev('coinsRun') >= c0 + 550, 'a broken camp pays its loot');
  ok(await ev('YQ.r.camp === 1'), 'the road mission counts it');
  await until('!KMP.on', 300);
  // a camp let be pays nothing and opens nothing
  await step(30); await ev(lay); const k1 = await ev('SAVE.keys');
  await until('KMP.paid', 600);
  ok(await ev('KMP.k === 0') && await ev('SAVE.keys') === k1, 'a camp passed by keeps its chest shut');
  ok(await ev('[1, 2, 3, 4, 5, 6, 7, 8].every((t) => kmpHas(t)) && !kmpHas(0)'), 'every land but the forest has warriors to send');
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await close();
})();
