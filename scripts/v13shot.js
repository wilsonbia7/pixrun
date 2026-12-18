// v13shot: the menu after JS steps run in the page (node scripts/v13shot.js build/<ad> out.png "expr" ...), e.g. "switchChar(17)" or "onButton('creOpen')"
const { open } = require('./lib');
(async () => {
  const [root, out, ...ex] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1, w: +process.env.VW || 390, h: +process.env.VH || 844 });
  await page.evaluate(async (ex) => {
    window.requestAnimationFrame = () => 0; window.__noLoop = true;
    const X = window.__px();
    for (let i = 0; i < 30; i++) { X.update(1 / 60); X.render(1 / 60); }
    for (const e of ex) { window.__ev(e); for (let i = 0; i < 20; i++) { X.update(1 / 60); X.render(1 / 60); } }
  }, ex);
  await page.screenshot({ path: out, timeout: 300000 });
  console.log(logs.filter((l) => /error/i.test(l)).join('\n'));
  await close();
})();
