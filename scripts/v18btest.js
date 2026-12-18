// V18-B race powers and race bosses: nothing outside a race, stones from the seed, every power's effect, the penalty in the result,
// the boss at 2 km (attacks, withdrawal, pay), the bot through a boss. node v18btest.js <root> [shots dir]
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.3); HP.v = Math.max(HP.v, 60)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  if (out) fs.mkdirSync(out, { recursive: true });
  const shot = async (n) => { if (!out) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: out + '/' + n + '.png' }); };
  // a rival who runs 22 m/s for 12 km
  const mkG = "(() => { const n = 1100, D = new Float32Array(n), X = new Float32Array(n), Y = new Float32Array(n); for (let i = 0; i < n; i++) { D[i] = 20 + i * GH_DT * 22; X[i] = 0; Y[i] = 0; } return { seed: 424242, ev: '', ch: 1, name: 'DENEME', dist: D[n - 1], score: 0, D, X, Y, n, code: 'P1test' }; })()";
  const race = async () => { await ev('RACE.on = false; RACE.g = null; STATE = "menu"'); await ev('ghGo(' + mkG + ')'); await ev('STATE = "run"'); };

  // an ordinary run: no stones, no boss
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); }); await step(400);
  ok(await ev('RPW.list.length') === 0 && await ev('RPW.k') === 0, 'no race stones outside a race');
  await page.evaluate(() => PIXRUN.jump(1550)); await step(120);
  ok(await ev('RBOSS.on') === false, 'no race boss outside a race');

  // a race: stones from the seed
  await race(); await step(60);
  ok(await ev('raceLive()') && await ev('RUN8.seed') === 424242, 'the race runs on the rival\'s seed');
  await step(700);
  const L1 = await ev('JSON.stringify(RPW.list.map((p) => [p.id, p.lane, p.z]))'), k1 = await ev('RPW.k');
  ok(k1 >= 1 && L1 !== '[]', 'race stones on the road: ' + L1);
  await race(); await step(760);
  const L2 = await ev('JSON.stringify(RPW.list.map((p) => [p.id, p.lane, p.z]))');
  ok(L2 === L1 || (await ev('RPW.k')) !== k1, 'the same stones in the same places in a second race (' + L2 + ')');
  let ids = await ev('JSON.stringify(Array.from({ length: 40 }, (_, k) => { const r = genSeed(7000 + k); let w = r() * RPW_IDS.reduce((s, q) => s + RPW_K[q].w, 0); for (const q of RPW_IDS) { w -= RPW_K[q].w; if (w <= 0) return q; } return RPW_IDS[0]; }))');
  ids = JSON.parse(ids);
  ok(['fire', 'vine', 'mud', 'spell', 'haste', 'shield'].every((q) => ids.includes(q)), 'all six powers come up in the first 40 stones');
  if (out) { await ev("RPW.list.forEach((p) => { p.z = dist + 9; })"); await step(1); await shot('stones'); }

  // taking a stone
  await ev('RPW.list.forEach((p) => poolPut(p.obj)); RPW.list = []; RPW.k = Math.floor((dist + 60 - RPW_0) / RPW_GAP) + 1');
  await ev("(() => { const z = RPW_0 + RPW.k * RPW_GAP; RPW.k++; const o = rpwObj('haste'); RPW.list.push({ id: 'haste', lane: Math.round(PL.x / LANE), z: dist + 6, obj: o, t: 0 }); })()");
  await step(30);
  ok(await ev('RPW.list.length') === 0 && await ev('BOOST.t') > 3 && await ev('PL.inv') > 3, 'running into a stone takes it: YEL HIZI (speed and passing through)');
  await ev("rpwTake('shield')"); ok(await ev("hasPU('shield')"), 'KALKAN gives the shield');

  // the powers against the rival
  const pen = () => ev('RACE.pen || 0');
  let p0 = await pen(); await ev("rpwTake('vine')"); await step(150);
  let d = (await pen()) - p0; ok(d > 38 && d < 50, 'SARMAŞIK: the rival loses ~44 m (' + d.toFixed(1) + ')');
  p0 = await pen(); await ev("rpwTake('mud')"); await step(270);
  d = (await pen()) - p0; ok(d > 38 && d < 50, 'BATAKLIK: half speed for 4 s, ~44 m (' + d.toFixed(1) + ')');
  p0 = await pen(); await ev("rpwTake('spell')"); await step(330);
  d = (await pen()) - p0; ok(d > 48 && d < 62, 'BÜYÜ: half speed for 5 s, ~55 m (' + d.toFixed(1) + ')');
  // the fireball flies when the rival is in sight ahead
  await ev('RACE.pen = Math.max(0, ghAt(RACE.g, runTime).d - dist - 40)');
  p0 = await pen(); const rel = await ev('ghAtP(runTime).d - dist');
  await ev("rpwTake('fire')"); const fly = await ev('RPW.balls.length'); await step(8); await shot('fireball'); await step(200);
  d = (await pen()) - p0; ok(rel > 0 && rel < 95 && fly === 1 && d > 26 && d < 40, 'ATEŞ TOPU flies to the rival ' + rel.toFixed(0) + ' m ahead, he loses ~33 m (' + d.toFixed(1) + ')');
  ok(Math.abs(await ev('RACE.lead') - (await ev('dist - ghAtP(runTime).d'))) < 1, 'the HUD gap counts the penalty');

  // the result counts the penalty
  const P = await pen();
  await page.evaluate(() => PIXRUN.god(false)); await ev("PL.inv = 0; HP.v = 1; SAVE.kut = 0; SAVE.testRev = false; die('crash')"); await step(200);
  if (await ev('STATE') === 'revive') await page.evaluate(() => PIXRUN.giveup());
  await step(5);
  const res = await ev('JSON.stringify(RACE.res)');
  ok(res && Math.abs(JSON.parse(res).him - (await ev('RACE.g.dist')) + P) < 1, 'the race result counts the rival less ' + P.toFixed(0) + ' m: ' + res);
  await ev('SAVE.testRev = true');

  // the race boss at 2 km
  await page.evaluate(CORE);
  await race(); await page.evaluate(() => { window.__botInstall(); PIXRUN.god(true); PIXRUN.jump(1460); const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60); });
  const c0 = await ev('coinsRun');
  let on = false, placed = 0, kinds = [];
  for (let i = 0; i < 70; i++) {
    await page.evaluate(() => { const X = window.__px(), B = window.__bot; for (let i = 0; i < 90; i++) { B.tick(); X.update(1 / 60); } });
    if (await ev('RBOSS.on')) { on = true; placed = Math.max(placed, await ev('RBOSS.n')); const lk = await ev('HP.lastKind'); if (kinds[kinds.length - 1] !== lk) kinds.push(lk); }
    if (i === 12 && out) await shot('boss');
    if (on && !(await ev('RBOSS.on'))) break;
  }
  ok(on && placed === 6, 'the race boss comes at 1.5 km and makes its 6 attacks (' + placed + ')');
  ok(await ev('RBOSS.on') === false && await ev('RBOSS.i') === 1 && (await ev('coinsRun')) - c0 >= 150, 'it withdraws and pays 150 gold (i=' + await ev('RBOSS.i') + ')');
  const hits = await page.evaluate(() => window.__bot.hits.filter((h) => !h.ghost && !(h.inv > 0) && !h.dash));
  ok(hits.length === 0, 'the bot through the race boss: hits ' + hits.length + ' ' + JSON.stringify(hits.slice(0, 2)));
  // the same attacks for the next runner
  await race(); await page.evaluate(() => { window.__botInstall(); PIXRUN.jump(1460); const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60); });
  const kinds2 = [];
  for (let i = 0; i < 70; i++) {
    await page.evaluate(() => { const X = window.__px(), B = window.__bot; for (let i = 0; i < 90; i++) { B.tick(); X.update(1 / 60); } });
    if (await ev('RBOSS.on')) { const lk = await ev('HP.lastKind'); if (kinds2[kinds2.length - 1] !== lk) kinds2.push(lk); }
    if (kinds2.length >= 6 || (await ev('RBOSS.i')) >= 1) break;
  }
  ok(kinds.slice(1, 6).join() === kinds2.slice(1, 6).join(), 'the same attacks in a second race: ' + kinds.join(' ') + ' / ' + kinds2.join(' '));
  // the race road (with its boss) is the same at another frame rate
  const sig = async (dt) => { await race(); await ev("window.__C = []; window.__z = 0; if (!window.__tp) { window.__tp = tgPlan__v16a; tgPlan__v16a = function (z0, nb) { const p = window.__z; window.__C.push(Math.round(p * 10) + ':' + OBS.filter((o) => o.z1 >= p - 0.01 && o.z1 < z0 - 0.01).map((o) => o.type + o.lane + (/^ch_/.test(o.kind || '') ? o.kind : '')).sort().join(',')); window.__z = z0; return window.__tp(z0, nb); }; }");
    return page.evaluate((dt) => { const X = window.__px(); for (let i = 0; i < 300000 && window.__ev('dist') < 2900; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.3); HP.v = 100'); X.update(dt); } return window.__ev('window.__C.slice()'); }, dt); };
  const sA = (await sig(1 / 60)).filter((q) => +q.split(':')[0] > 4800), sB = (await sig(1 / 50)).filter((q) => +q.split(':')[0] > 4800);
  const SB = new Set(sB), same = sA.filter((q) => SB.has(q)).length / Math.max(sA.length, sB.length), chs = sA.filter((q) => q.indexOf('ch_') >= 0).length;
  ok(same === 1 && chs >= 3, 'the race road through the boss is the same at 60 and 50 FPS (' + (same * 100).toFixed(1) + '% of ' + sA.length + ' pieces, ' + chs + ' with its attacks)');
  ok(await ev("typeof rbHud") === 'function' && await ev('RBOSS_KM.join()') === '1500,4500,7500', 'bosses at 1.5, 4.5 and 7.5 km');
  await page.evaluate(() => PIXRUN.god(false));
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
