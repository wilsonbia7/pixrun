// Functional checks: crate (slide / fast-fall stomp = coins, upright = stumble), bounce-mushroom chain hops. Usage: node juice.js <root>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2]);
  const res = await page.evaluate(() => {
    window.__noLoop = true; window.PIXRUN.start();
    const X = window.__px(), P = X.PL, out = {};
    for (let i = 0; i < 200; i++) X.update(1 / 60);
    const clear = () => { for (const o of X.OBS) if (!o.gone) { o.gone = true; if (o.obj) o.obj.visible = false; } X.COINS.length = 0; };
    const coinsNow = () => window.PIXRUN.info().score;
    const crateTest = (mode) => {
      clear(); window.PIXRUN.god(mode === 'god'); P.slow = 0;
      const z = X.dist + 14; X.addObs('crate', P.lane, z, 0); const o = X.OBS[X.OBS.length - 1];
      const c0 = X.COINS.filter((c) => c.taken).length; let jumped = false, dropped = false, slowSeen = 0;
      const t0 = window.PIXRUN.info();
      for (let i = 0; i < 120; i++) {
        const ah = o.z1 - X.dist;
        if (mode === 'roll' && ah < 3 && P.roll <= 0 && !o.gone) X.doAction('down');
        if (mode === 'stomp' && !jumped && ah < 6.5) { X.doAction('up'); jumped = true; }
        if (mode === 'stomp' && jumped && !dropped && ah < 0.6) { X.doAction('down'); dropped = true; }
        X.update(1 / 60);
        slowSeen = Math.max(slowSeen, P.slow || 0);
        if (X.dist > o.z2 + 3) break;
      }
      const taken = X.COINS.filter((c) => c.taken).length - c0;
      return { mode, gone: !!o.gone, coinsFlyingOrTaken: X.COINS.length, slow: +slowSeen.toFixed(2), state: X.STATE };
    };
    out.roll = crateTest('roll');
    out.stomp = crateTest('stomp');
    out.upright = crateTest('upright');
    // bounce chain: first chain pattern in PATS
    clear(); window.PIXRUN.god(false); P.slow = 0;
    const idx = X.PATS.findIndex((p) => p.slice(1).some((r) => r.includes('P')));
    const rows = X.PATS[idx].slice(1), z0 = X.dist + 25;
    X.placePattern(rows, z0, false);
    const pads = X.OBS.filter((o) => o.kind === 'bounceshroom' && !o.gone).sort((a, b) => a.z1 - b.z1);
    const first = pads[0];
    // move to the first pad's lane
    for (let i = 0; i < 40 && P.lane !== first.lane; i++) { X.doAction(first.lane < P.lane ? 'left' : 'right'); for (let k = 0; k < 12; k++) X.update(1 / 60); }
    const log = []; let lastTz = null, maxY = 0;
    for (let i = 0; i < 60 * 12; i++) {
      if (P.hopTz != null && P.hopTz !== lastTz) {
        lastTz = P.hopTz; const nx = pads.find((o) => Math.abs((o.z1 + o.z2) / 2 - P.hopTz) < 0.01);
        log.push({ at: +(X.dist - z0).toFixed(1), tz: +(P.hopTz - z0).toFixed(1), toLane: nx ? nx.lane : 'end', vy: +P.vy.toFixed(1) });
        if (nx && nx.lane !== P.lane) X.doAction(nx.lane < P.lane ? 'left' : 'right');
      }
      if (P.air) maxY = Math.max(maxY, P.y);
      const wasAir = P.air;
      X.update(1 / 60);
      if (wasAir && !P.air) log.push({ land: +(X.dist - z0).toFixed(1), lane: P.lane });
      if (X.STATE !== 'run') break;
      if (X.dist > z0 + rows.length * 3 * X.rowScale() + 10) break;
    }
    out.chain = { idx, rows: rows.length, pads: pads.map((o) => [o.lane, +((o.z1 + o.z2) / 2 - z0).toFixed(1), +(o.tz - z0).toFixed(1)]), endZ: +(rows.length * 3 * X.rowScale() - 1.5 * X.rowScale()).toFixed(1), log, maxY: +maxY.toFixed(2), state: X.STATE, coins: X.COINS.filter((c) => c.taken).length };
    return out;
  });
  console.log(JSON.stringify(res, null, 1));
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
