// V21-D: YOL GÖREVLERİ. node scripts/v21dtest.js build/<name> [shots dir]
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const shot = async (n) => { if (OUT) await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await step(30);
  ok(await ev("SAVE.yq && SAVE.yq.ids.length === 3 && new Set(SAVE.yq.ids).size === 3 && SAVE.yq.ids.every((id) => yqDef(id))"), 'three different road missions are open');
  ok(await ev("(() => { const keep = SAVE.yq; SAVE.yq = 'x'; yqFix(); const good = SAVE.yq.ids.length === 3 && SAVE.yq.lv === 0; SAVE.yq = keep; return good; })()"), 'a broken save is mended');
  await ev("SAVE.yq.ids = ['jumps', 'coins', 'zig']; SAVE.yq.dn = [false, false, false]; SAVE.yq.cnt = 0; SAVE.yq.lv = 0; PIXRUN.god(true)");
  await ev('toMenu()'); await step(4); await ev('PIXRUN.start()'); await step(20);
  ok(await ev('YQ.showT > 0 && YQ.r && YQ.r.zig === 0'), 'the missions show when the run starts');
  await shot('yq_start');
  await step(200);
  for (let i = 0; i < 24; i++) { await ev("doAction('up')"); await step(50); }
  ok(await ev('PG.r.jumps >= 20 && SAVE.yq.dn[0] && SAVE.yq.cnt === 1'), 'twenty jumps tick the jump mission');
  await ev("doAction('left')"); await step(8); await ev("doAction('right')"); await step(8); await ev("doAction('right')"); await step(8); await ev("doAction('left')"); await step(30);
  ok(await ev('YQ.r.zig >= 1 && SAVE.yq.dn[2]'), 'three lanes in a second is a zigzag');
  const c0 = await ev('SAVE.coins'), m0 = await ev('mult()');
  await ev('coinsRun += 200'); await step(5);
  ok(await ev('SAVE.yq.dn[1] && SAVE.yq.lv === 1 && SAVE.yq.cnt === 0'), 'the third mission raises the rank');
  ok(await ev('SAVE.coins') > c0 && Math.abs((await ev('mult()')) - m0 * 1.1) < 1e-6, 'a rank pays gold and +10 % score');
  ok(await ev("yqRankName(1) === 'YOLCU' && yqRankName(12) === 'TENGRİ OKU 4'"), 'rank names');
  await ev("STATE = 'pause'"); await step(2); await shot('yq_pause'); await ev("STATE = 'run'");
  // the arena missions
  await ev(`(() => { window.__arnManual = true; const k='evren'; const R = crEnsure(k); Object.assign(CR, { on: true, kind: k, D: CRS[k], R, zA: dist - 10, zF: dist + 400, zB: dist + 500, side: 1, atk: [], st: 1, ph: 0, end: true, U: 15, th: curTheme }); R.root.visible = true; R.root.position.set(7, 0, -10); return arnStart('cr'); })()`);
  for (let _i = 0; _i < 80 && (await ev('ARN.ph')) !== 'fight'; _i++) await step(10); await step(2);
  await ev("ARN.near += 2"); await step(2);
  await ev("ARN.wkHit = true; arnHitTxt('eye'); ARN.critHit = true; arnHitTxt('eye'); arnHitTxt('rock')");
  await ev("ARN.st = 4; ARN.hp = 1; arnHit(5, 'eye')"); await step(10);   // V24: the fourth stage ends in the last breath, then he goes down
  for (let i = 0; i < 40 && (await ev("ARN.ph")) !== 'down'; i++) { await ev('PL.inv = 9'); await step(15); }
  const r = await ev('({...YQ.r})');
  ok(r.anear === 2 && r.weak === 1 && r.crit === 1 && r.rock === 1, 'arena close calls, weak, brave and rock strikes are counted ' + JSON.stringify(r));
  ok(r.boss === 1 && r.bclean === 1, 'a boss beaten without a scratch is counted');
  await step(900);
  await ev("PIXRUN.god(false)"); await ev("die('crash')"); await step(400);
  const st = await ev('STATE');
  if (st === 'revive') { await ev("doGameOver ? doGameOver() : null").catch(() => 0); }
  await ev("pgEnd()");
  ok(await ev("SAVE.yq.dn.every((d) => !d) && new Set(SAVE.yq.ids).size === 3 && !SAVE.yq.ids.includes('jumps') && !SAVE.yq.ids.includes('coins') && !SAVE.yq.ids.includes('zig')"), 'after the run the done missions are replaced ' + JSON.stringify(await ev('SAVE.yq')));
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await close();
})();
