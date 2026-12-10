// close-ups of the hero in each pose (internal pixels, scaled x3 nearest for viewing)
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3], D0 = +(process.argv[4] || 300);
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const shot = async (name, w, h) => {
    const r = await page.evaluate(() => { const X = window.__px(), V = new X.THREE.Vector3(); X.RIG.root.getWorldPosition(V); V.y += 0.75; V.project(X.camera); return { sx: (V.x + 1) / 2 * X.W, sy: (1 - V.y) / 2 * X.H, W: X.W, H: X.H }; });
    const cw = w || 150, ch = h || 170, x = Math.max(0, Math.min(r.W - cw, r.sx - cw / 2)), y = Math.max(0, Math.min(r.H - ch, r.sy - ch * 0.55));
    await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x, y, width: cw, height: ch } }); console.log('shot', name);
  };
  await step(90); await shot('h_menu', 200, 260);
  await page.evaluate((D) => { window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(D); const X = window.__px(); X.resetSpawner(D + 300); X.SP.cursor = D + 300; }, D0);
  await step(100); await shot('h_run1'); await step(9); await shot('h_run2');
  await page.evaluate(() => window.__px().doAction('up')); await step(10); await shot('h_jump_up'); await step(16); await shot('h_jump_down');
  await step(40); await page.evaluate(() => window.__px().doAction('down')); await step(10); await shot('h_slide');
  await step(60); await page.evaluate(() => window.__px().neb.nebPad({ kind: 'gravvent', lane: 0 })); await step(45); await shot('h_glide');
  await step(90); await page.evaluate(() => window.__px().neb.nebPad({ kind: 'gravramp', lane: 0 })); await step(14); await shot('h_flip1'); await step(10); await shot('h_flip2');
  await step(120); await page.evaluate(() => window.__px().doAction('left')); await step(5); await shot('h_lane');
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
