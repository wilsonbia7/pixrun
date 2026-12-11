// revive flow: test mode (free) and Kut mode (costs one), for crash / fall / caught deaths; the Kut pickup; give up; the panel and HUD
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; const X = window.__px(); Object.assign(window, { PL: X.PL, SAVE: X.SAVE, OBS: X.OBS, PUS: X.PUS, SP: X.SP, GL: X.GL, die: X.life.die, stumble: X.life.stumble, addPU: X.life.addPU }); Object.defineProperty(window, 'dist', { get: () => X.dist }); });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const st = () => page.evaluate(() => ({ s: PIXRUN.state(), dead: PL.dead, y: +PL.y.toFixed(2), fallY: +(PL.fallY || 0).toFixed(2), inv: +PL.inv.toFixed(2), kut: SAVE.kut, test: SAVE.testRev, gl: +GL.t.toFixed(2), near: OBS.filter((o) => !o.gone && o.type !== 'deco' && o.z2 > dist - 8 && o.z1 < dist + 50).length, dist: Math.round(dist) }));
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(700); });
  await step(120);
  await page.evaluate(() => PIXRUN.god(false));
  // 1 · test mode, crash
  await page.evaluate(() => die('crash'));
  await step(95); let s = await st(); ok(s.s === 'revive', 'crash → revive offer (test mode) ' + JSON.stringify(s));
  await page.screenshot({ path: path.join(OUT, 'rev_panel_test.png') });
  await page.evaluate(() => PIXRUN.revive()); s = await st();
  ok(s.s === 'count' && !s.dead && s.near === 0 && s.inv > 2 && s.kut === 0, 'revive → countdown, alive, road cleared, no Kut spent ' + JSON.stringify(s));
  await step(8); await page.screenshot({ path: path.join(OUT, 'rev_after.png') });
  await step(150); s = await st(); ok(s.s === 'run', 'back to run ' + JSON.stringify(s));
  // 2 · fall into a pit
  await page.evaluate(() => die('fall'));
  await step(95); s = await st(); ok(s.s === 'revive', 'fall → revive offer'); await page.evaluate(() => PIXRUN.revive()); s = await st();
  ok(s.fallY === 0 && s.y === 0 && !s.dead, 'fall revive puts him back on the road ' + JSON.stringify(s));
  await step(170);
  // 3 · caught by the shadow (two stumbles)
  await page.evaluate(() => { PL.inv = 0; stumble(); }); await step(10); await page.evaluate(() => { PL.inv = 0; stumble(); });
  await step(95); s = await st(); ok(s.s === 'revive', 'caught → revive offer ' + JSON.stringify(s));
  await page.evaluate(() => PIXRUN.revive()); await step(150); s = await st(); ok(s.s === 'run' && s.gl === 0, 'caught revive: running, shadow gone ' + JSON.stringify(s));
  // 4 · Kut mode: one talisman, one revive, then the run ends
  await page.evaluate(() => { PIXRUN.testRev(false); PIXRUN.kut(1); die('crash'); });
  await step(95); s = await st(); ok(s.s === 'revive', 'Kut mode with 1 Kut → offer');
  await page.screenshot({ path: path.join(OUT, 'rev_panel_kut.png') });
  await page.evaluate(() => PIXRUN.revive()); s = await st(); ok(s.kut === 0 && s.s === 'count', 'one Kut spent ' + JSON.stringify(s));
  await step(170); await page.evaluate(() => die('crash')); await step(90); s = await st(); ok(s.s === 'over', 'no Kut left → game over ' + JSON.stringify(s));
  // 5 · the offer times out, and give up
  await page.evaluate(() => { PIXRUN.testRev(true); PIXRUN.start(); PIXRUN.jump(1500); }); await step(100); await page.evaluate(() => die('crash'));
  await step(95); s = await st(); ok(s.s === 'revive', 'offer again'); await step(60 * 7 + 30); s = await st(); ok(s.s === 'over', 'offer times out → over ' + JSON.stringify(s));
  await page.evaluate(() => { PIXRUN.start(); PIXRUN.jump(1500); }); await step(100); await page.evaluate(() => die('crash')); await step(95);
  await page.evaluate(() => PIXRUN.giveup()); s = await st(); ok(s.s === 'over', 'give up → over');
  // 6 · picking up a Kut talisman on the road
  await page.evaluate(() => { PIXRUN.kut(0); PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(900); window.__px().SP.nextKut = 0; });   // (v7) the Kut keeps its own clock in the spawner
  await step(90);   // the spawner places it when its cursor next moves on
  const kp = await page.evaluate(() => { const k = PUS.filter((p) => p.type === 'kut' && !p.taken); if (k[0]) { k[0].lane = PL.lane; k[0].z = dist + 30; k[0].y = 0; } return k.length; });
  ok(kp === 1, 'the spawner placed a Kut talisman (' + kp + ')');
  await step(20); await page.screenshot({ path: path.join(OUT, 'kut_road.png') });
  await step(120); s = await st(); ok(s.kut === 1, 'picked up: Kut = 1 ' + JSON.stringify(s));
  await page.screenshot({ path: path.join(OUT, 'kut_hud.png') });
  console.log('errors', JSON.stringify(errors(logs)));
  if (errors(logs).length) process.exitCode = 1;
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
