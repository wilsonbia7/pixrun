// Triangles per MB method inside buildTile(th, v) — where the decoration budget goes.
const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2]);
  const th = +(process.argv[3] || 0);
  const r = await page.evaluate((th) => {
    const X = window.__px(), P = X.MB.prototype, acc = {}, orig = {};
    const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
    for (const name of ['box', 'cyl', 'cone', 'sph', 'ico', 'rock', 'geo', 'glow', 'tcyl', 'oct', 'gbox', 'gsph']) {
      if (!P[name]) continue;
      orig[name] = P[name];
      P[name] = function (...a) {
        const nL = this.L.length, nG = this.Gl.length;
        const res = orig[name].apply(this, a);
        let t = 0; for (let i = nL; i < this.L.length; i++) t += tri(this.L[i]); for (let i = nG; i < this.Gl.length; i++) t += tri(this.Gl[i]);
        const key = name + (name === 'sph' || name === 'gsph' ? (a[4] < 0.1 ? '<0.1' : a[4] < 0.3 ? '<0.3' : '>=0.3') : '');
        acc[key] = acc[key] || { n: 0, t: 0 }; acc[key].n++; acc[key].t += t;
        return res;
      };
    }
    X.buildTile(th, 0);
    for (const k in orig) P[k] = orig[k];
    return Object.entries(acc).sort((a, b) => b[1].t - a[1].t).map(([k, v]) => k.padEnd(10) + ' calls ' + String(v.n).padStart(4) + '  tris ' + v.t);
  }, th);
  console.log(r.join('\n'));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
