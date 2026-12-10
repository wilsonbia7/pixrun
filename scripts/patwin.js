// Pattern fairness: each pattern alone on an empty road, at several distances (speed/theme/tier), from every lane,
// several random trials (obstacle kinds, pendulum/laser phases). Reports: clean plan / only with stumble / impossible,
// and the timing window (frames at 60 fps) of each action of the plan with the other actions fixed.
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
(async () => {
  const root = process.argv[2] || 'build/dbg2', trials = +(process.argv[3] || 3), only = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
  const dlist = process.argv[5] ? process.argv[5].split(',').map(Number) : null, outName = process.argv[6] || 'patwin', extra = process.argv[7] || '';
  const { page, logs, close } = await open(root, { init: seedInit(7) });
  await page.evaluate(CORE);
  await page.evaluate(() => { window.__noLoop = true; window.__botInstall(); window.PIXRUN.god(true); window.PIXRUN.start(); const X = window.__px(); for (let i = 0; i < 10; i++) X.update(1 / 60); });
  const D = dlist || [300, 1500, 2600, 3600, 4600, 5600, 6600, 7600, 8600, 10600];
  const res = await page.evaluate(([D, trials, only0, extra]) => {
    const X = window.__px(), B = window.__bot, P = X.PL, out = [];
    let only = only0;
    if (extra === 'col') { const base = X.PATS.length; for (const r of X.COLLAPSE_PATS) X.PATS.push([1, ...r]); only = X.COLLAPSE_PATS.map((_, i) => base + i); }
    const reset = (d, lane) => {
      X.resetSpawner(d + 5000); X.setDist(d); X.setSpeed(X.speedFor(d));
      Object.assign(P, { lane, prevLane: lane, x: lane * 2.6, fromX: lane * 2.6, toX: lane * 2.6, laneT: 1, y: 0, vy: 0, air: false, roll: 0, rollQ: false, slow: 0, inv: 0, coy: 0.12, springAir: false, buf: null });
      for (const k in X.ACTIVE) X.ACTIVE[k] = 0; X.DASH.t = 0; X.BOOST.t = 0;
    };
    X.PATS.forEach((p, idx) => {
      if (only && !only.includes(idx)) return;
      const rows = p.slice(1), tier = p[0];
      for (const d of D) {
        if (X.tierFor(d) < tier) continue; // pattern never appears this early
        let worst = { outcome: 'clean', minWin: 99, minWinR: 99, plan: '' };
        for (let t = 0; t < trials; t++) for (const lane of [-1, 0, 1]) {
          reset(d, lane);
          X.placePattern(rows, d + 35, false);
          // let shifters/pendulums initialise like in the game (one tick of the mover logic happens in update)
          const s = B.snap(), obs = B.snapObs(s);
          const len = rows.length * 3 * X.rowScale();
          const H = Math.ceil((35 + len + 8) / Math.max(10, X.speed) * 60);
          let r = B.search(s, obs, false, null, H), outcome = 'clean';
          if (!r.plan) { r = B.search(s, obs, true, null, H); outcome = r.plan ? 'stumble' : 'IMPOSSIBLE'; }
          let minWin = 99, minWinR = 99, wins = [];
          if (r.plan && r.plan.length) {
            for (let j = 0; j < r.plan.length; j++) {
              const lo = j > 0 ? r.plan[j - 1].f : 0, hi = j < r.plan.length - 1 ? r.plan[j + 1].f : H - 1;
              let w = 1;
              for (const dir of [-1, 1]) for (let k = 1; k < 40; k++) {
                const f = r.plan[j].f + dir * k; if (f < lo || f > hi) break;
                const pl = r.plan.map((q, qi) => (qi === j ? { a: q.a, f } : q)).sort((a, b) => a.f - b.f);
                const v = B.sim(s, obs, pl, H);
                if (!v.ok || v.stumbles > (outcome === 'stumble' ? 9 : 0)) break; w++;
              }
              minWin = Math.min(minWin, w);
              // refined window: earlier actions done as planned, this action shifted, everything after re-planned
              let wr = w;
              if (w < 12 && outcome === 'clean') {
                wr = 1; const prefix = r.plan.slice(0, j);
                for (const dir of [-1, 1]) for (let k = 1; k < 30; k++) {
                  const f = r.plan[j].f + dir * k; if (f <= (j > 0 ? r.plan[j - 1].f : -1)) break;
                  const rr = B.search(s, obs, false, [...prefix, { a: r.plan[j].a, f }], H);
                  if (!rr.plan) break; wr++;
                }
              }
              wins.push(wr);
              minWinR = Math.min(minWinR, wr);
            }
          }
          const rank = { clean: 0, stumble: 1, IMPOSSIBLE: 2 };
          if (rank[outcome] > rank[worst.outcome] || (rank[outcome] === rank[worst.outcome] && minWinR < worst.minWinR)) worst = { outcome, minWin, minWinR, wins: wins.join(','), plan: (r.plan || []).map((q) => q.a + '@' + q.f).join(' '), lane, kinds: obs.map((o) => o.kind || o.type).filter((v, i, a) => a.indexOf(v) === i).join(',') };
        }
        out.push({ idx, tier, rows: rows.join('|'), d, v: +X.speedFor(d).toFixed(1), th: X.themeAt(d), ...worst });
      }
    });
    return out;
  }, [D, trials, only, extra]);
  for (const r of res) console.log(String(r.idx).padStart(2), 't' + r.tier, r.rows.padEnd(36), String(r.d).padStart(5), String(r.v).padStart(4), 'th' + r.th, r.outcome.padEnd(10), 'win', String(r.minWin).padStart(2), 'winR', String(r.minWinR).padStart(2), '(' + (r.wins || '') + ')', ' lane', r.lane, ' ', r.plan, ' [' + r.kinds + ']');
  fs.writeFileSync('shots/' + outName + '.json', JSON.stringify(res, null, 1));
  console.log('errors:', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
