// pin one roadside event: spawn it, approach to <rel>, print where its objects project, save the frame
// node evpin.js <root> <out.png> <evIndex> <dist> <rel>
const { open } = require('./lib');
(async () => {
  const [root, out, idx, d0, rel] = process.argv.slice(2);
  const { page, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const r = await page.evaluate(([idx, d0, rel]) => {
    const X = window.__px(), E = X.ev; window.PIXRUN.jump(d0); X.resetSpawner(d0 + 20); for (let k = 0; k < 30; k++) X.update(1 / 60);
    let t = 0; while (t++ < 20) { E.resetEvents(); E.EV_LIST[idx].f(); if (E.ROADEV.length) break; for (let k = 0; k < 40; k++) X.update(1 / 60); }
    const ev = E.ROADEV[0]; let g = 0; while (ev.z - X.dist > rel && g++ < 900) X.update(1 / 60);
    X.render(1 / 60);
    const pts = ev.objs.map((o) => { o.updateMatrixWorld(true); const v = new X.THREE.Vector3(); o.getWorldPosition(v); const w = v.toArray().map((a) => +a.toFixed(1)); v.project(X.camera); return { w, vis: o.visible, sc: +o.scale.x.toFixed(2), ndc: [+v.x.toFixed(2), +v.y.toFixed(2)] }; });
    return { side: ev.side, rel: +(ev.z - X.dist).toFixed(1), y: +X.PL.y.toFixed(2), pts };
  }, [+idx, +d0, +rel]);
  console.log(JSON.stringify(r));
  await page.screenshot({ path: out }); await close();
})();
