// Fairness bot runner: node bot.js <root> <seedFrom> <seedTo> <maxDist>
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
(async () => {
  const root = process.argv[2] || 'build/dbg', s0 = +(process.argv[3] || 1), s1 = +(process.argv[4] || s0), maxD = +(process.argv[5] || 8000);
  const all = [];
  for (let seed = s0; seed <= s1; seed++) {
    const { page, logs, close } = await open(root, { init: seedInit(seed) + (process.env.COLP ? `window.__colP = ${+process.env.COLP};` : '') + (process.env.START ? `window.__START = ${+process.env.START};` : '') + (process.env.ROOF ? 'window.__ROOF = 1;' : '') });
    await page.evaluate(CORE);
    const self = await page.evaluate(() => {
      window.__noLoop = true; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); }
      const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60);
      const a = window.__bot.selfCheck(90, { 5: 'L', 30: 'U', 50: 'D', 70: 'R' });
      return a;
    });
    const t0 = Date.now();
    let st;
    for (;;) {
      st = await page.evaluate((maxD) => {
        const X = window.__px(), B = window.__bot;
        for (let i = 0; i < 1200 && X.dist < maxD; i++) { B.tick(); X.update(1 / 60); if (i % 60 === 0) { const CR = window.__ev("CR"), TG = window.__ev("TG"); window.__enc = window.__enc || {}; if (CR.on) window.__enc[CR.kind + "@" + Math.round(CR.zA)] = 1; if (TG.on) window.__enc["tepegoz@" + Math.round(TG.zA)] = 1; } }
        return { d: X.dist, state: X.STATE };
      }, maxD);
      if (st.d >= maxD || st.state !== 'run') break;
    }
    const r = await page.evaluate(() => ({ hits: window.__bot.hits, stats: window.__bot.stats() }));
    const real = r.hits.filter((h) => !h.ghost && !(h.inv > 0) && !h.dash);
    console.log("enc", JSON.stringify(Object.keys(await page.evaluate(() => window.__enc || {})))); console.log("hitsAll", JSON.stringify(r.hits.map((h) => [h.kind, h.type, h.d, h.inv, h.ghost, h.dash]))); console.log(`seed ${seed}: dist ${Math.round(st.d)} state ${st.state} in ${((Date.now() - t0) / 1000).toFixed(1)}s  hits ${real.length} (all ${r.hits.length})  ${JSON.stringify(r.stats)}  selfCheck ${JSON.stringify(self)}`);
    for (const h of real) console.log('   ', JSON.stringify(h));
    const errs = errors(logs); if (errs.length) console.log('   errors', errs.slice(0, 3));
    all.push(...real.map((h) => Object.assign({ seed }, h)));
    await close();
  }
  fs.writeFileSync(path.join(__dirname, '..', 'shots', 'bot_hits_' + s0 + '_' + s1 + '.json'), JSON.stringify(all, null, 1));
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
