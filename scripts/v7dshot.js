// V7-D event pictures: node v7dshot.js <root> <outDir> [gold|shadow|both] — the gate, the realm, the corkscrew, the way out
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, which = 'both'] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const until = async (cond, max = 4000) => { for (let i = 0; i < max; i += 10) { if (await ev(cond)) return true; await step(10); } return false; };
  const fastUntil = (cond, max = 9000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);   // no drawing while the plan is waited for
  const st = () => ev('JSON.stringify({d: Math.round(dist), ph: REALM.ph, on: REALM.on, k: REALM.kind, th: +REALM.th.toFixed(2), zP: Math.round(REALM.zP), zT0: Math.round(REALM.zT0), zT1: Math.round(REALM.zT1), zX: Math.round(REALM.zX), coins: coinsRun, score: Math.round(score)})');
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png') }); console.log('shot', n, await st()); };
  for (const [kind, start] of [['gold', 700], ['shadow', 6700]]) {
    if (which !== 'both' && which !== kind) continue;
    await ev(`PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(${start})`);
    console.log(kind, 'planned', await fastUntil("REALM.ph === 'wait'"), await st());
    await fastUntil('dist > REALM.zP - 130'); await step(30); await shot(kind + '_1gate');
    await until('dist > REALM.zP - 25'); await shot(kind + '_2gate');
    await until("REALM.ph === 'in'"); await step(8); await shot(kind + '_3in');
    await until('dist > REALM.zT0 - 8'); await shot(kind + '_4turn0');
    for (const [f, n] of [[0.25, '5'], [0.4, '6'], [0.5, '7'], [0.62, '8'], [0.8, '9']]) { await until(`dist > REALM.zT0 + (REALM.zT1 - REALM.zT0) * ${f}`); await shot(kind + '_' + n + 'turn'); }
    await until('dist > REALM.zT1 + 60'); await shot(kind + '_10after');
    await until('dist > REALM.zX - 40'); await shot(kind + '_11exit');
    await until("REALM.ph === 'off'"); await step(20); await shot(kind + '_12home');
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
