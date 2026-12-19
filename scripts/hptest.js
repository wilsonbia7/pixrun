// V11-A health: scrape / crash / fall damage, thresholds → chaser attacks, regen, revive at 60, counter strike; and the fairness bot
// through forced attacks of every level. node hptest.js <root> [seed]
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  const root = process.argv[2], seed = +(process.argv[3] || 7);
  const init = `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
  const { page, logs, close } = await open(root, { dpr: 1, init });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n, safe) => page.evaluate(([n, safe]) => { const X = window.__px(); for (let i = 0; i < n; i++) { if (safe) window.__ev('PL.inv = Math.max(PL.inv, 0.5)'); X.update(1 / 60); } }, [n, !!safe]);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(600); }); await step(150);
  await page.evaluate(() => PIXRUN.god(false));
  ok(await ev('HP.v') === 100, 'starts at 100');
  await ev('PL.inv = 0; stumble()'); let hp = await ev('HP.v');
  ok(hp === 90 && await ev('STATE') === 'run' && await ev('GL.t') > 0, 'scrape: -10, chaser shows, still running (' + hp + ')');
  await ev('PL.inv = 0; stumble()'); ok(await ev('HP.v') === 80 && !(await ev('PL.dead')), 'second scrape no longer catches: 80');
  ok(await ev('HP.pend') === 1, 'crossing 85 queues a level-1 attack');
  // the queued attack is placed at the next build step
  let tries = 0; while (await ev('HP.pend') && tries++ < 40) await step(15, true);
  const atk = await ev("OBS.filter((o) => !o.gone && /^ch_/.test(o.kind)).map((o) => o.kind + '@' + Math.round(o.z1 - dist)).join(' ')");
  ok(atk.length > 0 && +atk.split('@')[1].split(' ')[0] < 420, 'attack placed at the end of the built road: ' + atk);
  // crash survives with guard
  await ev('HP.v = 80; HP.armed = HP_TH.map((t) => t < 80); HP.pend = 0; PL.inv = 0'); const r = await ev("hpCrash('crash', null)");
  ok(r === true && await ev('HP.v') === 46 && await ev('PL.inv') >= 1.29, 'crash: -34, survives, guard 1.3 s');
  ok(await ev('HP.pend') >= 2, 'crossing 70 and 50 queues level ' + await ev('HP.pend'));
  await ev('HP.v = 20'); const f = await ev("hpCrash('fall', null)"); ok(f === false && await ev('HP.v') === 0, 'crash at 20 hp: no survival (die runs)');
  // regen
  await ev('HP.v = 40; HP.calm = 0; HP.pend = 0'); await step(60 * 4, true); const a1 = await ev('HP.v'); await step(60 * 4, true); const a2 = await ev('HP.v');
  ok(a1 === 40 && a2 > 45, 'regen waits 5 s then refills (' + a1 + ' → ' + Math.round(a2) + ')');
  // death at 0 and revive at 60
  await ev('PL.inv = 0; HP.v = 8; stumble()'); await step(95); ok(await ev('STATE') === 'revive', 'scrape at 8 hp → caught → revive offer');
  await page.evaluate(() => PIXRUN.revive()); ok(await ev('HP.v') === 60, 'revive refills to 60');
  await step(200);
  // counter strike: place an attack, wait for a rock in the air, tap
  await ev('HP.v = 100; HP.pend = 0; HP.lastKind = "1:1"'); for (let i = 0; i < 40 && !(await ev('chPlace(1)')); i++) await step(30, true); let hit = false, before = await ev('score');
  for (let i = 0; i < 1000 && !hit; i++) {   // the attack is placed at the end of the built road, up to ~420 m ahead
    await step(2, true);   // untouchable while it waits: the road ahead may hold a wall in its lane (a split's ridge)
    const fl = await ev("OBS.some((o) => !o.gone && o.kind === 'ch_rock' && (o.z1 + o.z2) / 2 - dist < o.tr.aR && (o.z1 + o.z2) / 2 - dist > o.tr.aL)");
    if (fl) { await ev('tap(W / 2, H / 2)'); hit = true; }
  }
  ok(hit && await ev("OBS.filter((o) => o.kind === 'ch_rock' && o.gone).length") >= 1 && await ev('score') > before, 'tap strikes a flying rock back');
  ok(await ev("chCounter()") === false, 'a tap with no rock in the air does nothing special');
  // the bot through forced attacks (god mode keeps it running, hits are still counted)
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__botInstall(); PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(2000); window.__px().resetSpawner(2070); const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60); });
  const lv = [1, 2, 3, 4, 5, 3, 5, 4, 2, 5, 1, 4];
  let placed = 0, guard = 0;
  while (placed < lv.length && guard++ < 200) {
    if (!(await ev('chBusy()')) && await ev('chPlace(' + lv[placed] + ')')) placed++;
    await page.evaluate(() => { const X = window.__px(), B = window.__bot; for (let i = 0; i < 420; i++) { B.tick(); X.update(1 / 60); } });
  }
  await page.evaluate(() => { const X = window.__px(), B = window.__bot; for (let i = 0; i < 900; i++) { B.tick(); X.update(1 / 60); } });
  const res = await page.evaluate(() => window.__bot.hits.filter((h) => !h.ghost && !(h.inv > 0) && !h.dash));
  ok(res.length === 0, 'bot through ' + placed + ' forced attacks: hits ' + res.length + ' ' + JSON.stringify(res.slice(0, 3)));
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
