// every page the menu opens, and the tabs inside it, as screenshots: node scripts/menucrawl.js build/<name> <outdir> [dpr] [part of parts, e.g. 0/3: run the parts side by side]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, dpr, pt] = process.argv.slice(2), [part, parts] = (pt || '0/1').split('/').map(Number);
  require('fs').mkdirSync(OUT, { recursive: true });
  const boot = async () => {
    const o = await open(root, { dpr: +(dpr || 2) });
    await o.page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; });
    return o;
  };
  const step = (page, n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ids = (page) => page.evaluate(() => JSON.parse(window.__ev('JSON.stringify(BTNS.map((b) => b.id))')));
  let o = await boot(); await step(o.page, 40);
  await o.page.screenshot({ path: path.join(OUT, '00_menu.png') });
  const top = [...new Set(await ids(o.page))].filter((id) => /Open$|^st|^pl|^go/.test(id) || true);
  console.log('menu buttons', top.join(' '));
  await o.close();
  const skip = /^(music|sfx|vib|qual|fps|fpscap|lit|testrev|play|start|go)$/;
  let n = 0;
  for (const [i, id] of top.entries()) {
    if (skip.test(id) || i % parts !== part) continue;
    o = await boot(); await step(o.page, 30);
    await o.page.evaluate((id) => window.__ev(`onButton(${JSON.stringify(id)})`), id); await step(o.page, 25);
    if ((await o.page.evaluate(() => window.__ev('STATE'))) === 'run') { await o.close(); continue; }
    await o.page.screenshot({ path: path.join(OUT, `${String(++n).padStart(2, '0')}_${id}.png`) });
    const inner = [...new Set(await ids(o.page))].filter((x) => /Tab\d|Next$|Sel0$|Slot0$|Edit$|Tree$|Open$/.test(x) && x !== id).slice(0, 8);
    for (const x of inner) {
      await o.page.evaluate((x) => window.__ev(`onButton(${JSON.stringify(x)})`), x); await step(o.page, 20);
      await o.page.screenshot({ path: path.join(OUT, `${String(n).padStart(2, '0')}_${id}__${x}.png`) });
    }
    const e = errors(o.logs); if (e.length) console.log(id, 'errors', JSON.stringify(e.slice(0, 2)));
    await o.close();
  }
  console.log('pages', n);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
