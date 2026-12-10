// Triangles per MB method inside buildTile(th, v), split by builder instance (near m / far mf).
const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2]);
  const th = +(process.argv[3] || 0);
  const r = await page.evaluate((th) => {
    const X = window.__px(), P = X.MB.prototype, acc = {}, orig = {}, ids = new Map();
    const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
    const names = Object.getOwnPropertyNames(P).filter((n) => n !== 'constructor' && n !== 'done' && typeof P[n] === 'function');
    let depth = 0;
    for (const name of names) {
      orig[name] = P[name];
      P[name] = function (...a) {
        if (!ids.has(this)) ids.set(this, ids.size === 0 ? 'near' : ids.size === 1 ? 'far' : 'mb' + ids.size);
        const nL = this.L.length, nG = this.Gl.length;
        depth++; const res = orig[name].apply(this, a); depth--;
        if (depth > 0) return res; // count only outermost calls
        let t = 0; for (let i = nL; i < this.L.length; i++) t += tri(this.L[i]); for (let i = nG; i < this.Gl.length; i++) t += tri(this.Gl[i]);
        const key = ids.get(this) + ':' + name;
        acc[key] = acc[key] || { n: 0, t: 0 }; acc[key].n++; acc[key].t += t;
        return res;
      };
    }
    const out = X.buildTile(th, 0);
    for (const k in orig) P[k] = orig[k];
    const tot = { near: (out.deco ? tri(out.deco) : 0) + (out.decoGlow ? tri(out.decoGlow) : 0), far: (out.decoFar ? tri(out.decoFar) : 0) + (out.decoGlowFar ? tri(out.decoGlowFar) : 0), base: out.base ? tri(out.base) : -1 };
    return { keys: Object.keys(out), tot, rows: Object.entries(acc).sort((a, b) => b[1].t - a[1].t).slice(0, 30).map(([k, v]) => k.padEnd(16) + ' calls ' + String(v.n).padStart(4) + '  tris ' + v.t) };
  }, th);
  console.log(JSON.stringify(r.tot), r.keys.join(','));
  console.log(r.rows.join('\n'));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
