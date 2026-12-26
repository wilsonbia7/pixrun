// V11-B strike: breaks a breakable piece in the lane, not a wall or a trap, a late strike is KUSURSUZ, cooldown, ranged reach,
// small enemies, the counter strike still works, hit effects. node stktest.js <root>
const { open, errors } = require('./lib');
(async () => {
  const root = process.argv[2];
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(900); }); await step(150); await page.evaluate(() => PIXRUN.god(false));
  // a clean stretch: hide everything near, then put pieces in the hero's lane
  const clear = () => ev('for (const o of OBS) if (o.z1 < dist + 60 && o.z2 > dist - 5) { o.gone = true; if (o.obj) o.obj.visible = false; }');
  const put = (kind, a) => ev(`(() => { addObs('${kind}', PL.lane, dist + ${a}, themeAt(dist)); const o = OBS[OBS.length - 1]; (window.__T = window.__T || []).push(o); return window.__T.length - 1; })()`);
  await ev('SAVE.char = 0'); const cls = await ev('stkCls()');
  await clear(); let i = await put('mosslog', 4.5); await step(2);
  ok(await ev('STK.mark.visible') === true, 'gold ring over the breakable log (' + cls + ')');
  await ev('strike()'); await step(10);
  ok(await ev(`window.__T[${i}].gone`) === true, 'strike breaks the log');
  ok(await ev('STK.cd') > (await ev('EQS.ef.hiz') ? 0.3 : 0.5), 'recovery after a strike');   // (V48: the first sword may carry Çeviklik)
  ok(await ev('STK.perf') === 0, 'a strike at 4.5 m is an ordinary one');
  i = await put('mosslog', 4.5); await ev('strike()'); await step(6); ok(!(await ev(`window.__T[${i}].gone`)), 'no second strike during recovery');
  await step(60); await clear();
  // a wall and a trap are not breakable
  const k = await ev(`(() => { addObs('spiketrap', PL.lane, dist + 4, themeAt(dist)); const o = OBS[OBS.length - 1]; (window.__T = window.__T || []).push(o); return window.__T.length - 1; })()`);
  await ev('strike()'); await step(8); ok(!(await ev(`window.__T[${k}].gone`)), 'a spike trap is not breakable');
  await step(60); await clear();
  // KUSURSUZ: strike right before the hit
  const hp0 = 60; await ev('HP.v = ' + hp0 + '; STK.perf = 0');
  i = await put('crystals', 3.5);
  for (let t = 0; t < 40; t++) { const a = await ev(`window.__T[${i}].z1 - dist`); if (a / (await ev('speed')) < 0.1) break; await step(1); }
  await ev('strike()'); await step(4);
  ok(await ev(`window.__T[${i}].gone`) && await ev('STK.perf') === 1 && await ev('HP.v') > hp0, 'a late strike is KUSURSUZ: +health, slow motion ' + await ev('STK.slow').then((v) => v.toFixed(2)));
  await step(60); await clear();
  // a small enemy
  i = await put('mn_toad', 4.5); await ev('strike()'); await step(10); ok(await ev(`window.__T[${i}].gone`) === true, 'a small enemy falls to a strike');
  await step(60); await clear();
  // ranged: a bow character hits at 12 m, a blade one does not
  const bowIdx = await ev("CHARS.findIndex((c) => FIN_CLS[c.id] === 'bow')"); await ev('SAVE.eq = {}; eqCalc(); SAVE.char = ' + bowIdx);   // (V33: a new hero starts with a plain sword, and a worn weapon comes before the hero's own)
  i = await put('mosslog', 12); await ev('strike()'); await step(20); ok(await ev(`window.__T[${i}].gone`) === true, 'bow (' + await ev('stkCls()') + ') hits at 12 m');
  await step(60); await clear(); await ev('SAVE.char = 0');
  i = await put('mosslog', 12); await ev('strike()'); await step(8); ok(!(await ev(`window.__T[${i}].gone`)), 'blade does not reach 12 m');
  await step(60); await clear();
  // tap routes: a tap in the run strikes
  await step(60); i = await put('shrooms', 4.5); await ev('tap(W / 2, H / 2)'); await step(10); ok(await ev(`window.__T[${i}].gone`) === true, 'a tap strikes');
  // hit effects
  await step(60); await ev('PL.inv = 0; HP.v = 90'); await ev("hpCrash('crash', null)"); ok(await ev('HPFX.a') > 0.9 && await ev('hitStop') > 0, 'crash: red edge and a short freeze');
  await page.screenshot({ path: '/tmp/claude-0/s/472705152981/scratchpad/v11/stk_hit.png' });
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
