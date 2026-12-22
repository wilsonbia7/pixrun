// V21-E: YOL AYRIMI. node scripts/v21etest.js build/<name> [shots dir]
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % 6 === 5) X.render(1 / 60); } }, n);
  const shot = async (n) => { if (OUT) await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const until = async (cond, max) => { for (let i = 0; i < (max || 200); i++) { if (await ev(cond)) return true; await step(10); } return false; };
  await step(30);
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(30);
  await ev('PIXRUN.jump(100); __px().resetSpawner(170)'); await step(30);
  const lay = "(() => { for (let w = 0; w < 12; w++) AYR.done.add(w); if (!AYR.on) ayrLay(SP.cursor); return AYR.zS; })()";
  // 1: the danger half
  await ev(lay);
  ok(await ev("AYR.on && OBS.some((o) => o.kind === 'ayr_head') && OBS.filter((o) => o.kind === 'ayr_div').length >= 14"), 'the ridge and its carved head are laid');
  const ds = await ev('AYR.ds');
  ok(await ev(`OBS.filter((o) => o.lane === ${ds} && (o.z1 + o.z2) / 2 > AYR.zS && (o.z1 + o.z2) / 2 < AYR.zE && o.kind !== 'crate').length >= 6 && OBS.filter((o) => o.lane === ${-ds} && (o.z1 + o.z2) / 2 > AYR.zS && (o.z1 + o.z2) / 2 < AYR.zE).length === 3`), 'the danger half is thick, the safe half has three hurdles ' + await ev(`JSON.stringify(OBS.filter((o) => (o.z1 + o.z2) / 2 > AYR.zS && (o.z1 + o.z2) / 2 < AYR.zE).map((o) => [o.lane, o.kind]))`));
  await ev(`PL.lane = ${ds}`);
  await until('dist > AYR.zS - 30', 300); await step(30); await shot('ayr_signs');
  const k0 = await ev('SAVE.keys');
  await until('AYR.choice', 200);
  ok(await ev("AYR.choice === 'D'"), 'the danger lane is chosen');
  await step(40); await shot('ayr_inside');
  await ev(`doAction(${ds} > 0 ? 'left' : 'right')`); await step(6);
  ok(await ev(`PL.lane === ${ds}`), 'a swipe toward the ridge only bumps ' + await ev('JSON.stringify([PL.lane, AYR.ds, dist, AYR.zS, AYR.choice])'));
  await until('!AYR.on', 2500);
  ok(await ev('SAVE.keys') >= k0 + 1 && await ev('(YQ.r.dsplit || 0) === 1'), 'through without a scratch pays a chest key ' + JSON.stringify([k0, await ev('SAVE.keys'), await ev('YQ.r.dsplit'), await ev('[AYR.hp0, AYR.hpMin, HP.v]')]));
  // 2: the safe half heals
  await step(60);
  await ev(lay); await ev('HP.v = HP.max - 50');
  const ds2 = await ev('AYR.ds'), hp0 = await ev('HP.v');
  await ev(`PL.lane = ${-ds2}`);
  await until('AYR.choice', 2500);
  ok(await ev("AYR.choice === 'S'") && await ev('HP.v') >= hp0 + 29, 'the safe half heals +30 ' + JSON.stringify([hp0, await ev('[HP.v, HP.max, AYR.choice, PL.lane, AYR.ds, AYR.on, dist, AYR.zS, STATE]')]));
  await until('!AYR.on', 2500);
  // 3: the middle lane is shoved to the safe side
  await step(60);
  await ev(lay); const ds3 = await ev('AYR.ds');
  await ev('PL.lane = 0');
  await until('AYR.choice', 2500);
  ok(await ev(`AYR.choice === 'S' && PL.lane === ${-ds3}`), 'the middle lane is thrown to the safe half');
  await until('!AYR.on', 2500);
  // natural: the road lays it once in a land
  await ev('PIXRUN.god(true); PIXRUN.start()');   // (V33: the first land always has one, near 330 m)
  ok(await until('AYR.on || AYR.done.size > 0', 2500), 'the road lays a split on its own ' + JSON.stringify(await ev('[...AYR.done]')));
  ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await close();
})();
