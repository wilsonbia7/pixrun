// V23-A: ÇEVRİMİÇİ. node scripts/v23atest.js build/<name> [shots dir]
// Talks to the real Supabase project (?net=1): makes one anonymous account, sends one 'story' run (never on the boards).
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, close } = await open(process.argv[2], { dpr: 1, query: '?net=1' });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % 6 === 5) X.render(1 / 60); } }, n);
  const shot = async (n) => { if (OUT) { await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: path.join(OUT, n + '.png') }); } };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const wait = async (js, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(js)) return true; await page.waitForTimeout(200); } return false; };
  const btn = async (id) => { await page.evaluate(() => window.__px().render(1 / 60)); return ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? [b.x + b.w / 2, b.y + b.h / 2] : null; })()`); };
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b[0]}, ${b[1]})`); await step(2); return true; };
  if (OUT) require('fs').mkdirSync(OUT, { recursive: true });
  await step(10);
  ok(await ev('NET.off') === false, 'the network is on with ?net=1');
  await press('nvYurt'); await step(2); ok(!!(await btn('netOpen')), 'YURT has SIRALAMA');
  ok(await press('netOpen') && await ev('NET.ui'), 'SIRALAMA opens');
  ok(await wait('Array.isArray(NET.data[0])'), 'this week\'s board loads (' + await ev('NET.err') + ')');
  ok(!!(await ev('SAVE.net.uid')) && !!(await ev('SAVE.net.rt')), 'an anonymous account was made and kept');
  await shot('week');
  ok(await press('netTab2') && await wait('Array.isArray(NET.data[2])'), 'the cups load');
  ok(await press('netTab1') && await wait('Array.isArray(NET.data[1])'), 'all time loads (' + await ev('NET.err + " " + NET.busy + " " + NET.tab') + ')');
  await shot('all');
  // the queue: a dirty run is not queued, a clean one is sent
  await ev("NET.runBad = true; dist = 500; score = 900; netQueue('story')");
  ok(await ev('SAVE.net.q.length') === 0, 'a run with a cheat on is not queued');
  await ev("NET.runBad = false; NET.runRev = 1; netQueue('story')");
  ok(await ev('SAVE.net.q.length') === 0, 'a run with a test revive is not queued');
  await ev("NET.runRev = 0; dist = 20; netQueue('story')");
  ok(await ev('SAVE.net.q.length') === 0, 'a run under 30 m is not queued');
  await ev("dist = 123; netQueue('story')");
  ok(await wait('SAVE.net.q.length === 0 && !NET.flushing'), 'a clean run is sent and leaves the queue');
  const mine = await ev("netReq('/rest/v1/runs?select=dist,mode&user_id=eq.' + SAVE.net.uid).then((r) => r.j)");
  ok(Array.isArray(mine) && mine.length === 1 && mine[0].dist === 123 && mine[0].mode === 'story', 'the server has it (' + JSON.stringify(mine) + ')');
  const other = await ev("netReq('/rest/v1/runs', { method: 'POST', body: JSON.stringify({ user_id: '00000000-0000-0000-0000-000000000000', mode: 'story', dist: 1, score: 1 }) }).then((r) => r.status)");
  ok(other === 403 || other === 401, 'a run in someone else\'s name is refused (' + other + ')');
  // my card
  await ev('netOpenCard(SAVE.net.uid)');
  ok(await wait('NET.card && !NET.card.load'), 'my card loads');
  ok(await ev('NET.card.me === true && NET.card.st.runs >= 0'), 'my card is mine and has the numbers');
  await shot('card');
  // the token refresh: an expired token is renewed with the refresh token, same account
  const uid = await ev('SAVE.net.uid');
  await ev('SAVE.net.exp = 0');
  await ev('netAuth()');
  ok(await ev('SAVE.net.exp') > Date.now() / 1000 && await ev('SAVE.net.uid') === uid, 'an old token is renewed on the same account');
  ok(await press('netCardBack') && !(await ev('NET.card')), 'back to the list');
  ok(await press('netBack') && !(await ev('NET.ui')), 'GERİ closes the page');
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  await close();
})();
