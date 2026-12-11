// v6-F: each creature encounter from the run camera: the overtake, then every attack shortly before it lands and as the runner reaches it
// node scripts/v6fshots.js <build> <outDir> [namePrefix]
const { open, errors } = require('./lib');
const path = require('path');
const OUT = process.argv[3]; require('fs').mkdirSync(OUT, { recursive: true });
const PICK = process.argv[4] || '';
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  const go = (D) => page.evaluate((D) => { const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + 400); X.SP.cursor = D + 400; for (let i = 0; i < 70; i++) { X.update(1 / 60); if (i % 10 === 9) X.render(1 / 60); } }, D);
  const plan = () => page.evaluate(() => {
    const X = window.__px(), TG = window.__ev('TG'), CR = window.__ev('CR'), E = TG.on ? TG : CR;
    if (!E.on) return null;
    const mid = (o) => (o.z1 + o.z2) / 2, U = E.U || Math.max(15, X.speed);
    const T = [['intro', E.zA + 3 * U], ['chase', E.zA + 6.5 * U]];
    for (const o of E.atk) { const s = o.tr.aI ?? o.tr.aS ?? o.tr.aL ?? 0, k = o.kind; T.push([k + '_far', mid(o) - (s + 12)], [k + '_land', mid(o) - s + 2], [k + '_near', mid(o) - 7]); }
    if (TG.on && TG.fists) T.push(['fists', TG.zF - 8]);
    return { kind: CR.on ? CR.kind : 'tepegoz', side: E.side, U: Math.round(U), T: T.sort((a, b) => a[1] - b[1]) };
  });
  const runTo = (d) => page.evaluate((d) => { const X = window.__px(); let n = 0; while (X.dist < d && n < 6000) { X.update(1 / 60); n++; } X.render(1 / 60); X.render(1 / 60); return { d: Math.round(X.dist), hits: 0 }; }, d);
  const SETS = [['tepegoz1', 350], ['tepegoz2', 1350], ['evren', 3410], ['albasti', 4410], ['karakus1', 6410], ['karakus2', 7410], ['yelbegen1', 9410], ['yelbegen2', 10410]];
  for (const [n, D] of SETS.filter((s) => !PICK || s[0].startsWith(PICK))) {
    await go(D);
    let P = null; for (let i = 0; i < 40 && !P; i++) { P = await plan(); if (!P) await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 30; i++) X.update(1 / 60); }); }
    if (!P) { console.log(n, 'NO ENCOUNTER'); continue; }
    console.log(n, P.kind, 'side', P.side, 'U', P.U, P.T.length, 'shots');
    let k = 0;
    for (const [lab, d] of P.T) { const r = await runTo(d); await page.screenshot({ path: path.join(OUT, n + '_' + String(k++).padStart(2, '0') + '_' + lab + '.png') }); }
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
