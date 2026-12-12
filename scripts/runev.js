// V8-H checks and pictures for the run events: node runev.js <root> <outDir>
// the roll (never in the first three runs, never twice in a row, the weights), each event forced: its banner, its bonus by day and by
// night, its sky (forest with the shader moon, the steppe with the big moon, Ak Buzul, Erlik's land underground), the HUD tag, the reset
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };

  // ---- 1. the roll
  const roll = JSON.parse(await ev(`(() => {
    const r0 = SAVE.runs, cnt = {}; let early = 0, twice = 0, prev = '';
    SAVE.runs = 2; for (let i = 0; i < 200; i++) { runEvRoll(); if (RUNEV.k) early++; }
    SAVE.runs = 10; RUNEV.last = '';
    for (let i = 0; i < 20000; i++) { runEvRoll(); const k = RUNEV.k || 'sakin'; cnt[k] = (cnt[k] || 0) + 1; if (RUNEV.k && RUNEV.k === prev) twice++; if (RUNEV.k) prev = RUNEV.k; }
    SAVE.runs = r0; BIGQ.length = 0; RUNEV.k = ''; RUNEV.E = null;
    return JSON.stringify({ early, twice, cnt });
  })()`));
  console.log('roll', JSON.stringify(roll));
  ok(roll.early === 0, 'no event in the first three runs');
  ok(roll.twice === 0, 'never the same event twice in a row');
  ok(Object.keys(roll.cnt).length === 6 && roll.cnt.sakin > 3000, 'every event comes up, a calm day most often');

  // ---- 2. each event, forced
  const at = (W0, want) => { for (let d = W0 + 700; d < W0 + 2900; d += 25) { const p = (((d + 84) % 1400) + 1400) % 1400 / 1400; if (want === 'day' ? p > 0.22 && p < 0.3 : p > 0.66 && p < 0.74) return d; } return W0 + 900; };
  const go = async (d) => { await ev(`PIXRUN.jump(${d}); BIG.ankaW = BIG.realmW = BIG.horseW = Math.floor(${d} / WORLD_LEN)`); await step(90); await ev('RUNEV.on = 1'); await step(4); };
  for (const k of ['kizil', 'kul', 'pus', 'bereket', 'yildiz']) {
    await ev(`RUNEV.force = '${k}'; PIXRUN.god(true); PIXRUN.start()`);
    const b = JSON.parse(await ev('JSON.stringify({ k: RUNEV.k, name: RUNEV.E && RUNEV.E.name, q: BIGQ.map((b) => b.str) })'));
    ok(b.k === k && b.q.length === 3 && b.q[1] === b.name, k + ': rolled, banner ' + JSON.stringify(b.q));
    const vals = [];
    for (const [W0, when, lab] of [[0, 'day', 'orman_gun'], [0, 'night', 'orman_gece'], [3000, 'night', 'bozkir_gece'], [18000, 'day', 'buzul_gun'], [18000, 'night', 'buzul_gece'], [15000, 'night', 'erlik']]) {
      if (k !== 'kizil' && k !== 'pus' && (lab === 'bozkir_gece' || lab === 'erlik' || lab === 'buzul_gun')) continue;
      await go(at(W0, when));
      const v = JSON.parse(await ev('JSON.stringify({ d: Math.round(dist), th: curTheme, n: +nightF.toFixed(2), sn: +runEvSkyN().toFixed(2), coin: runEvCoinK(), score: runEvScoreK(), act: runEvActive(), fog: [Math.round(scene.fog.near), Math.round(scene.fog.far)], parts: PARTS.length, tint: postMat.uniforms.moonTint.value.toArray().map((x) => +x.toFixed(2)), bm: BIGMOON && BIGMOON.visible ? BIGMOON.material.color.getHexString() : "-" })'));
      vals.push([lab, v]); console.log(k, lab, JSON.stringify(v));
      await page.screenshot({ path: path.join(OUT, k + '_' + lab + '.png') });
    }
    const day = vals.find((x) => x[0] === 'orman_gun')[1], night = vals.find((x) => x[0] === 'orman_gece')[1];
    const want = { kizil: [[1, 1], [2, 1]], kul: [[1, 1.25], [1, 1.25]], pus: [[1, 1.5], [1, 1.5]], bereket: [[2, 1], [2, 1]], yildiz: [[1, 1], [1, 1.25]] }[k];
    ok(day.coin === want[0][0] && day.score === want[0][1] && night.coin === want[1][0] && night.score === want[1][1], k + ': bonus by day ' + [day.coin, day.score] + ', by night ' + [night.coin, night.score]);
    if (k === 'kizil') {
      ok(night.tint[1] < 0.6, 'kizil: the forest moon turns red ' + night.tint);
      const bz = vals.find((x) => x[0] === 'bozkir_gece')[1]; ok(bz.bm !== 'ffffff' && bz.bm !== '-', 'kizil: the big moon turns red ' + bz.bm);
      const er = vals.find((x) => x[0] === 'erlik')[1]; ok(er.sn === 0 && er.coin === 1, 'kizil: no red moon underground');
    }
    if (k === 'pus') ok(day.fog[1] <= 80 && night.fog[1] <= 80, 'pus: the mist closes in ' + day.fog + ' / ' + night.fog);
    if (k === 'kul' || k === 'bereket') { const n = await ev('runEvFx()'); ok(n > 25, k + ': ' + n + ' flakes / motes drawn'); }
    await ev('PIXRUN.god(false)');
  }
  // ---- 3. back to the menu: nothing of the event stays
  await ev('RUNEV.force = null; toMenu()'); await step(10);
  const m = JSON.parse(await ev('JSON.stringify({ k: RUNEV.k, E: !!RUNEV.E, tint: postMat.uniforms.moonTint.value.toArray() })'));
  ok(!m.k && !m.E && m.tint.every((x) => x === 1), 'the menu is clear of the event ' + JSON.stringify(m));
  const errs = logs.filter((l) => /PAGEERR|error/i.test(l));
  ok(errs.length === 0, 'no errors ' + JSON.stringify(errs.slice(0, 4)));
  await close();
})();
