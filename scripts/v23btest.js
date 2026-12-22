// V23-B: CANLI YARIŞ. node scripts/v23btest.js build/<name> [shots dir]
// Two browsers race each other through the real Supabase Realtime (?net=1), in a room with a random test code.
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  if (OUT) require('fs').mkdirSync(OUT, { recursive: true });
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const mk = async (tag) => {
    const o = await open(process.argv[2], { dpr: 1, query: '?net=1' });
    const errs = []; o.page.on('pageerror', (e) => errs.push(String(e)));
    await o.page.evaluate(() => { window.requestAnimationFrame = () => 0; });
    const ev = (s) => o.page.evaluate((s) => window.__ev(s), s);
    const step = (n) => o.page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % 6 === 5) X.render(1 / 60); } }, n);
    const btn = async (id) => { await o.page.evaluate(() => window.__px().render(1 / 60)); return ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? [b.x + b.w / 2, b.y + b.h / 2] : null; })()`); };
    const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b[0]}, ${b[1]})`); await step(2); return true; };
    const shot = async (n) => { if (OUT) { await o.page.evaluate(() => window.__px().render(1 / 60)); await o.page.screenshot({ path: path.join(OUT, tag + '_' + n + '.png') }); } };
    return Object.assign(o, { ev, step, btn, press, shot, errs, tag });
  };
  const A = await mk('a'), B = await mk('b');
  const both = async (n, ms = 60) => { for (let i = 0; i < n; i++) { await A.step(6); await B.step(6); await A.page.waitForTimeout(ms); } };
  const until = async (fn, tries = 120) => { for (let i = 0; i < tries; i++) { if (await fn()) return true; await both(1); } return false; };
  for (const P of [A, B]) { await P.step(10); await P.ev("SAVE.me = SAVE.me || {}; PIXRUN.god(true)"); }
  await A.ev("SAVE.me.name = 'ALP'"); await B.ev("SAVE.me.name = 'BÖRÜ'");
  await A.press('nvYurt'); await A.step(2); ok(!!(await A.btn('lvOpen')), 'YURT has CANLI YARIŞ');
  ok(await A.press('lvOpen') && await A.ev('LIVE.ui'), 'the room page opens');
  await A.shot('home');
  // a room with a code no player would have: 4 random digits are fine for a test, the channel is empty
  const code = String(1000 + Math.floor(Math.random() * 9000));
  await A.ev(`lvConnect('${code}', true)`);
  // B types the code on the keypad
  await B.press('nvYurt'); await B.step(2); await B.press('lvOpen'); ok(await B.press('lvJoin') && await B.ev('LIVE.kpOn'), 'ODAYA GİR opens the keypad');
  await B.shot('keypad');
  for (const d of code + '5') await B.press('lvKey' + d);
  await B.press('lvKeySİL'); await B.press('lvKey' + code[3]);
  ok(await B.ev('LIVE.kp') === code, 'the keypad takes four digits and SİL takes one back (' + await B.ev('LIVE.kp') + ')');
  await B.press('lvKeyGİR');
  ok(await until(async () => (await A.ev("LIVE.st")) === 'lobby' && (await B.ev("LIVE.st")) === 'lobby'), 'both are in the room');
  ok(await until(async () => (await A.ev('lvRoomPeers().length')) === 1 && (await B.ev('lvRoomPeers().length')) === 1), 'they see each other');
  ok(await B.ev("LIVE.host") === await A.ev('LIVE.me'), 'the joiner knows who the host is');
  ok(await A.ev("lvRoomPeers()[0].name") === 'BÖRÜ' && await B.ev("lvRoomPeers()[0].name") === 'ALP', 'names come across');
  await A.shot('lobby'); await B.shot('lobby');
  ok(!(await B.btn('lvStart')) && !!(await A.btn('lvStart')), 'only the host has BAŞLAT');
  await A.press('lvStart');
  ok(await until(async () => (await A.ev("LIVE.st")) === 'count' && (await B.ev("LIVE.st")) === 'count', 40), 'both count down');
  ok(await A.ev('LIVE.seed') === await B.ev('LIVE.seed') && await A.ev('LIVE.ev') === await B.ev('LIVE.ev'), 'same seed and event');
  ok(await until(async () => (await A.ev("STATE")) !== 'menu' && (await B.ev("STATE")) !== 'menu', 80), 'both runs start');
  ok(await A.ev('RUN8.seed') === await A.ev('LIVE.seed') && await B.ev('RUN8.seed') === await B.ev('LIVE.seed'), 'the road is built from the room seed');
  // run side by side for a while
  await both(40, 40);
  const fa = await A.ev("JSON.stringify([dist, Object.values(LIVE.peers)[0].g.n, Object.values(LIVE.peers)[0].g.ld])");
  const fb = await B.ev("JSON.stringify([dist, Object.values(LIVE.peers)[0].g.n, Object.values(LIVE.peers)[0].g.ld])");
  const [da, na, la] = JSON.parse(fa), [db, nb, lb] = JSON.parse(fb);
  ok(na > 5 && nb > 5, 'places arrive both ways (' + na + ', ' + nb + ' slots)');
  ok(Math.abs(la - db) < 60 && Math.abs(lb - da) < 60, 'each sees the other close to where he is (A ' + da.toFixed(0) + ' seen by B ' + lb.toFixed(0) + ', B ' + db.toFixed(0) + ' seen by A ' + la.toFixed(0) + ')');
  ok(await A.ev("Object.values(LIVE.peers)[0].R && Object.values(LIVE.peers)[0].R.root.visible") === true, 'the rival\'s ghost is on the road');
  await A.shot('run'); await B.shot('run');
  // A's rune stones push B back: the metres reach B
  await A.ev('RACE.pen = 25');
  ok(await until(async () => (await B.ev("Object.values(LIVE.myPens).reduce((a, b) => a + b, 0)")) >= 24, 30), 'a push-back reaches the rival');
  // A stops first (quits), then B
  await both(10, 40);
  await A.ev("toMenu()");
  ok(await A.ev("LIVE.st") === 'lobby' && await A.ev('LIVE.ui') === true && !!(await A.ev('LIVE.myEnd')), 'quitting takes A back to the room with his result');
  ok(await until(async () => await B.ev("Object.values(LIVE.peers)[0].g.ended"), 30), 'B hears that A stopped');
  await both(10, 40);
  await B.ev("toMenu()");
  ok(await until(async () => (await A.ev('LIVE.final')) && (await B.ev('LIVE.final')), 40), 'both have the final result');
  const ra = JSON.parse(await A.ev("JSON.stringify(LIVE.res.map((r) => [r.name, r.me, Math.round(r.d)]))"));
  const rb = JSON.parse(await B.ev("JSON.stringify(LIVE.res.map((r) => [r.name, r.me, Math.round(r.d)]))"));
  ok(ra.length === 2 && rb.length === 2 && ra[0][1] !== rb[0][1] && Math.abs(ra[0][2] - rb[0][2]) <= 1, 'they agree on the winner (' + JSON.stringify(ra) + ' / ' + JSON.stringify(rb) + ')');
  const pa = ra.find((r) => !r[1]), mb = rb.find((r) => r[1]);
  ok(Math.abs(pa[2] - mb[2]) <= 1, 'B\'s result counts the push-back on both sides');
  ok(await A.ev('SAVE.lvN') === 1 && await B.ev('SAVE.lvN') === 1 && (await A.ev('SAVE.lvW')) + (await B.ev('SAVE.lvW')) === 1, 'one race and one win between them');
  await A.shot('result'); await B.shot('result');
  // a second race from the same room
  await both(5);
  await A.press('lvStart');
  ok(await until(async () => (await B.ev("LIVE.st")) === 'count', 40), 'the host can start again');
  await both(70, 20);
  await A.ev('toMenu()'); await B.ev('toMenu()');
  // leaving
  await B.ev('lvLeave()');
  ok(await B.ev("LIVE.st") === 'off', 'B leaves the room');
  ok(await until(async () => (await A.ev('lvRoomPeers().length')) === 0, 40), 'A sees B gone');
  await A.ev('lvLeave()');
  ok(A.errs.length === 0 && B.errs.length === 0, 'no page errors ' + JSON.stringify([A.errs, B.errs]));
  await A.close(); await B.close();
})();
