// V16-A checks: the YARIŞ page, a run recorded and packed into a code, the same seed giving the same road (at another frame rate
// too), a race against that run's ghost (HUD, ghost on the road, result), a new seed giving another road, the code itself, and a
// link with #yaris= opening the race page. node v16test.js <root> <outDir>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const J = async (s) => JSON.parse(await ev('JSON.stringify(' + s + ')'));
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 300000 }); console.log('shot', n); };
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  // run to a distance at a frame rate, noting every piece of road the spawner planned: where it starts and
  // the kinds and lanes of the obstacles it made (moving traps change their metre later, so only kind and lane)
  await ev("window.__C = []; window.__z = 0; window.__tp = landPlan; landPlan = function (z0, nb) { const p = window.__z; window.__C.push(Math.round(p * 10) + ':' + OBS.filter((o) => o.z1 >= p - 0.01 && o.z1 < z0 - 0.01 && o.z1 < 1349).map((o) => o.type + o.lane).sort().join(',')); window.__z = z0; return window.__tp(z0, nb); }");
  const runTo = (d, dt) => page.evaluate(([d, dt]) => {
    const X = window.__px(); window.__ev('window.__C = []');
    for (let i = 0; i < 200000 && window.__ev('dist') < d; i++) X.update(dt);
    return window.__ev('window.__C.slice()');
  }, [d, dt]);
  const overlap = (a, b) => { const B = new Set(b); let n = 0; for (const s of a) if (B.has(s)) n++; return n / Math.max(1, Math.max(a.length, b.length)); };
  await step(30);

  // ---- 1. the menu and the page
  await press('nvYurt'); await step(2); ok(!!(await btn('ghOpen')), 'YURT has HAYALET YARIŞI'); await shot('01_menu');
  await press('ghOpen'); ok(await ev('RACE.ui'), 'YARIŞ opens'); await step(2); await shot('02_page_empty');
  ok(!(await btn('ghShareBest')) && !!(await btn('ghPaste')), 'no run yet: nothing to share, a code can be pasted');
  await press('ghNone'); ok(await ev("RACE.ui && STATE === 'menu'"), 'a tap beside the buttons does not start a run');
  await press('ghBack'); ok(await ev('!RACE.ui'), 'GERİ closes it');

  // ---- 2. a run, recorded
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(2);
  const seedA = await ev('RUN8.seed');
  const sigA = await runTo(1800, 1 / 60);
  await ev('finishRun()'); await step(20);
  const rA = await J('{ d: dist, last: RACE.last.length, best: SAVE.ghBestD, n: SAVE.ghBest.length }');
  const gA = await J('(() => { const g = ghDecode(RACE.last); return g && { seed: g.seed, dist: g.dist, n: g.n, name: g.name, ch: g.ch }; })()');
  console.log('run A', JSON.stringify(rA), JSON.stringify(gA), 'pieces', sigA.length, 'code bytes', rA.last);
  ok(gA && gA.seed === seedA && Math.abs(gA.dist - rA.d) < 1 && gA.n > 60, 'the run is packed into a code and read back (seed, distance)');
  ok(rA.best === Math.floor(rA.d) && rA.n === rA.last, 'it is the best run, kept');
  await shot('03_over');
  ok(!!(await btn('ghShareLast')), 'the end screen has PAYLAŞ');
  await press('ghShareLast'); await step(2); ok(await ev('RACE.msgT > 0'), 'PAYLAŞ answers (' + await ev('RACE.msg') + ')');

  // ---- 3. a race against it, at another frame rate
  await ev('toMenu()'); await step(3);
  ok(await ev('__ghost.take(location.origin + "/#yaris=" + RACE.last)'), 'a link is read'); await press('ghOpen'); await step(2); await shot('04_page_rival');
  ok(!!(await btn('ghGo')), 'the rival card has YARIŞ!');
  await press('ghGo'); await step(2);
  ok(await ev("RACE.on && STATE === 'run' && RUN8.seed === " + seedA), 'the race starts on the rival\'s seed');
  await ev('PIXRUN.god(true)');
  const sigB0 = await runTo(300, 1 / 50);   // the pieces planned on the way count too
  await ev('runTime += 1.6; if (typeof RPW !== "undefined") { RACE.pen = 0; RPW.fx = []; }'); await step(8);   // the ghost a little ahead, to see it
  const vis = await J('{ v: !!(RACE.R && RACE.R.root.visible), lead: Math.round(RACE.lead), z: RACE.R ? +RACE.R.root.position.z.toFixed(1) : 0 }');
  console.log('ghost', JSON.stringify(vis));
  ok(vis.v && vis.lead < -5, 'the ghost runs ahead on the road, the HUD shows the gap');
  await shot('05_race_ghost_ahead');
  await ev('runTime -= 3.2'); await step(4); ok(await ev('RACE.lead > 0'), 'ahead of it again'); await shot('06_race_ahead');
  await ev('runTime += 1.6');
  const sigB = sigB0.concat(await runTo(1800, 1 / 50));
  // (from 1.35 km on a race keeps the stretch of its first race boss, so the road of a race is compared up to there)
  const inA = (s) => +s.split(':')[0] > 1200 && +s.split(':')[0] < 9000;   // V33: a land is 1.5 km and its boss begins near 1050 m; a race has no land boss there   // (a piece planned in the last 150 m before the stretch may already differ: the race skips an event that would run into it)
  const ov = overlap(sigA.filter(inA), sigB.filter(inA));
  console.log('same seed at 50 fps: pieces', sigA.length, sigB.length, 'shared', ov.toFixed(3));
  ok(ov === 1, 'the same seed builds the same road at another frame rate (' + (ov * 100).toFixed(1) + '% of its pieces the same)');
  await ev('finishRun()'); await step(20);
  const res = await J('RACE.res'); console.log('result', JSON.stringify(res));
  const pen = await ev('RACE.pen || 0');   // (a race stone taken on the way puts the rival back: V18-B)
  ok(res && typeof res.win === 'boolean' && Math.abs(res.him - (gA.dist - pen)) < 0.01, 'the race has a result (rival less ' + pen.toFixed(1) + ' m)');
  ok(!!(await btn('retry')) && (await ev("BTNS.find((b) => b.id === 'retry') !== undefined")), 'RÖVANŞ offered');
  await shot('07_over_race');
  await press('retry'); ok(await ev("RACE.on && STATE === 'run' && RUN8.seed === " + seedA), 'RÖVANŞ: the same rival again');

  // ---- 4. a new run without a rival: another road
  await ev('toMenu()'); await step(3); ok(await ev('!RACE.on'), 'MENÜ ends the race');
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(2);
  const sigC = await runTo(1800, 1 / 60);
  const ovC = overlap(sigA.filter((s) => +s.split(':')[0] > 4800), sigC.filter((s) => +s.split(':')[0] > 4800));
  console.log('new seed', await ev('RUN8.seed'), 'shared', ovC.toFixed(3));
  ok(ovC < 0.2, 'a new seed builds another road (' + (ovC * 100).toFixed(1) + '% of pieces the same)');
  await ev('toMenu()'); await step(3);

  // ---- 5. the code itself
  ok(await ev("(() => { const c = ghEncode({ seed: 123456789, ch: 3, name: 'ŞÜKRÜ ÇAĞ', s: [[0, 0, 0], [7.5, -1.6, 0], [15, 0, 2.5], [30.25, 1.6, 0]], score: 999 }); const g = ghDecode('selam ' + c + ' !'); return g && g.seed === 123456789 && g.ch === 3 && g.name === 'ŞÜKRÜ ÇAĞ' && g.n === 4 && Math.abs(g.dist - 30.25) < 0.01 && Math.abs(g.X[1] + 1.6) < 0.06 && Math.abs(g.Y[2] - 2.5) < 0.2; })()"), 'a code round-trips (seed, hero, Turkish name, distance, side, height), also inside other text');
  ok(await ev("(() => { const c = ghEncode({ seed: 1, ch: 0, name: 'A', s: [[0, 0, 0], [5, 0, 0], [9, 0, 0]] }); const bad = c.slice(0, 10) + (c[10] === 'A' ? 'B' : 'A') + c.slice(11); return ghDecode(bad) === null && ghDecode('merhaba') === null && ghDecode('') === null; })()"), 'a broken code is refused');

  const er = errors(logs);
  ok(er.length === 0, 'no errors in the console' + (er.length ? ': ' + er.slice(0, 5).join(' | ') : ''));
  const code = await ev('RACE.last');
  await close();

  // ---- 6. a link with #yaris= opens the race page with that rival
  const p2 = await open(root, { dpr: 1, query: '#yaris=' + code });
  await p2.page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await p2.page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 30; i++) { X.update(1 / 60); X.render(1 / 60); } });
  const h = await p2.page.evaluate(() => window.__ev('JSON.stringify({ ui: RACE.ui, p: !!RACE.pending, hash: location.hash })'));
  console.log('link', h);
  const hj = JSON.parse(h); ok(hj.ui && hj.p && !hj.hash, 'the link opens YARIŞ with the rival ready, the hash is cleared');
  await p2.page.screenshot({ path: path.join(OUT, '08_link.png') });
  await p2.close();
})();
