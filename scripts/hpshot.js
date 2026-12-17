// V11-A shots: the health bar after hits, a rock thrown from behind in flight, the ground wave, the counter strike
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, close } = await open(root, { dpr: 2 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.3)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(+(process.env.D || 1600)); }).catch(() => page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(1600); }));
  await step(150); await page.evaluate(() => PIXRUN.god(false));
  await ev('HP.v = 58; HP.hitT = 0.5; HP.pend = 0; HP.armed = HP_TH.map((t) => t < 58)'); await step(4); await shot('hp_bar');
  for (const [lv, nm] of [[1, 'rock'], [3, 'mix'], [5, 'rage']]) {
    await ev('HP.lastKind = ""'); let ok = false;
    for (let i = 0; i < 60 && !ok; i++) { ok = await ev('!chBusy() && chPlace(' + lv + ')'); if (!ok) await step(30); }
    let f = 0;
    for (let i = 0; i < 300; i++) {
      await step(2);
      const s = await ev("(() => { for (const o of OBS) { if (o.gone || !/^ch_(rock|wavevis)/.test(o.kind)) continue; const a = (o.z1 + o.z2) / 2 - dist; if (o.kind === 'ch_rock' && a < o.tr.aR - 4 && a > o.tr.aL + 3) return 'fly'; if (o.kind === 'ch_wavevis' && a < 16 && a > 8) return 'wave'; } return ''; })()");
      if (s && f < 2) { await shot('hp_' + nm + '_' + s + f); f++; await step(10); }
    }
  }
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
