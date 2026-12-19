// V29: the run cycle from key poses, the banked lane change, the push-off and the reach in the air, the landing. node scripts/v29test.js build/<name>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  let pass = 0, fail = 0;
  const ok = (c, m) => { if (c) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m); } };
  await step(30);
  // 1. the curve: periodic, smooth, every joint finite, the knee never bends the wrong way
  const cyc = JSON.parse(await ev(`JSON.stringify((() => { const r = []; for (let i = 0; i <= 400; i++) { const a = i / 400 * Math.PI * 2; r.push(runPose__v29(a, 0.5)); } return r; })())`));
  const keys = Object.keys(cyc[0]); let maxJ = 0, nan = 0, knee = 0, kw = '';
  for (let i = 1; i < cyc.length; i++) for (const k of keys) { const d = Math.abs(cyc[i][k] - cyc[i - 1][k]); if (!isFinite(cyc[i][k])) nan++; if (d > maxJ) { maxJ = d; kw = k; } }
  for (const o of cyc) if (o.kL > -0.07 || o.kR > -0.07) knee++;
  ok(nan === 0, 'the run pose is finite everywhere');
  ok(maxJ < 0.09, 'the run cycle is smooth: biggest step between 1/400 of a stride ' + maxJ.toFixed(3) + ' (' + kw + ')');
  ok(keys.every((k) => Math.abs(cyc[0][k] - cyc[400][k]) < 1e-6), 'the run cycle closes on itself');
  ok(knee === 0, 'the knees never bend backwards');
  // 2. the key poses (the bob runs per step, two to a stride): lowest just after each contact, highest in the flight; the push is quick, the heel comes up high
  const C = await ev('V29_CONTACT'), at = (a) => cyc[Math.round((((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 400)];
  const low = at(C + 0.06 * Math.PI * 2).hipsY, high = at(C + 0.23 * Math.PI * 2).hipsY, cont = at(C).hipsY;
  ok(low < cont && high > cont && high - low > 0.07, 'the hips drop after contact and rise in the flight (' + (high - low).toFixed(3) + ' m)');
  const kMin = Math.min(...cyc.map((o) => o.kL));
  ok(kMin < -1.6, 'the heel comes up behind (knee ' + kMin.toFixed(2) + ')');
  ok(at(C).hL > 0.35 && at(C).hR < -0.1, 'at the left contact the left leg is ahead and the right one behind');
  ok(at(C).sL < -0.3 && at(C).sR > 0.3, 'the arms swing against the legs');
  let headX = 0; for (const o of cyc) headX = Math.max(headX, Math.abs(o.torsoX + o.neckX - (cyc[0].torsoX + cyc[0].neckX)));
  ok(headX < 0.08, 'the head is held level (' + headX.toFixed(3) + ')');
  // 3. in play: footsteps fall where the feet land
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(200);
  const hits = [];
  for (let i = 0; i < 240; i++) { const s0 = await ev('STEP.n'); await step(1); const r = JSON.parse(await ev('JSON.stringify([STEP.n, (((PL.anim - V29_CONTACT) % Math.PI) + Math.PI) % Math.PI])')); if (r[0] !== s0) hits.push(r[1]); }
  const off = hits.map((x) => Math.min(x, Math.PI - x));
  ok(hits.length >= 10 && Math.max(...off) < 0.45, 'each footstep sounds within a few frames of a contact (' + hits.length + ' steps, worst ' + Math.max(...off).toFixed(2) + ' rad)');
  // 4. the lane change: the body leans into the move, a little past and back, and settles; no whole turn on the spot
  let lean = 0, wrong = 0, spin = 0, settle = 0;
  for (let n = 0; n < 12; n++) {
    await ev('OBS.length = 0'); await step(40);
    const dir = (await ev('PL.lane')) >= 1 ? 'left' : (await ev('PL.lane')) <= -1 ? 'right' : (n % 2 ? 'left' : 'right'), d = dir === 'left' ? -1 : 1;
    await ev(`doAction('${dir}')`);
    let mx = 0, mn = 0, by = 0;
    for (let i = 0; i < 18; i++) { await step(1); const r = JSON.parse(await ev('JSON.stringify([V29.bx, RIG.body.rotation.y])')); mx = Math.max(mx, r[0] * -d); mn = Math.min(mn, r[0] * -d); by = Math.max(by, Math.abs(r[1])); }
    if (mx > 0.08) lean++; if (mn < -0.2) wrong++; if (by > 1.2) spin++;
    await step(40); if (Math.abs(await ev('V29.bx')) < 0.02) settle++;
  }
  ok(lean === 12, 'every lane change leans into its direction (' + lean + '/12)');
  ok(wrong === 0, 'no lane change leans the wrong way (overshoot stays small)');
  ok(spin === 0, 'no whole turn on the spot (' + spin + ')');
  ok(settle === 12, 'the lean settles after each move (' + settle + '/12)');
  ok(!(await ev('moveLayer__v8c.toString().includes("pivot: a full turn")')), 'the pivot form is gone');
  // 5. the jump: a push-off right after the takeoff, the legs reach for the ground before the landing, the knees take the landing
  let push = 0, reach = 0, absorb = 0;
  for (let n = 0; n < 6; n++) {
    await ev('OBS.length = 0; MV.jump = 0'); await step(40);
    await ev("doAction('up')"); await step(3);
    if (await ev('V29.airT < 0.1 && RIG.hpL.rotation.x > 0.7')) push++;
    let rr = false; for (let i = 0; i < 80 && (await ev('PL.air')); i++) { await step(1); if (await ev('PL.vy < 0 && PL.y - PL.ground < 0.4 && Math.abs(RIG.shL.rotation.z) > 0.45')) rr = true; }
    if (rr) reach++;
    await step(5); const r = JSON.parse(await ev('JSON.stringify([V29.landT, RIG.hips.position.y, RIG.knL.rotation.x])'));
    if (r[0] < 0.2 && r[2] < -0.6) absorb++;
  }
  ok(push >= 5, 'the takeoff drives a knee up (' + push + '/6)');
  ok(reach >= 5, 'the arms go out and the legs reach before the landing (' + reach + '/6)');
  ok(absorb >= 5, 'the knees take the landing (' + absorb + '/6)');
  // 6. dust: at the footfalls and under a slide, within the particle budget
  const p0 = await ev('STEP.n'); await ev('OBS.length = 0'); await step(60);
  ok((await ev('STEP.n')) > p0 && (await ev('PARTS.length')) > 0, 'footfalls leave dust');
  await ev("OBS.length = 0; doAction('down')"); await step(12);
  ok((await ev('PARTS.length')) > 0 && (await ev('PARTS.length')) < (await ev('PART_MAX * 2')), 'the slide leaves a trail of dust, within the budget');
  // 7. the arena's stand and the menu are untouched
  ok(await ev("runPose.toString().includes('arnStill')"), 'the arena keeps its fighting stance');
  const e = errors(logs); ok(e.length === 0, 'no page errors ' + JSON.stringify(e.slice(0, 3)));
  console.log(`v29test: ${pass} passed, ${fail} failed`);
  await close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
