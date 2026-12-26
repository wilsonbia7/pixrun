// V17-C: the item powers (table, lines, totals, every n-th strike, damage, jump), the chest guarantee, TENGRİ SANDIĞI,
// the developer inventory. node v17ctest.js <root> [shots dir]
const { open } = require('./lib');
const fs = require('fs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const wear = (o) => ev(`SAVE.eq = ${JSON.stringify(o)}; for (const k in SAVE.eq) SAVE.inv[SAVE.eq[k]] = SAVE.inv[SAVE.eq[k]] || 1; eqCalc();`);   // (V33: only what is in the bag can be worn)
  // the table
  ok(await ev('Object.keys(PW).length') === 22 + 120 && await ev('Object.keys(PW).every((k) => ITEM[k])') && await ev('ITEMS.filter((i) => i.r >= 2 && SLOTS.some((q) => q.k === i.slot)).every((i) => PW[i.id])'), '120 + 22 boss powers on real items, every legendary and divine has one');
  ok(await ev('[0,1,2,3].every((r) => Object.keys(PW).filter((k) => ITEM[k].r === r).length >= 10)'), 'at least 10 powers in every rarity');
  ok(await ev("itemLines(ITEM.kilic3).some((l) => /^EŞSİZ GÜÇ İLK IŞIK/.test(l))") && await ev("!itemLines(ITEM.kamci0).some((l) => /^EŞSİZ/.test(l))"), 'the EŞSİZ GÜÇ line shows on items that have one');
  ok(await ev("!/[;]/.test(JSON.stringify(PW))"), 'no glyphs the font lacks');
  // totals
  await wear({}); const hp0 = await ev('HP.max');
  await wear({ migfer: 'migfer0' }); ok(await ev('HP.max') === hp0 + 12 + Math.round(8), 'KALIN KEÇE: +12 health on top of the helmet');
  await wear({ silah: 'mizrak1' }); ok(await ev('EQS.ef.zehir') >= 1, 'YILAN DİŞİ adds ZEHİR');
  await wear({ silah: 'balta3', migfer: 'migfer3' }); ok(await ev('EQS.ef.yakma') >= 4 && await ev('EQS.ef.kan') >= 2, 'HER ŞEYİ GÖREN doubles the enchantments (yakma ' + await ev('EQS.ef.yakma') + ')');
  await wear({ silah: 'hancer0' }); const c0 = await ev('wStat().cd'); await wear({ silah: 'hancer0', eldiven: 'eldiven3' });
  await wear({ silah: 'kilic0' }); const r0 = await ev('wStat().reach'); await wear({ silah: 'kilic0', eldiven: 'eldiven3' }); const r1 = await ev('wStat().reach');
  ok(c0 < 0.45 && r1 > r0 * 1.35, 'ÇEVİK EL recovery ' + c0.toFixed(2) + ', ŞAHİN GÖZÜ reach ' + r0.toFixed(1) + ' → ' + r1.toFixed(1));
  // into a run
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(900); }); await step(150); await page.evaluate(() => PIXRUN.god(false));
  const clear = () => ev('for (const o of OBS) if (o.z1 < dist + 70 && o.z2 > dist - 5) { o.gone = true; if (o.obj) o.obj.visible = false; }');
  const put = (kind, a, dl = 0) => ev(`(() => { const ln = clamp(PL.lane + ${dl}, -1, 1); addObs('${kind}', ln, dist + ${a}, themeAt(dist)); const o = OBS[OBS.length - 1]; (window.__T = window.__T || []).push(o); return window.__T.length - 1; })()`);
  const gone = (i) => ev(`!!window.__T[${i}].gone`);
  await ev('PL.lane = 0; PL.x = laneX(0)'); await step(30);
  // DÖNEN TEBER: the 3rd strike takes all three lanes
  await wear({ silah: 'balta1' }); await ev('PWR.sn = 2'); await clear();
  let a = await put('mosslog', 11, -1), b = await put('mosslog', 11, 1);
  await ev('STK.cd = 0; strike()'); await step(40);
  ok(await gone(a) && await gone(b), 'DÖNEN TEBER: the third strike breaks the side lanes beyond the axe\'s reach');
  // KÜL DALGASI: the 5th strike burns 25 m of the lane
  await step(60); await wear({ silah: 'kilic2' }); await ev('PWR.sn = 4'); await clear();
  a = await put('mosslog', 12); b = await put('mosslog', 22);
  await ev('STK.cd = 0; strike()'); await step(40);
  ok(await gone(a) && await gone(b), 'KÜL DALGASI: 25 m of the lane burn');
  // ÜÇLÜ KESİŞ: no recovery on the third
  await step(60); await wear({ silah: 'kilic0' }); await ev('PWR.sn = 1'); await clear();
  await ev('STK.cd = 0; strike()'); const cdA = await ev('STK.cd'); await ev('STK.cd = 0; strike()'); const cdB = await ev('STK.cd');
  ok(cdA > 0.5 && cdB < 0.1, 'ÜÇLÜ KESİŞ: ' + cdA.toFixed(2) + ' s, then ' + cdB.toFixed(2) + ' s on the third');
  // GÖKTAŞI (balyoz3): the next chaser attack is stunned
  await step(60); await wear({ silah: 'balyoz3' }); await ev('PWR.sn = 7'); await ev('STK.cd = 0; strike()');
  ok(await ev('PWR.stun') === true && await ev('chPlace(1)') === true && await ev('PWR.stun') === false, 'GÖKTAŞI: the next chaser attack is stunned');
  // damage
  await wear({ zirh: 'zirh2' }); await ev('HP.v = HP.max; PL.inv = 0'); const m2 = await ev('HP.max'); await ev('hpDamage(40)');
  const lost2 = m2 - await ev('HP.v'); await wear({ zirh: 'zirh1' }); await ev('HP.v = HP.max; PL.inv = 0'); const m1 = await ev('HP.max'); await ev('hpDamage(40)'); const lost1 = m1 - await ev('HP.v');
  ok(lost2 < lost1, 'DİKEN ÖRGÜ: a 40 hit takes ' + lost2 + ' (rare armour ' + lost1 + ')');
  await wear({ migfer: 'migfer1' }); await ev('PWR.eye = false; HP.v = HP.max; PL.inv = 0'); const hm = await ev('HP.max'); await ev('hpDamage(34)');
  ok(await ev('HP.v') === hm && await ev('PWR.eye') === true, 'GÖZCÜ: the first crash costs nothing');
  await wear({ zirh: 'zirh3' }); await ev('PWR.wing = false; EQR.wind = true; HP.v = 5; PL.inv = 0');
  const alive = await ev('hpDamage(34)');
  ok(alive === true && await ev('HP.v') === await ev('HP.max') && await ev("hasPU('jetpack')"), 'SONSUZ KANAT: full health and the doves, once');
  await step(500);
  await wear({ silah: 'tirpan3' }); await ev('PWR.moon = false; HP.v = 40; PL.inv = 0'); await ev('hpDamage(15)');
  ok(await ev('PL.inv') > 4, 'AY IŞIĞI: below 30 health, 5 s untouchable');
  // TULPAR: a second jump in the air
  await wear({ bot: 'bot3' }); await ev("ACTIVE.jetpack = 0; if (STATE !== 'run' || FG.on || dist > 700) { if (FG.on) arnEnd(true); toMenu(); }"); if (await ev('STATE') !== 'run') { await page.evaluate(() => PIXRUN.start()); await ev('tutorialT = 0; HP.v = HP.max'); } await step(120); for (let i = 0; i < 200 && await ev('FG.on || PL.air || PL.onRoof || DOVES.ph !== "off" || ANKA.ph !== "off" || HORSE.ph !== "off"'); i++) await step(15); await ev('PL.inv = 1'); await ev("PWR.dj = false; doAction('up')"); await step(18);
  const vyA = await ev('PL.vy'); await ev("doAction('up')"); const vyB = await ev('PL.vy');
  ok(await ev('PL.air') && vyB > vyA + 3 && await ev('PWR.dj'), 'TULPAR: a second jump in the air (vy ' + vyA.toFixed(1) + ' → ' + vyB.toFixed(1) + ') ' + await ev('[STATE, FG.on, CR.on, Math.round(dist)].join()'));
  await step(90);
  // timers: YILDIZ YAĞMURU
  await ev('toMenu(); PIXRUN.god(true); PIXRUN.start(); lndPlanOf(0).L.length = 0'); await step(200);   // (V33: the first land ends in a fight near 1.05 km)
  await wear({ silah: 'yay3' }); await clear(); a = await put('mosslog', 30, 1); await ev('PWR.t15 = 0.05'); await step(50);
  ok(await gone(a), 'YILDIZ YAĞMURU: every 15 s three lanes 40 m ' + await ev('JSON.stringify([PWR.t15, STATE, AYR.on, ANKA.ph, HORSE.ph, REALM.ph, FG.on, dist, PL.lane])'));
  // chest guarantee
  await page.evaluate(() => { window.__ev("STATE = 'menu'"); });
  ok(await ev('CHEST.length') === 7 && await ev("CHEST[6].k") === 'tengri' && await ev('CHEST[6].cost') === 15000 && await ev('CHEST[6].odds.join()') === '0,40,45,15', 'TENGRİ SANDIĞI: 15.000, 0 / 40 / 45 / 15');
  const rolls = await page.evaluate(() => {
    const ev = window.__ev; ev('SAVE.pity = {}; SAVE.coins = 1e7');
    const keep = Math.random, R = [];
    Math.random = () => 0.01;   // always the commonest rarity
    try { for (let i = 0; i < 21; i++) { ev('CHO.on = false'); ev('chestBuy(0, false)'); R.push(ev('CHO.it.r')); } } finally { Math.random = keep; }
    return R;
  });
  ok(rolls[9] === 1 && rolls[19] === 1 && rolls.filter((r) => r >= 1).length === 2, 'family chest: every 10th is at least NADİR (' + rolls.join('') + ')');
  const tr = await page.evaluate(() => {
    const ev = window.__ev; ev('SAVE.pity = {}'); const keep = Math.random, R = [];
    Math.random = () => 0.01;
    try { for (let i = 0; i < 20; i++) { ev('CHO.on = false'); ev('chestBuy(6, false)'); R.push(ev('CHO.it.r')); } } finally { Math.random = keep; }
    return R;
  });
  ok(tr[19] === 3 && tr.slice(0, 19).every((r) => r === 1) && await ev('CHO.pity') === true, 'TENGRİ SANDIĞI: the 20th is İLAHİ (' + tr.join('') + ')');
  ok(await ev('CHEST[6].gold') && await ev('chestBuy(6, true)') === false, 'TENGRİ SANDIĞI does not open with a key');
  await ev('CHO.on = false');
  // pages
  if (out) fs.mkdirSync(out, { recursive: true });
  const shot = async (n) => { if (!out) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: out + '/' + n + '.png' }); };
  await ev('toMenu()'); await step(3); await ev("SHOP.open = true; SHOP.tab = 2; CHUI.sel = 6"); await step(1); await shot('chests');
  ok(await ev("BTNS.some((b) => b.id === 'chSel6')"), 'the chest grid shows the seventh chest');
  await ev('SHOP.open = false; EQUI.open = true; eqPick(0); EQUI.sel = 0'); await wear({ silah: 'kilic3' }); await ev('eqPick(0)'); await shot('eqpage');
  await ev('SAVE.fg.all = true; DEVI.open = true; DEVI.sel = -1'); await page.evaluate(() => window.__px().render(1 / 60));
  ok(await ev("BTNS.filter((b) => /^devSel/.test(b.id)).length") === await ev('devList().length'), 'the developer inventory shows every item');
  const i9 = await ev("devList().findIndex((it) => it.id === 'bot3')"); await ev(`onButton('devSel${i9}')`); await shot('devinv');
  ok(await ev("SAVE.eq.bot") === 'bot3' && await ev("pw('bot3')"), 'one tap wears TULPAR ÇİZMESİ');
  await ev(`onButton('devSel${i9}')`); ok(!(await ev("SAVE.eq.bot")), 'a second tap takes it off');
  await ev("onButton('devBest')"); ok(await ev("Object.values(SAVE.eq).every((id) => ITEM[id].r === 3)") && await ev('Object.keys(SAVE.eq).length') === 7, 'İLAHİLERİ KUŞAN wears seven divine items');
  await ev("onButton('devNone')"); ok(await ev('Object.keys(SAVE.eq).length') === 0, 'HEPSİNİ ÇIKAR');
  await ev("onButton('devClose')");
  // the friends build has no GELİŞTİRİCİ button
  const errs = logs.filter((l) => /error/i.test(l)); ok(!errs.length, 'no errors in the console ' + JSON.stringify(errs.slice(0, 3)));
  await close();
})();
