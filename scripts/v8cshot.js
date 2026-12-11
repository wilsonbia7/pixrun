// V8-C checks and pictures: node v8cshot.js <root> <outDir>
// the schedule (each world opens with its boss), the red frame, the final strike (hit with a key, hit with a tap, a miss), the
// chaser of every land, the small enemies of the swamp, the clock ruins and the core
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const fastUntil = (cond, max = 12000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);
  const until = async (cond, max = 3000) => { for (let i = 0; i < max; i += 5) { if (await ev(cond)) return true; await step(5); } return false; };
  let fails = 0;
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) { fails++; process.exitCode = 1; } };
  const st = () => ev(`JSON.stringify({ d: Math.round(dist), th: curTheme, fin: FIN.ph, who: FIN.who, kind: FIN.kind, hits: FIN.hits, slow: +FIN.slow.toFixed(2), tg: TG.on, cr: CR.on, crk: CR.kind, zA: Math.round(TG.on ? TG.zA : CR.zA), dng: +DNG.k.toFixed(2), score: Math.round(score), coins: coinsRun })`);
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png') }); console.log('shot', n, await st()); };

  // ---- 1. schedule: the boss is the first event of every world
  await ev('PIXRUN.god(true); PIXRUN.start()');
  for (const [w, name] of [[0, 'tg'], [1, 'evren'], [2, 'karakus'], [3, 'yelbegen']]) {
    await ev(`PIXRUN.jump(${w * 3000 + (w ? 60 : 120)})`);
    const got = await fastUntil(w ? `CR.on && CR.kind === '${name}'` : 'TG.on', 30000);
    const s = JSON.parse(await st()), off = s.zA - w * 3000;
    ok(got && off >= (w ? 300 : 500) && off < (w ? 820 : 900), `world ${w}: ${name} opens the world at ${off} m`);
    ok(await ev(`ANKA.ph === 'off'`), `world ${w}: no Zümrüdüanka before the boss`);
  }

  // ---- 2. a whole chase: intro (KAÇ!, red frame), the window (slow, gold mark), a key strike, the hit
  const chase = async (w, name, how, tag) => {
    await ev(`PIXRUN.jump(${w * 3000 + (w ? 60 : 120)})`);
    await fastUntil(w ? `CR.on && CR.kind === '${name}'` : 'TG.on', 30000);
    await fastUntil(w ? 'CR.st === 1' : 'TG.st === 1', 30000); await step(20);
    ok(await ev("BIGQ.some((b) => b.str === 'KAÇ!')"), tag + ': KAÇ! after the intro');
    ok(await ev('DNG.k > 0.3'), tag + ': the red frame is up ' + await ev('DNG.k.toFixed(2)'));
    await shot(tag + '_1intro');
    const opened = await fastUntil("FIN.ph === 'in'", 60000);
    ok(opened, tag + ': the final strike opens');
    await until("FIN.ph === 'win'"); await step(6);
    ok(await ev('FIN.slow < 0.5 && FIN.mark && FIN.mark.visible'), tag + ': slow and marked ' + await st());
    const onScreen = await ev(`(() => { const v = FIN.wp.clone().project(camera); return Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && v.z < 1; })()`);
    ok(onScreen, tag + ': the weak point is on screen ' + await ev('JSON.stringify(FIN.wp.clone().project(camera))'));
    await shot(tag + '_2window');
    if (how === 'miss') {
      const sc = JSON.parse(await st()).score;
      await until("FIN.ph === 'done'", 900);
      const s = JSON.parse(await st());
      ok(s.hits === FIN_HITS && s.score >= sc + 900, tag + ': a miss costs nothing and still pays ' + (s.score - sc));
      await shot(tag + '_3miss');
      return;
    }
    if (how === 'key') await page.keyboard.press('ArrowLeft');
    else await page.mouse.click(195, 420);
    ok(await ev("FIN.ph === 'strike'"), tag + ': the ' + how + ' strikes');
    await step(9); await shot(tag + '_3strike');
    await until("FIN.ph === 'hit'", 300); await step(3);
    FIN_HITS++;
    ok(await ev('FIN.hits') === FIN_HITS, tag + ': hit ' + await st());
    await shot(tag + '_4hit');
    await step(40); await shot(tag + '_5thrown');
    await until("FIN.ph === 'done'", 600); await step(30);
    ok(await ev(w ? '!CR.R.root.visible || !CR.on' : '!TG.obj.visible || !TG.on'), tag + ': the boss is gone');
    ok(await ev('FIN.slow > 0.95'), tag + ': time runs again');
    ok(await ev('PL.dead') === false, tag + ': the hero runs on');
  };
  let FIN_HITS = 0;
  await chase(0, 'tg', 'key', 'tg');
  await chase(1, 'evren', 'tap', 'evren');
  await chase(2, 'karakus', 'key', 'karakus');
  await chase(3, 'yelbegen', 'miss', 'yelbegen');
  // the second creature of the swamp
  await ev('PIXRUN.jump(4500)');
  await fastUntil("CR.on && CR.kind === 'albasti'", 40000);
  await fastUntil('CR.st === 1', 30000);
  await fastUntil("FIN.ph === 'win'", 60000); await step(4); await shot('albasti_2window');
  await page.keyboard.press('ArrowUp'); await until("FIN.ph === 'hit'", 300); await step(4); FIN_HITS++;
  ok(await ev('FIN.hits') === FIN_HITS, 'albasti: hit');
  await shot('albasti_4hit');
  // every weapon class strikes (one run of the strike pose each, no picture)
  for (const [ci, cls] of [[1, 'bow'], [14, 'mime'], [3, 'drum'], [11, 'gun'], [13, 'mug']]) {
    await ev(`SAVE.char = ${ci}`);
    const got = await ev(`(FIN_CLS[CHARS[${ci}].id] || 'blade') === '${cls}'`);
    ok(got, `character ${ci} strikes with ${cls}`);
  }
  await ev('SAVE.char = 0');

  // ---- 3. the chaser of every land
  for (const [w, name] of [[0, 'GÖLGE'], [1, 'BATAK İYESİ'], [2, 'ÇARK İYESİ'], [3, 'KRİSTAL SÜRÜSÜ']]) {
    await ev(`PIXRUN.jump(${w * 3000 + 2300})`); await step(10);
    await ev('GL.vis = 1; GL.t = 3'); await step(12);
    ok(await ev('chaserName()') === name, `world ${w}: the chaser is ${name}`);
    await shot('chaser_' + w);
  }
  await ev('GL.vis = 0; GL.t = 0');

  // ---- 4. small enemies: placed in a lane, telegraphed, arriving as their hitbox says
  for (const [w, kind, t] of [[1, 'mn_toad', 'low'], [2, 'mn_sentinel', 'wall'], [3, 'mn_spider', 'high']]) {
    await ev(`PIXRUN.jump(${w * 3000 + 2000})`); await step(5);
    await ev(`OBS.slice().forEach((o) => { if (o.z1 > dist && o.z1 < dist + 90) { if (o.obj) o.obj.visible = false; o.gone = true; } })`);
    await ev(`mnAdd(1, dist + 75, ${w}, 1); mnAdd(-1, dist + 75, ${w}, -1)`);
    const o = await ev(`JSON.stringify(OBS.filter((o) => o.kind === '${kind}').map((o) => [o.type, o.lane]))`);
    ok(JSON.parse(o).length >= 2 && JSON.parse(o).every((x) => x[0] === t), `world ${w}: ${kind} is a ${t} obstacle ${o}`);
    await step(30); await shot(kind + '_1mark');
    await until(`OBS.some((o) => o.kind === '${kind}' && (o.z1 + o.z2) / 2 - dist < o.tr.aI + 8)`, 400); await shot(kind + '_2coming');
    await until(`OBS.some((o) => o.kind === '${kind}' && (o.z1 + o.z2) / 2 - dist < o.tr.aI - 4)`, 400); await shot(kind + '_3there');
    await until(`OBS.some((o) => o.kind === '${kind}' && (o.z1 + o.z2) / 2 - dist < 9)`, 600); await shot(kind + '_4near');
  }
  // the patterns with E exist in every tier and keep a lane free
  ok(await ev("[1, 2, 3].every((th) => [0, 1, 2, 3].every((t) => TRAP_BY_TIER[th][t].some((p) => p.some((r) => r.includes('E')))))"), 'E patterns in every tier of the three worlds');
  ok(await ev("[1, 2, 3].every((th) => TRAP_BY_TIER[th].every((L) => L.every((p) => p.every((r) => ![0, 1, 2].every((k) => WALLISH.includes(r[k]))))))"), 'no row closes all three lanes');
  console.log('errors', JSON.stringify(errors(logs)));
  if (errors(logs).length) process.exitCode = 1;
  console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
