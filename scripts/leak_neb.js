// Same stretch, many runs: geometry / scene / heap must plateau (bridge zone with forced collapses + crates + chains).
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { init: 'window.__colP = 1;' });
  const snap = () => page.evaluate(() => { if (window.gc) { window.gc(); window.gc(); } const X = window.__px(), R = X.renderer; let n = 0; X.scene.traverse(() => n++);
    const by = {}; for (const c of X.scene.children) { const k = c.userData.pk || ('np:' + (c.type || '?') + ':' + (c.name || '')); let m = 0; c.traverse(() => m++); by[k] = (by[k] || 0) + m; } window.__by = by; return { geo: R.info.memory.geometries, tex: R.info.memory.textures, prog: R.info.programs.length, nodes: n, obs: X.OBS.length, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; });
  for (let c = 0; c < 13; c++) {
    await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(6280); });
    const r = await sim(page, 420, 1 / 60, 30);          // ~7 s of play through the 1300-1400 boardwalk zone
    const s = await snap();
    await page.evaluate(() => { window.PIXRUN.god(false); window.PIXRUN.stumble(); window.PIXRUN.stumble(); });
    await sim(page, 200, 1 / 60, 50);
    const by = await page.evaluate(() => window.__by); if (c >= 8) { const prev = global.__prevBy || {}; const d = Object.entries(by).map(([k, v]) => [k, v - (prev[k] || 0)]).filter(([k, v]) => v !== 0 && global.__prevBy); console.log('  delta', JSON.stringify(d)); } global.__prevBy = by;
    console.log('cycle', c, 'dist', Math.round(r.dist), JSON.stringify(s), 'state', await page.evaluate(() => window.PIXRUN.state()));
  }
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
