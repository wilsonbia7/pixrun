// Vertex/byte size of each cached tile geometry. Usage: node tilemem.js <root>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, init: 'window.__noLoop = true;' });
  const r = await page.evaluate(() => {
    const X = window.__px(), out = [];
    for (let th = 0; th < 3; th++) for (let v = 0; v < 4; v++) X.buildTile && (void 0);
    const G = X.GEO, keys = G instanceof Map ? [...G.keys()] : Object.keys(G);
    const bytes = (g) => { if (!g || !g.attributes) return [0, 0]; let b = 0; for (const k in g.attributes) b += g.attributes[k].array.byteLength; if (g.index) b += g.index.array.byteLength; return [g.attributes.position.count, b]; };
    for (const k of keys) { if (!k.startsWith('tile:')) continue; const t = G instanceof Map ? G.get(k) : G[k]; const row = { k }; let tot = 0; for (const p of ['road', 'ground', 'deco', 'decoFar', 'decoGlow', 'decoGlowFar']) { const [n, b] = bytes(t[p]); row[p] = n; tot += b; } row.MB = +(tot / 1048576).toFixed(2); out.push(row); }
    return { type: G instanceof Map ? 'map' : typeof G, n: keys.length, out };
  });
  console.log(r.type, r.n); for (const o of r.out) console.log(JSON.stringify(o));
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
