// screenshots across a world border: a god-mode bot runs from START and a shot is taken at each listed distance
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  const [root, OUT, START, LIST] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const marks = LIST.split(',').map(Number);
  const { page, logs, close } = await open(root, { dpr: 1, init: 'window.__START=' + (+START) + ';' });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); } });
  for (const m of marks) {
    const r = await page.evaluate((m) => { const X = window.__px(), B = window.__bot; let n = 0;
      while (X.dist < m && n++ < 40000) { B.tick(); X.update(1 / 60); } X.render(1 / 60);
      return { d: Math.round(X.dist), state: X.STATE, th: X.curTheme, y: +X.PL.y.toFixed(2), gates: X.GATES.map((g) => g.z + (g.warp ? 'w' : '')).join(' '), cam: X.camera.position.toArray().map((v) => +v.toFixed(1)) }; }, m);
    await page.screenshot({ path: path.join(OUT, 'd' + r.d + '.png') }); console.log(JSON.stringify(r));
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
