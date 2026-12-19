// V24: combat depth, difficulty and loot, Patron Meydanı. node scripts/v24test.js build/<name> [shots dir]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = async (n) => { if (!OUT) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { await step(1); const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  await step(30);
  await ev('SAVE.cheat = {}; SAVE.bst = {}; SAVE.encS = 0; SAVE.encB = 0; delete SAVE.inv.pgtg; window.__arnManual = true');

  // 1 · the pieces
  ok(await ev("Object.keys(ARN_DEF).every((k) => ARN_DEF[k].st.length === 4 && ARN_DEF[k].st[3].n === 4)"), 'every boss has a fourth stage');
  ok(await ev("ENC_BOSS.every((k) => ITEM[pgId(k)] && ITEM[pgId(k)].r === 3 && PW[pgId(k)])"), 'every boss has his own İLAHİ item with a power');
  ok(await ev("(() => { const C = CHEST[CHEST.length - 1]; for (let i = 0; i < 3000; i++) { const it = chestRoll(C); if (it && it.boss) return false; } return true; })()"), 'no boss item ever comes out of a chest');
  ok(await ev("Object.values(ARN_SP).length === 10 && Object.values(ARN_SHOT).every((s) => ARN_SP[s])"), 'every weapon family has a special strike');

  // 2 · the Meydan from the menu
  await ev('toMenu()'); await step(6);
  ok(!!(await btn('meyOpen')), 'the menu has PATRON MEYDANI');
  await shot('v24_menu');
  await press('meyOpen');
  ok(await ev('MEY.ui && MEY.tab === "sel"'), 'it opens the Meydan page');
  await ev('SAVE.encS = 0; MEY.sel = 1'); await step(2);
  await press('meyS1');
  const AO = await ev('allOpen()');
  ok(AO || await ev("MEY.msgT > 0 && MEY.msg === 'ÖNCE YOLDA KARŞILAŞ'"), 'a boss never met is locked' + (AO ? ' (dev build: everything open, skipped)' : ''));
  await ev("SAVE.encS = encBit('tg') | encBit('evren') | encBit('karakus')"); await press('meyS0');
  await press('meyD1');
  ok(await ev('MEY.diff') === (AO ? 1 : 0), 'ÖFKELİ is locked before a NORMAL win');
  await ev('MEY.diff = 0'); await step(2);
  await shot('v24_page');
  if (!AO) { await press('meyRush'); ok(await ev('!MEY.on'), 'the rush is locked before three bosses are beaten'); }

  // 3 · a real fight: a careful player who uses the rage strike
  const DODGE = `(() => {
    const D = arnDanger(), cur = PL.lane, land = D.land;
    const best = [-1, 0, 1].sort((a, b) => (land[b] - land[a]) || (Math.abs(a - cur) - Math.abs(b - cur)))[0];
    if (!D.chase && land[cur] < 0.75 && land[best] > land[cur] + 0.05 && (window.__mvT = (window.__mvT || 0) + 1) > 3) { window.__mvT = 0; doAction(best < cur ? 'left' : 'right'); }
    if (D.jump < 0.24 && D.jump > 0.02 && !PL.air) doAction('up');
    if (D.chase && !PL.air && (PL.laneT || 0) >= 0.99 && (window.__cT = (window.__cT || 0) + 1) > 2) { window.__cT = 0; doAction(D.chase > 0 ? 'right' : 'left'); }
    if (D.roll < 0.4 && D.roll > 0.02 && PL.roll <= 0 && !PL.air) doAction('down');
    if (D.ring && typeof RG === 'object' && D.ring[RG.inner ? 1 : 0] < 0.6 && !PL.air) doAction(RG.inner ? 'down' : 'up');
    if (typeof RG === 'object' && RG.inner && !ARN_HAZ.length && !PL.air && PL.roll <= 0) doAction('down');
    if (D.parry && (window.__pT = (window.__pT || 0) + 1) > 6) { window.__pT = 0; tap(W / 2, H / 2); return 'parry'; }
    if (arnSpReady() && !ARN_HAZ.length && ARN.open <= 0) { const r = arnSpRect(); tap(r.x + r.w / 2, r.y + r.h / 2); return 'sp'; }
    if (ARN.tb && !ARN.tb.fly && ARN.tb.sx >= 0 && ARN.tb.t > 0.5) tap(ARN.tb.sx, ARN.tb.sy);
    else if (ARN.open > 0 && ARN.sx >= 0 && !ARN.bolts.length && (window.__tT = (window.__tT || 0) + 1) > 12) { window.__tT = 0; tap(ARN.sx, ARN.sy); }
    return '';
  })()`.replace(/\n/g, ' ');
  const fight = () => page.evaluate(async (DODGE) => {
    const X = window.__px(), E = window.__ev; let sp = 0, f = 0, maxSt = 0, gasp = false, comboMax = 0;
    for (; f < 60 * 400 && E('MEY.on'); f++) {
      if (E('ARN.on')) { if (E(DODGE) === 'sp') sp++; maxSt = Math.max(maxSt, E('ARN.st')); if (E('ARN.gasp')) gasp = true; comboMax = Math.max(comboMax, E('ARN.combo')); }
      X.update(1 / 60);
      if (E("ARN.ph === 'fin' && FIN.ph === 'win'")) E('finAct()');
    }
    return { f, sp, maxSt, gasp, comboMax, taken: E('ARN.taken'), at: E("JSON.stringify({S:STATE,mp:MEY.ph,aon:ARN.on,aph:ARN.ph,fin:FIN.ph,slc:SLC.on,tg:TG.on,cr:CR.on,dying:typeof dyingT!=='undefined'?dyingT:0,pause:typeof paused!=='undefined'?paused:0})"), res: E('MEY.res && JSON.stringify(MEY.res)') };
  }, DODGE);
  const bd0 = await ev('SAVE.bestDist'), c0 = await ev('Math.floor(SAVE.coins)');
  await press('meyGo');
  await step(60);
  ok(await ev("ARN.on && ARN.kind === 'tg' && ARN.diff === 0 && curTheme === 0"), 'DÖVÜŞ: Tepegöz fights in his own forest');
  await step(150); await shot('v24_fight');
  const r1 = await fight();
  console.log('tg', JSON.stringify(r1).slice(0, 400));
  const R1 = r1.res ? JSON.parse(r1.res) : null;
  ok(R1 && R1.win && R1.T > 5, 'the careful player wins (' + (R1 && R1.T) + ' s, taken ' + r1.taken + ')');
  ok(r1.taken <= 1, 'with (almost) no hit taken');
  ok(r1.maxSt === 4 && r1.gasp, 'the fourth stage and the last breath come');
  ok(r1.sp >= 1, 'the rage fills and the special strike is used (' + r1.sp + ')');
  ok(r1.comboMax >= 3, 'the combo chains (' + r1.comboMax + ')');
  ok(await ev("MEY.ui && MEY.tab === 'res' && STATE === 'menu'"), 'the result page opens over the menu');
  ok(await ev("SAVE.bst.tg.n === 1 && SAVE.bst.tg.c === 1 && SAVE.bst.tg.t[0] > 0"), 'the win is counted and timed, the bronze cup is his');
  ok(await ev('Math.floor(SAVE.coins)') - c0 >= 150, 'the first win gives gold');
  ok(await ev('SAVE.bestDist') === bd0, 'the jump to his land is no distance record');
  await shot('v24_result');

  // 4 · the dodge roll, rage and combo by hand
  await press('meyAgain'); for (let i = 0; i < 60 && (await ev("ARN.ph")) !== 'fight'; i++) await step(10); await step(5);
  await ev("ARN_HAZ.length = 0; ARN.cur = null; ARN.gap = 99"); await step(2);
  const hp0 = await ev('HP.v');
  await ev("doAction('down')"); await step(2);
  ok(await ev('ARN.iT > 0'), 'a slide in the arena is a dodge roll');
  await ev("arnHurt(20, 'TEST')"); await step(1);
  ok(await ev('HP.v') === hp0 && await ev('ARN.perf === 1 && ARN.rage >= 20 && ARN.combo >= 1'), 'a blow in its first moment is a perfect dodge (no damage, rage, combo)');
  await step(40);
  await ev("doAction('down')"); await step(2);
  ok(await ev('ARN.iT === 0'), 'the roll needs a breath before it saves again');
  await step(80); await ev('ARN.combo = 6; ARN.rage = 40; PL.inv = 0'); await ev("arnHurt(10, 'TEST')"); await step(1);
  ok(await ev('ARN.combo === 0 && ARN.rage === 20'), 'a blow breaks the combo and costs rage');
  // every family's special strike lands
  let allSp = true;
  for (const f of ['yay', 'sapan', 'mizrak', 'bumerang', 'hancer', 'kilic', 'topuz', 'kamci', 'asa', null]) {
    await ev(`(() => { EQS.fam = ${f ? "'" + f + "'" : 'null'}; ARN.wk = null; ARN.hp = 100; ARN.st = 1; ARN.gasp = false; arnClearHaz(); ARN.cur = null; ARN.open = 0; ARN.roarT = 0; ARN.rage = 100; ARN.combo = 0; return 1; })()`);
    const okSp = await ev('arnSpecial()'); await step(70);
    const hp = await ev('ARN.hp');
    if (!okSp || hp > 80 || hp < 60) { allSp = false; console.log('  special', f, okSp, hp); }
  }
  ok(allSp, 'every special strike flies and does about a third of a stage');
  await ev('toMenu()'); await step(4);
  ok(await ev('!MEY.on && !ARN.on'), 'leaving from the pause menu ends the Meydan without a result');

  // 5 · the levels: ÖFKELİ opens, is harder, and gives the boss's item
  await ev("MEY.ui = true; MEY.tab = 'sel'; MEY.sel = 0"); await step(2);
  await press('meyD1');
  ok(await ev('MEY.diff === 1'), 'after a NORMAL win ÖFKELİ opens');
  await ev('window.__arnManual = false; PIXRUN.god(true)'); await press('meyGo'); await step(60);
  ok(await ev('ARN.on && ARN.diff === 1 && ARN.auto'), 'the fight is on ÖFKELİ');
  ok(await ev("arnStage().tw < ARN_DEF.tg.st[ARN.st - 1].tw && arnStage().pool.includes('embers') && Math.abs(arnDmgK() - 1 / 1.35) < 1e-6"), 'ÖFKELİ: quicker, tougher, with the ember rain');
  for (let i = 0; i < 400 && await ev('MEY.on'); i++) await step(30);
  ok(await ev("MEY.res && MEY.res.win && SAVE.bst.tg.c === 2 && SAVE.inv.pgtg >= 1"), 'the ÖFKELİ win gives BASAT YAYI and the silver cup');
  ok(await ev('MEY.res && !MEY.res.sent'), 'an auto-fight is never sent to the boards');
  await ev('PIXRUN.god(false)');

  // 6 · the rush: two bosses back to back (cheat start at stage III keeps it short)
  await ev("SAVE.cheat = { boss: true }; PIXRUN.god(true); meyStart(['evren', 'karakus'], 0)");
  let seen = [];
  for (let i = 0; i < 1600 && await ev('MEY.on'); i++) { await step(30); const k = await ev('ARN.on ? ARN.kind : ""'); if (k && !seen.includes(k)) seen.push(k); }
  const RR = JSON.parse(await ev('JSON.stringify(MEY.res)'));
  ok(RR && RR.win && RR.rush && RR.kills.length === 2 && seen.join() === 'evren,karakus', 'a rush fights them one after another (' + seen.join() + ')');
  ok(Math.abs(RR.T - (RR.kills[0].T + RR.kills[1].T)) < 0.25, 'the rush time is the sum of the fights');
  ok(await ev("SAVE.bst.rush && SAVE.bst.rush.n === 1"), 'the rush is counted');
  await ev('SAVE.cheat = {}; PIXRUN.god(false)');

  // 7 · a fall ends it, with no run record
  const bd1 = await ev('SAVE.bestDist');
  await ev("meyStart(['karakus'], 0)"); await step(60); await step(160);
  for (let i = 0; i < 200 && await ev('MEY.on'); i++) { await ev("PL.inv = 0; arnHurt(60, 'TEST')"); await step(20); }
  ok(await ev("MEY.res && !MEY.res.win && STATE === 'menu'"), 'a fall in the Meydan shows YENİLDİN');
  ok(await ev('SAVE.bestDist') === bd1, 'and leaves no distance record');

  // 8 · the encyclopedia shows the record
  await ev("MEY.ui = false; ENC.open = true; ENC.tab = 1; ENC.sel = 0"); await step(3);
  await shot('v24_enc');
  ok(await ev("BTNS.some((b) => b.id === 'encBack')"), 'the encyclopedia page draws with the records');
  await ev('ENC.open = false'); await step(2);

  // 9 · the boards page
  await ev("MEY.ui = true; MEY.tab = 'sel'"); await step(2); await press('meyLb'); await step(10);
  ok(await ev("MEY.tab === 'lb'"), 'SIRALAMA opens (offline in tests: ' + (await ev('MEY.lbErr')) + ')');
  await shot('v24_lb');
  const er = errors(logs); ok(er.length === 0, 'no page errors' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
  await close();
})();
