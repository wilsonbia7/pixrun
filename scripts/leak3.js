// Same stretch, many runs: geometry / scene / heap must plateau (bridge zone with forced collapses + crates + chains).
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { init: 'window.__colP = 1;' });
  const snap = () => page.evaluate(() => { const X = window.__px(), R = X.renderer; let n = 0; X.scene.traverse(() => n++);
    return { geo: R.info.memory.geometries, tex: R.info.memory.textures, prog: R.info.programs.length, nodes: n, obs: X.OBS.length, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; });
  for (let c = 0; c < 7; c++) {
    await page.evaluate(() => { window.__lazyOn = true; window.__lazy = []; window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(1240); });
    const r = await sim(page, 420, 1 / 60, 30);          // ~7 s of play through the 1300-1400 boardwalk zone
    const s = await snap();
    await page.evaluate(() => { window.PIXRUN.god(false); window.PIXRUN.stumble(); window.PIXRUN.stumble(); });
    await sim(page, 200, 1 / 60, 50);
    const lz = await page.evaluate(() => { const a = window.__lazy.slice(); window.__lazy.length = 0; return a; }); const cnt = {}; for (const k of lz) cnt[k] = (cnt[k] || 0) + 1; console.log('  new:', Object.entries(cnt).map(([k, v]) => k + (v > 1 ? 'x' + v : '')).join(' ')); console.log('cycle', c, 'dist', Math.round(r.dist), JSON.stringify(s), 'state', await page.evaluate(() => window.PIXRUN.state()));
  }
  console.log('errors', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
