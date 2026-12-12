// Coins around obstacles, before / after the tidy pass: node coinshot.js <root> <outdir> <seed> [d1,d2,...]
// Without a list it looks for moments (and shoots them at once; ARC=1: jump obstacles whose lane has arc coins) where a jump obstacle or a train front has running-height coins in its lane ~16-20 m
// ahead and prints their distances; with a list it shoots exactly there (give the same list to both builds: the course is the same).
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
(async () => {
  const [root, OUT, seedS, listS] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const seed = +(seedS || 1), list = listS ? listS.split(',').map(Number) : null;
  const { page, logs, close } = await open(root, { init: seedInit(seed) + (process.env.ARC ? 'window.__ARC = 1;' : ''), dpr: +(process.env.DPR || 1) });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60); });
  const found = [];
  const targets = list ? list.slice() : null, maxD = list ? Math.max(...list) + 1 : +(process.env.MAXD || 6000);
  for (;;) {
    const r = await page.evaluate(([targets, maxD, want]) => {
      const X = window.__px(), B = window.__bot;
      for (let i = 0; i < 600 && X.dist < maxD; i++) {
        B.tick(); X.update(1 / 60);
        if (targets) { if (targets.length && X.dist >= targets[0]) return { shoot: targets[0] }; continue; }
        if (X.dist < 300 || X.dist < (window.__lastF || 0) + 250) continue;
        for (const o of X.OBS) {
          if (o.gone || (o.base || 0) > 0) continue;
          const a = o.z1 - X.dist; if (a < 17 || a > 17.6) continue;
          const jump = o.type === 'low' || o.type === 'pit' || (o.type === 'small' && o.kind !== 'crate' && o.kind !== 'corecrate'), wall = o.type === 'block' || o.type === 'wall';
          if (!jump && !wall) continue;
          const cs = X.COINS.filter((c) => !c.taken && c.lane === o.lane && c.z > o.z1 - 12 && c.z < o.z2 + 12 && c.y < 3);
          if (cs.filter((c) => (window.__ARC ? c.y > 1.2 && c.y < 3 : c.y < 0.95)).length >= 2) { window.__lastF = X.dist; return { found: +X.dist.toFixed(1), kind: o.kind, type: o.type, lane: o.lane, coins: cs.map((c) => [+(c.z - o.z1).toFixed(1), +c.y.toFixed(2)]) }; }
        }
      }
      return { d: X.dist, state: X.STATE };
    }, [targets, maxD, null]);
    if (r.found) {
      found.push(r); console.log(JSON.stringify(r));
      await page.evaluate(() => { const X = window.__px(); X.render(1 / 60); X.render(1 / 60); });
      await page.screenshot({ path: path.join(OUT, 'f_' + Math.round(r.found) + '_' + (r.kind || r.type) + '.png') });
      if (found.length >= +(process.env.N || 6)) break; continue;
    }
    if (r.shoot != null) {
      await page.evaluate(() => { const X = window.__px(); X.render(1 / 60); X.render(1 / 60); });
      await page.screenshot({ path: path.join(OUT, 'c_' + Math.round(r.shoot) + '.png') });
      const info = await page.evaluate(() => { const X = window.__px(); return X.COINS.filter((c) => !c.taken && c.z > X.dist && c.z < X.dist + 45).map((c) => [c.lane, +(c.z - X.dist).toFixed(1), +c.y.toFixed(2)]); });
      console.log('shot', r.shoot, JSON.stringify(info));
      targets.shift(); if (!targets.length) break; continue;
    }
    if (r.d >= maxD || r.state !== 'run') break;
  }
  if (!list) console.log('LIST ' + found.map((f) => f.found).join(','));
  const e = errors(logs); if (e.length) console.log('errors', e.slice(0, 3));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
