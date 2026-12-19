// V21-C: weapon strikes, impact rings, afterimages, flinch, stun stars. node scripts/v21ctest.js build/<name>
const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await step(30);
  await ev('toMenu()'); await step(4); await ev('PIXRUN.start()'); await step(90);
  await ev(`(() => { window.__arnManual = true; const k='karakus'; const R = crEnsure(k); Object.assign(CR, { on: true, kind: k, D: CRS[k], R, zA: dist - 10, zF: dist + 400, zB: dist + 500, side: 1, atk: [], st: 1, ph: 0, end: true, U: 15, th: curTheme }); R.root.visible = true; R.root.position.set(7, 0, -10); return arnStart('cr'); })()`);
  for (let _i = 0; _i < 80 && (await ev('ARN.ph')) !== 'fight'; _i++) await step(10); await step(2);
  ok(await ev("ARN.ph") === 'fight', 'the fight begins');
  const want = { yay: 'arrow', arbalet: 'arrow', sapan: 'stone', mizrak: 'spear', bumerang: 'rang', hancer: 'knife', cift: 'knife', kilic: 'slash', tirpan: 'slash', balta: 'slash', topuz: 'quake', balyoz: 'quake', kamci: 'lash', asa: 'orb' };
  let allSty = true, allHit = true, allRing = true;
  for (const f of Object.keys(want).concat([null])) {
    await ev(`(() => { EQS.fam = ${f ? "'" + f + "'" : 'null'}; ARN.wk = null; ARN.crit = false; ARN.hp = 100; ARN.st = 1; arnClearHaz(); ARN.cur = null; ARN.open = 3; ARN.bolts.length = 0; return 1; })()`);
    await step(2);
    await ev('arnShoot()');
    const sty = await ev('ARN.bolts[0] && ARN.bolts[0].sty');
    if (sty !== (f ? want[f] : 'bolt')) { allSty = false; console.log('  style', f, sty); }
    await step(3);
    const vis = await ev('ARN.bolts[0] ? ARN.bolts[0].obj.visible : true');
    await step(25);
    const r = await ev('({hp: ARN.hp, n: ARN.bolts.length, rings: ARN_FX.filter((x) => x.k === "ring").length})');
    const want0 = await ev('100 - Math.round(17 * (typeof v26Ranged === "function" && !v26Ranged() ? 1.25 : 1))');
    if (r.hp !== want0 || r.n !== 0 || !vis) { allHit = false; console.log('  hit', f, JSON.stringify(r), vis); }
    if (!r.rings && !(await ev('ARN_POOL.ring && ARN_POOL.ring.length > 0'))) allRing = false;
  }
  ok(allSty, 'every weapon family throws its own strike');
  ok(allHit, 'every strike flies, lands and does its damage');
  ok(allRing, 'an impact ring rides out from the hit');
  await ev("arnClearHaz(); ARN.cur = null; ARN.open = 2; ARN.rec = 0"); await step(3);
  ok(await ev("ARN_POOL.star.filter((o) => o.visible).length") === 5, 'a stunned boss sees five stars');
  await ev("ARN.open = 0"); await step(3);
  ok(await ev("ARN_POOL.star.filter((o) => o.visible).length") === 0, 'the stars go when he recovers');
  await ev("ARN.rec = 5; doAction(PL.lane > -1 ? 'left' : 'right')"); await step(2);
  ok(await ev("ARN_HERO.ghosts.filter((g) => g.obj.visible).length") >= 1, 'a dodge leaves an afterimage');
  await step(40);
  ok(await ev("ARN_HERO.ghosts.filter((g) => g.obj.visible).length") === 0, 'the afterimage fades');
  const y0 = await ev('RIG.root.rotation.x');
  await ev("PL.inv = 0; HP.v = 100; arnHurt(5, null)"); await step(8);
  const f = await ev("({fl: ARN_HERO.flT, off: !!ARN_HERO.off, rx: RIG.root.rotation.x})");
  ok(f.fl > 0 && f.off && f.rx < y0 - 0.1, 'the hero flinches back from a blow');
  await step(40);
  ok(await ev("!ARN_HERO.off"), 'the flinch ends');
  await ev("arnNear({})"); await step(1);
  ok(await ev("ARN_HERO.ghosts.some((g) => g.obj.visible && g.mat.color.getHex() === 0xffd23a)"), 'a close call leaves a gold afterimage');
  await ev("ARN.st = 4; ARN.hp = 1; arnHit(5, 'eye')"); await step(30);   // V24: the fourth stage ends in the last breath, then he goes down
  for (let i = 0; i < 40 && (await ev("ARN.ph")) !== 'down'; i++) { await ev('PL.inv = 9; HP.v = 100'); await step(15); }
  ok(await ev("ARN.ph") === 'down', 'a beaten boss trembles and smokes');
  await step(900);
  ok(await ev("!ARN.on && ARN_FX.length === 0 && ARN_HERO.ghosts.every((g) => !g.obj.visible) && ARN_POOL.star.every((o) => !o.visible)"), 'nothing is left behind when the arena ends');
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await close();
})();
