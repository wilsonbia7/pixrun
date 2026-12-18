// v15shot: run shots at given distances (node scripts/v15shot.js build/<ad> outPrefix startDist d1 d2 ...); god mode, the run steps forward
const { open } = require('./lib');
(async () => {
  const [root, pre, d0, ...ds] = process.argv.slice(2), INFO = process.env.INFO || '[dist|0, TUN.k.toFixed(2), themeAt(dist)]';
  const { page, logs, close } = await open(root, { dpr: 1, w: +process.env.VW || 390, h: +process.env.VH || 844 });
  await page.evaluate((d0) => { window.requestAnimationFrame = () => 0; window.__noLoop = true; const X = window.__px(); for (let i = 0; i < 20; i++) { X.update(1 / 60); X.render(1 / 60); } window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(+d0); for (let i = 0; i < 30; i++) X.update(1 / 60); }, d0);
  for (const d of ds) {
    await page.evaluate((i) => { window.__INFO = i; }, INFO); const info = await page.evaluate((d) => { const X = window.__px(); let g = 0; while (window.__ev('dist') < +d && g++ < 6000) X.update(1 / 60); for (let i = 0; i < 3; i++) X.render(1 / 60); return window.__ev(window.__INFO); }, d);
    await page.screenshot({ path: pre + '_' + d + '.png', timeout: 300000 }); console.log(d, JSON.stringify(info));
  }
  console.log(logs.filter((l) => /error/i.test(l)).join('\n'));
  await close();
})();
