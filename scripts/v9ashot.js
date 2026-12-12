// V9-A checks and pictures: node v9ashot.js <root> <outDir>
// the daily missions (seeded by the day, three tiers, no two of a kind), counting (jumps, slides, distance, power-ups, final strike),
// paying out once, the achievements (first run, 1 km, Tepegöz), toasts, the GÖREVLER page (both tabs, paging, Esc), save round trip
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const fastUntil = (cond, max = 12000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);
  const until = async (cond, max = 3000) => { for (let i = 0; i < max; i += 5) { if (await ev(cond)) return true; await step(5); } return false; };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  const tapId = async (id) => { const b = await ev(`(() => { const b = BTNS.find((b) => b.id === '${id}'); return b ? [b.x + b.w / 2, b.y + b.h / 2] : null; })()`); if (!b) return false; await ev(`tap(${b[0]}, ${b[1]})`); return true; };

  // ---- 1. the day's roll
  const rolls = await ev(`(() => { const out = []; for (let d = 20260101; d < 20260131; d++) out.push(misRoll(d).ids); return out; })()`);
  ok(rolls.every((r) => r.length === 3 && new Set(r).size === 3), 'three different missions every day');
  ok(rolls.every((r) => !(r.includes('rd') && r.includes('dd')) && !(r.includes('rc') && r.includes('dc'))), 'never the same thing twice (one-run and whole-day pairs)');
  ok(rolls.every((r) => !['rw'].includes(r[0]) && !['rw', 'da'].includes(r[0])), 'the hard ones never come as the easy mission');
  ok(JSON.stringify(await ev('misRoll(20261212).ids')) === JSON.stringify(await ev('misRoll(20261212).ids')), 'the same day gives the same missions');
  const kinds = new Set(rolls.flat()); ok(kinds.size >= 12, 'a month uses most kinds (' + kinds.size + ')');
  ok(await ev('misToday().day === dayKey()'), 'today is rolled on first look');

  // ---- 2. the menu and the page
  await step(30); await shot('1menu');
  ok(await ev("BTNS.some((b) => b.id === 'pgOpen')"), 'the GÖREVLER button is on the menu');
  ok(await tapId('pgOpen'), 'tap it'); await step(2);
  ok(await ev('PGUI.open && STATE === "menu"'), 'the page opens and no run starts');
  await shot('2daily');
  await tapId('pgTab1'); await step(2); await shot('3ach');
  ok(await ev('PGUI.tab === 1'), 'the achievements tab');
  await tapId('pgNext'); await step(2); ok(await ev('PGUI.pg === 1'), 'next page'); await shot('4ach2');
  await tapId('pgPrev'); await tapId('pgPrev'); await step(2); ok(await ev('PGUI.pg === Math.ceil(ACH.length / ACH_PER) - 1'), 'wraps to the last page');
  await page.keyboard.press('Escape'); await step(2); ok(await ev('!PGUI.open && STATE === "menu"'), 'Esc closes it');

  // ---- 3. a run with chosen missions: 600 m in one run, 100 jumps (60 done before), 4 final strikes (3 done before)
  await ev(`SAVE.dq = { day: dayKey(), ids: ['rd', 'dj', 'dh'], c: 0, p: [0, 60, 3], done: [false, false, false] }; SAVE.coins = 0; SAVE.shards = 0; writeSave()`);
  const g0 = await ev('SAVE.coins');
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(60);
  ok(await ev("SAVE.ach.includes('first') && SAVE.st.runs >= 1"), 'first run: İLK ADIM');
  ok(await ev("PGT.length > 0"), 'a toast is queued'); await step(20); await shot('5toast');
  // jumps: 40 of them on clear road
  let j0 = await ev('SAVE.st.jumps'); const md0 = await ev('SAVE.misDone'), a0 = await ev('SAVE.ach.length'), gj = await ev('SAVE.coins');
  for (let i = 0; i < 40; i++) { await ev("PL.air = false; PL.coy = 0; PL.y = PL.ground; doAction('up')"); await step(1); }
  const j1 = await ev('SAVE.st.jumps');
  ok(j1 - j0 === 40, 'forty jumps counted (' + (j1 - j0) + ')');
  ok(await ev('SAVE.dq.done[1] === true'), 'the jump mission is done');
  const achG = await ev(`SAVE.ach.slice(${a0}).reduce((t, id) => t + ((ACH.find((a) => a.id === id).rw || {}).g || 0), 0)`);
  ok((await ev('SAVE.coins')) - gj - achG === 300 && (await ev('SAVE.misDone')) === md0 + 1, 'and it paid 300 gold once');
  await step(40);
  // a slide
  const r0 = await ev('SAVE.st.rolls'); await ev("PL.air = false; PL.y = PL.ground; PL.roll = 0; doAction('down')"); ok((await ev('SAVE.st.rolls')) === r0 + 1, 'a slide is counted');
  // 600 m
  ok(await fastUntil('dist > 650 || STATE !== "run"', 60000), 'ran 650 m');
  ok(await ev('SAVE.dq.done[0] === true && SAVE.dq.p[0] >= 600'), 'the 600 m mission is done');
  // Tepegöz's final strike
  await fastUntil('TG.on', 30000); await fastUntil('TG.st === 1', 30000);
  await fastUntil("FIN.ph === 'in'", 60000);
  ok(await until("FIN.ph === 'win'"), 'the strike window opens');
  const sh0 = await ev('NEB.shardsRun');
  await page.keyboard.press('ArrowLeft');
  ok(await until("FIN.ph === 'hit'", 300), 'the strike hits');
  ok(await ev('SAVE.st.hits >= 1 && (SAVE.st.boss & 1) === 1'), 'the strike is counted as Tepegöz');
  ok((await ev('NEB.shardsRun')) === sh0 + 1, 'one star shard for the strike');
  ok(await ev("SAVE.dq.done[2] === true"), 'the final-strike mission is done');
  await step(30); ok(await ev("SAVE.ach.includes('tg')"), 'TEK GÖZ achievement'); await shot('6strike');
  ok(await fastUntil('dist > 1050 || STATE !== "run"', 60000), 'ran past 1 km');
  await step(40); ok(await ev("SAVE.ach.includes('km1')"), 'YOLA ÇIKAN at 1 km');
  ok(await ev("SAVE.st.c_kipcak >= 1000 && (SAVE.st.chars & 1) === 1"), 'the character\'s best distance and 1 km mark are kept');
  // the run ends: everything saved
  await ev("GOD = false; die('crash')"); await fastUntil("STATE === 'over' || STATE === 'revive'", 400);
  if (await ev("STATE === 'revive'")) await ev('finishRun()');
  ok(await ev("STATE === 'over'"), 'the run is over');
  const saved = await ev('JSON.parse(localStorage.getItem(SAVE_KEY))');
  ok(saved && saved.st && saved.st.jumps >= 40 && saved.dq && saved.dq.done.every(Boolean) && saved.ach.includes('km1'), 'stats, missions and achievements are in the save');
  const pay = await ev('SAVE.coins');
  await ev('misPay(0); misPay(1); misPay(2)'); ok((await ev('SAVE.coins')) === pay, 'a mission pays only once');
  await step(30); await shot('7over');

  // ---- 4. a broken save does not break the game
  await ev("localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(SAVE_KEY)), { st: [1, 2], ach: 'x', dq: 5 }))); loadSave()");
  ok(await ev("SAVE.st && !Array.isArray(SAVE.st) && SAVE.st.jumps === 0 && Array.isArray(SAVE.ach) && misToday().ids.length === 3"), 'a broken save is repaired');
  // ---- 5. a new day rolls new missions
  await ev("SAVE.dq.day = 20000101"); ok(await ev('misToday().day === dayKey() && misToday().done.every((d) => !d)'), 'a new day starts fresh');

  const errs = logs.filter((l) => /error|Uncaught/i.test(l));
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  await close();
})();
