// Find assets built lazily during a run (after prewarm) - each one is a potential frame hitch.
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2]);
  await page.evaluate(() => { window.__lazyOn = true; window.__lazy = []; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const seen = new Map();
  let last = 0;
  for (let chunk = 0; chunk < 60; chunk++) {
    const r = await sim(page, 600, 1 / 60, 20);
    const lz = await page.evaluate(() => { const a = window.__lazy.slice(); window.__lazy.length = 0; const R = window.__px().renderer; a.push('progs:' + R.info.programs.length, 'tex:' + R.info.memory.textures); return a; });
    for (const k of lz) if (!seen.has(k)) seen.set(k, Math.round(r.dist));
    if (r.state !== 'run') { console.log('state', r.state, 'at', r.dist); break; }
    if (r.dist > 8400) break;
    if (r.dist - last > 1000) { last = r.dist; console.log('dist', Math.round(r.dist)); }
  }
  console.log('--- lazily built after prewarm (' + seen.size + ') ---');
  for (const [k, d] of seen) if (!k.startsWith('pool:')) console.log(String(d).padStart(6), k);
  console.log('pool growth entries:', [...seen.keys()].filter((k) => k.startsWith('pool:')).length);
  const e = errors(logs); console.log('errors:', e.length); for (const l of e.slice(0, 10)) console.log(l.slice(0, 500));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
