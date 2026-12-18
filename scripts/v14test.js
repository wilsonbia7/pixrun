// V14 companions: each power (BÖRİ breaks, TOĞRUL side coins, AK GEYİK mends, KUT RUHU takes one blow a run, stats of TAY, BOZ AYI,
// KUZGUN, UMAY KUĞUSU, BARS, XP of KIZIL TİLKİ, keys of BAYKUŞ), buying, earning by deeds, the friends build, the page. node v14test.js <root>
const { open } = require('./lib');
(async () => {
  const root = process.argv[2];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const pet = (id) => ev(`SAVE.pet = '${id}'; eqCalc();`);
  ok(await ev('PETS.length') >= 10 && await ev('PETS.every((p) => p.n && p.st && p.pw && (p.cost > 0 || p.need))'), (await ev('PETS.length')) + ' companions, each with name, story, power and a price or a deed');
  await ev("SAVE.eq = {}; SAVE.tree = {}; SAVE.xp = 0"); await pet('');
  const base = JSON.parse(await ev('JSON.stringify({ hp: HP.max, def: EQS.def, cd: wStat().cd, gold: EQS.gold, pu: EQS.pu })'));
  ok(base.hp === 100 && base.def === 0, 'no companion: as before');
  await pet('ayi'); ok(await ev('EQS.def') === 20, 'BOZ AYI: damage −20%');
  await pet('kugu'); ok(await ev('HP.max') === 130, 'UMAY KUĞUSU: health 130');
  await pet('tay'); ok(await ev('EQS.pu') === 25, 'TAY: power-ups +25%');
  await pet('kuzgun'); ok(await ev('EQS.gold') === 15, 'KUZGUN: gold +15%');
  await pet('bars'); ok(Math.abs(await ev('wStat().cd') / base.cd - 0.8) < 1e-6, 'BARS: recovery −20%');
  await pet('tilki'); const x0 = await ev('SAVE.xp'); await ev('xpGain(100)'); ok(await ev('SAVE.xp') - x0 === 125, 'KIZIL TİLKİ: XP +25%');
  await pet('');
  // in a run
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(900); }); await step(120); await page.evaluate(() => PIXRUN.god(false));
  await ev('PL.lane = 1; PL.x = laneX(1)'); await step(20);
  const clear = () => ev('for (const k in ACTIVE) ACTIVE[k] = 0; for (const o of OBS) if (o.z1 < dist + 70 && o.z2 > dist - 5) { o.gone = true; if (o.obj) o.obj.visible = false; }');
  // KUT RUHU: one blow a run
  await pet('kut'); await ev('resetRun__v14a ? 0 : 0; PETR.kut = 1; HP.v = HP.max');
  await ev('hpDamage(30)'); const h1 = await ev('HP.v'); await ev('PL.inv = 0; hpDamage(30)'); const h2 = await ev('HP.v');
  ok(h1 === await ev('HP.max') && h2 < h1, 'KUT RUHU: the first blow is taken whole, the second lands (' + h1 + ' → ' + h2 + ')');
  // AK GEYİK
  await pet('geyik'); await ev('HP.v = 40; HP.calm = 0'); await step(120); ok(await ev('HP.v') > 41, 'AK GEYİK: health mends even right after a hit (' + (await ev('HP.v')).toFixed(1) + ')');
  // BÖRİ
  await pet('bori'); await clear();
  const wi = await ev("(() => { addObs('mosslog', PL.lane, dist + 12, themeAt(dist)); const o = OBS[OBS.length - 1]; window.__W = o; PETR.wolfT = 0; return 1; })()");
  await step(50); ok(await ev('!!window.__W.gone'), 'BÖRİ: leaps on a breakable piece in the lane and breaks it');
  ok(await ev('PETR.wolfT') > 5, 'BÖRİ waits about 7 s for the next');
  // TOĞRUL
  await pet('togrul'); await clear(); await ev('for (const c of COINS) c.taken = true');
  await ev("addCoin(0, dist + 8, 0.7); window.__C = COINS[COINS.length - 1]"); const g0 = await ev('coinsRun');
  await step(40); ok(await ev('window.__C.taken') && await ev('coinsRun') > g0, 'TOĞRUL: a coin one lane away is caught');
  await pet(''); await clear(); await ev("addCoin(0, dist + 8, 0.7); window.__C = COINS[COINS.length - 1]"); await step(40); ok(!(await ev('window.__C.taken')), 'without him it is not');
  // BAYKUŞ
  await pet('baykus'); const k0 = await ev('SAVE.keys'); await ev('const r = Math.random; Math.random = () => 0.015; for (let i = 0; i < 3; i++) { addObs("mosslog", PL.lane, dist + 30 + i * 6, themeAt(dist)); stkHit(OBS[OBS.length - 1], false); } Math.random = r');
  ok(await ev('SAVE.keys') - k0 >= 3, 'BAYKUŞ: the owl\'s extra key chance on breaks');
  await page.evaluate(() => PIXRUN.god(true));
  // buying, earning, the friends build
  await ev("STATE = 'menu'; SAVE.testRev = false; SAVE.pets = []; SAVE.pet = 'bori'; SAVE.st.boss = 0; SAVE.chests = 0; petFix()");
  ok(await ev("SAVE.pet") === '' && !(await ev("petOwn('bori')")), 'friends build: nothing owned, a forged companion is dropped');
  await ev('SAVE.coins = 1000'); ok(!(await ev('petBuy(PET.bori.i)')), 'not enough gold');
  await ev('SAVE.coins = 3500'); ok(await ev('petBuy(PET.bori.i)') && await ev('SAVE.coins') === 500 && await ev("SAVE.pet") === 'bori', 'BÖRİ bought for 3.000 and taken along');
  ok(!(await ev('petBuy(PET.kut.i)')), 'KUT RUHU cannot be bought');
  await ev('SAVE.st.boss = 10; petEarn(true)'); ok(await ev("petOwn('kut')"), 'KUT RUHU joins after 10 bosses');
  await ev('petUse(PET.kut.i)'); ok(await ev("SAVE.pet") === 'kut', 'YANINA AL'); await ev('petUse(PET.kut.i)'); ok(await ev("SAVE.pet") === '', 'BIRAK');
  await ev('SAVE.testRev = true; SAVE.pet = "kugu"; eqCalc()');
  await ev("onButton('ptOpen')"); ok(await ev('PTUI.open') && await ev('PTUI.sel') === await ev('PET.kugu.i'), 'the page opens on the one at your side');
  ok(await ev('window.__pxMenuBack()') && !(await ev('PTUI.open')), 'back closes it');
  await step(10); ok(await ev('!!PETV.M && PETV.id === "kugu"'), 'the model follows the choice');
  const errs = logs.filter((l) => /error/i.test(l)); ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await close();
})();
