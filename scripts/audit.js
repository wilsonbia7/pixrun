// World audit: drive the bot through a stretch, record every obstacle, coin and prop once, plus the hero's height each frame.
// node audit.js <root> <start> <end> <out.json>
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  const [root, START, END, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1, init: 'window.__START=' + (+START) + ';' });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); }
    window.__A = { obs: [], coins: [], props: [], ys: [], seen: new WeakSet() }; });
  let d = +START;
  while (d < +END) {
    d = await page.evaluate((lim) => {
      const X = window.__px(), B = window.__bot, A = window.__A; let n = 0;
      while (X.dist < lim && n++ < 3000) {
        B.tick(); X.update(1 / 60);
        for (const o of X.OBS) if (!A.seen.has(o)) { A.seen.add(o); A.obs.push({ k: o.kind || o.type, t: o.type, l: o.lane, z1: +o.z1.toFixed(2), z2: +o.z2.toFixed(2), h: o.h, h0: o.h0, h1: o.h1, hw: o.hw, th: o.theme, plat: !!o.plat }); }
        for (const c of X.COINS) if (!A.seen.has(c)) { A.seen.add(c); A.coins.push([c.lane, +c.z.toFixed(2), +c.y.toFixed(2), c.mag > 0 ? 1 : 0]); }
        for (const p of X.PROPS) if (!A.seen.has(p)) { A.seen.add(p); A.props.push([p.n, +(p.obj ? p.obj.position.x : p.x || 0).toFixed(2), +p.z.toFixed(1)]); }
        if ((n & 7) === 0) A.ys.push([+X.dist.toFixed(1), +X.PL.y.toFixed(2), X.curTheme]);
      }
      return X.dist;
    }, Math.min(+END, d + 400));
  }
  const A = await page.evaluate(() => { const A = window.__A; return { obs: A.obs, coins: A.coins, props: A.props, ys: A.ys, hits: window.__bot.hits }; });
  fs.writeFileSync(OUT, JSON.stringify(A));
  console.log('obs', A.obs.length, 'coins', A.coins.length, 'props', A.props.length, 'errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
