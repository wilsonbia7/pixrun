// V25: every boss his own attacks, double jump and dash in the arena, three bugs. node scripts/v25test.js build/<name> [shots dir]
const { open } = require('./lib');
const path = require('path');
(async () => {
  const OUT = process.argv[3] || null;
  const { page, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = async (n) => { if (!OUT) return; await page.evaluate(() => window.__px().render(1 / 60)); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  await step(30);
  await ev('SAVE.cheat = {}; SAVE.bst = {}; window.__arnManual = true');

  // 1 · the sets
  const SH = "['rock', 'wave', 'log', 'double', 'rain', 'combo', 'charge']";
  ok(await ev(`Object.keys(ARN_DEF).filter((k) => k !== 'tg').every((k) => ARN_DEF[k].st.every((s) => s.pool.filter((a) => ${SH}.includes(a)).length <= 2))`), 'no boss leans on the shared rock / wave / log any more (at most two shared per stage)');
  ok(await ev(`Object.keys(ARN_DEF).every((k) => new Set(ARN_DEF[k].st.flatMap((s) => s.pool).filter((a) => !${SH}.includes(a))).size >= 4)`), 'every boss has at least four attacks of his own');
  ok(await ev(`(() => { const K = Object.keys(ARN_DEF), sig = K.map((k) => [...new Set(ARN_DEF[k].st.flatMap((s) => s.pool))].sort().join()); return new Set(sig).size === K.length; })()`), 'no two bosses have the same set');
  ok(await ev("Object.keys(ARN_DEF).every((k) => ARN_DEF[k].st[3].pool.length > ARN_DEF[k].st[2].pool.length)"), 'the fourth stage adds one more');
  // every plan of every boss builds
  const bad = await ev(`(() => { const out = []; const k0 = ARN.kind; for (const k of Object.keys(ARN_DEF)) { ARN.kind = k; for (let s = 1; s <= 4; s++) { ARN.st = s; for (const a of arnStage().pool) { try { const p = arnPlan(a); if (!Array.isArray(p) || !p.length) out.push(k + ':' + a); } catch (e) { out.push(k + ':' + a + ':' + e.message); } } } } ARN.kind = k0; ARN.st = 1; return out.join(' '); })()`);
  ok(!bad, 'every attack of every boss builds a plan ' + bad);
  ok(await ev("(() => { ARN.kind = 'evren'; arnPlan('beam'); const a = ARN_HINT.beam; ARN.kind = 'kumcin'; arnPlan('beam'); return a !== ARN_HINT.beam; })()"), 'each boss names his attacks his own way');

  // 2 · the fights: a careful bot fights every boss on NORMAL
  const DODGE = `(() => {
    if (ARN.ph !== 'fight' || PL.dead) return '';
    const D = arnDanger(), cur = PL.lane, land = D.land;
    const best = [-1, 0, 1].sort((a, b) => (land[b] - land[a]) || (Math.abs(a - cur) - Math.abs(b - cur)))[0];
    if (!D.chase && land[cur] < 0.75 && land[best] > land[cur] + 0.05 && (window.__mvT = (window.__mvT || 0) + 1) > 3) { window.__mvT = 0; doAction(best < cur ? 'left' : 'right'); }
    if (D.jump < 0.24 && D.jump > 0.02 && !PL.air) doAction('up');
    if (D.chase && !PL.air && (PL.laneT || 0) >= 0.99 && (window.__cT = (window.__cT || 0) + 1) > 2) { window.__cT = 0; doAction(D.chase > 0 ? 'right' : 'left'); }
    if (D.roll < 0.4 && D.roll > 0.02 && PL.roll <= 0 && !PL.air) doAction('down');
    if (D.ring && typeof RG === 'object' && D.ring[RG.inner ? 1 : 0] < 0.6 && !PL.air) doAction(RG.inner ? 'down' : 'up');
    if (D.parry && (window.__pT = (window.__pT || 0) + 1) > 6) { window.__pT = 0; tap(W / 2, H / 2); return 'parry'; }
    if (arnSpReady() && !ARN_HAZ.length && ARN.open <= 0) { const r = arnSpRect(); tap(r.x + r.w / 2, r.y + r.h / 2); return 'sp'; }
    if (ARN.tb && !ARN.tb.fly && ARN.tb.sx >= 0 && ARN.tb.t > 0.5) tap(ARN.tb.sx, ARN.tb.sy);
    else if (ARN.open > 0 && ARN.sx >= 0 && !ARN.bolts.length && (window.__tT = (window.__tT || 0) + 1) > 12) { window.__tT = 0; tap(ARN.sx, ARN.sy); }
    return '';
  })()`.replace(/\n/g, ' ');
  const fight = () => page.evaluate(async (DODGE) => {
    const X = window.__px(), E = window.__ev; let f = 0; const seen = {};
    for (; f < 60 * 400 && E('MEY.on'); f++) {
      if (E('ARN.on')) { E(DODGE); const c = E('ARN.cur && ARN.cur.k'); if (c) seen[c] = 1; }
      X.update(1 / 60);
      if (E("ARN.ph === 'fin' && FIN.ph === 'win'")) E('finAct()');
    }
    return { f, taken: E('ARN.taken'), seen: Object.keys(seen), res: E('MEY.res && JSON.stringify(MEY.res)') };
  }, DODGE);
  const allSeen = new Set(); let worst = 0, wins = 0;
  const kinds = JSON.parse(await ev('JSON.stringify(Object.keys(ARN_DEF))'));
  for (const k of kinds) {
    await ev(`PL.inv = 0; HP.v = HP.max; meyStart(['${k}'], 0)`); await step(60);
    if (k === 'atesdevi') await step(200), await shot('v25_fight_' + k);
    const r = await fight(); const R = r.res ? JSON.parse(r.res) : null;
    r.seen.forEach((s) => allSeen.add(s)); worst = Math.max(worst, r.taken); if (R && R.win) wins++;
    console.log('  ' + k, 'win', !!(R && R.win), 'taken', r.taken, 'T', R && R.T, r.seen.join(','));
    await ev("MEY.ui = false"); await step(2);
  }
  ok(wins === kinds.length, 'the careful bot beats every boss (' + wins + '/' + kinds.length + ')');
  ok(worst <= 2, 'and takes at most two blows in any fight (worst ' + worst + '): every new attack can be dodged');
  const NEW = ['shock', 'quake', 'beam', 'flip', 'floor', 'hunt', 'jaws', 'triple', 'feathers'];
  // since V28 a quarter of the ring's blows are the ring's own, so an attack only one boss has (jaws: Evren) can miss one fight
  // by chance: such a one gets up to three more fights with a boss that has it (it still fails if no boss has it at all)
  for (const a of NEW.filter((a) => !allSeen.has(a))) {
    const who = JSON.parse(await ev(`JSON.stringify(Object.keys(ARN_DEF).filter((k) => ARN_DEF[k].st.some((S) => (S.pool || []).includes('${a}'))))`));
    for (let i = 0; i < 3 && who.length && !allSeen.has(a); i++) {
      await ev(`PL.inv = 0; HP.v = HP.max; meyStart(['${who[i % who.length]}'], 0)`); await step(60);
      const r = await fight(); r.seen.forEach((s) => allSeen.add(s)); worst = Math.max(worst, r.taken);
      console.log('  again', who[i % who.length], 'for', a, 'taken', r.taken, r.seen.join(','));
      await ev("MEY.ui = false"); await step(2);
    }
  }
  ok(NEW.every((a) => allSeen.has(a)), 'every new attack came up: ' + NEW.filter((a) => !allSeen.has(a)).join(' '));

  // 3 · the attacks by hand
  await ev("PIXRUN.god(false); meyStart(['atesdevi'], 0)"); await step(60); await step(200);
  const clear = "arnClearHaz(); ARN.cur = null; ARN.gap = 99; ARN.open = 0; PL.inv = 0; ARN.iT = 0; ARN.rollCd = 0; HP.v = HP.max; ARN.taken = 0";
  const runAtk = async (k, act) => {
    await ev(clear); await ev(`(() => { ARN.onBeat = true; arnLaunch('${k}'); ARN.gap = 99; return 1; })()`);
    for (let i = 0; i < 300; i++) { await ev(act); await step(1); if (await ev('!ARN_HAZ.length')) break; }
    return ev('ARN.taken');
  };
  ok(await runAtk('shock', '0') === 1, 'ŞOK DALGASI hurts a hero who stands still');
  ok(await runAtk('shock', "(() => { const D = arnDanger(); if (D.jump < 0.24 && !PL.air) doAction('up'); return 0; })()") === 0, 'and a jump clears it');
  ok(await runAtk('beam', '0') === 1, 'ALÇAK SAVURMA hurts a hero who stands still');
  ok(await runAtk('beam', "(() => { const D = arnDanger(); if (D.roll < 0.4 && PL.roll <= 0) doAction('down'); return 0; })()") === 0, 'and a slide goes under it');
  await ev(clear); await ev("(() => { ARN.onBeat = true; arnLaunch('flip'); ARN.gap = 99; return 1; })()");
  const l0 = await ev('JSON.stringify(ARN_HAZ[0].lanes)'); let flipped = false;
  for (let i = 0; i < 200 && !flipped; i++) { await step(1); flipped = await ev('!!(ARN_HAZ[0] && ARN_HAZ[0].flipped)'); }
  const l1 = await ev('ARN_HAZ[0] && JSON.stringify(ARN_HAZ[0].lanes)'), left = await ev('ARN_HAZ[0] && ARN_HAZ[0].tw + ARN_HAZ[0].tf - ARN_HAZ[0].t');
  ok(flipped && l0 !== l1 && left > 0.7, 'ALDATMACA turns its marks late, with time to answer (' + l0 + ' -> ' + l1 + ', ' + (left && left.toFixed(2)) + ' s)');
  await ev(clear); await ev("(() => { ARN.onBeat = true; arnLaunch('floor'); ARN.gap = 99; return 1; })()");
  for (let i = 0; i < 160; i++) await step(1);
  ok(await ev("ARN_HAZ.some((h) => h.v === 'pool' && h.done) && arnDanger().land[ARN_HAZ.find((h) => h.v === 'pool').lanes[0]] < 0.1"), 'ZEMİN: one lane stays bad while the blows dance on the others');
  await shot('v25_floor');

  // 4 · the hero moves more
  await ev(clear); await step(30);
  await ev("doAction('up')"); await step(14);
  const vy0 = await ev('PL.vy'); await ev("doAction('up')"); await step(1);
  ok(await ev('ARN.dj && ARN.djN >= 1 && PL.vy > 7') && vy0 < 7, 'ÇİFT ZIPLAMA: a second jump in the air');
  await step(4); const vy1 = await ev('PL.vy'); await ev("doAction('up')"); await step(1);
  ok(await ev('PL.vy') < vy1, 'only one in the air');
  for (let i = 0; i < 120 && await ev('PL.air'); i++) await step(1);
  ok(await ev('!ARN.dj'), 'landing gives it back');
  await ev('PL.lane = -1; PL.x = PL.toX = PL.fromX = laneX(-1); PL.laneT = 1; ARN.dashCd = 0; ARN.iT = 0'); await step(2);
  await ev("doAction('right')"); await step(2); await ev("doAction('right')"); await step(1);
  ok(await ev('PL.lane === 1 && ARN.iT > 0 && ARN.dashN >= 1'), 'ATILMA: two quick swipes cross to the far lane, untouchable for a moment');
  await step(30); const hp0 = await ev('HP.v');
  await ev("PL.lane = 0; PL.x = PL.toX = laneX(0); PL.laneT = 1; ARN.dashCd = 0; ARN.iT = 0; PL.inv = 0"); await step(2);
  await ev("doAction('down')"); await step(3); await ev('ARN.iT = 0; ARN.dashCd = 0'); await ev("doAction('left')"); await step(1);
  ok(await ev('PL.lane === -1 && ARN.iT > 0'), 'a swipe while sliding is an ATILMA too');
  await ev("arnHurt(20, 'TEST')"); await step(1);
  ok(await ev('HP.v') === hp0, 'a blow during the dash is a perfect dodge');
  await ev("PL.lane = 0; PL.x = PL.toX = laneX(0); PL.laneT = 1; ARN.dashCd = 0"); await step(2);
  await ev("doAction('right')"); await step(1); await ev("doAction('right')"); await step(1);
  ok(await ev('ARN.dashN') >= 3 || await ev('PL.lane === 1'), 'from the middle a dash just reaches the edge');
  await ev("doAction('left')"); await step(1); await ev("doAction('left')"); await step(1);
  ok(await ev('ARN.dashCd > 0'), 'the dash needs a breath');
  await ev('toMenu()'); await step(4);

  // 5 · the three bugs
  // the duel's mark never shows over a boss that fights in the arena
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(30);
  await ev("PIXRUN.jump(meyZ('evren') - 1400)"); await step(10);
  let leak = 0, chase = 0;
  for (let i = 0; i < 300; i++) {
    await step(20);
    const o = JSON.parse(await ev("JSON.stringify({ cr: CR.on, bd: BD.on, arn: ARN.on, m: !!(BD.mark && BD.mark.visible) })"));
    if (o.cr && !o.arn) chase++;
    if (o.m && !o.bd) leak++;
    if (o.arn) break;
  }
  ok(chase > 0 && leak === 0, 'no aim mark over a boss who cannot be hit on the road (chase frames ' + chase + ', leaks ' + leak + ')');
  await ev('PIXRUN.god(false)');
  // whole numbers
  await ev('FTXT.length = 0; PL.inv = 0; HP.v = HP.max; hpDamage(3.5000000001); hpDamage(7.25)'); await step(1);
  ok(await ev("FTXT.every((t) => !/\\d\\.\\d/.test(String(t.str)))") && await ev('Number.isInteger(HP.v)'), 'damage numbers are whole: ' + await ev("FTXT.map((t) => t.str).join(' ')"));
  await ev("floatText('X ' + (1 / 3), 10, 10, 1, 1)");
  ok(await ev("FTXT[FTXT.length - 1].str === 'X 0'"), 'no long decimal ever reaches the screen');
  // the coin sound: a steady grid
  await ev("audioInit(); window.__cs = []; const ac = AU.ac, mk = ac.createBufferSource.bind(ac); ac.createBufferSource = () => { const s = mk(), st = s.start.bind(s); s.start = (t) => { window.__cs.push(t - ac.currentTime); return st(t); }; return s; }; SFXQ.next = 0; SFXQ.coinT = -1");
  await ev('for (let i = 0; i < 6; i++) SFX.coin()');
  const cs = JSON.parse(await ev('JSON.stringify(window.__cs)'));
  const gaps = cs.slice(1).map((t, i) => +(t - cs[i]).toFixed(3));
  ok(cs.length === 2 && gaps.every((g) => Math.abs(g - 0.085) < 0.002), 'six coins in one frame ring as a steady pair, 85 ms apart (' + cs.length + ', ' + gaps.join(',') + ')');
  await close();
})();
