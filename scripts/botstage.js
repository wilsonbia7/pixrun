// Fairness bot on the stops of the road: node botstage.js <build> <lands, e.g. 012>. Every stop of a land from its first step to its end; real hits must be 0
const { open, errors } = require('./lib'), fs = require('fs'), path = require('path'), CORE = fs.readFileSync(path.join(__dirname, 'botcore.js'), 'utf8');
(async () => {
  let bad = 0, n = 0; const { page, logs, close } = await open(process.argv[2]); await page.evaluate(CORE); await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; window.__botInstall(); });
  for (const c of process.argv[3] || '0') for (const p of (process.argv[4] || '01234').split('').map(Number)) {
    const r = await page.evaluate(([c, p]) => {
      const X = window.__px(), B = window.__bot, e = window.__ev, st = (n) => { for (let j = 0; j < n; j++) { e('frameDt = 1 / 60; RFX.slow = Math.max(0, RFX.slow - 1 / 60)'); X.update(1 / 60); } };
      if (e('STATE') !== 'menu') { e('toMenu()'); st(5); } e(`SAVE.runs = 9; PIXRUN.god(true); stPartBegin(${c}, ${p}, false)`); st(10); e('storyGo()'); for (let j = 0; j < 400 && e('STATE') !== 'run'; j++) st(1); e('tutorialT = 0');
      let i = 0, lay = ''; const z0 = X.dist, h0 = B.hits.length; for (; i < 60 * 120 && e('STATE') === 'run'; i++) { B.tick(); st(1); if (!lay && B.hits.slice(h0).some((h) => !h.ghost && !(h.inv > 0) && !h.dash)) lay = e("JSON.stringify(OBS.filter((o) => o.z2 > dist - 45 && o.z1 < dist + 45).map((o) => [o.kind || o.type, o.lane, +(o.z1 - dist).toFixed(1), +(o.z2 - dist).toFixed(1), o.gone ? 'x' : '', o.h0 || 0, o.h1 || o.h || 0]))"); }
      return { m: Math.round(X.dist - z0), t: Math.round(i / 60), lay, st: e('STATE'), won: !!e(`stpWon(${c}, ${p})`), hits: B.hits.slice(h0).filter((h) => !h.ghost && !(h.inv > 0) && !h.dash) };
    }, [+c, p]); n++; const ok = r.won && !r.hits.length; if (!ok) bad++; console.log((ok ? 'PASS' : 'FAIL') + ` land ${c} stop ${p + 1}: ${r.m} m, ${r.t} s, ${r.st}, won ${r.won}, hits ${r.hits.length} ${JSON.stringify(r.hits).slice(0, 500)}` + (r.lay ? '\n   road: ' + r.lay : ''));
  }
  const er = errors(logs); if (er.length) { bad++; console.log('errors', er.slice(0, 3)); } console.log(`botstage ${process.argv[3]}: ${n} stops, ${bad} bad`); await close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL', String(e).slice(0, 600)); process.exit(1); });
