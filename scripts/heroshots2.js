// hero poses from behind (game camera) and from the side (temporary close camera), the ground roll frame by frame
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3], D0 = +(process.argv[4] || 300);
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const side = () => page.evaluate(() => {
    const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V);
    const c = window.__sc || (window.__sc = new X.THREE.PerspectiveCamera(30, X.camera.aspect, 0.1, 200));
    c.aspect = X.camera.aspect; c.position.set(V.x + 5.2, V.y + 0.9, V.z + 0.05); c.lookAt(V.x, V.y + 0.75, V.z); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    const r = X.renderer; r.setRenderTarget(null); r.render(X.scene, c);
    window.__restore = () => {}; window.__proj = c;
  });
  const shot = async (name, w, h, sideView) => {
    if (sideView) { await side(); await page.evaluate(() => { window.__projOn = true; }); }
    const r = await page.evaluate(() => { const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V); V.y += 0.7; V.project(window.__projOn ? window.__proj : X.camera); return { sx: (V.x + 1) / 2 * X.W, sy: (1 - V.y) / 2 * X.H, W: X.W, H: X.H }; });
    if (sideView) { w = r.W; h = Math.round(r.H * 0.5); }
    const cw = w || 150, ch = h || 170, x = Math.max(0, Math.min(r.W - cw, r.sx - cw / 2)), y = Math.max(0, Math.min(r.H - ch, r.sy - ch * 0.5));
    await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x, y, width: cw, height: ch } });
    if (sideView) await page.evaluate(() => { window.__projOn = false; });
  };
  await step(90); await shot('m_menu', 200, 260); await shot('m_menu_side', 0, 0, true);
  await page.evaluate((D) => { window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(D); const X = window.__px(); X.resetSpawner(D + 300); X.SP.cursor = D + 300; }, D0);
  await step(100); await shot('r_run1'); await shot('r_run1_side', 0, 0, true); await step(5); await shot('r_run2'); await shot('r_run2_side', 0, 0, true); await step(5); await shot('r_run3_side', 0, 0, true);
  await page.evaluate(() => window.__px().doAction('up')); await step(10); await shot('j_up'); await shot('j_up_side', 0, 0, true); await step(18); await shot('j_down_side', 0, 0, true);
  await step(40);
  await page.evaluate(() => window.__px().doAction('down'));
  let fr = 0;
  for (const f of [3, 7, 11, 15, 19, 24, 30, 36, 42]) { await step(f - fr); fr = f; if (f === 11 || f === 24) await shot('roll_' + f); await shot('roll_' + String(f).padStart(2, '0') + '_side', 0, 0, true); }
  await step(40); await page.evaluate(() => window.__px().neb.nebPad({ kind: 'gravvent', lane: 0 })); await step(45); await shot('g_glide'); await shot('g_glide_side', 0, 0, true);
  await step(90); await page.evaluate(() => window.__px().neb.nebPad({ kind: 'gravramp', lane: 0 })); await step(14); await shot('f_flip1_side', 0, 0, true); await step(10); await shot('f_flip2_side', 0, 0, true);
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
