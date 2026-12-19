// V28: frames of the way into a fight and of the ring's blows. node scripts/v28shot.js build/<name> <boss> <out dir> [cin|blows]
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [, , B, K, OUT, MODE] = process.argv;
  const { page, close } = await open(B, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  await step(30);
  await ev(`PIXRUN.god(false); meyStart(['${K}'], 0)`);
  for (let i = 0; i < 60 && !(await ev('ARN.ph === "in"')); i++) await step(2);
  if ((MODE || 'cin') === 'cin') {
    for (const c of [0.15, 0.45, 0.8, 1.2, 1.6, 1.8, 2.2, 2.7, 3.1, 3.35]) {
      while (await ev('(ARN.cin || 0) < ' + c + ' && ARN.ph === "in"')) await step(1);
      await shot('cin_' + K + '_' + c.toFixed(2));
    }
  } else {
    while (await ev('ARN.ph !== "fight"')) await step(5);
    const quiet = "arnClearHaz(); ARN.cur = null; ARN.gap = 99; ARN.open = 0; PL.inv = 0; HP.v = HP.max";
    for (const k of ['rleap', 'rsweep', 'rchase']) {
      await ev(quiet); await step(20); await ev(`ARN.st = 2; ARN.onBeat = true; arnLaunch('${k}'); ARN.gap = 99`);
      for (let i = 0; i < 8; i++) { await step(k === 'rchase' ? 30 : k === 'rleap' ? 20 : 14); await shot('blow_' + K + '_' + k + '_' + i); }
      await step(150);
    }
    await ev(quiet); await ev('RG.pkT = 0'); await step(40); await shot('blow_' + K + '_spark');
    await ev(quiet); await ev("ARN.onBeat = true; arnLaunch('wave'); ARN.gap = 99"); for (let i = 0; i < 4; i++) { await step(14); await shot('blow_' + K + '_wave_' + i); }
  }
  await close();
})();
