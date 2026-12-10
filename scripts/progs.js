// Which shader programs / textures get created after prewarm, and where.
const { open, sim, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2]);
  await page.evaluate(() => {
    window.__px().idleWarm(60000);
    const R = window.__px().renderer;
    window.__progs0 = new Set(R.info.programs.map((p) => p.cacheKey));
    window.__lazyOn = true; window.__lazy = [];
    window.PIXRUN.god(true); window.PIXRUN.start();
    // texture creation tracer
    window.__texNew = [];
    const proto = THREE.Texture.prototype, orig = proto.onUpdate;
  });
  const out = [];
  for (let chunk = 0; chunk < 60; chunk++) {
    const r = await sim(page, 600, 1 / 60, 20);
    const np = await page.evaluate(() => {
      const R = window.__px().renderer, res = [];
      for (const p of R.info.programs) if (!window.__progs0.has(p.cacheKey)) { window.__progs0.add(p.cacheKey); res.push(p.name + ' | ' + p.cacheKey.replace(/\s+/g, ' ').slice(0, 260)); }
      for (const k of (window.__lazy || []).splice(0)) if (k.startsWith('geo:')) res.push('LAZYGEO ' + k);
      res.push('#tex ' + R.info.memory.textures);
      return res;
    });
    for (const p of np) out.push(Math.round(r.dist) + ' ' + p);
    if (r.state !== 'run' || r.dist > 8400) break;
  }
  console.log(out.join('\n'));
  const e = errors(logs); console.log('errors:', e.length);
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
