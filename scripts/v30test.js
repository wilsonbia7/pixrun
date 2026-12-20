// V30: the action run (lean, stride, hang in the air, speed lines, afterimage, camera dip) and the atmosphere (light shafts,
// mist, weather, smoke columns), plus the font's Turkish marks. node scripts/v30test.js build/<name>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  let pass = 0, fail = 0;
  const ok = (c, m) => { if (c) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m); } };
  await step(30);
  // 1. the pose: the run goes through runPose__v30, leaning further, striding longer, hanging longer in the air
  const R = JSON.parse(await ev(`JSON.stringify((() => { const o = { a: [], b: [] }; for (let i = 0; i <= 400; i++) { const a = V29_CONTACT + i / 400 * Math.PI * 2; o.a.push(runPose__v20a(a, 0.3)); o.b.push(runPose__v29(a, 0.3)); } return o; })())`));
  const avg = (L, k) => L.reduce((s, p) => s + p[k], 0) / L.length, rng = (L, k) => Math.max(...L.map((p) => p[k])) - Math.min(...L.map((p) => p[k]));
  ok(R.a.every((p) => Object.values(p).every(Number.isFinite)), 'the action run pose is finite everywhere');
  ok(avg(R.a, 'torsoX') < avg(R.b, 'torsoX') - 0.15, `the body leans further into the run (${avg(R.a, 'torsoX').toFixed(2)} against ${avg(R.b, 'torsoX').toFixed(2)})`);
  ok(rng(R.a, 'hL') > rng(R.b, 'hL') * 1.1, `the stride is longer (thigh swing ${rng(R.a, 'hL').toFixed(2)} against ${rng(R.b, 'hL').toFixed(2)})`);
  const hang = (L) => { const lo = Math.min(...L.map((p) => p.hipsY)), hi = Math.max(...L.map((p) => p.hipsY)); return L.filter((p) => p.hipsY > lo + 0.7 * (hi - lo)).length / L.length; };
  ok(hang(R.a) > hang(R.b) + 0.03, `the body hangs longer at the top of each step (${(hang(R.a) * 100).toFixed(0)} % of the cycle against ${(hang(R.b) * 100).toFixed(0)} %)`);
  const head = R.a.map((p) => p.torsoX + p.neckX), hr = Math.max(...head) - Math.min(...head);
  ok(hr < 0.1, `the head is still held level (${hr.toFixed(3)})`);
  let big = 0; for (let i = 1; i < R.a.length; i++) for (const k of ['hL', 'kL', 'hR', 'kR', 'sL', 'sR']) big = Math.max(big, Math.abs(R.a[i][k] - R.a[i - 1][k]));
  ok(big < 0.06, `no jump in the cycle (biggest step ${big.toFixed(3)})`);
  ok(['hL', 'kL', 'hR', 'kR'].every((k) => Math.abs(R.a[0][k] - R.a[400][k]) < 1e-6), 'the cycle closes on itself');
  ok(R.a.every((p) => p.kL <= 0 && p.kR <= 0), 'the knees never bend backwards');
  ok(R.a[0].hL > R.a[0].hR, 'the contact still falls on the footstep (left leg ahead at contact)');
  ok(await ev("runPose.toString().includes('arnStill')"), 'the arena keeps its fighting stance');
  // 2. in the run: speed lines, the afterimage after a lane change, the camera's dip at each footfall
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(90);
  await ev('speed = 26'); await step(60);
  ok(+(await ev('V30.lines.length')) > 3 && +(await ev('V30.sfE')) > 0.6, 'speed lines run on the edges at speed');
  let bump = 0; for (let i = 0; i < 40; i++) { await step(1); bump = Math.max(bump, +(await ev('V30.bump'))); }
  ok(bump > 0.5, 'the camera dips at the footfalls');
  await ev(`doAction(PL.lane >= 1 ? 'left' : 'right')`); await step(8);
  ok(+(await ev('V30.ghosts.length')) === 2 && +(await ev('V30.ghosts.filter((g) => g.root.visible).length')) > 0, 'the afterimage trails the hero at speed');
  ok(await ev('V30.ghosts.every((g) => { let k = 0; g.root.traverse((o) => { if (o.isMesh && o.material !== g.mat) k++; }); return k === 0; })'), 'the afterimage never draws with the hero\'s own materials');
  // 3. the atmosphere in every world
  const seen = [];
  for (let th = 0; th < 9; th++) {
    const w = +(await ev(`(() => { for (let w = 0; w < 40; w++) if (worldTheme(w) === ${th}) return w; return -1; })()`));
    if (w < 0) { seen.push(null); continue; }
    await ev(`PIXRUN.setDist(${w} * WORLD_LEN + 300); NIGHT = false; nightF = 0; ATM.acc = 0;`); await step(90);
    await ev('nightF = 0; ATM.t = 0; atmPlace(0.016)');   // in daylight (the day turns with the distance)
    seen.push(JSON.parse(await ev('JSON.stringify({ th: curTheme, sh: ATM.shafts.filter((s) => s.m.visible).length, mist: ATM.mist.filter((s) => s.m.visible).length, cols: ATM.cols.length, parts: PARTS.length })')));
  }
  ok(seen.every((s) => s && s.mist === 2), 'low mist lies ahead in every world');
  ok(seen.filter((s) => s && s.th !== 5 && s.sh > 0).length >= 6 && seen[5] && seen[5].sh === 0, 'light shafts fall in the open worlds, none underground');
  ok(seen[4] && seen[4].cols === 2 && seen[5] && seen[5].cols === 2 && seen[0].cols === 0, 'smoke columns rise beside the volcano and the underworld only');
  ok(seen.every((s) => s && s.parts < 520), 'the weather stays inside the particle pool');
  const wx = +(await ev('(() => { const n = PARTS.length; for (let i = 0; i < 30; i++) atmWeather(0.05); return PARTS.length - n; })()'));
  ok(wx > 0, 'the weather keeps falling (' + wx + ' new in 1.5 s)');
  ok(!(await ev('Object.values(V30).some((v) => typeof v === "number" && !Number.isFinite(v))')), 'no NaN in the run layers');
  // 4. back in the menu nothing of it shows
  await ev('PL.dead = true; STATE = "menu"; menuK = 1'); await step(30);
  ok(+(await ev('ATM.shafts.filter((s) => s.m.visible).length + ATM.mist.filter((s) => s.m.visible).length + V30.ghosts.filter((g) => g.root.visible).length')) === 0, 'the menu shows no shafts, mist or afterimage');
  // 5. the font: the marks stay within one row above the cap line and one below the base line
  const gp = JSON.parse(await ev("JSON.stringify(['Ç','Ş','Ğ','Ö','Ü','İ','Â'].map((c) => glyphPix(c)))"));
  ok(gp.every((a) => a.every(([x, y]) => y >= -1 && y <= 7)), 'Turkish marks reach one row up and one row down at most');
  const e = errors(logs); ok(e.length === 0, 'no page errors ' + JSON.stringify(e.slice(0, 3)));
  console.log(`v30test: ${pass} passed, ${fail} failed`);
  await close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(2); });
