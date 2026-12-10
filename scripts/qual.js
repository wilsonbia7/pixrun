// Quality system checks: manual cycling via the pause chip, settings persistence, auto down/up logic, fps overlay.
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2] || 'build/dbg', { dpr: 3 });
  const st = () => page.evaluate(() => { const X = window.__px(); return { q: X.QUAL.idx, set: X.SAVE.quality, qAuto: X.SAVE.qAuto, GF: X.GF, gw: X.renderer.domElement.width, sh: X.sun.shadow.mapSize.x, bloom: X.QUAL.bloom, dof: X.QUAL.dof, sparse: X.QUAL.sparse, fpsOn: X.SAVE.fps }; });
  const res = [];
  // wait for idle warm-up to finish, then let the real (slow, SwiftShader) frame rate drive auto quality down
  await page.waitForFunction(() => window.__px().IDLEQ.length === 0, null, { timeout: 120000 });
  res.push(['after warm-up', await st()]);
  await page.waitForTimeout(16000);
  res.push(['after 16 s slow menu (auto should step down)', await st()]);
  // deterministic auto logic with injected fps values
  await page.evaluate(() => { const X = window.__px(); X.setQ(0, true); });
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 2; i++) { X.setFps(30); X.autoQ(); } });
  res.push(['inject 2 x 30fps from Q0 (expect Q1)', await st()]);
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 11; i++) { X.setFps(60); X.autoQ(); } });
  res.push(['11 x 60fps (expect still Q1)', await st()]);
  await page.evaluate(() => { const X = window.__px(); X.setFps(60); X.autoQ(); });
  res.push(['12th 60fps (expect Q0)', await st()]);
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 2; i++) { X.setFps(40); X.autoQ(); } });
  res.push(['2 x 40fps right after upgrade (expect Q1 + block)', await st()]);
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 40; i++) { X.setFps(60); X.autoQ(); } });
  res.push(['40 x 60fps while blocked (expect stay Q1)', await st()]);
  await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 3; i++) { X.setFps(52); X.autoQ(); } });
  res.push(['3 x 52fps (dead band, expect stay Q1)', await st()]);
  // manual cycling through the pause chip
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  await page.waitForTimeout(3000);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  for (let i = 0; i < 4; i++) {
    const hit = await page.evaluate(() => { const X = window.__px(); const W = X.W, H = X.H; const w = 188, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.26); X.tap(x + 30, y + 160); return X.SAVE.quality; });
    await page.waitForTimeout(700);
    res.push(['tap qual -> ' + hit, await st()]);
  }
  await page.evaluate(() => { const X = window.__px(); const W = X.W, H = X.H; const w = 188, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.26); X.tap(x + w - 14 - 13, y + 160); });
  await page.waitForTimeout(700);
  res.push(['tap fps', await st()]);
  await page.screenshot({ path: 'shots/v1/qual_pause.png' });
  const saved = await page.evaluate(() => localStorage.getItem(Object.keys(localStorage)[0]));
  for (const [k, v] of res) console.log(k.padEnd(58), JSON.stringify(v));
  console.log('saved:', saved);
  console.log('errors:', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
