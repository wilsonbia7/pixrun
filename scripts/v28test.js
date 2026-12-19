// V28: the ring's entrance scene, the boss seen from every side, the new blows. node scripts/v28test.js build/<name>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  await step(30);
  const quiet = "arnClearHaz(); ARN.cur = null; ARN.gap = 99; ARN.open = 0; PL.inv = 0; ARN.iT = 0; HP.v = HP.max; ARN.taken = 0; RG.pkT = 99; if (RG.pk) RG.pk.length = 0";

  // 1 · the entrance scene: it plays, the timer waits, the words wait, a tap skips it
  const waitOn = async () => { for (let i = 0; i < 120 && !(await ev('ARN.on')); i++) await step(1); await step(1); };
  await ev("PIXRUN.god(false); meyStart(['tg'], 0)"); await waitOn();
  ok(await ev("ARN.on && ARN.ph === 'in' && cinOn() && BIGQ.length === 0"), 'the scene starts, the road\'s big words are gone');
  ok(await ev('ARN.from.z < -RG_RO'), 'he comes in from the far side of the ring (z ' + (await ev('ARN.from.z.toFixed(1)')) + ')');
  await step(120);
  ok(await ev("ARN.ph === 'in' && ARN.fT === 0 && (ARN.cinTxt || []).length >= 0"), 'two seconds in: still the scene, the clock stands at 0');
  ok(await ev('RG.stones.filter((s) => s.scale.y > 0.9).length >= 8'), 'the stones have risen (' + (await ev('RG.stones.filter((s) => s.scale.y > 0.9).length')) + ' of 16)');
  await step(100);
  ok(await ev("ARN.ph === 'fight' && !cinOn()"), 'the fight starts once the scene ends (' + (await ev('ARN.ph')) + ')');
  await step(60);
  ok(await ev('ARN.fT > 0.5 && ARN.fT < 1.5'), 'and only then the clock runs (' + (await ev('ARN.fT.toFixed(2)')) + ')');
  await ev('arnEnd(true)'); await step(30);
  await ev("meyStart(['tg'], 0)"); await waitOn(); await step(40);
  await ev('tap(W / 2, H / 2)'); await step(1);
  ok(await ev('ARN.cinSkip && ARN.cin >= CIN.T - 0.56'), 'a tap skips to the scene\'s end');
  await step(45);
  ok(await ev("ARN.ph === 'fight'"), 'and the fight starts at once');

  // 2 · the boss is drawn from every side of the ring
  await ev(quiet); await step(5);
  await ev('window.__seen = 0; TG.obj.traverse((c) => { if (c.isMesh) c.onBeforeRender = () => { window.__seen++; }; })');
  const seen = [];
  for (let k = 0; k < 4; k++) {
    await ev(quiet);
    for (let j = 0; j < 3; j++) { await ev('PL.laneT = 1; doAction("right")'); await step(14); }
    await step(150);
    await ev('window.__seen = 0'); await step(1);
    seen.push([await ev('RG.oL'), await ev('window.__seen')]);
  }
  ok(seen.every((s) => s[1] > 0), 'the boss is drawn all the way round (lanes moved / meshes drawn: ' + seen.map((s) => s.join('/')).join(' ') + ')');
  ok(await ev('TG.obj.children.length > 0 && (() => { let all = true; TG.obj.traverse((c) => { if (c.isMesh && !c.frustumCulled) all = false; }); return all; })()'), 'culling is put back after the frame');
  const s0 = await ev('JSON.stringify(toScreen(ARN.bx, 1, arnBz()))');
  ok(await ev('Math.abs(ARN.bx - ARN.btx) < 0.6'), 'he faces the hero');

  // 3 · the frame moves under the hero with a blow in the air: the blow keeps its place
  await ev(quiet); await step(5);
  await ev("ARN.onBeat = true; arnLaunch('rock'); ARN.gap = 99"); await step(6);
  const rel0 = await ev('ARN_HAZ.filter((h) => h.k === "rock").map((h) => (h.lane - PL.lane) + ":" + (h.mark ? (h.mark.position.x - PL.x).toFixed(1) : "-")).join(",")');
  const oL0 = await ev('RG.oL');
  await ev('PL.laneT = 1; doAction("right"); PL.laneT = 1; doAction("right")'); await step(16);
  const rel1 = await ev('ARN_HAZ.filter((h) => h.k === "rock").map((h) => (h.lane - PL.lane + 2) + ":" + (h.mark ? (h.mark.position.x - PL.x + 2 * LANE).toFixed(1) : "-")).join(",")');
  ok(await ev('RG.oL') !== oL0, 'the frame moved while rocks were in the air (' + oL0 + ' → ' + (await ev('RG.oL')) + ')');
  ok(rel0 === rel1 && rel0.length > 0, 'and every rock kept its place against the hero (' + rel0 + ' | ' + rel1 + ')');
  await ev(quiet); await step(60);

  // 4 · the new blows: each hits one who stands, each can be dodged
  const blow = async (k, dodge, n) => {
    await ev(quiet); await step(10);
    await ev(`ARN.st = 2; ARN.onBeat = true; arnLaunch('${k}'); ARN.gap = 99`);
    const hp0 = await ev('HP.v'); let opened = 0;
    for (let i = 0; i < n; i++) {
      if (dodge) await ev(`(() => { const D = arnDanger(), cur = PL.lane, land = D.land;
        if (D.chase) { if (!PL.air && (PL.laneT || 0) >= 0.99) doAction(D.chase > 0 ? 'right' : 'left'); }
        else { const best = [-1, 0, 1].sort((a, b) => ((land[b] ?? 1e9) - (land[a] ?? 1e9)) || (Math.abs(a - cur) - Math.abs(b - cur)))[0];
          if ((land[cur] ?? 1e9) < 0.75 && best !== cur && (PL.laneT || 0) >= 0.99) doAction(best < cur ? 'left' : 'right'); }
        if (D.jump < 0.24 && D.jump > 0.02 && !PL.air) doAction('up');
        ARN.gap = 99; })()`);
      else await ev('ARN.gap = 99');
      await step(1);
      if (await ev('ARN.open > 0')) opened = 1;
      if (!(await ev(`ARN_HAZ.some((h) => h.k === '${k}')`))) break;
    }
    return { lost: hp0 - (await ev('HP.v')), opened, left: await ev(`ARN_HAZ.some((h) => h.k === '${k}')`) };
  };
  for (const [k, n, dmg] of [['rleap', 400, 30], ['rsweep', 300, 18], ['rchase', 500, 24]]) {
    const a = await blow(k, false, n);
    ok(a.lost >= dmg - 1 && !a.left, k + ': it hits one who stands still (−' + a.lost + ')');
    const b = await blow(k, true, n);
    ok(b.lost === 0 && !b.left, k + ': it can be dodged (−' + b.lost + ')');
    if (k === 'rleap') ok(b.opened === 1, 'leap: dodged, he is stuck in the ground: the weak point opens');
  }
  ok(await ev('Object.values(RG.spk || {}).length > 0 && Object.values(RG.spk).every((o) => !o.visible)'), 'the spokes are put away after');
  ok(await ev("Object.keys(RG.spk).every((k) => k.startsWith('earth'))"), 'Tepegöz sweeps with earth, not fire (' + (await ev('Object.keys(RG.spk).join()')) + ')');

  // 5 · the Kut spark: it comes, the hero runs to it, rage and life go up
  await ev(quiet + '; ARN.rage = 0; HP.v = HP.max - 20; RG.pkT = 0'); await step(2);
  ok(await ev('RG.pk.length === 1'), 'a Kut spark is lit on the ring');
  const pkIn = await ev('RG.pk[0].inner');
  if (pkIn !== (await ev('RG.inner'))) { await ev(pkIn ? 'doAction("up")' : 'doAction("down")'); await step(40); }
  await ev('RG.pkT = 99');
  for (let i = 0; i < 40 && (await ev('RG.pk.length')); i++) {
    await ev('(() => { const P = RG.pk[0]; if (!P || P.ang === undefined) return; const R = P.inner ? RG_RI : RG_RO, d = P.ang * R - (PL.x - RG.xr); if (Math.abs(d) > 1 && (PL.laneT || 0) >= 0.99) doAction(d > 0 ? "right" : "left"); ARN.gap = 99; })()');
    await step(10);
  }
  ok(await ev('RG.pk.length === 0 && ARN.rage >= 25 && HP.v > HP.max - 20'), 'the hero takes it: rage ' + (await ev('ARN.rage')) + ', life +' + (await ev('HP.v - (HP.max - 20)')));

  // 6 · the lessons come two at a time
  await ev('FTXT.length = 0; HINTQ.length = 0; for (const s of ["A1", "A2", "A3", "A4", "A5"]) floatText(s, W / 2, H * 0.6, 0.8, 1.6)');
  ok(await ev('FTXT.filter((f) => f.ls).length === 2 && HINTQ.length === 3'), 'five lessons: two shown, three wait');
  await step(400);
  ok(await ev('HINTQ.length === 0 && FTXT.filter((f) => /^A[1-5]$/.test(f.str)).length <= 2'), 'they all come in turn');

  // 6b · Albastı's fog copies in the ring: apart, on the screen, their marks on their heads, a tap goes to the one it is on
  await ev('arnEnd(true)'); await step(60);
  await ev("meyStart(['albasti'], 0)"); await waitOn(); await ev('tap(W / 2, H / 2)');
  for (let i = 0; i < 80 && (await ev('ARN.ph')) !== 'fight'; i++) await step(10);
  const tire = async () => { await ev(quiet + '; ARN.n = 99; ARN.gap = 0; ARN.rec = 0'); for (let i = 0; i < 60 && !(await ev('!!ARN.fake')); i++) await step(1); await step(15); };
  const row = () => ev('JSON.stringify({ r: [ARN.sx, ARN.sy], f: ARN.fake ? ARN.fake.list.filter((F) => F.alive).map((F) => [F.sx, F.sy, toScreen__v37(F.mk.position.x, F.mk.position.y, F.mk.position.z)[0]]) : [], rm: ARN.mk ? toScreen__v37(ARN.mk.position.x, ARN.mk.position.y, ARN.mk.position.z)[0] : -1 })').then(JSON.parse);
  for (let rep = 0; rep < 3; rep++) {
    await tire(); const R = await row(), xs = [R.r[0], ...R.f.map((f) => f[0])].sort((a, b) => a - b);
    ok(R.f.length === 2 && xs[1] - xs[0] >= 55 && xs[2] - xs[1] >= 55, 'Albastı ' + rep + ': the three stand apart (' + xs.map(Math.round).join(', ') + ')');
    ok(xs[0] >= 30 && xs[2] <= 360, 'Albastı ' + rep + ': all three on the screen');
    ok(R.f.every((f) => Math.abs(f[2] - f[0]) < 4) && Math.abs(R.rm - R.r[0]) < 4, 'Albastı ' + rep + ': every mark sits on its head');
    if (rep === 0) { await ev('tap(ARN.sx, ARN.sy)'); ok(await ev('ARN.open <= 0 && ARN.bolts.length === 1 && ARN.fake.list.filter((F) => F.alive).length === 2'), 'a tap on the real one strikes him'); }
    else if (rep === 1) { await ev('(() => { const F = ARN.fake.list.find((F) => F.alive); tap(F.sx, F.sy); })()'); ok(await ev('ARN.open <= 0 && ARN.bolts.length === 0'), 'a tap on a copy is fooled'); }
    await step(90);
  }
  ok(await ev('Math.abs(ARN.btx) <= 2.4'), 'after the window he walks where the ring lets him (' + (await ev('ARN.btx.toFixed(2)')) + ')');

  // 6c · ZEMİN: the poison is never the middle lane, so the two lanes the blows dance on lie side by side
  ok(await ev("(() => { for (let i = 0; i < 60; i++) { const P = arnPlan('floor'), pool = P.find((h) => h.v === 'pool'), pl = new Set(P.filter((h) => h.v === 'pillar').flatMap((h) => h.lanes)); if (!pool || pool.lanes[0] === 0 || pl.has(pool.lanes[0]) || pl.size !== 2 || !pl.has(0)) return false; } return true; })()"), 'ZEMİN: the poison lies on an outer lane, the blows on the two others');

  // 7 · the fight ends clean
  await ev('arnEnd(true)'); await step(60);
  ok(await ev('!ARN.lp && RG.pk.length === 0 && ARN.cin === undefined'), 'the end puts the ring\'s blows away');
  const errs = errors(logs);
  ok(!errs.length, 'no errors (' + errs.length + ')' + (errs.length ? ' ' + errs[0].slice(0, 300) : ''));
  await close();
})();
