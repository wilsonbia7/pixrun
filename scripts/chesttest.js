// V12-B chests: odds over many rolls, family chests only give their families, a duplicate levels up and tops out into gold,
// keys (bought chest vs key, gold chest refuses a key), keys from a boss and from strikes, weapon looks with star shards,
// the opening scene closes on taps. node chesttest.js <root>
const { open, errors } = require('./lib');
(async () => {
  const root = process.argv[2];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await ev('SAVE.testRev = false; SAVE.inv = {}; SAVE.eq = {}; SAVE.keys = 0; SAVE.coins = 0; SAVE.shards = 0; SAVE.wskins = []; SAVE.wskin = ""; invFix(); eqCalc();');
  // odds over 20000 rolls
  const cnt = await ev('(() => { const n = [0,0,0,0]; let bad = 0; for (let i = 0; i < 20000; i++) { const it = chestRoll(CHEST[0]); n[it.r]++; if (!CHEST[0].fams.includes(it.fam)) bad++; } return { n, bad }; })()');
  const pc = cnt.n.map((v) => v / 200);
  ok(Math.abs(pc[0] - 70) < 2 && Math.abs(pc[1] - 22) < 2 && Math.abs(pc[2] - 7) < 1 && Math.abs(pc[3] - 1) < 0.5, 'keskin odds ' + pc.map((v) => v.toFixed(1)).join(' / '));
  ok(cnt.bad === 0, 'a family chest only gives its own families');
  const g = await ev('(() => { const n = [0,0,0,0]; for (let i = 0; i < 20000; i++) n[chestRoll(CHEST[5]).r]++; return n; })()');
  ok(g[0] === 0 && Math.abs(g[3] / 200 - 10) < 1.5, 'altın sandık: no SIRADAN, İLAHİ ' + (g[3] / 200).toFixed(1) + ' %');
  // buying: not enough gold, then enough
  ok(await ev('chestBuy(0, false)') === false && await ev('SHOP.msgT') > 0, 'not enough gold: refused');
  await ev('SAVE.coins = 1600'); ok(await ev('chestBuy(0, false)') === true && await ev('SAVE.coins') === 100 && await ev('Object.keys(SAVE.inv).length') === 1, 'a bought chest costs 1.500 and gives one item');
  ok(await ev('CHO.on') === true, 'the opening scene runs');
  await ev('choTap(); choTap()'); ok(await ev('CHO.ph') === 'shake', 'two touches only crack it'); await ev('choTap()'); ok(await ev('CHO.ph') === 'open', 'the third touch opens it');
  await ev('choTap()'); ok(await ev('CHO.on') === true, 'a hasty fourth touch does not close it'); await ev('CHO.t = 0.6; choTap()'); ok(await ev('CHO.on && CHO.t >= 1.1'), 'a touch shows the whole reward at once'); await ev('CHO.t = 1.4; choTap()'); ok(await ev('CHO.on') === false, 'then a touch closes it');
  await ev('SAVE.coins = 1500; chestBuy(0, false); CHO.t = 1; CHH45.at = performance.now() - 600; chestScene()'); ok(await ev('CHO.ph') === 'open', 'holding opens it at once'); await ev('CHO.on = false; SAVE.inv = {}');
  // duplicates
  await ev('SAVE.inv = {}'); const r1 = await ev('chestGive(ITEM.kilic1)'), r2 = await ev('chestGive(ITEM.kilic1)');
  ok(r1.kind === 'new' && r2.kind === 'new' && r1.it.id !== r2.it.id && await ev("Object.keys(SAVE.inv).filter((u) => bid48(u) === 'kilic1').length") === 2, 'the same thing twice is two pieces, each with its own enchantments');
  await ev('SAVE.inv.kilic1 = 5; SAVE.coins = 0'); const r3 = await ev('chestGive(ITEM.kilic1)');
  ok(r3.kind === 'new' && await ev('SAVE.inv.kilic1') === 5, 'a full piece stays what it is when another one falls');
  // keys
  await ev('SAVE.keys = 1; SAVE.coins = 0'); ok(await ev('chestBuy(5, true)') === false, 'the gold chest does not open with a key');
  ok(await ev('chestBuy(3, true)') === true && await ev('SAVE.keys') === 0 && await ev('SAVE.coins') === 0, 'a key opens a family chest for free'); await ev('CHO.on = false');
  // keys in the run: a boss, and strikes (about 1 in 80)
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); }); await step(30);
  await ev('SAVE.keys = 0; keyDrop("PATRON")'); ok(await ev('SAVE.keys') === 1, 'a key drops (boss)');
  const kd = await ev('(() => { const r = Math.random; let n = 0; const k0 = SAVE.keys; for (let i = 0; i < 8000; i++) { const o = { gone: false, lane: 1, z1: dist + 5, z2: dist + 6, kind: "mosslog", type: "small" }; stkHit(o, false); } return SAVE.keys - k0; })()');
  ok(kd > 60 && kd < 150, 'keys from 8000 strike breaks: ' + kd);
  await ev('toMenu()'); await step(3);
  // weapon looks
  await ev('SAVE.inv = { kilic2: 1 }; SAVE.eq = { silah: "kilic2" }; invFix(); eqCalc(); SAVE.shards = 50; onButton("eqOpen")'); await step(2);
  await ev('wsPick(3)'); ok(await ev('SAVE.wskin') === '' && await ev('EQUI.msgT') > 0, 'a look costs star shards: 50 is not enough for VARAK');
  await ev('wsPick(1)'); ok(await ev('SAVE.wskin') === 'kemik' && await ev('SAVE.shards') === 10 && await ev('SAVE.wskins.includes("kemik")'), 'KEMİK bought for 40 shards and worn');
  await ev('wsPick(0)'); ok(await ev('SAVE.wskin') === '', 'ASIL takes it off');
  await ev('SAVE.wskin = "ay"; chestFix()'); ok(await ev('SAVE.wskin') === '', 'a forged look is dropped');
  await ev('onButton("eqClose"); SAVE.testRev = true; SAVE.inv = {}; SAVE.eq = {}; invFix(); eqCalc();');
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
