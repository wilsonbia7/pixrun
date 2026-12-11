// where the big events of each world are planned: node evplan.js <build> <seed> <maxD> — Anka, creature (CR/TG), realm, horse
const { open, errors } = require('./lib');
const seedInit = (seed) => `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;
(async () => {
  const [root, seed = 1, maxD = 12500] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { init: seedInit(+seed) });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  await ev('PIXRUN.god(true); PIXRUN.start()');
  const out = await page.evaluate((maxD) => {
    const X = window.__px(), E = window.__ev, rows = [], prev = {};
    const W = (z) => { const w = Math.floor(z / 3000); return 'w' + w + '+' + Math.round(z - w * 3000); };
    for (let f = 0; f < 200000 && E('dist') < maxD; f++) {
      X.update(1 / 60);
      if (f % 10) continue;
      const s = E('({a: ANKA.ph, h: HORSE.ph, r: REALM.ph, c: CR.on, t: TG.on, st: STATE})');
      if (s.st !== 'run') E('PIXRUN.god(true)');
      if (s.a === 'wait' && prev.a !== 'wait') rows.push('ANKA   ' + W(E('ANKA.zG')) + ' .. ' + W(E('ANKA.z1')));
      if (s.h === 'wait' && prev.h !== 'wait') rows.push('HORSE  ' + W(E('HORSE.zM')) + ' .. ' + W(E('HORSE.zE')));
      if (s.r === 'wait' && prev.r !== 'wait') rows.push('REALM  ' + E('REALM.kind') + ' ' + W(E('REALM.zP')) + ' turn ' + W(E('REALM.zT0')) + ' .. ' + W(E('REALM.zT1')) + ' exit ' + W(E('REALM.zX')) + ' U ' + E('REALM.U').toFixed(1));
      if (s.c && !prev.c) rows.push('CR     ' + E('CR.kind') + ' ' + W(E('CR.zA')) + ' .. ' + W(E('CR.zB')));
      if (s.t && !prev.t) rows.push('TG     ' + W(E('TG.zA')) + ' .. ' + W(E('TG.zB')));
      Object.assign(prev, s);
    }
    return rows.join('\n') + '\nend ' + Math.round(E('dist'));
  }, +maxD);
  console.log(out);
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
