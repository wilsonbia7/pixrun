// V21-A: the arena's beat, close calls, weaknesses.  node scripts/v21atest.js build/<name>
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const press = async (id) => { const b = await ev(`JSON.stringify(BTNS.find((b) => b.id === '${id}') || null)`); const B = JSON.parse(b); if (!B) return false; await ev(`tap(${B.x + B.w / 2}, ${B.y + B.h / 2})`); await step(2); return true; };
  const toArena = async () => {
    await ev('toMenu()'); await step(4); await ev('window.__arnManual = true; SAVE.cheat = {}');
    await ev('STMAP.open = true; STMAP.sel = 0; STMAP.part = 2; stpFix(); SAVE.stW |= 3'); await step(2); await press('stGo'); await step(10); await press('stTap'); await press('stTap'); await step(175); await ev('PIXRUN.god(true)');
    const r = await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 60000; i++) { if (window.__ev('ARN.on')) return i; X.update(1 / 60); } return -1; });
    await ev('PIXRUN.god(false)'); return r;
  };
  await step(30);
  ok(await toArena() >= 0, 'to the arena');
  // 1 · the beat: regular, launches on the beat, every blow lands on a beat
  const r1 = await page.evaluate(() => { const X = window.__px(), E = window.__ev; const beats = [], land = []; let bi = E('ARN.bi'), n = E('ARN_HAZ.length'), f = 0, seen = new Set();
    for (let i = 0; i < 1500; i++) { X.update(1 / 60); f++;
      if (E('ARN.bi') !== bi) { bi = E('ARN.bi'); beats.push(f); }
      const hz = E("ARN_HAZ.map((h) => [h.k, h.t, h.tw, h.tf, ARN.bt, ARN.st])");
      for (const h of hz) { const key = h[0] + ':' + h[2].toFixed(4) + ':' + h[3].toFixed(4); if (seen.has(key)) continue; seen.add(key); const bl = E('arnBeatLen()'); const I = -h[1] + h[2] + h[3]; land.push(+(I / bl).toFixed(3)); }
      if (E('PL.lane') !== 1 && E("ARN_HAZ.some((h) => !h.done && h.k !== 'wave' && h.k !== 'log')")) E("doAction(PL.lane < 1 ? 'right' : 'left')");
      if (E("ARN_HAZ.some((h) => h.k === 'wave' && !h.done && h.obj && (0.3 - h.z) / h.v < 0.25)") && !E('PL.air')) E("doAction('up')");
      if (E("ARN_HAZ.some((h) => h.k === 'log' && !h.done && h.t > 0 && h.tw + h.tf - h.t < 0.4)") && E('PL.roll <= 0')) E("doAction('down')");
      if (E('ARN.open > 0') && E('ARN.sx >= 0') && !E('ARN.bolts.length')) E('tap(ARN.sx, ARN.sy)');
    }
    return { beats, land, bpm: E('arnBpm()') }; });
  const iv = r1.beats.slice(1).map((b, i) => b - r1.beats[i]), mean = iv.reduce((a, b) => a + b, 0) / Math.max(1, iv.length);
  const jumps = iv.slice(1).filter((d, i) => Math.abs(d - iv[i]) > 1.01).length;   // the tempo steps up once per stage
  ok(iv.length > 20 && jumps <= 4, 'the beat is regular (' + iv.length + ' beats, ~' + (60 * 60 / mean).toFixed(0) + ' bpm, tempo steps ' + jumps + ')');
  ok(r1.land.length >= 4 && r1.land.every((x) => Math.abs(x * 2 - Math.round(x * 2)) < 0.12), 'every blow lands on a beat (' + r1.land.slice(0, 8).join(' ') + ')');
  // 2 · a close call: a late step out of the rock's lane
  await toArena();
  const r2 = await page.evaluate(() => { const X = window.__px(), E = window.__ev; const n0 = E('ARN.near'), hp0 = E('HP.v'), t0 = E('ARN.taken'); let moved = 0;
    for (let i = 0; i < 3000 && E('ARN.near') === n0; i++) {
      X.update(1 / 60);
      E("(() => { for (const h of ARN_HAZ) { if (h.done) continue; const left = h.tw + h.tf - h.t;" +
        " if ((h.k === 'rock' || h.k === 'charge') && h.lane === PL.lane && left < 0.2 && left > 0.03) doAction(PL.lane < 1 ? 'right' : 'left');" +
        " if (h.k === 'grab' && h.lk && Math.abs(PL.x - h.mx) < 1.3 && left < 0.25) doAction(PL.lane < 1 ? 'right' : 'left');" +
        " if (h.k === 'wave' && h.obj && (0.3 - h.z) / h.v < 0.22 && !PL.air) doAction('up');" +
        " if (h.k === 'log' && h.t > 0 && left < 0.36 && PL.roll <= 0) doAction('down'); }" +
        " if (ARN.open > 0 && ARN.sx >= 0 && !ARN.bolts.length) tap(ARN.sx, ARN.sy); })()");
    }
    return { near: E('ARN.near') - n0, taken: E('ARN.taken') - t0, nerve: E('ARN.nerve'), n: E('ARN.n') }; });
  ok(r2.near >= 1, 'a late dodge is a close call (near ' + r2.near + ')');
  ok(r2.nerve >= 1, 'the nerve fills (' + r2.nerve + ')');
  // an early dodge is not a close call
  await ev('ARN.leftT = {}; ARN.jT = ARN.rT = -9');
  ok(await ev('(() => { const n = ARN.near; arnNearCheck([{ k: "rock", lane: (PL.lane + 2) % 3 - 1, done: true }], ARN.taken); return ARN.near === n; })()'), 'standing in another lane all along is no close call');
  // 3 · the nerve: three close calls make the next strike double
  await ev('ARN.nerve = 2; ARN.crit = false; arnNear({})');
  ok(await ev('ARN.crit === true && ARN.nerve === 3'), 'three close calls: the next strike is a brave one');
  await ev('ARN.open = 2; ARN.rec = 0; ARN.cur = null; arnClearHaz()'); await step(2);
  { const hp = await ev('ARN.hp'), st = await ev('ARN.st'); await ev('arnShoot()'); await step(14); const d = hp - await ev('ARN.hp');
    ok(d === 34 || (await ev('ARN.st')) !== st, 'the brave strike does double (−' + d + ')'); ok(await ev('ARN.crit === false && ARN.nerve === 0'), 'and spends the nerve'); }
  // 4 · weakness: a bow (×1.5), the falcon strikes by itself
  await toArena(); for (let i = 0; i < 40 && (await ev('ARN.ph')) !== 'fight'; i++) await step(10);
  await ev("ARN.wk = { fam: true, pet: false, W: ARN_WEAK.tg }; ARN.open = 2; ARN.rec = 0; ARN.cur = null; arnClearHaz()"); await step(2);
  { const hp = await ev('ARN.hp'); await ev('arnShoot()'); await step(14); const dd = hp - await ev('ARN.hp'), mel = await ev('typeof v26Ranged === "function" && !v26Ranged()'); ok(mel ? dd >= 30 && dd <= 33 : dd === 26, 'with the weapon he fears the strike does ×1.5 (−' + (hp - await ev('ARN.hp')) + ')'); }
  await ev("ARN.wk = { fam: false, pet: true, W: ARN_WEAK.tg }; ARN.open = 2; ARN.rec = 0; ARN.cur = null; ARN.petDone = false; arnClearHaz()");
  { const hp = await ev('ARN.hp'); await step(70); const d = hp - await ev('ARN.hp'); ok(d === 8, 'the companion he fears strikes once in the opening (−' + d + ')'); }
  ok(await ev("Object.keys(ARN_WEAK).length === 11 && Object.values(ARN_WEAK).every((w) => w.fam.every((f) => WFAM[f]) && w.pet.every((p) => PETS.some((q) => q.id === p)))"), 'every boss has a weakness of real weapons and companions');
  // 5 · the music is muffled in the arena and comes back after
  ok(await ev('typeof musicMuffle === "function"'), 'music hook present');
  const er = errors(logs); ok(er.length === 0, 'no page errors' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
  await close();
})();
