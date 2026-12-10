// Triangle cost of each tile geometry (lit/glow parts) per theme & variant, and of jungle deco by category.
const { open } = require('./lib');
(async () => {
  const { page, close } = await open(process.argv[2]);
  const r = await page.evaluate(() => {
    const X = window.__px(), out = [];
    const tri = (g) => g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0;
    for (const k in X.GEO) if (k.startsWith('tile:')) { const t = X.GEO[k]; out.push(k + ' road ' + tri(t.road) + ' ground ' + tri(t.ground) + ' deco ' + tri(t.deco) + ' glow ' + tri(t.decoGlow)); }
    return out;
  });
  console.log(r.join('\n'));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
