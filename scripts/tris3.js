// Unnamed-mesh breakdown for theme 0: group by top-level scene child (with tile deco near/far tagging).
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2] || 'build/dbg');
  await page.evaluate(() => { window.__px().idleWarm(60000); window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.PIXRUN.jump(300));
  await page.waitForTimeout(2000);
  const r = await page.evaluate(() => {
    const X = window.__px(); const by = {};
    const tri = (g) => { if (!g) return 0; const n = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0); return n / 3; };
    X.scene.children.forEach((top, i) => {
      top.traverse((o) => {
        if (!o.isMesh) return;
        let p = o, vis = true; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
        if (!vis) return;
        let k = top.userData.pk || top.name || ('top' + i + ':' + top.type);
        if (o.userData.pk) return; // named objects counted elsewhere
        let q = o; while (q && q !== top) { if (q.userData.pk) return; q = q.parent; }
        if (o.name) k += '/' + o.name;
        const inst = o.isInstancedMesh ? o.count : 1;
        if (!by[k]) by[k] = { n: 0, tris: 0, sh: 0 };
        by[k].n++; by[k].tris += tri(o.geometry) * inst; if (o.castShadow) by[k].sh += tri(o.geometry) * inst;
      });
    });
    return Object.entries(by).sort((a, b) => b[1].tris - a[1].tris).slice(0, 25).map(([k, v]) => k + ' x' + v.n + ' ' + Math.round(v.tris / 1000) + 'k sh ' + Math.round(v.sh / 1000) + 'k');
  });
  console.log(r.join('\n'));
  console.log('errors:', errors(logs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
