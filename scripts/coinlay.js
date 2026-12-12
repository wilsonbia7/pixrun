// Coin layout audit: node coinlay.js <root> <seed> <maxDist>  (START=… to begin further on)
// Runs the course (god mode, the fairness bot steering) and looks at every coin once, ~70 m ahead (placed and tidied, all that
// stands around it already there). It counts, per world:
//   jump - a running-height coin (0.3-0.95 m over its floor) in the lane of a jump obstacle (low, small but a crate, pit), within
//          the natural jump: centred on the obstacle, half a jump (0.364 s) at the speed there to each side. An ordinary jump
//          passes over it 1-2 m high: it is only taken by a late, frame-timed jump or a slam-down from the air;
//   nose - a coin below the roof in the lane of a train / oncoming train (where it will be) / wall, from 0.25 s + 0.5 m before
//          its front: taken only by a last-moment lane change;
//   in   - a coin inside an obstacle.
// and how many coins a kilometre there are (the tidy pass must not starve the road).
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
(async () => {
  const root = process.argv[2] || 'build/v9', seed = +(process.argv[3] || 1), maxD = +(process.argv[4] || 6000);
  const { page, logs, close } = await open(root, { init: seedInit(seed) + (process.env.START ? `window.__START = ${+process.env.START};` : '') });
  await page.evaluate(CORE);
  await page.evaluate(() => {
    window.__noLoop = true; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start();
    if (window.__START) { window.PIXRUN.jump(window.__START); window.__px().resetSpawner(window.__START + 70); }
    const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60);
    const seen = new WeakSet(), TP = 10.2 / 28, Z0 = X.dist + 40;
    const crate = (o) => o.kind === 'crate' || o.kind === 'corecrate', mover = (o) => o.kind === 'spikelog' || o.kind === 'rollog' || o.kind === 'shifter' || !!o.sh;
    const W = window.__CL = {};
    window.__clTick = () => {
      for (const c of X.COINS) {
        if (c.taken || seen.has(c) || c.z - X.dist > 72 || c.z < Z0) continue;
        seen.add(c);
        if (c.y > 5 || c.mag > 0) continue;
        const th = X.themeAt(c.z), w = W[th] || (W[th] = { n: 0, jump: 0, nose: 0, in: 0, z0: c.z, z1: c.z, ex: [] });
        w.n++; w.z0 = Math.min(w.z0, c.z); w.z1 = Math.max(w.z1, c.z);
        const v = Math.max(10, X.speedFor(c.z) * 0.9);
        let bad = '';
        for (const o of X.OBS) {
          if (o.gone || o.lane !== c.lane || mover(o) || o.z2 < c.z - 30 || o.z1 > c.z + 30) continue;
          const base = o.base || 0, yb = c.y - base;
          if (o.type === 'low' || o.type === 'pit' || (o.type === 'small' && !crate(o))) {
            const zc = (o.z1 + o.z2) / 2, half = Math.max(v * TP, (o.z2 - o.z1) / 2 + 1);
            if (yb > 0.3 && yb < 0.95 && Math.abs(c.z - zc) < half - 0.4) bad = bad || 'jump';
            if (o.type !== 'pit' && c.z > o.z1 - 0.3 && c.z < o.z2 + 0.3 && yb > -0.3 && yb < o.h1 + 0.2) bad = 'in';
          } else if (o.type === 'block' || o.type === 'wall' || o.type === 'moving') {
            if (base > 0) continue;
            if (o.type === 'block' && c.y >= (o.h || 3.3) - 0.55) continue;
            if (o.type === 'wall' && c.y >= o.h1) continue;
            let a = o.z1, b = o.z2, F = 0.25 * v + 0.5;
            if (o.type === 'moving') { const T = Math.max(0, c.z - X.dist) / Math.max(10, X.speed); a -= (o.v || 0) * T; b -= (o.v || 0) * T; F = 0.25 * (v + (o.v || 0)) + 0.5; }
            if (c.z > a - 0.2 && c.z < b - 0.2 && o.type !== 'moving') bad = 'in';
            else if (c.z > a - F && c.z < b) bad = bad || 'nose';
          } else if (o.type === 'high' && c.z > o.z1 - 0.3 && c.z < o.z2 + 0.3 && yb > o.h0 - 0.3 && yb < o.h1 + 0.2) bad = 'in';
        }
        if (bad) { w[bad]++; if (w.ex.length < 6) w.ex.push({ bad, z: +c.z.toFixed(1), lane: c.lane, y: +c.y.toFixed(2) }); }
      }
    };
  });
  for (;;) {
    const st = await page.evaluate((maxD) => {
      const X = window.__px(), B = window.__bot;
      for (let i = 0; i < 900 && X.dist < maxD; i++) { B.tick(); window.__clTick(); X.update(1 / 60); }
      return { d: X.dist, state: X.STATE };
    }, maxD);
    if (st.d >= maxD || st.state !== 'run') break;
  }
  const W = await page.evaluate(() => window.__CL);
  const names = ['ORMAN', 'BATAKLIK', 'SAAT', 'KRISTAL', 'KUL', 'ERLIK', 'BUZUL', 'TAKLAMAKAN'];
  let T = { n: 0, jump: 0, nose: 0, in: 0, km: 0 };
  for (const th of Object.keys(W).sort()) {
    const w = W[th], km = Math.max(0.1, (w.z1 - w.z0) / 1000);
    T.n += w.n; T.jump += w.jump; T.nose += w.nose; T.in += w.in; T.km += km;
    console.log(`  ${names[th] || th}: ${w.n} coins (${Math.round(w.n / km)}/km)  jump ${w.jump}  nose ${w.nose}  in ${w.in}   ${JSON.stringify(w.ex.slice(0, 3))}`);
  }
  console.log(`seed ${seed}: ${T.n} coins (${Math.round(T.n / T.km)}/km)  jump ${T.jump} (${(100 * T.jump / T.n).toFixed(1)} %)  nose ${T.nose} (${(100 * T.nose / T.n).toFixed(1)} %)  in ${T.in}`);
  const errs = errors(logs); if (errs.length) console.log('  errors', errs.slice(0, 3));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
