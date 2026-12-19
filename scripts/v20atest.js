// V20-A arena: node v20atest.js <root> [shotDir]
// Chapter 1 to Tepegöz; the arena opens (run stopped, stones up, boss ahead); a player who reads the attacks (safe lane, jump the wave,
// slide the log) and taps the glowing eye takes no hit and wins in three stages; the slicing duel follows and the run goes on.
// A passive player is hit. A tap away from the eye does nothing. With PIXRUN.god(true) the arena plays itself (tests, the bot).
const { open, errors } = require('./lib');
let window_seen = '';
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: OUT ? 2 : 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => OUT ? page.screenshot({ path: path.join(OUT, n + '.png') }) : null;
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  await step(30);
  const toArena = async (manual) => {
    await ev('toMenu()'); await step(4); await ev(`window.__arnManual = ${!!manual}; SAVE.cheat = {}`);
    await ev('STMAP.open = true; STMAP.sel = 0; STMAP.part = 2; stpFix(); SAVE.stW |= 3'); await step(2); await press('stGo'); await step(10);
    await press('stTap'); await press('stTap'); await step(175); await ev('PIXRUN.god(true)');
    return page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 60000; i++) { if (window.__ev('ARN.on')) return i; X.update(1 / 60); } return -1; });
  };
  // the dodger: reads the hazards like a player who watches the marks
  const DODGE = `(() => {
    const out = { taps: 0 };
    if (ARN.tb && !ARN.tb.fly && ARN.tb.sx >= 0 && ARN.tb.t > 0.5) { tap(ARN.tb.sx, ARN.tb.sy); out.taps = 1; }
    else if (ARN.open > 0 && ARN.sx >= 0 && (window.__tapT = (window.__tapT || 0) + 1) > 12) { window.__tapT = 0; tap(ARN.sx, ARN.sy); out.taps = 1; }
    if (ARN.open <= 0) window.__tapT = 0;
    const land = { '-1': 1e9, '0': 1e9, '1': 1e9 }, ln = (x) => Math.max(-1, Math.min(1, Math.round(x / 2.6)));
    for (const h of ARN_HAZ) {
      if (h.k === 'rock' && !h.done && h.t > -0.5) land[h.lane] = Math.min(land[h.lane], h.tw + h.tf - h.t);
      if (h.k === 'charge' && !h.done) land[h.lane] = Math.min(land[h.lane], h.tw + h.tf - h.t);
      if (h.k === 'strike' && !h.done && h.t >= 0 && h.lanes && h.ok) { const tt = h.tw + h.tf - h.t; if (h.ok === 'jump' && tt < 0.24 && tt > 0.02 && !PL.air) doAction('up'); if (h.ok === 'roll' && tt < 0.4 && tt > 0.02 && PL.roll <= 0 && !PL.air) doAction('down'); continue; }   // V25: the ring and the low bar
      if (h.k === 'strike' && !h.done && h.t > -0.6 && h.lanes && !h.ok) for (const l of h.lanes) land[l] = Math.min(land[l], h.tw + h.tf - h.t);   // the last breath (V24), the feints (V25)
      if (h.k === 'strike' && h.done && h.v === 'pool' && h.t - h.t0 < h.linger) for (const l of h.lanes) land[l] = Math.min(land[l], 0.05);
      if (h.k === 'grab' && !h.done && h.lk) land[ln(h.mx)] = Math.min(land[ln(h.mx)], h.tw + h.tf - h.t);
      if (h.k === 'wave' && !h.done && h.t >= h.tw - 0.02) { const tt = h.obj ? (0.3 - h.z) / h.v : (h.tw - h.t) + (0.3 - (arnBz() + 2)) / h.v; if (tt < 0.3 && tt > 0.05 && !PL.air) doAction('up'); }
      if (h.k === 'log' && !h.done && h.t > 0) { const tt = h.tw + h.tf - h.t; if (tt < 0.42 && tt > 0.05 && PL.roll <= 0 && !PL.air) doAction('down'); }
      if (h.k === 'ringfire' && !h.done && h.ring === (RG.inner ? 1 : 0) && h.tw - h.t < 0.6 && !PL.air) doAction(RG.inner ? 'down' : 'up');
    }
    const D = arnDanger(); for (const k of ['-1', '0', '1']) if (D.land[k] !== undefined) land[k] = Math.min(land[k], D.land[k]);
    if (D.jump < 0.24 && D.jump > 0.02 && !PL.air) doAction('up');
    if (D.chase) { if (!PL.air && (PL.laneT || 0) >= 0.99 && (window.__cT = (window.__cT || 0) + 1) > 2) { window.__cT = 0; doAction(D.chase > 0 ? 'right' : 'left'); } return out; }
    const cur = PL.lane, best = [-1, 0, 1].sort((a, b) => land[b] - land[a] || Math.abs(a - cur) - Math.abs(b - cur))[0];
    if (land[cur] < 1.0 && best !== cur && (window.__mvT = (window.__mvT || 0) + 1) > 4) { window.__mvT = 0; doAction(best < cur ? 'left' : 'right'); }
    return out;
  })()`;
  const fight = (mode) => page.evaluate(([mode, DODGE]) => {
    const X = window.__px(); let n = 0, shots = []; const seen = {};
    for (let i = 0; i < 9000; i++) {
      for (const h of window.__ev('ARN_HAZ')) seen[h.k] = 1;
      if (window.__ev('ARN.tb && ARN.tb.fly')) seen.throw = 1;
      if (window.__ev('ARN.roarT > 0')) seen.roar = 1;
      if (window.__ev('ARN.walkK > 0.5')) seen.walk = 1;
      if (!window.__ev('ARN.on')) return { frames: i, taken: window.__ev('ARN.taken'), hits: window.__ev('ARN.hits'), seen: Object.keys(seen).sort().join(',') };
      if (mode === 'dodge') window.__ev(DODGE);
      X.update(1 / 60);
      if (mode === 'dodge' && window.__ev("ARN.ph === 'fin' && FIN.ph === 'win'")) window.__ev('finAct()');
    }
    return { frames: -1, taken: window.__ev('ARN.taken'), hits: window.__ev('ARN.hits'), ph: window.__ev('ARN.ph'), hp: window.__ev('ARN.hp') };
  }, [mode, DODGE]);

  // 1 · the arena opens
  ok(await toArena(true) >= 0, 'chapter 1: Tepegöz\'s chase ends in the arena');
  const d0 = await ev('dist'); await step(30);
  ok(Math.abs(await ev('dist') - d0) < 0.01, 'the run stands still in the arena');
  ok(await ev("ARN.kind === 'tg' && ARN.hp === 100 && ARN.st === 1 && !BD.on"), 'full health, stage 1, no running duel');
  ok(await ev('!OBS.some((o) => o.z1 < dist + 60 && o.z2 > dist)'), 'the road ahead is cleared');
  for (let _i = 0; _i < 80 && (await ev('ARN.ph')) !== 'fight'; _i++) await step(10); await step(2); await shot('a20_1_arena');
  ok(await ev("ARN.ph === 'fight'"), 'the fight begins');
  // a tap anywhere does nothing; the first attacks come
  const hp0 = await ev('ARN.hp'); await ev(`tap(${40}, ${300})`); ok(await ev('ARN.hp') === hp0, 'a random tap does not hurt him');
  let sawAtk = false, sawOpen = false;
  for (let i = 0; i < 60 && !(sawAtk && sawOpen); i++) {
    await page.evaluate((D) => { const X = window.__px(); for (let k = 0; k < 10; k++) { window.__ev(D); X.update(1 / 60); } X.render(1 / 60); }, DODGE.replace('tap(ARN.sx, ARN.sy); out.taps = 1;', ''));
    if (!sawAtk && await ev('ARN_HAZ.some((h) => h.obj || h.k === "rleap")')) { sawAtk = true; await shot('a20_2_attack'); }
    if (!sawOpen && await ev('ARN.open > 0 && ARN.sx >= 0')) { sawOpen = true; await shot('a20_3_open'); }
  }
  ok(sawAtk, 'he attacks'); ok(sawOpen, 'he tires: the eye glows and is on the screen');
  const sx = await ev('ARN.sx'), sy = await ev('ARN.sy');
  ok(sx > 30 && sx < 360 && sy > 76 && sy < 844 * 0.75, 'the eye sits well inside the screen (' + Math.round(sx) + ', ' + Math.round(sy) + ')');
  const hpA = await ev('ARN.hp');
  await ev(`tap(${sx + 120 > 380 ? sx - 120 : sx + 120}, ${sy + 90})`); await step(14); ok(await ev('ARN.hp') === hpA && await ev('ARN.open > 0'), 'a tap away from the eye misses');
  // tap where the eye is now (it drops a little as he staggers when the window opens)
  await ev('tap(ARN.sx, ARN.sy)'); ok(await ev('ARN.open <= 0 && ARN.bolts.length === 1'), 'a tap on the eye sends the strike flying');
  await step(14); { const want = await ev('(() => { const b = Math.round(17 * (typeof v26Ranged === "function" && !v26Ranged() ? 1.25 : 1)); return typeof RG === "object" && RG.inner ? Math.round(b * 1.3) : b; })()'); ok(await ev('ARN.hp') === hpA - want, 'the strike lands in the eye (−' + want + '; bare hands and melee ×1.25 while open)'); }
  await shot('a20_4_hit');
  { const a0 = await ev('PL.anim'); await step(60); const a1 = await ev('PL.anim'); ok(a1 - a0 < 2, 'the hero stands in a stance, no stride (' + (a1 - a0).toFixed(2) + ' rad/s)'); }
  // 2 · the rest of the fight by the dodger
  const r = await fight('dodge');
  console.log('dodger', JSON.stringify(r));
  ok(r.frames > 0 && r.taken === 0, 'a careful player wins without a hit (' + (r.frames / 60).toFixed(1) + ' s)');
  window_seen = r.seen;
  ok(await ev("FIN.ph === 'off' || FIN.ph === 'done' || FIN.ph === 'hit'"), 'the slicing duel was the final blow');
  const d1 = await ev('dist'); await step(120); ok(await ev('dist') > d1 + 10, 'the run goes on after the arena');
  ok(await ev('STORY.beat === true || FIN.hits > 0'), 'the boss counts as beaten');
  // 3 · a passive player is hit
  ok(await toArena(true) >= 0, 'second time to the arena');
  const p = await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 1400; i++) X.update(1 / 60); return window.__ev('ARN.taken'); });
  ok(p >= 2, 'standing still is punished (' + p + ' hits in 23 s)');
  // 3b · the blow that empties the bar kills; a revive brings the hero back into the same fight
  await ev('PIXRUN.god(false); SAVE.testRev = true; HP.v = 4');
  { let st = ''; for (let i = 0; i < 40 && st !== 'revive'; i++) { await step(30); st = await ev('STATE'); }
    ok(st === 'revive', 'a lethal blow in the arena kills (' + st + ')');
    const bh = await ev('ARN.hp'); await ev('doRevive()'); await step(3);
    ok(await ev("!PL.dead && ARN.on && ARN.ph === 'fight' && ARN_HAZ.length === 0 && PL.inv > 1.5") && await ev('ARN.hp') === bh, 'after a revive the same fight goes on, the field wiped');
    await step(600); ok(await ev("!PL.dead || STATE === 'revive'") && (await errors(logs)).length === 0, 'the fight runs on after the revive without errors'); }
  // 4 · god mode (tests, the fairness bot): the arena plays itself
  ok(await toArena(false) >= 0, 'third time, test mode');
  const a = await fight('none');
  const all = new Set((window_seen + ',' + a.seen).split(','));
  // V25: his set is wider now, so one more fight if a move did not come up by chance
  for (let r = 0; r < 2 && !['charge', 'grab', 'throw', 'roar', 'walk'].every((k) => all.has(k)); r++) if (await toArena(false) >= 0) (await fight('none')).seen.split(',').forEach((k) => all.add(k));
  ok(['charge', 'grab', 'throw', 'roar', 'walk'].every((k) => all.has(k)), 'he walks, roars, charges and grabs; a rock was hurled back (' + [...all].sort().join(',') + ')');
  ok(a.frames > 0 && a.frames < 60 * 90, 'with PIXRUN.god the arena resolves by itself (' + (a.frames / 60).toFixed(1) + ' s)');
  const er = errors(logs);
  ok(er.length === 0, 'no page errors' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
  await close();
})();
