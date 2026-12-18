// menushot: the menu, and optionally a page opened by a button id (node scripts/menushot.js build/<ad> out.png [buttonId ...])
const { open } = require('./lib');
(async () => {
  const [root, out, ...ids] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(async (ids) => {
    window.requestAnimationFrame = () => 0; window.__noLoop = true;
    const X = window.__px();
    for (let i = 0; i < 30; i++) { X.update(1 / 60); X.render(1 / 60); }
    for (const id of ids) { window.__ev(`onButton(${JSON.stringify(id)})`); for (let i = 0; i < 20; i++) { X.update(1 / 60); X.render(1 / 60); } }
  }, ids);
  await page.screenshot({ path: out, timeout: 300000 });
  console.log(logs.filter((l) => /error/.test(l)).join('\n'));
  await close();
})();
