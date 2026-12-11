// bot.js plus a snapshot of the road around the first real hit (encounter state, obstacles 90 m back / 25 m ahead): node scripts/botdump.js <build> <s0> <s1> <maxD>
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
    await page.evaluate(seedInit(seed) + 'window.__noLoop = true;');   // re-seed after the menu frames that ran before the bot took over: runs repeat exactly
    const self = await page.evaluate(() => {
      window.__noLoop = true; window.__ev("idleWarm = function () { for (let k = 0; k < 2 && IDLEQ.length; k++) { const f = IDLEQ.shift(); try { f(); } catch (e) { console.error(e); } } };"); window.__botInstall();   // the warm-up queue runs a fixed number of jobs per call, not a time budget: runs repeat exactly
      window.PIXRUN.god(true); window.PIXRUN.start(); if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); }
      const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60);
      const a = window.__bot.selfCheck(90, { 5: 'L', 30: 'U', 50: 'D', 70: 'R' });
      const oh = window.__onHit; window.__snap = null;
      window.__onHit = (hit, o) => { oh(hit, o); const P = X.PL; if (!window.__snap && !((P.inv || 0) > 0)) { const CR = window.__ev('CR'), TG = window.__ev('TG'), SP = window.__ev('SP');
        window.__snap = { d: X.dist, hit, o: [o.type, o.kind, o.lane, o.z1], cr: CR.on ? [CR.kind, CR.zA, CR.zB] : null, tg: TG.on ? [TG.zA, TG.zB] : null, sp: JSON.stringify(SP, (k, v) => (typeof v === 'object' && v && !Array.isArray(v) && k) ? undefined : v).slice(0, 600),
          obs: X.OBS.filter((q) => q.z2 > X.dist - 90 && q.z1 < X.dist + 25).map((q) => [q.type, q.kind || '', q.lane, +q.z1.toFixed(1), +q.z2.toFixed(1), q.pat || '', q.pz0 ? +q.pz0.toFixed(1) : null, q.src || '']).sort((a, b) => a[3] - b[3]) }; } };
      return a;
    });
    const t0 = Date.now();
    let st;
    for (;;) {
      st = await page.evaluate((maxD) => {
        const X = window.__px(), B = window.__bot;
        for (let i = 0; i < 1200 && X.dist < maxD; i++) { B.tick(); X.update(1 / 60); }
        return { d: X.dist, state: X.STATE };
      }, maxD);
      if (st.d >= maxD || st.state !== 'run') break;
    }
    const r = await page.evaluate(() => ({ hits: window.__bot.hits, stats: window.__bot.stats() }));
    const real = r.hits.filter((h) => !h.ghost && !(h.inv > 0) && !h.dash);
    console.log(`seed ${seed}: dist ${Math.round(st.d)} state ${st.state} in ${((Date.now() - t0) / 1000).toFixed(1)}s  hits ${real.length} (all ${r.hits.length})  ${JSON.stringify(r.stats)}  selfCheck ${JSON.stringify(self)}`);
    for (const h of real) console.log('   ', JSON.stringify(h));
    const sn = await page.evaluate(() => window.__snap); if (sn) { const o = sn.obs; delete sn.obs; console.log('SNAP', JSON.stringify(sn)); for (const q of o) console.log('  ', JSON.stringify(q)); }
    const errs = errors(logs); if (errs.length) console.log('   errors', errs.slice(0, 3));
    all.push(...real.map((h) => Object.assign({ seed }, h)));
    await close();
  }
  
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
