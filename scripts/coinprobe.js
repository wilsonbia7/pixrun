// Coin reachability probe: node coinprobe.js <root> <seed> <maxDist> [out.json]
// The fairness bot runs the course (god mode, so nothing ends the run); every coin is checked once, when it first comes
// within LEAD metres: the bot's own planner (the game's physics and collisions) searches for a plan that passes through
// the coin's pickup box without a death or a stumble and is still alive half a second later. A coin with no such plan
// is one the player cannot take fairly (inside an obstacle, on the nose of a train, in a pit, under a barrier's top...).
// Coins high in the air for the flights (y > 5), coins that appear late (dash / flight trails) and coins seen while the
// magnet or the doves are on are skipped. GRID=6 NODROP=1 is the comfort check: actions only every 0.1 s, no slam-down from the air. Each coin carries the functions that placed it (stack of addCoin's callers).
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
const TAG = `(() => { const _ac = addCoin; addCoin = function (lane, z, y) { const n = COINS.length; _ac(lane, z, y); if (COINS.length > n) COINS[COINS.length - 1].src = new Error().stack.split('\\n').slice(2, 6).map((l) => (l.match(/at (\\S+)/) || [])[1]).filter(Boolean).join('<'); }; })()`;
(async () => {
  const root = process.argv[2] || 'build/v9', seed = +(process.argv[3] || 1), maxD = +(process.argv[4] || 6000), out = process.argv[5];
  const { page, logs, close } = await open(root, { init: seedInit(seed) + (process.env.START ? `window.__START = ${+process.env.START};` : '') + (process.env.GRID ? `window.__GRID = ${+process.env.GRID};` : '') + (process.env.NODROP ? 'window.__NODROP = 1;' : '') + (process.env.LEAD ? `window.__LEAD = ${+process.env.LEAD};` : '') });
  await page.evaluate(CORE);
  await page.evaluate((TAG) => {
    window.__ev(TAG);
    window.__noLoop = true; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start();
    if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); }
    const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60);
    const B = window.__bot, seen = new WeakSet(), LEAD = +(window.__LEAD || 28);
    window.__CP = { n: 0, ok: 0, skip: { late: 0, air: 0, pu: 0 }, fails: [], ms: 0 };
    window.__cpTick = () => {
      const C = window.__CP;
      for (const c of X.COINS) {
        if (c.taken || seen.has(c)) continue;
        const dz = c.z - X.dist; if (dz > LEAD) continue;
        seen.add(c);
        if (dz < 12) { C.skip.late++; continue; }
        if (c.y > 5) { C.skip.air++; continue; }
        if ((X.ACTIVE.magnet || 0) > 0 || (X.ACTIVE.jetpack || 0) > 0) { C.skip.pu++; continue; }
        const s = B.snap(), obs = B.snapObs(s), t0 = performance.now();
        const H = Math.min(200, Math.ceil(((dz + 1.3) / Math.max(10, s.speed) + 0.5) * 60));
        const r = B.search(s, obs, false, null, H, { z: c.z, x: X.laneX(c.lane), y: c.y, grid: +(window.__GRID || 2), noDrop: !!window.__NODROP });
        C.ms += performance.now() - t0; C.n++;
        if (r.plan) { C.ok++; continue; }
        const near = X.OBS.filter((o) => !o.gone && Math.abs(o.lane - c.lane) <= 1 && o.z2 > c.z - 9 && o.z1 < c.z + 9)
          .map((o) => ({ k: o.kind, t: o.type, l: o.lane - c.lane, a: +(o.z1 - c.z).toFixed(2), b: +(o.z2 - c.z).toFixed(2), h: +(o.h ?? o.h1 ?? 0).toFixed(2), h0: o.h0 ? +o.h0.toFixed(2) : undefined, base: o.base || undefined, v: o.v || undefined }))
          .sort((p, q) => Math.abs(p.l) - Math.abs(q.l) || Math.abs(p.a) - Math.abs(q.a)).slice(0, 6);
        C.fails.push({ z: +c.z.toFixed(1), lane: c.lane, y: +c.y.toFixed(2), th: X.themeAt(c.z), src: c.src || '?', speed: +s.speed.toFixed(1), pl: { lane: s.lane, y: +s.y.toFixed(2), air: s.air }, near });
      }
    };
  }, TAG);
  const t0 = Date.now(); let st;
  for (;;) {
    st = await page.evaluate((maxD) => {
      const X = window.__px(), B = window.__bot;
      for (let i = 0; i < 600 && X.dist < maxD; i++) { B.tick(); window.__cpTick(); X.update(1 / 60); }
      return { d: X.dist, state: X.STATE };
    }, maxD);
    if (st.d >= maxD || st.state !== 'run') break;
  }
  const C = await page.evaluate(() => window.__CP);
  const bySrc = {}; for (const f of C.fails) { const k = f.src.split('<').slice(0, 2).join('<'); bySrc[k] = (bySrc[k] || 0) + 1; }
  console.log(`seed ${seed}: dist ${Math.round(st.d)} ${st.state} in ${((Date.now() - t0) / 1000).toFixed(0)}s  coins checked ${C.n}, unreachable ${C.fails.length} (${(100 * C.fails.length / Math.max(1, C.n)).toFixed(2)} %), skipped ${JSON.stringify(C.skip)}, search ${Math.round(C.ms / Math.max(1, C.n))} ms/coin`);
  console.log('  by source', JSON.stringify(bySrc));
  const errs = errors(logs); if (errs.length) console.log('  errors', errs.slice(0, 3));
  if (out) fs.writeFileSync(out, JSON.stringify(C, null, 1));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
