// Exact per-draw attribution (renderBufferDirect): triangles and draws per object key, split shadow/main.
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2] || 'build/dbg');
  const d = +(process.argv[3] || 300);
  await page.evaluate(() => { window.__px().idleWarm(60000); window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  await page.evaluate((d) => window.PIXRUN.jump(d), d);
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const X = window.__px(), R = X.renderer, sm = R.shadowMap, o1 = sm.render, o2 = R.renderBufferDirect;
    let inSh = false; const acc = {};
    const keyOf = (o) => {
      let q = o; while (q) { if (q.userData && q.userData.pk) return q.userData.pk.replace(/:\d+$/, ':N'); q = q.parent; }
      const ti = X.TILES.findIndex((t) => t.deco === o || t.glow === o || t.road === o || t.ground === o || Object.values(t).includes(o));
      if (ti >= 0) { const t = X.TILES[ti]; for (const k in t) if (t[k] === o) return 'tile.' + k + (k === 'deco' || k === 'glow' ? (t.far ? '.far' : '.near') : ''); return 'tile.?'; }
      let top = o; while (top.parent && top.parent !== X.scene) top = top.parent;
      return (o.name || top.name || o.type) + (o.isInstancedMesh ? '[inst]' : '');
    };
    sm.render = function (...a) { inSh = true; o1.apply(sm, a); inSh = false; };
    R.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
      const n0 = R.info.render.triangles; o2.call(R, camera, scene, geometry, material, object, group);
      const k = (inSh ? 'SH ' : '') + keyOf(object); acc[k] = acc[k] || { d: 0, t: 0 }; acc[k].d++; acc[k].t += R.info.render.triangles - n0;
    };
    X.update(1 / 60); X.render(1 / 60);
    sm.render = o1; R.renderBufferDirect = o2;
    const rows = Object.entries(acc).sort((a, b) => b[1].t - a[1].t);
    const sum = (f) => rows.filter(([k]) => f(k)).reduce((s, [, v]) => [s[0] + v.d, s[1] + v.t], [0, 0]);
    return { main: sum((k) => !k.startsWith('SH ')), shadow: sum((k) => k.startsWith('SH ')), top: rows.slice(0, 26).map(([k, v]) => k.padEnd(26) + ' draws ' + String(v.d).padStart(3) + '  tris ' + Math.round(v.t / 100) / 10 + 'k') };
  });
  console.log('main [draws, tris]', JSON.stringify(r.main), ' shadow', JSON.stringify(r.shadow));
  console.log(r.top.join('\n'));
  console.log('errors:', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
