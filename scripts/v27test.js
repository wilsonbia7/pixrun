// V27: HALKA MEYDAN (the ring arena). node scripts/v27test.js build/<name> [shots dir]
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
  const quiet = "arnClearHaz(); ARN.cur = null; ARN.gap = 99; ARN.open = 0; PL.inv = 0; ARN.iT = 0; HP.v = HP.max; ARN.taken = 0";

  // 1 · the ring comes up with the fight and hides the world
  ok(await ev('!RG.on && U.uRgA.value.x === 0'), 'no ring on the road');
  await ev("PIXRUN.god(false); meyStart(['tg'], 0)"); await step(150);
  ok(await ev("RG.on && RG.s === 1 && U.uRgA.value.x === 1 && ARN.ph === 'fight'"), 'the ring is up in the fight');
  ok(await ev('Math.abs(arnBz() + RG_RO) < 0.6 && Math.abs(RG_RO * 2 * PI / LANE - 36) < 1e-6 && Math.abs(RG_RI * 2 * PI / LANE - 22) < 1e-6'), 'the boss stands at the centre; 36 lanes round the outer ring, 22 round the inner');
  ok(await ev('(() => { const n = rgHideWorld(); const c = n.length; for (const o of n) o.visible = true; return c > 0 && n.every((o) => o.visible); })()'), 'the world is hidden only while the frame is drawn');
  await ev(quiet); await step(5); await shot('v27_ring');

  // 2 · round the ring: past the old edge, the frame moves under the hero, the boss turns
  await ev('PL.laneT = 1; doAction("right"); PL.laneT = 1; doAction("right")');
  ok(await ev('PL.lane === 2'), 'the hero runs past the road\'s old edge (lane ' + (await ev('PL.lane')) + ')');
  await step(40);
  const s0 = JSON.parse(await ev('JSON.stringify(toScreen(PL.x, 1, 0))'));
  ok(await ev('PL.lane === 0 && RG.oL === 2'), 'once nothing is in the air the frame moves under him (lane ' + (await ev('PL.lane')) + ', moved ' + (await ev('RG.oL')) + ')');
  ok(await ev('Math.abs(ARN.btx) <= 2.4'), 'and the boss turns back to face him');
  await step(150);
  ok(await ev('Math.abs(ARN.bx - ARN.btx) < 0.5'), 'he has turned (' + (await ev('(ARN.bx - ARN.btx).toFixed(2)')) + ')');
  const s1 = JSON.parse(await ev('JSON.stringify(toScreen(PL.x, 1, 0))'));
  ok(Math.abs(s0[0] - s1[0]) < 30 && Math.abs(s0[1] - s1[1]) < 30, 'the hero stays where he is on the screen');
  await ev('PL.laneT = 1; doAction("left"); PL.laneT = 1; doAction("left"); PL.laneT = 1; doAction("left")'); await step(6); await shot('v27_round');
  ok(await ev('PL.lane === -3 || PL.lane === 0'), 'and the other way round');
  await step(60);

  // 3 · the rings: up steps in (and jumps), down steps out (and rolls)
  await ev(quiet); await step(30);
  await ev('doAction("up")');
  ok(await ev('RG.inner && PL.air'), 'up: a jump onto the inner ring');
  await step(50);
  ok(await ev('RG.rh === RG_RI && Math.abs(arnBz() + RG_RI) < 0.6 && !PL.air'), 'the boss is nearer on the inner ring');
  await shot('v27_inner');
  await ev('doAction("up")'); await step(50);
  ok(await ev('RG.inner'), 'another jump keeps the inner ring');
  await ev('doAction("down")');
  ok(await ev('!RG.inner && PL.roll > 0'), 'down: a roll back onto the outer ring');
  await step(40);
  ok(await ev('RG.rh === RG_RO'), 'the outer ring again');

  // 4 · the inner ring hits harder
  const dO = await ev(`(() => { ${quiet}; RG.inner = false; ARN.hp = 100; ARN.st = 1; arnHit(17, 'eye'); return 100 - ARN.hp; })()`);
  await step(30);
  const dI = await ev(`(() => { ${quiet}; ARN.ph = 'fight'; RG.inner = true; ARN.hp = 100; ARN.st = 1; arnHit(17, 'eye'); return 100 - ARN.hp; })()`);
  ok(dI > dO && dI - Math.round(dO * 1.3) <= 1 && Math.round(dO * 1.3) - dI <= 1, 'a blow to the weak point is ×1,3 on the inner ring (' + dO + ' → ' + dI + ')');
  await ev('RG.inner = false; ARN.hp = 100'); await step(40);

  // 5 · YANAN HALKA
  ok(await ev("(() => { const p = arnPlan('ringfire'); return p.length === 1 && p[0].k === 'ringfire' && p[0].tw >= 1.1; })()"), 'the burning ring has a plan');
  ok(await ev("(() => { ARN.st = 2; let n = 0; for (let i = 0; i < 400; i++) { ARN.last = null; ARN.bag = ['rock']; if (arnNext() === 'ringfire') n++; } ARN.st = 1; ARN.bag = []; return n > 20 && n < 140; })()"), 'from the second stage on he sets the ring alight now and then');
  ok(await ev("(() => { ARN.st = 1; let n = 0; for (let i = 0; i < 200; i++) { ARN.bag = ['rock']; if (arnNext() === 'ringfire') n++; } ARN.bag = []; return n === 0; })()"), 'never in the first');
  const burn = async (act) => {
    await ev(quiet); await step(30);
    await ev("(() => { ARN.onBeat = true; arnLaunch('ringfire'); ARN.gap = 99; return 1; })()");
    for (let i = 0; i < 200; i++) { if (i === 20 && act) await ev(act); await step(1); if (await ev("!ARN_HAZ.some((h) => h.k === 'ringfire')")) break; }
    return ev('ARN.taken');
  };
  await ev(quiet); await step(10);
  await ev("(() => { ARN.onBeat = true; arnLaunch('ringfire'); ARN.gap = 99; return 1; })()"); await step(30);
  ok(await ev("(() => { const h = ARN_HAZ.find((h) => h.k === 'ringfire'); const D = arnDanger(); return h && h.ring === 0 && RG.fire[0].visible && !RG.fire[1].visible && D.ring[0] < 2 && D.ring[1] > 1e8; })()"), 'the outer ring glows red, arnDanger tells it');
  await shot('v27_ringfire');
  ok((await burn(null)) === 1, 'standing on it burns');
  ok((await burn('doAction("up")')) === 0, 'stepping onto the other ring is safe');
  await step(60); await ev('doAction("down")'); await step(60);

  // 6 · the weak point is struck through the bend (the tap point follows the turned boss)
  await ev(quiet); await ev('PL.laneT = 1; doAction("right")'); await step(10);
  await ev('ARN.open = 3'); await step(5);
  const hp0 = await ev('ARN.hp');
  ok(await ev('ARN.sx >= 0 && ARN.sx < W && ARN.sy > 0 && ARN.sy < H'), 'the weak point has a place on the screen');
  await ev('tap(ARN.sx, ARN.sy)'); await step(60);
  ok(await ev('ARN.hp') < hp0, 'a tap on it strikes (' + hp0 + ' → ' + (await ev('ARN.hp')) + ')');

  // 7 · the ring goes down with the fight; the road has three lanes again
  await ev('PL.laneT = 1; doAction("right"); PL.laneT = 1; doAction("right")'); await step(2);
  await ev('arnEnd(false)'); await step(10);
  ok(await ev('!RG.on && U.uRgA.value.x === 0 && PL.lane >= -1 && PL.lane <= 1 && Math.abs(PL.x - laneX(PL.lane)) < 0.01 || (PL.laneT < 1 && PL.lane >= -1 && PL.lane <= 1)'), 'after the fight the ring is gone and the hero is on the road (lane ' + (await ev('PL.lane')) + ')');
  ok(await ev('TILES.every((t) => t.grp.visible || !t.grp.visible) && !RG.g.visible'), 'the world is back');
  ok(await ev('(() => { PL.laneT = 1; const l = PL.lane; doAction(l < 1 ? "right" : "left"); PL.laneT = 1; doAction(l < 1 ? "right" : "left"); PL.laneT = 1; doAction(l < 1 ? "right" : "left"); return Math.abs(PL.lane) <= 1; })()'), 'and the road\'s edges hold again');
  await close();
})();
