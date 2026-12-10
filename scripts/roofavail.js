// how much of the run has a roof to stand on: census of every block spawned (god mode run), coverage per world
const { open } = require('./lib');
(async () => {
  const [root, MAXD] = process.argv.slice(2);
  const { page, close } = await open(root, { dpr: 1 });
  const r = await page.evaluate((maxd) => {
    window.__noLoop = true; window.PIXRUN.god(true); window.PIXRUN.start();
    const X = window.__px(), seen = new Set(), iv = [], st = [];
    while (X.dist < maxd) { for (let i = 0; i < 6; i++) X.update(1 / 60);
      for (const o of X.OBS) if (!seen.has(o) && (o.type === 'block' || o.type === 'moving')) { seen.add(o); (o.h > 2.5 ? iv : st).push([o.z1, o.z2, o.lane]); } }
    const cov = (L, w0, w1) => { const a = new Uint8Array(Math.ceil(w1 - w0)); for (const [z1, z2] of L) for (let z = Math.max(w0, Math.floor(z1)); z < Math.min(w1, z2); z++) a[z - w0] = 1; return a.reduce((s, v) => s + v, 0) / a.length; };
    const out = []; for (let w = 0; w < maxd; w += 500) out.push([w, +cov(iv, w, Math.min(maxd, w + 500)).toFixed(2), +cov(st, w, Math.min(maxd, w + 500)).toFixed(2)]);
    return { all: +cov(iv, 0, maxd).toFixed(3), steps: +cov(st, 0, maxd).toFixed(3), blocks: iv.length, per500: out };
  }, +MAXD);
  console.log(JSON.stringify(r));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
