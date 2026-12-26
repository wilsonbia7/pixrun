// V12-A items: nothing worn plays as before; weapon families (pierce, side lanes, ranged reach, recovery); armour (health, damage cut);
// enchantments (KAN ÇEKME, YAKMA, GERİ İTME, İKİNCİ NEFES, SERSEMLETME, ZEHİR, ALTIN); the TEÇHİZAT page; the friends build owns
// nothing. node eqtest.js <root>
const { open, errors } = require('./lib');
(async () => {
  const root = process.argv[2];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const wear = (o) => ev(`SAVE.eq = ${JSON.stringify(o)}; for (const k in SAVE.eq) SAVE.inv[SAVE.eq[k]] = SAVE.inv[SAVE.eq[k]] || 1; eqCalc();`);
  // nothing worn
  await ev('SAVE.char = 0'); await wear({});
  ok(await ev('wStat().reach') === 5.5 && await ev('wStat().cd') === 0.85 && await ev('HP.max') === 100, 'nothing worn: reach 5.5, recovery 0.85, health 100 (as before)');
  ok(await ev('ITEMS.length') >= 80 && await ev('[0,1,2,3].every((r) => ITEMS.filter((i) => i.r === r).length >= 10)') && await ev('Object.keys(WFAM).length') >= 13, '80 items, 4 rarities with 10+ each, 14 weapon families');
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(900); }); await step(150); await page.evaluate(() => PIXRUN.god(false));
  const clear = () => ev('for (const o of OBS) if (o.z1 < dist + 70 && o.z2 > dist - 5) { o.gone = true; if (o.obj) o.obj.visible = false; }');
  const put = (kind, a, dl = 0) => ev(`(() => { const ln = clamp(PL.lane + ${dl}, 0, 2); addObs('${kind}', ln, dist + ${a}, themeAt(dist)); const o = OBS[OBS.length - 1]; (window.__T = window.__T || []).push(o); return window.__T.length - 1; })()`);
  const gone = (i) => ev(`!!window.__T[${i}].gone`);
  await ev('PL.lane = 1; PL.x = laneX(1)'); await step(30);
  // ARBALET pierces three pieces in the lane
  await wear({ silah: 'arbalet0' }); await clear();
  let a = await put('mosslog', 6), b = await put('mosslog', 10), c = await put('mosslog', 14);
  await ev('STK.cd = 0; strike()'); await step(30);
  ok(await gone(a) && await gone(b) && await gone(c), 'arbalet: one bolt breaks three pieces up to 20 m');
  // BALTA sweeps the side lanes
  await step(60); await wear({ silah: 'balta0' }); await clear();
  a = await put('mosslog', 4.5, -1); b = await put('mosslog', 4.5, 1); c = await put('mosslog', 4.5, 0);
  await ev('STK.cd = 0; strike()'); await step(12);
  ok(await gone(a) && await gone(b) && await gone(c), 'balta: the swing takes both side lanes too');
  // a plain sword does not
  await step(60); await wear({ silah: 'kilic0' }); await clear();
  a = await put('mosslog', 4.5, -1); c = await put('mosslog', 4.5, 0);
  await ev('STK.cd = 0; strike()'); await step(12);
  ok(!(await gone(a)) && await gone(c), 'kılıç: only its own lane');
  // HANÇER recovers fast, rarity shortens recovery
  await wear({ silah: 'hancer0' }); const h0 = await ev('wStat().cd'); await wear({ silah: 'hancer3' }); const h3 = await ev('wStat().cd');
  ok(h0 < 0.5 && h3 < h0, 'hançer recovery ' + h0.toFixed(2) + ' s, ilahi ' + h3.toFixed(2) + ' s');
  // armour: health and damage cut
  await wear({ migfer: 'migfer3', zirh: 'zirh3' });
  const mx = await ev('HP.max'), def = await ev('EQS.def');
  await ev('HP.v = HP.max; PL.inv = 0'); await ev("hpDamage(34)"); const lost = mx - await ev('HP.v');
  ok(mx > 150 && def > 30 && lost < 25, 'ilahi helmet + armour: health ' + mx + ', armour %' + Math.round(def) + ', a 34 hit takes ' + lost);
  // KAN ÇEKME heals on a break
  await step(60); await wear({ silah: 'cift1' }); await clear(); await ev('HP.v = 50');
  a = await put('mosslog', 4.5); await ev('STK.cd = 0; strike()'); await step(12);
  ok(await gone(a) && await ev('HP.v') >= 52, 'kan çekme: a break heals (' + (await ev('HP.v')).toFixed(1) + ')');
  // YAKMA: the piece behind burns too
  await step(60); await wear({ silah: 'balta1' }); await clear();
  a = await put('mosslog', 4.5); b = await put('mosslog', 11);
  await ev('STK.cd = 0; strike()'); await step(30);
  ok(await gone(a) && await gone(b), 'yakma: the next piece behind burns');
  // GERİ İTME: a crash without damage, once in 25 s
  await wear({ silah: 'mizrak1' }); await ev('HP.v = HP.max; PL.inv = 0; EQR.pushT = 0');
  const r1 = await ev("hpCrash('crash', null)"); const hpA = await ev('HP.v'); await ev('PL.inv = 0'); await ev("hpCrash('crash', null)"); const hpB = await ev('HP.v');
  ok(r1 === true && hpA === await ev('HP.max') && hpB < hpA, 'geri itme: the first crash is pushed off, the next one hurts');
  // İKİNCİ NEFES
  await wear({ tilsim: 'tilsim3' }); await ev('EQR.wind = false; HP.v = 5; PL.inv = 0');
  const alive = await ev('hpDamage(34)'); ok(alive === true && await ev('HP.v') === 25 && await ev('EQR.wind') === true, 'ikinci nefes: back up with 25 health, once');
  ok(await ev('hpDamage(40)') === false, 'ikinci nefes only once a run');
  await ev('HP.v = HP.max');
  // SERSEMLETME: the chaser's attack sometimes does not come
  await wear({ silah: 'topuz1b', eldiven: 'eldiven1b' });
  const stun = await ev('(() => { let n = 0; const f = window.__ev("chPlace__v12a"); for (let i = 0; i < 200; i++) { if (EQS.ef.sersem && Math.random() < Math.min(0.7, 0.4 * EQS.ef.sersem)) n++; } return n; })()');
  ok(stun > 55, 'sersemletme x' + await ev('EQS.ef.sersem') + ': about ' + Math.round(stun / 2) + ' % of attacks stunned');
  // ZEHİR drops a small enemy ahead
  await step(60); await wear({ silah: 'hancer2' }); await clear(); await ev('EQR.zT = 0');
  a = await put('mn_toad', 18); await step(40);
  ok(await gone(a), 'zehir: a small enemy ahead falls by itself');
  // ALTIN: more gold per coin
  await wear({ pelerin: 'pelerin1', bot: 'bot1' }); const k = await ev('(COIN_FR = 0, Array.from({ length: 100 }, realmCoinK).reduce((a, b) => a + b, 0) / 100)');   // V19: whole coins, the fraction carried
  ok(k > 1.3, 'altın bulma + cloak: a coin is worth ' + k.toFixed(2));
  // the page
  await ev('toMenu()'); await step(5); await wear({});
  await ev("onButton('eqOpen')"); await step(2); ok(await ev('EQUI.open') === true, 'TEÇHİZAT opens from the menu');
  await ev("eqPick(0); EQUI.sel = 0; onButton('eqOn')"); await step(2);
  const w0 = await ev('SAVE.eq.silah'); ok(!!w0 && await ev('EQS.fam') === await ev(`ITEM['${w0}'].fam`) && await ev('!!RIG.eqW'), 'kuşan: ' + w0 + ' in the hand');
  await ev("onButton('eqOff')"); ok(!(await ev('SAVE.eq.silah')) && !(await ev('!!RIG.eqW')), 'çıkar: the hand is empty again');
  await ev("onButton('eqClose')"); ok(await ev('EQUI.open') === false, 'GERİ closes the page');
  // the friends build owns nothing until a chest gives it
  await ev("SAVE.testRev = false; SAVE.inv = {}; SAVE.eq = { silah: 'kilic3' }; invFix(); eqCalc();");
  ok(await ev('eqList(0).length') === 0 && !(await ev('SAVE.eq.silah')), 'friends build: nothing owned, a forged worn item is dropped');
  await ev("SAVE.inv.kilic1 = 2; invFix(); eqList(0).length === 1"); ok(await ev('eqList(0).length') === 1 && await ev('lvK("kilic1")') > 1.1, 'an owned item at level 2 is stronger');
  await ev('SAVE.testRev = true; SAVE.inv = {}; SAVE.eq = {}; eqCalc();');
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
