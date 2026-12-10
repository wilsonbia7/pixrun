// screenshots of a roof-seeking bot run: one shot whenever the hero is up on a roof (spaced out), plus one on a step block
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  const [root, OUT, START, MAXD, N] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1, init: 'window.__START=' + (+START) + '; window.__ROOF = 1;' });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); } });
  let last = -1e9, lastStep = -1e9, shots = 0;
  for (;;) {
    const r = await page.evaluate(([maxd, last, lastStep]) => { const X = window.__px(), B = window.__bot; let n = 0;
      while (X.dist < maxd && n++ < 30000) { B.tick(); X.update(1 / 60);
        const P = X.PL; if (!P.air && P.y > 3.2 && X.dist - last > 70) { for (let k = 0; k < 36; k++) { B.tick(); X.update(1 / 60); } X.render(1 / 60); return { kind: 'roof', d: Math.round(X.dist), y: P.y }; }
        if (!P.air && P.y > 1.45 && P.y < 1.55 && X.dist - lastStep > 150) { for (let k = 0; k < 10; k++) { B.tick(); X.update(1 / 60); } X.render(1 / 60); return { kind: 'step', d: Math.round(X.dist), y: P.y }; } }
      return { kind: 'end', d: Math.round(X.dist), state: X.STATE }; }, [+MAXD, last, lastStep]);
    if (r.kind === 'end') { console.log(JSON.stringify(r)); break; }
    if (r.kind === 'roof') last = r.d; else lastStep = r.d;
    await page.screenshot({ path: path.join(OUT, r.kind + '_' + r.d + '.png') }); console.log(JSON.stringify(r));
    if (++shots >= +N) break;
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
