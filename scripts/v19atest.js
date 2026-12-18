// V19-A: boss duel (bar, weak-point taps, counters, phases, enraged moves, wounded escape, finisher under a third), the final
// window only on the weak point, coins at running height, whole coins, quitting keeps the gold, the cheat menu.
// node v19atest.js <root> [shotDir]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: OUT ? 2 : 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => OUT ? page.screenshot({ path: path.join(OUT, n + '.png') }) : null;
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  const until = (cond, max = 40000) => page.evaluate(([c, m]) => { const X = window.__px(); for (let i = 0; i < m; i++) { if (window.__ev(c)) { X.render(1 / 60); return i; } X.update(1 / 60); } return -1; }, [cond, max]);
  await step(30);

  // 1 · the cheat menu: five taps on the title
  await ev('toMenu()'); await step(4);
  const L = JSON.parse(await ev('JSON.stringify(CHT.logo)'));
  ok(!!L, 'the title records where it is');
  for (let i = 0; i < 4; i++) { await ev(`tap(${L.x + L.w / 2}, ${L.y + L.h / 2})`); await step(6); }
  ok(!(await ev('CHT.open')) && (await ev('STATE')) === 'menu', 'four taps: no menu yet, no run started');
  await ev(`tap(${L.x + L.w / 2}, ${L.y + L.h / 2})`); await step(2);
  ok(await ev('CHT.open'), 'the fifth tap opens the cheat menu');
  await shot('v19a_1_hile');
  const c0 = await ev('SAVE.coins'); await press('chtG1');
  ok((await ev('SAVE.coins')) === Math.floor(c0) + 1000, '+1000 ALTIN');
  const k0 = await ev('SAVE.keys || 0'); await press('chtKey'); ok((await ev('SAVE.keys')) === k0 + 10, '+10 ANAHTAR');
  const lv0 = await ev('lvOf(SAVE.xp).L'); await press('chtLv'); ok((await ev('lvOf(SAVE.xp).L')) === Math.min(lv0 + 1, await ev('LV_CAP')), '+1 SEVİYE');
  await ev('tap(3, 3)'); await step(2); ok(await ev('CHT.open') && (await ev('STATE')) === 'menu', 'a tap outside the buttons does nothing');
  await press('chtKm'); ok((await ev('SAVE.cheat.km')) === 3, 'start distance 3 km');
  await press('chtGod'); ok(await ev('SAVE.cheat.god'), 'immortality on');
  await press('chtClose'); ok(!(await ev('CHT.open')), 'KAPAT closes it');
  await ev('PIXRUN.start()'); await until("STATE === 'run'", 600); await step(3);
  ok((await ev('dist')) >= 3000, 'the run starts at 3 km (' + Math.round(await ev('dist')) + ')');
  ok(await ev('GOD'), 'immortal in the run');
  const hp0 = await ev('HP.v'); await ev('hpDamage(34)'); ok((await ev('HP.v')) === hp0, 'no damage while immortal');
  // quitting keeps the gold
  await ev('coinsRun = 37; pauseGame()'); const sc0 = await ev('SAVE.coins'); await ev('toMenu()');
  ok((await ev('SAVE.coins')) === Math.floor(sc0) + 37, 'quitting from the pause menu keeps the 37 gold taken');
  await ev('SAVE.cheat = {}; GOD = false; writeSave()');
  // whole coins with a gold bonus
  await ev('PIXRUN.start()'); await until("STATE === 'run'", 600);
  const frac = await ev('(() => { EQS.gold = 15; coinsRun = 0; const r = []; for (let i = 0; i < 20; i++) { takeCoin({ lane: 0, z: dist + 5, y: 0.7, x: 0 }); r.push(coinsRun); } EQS.gold = 0; return JSON.stringify(r); })()');
  const fr = JSON.parse(frac);
  ok(fr.every(Number.isInteger) && fr[19] === 23, 'a 15 % gold bonus gives whole coins: 20 coins → ' + fr[19]);

  // 2 · coins at running height everywhere (the realm road, the cave's helix, the power-ups' stand-ins)
  await ev('toMenu()'); await step(2);
  await ev(`(() => { window.__lowC = []; const a = addCoin; addCoin = function (l, z, y) { if ((y || 0) < 0.5) window.__lowC.push(Math.round(z) + ':' + y + ':' + new Error().stack.split('\\n')[2].trim().slice(3, 40)); return a(l, z, y); }; })()`);
  await ev('PIXRUN.start()'); await until("STATE === 'run'", 600); await ev('PIXRUN.god(true)');
  await until('dist > 7000', 40000);
  const low = JSON.parse(await ev('JSON.stringify(window.__lowC.slice(0, 6))')), nLow = await ev('window.__lowC.length');
  ok(nLow === 0, 'no coin placed sunk in the road through 7 km (' + nLow + ') ' + low.join(' | '));
  await ev('PIXRUN.god(false)');

  // 3 · the duel: chapter 1 of the story meets TEPEGÖZ
  const toHunt = async () => {
    await ev('toMenu()'); await step(4); await ev('STMAP.open = true; STMAP.sel = 0'); await step(2); await press('stGo'); await step(10);
    await press('stTap'); await press('stTap'); await step(175); await ev('PIXRUN.god(true)');
    return (await until('BD.on', 40000)) >= 0;
  };
  ok(await toHunt(), 'the boss duel starts with the hunt');
  ok((await ev('BD.hp')) === 100 && (await ev('BD.ph')) === 1 && (await ev("BD.who")) === 'tg', 'TEPEGÖZ at full health, phase 1');
  await ev('BD.cd = 0'); const w = await until('BD.win > 0', 900);
  ok(w >= 0, 'the weak point glows');
  await step(1); await shot('v19a_2_duel');
  const sxy = JSON.parse(await ev('JSON.stringify([BD.sx, BD.sy])'));
  await ev(`tap(${sxy[0] > 195 ? 20 : 370}, 700)`);
  ok((await ev('BD.hp')) === 100, 'a tap away from the glow does nothing');
  await ev(`tap(${sxy[0]}, ${sxy[1]})`);
  ok((await ev('BD.hp')) === 75, 'a tap on the glow hits (' + await ev('BD.hp') + ')');
  ok((await ev('BD.win')) === 0, 'the glow goes out after a hit');
  await ev('bdHit(15, "TEST")'); ok((await ev('BD.ph')) === 2, 'under 66 %: phase 2');
  const nObs = await ev('OBS.filter((o) => !o.gone && o.tr && o.tr.bd).length + OBS.filter((o) => !o.gone && o.kind === "ch_wave").length');
  await ev('BD.mvT = 0'); await until('OBS.some((o) => !o.gone && ((o.tr && o.tr.bd) || o.kind === "ch_wave"))', 1200);
  const nObs2 = await ev('OBS.filter((o) => !o.gone && o.tr && o.tr.bd).length + OBS.filter((o) => !o.gone && o.kind === "ch_wave").length');
  ok(nObs2 > nObs, 'the enraged boss puts a move on the road (' + nObs + ' → ' + nObs2 + ')');
  await step(1); await shot('v19a_3_rage');
  await ev('bdHit(30, "TEST")'); ok((await ev('BD.ph')) === 3 && (await ev('BD.hp')) <= 34, 'under 33 %: phase 3');
  // a rock struck back hurts it
  const hpc = await ev('BD.hp');
  await ev('bdRock(0, dist + 30, curTheme)');
  const ctr = await ev('chCounter()');
  ok(ctr && (await ev('BD.hp')) < hpc, 'a rock struck back hurts it: health ' + hpc + ' → ' + await ev('BD.hp'));
  const fw = await until("FIN.ph === 'win'", 40000); await step(1);
  ok(fw >= 0 && (await ev('SLC.on')), 'under a third at the end: the slicing duel opens');
  await ev('tap(20, 760)'); await step(1);
  ok((await ev("FIN.ph")) === 'win', 'a tap anywhere does not strike');
  const fp = JSON.parse(await ev('(() => { const s = toScreen(FIN.wp.x, FIN.wp.y, FIN.wp.z); return JSON.stringify(s); })()'));
  await ev(`tap(${fp[0]}, ${fp[1]})`);
  ok((await ev("FIN.ph")) === 'strike', 'a tap on the weak point strikes');
  // a swipe in the window (a finger down) does not strike
  ok(await toHunt(), 'second hunt');
  const fw2 = await until("FIN.ph === 'win' || FIN.ph === 'done'", 40000);
  ok(fw2 >= 0 || (await ev("FIN.ph")) === 'done', 'at full health the window does not open');
  const big = await ev('JSON.stringify(BIGQ.map((b) => b.str))');
  ok((await ev("FIN.ph")) !== 'win' && /YARALI KAÇTI/.test(big), 'it gets away wounded: ' + big);
  // the window with a finger down
  await ev('SAVE.cheat = { boss: true }');
  ok(await toHunt(), 'third hunt (weak boss)');
  ok((await ev('BD.hp')) === 30, 'PATRONLAR ZAYIF: it starts at 30 %');
  await until("FIN.ph === 'win'", 40000);
  await ev('ptr = { id: 1 }; doAction("left")'); ok((await ev("FIN.ph")) === 'win', 'a swipe does not strike');
  await ev('ptr = null; doAction("left")'); ok((await ev("FIN.ph")) === 'strike', 'a key strikes');
  await ev('SAVE.cheat = {}');
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
