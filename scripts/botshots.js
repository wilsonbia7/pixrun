// screenshots of a bot-driven run (no god-mode clipping through blocks): node botshots.js <root> <out> <start> <d1,d2,...>
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  const [root, OUT, START, LIST] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1, init: 'window.__START=' + (+START) + ';' });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); } });
  for (const d of LIST.split(',').map(Number)) {
    const r = await page.evaluate((d) => { const X = window.__px(), B = window.__bot; let n = 0; while (X.dist < d && n++ < 20000) { B.tick(); X.update(1 / 60); } X.render(1 / 60); return { d: Math.round(X.dist), y: +X.PL.y.toFixed(2), lane: X.PL.lane, hits: B.hits.length, th: X.curTheme }; }, d);
    await page.screenshot({ path: path.join(OUT, 'b_' + d + '.png') }); console.log(JSON.stringify(r));
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
