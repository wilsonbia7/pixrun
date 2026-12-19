// V11-C boss slicing: a straight stroke cuts set 1, a bent stroke set 2 → PARÇALANDI; a partial cut lands at time out; nothing →
// the boss gets away; a key strikes; a swipe in the window does not change lane. node slctest.js <root> [shotDir]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: OUT ? 2 : 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => OUT ? page.screenshot({ path: path.join(OUT, n + '.png') }) : null;
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  await step(30);
  // to the window: chapter 1 of the story, run fast without striking
  const toWindow = async () => {
    await ev('toMenu()'); await step(4); await ev('SAVE.cheat = Object.assign(SAVE.cheat || {}, { boss: true })'); await ev('STMAP.open = true; STMAP.sel = 0; STMAP.part = 2; stpFix(); SAVE.stW |= 3'); await step(2); await press('stGo'); await step(10);
    await press('stTap'); await press('stTap'); await step(175); await ev('PIXRUN.god(true)');
    const n = await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 40000; i++) { if (window.__ev("FIN.ph === 'win'")) return i; X.update(1 / 60); } return -1; });
    await step(1); return n >= 0 && await ev('SLC.on');
  };
  const pts = async () => JSON.parse(await ev('(slcCentre(), JSON.stringify([0, 1, 2].map(slcPt)))'));
  const stroke = async (P, steps = 8) => { await ev(`slcDown(${P[0][0]}, ${P[0][1]})`); for (let s = 1; s < P.length; s++) for (let k = 1; k <= steps; k++) { const x = P[s - 1][0] + (P[s][0] - P[s - 1][0]) * k / steps, y = P[s - 1][1] + (P[s][1] - P[s - 1][1]) * k / steps; await ev(`slcMove(${x}, ${y})`); } await ev('slcUp()'); };
  const ext = (a, b, k) => [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k];
  // 1 · full: straight then bent
  ok(await toWindow(), 'the final window opens as a slicing duel');
  ok((await ev('SLC.marks.length')) === 3 && await ev('SLC.stage') === 1, 'three weak points, set 1');
  await shot('slc_1_set1');
  let p = await pts(); const lane0 = await ev('PL.lane');
  await stroke([ext(p[0], p[2], 0.4), ext(p[2], p[0], 0.4)]);
  ok(await ev('SLC.stage') === 2 && await ev('SLC.n') === 3, 'one straight stroke cuts set 1 → set 2');
  ok(await ev('PL.lane') === lane0, 'drawing did not change lane');
  await step(2); await shot('slc_2_set2');
  p = await pts(); const sc0 = await ev('score');
  await stroke([ext(p[0], p[1], 0.3), p[1], ext(p[2], p[1], 0.3)]);
  ok(await ev("FIN.ph") === 'strike', 'the bent stroke cuts set 2 and the strike flies');
  await step(40); await shot('slc_3_parcalandi');
  ok(await ev("FIN.ph === 'hit' || FIN.ph === 'done'") && await ev('score') - sc0 > 5000, 'PARÇALANDI: strike lands with the double reward (+' + Math.round(await ev('score') - sc0) + ')');
  // 2 · partial: one point cut, then time runs out → the strike still lands
  ok(await toWindow(), 'second window');
  p = await pts(); await stroke([[p[0][0] - 30, p[0][1] + 30], [p[0][0] + 6, p[0][1] - 6]], 4);
  ok(await ev('SLC.n') === 1, 'a short stroke cuts one point');
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 400 && window.__ev("FIN.ph === 'win'"); i++) X.update(1 / 60); });
  ok(await ev("FIN.ph") !== 'miss' && await ev("FIN.ph") !== 'win', 'time out with a cut: the strike lands (' + await ev('FIN.ph') + ')');
  // 3 · nothing → the boss gets away
  ok(await toWindow(), 'third window');
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 400 && window.__ev("FIN.ph === 'win'"); i++) X.update(1 / 60); });
  ok(await ev("FIN.ph") === 'miss', 'no cut, no tap: the boss gets away');
  // 4 · a key strikes at once
  ok(await toWindow(), 'fourth window');
  await ev("doAction('left')"); ok(await ev("FIN.ph") === 'strike', 'a key strikes at once');
  const e = errors(logs); ok(!e.length, 'no page errors ' + e.slice(0, 2).join(' | '));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
