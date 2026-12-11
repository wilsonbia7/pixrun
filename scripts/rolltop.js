// per-frame visual top of the hero through a roll / slide (forced form), to keep it under the high bars
const { open, errors } = require('./lib');
(async () => {
  const [root, forms] = process.argv.slice(2);
  const { page, logs } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (code) => page.evaluate((c) => window.__ev(c), code);
  const top = () => page.evaluate(() => {
    const X = window.__px(), T = X.THREE, b = new T.Box3(); let who = ''; const nm = new Map(); for (const k in X.RIG) if (X.RIG[k] && X.RIG[k].isObject3D) nm.set(X.RIG[k], k); const nameOf = (m) => { let p = m; while (p) { if (nm.has(p)) return nm.get(p); p = p.parent; } return '?'; };
    X.RIG.root.updateMatrixWorld(true); let best = -9;
    X.RIG.root.traverse((m) => { if (m.isMesh && m.geometry && m !== X.RIG.shield) { let v = true, p = m; while (p) { if (!p.visible) v = false; p = p.parent; } if (v) { const P = m.geometry.attributes.position, q = new T.Vector3(); for (let i = 0; i < P.count; i += 2) { q.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (q.y > best) { best = q.y; who = nameOf(m); } } } } });
    return [+(best - X.PL.y).toFixed(2), who];
  });
  await ev(`PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(300); resetSpawner(dist + 2000); SP.cursor = dist + 2000; for (const o of OBS) o.gone = true;`);
  await step(120);
  const has = await ev(`typeof AV !== 'undefined'`);
  for (const v of (forms || '0').split(',')) {
    await ev(`PL.roll = 0; PL.flip = 0; PL.sideT = -1;` + (has ? `MV.laneT = 9; MV.pickT = 9; MV.fxT = 9; MV.fxNext = 99;` : '') + `clearPU();`); await step(50);
    await ev((has ? `AV.roll.q = [${v}];` : '') + `doAction('down');`);
    const row = [];
    for (let f = 0; f < 46; f += 3) { await step(3); const t = await top(); row.push(f + ':' + t[0] + (t[0] > 1.1 ? '(' + t[1] + ')' : '')); }
    console.log('form', v, row.join(' '));
  }
  console.log('errors', JSON.stringify(errors(logs)));
  process.exit(0);
})();
