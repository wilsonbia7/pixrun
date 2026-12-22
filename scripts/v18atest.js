// V18-A: the five human companions (model, place beside the hero, each one's job) and the companion trinkets (slots, numbers,
// chest). node v18atest.js <root> [shots dir]
const { open } = require('./lib');
const fs = require('fs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  if (out) fs.mkdirSync(out, { recursive: true });
  const shot = async (n) => { if (!out) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: out + '/' + n + '.png' }); };
  ok(await ev('PETS.length') === 16 && await ev("PETS.filter((p) => p.kind === 'human').length") === 5, '16 companions, five of them people');
  ok(await ev("PETS.every((p) => p.n && p.st && p.pw && (p.cost > 0 || p.need))") && await ev("PETS.every((p) => [p.n, p.k, p.pw, p.st, p.needD || ''].join('').split('').every((c) => c === ' ' || FONT[c] || DIAC[c]))"), 'each with name, story, power, a price or a deed; every letter in the font');
  ok(await ev("DIAC['Â'] && glyphPix('Â').some(([x, y]) => y < 0)"), 'the font has Â (A with a circumflex)');
  // every person builds, the hero keeps his own colours
  const before = await ev('JSON.stringify(HERO)');
  for (const id of ['erten', 'kamana', 'toygar', 'ceri', 'aybike']) {
    await ev(`SAVE.pet = '${id}'; petBuild()`);
    ok(await ev(`PETV.id === '${id}' && PETV.M && PETV.M.kind === 'human' && PETV.M.R.root.children.length > 0`), id + ' is built');
    if (out) { await page.evaluate(() => window.__ev('PTUI.open = false')); await step(20); await shot('menu_' + id); }
  }
  ok(await ev('JSON.stringify(HERO)') === before, 'building them leaves the hero\'s palette as it was');
  await ev("PTUI.open = true; PTUI.sel = PETS.findIndex((p) => p.id === 'toygar'); SAVE.pet = 'toygar'; SAVE.peq = { ybag: 'ybag3' }"); await step(2); await shot('page');
  ok(await ev("BTNS.filter((b) => /^peq\\d$/.test(b.id)).length") === 3, 'YOLDAŞLAR shows the three trinket slots');
  await ev("PTUI.open = false");
  // the trinkets
  ok(await ev('ITEMS.filter((i) => /^y(bag|nazar|cin)/.test(i.fam)).length') === 12 && await ev("CHEST.find((C) => C.k === 'tilsim').fams.includes('ybag')"), '12 trinkets, in the TILSIM SANDIĞI');
  await ev("for (const i of ITEMS) SAVE.inv[i.id] = SAVE.inv[i.id] || 1; SAVE.pet = 'bori'; SAVE.peq = {}; eqCalc()"); const k0 = await ev('petK()');
  await ev("SAVE.peq = { ybag: 'ybag3', ynazar: 'ynazar3', ycin: 'ycin3' }; eqCalc()"); const k3 = await ev('petK()'), def = await ev('EQS.def'), gold = await ev('EQS.gold');
  ok(k0 === 1 && k3 > 1.3 && def >= 8 && gold >= 13, 'KUT BAĞI ×' + k3.toFixed(2) + ', NAZARLIK zırh %' + Math.round(def) + ', ÇINGIRAK altın %' + Math.round(gold));
  await ev("SAVE.pet = ''; eqCalc()"); ok(await ev('petK()') === 1 && await ev('EQS.def') < def, 'without a companion the trinkets do nothing');
  ok(await ev("itemLines(ITEM.ybag2).length === 2 && /YOLDAŞIN GÜCÜ/.test(itemLines(ITEM.ybag2)[0])"), 'the trinket lines');
  await ev("SAVE.pet = 'erten'; SAVE.peq = {}; eqCalc(); PTUI.open = true"); await step(2);
  await ev("onButton('peq0')"); const a1 = await ev('SAVE.peq.ybag'); await ev("onButton('peq0')"); const a2 = await ev('SAVE.peq.ybag');
  ok(a1 === 'ybag3' && a2 === 'ybag2', 'a tap puts on the next trinket (' + a1 + ' → ' + a2 + ')');
  await ev("SAVE.peq = {}; PTUI.open = false; eqCalc()");
  // into a run with ALP ERTEN
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(900); }); await step(150); await page.evaluate(() => PIXRUN.god(false));
  const clear = () => ev('for (const o of OBS) if (o.z1 < dist + 70 && o.z2 > dist - 5) { o.gone = true; if (o.obj) o.obj.visible = false; }');
  const put = (kind, a, dl = 0) => ev(`(() => { const ln = clamp(PL.lane + ${dl}, -1, 1); addObs('${kind}', ln, dist + ${a}, themeAt(dist)); const o = OBS[OBS.length - 1]; (window.__T = window.__T || []).push(o); return window.__T.length - 1; })()`);
  const gone = (i) => ev(`!!window.__T[${i}].gone`);
  await ev('PL.lane = 0; PL.x = laneX(0)'); await step(40); await shot('run_erten');
  ok(await ev('PETV.M && PETV.M.g.visible && Math.abs(PETV.x - PL.x) > 0.9'), 'ALP ERTEN runs beside the hero (x ' + (await ev('PETV.x - PL.x')).toFixed(2) + ')');
  await clear(); let a = await put('mosslog', 20, 1); await ev('PETR.huT = 0.05'); await step(40);
  ok(await gone(a), 'ALP ERTEN shoots a piece in another lane, 20 m ahead');
  // KAM ANA mends
  await ev("SAVE.pet = 'kamana'; eqCalc(); HP.v = 40; PETR.huT = 0.05"); await step(10);
  ok(await ev('HP.v') >= 51, 'KAM ANA +12 health (' + Math.round(await ev('HP.v')) + ')');
  // ÇERİ BAŞI KAYA spears the lane
  await ev("SAVE.pet = 'ceri'; eqCalc()"); await step(30); await clear(); a = await put('mosslog', 9); await ev('PETR.huT = 0.05'); await step(30);
  ok(await gone(a), 'ÇERİ BAŞI KAYA breaks the piece 9 m ahead');
  // KALKANCI TOYGAR takes a crash, then not for 30 s
  await ev("SAVE.pet = 'toygar'; eqCalc(); HP.v = HP.max; PL.inv = 0; PETR.shT = 0; EQR.pushT = 99");
  const r1 = await ev("hpCrash('crash', null)"); const h1 = await ev('HP.v'); await ev('PL.inv = 0'); await ev("hpCrash('crash', null)"); const h2 = await ev('HP.v');
  ok(r1 === true && h1 === await ev('HP.max') && h2 < h1, 'TOYGAR KALKANI: the first crash costs nothing, the next one does');
  await step(20); await shot('run_toygar');
  // İZCİ AYBİKE stuns the chaser's attack
  const st = await page.evaluate(() => { const keep = Math.random; Math.random = () => 0.1; try { window.__ev("SAVE.pet = 'aybike'; eqCalc()"); return window.__ev('chPlace(1)'); } finally { Math.random = keep; } });
  ok(st === true, 'İZCİ AYBİKE: the chaser\'s attack is stunned');
  // the friends build owns none of them at first
  const errs = logs.filter((l) => /error/i.test(l)); ok(!errs.length, 'no errors in the console ' + JSON.stringify(errs.slice(0, 3)));
  await close();
})();
