// V13: SENİN KAHRAMANIN (the creator, armour on the model, the name, a bad save), BÖRÜ ALP / UMAY KAMI, experience and levels,
// the tree (order, points, stats on top of the items, reset), the pages. node v13test.js <root>
const { open } = require('./lib');
(async () => {
  const root = process.argv[2];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const meshes = () => ev('(() => { let n = 0; RIG.root.traverse((c) => { if (c.isMesh && c.geometry.attributes.position) n += c.geometry.attributes.position.count; }); return n; })()');
  ok(await ev("CHARS.length") === 19 && await ev("['boru','umay','sen'].every((id) => CHARS.some((c) => c.id === id && CHAR_STORY[id]))"), '19 characters: BÖRÜ ALP, UMAY KAMI, SENİN KAHRAMANIN, each with a story');
  // the custom hero
  await ev("SAVE.eq = {}; eqCalc(); switchChar(meIdx())"); const m0 = await meshes();
  ok(await ev("CHARS[SAVE.char].name") === 'SENİN KAHRAMANIN', 'no name yet: SENİN KAHRAMANIN');
  await ev("SAVE.me.name = meName('  alpagu  bey!!  '); writeSave()");
  ok(await ev("CHARS[SAVE.char].name") === 'ALPAGU BEY', 'the name is cleaned (upper case, no marks): ' + await ev("CHARS[SAVE.char].name"));
  await ev("SAVE.me.h = 4; SAVE.me.w = 0; switchChar(meIdx())");
  ok(Math.abs(await ev("RIG.body.scale.y") - 1.08) < 1e-6 && Math.abs(await ev("RIG.body.scale.x") - 0.9) < 1e-6, 'height and build scale the body');
  await ev("onButton('creOpen')"); ok(await ev("CRE.open"), 'DÜZENLE opens the creator');
  const p0 = await ev("SAVE.me.pal"); await ev("onButton('creN8')"); ok(await ev("SAVE.me.pal") === (p0 + 1) % 8, '▶ steps the clothing');
  await ev("onButton('creP8')"); ok(await ev("SAVE.me.pal") === p0, '◀ steps back');
  await ev("onButton('creRnd')"); ok(await ev("Object.keys(ME_KEYS).every((k) => SAVE.me[k] >= 0 && SAVE.me[k] < ME_KEYS[k])"), 'RASTGELE stays in range');
  await ev("onButton('creDone')"); ok(!(await ev("CRE.open")), 'TAMAM closes');
  // armour shows on this hero only
  await ev("SAVE.me.hair = 2; SAVE.me.beard = 2; SAVE.me.acc = 0; switchChar(meIdx())"); const m1 = await meshes();
  await ev("for (const s of ['migfer','zirh','pelerin','eldiven','bot']) SAVE.eq[s] = ITEMS.find((i) => i.slot === s && i.r === 3).id; eqRebuild()");
  const m2 = await meshes();
  ok(m2 > m1 + 3000, 'worn armour adds parts to SENİN KAHRAMANIN (' + m1 + ' → ' + m2 + ')');
  await ev("switchChar(0)"); const k1 = await meshes(); await ev("const e = SAVE.eq; SAVE.eq = {}; eqCalc(); switchChar(0); window.__k = e"); const k0 = await meshes();
  ok(k1 === k0, 'on a ready character the armour does not change the model (' + k0 + ' / ' + k1 + ')');
  await ev("SAVE.eq = window.__k; eqCalc()");
  // a bad save
  await ev("SAVE.me = { name: 42, skin: 99, eye: -1, hair: 'x' }; meFix()");
  ok(await ev("SAVE.me.name === '' && SAVE.me.skin === ME_DEF.skin && SAVE.me.eye === ME_DEF.eye && SAVE.me.pal === ME_DEF.pal"), 'a broken hero in the save is mended');
  await ev("switchChar(CHARS.findIndex((c) => c.id === 'boru'))"); const b1 = await meshes();
  await ev("switchChar(CHARS.findIndex((c) => c.id === 'umay'))"); const u1 = await meshes();
  ok(b1 > 3000 && u1 > 3000, 'BÖRÜ ALP (' + b1 + ') and UMAY KAMI (' + u1 + ') build');
  // levels
  ok(await ev("lvOf(0).L") === 1 && await ev("lvOf(449).L") === 1 && await ev("lvOf(450).L") === 2 && await ev("lvOf(1e9).L") === 30, 'levels: 450 XP to level 2, cap 30');
  await ev("SAVE.eq = {}; SAVE.xp = 0; SAVE.tree = {}; eqCalc(); switchChar(0)");
  ok(await ev("treePts()") === 0 && !(await ev("treeBuy('w1')")), 'level 1: no points, nothing to buy');
  await ev("SAVE.xp = lvOf(0).need + xpNeed(2) + xpNeed(3)"); // level 4: 3 points
  ok(await ev("lvOf(SAVE.xp).L") === 4 && await ev("treePts()") === 3, 'level 4: 3 points');
  ok(!(await ev("treeBuy('w2')")), 'the second node needs the first');
  const r0 = await ev("wStat().reach"); await ev("treeBuy('w1'); treeBuy('w1')");
  ok(Math.abs(await ev("wStat().reach") / r0 - 1.1) < 1e-6, 'KESKİN GÖZ 2: reach +10%');
  await ev("treeBuy('w2')"); ok(await ev("treePts()") === 0 && !(await ev("treeBuy('k1')")), 'out of points');
  await ev("SAVE.xp += 1e6"); await ev("treeBuy('k1'); treeBuy('k1'); treeBuy('k1')"); ok(await ev("HP.max") === 130, 'SAĞLAM BEDEN 3: health 130');
  await ev("SAVE.eq = { zirh: ITEMS.find((i) => i.slot === 'zirh' && i.r === 0).id }; eqCalc()");
  ok(await ev("HP.max") === 130 + await ev("Math.round(ASTAT.zirh.hp)"), 'the tree adds on top of the armour');
  for (const id of ['w3', 'w4', 'w5']) await ev(`treeBuy('${id}'); treeBuy('${id}'); treeBuy('${id}')`);
  ok(await ev("EQS.ef.yildirim") === 1 && await ev("wStat().pierce") === 2 && await ev("wStat().heal") === 3, 'YILDIRIM, ALP ÖFKESİ (pierce 2), KAN BAĞI 3 (+3 a break)');
  ok(await ev("treeRank('w4')") === 1, 'a one-rank node stops at 1');
  await ev("SAVE.coins = 400"); ok(!(await ev("treeReset()")), 'SIFIRLA needs 500 gold');
  await ev("SAVE.coins = 600"); ok(await ev("treeReset()") && await ev("SAVE.coins") === 100 && await ev("treeSpent()") === 0 && await ev("HP.max") === 100 + await ev("Math.round(ASTAT.zirh.hp)"), 'SIFIRLA: points back, 500 gold, stats gone');
  await ev("SAVE.xp = 0; SAVE.tree = { w1: 3, k5: 9, zz: 2 }; treeFix()"); ok(await ev("JSON.stringify(SAVE.tree)") === '{}', 'a save with more spent than earned gets its points back');
  // experience in a run
  await ev("SAVE.eq = {}; SAVE.xp = 0; eqCalc()");
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); }); await step(600);
  const d = await ev("dist"), x = await ev("SAVE.xp");
  ok(Math.abs(x - Math.floor(d / 5)) <= 2, 'the road gives 1 XP per 5 m (' + Math.floor(d) + ' m → ' + x + ' XP)');
const x0 = await ev("SAVE.xp"); await ev("xpGain(300)"); ok(await ev("SAVE.xp") === x0 + 300, 'a boss: +300');
  await page.evaluate(() => PIXRUN.god(false));
  // the pages
  await ev("STATE = 'menu'; onButton('trOpen')"); ok(await ev("TRUI.open"), 'AĞAÇ opens'); await ev("onButton('trBack')");
  await ev("onButton('prOpen')"); ok(await ev("PRUI.open"), 'PROFİL opens'); await ev("onButton('prTree')"); ok(await ev("TRUI.open && !PRUI.open"), 'PROFİL → YETENEK AĞACI');
  ok(await ev("window.__pxMenuBack()") && !(await ev("TRUI.open")), 'back closes the tree');
  const errs = logs.filter((l) => /error/i.test(l)); ok(!errs.length, 'no errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await close();
})();
