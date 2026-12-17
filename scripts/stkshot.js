// V11-B shots: the gold ring over a breakable piece, the swing / shot, the break, a crash's red edge. node stkshot.js <root> <dir>
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, close } = await open(root, { dpr: 2 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { window.__ev('PL.inv = Math.max(PL.inv, 0.2)'); X.update(1 / 60); } X.render(1 / 60); }, n);
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await page.evaluate(() => { PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(+(window.D || 1250)); }); await step(150); await page.evaluate(() => PIXRUN.god(false));
  for (const [ci, nm, a] of [[0, 'blade', 6], ["CHARS.findIndex((c) => FIN_CLS[c.id] === 'bow')", 'bow', 13]]) {
    await ev('SAVE.char = ' + ci + '; applyChar && applyChar()').catch(() => ev('SAVE.char = ' + ci));
    await ev('for (const o of OBS) if (o.z1 < dist + 40 && o.z2 > dist - 5) { o.gone = true; if (o.obj) o.obj.visible = false; }');
    await ev(`addObs(${nm === 'bow' ? "'mn_toad'" : "'mosslog'"}, PL.lane, dist + ${a}, themeAt(dist))`); await step(2); await shot('stk_' + nm + '_ring');
    await ev('strike()'); await step(4); await shot('stk_' + nm + '_swing'); await step(8); await shot('stk_' + nm + '_break'); await step(60);
  }
  await ev("PL.inv = 0; HP.v = 90; hpCrash('crash', null)"); await step(3); await shot('stk_crash');
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
