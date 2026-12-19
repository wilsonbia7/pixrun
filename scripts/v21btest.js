// V21-B: every boss in the arena. node scripts/v21btest.js build/<name> [shots dir] [kinds,comma]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null, ONLY = process.argv[4] ? process.argv[4].split(',') : null;
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const shot = async (n) => { if (!OUT) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const KINDS = (ONLY || ['evren', 'albasti', 'karakus', 'yelbegen', 'atesdevi', 'elci', 'buzcan', 'kumcin', 'golge', 'kokboz']);
  await step(30);
  ok(await ev("['evren','albasti','karakus','yelbegen','atesdevi','elci','buzcan','kumcin','golge','kokboz'].every((k) => ARN_DEF[k] && ARN_WEAK[k] && CRS[k])"), 'all ten bosses have an arena');
  const begin = async (k, manual) => {
    await ev('toMenu()'); await step(4); await ev('PIXRUN.start()'); await step(90);
    await ev(`(() => { window.__arnManual = ${!!manual}; const R = crEnsure('${k}'); Object.assign(CR, { on: true, kind: '${k}', D: CRS['${k}'], R, zA: dist - 10, zF: dist + 400, zB: dist + 500, side: 1, atk: [], st: 1, ph: 0, end: true, U: 15, th: curTheme }); R.root.visible = true; R.root.position.set(7, 0, -10); return arnStart('cr'); })()`);
  };
  const DODGE = `(() => {
    const D = arnDanger(), cur = PL.lane, land = D.land;
    const best = [-1, 0, 1].sort((a, b) => (land[b] - land[a]) || (Math.abs(a - cur) - Math.abs(b - cur)))[0];
    if (!D.chase && land[cur] < 0.75 && land[best] > land[cur] + 0.05 && (window.__mvT = (window.__mvT || 0) + 1) > 3) { window.__mvT = 0; doAction(best < cur ? 'left' : 'right'); }
    if (D.jump < 0.24 && D.jump > 0.02 && !PL.air) doAction('up');
    if (D.chase && !PL.air && (PL.laneT || 0) >= 0.99 && (window.__cT = (window.__cT || 0) + 1) > 2) { window.__cT = 0; doAction(D.chase > 0 ? 'right' : 'left'); }
    if (D.roll < 0.4 && D.roll > 0.02 && PL.roll <= 0 && !PL.air) doAction('down');
    if (D.ring && typeof RG === 'object' && D.ring[RG.inner ? 1 : 0] < 0.6 && !PL.air) doAction(RG.inner ? 'down' : 'up');
    if (D.parry && (window.__pT = (window.__pT || 0) + 1) > 6) { window.__pT = 0; tap(W / 2, H / 2); return 'parry'; }
    if (ARN.tb && !ARN.tb.fly && ARN.tb.sx >= 0 && ARN.tb.t > 0.5) tap(ARN.tb.sx, ARN.tb.sy);
    else if (ARN.open > 0 && ARN.sx >= 0 && !ARN.bolts.length && (window.__tT = (window.__tT || 0) + 1) > 12) { window.__tT = 0; tap(ARN.sx, ARN.sy); }
    return '';
  })()`;
  for (const k of KINDS) {
    await begin(k, true);
    ok(await ev("ARN.on && ARN.who === 'cr' && ARN.kind === '" + k + "'"), k + ': the arena opens');
    for (let _i = 0; _i < 80 && (await ev('ARN.ph')) !== 'fight'; _i++) await step(10); await step(2);
    ok(await ev('ARN.ph') === 'fight', k + ': the fight begins');
    let shots = { atk: false, open: false };
    const r = await page.evaluate(async ({ DODGE, k }) => {
      const X = window.__px(), E = window.__ev; const seen = new Set(); let parries = 0, f = 0, wins = false, snap = [];
      for (; f < 60 * 120 && E('ARN.on'); f++) {
        const p = E(DODGE); if (p === 'parry') parries++;
        X.update(1 / 60);
        for (const h of E("ARN_HAZ.map((h) => h.k === 'strike' ? 's:' + h.v : h.sk || h.k)")) seen.add(h);
        if (E("ARN.ph === 'fin' && FIN.ph === 'win'")) E('finAct()');
        if (E("ARN.ph") === 'down') wins = true;
        if (!snap.includes('atk') && E("ARN_HAZ.some((h) => h.t > h.tw * 0.6 && !h.done)")) snap.push('atk');
      }
      return { f, taken: E('ARN.taken'), seen: [...seen].join(','), parries, wins, near: E('ARN.near'), st: E('ARN.st'), ph: E('ARN.ph') };
    }, { DODGE: DODGE.replace(/\n/g, ' '), k }).catch((e) => ({ err: String(e).slice(0, 300) }));
    console.log(k, JSON.stringify(r));
    ok(!r.err && r.wins, k + ': a careful player beats him (' + (r.f / 60).toFixed(1) + ' s, taken ' + r.taken + ', near ' + r.near + ')');
    ok(!r.err && r.taken <= 1, k + ': with (almost) no hit taken');
  }
  // the screenshots: each boss mid-attack and tired
  if (OUT) for (const k of KINDS) {
    await begin(k, true); for (let _i = 0; _i < 80 && (await ev('ARN.ph')) !== 'fight'; _i++) await step(10); await step(2);
    for (let i = 0; i < 900; i++) { await page.evaluate((D) => window.__ev(D), DODGE.replace(/\n/g, ' ')); await step(1); if (await ev('ARN_HAZ.some((h) => h.t > h.tw * 0.7 && !h.done)')) break; }
    await shot('b_' + k + '_atk');
    for (let i = 0; i < 1500; i++) { await page.evaluate((D) => window.__ev(D.replace("tap(ARN.sx, ARN.sy)", "0")), DODGE.replace(/\n/g, ' ')); await step(1); if (await ev('ARN.open > 0.8')) break; }
    await step(20); await shot('b_' + k + '_open');
  }
  const er = errors(logs); ok(er.length === 0, 'no page errors' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
  await close();
})();
