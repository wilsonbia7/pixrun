// V17-B pictures: the herd crossing (YILKI GEÇİYOR) and the valley's own cave. node v17bshot.js <root> <outDir> [seed]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, seed] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const fastUntil = (cond, max = 60000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
  const shot = async (n) => { await step(2); await page.screenshot({ path: path.join(OUT, n + '.png') }); console.log('shot', n, await ev('Math.round(dist)')); };
  await ev(`RUN8.seed = ${+seed || 1}; PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(23500)`);
  ok(await fastUntil('BIO.on && BIO.th === 8'), 'the herd is planned in the valley');
  const kinds = await ev("JSON.stringify(OBS.filter((o) => o.kind === 'yv_herdvis' || o.kind === 'yv_leapvis').map((o) => [o.kind, Math.round(o.z1)]))");
  console.log(kinds);
  const L = JSON.parse(kinds);
  ok(L.length === 4, 'four crossings');
  ok(await fastUntil('dist > BIO.zA + 2'), 'into the event'); await step(10);
  ok(await ev("BIGQ.some((b) => b.str === 'YILKI GEÇİYOR!')"), 'YILKI GEÇİYOR! is announced');
  for (const [k, z] of L.slice(0, 2)) {
    for (const a of [34, 16, 5]) { await fastUntil(`dist > ${z - a}`); await shot(`${k}_${a}`); }
  }
  ok(await fastUntil("CR.on && CR.kind === 'golge'"), 'the twin comes after the herd');
  ok(await fastUntil('dist > 26810 + 30'), 'into the cave'); await shot('cave_1');
  await fastUntil('dist > 26810 + 100'); await shot('cave_2');
  const er = errors(logs); ok(!er.length, 'no page errors ' + JSON.stringify(er));
  await close();
})();
