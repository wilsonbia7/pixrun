// v15bshot: the shadow twin's duel (node scripts/v15bshot.js build/<ad> out.png [startDist]); runs until the slicing duel opens
const { open } = require('./lib');
(async () => {
  const [root, out, d0] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1, w: +process.env.VW || 390, h: +process.env.VH || 844 });
  const info = await page.evaluate((d0) => {
    window.requestAnimationFrame = () => 0; window.__noLoop = true; const X = window.__px(), E = window.__ev;
    for (let i = 0; i < 20; i++) X.update(1 / 60);
    window.PIXRUN.god(true); window.PIXRUN.start(); window.PIXRUN.jump(+(d0 || 22850));
    let g = 0; while (!(E('FIN.ph') === 'win' && E('FIN.kind') === 'golge') && g++ < 9000) X.update(1 / 60);
    for (let i = 0; i < 25; i++) X.update(1 / 60);
    for (let i = 0; i < 3; i++) X.render(1 / 60);
    return E('[dist|0, CR.kind, FIN.ph, SLC.on, SLC.marks.length, g]'.replace('g]', g + ']'));
  }, d0);
  await page.screenshot({ path: out, timeout: 300000 }); console.log(JSON.stringify(info));
  console.log(logs.filter((l) => /error/i.test(l)).join('\n'));
  await close();
})();
