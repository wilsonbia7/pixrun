// V26: story parts (tamgas, balbal checkpoint, stars), free modes (gates, weekly, daily, oba), arena counter / chip / enchantments. node scripts/v26test.js build/<name> [shots dir]
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  // steer onto the next tamga while stepping
  const steer = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev("((i) => { const T = STP.T.find((t) => !t.got && !t.gone && t.z - dist < 40 && t.z - dist > -2); if (T && STATE === 'run' && PL.lane !== T.lane && i % 12 === 0) doAction(T.lane < PL.lane ? 'left' : 'right'); })(" + i + ")"); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = async (n) => { if (!OUT) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  await step(30);
  await ev('SAVE.cheat = {}; SAVE.testRev = false; SAVE.stW = 0; SAVE.stS = []; SAVE.stDone = 0; writeSave()');

  // 1 · parts and the lock
  ok(await ev('stpOpen(0, 0) && !stpOpen(0, 1) && !stpOpen(4, 2)'), 'only the first part is open on a new save');
  ok(await ev('ST_PT.length === 9 && ST_PT.every((c) => c.length === 6 && c.every((t) => t.length > 40))'), 'every land has six texts');

  // 2 · a part plays: tamgas, checkpoint, end, stars
  await ev('PIXRUN.god(true); stPartBegin(0, 0, false)');
  ok(await ev("STATE === 'story' && STORY.part === 0 && Math.round(dist) === STP.zs"), 'part I starts at the start of the land');
  const s1 = await ev('RUN8.seed');
  await shot('v26_intro');
  await ev('storyGo()');
  for (let i = 0; i < 40 && await ev("STATE !== 'over'"); i++) await steer(120);
  ok(await ev('STP.cp'), 'the balbal checkpoint was reached');
  ok(await ev("STATE === 'over' && STORY.won"), 'part I ends on its own past the line');
  ok(await ev('STP.got.every(Boolean)'), 'all three tamgas could be picked up ' + await ev('JSON.stringify(STP.T.map((t) => [t.i, t.lane, Math.round(t.z), t.y, t.got, t.gone])) + STP.tz'));
  ok(await ev('stpWon(0, 0) && stpOpen(0, 1) && (SAVE.stS[0] & 3) === 3'), 'part I is won, part II opens, BİTİR and TAMGA stars saved');
  await shot('v26_over');
  // same part, same road
  await ev('stPartBegin(0, 0, false)');
  ok(await ev('RUN8.seed') === s1, 'a part always has the same road (seed)');
  // death after the checkpoint: resume from the stone
  await ev('storyGo()');
  for (let i = 0; i < 48 && !(await ev('STP.cp')); i++) await step(60);
  await ev("PIXRUN.god(false); deathReason = 'crash'; finishRun()");
  await step(30);
  ok(await ev("STATE === 'over' && !STORY.won && STP.cp"), 'a death after the stone keeps the stone');
  await shot('v26_cp');
  await ev("onButton('stCp')");
  ok(await ev("STATE === 'count' || STATE === 'run'") && await ev('dist >= STP.cpZ && STP.cpUsed'), 'KAYIT TAŞINDAN SÜR resumes at the stone');
  await ev('PIXRUN.god(true)');

  // 3 · part III keeps the boss
  await ev('stPartBegin(0, STP_N, false)'); ok(await ev('STORY.part === STP_N'), 'the boss stop starts');
  await ev('stPartBegin(2, 0, false)');
  ok(await ev("(() => { const th = curTheme, bk = stBoss(2); STORY.part = 0; const a = (storySlots(th) || []).some((s) => s[1] === bk); STORY.part = STP_N; const b = (storySlots(th) || []).some((s) => s[1] === bk); return !a && b; })()"), 'the boss only comes in part III');
  await ev('toMenu()');

  // 3b · every stop of every land can be started, holds its rule and lays a road; an old save keeps its stars
  const bad = await ev("(() => { const B = []; for (let c = 0; c < 9; c++) for (let p = 0; p < STP_N; p++) { stPartBegin(c, p, false); storyGo(); if (!RUL41[stgRule()] || !OBS.length || STP.ze - STP.zs !== LEN41 || themeAt(dist) !== stTheme(c)) B.push(c + '-' + p); } toMenu(); return B.join(); })()");
  ok(bad === '', 'all 45 stops start with a rule and a road ' + bad);
  ok(await ev("(() => { const S = SAVE.stS, W_ = SAVE.stW; SAVE.stS = Array(27).fill(0); SAVE.stS[0] = 7; SAVE.stS[1] = 3; SAVE.stW = 3; stpFix(); const r = SAVE.stS.slice(0, 6).join(); SAVE.stS = S; SAVE.stW = W_; return r; })()") === '7,1,3,1,1,0', 'the old three parts turn into the new stops');
  // 4 · gates
  await ev('SAVE.gates = 3; SAVE.bestDist = 5000; SAVE.best = 1234');
  await ev('gateStart(2)');
  await step(240);
  ok(await ev('dist >= 2 * WORLD_LEN'), 'a gate run starts at its land ' + await ev('Math.round(dist)'));
  await ev("deathReason = 'crash'; PIXRUN.god(false); finishRun()");
  ok(await ev('SAVE.bestDist === 5000 && SAVE.best === 1234'), 'a gate run does not touch the normal records');
  await ev('toMenu(); PIXRUN.god(true)');

  // 5 · the weekly road is the same road
  await ev('wkStart()'); await step(5);
  const w1 = await ev('RUN8.seed + "|" + OBS.slice(0, 12).map((o) => o.kind + o.lane + Math.round(o.z1)).join()');
  await ev('toMenu(); wkStart()'); await step(5);
  const w2 = await ev('RUN8.seed + "|" + OBS.slice(0, 12).map((o) => o.kind + o.lane + Math.round(o.z1)).join()');
  ok(w1 === w2 && w1.length > 20, 'the weekly road is the same every try');
  await ev('toMenu()');

  // 6 · the daily: one try
  await ev('SAVE.daily = null');
  ok(await ev('!dayDone()'), 'the daily is open');
  await ev('dayStart()'); await step(5);
  ok(await ev('dayDone()'), 'the daily try is spent once it starts');
  await ev("deathReason = 'crash'; PIXRUN.god(false); finishRun(); toMenu(); PIXRUN.god(true)");

  // 7 · the oba
  await ev('window.__obaTest = true; startRun()'); await step(200);
  await ev('obaOpen(1)');
  ok(await ev("STATE === 'pause' && OBA.open"), 'the oba stops the run');
  await shot('v26_oba');
  await ev("onButton('obaB0')"); await ev("onButton('obaGo')");
  ok(await ev("!OBA.open && STATE === 'count'"), 'leaving the oba counts the run back in');
  await ev('window.__obaTest = false; toMenu()');

  // 8 · weapons (the old arena's counter, chip and enchantment checks left with it: the fight is tested in v33test.js)
  ok(await ev("!!FONT['×']"), 'the × glyph exists');
  // the item card says what the weapon does in the arena
  ok(await ev("(() => { const id = Object.keys(ITEM).find((k) => ITEM[k].slot === 'silah'); return id ? itemLines(ITEM[id]).join(' ').includes('MEYDANDA') : true; })()"), 'a weapon card tells its arena power');
  await close();
})();
