// Visual extents of every obstacle model vs its hitbox: node hitmeasure.js <root>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  const rows = await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start();
    const X = window.__px(), T = X.THREE, out = [];
    X.resetSpawner(X.dist + 400);
    const rc = new T.Raycaster(), kinds = Object.keys(X.OBK);
    for (const k of kinds) {
      const d = X.OBK[k]; let o;
      try { X.addObs(k, 0, X.dist + 60, 0); o = X.OBS[X.OBS.length - 1]; } catch (e) { out.push({ k, err: String(e).slice(0, 80) }); continue; }
      if (!o || !o.obj) { out.push({ k, err: 'no obj' }); continue; }
      o.obj.scale.x = 1; o.obj.rotation.y = 0; o.obj.updateMatrixWorld(true);
      const meshes = []; o.obj.traverse((m) => { if (m.isMesh && m.visible && m.geometry) meshes.push(m); });
      const box = new T.Box3(); for (const m of meshes) box.expandByObject(m);
      const cx = o.obj.position.x, cz = o.obj.position.z;
      const zs = [-0.3, 0, 0.3].map((f) => cz + f * (d.d || 1)), xs = [-0.7, -0.35, 0, 0.35, 0.7];
      let topMax = 0, topMid = 0, under = 99;
      for (const x of xs) for (const z of zs) {
        rc.set(new T.Vector3(cx + x, 8, z), new T.Vector3(0, -1, 0)); rc.far = 9;
        const h = rc.intersectObjects(meshes, false)[0]; if (h) { const y = h.point.y; topMax = Math.max(topMax, y); if (Math.abs(x) < 0.4) topMid = Math.max(topMid, y); }
        rc.set(new T.Vector3(cx + x, 0.05, z), new T.Vector3(0, 1, 0)); rc.far = 6;
        const u = rc.intersectObjects(meshes, false)[0]; if (u && Math.abs(x) < 0.4) under = Math.min(under, u.point.y);
      }
      out.push({ k, t: d.t, hw: d.hw, h0: d.h0 || 0, h1: d.h1, d: d.d, vHalfW: +Math.max(cx - box.min.x, box.max.x - cx).toFixed(2), vTop: +box.max.y.toFixed(2), rayTop: +topMax.toFixed(2), rayTopMid: +topMid.toFixed(2), under: under > 50 ? null : +under.toFixed(2), vDepth: +(box.max.z - box.min.z).toFixed(2) });
      X.poolPut(o.obj); X.OBS.pop();
    }
    return out;
  });
  console.table(rows);
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
