// bot plays through the forest with god mode; records every trap kind it met, Tepegöz chase spans, and hits per kind
const { open } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
(async () => {
  const [root, seed, maxD] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const { page, logs, close } = await open(root, { init: seedInit(seed) });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60); window.__seen = {}; window.__tg = []; });
  let st;
  for (;;) {
    st = await page.evaluate((maxD) => {
      const X = window.__px(), B = window.__bot, T = X.trap.TG;
      for (let i = 0; i < 1200 && X.dist < maxD; i++) {
        B.tick(); X.update(1 / 60);
        if (i % 20 === 0) for (const o of X.OBS) if (!o.__c && o.z1 < X.dist) { o.__c = 1; window.__seen[o.kind] = (window.__seen[o.kind] || 0) + 1; }
        if (T.on && (!window.__tg.length || window.__tg[window.__tg.length - 1].zA !== T.zA)) window.__tg.push({ zA: Math.round(T.zA), zB: Math.round(T.zB), side: T.side });
      }
      return { d: X.dist, state: X.STATE };
    }, maxD);
    if (st.d >= maxD || st.state !== 'run') break;
  }
  const r = await page.evaluate(() => ({ seen: window.__seen, tg: window.__tg, hits: window.__bot.hits.map((h) => h.kind + (h.ghost || h.inv > 0 || h.dash ? '(pu)' : '')) }));
  console.log('seed', seed, 'dist', Math.round(st.d), st.state, JSON.stringify(r));
  console.log(logs.filter((l) => l.includes('pageerror')).join('\n'));
  await close();
})();
