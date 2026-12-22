// V9-G checks and pictures for the story mode: node storytest.js <root> <outDir>
// the menu's HİKAYE button, the map, each chapter's opening scene, a played chapter to BÖLÜM TAMAM, every chapter played through in
// fast mode (its boss reached, the final strike, the end screen), a death inside a chapter, and the endless run untouched.
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = async (n) => { const t0 = Date.now(); await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 300000 }); console.log('shot', n, Date.now() - t0); };
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  await ev('SAVE.cheat = Object.assign(SAVE.cheat || {}, { boss: true })'); // V19: a full-HP boss escapes; these checks are about the finisher
  const best0 = await ev('JSON.stringify([SAVE.best, SAVE.bestDist])');

  // ---- 1. the menu and the map
  await step(30); await shot('01_menu');
  ok(!!(await btn('stOpen')), 'the menu has the HİKAYE button');
  ok(await press('stOpen'), 'HİKAYE opens'); await step(20);
  ok(await ev('STMAP.open') === true, 'the map is open');
  await shot('02_map');
  ok(await press('stSel2'), 'a stop can be chosen'); ok(await ev('STMAP.sel') === 2, 'stop 3 is chosen'); await shot('03_map_sel3');
  await press('stSel8'); await shot('04_map_ch9'); ok(!!(await btn('stGo')), 'the ninth stop, YILDIZ VADİSİ, has BAŞLA');
  await ev('__pxMenuBack()'); ok(await ev('STMAP.open') === false, 'back closes the map');

  // ---- 2. every chapter's opening scene
  for (let ch = 0; ch < 9; ch++) {
    await ev(`STMAP.open = true; STMAP.sel = ${ch}`); await step(2);
    ok(await press('stGo'), 'BAŞLA chapter ' + (ch + 1));
    await step(40);
    const st = JSON.parse(await ev('JSON.stringify({ s: STATE, ch: STORY.ch, boss: STORY.boss, th: curTheme, rel: Math.round(dist - STORY.z0), z0: STORY.z0, tg: !!(TG.obj && TG.obj.visible), cr: Object.keys(CR.M).filter((k) => CR.M[k].root.visible) })'));
    console.log('intro', JSON.stringify(st));
    ok(st.s === 'story' && st.ch === ch && st.th === ch, 'chapter ' + (ch + 1) + ' opens in its land with the opening scene');
    ok(st.boss === 'tg' ? st.tg : st.cr.includes(st.boss), 'its boss ' + st.boss + ' stands beside the road');
    await shot('10_intro_ch' + (ch + 1));
    if (ch === 0) { await step(400); await shot('11_intro_ch1_typed'); }
    await ev('toMenu()');
  }

  // ---- 3. chapter 1 played by hand: intro, countdown, run, the boss, the strike, BÖLÜM TAMAM
  await ev('STMAP.open = true; STMAP.sel = 0'); await step(2); await press('stGo'); await step(10);
  await press('stTap'); await press('stTap'); await step(2);
  ok(await ev("STATE === 'count'"), 'two taps: the scene ends, the countdown runs');
  await step(170); ok(await ev("STATE === 'run'"), 'the run starts'); await shot('20_run_start');
  ok(await ev("(stOn() && Math.abs(speedFor(dist) - speedFor__v9g(dist - STORY.z0)) < 1e-6)"), 'speed counts from the chapter start');
  await ev('PIXRUN.god(true)');
  const fast = (cond, max = 40000, strike = true) => page.evaluate(([cond, max, strike]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return i; if (strike && window.__ev("FIN.ph === 'win'")) window.__ev('finAct()'); X.update(1 / 60); } return -1; }, [cond, max, strike]);
  ok(await fast("FIN.ph !== 'off' && FIN.kind === STORY.boss", 40000, false) >= 0, 'the boss comes, the final strike opens at ' + await ev('Math.round(dist - STORY.z0)') + ' m');
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 600 && window.__ev("FIN.ph !== 'win'"); i++) X.update(1 / 60); });
  await step(4); await shot('21_strike_window');
  await page.keyboard.press('ArrowLeft'); await step(30); await shot('22_strike_hit');
  ok(await fast("STATE === 'over'", 2000) >= 0, 'the chapter ends after the strike');
  await step(30);
  const end1 = JSON.parse(await ev('JSON.stringify({ won: STORY.won, beat: STORY.beat, done: SAVE.stDone, b: SAVE.stBeat, rel: Math.round(dist - STORY.z0) })'));
  console.log('ch1 end', JSON.stringify(end1));
  ok(end1.won && end1.beat && (end1.done & 1) && (end1.b & 1), 'BÖLÜM TAMAM, Tepegöz beaten and saved');
  await shot('23_chapter_done');
  ok(!!(await btn('stAk')) && !!(await btn('stKara')) && !!(await btn('stMap')), 'AK YOL, KARA YOL and HARİTA are offered');
  await press('stAk'); ok(await ev("STATE === 'story' && STORY.ch === 1 && !STORY.dark"), 'AK YOL opens chapter 2');
  await ev('toMenu()'); await step(4);

  // ---- 4. every chapter in fast mode
  for (let ch = 0; ch < 9; ch++) {
    await ev(`storyBegin(${ch}); storyGo(); countdown = 0; PIXRUN.god(true)`); await step(1);
    let enc = [];
    const n = await page.evaluate(() => { const X = window.__px(), seen = []; for (let i = 0; i < 60000; i++) { if (window.__ev("STATE === 'over'")) return [i, seen]; const k = window.__ev("(CR.on ? CR.kind : TG.on ? 'tg' : BIO.on ? 'bio' : '') + '@' + Math.round(dist - STORY.z0)"); if (k[0] !== '@' && (!seen.length || seen[seen.length - 1].split('@')[0] !== k.split('@')[0])) seen.push(k); if (window.__ev("FIN.ph === 'win'")) window.__ev('finAct()'); X.update(1 / 60); } return [-1, seen]; });
    enc = n[1];
    const r = JSON.parse(await ev('JSON.stringify({ won: STORY.won, beat: STORY.beat, boss: STORY.boss, rel: Math.round(dist - STORY.z0), th: curTheme, sp: +speed.toFixed(1), coins: coinsRun })'));
    console.log('chapter', ch + 1, JSON.stringify(r), 'events', enc.join(' '));
    ok(n[0] >= 0 && r.won, 'chapter ' + (ch + 1) + ' completes (' + r.rel + ' m)');
    ok(r.beat, 'chapter ' + (ch + 1) + ': its boss ' + r.boss + ' was met and struck');
    ok(r.th === ch, 'chapter ' + (ch + 1) + ' stayed in its land');
    if (ch === 8) { await step(20); await shot('30_last_chapter_done'); }
    await ev('toMenu()');
  }

  // ---- 5. a death inside a chapter: the chapter's own end screen, TEKRAR starts it again, records untouched
  await ev('SAVE.testRev = false; SAVE.kut = 0; storyBegin(2); storyGo(); countdown = 0; PIXRUN.god(false)'); await step(1);
  ok(await fast("STATE === 'over'", 60000, true) >= 0, 'without god mode the run ends somewhere in chapter 3');
  await step(30); await shot('40_chapter_death');
  ok(await ev('stOn() && !STORY.won') === true, 'the death screen is the chapter\'s');
  ok(await ev('JSON.stringify([SAVE.best, SAVE.bestDist])') === best0, 'the records are untouched ' + best0);
  await press('retry'); ok(await ev("STATE === 'story' && STORY.ch === 2 && dist - STORY.z0 < 1"), 'TEKRAR starts chapter 3 again from its beginning');
  await ev('toMenu()'); await step(4);
  ok(await ev('!stOn() && STATE === "menu"'), 'back in the menu, the story is off');

  // ---- 6. the endless run untouched
  await ev('PIXRUN.god(true); PIXRUN.start()');
  ok(await ev("STATE === 'run' && !stOn() && dist < 1 && speedFor(0) === 14"), 'the endless run starts at 0 as before');
  ok(await ev('LND_BOSS[1].join() === "evren,albasti" && lndKind(0) === "tg"'), 'the endless lands keep their bosses');
  const e2 = await page.evaluate(() => { const X = window.__px(), E = window.__ev, seen = []; window.__fgBot = 1; for (let i = 0; i < 40000 && E('dist < 3050'); i++) { const k = E("FG.on ? ARN.kind : REALM.ph !== 'off' ? 'realm' : ANKA.ph !== 'off' ? 'anka' : ''"); if (k && !seen.some((s) => s.startsWith(k + '@'))) seen.push(k + '@' + Math.round(E('dist'))); if (E("FG.on && FG.ph === 'loot' && GL_.t > 1.5")) { E("glButton('glSel0')"); E("onButton('glWear')"); } X.update(1 / 60); } return seen; });
  console.log('endless events', e2.join(' '));
  ok(e2.some((k) => k.startsWith('tg@')) && e2.some((k) => /^(evren|albasti)@/.test(k)), 'the endless run meets Tepegöz at the end of the first land, the swamp\'s boss at the end of the second');
  await step(10); await shot('50_endless');

  const er = errors(logs);
  ok(er.length === 0, 'no errors in the console' + (er.length ? ': ' + er.slice(0, 5).join(' | ') : ''));
  await close();
})();
