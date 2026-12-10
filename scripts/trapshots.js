// set-piece screenshots: each trap placed alone and shown at chosen distances-to-arrival (a), then a forced Tepegöz chase
const { open } = require('./lib');
(async () => {
  const [root, outDir, only] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  const prep = () => page.evaluate(() => {
    const X = window.__px(); window.PIXRUN.jump(400); X.resetSpawner(400); X.setSpeed(14); for (let i = 0; i < 60; i++) X.update(1 / 60);
    for (const o of X.OBS) X.poolPut(o.obj); X.OBS.length = 0; X.COINS.length = 0; return X.dist;
  });
  // place via a function body string, then show it at each a (re-placing so the state is reached by stepping toward it)
  const SETS = process.env.CLOSE ? {
    guardC: ["X.addObs('guard', 0, z, 0)", [7, 5]],
    boarC: ["T.trapBoar(0, z, 0, null)", [7, 3]],
    stakeC: ["X.addObs('stakepit', 0, z, 0); const o = X.OBS[X.OBS.length - 1]; o.tr = { init: true, e: 0, snd: true, A: -99 }", [6]],
    stakeO: ["X.addObs('stakepit', 0, z, 0)", [6]],
    bearC: ["X.addObs('beartrap', 0, z, 0)", [5]],
    volC: ["T.trapVolley(z, 0, [-1, 1]); window.__V = X.OBS.find((o) => o.kind === 'volleyvis')", [30, 9, 4]]
  } : {
    axe: ["T.trapAxeGate(z, 0, [0])", [44, 26, 14, 6]],
    axe2: ["T.trapAxeGate(z, 0, [-1, 1])", [14]],
    treeC: ["T.trapTree(z, 0, ['F', 'F', 'f'])", [58, 46, 40, 14]],
    treeA: ["T.trapTree(z, 0, ['F', 'F', 'F'])", [14]],
    treeM: ["T.trapTree(z, 0, ['F', 'f', '.'])", [14]],
    volley: ["T.trapVolley(z, 0, [-1, 1])", [64, 24, 18, 8]],
    boar: ["T.trapBoar(0, z, 0, 1)", [62, 40, 22, 8]],
    log: ["T.trapLog(0, z, 0, 1)", [24, 12, 5]],
    stake: ["X.addObs('stakepit', 0, z, 0)", [50, 14]],
    guard: ["X.addObs('guard', 0, z, 0)", [40, 12]],
    bear: ["X.addObs('beartrap', 0, z, 0)", [8]],
    pad: ["X.addObs('bounceshroom', 0, z, 0)", [36, 14]],
    pads: ["X.addObs('springshroom', 1, z, 0); X.addObs('boostpad', -1, z, 0); X.addObs('bounceshroom', 0, z, 0)", [22]]
  };
  for (const [name, [code, as]] of Object.entries(SETS)) {
    if (only && !only.split(',').includes(name)) continue;
    for (const a of as) {
      await prep();
      const r = await page.evaluate(([code, a]) => {
        const X = window.__px(), T = X.trap; const A0 = a + 20; const z = X.dist + A0;
        try { eval(code); } catch (e) { return 'ERR ' + e; }
        // step toward the trap until it is a metres away (the visual state is reached the way a player would see it)
        let n = 0; while (X.dist < z - a && n++ < 4000) { X.update(1 / 60); }
        X.setSpeed(0); for (let i = 0; i < 3; i++) X.update(1 / 60); X.render(1 / 60);
        let extra = '';
        if (window.__V) { const U = window.__V.obj.userData, v = new X.THREE.Vector3(); extra = ' archers ' + U.archers.map((q) => { q.getWorldPosition(v); return q.visible + ':' + v.x.toFixed(1) + ',' + v.y.toFixed(1) + ',' + v.z.toFixed(1); }).join(' ') + ' arrowsVis ' + U.arrows.flat().filter((q) => q.visible).length; const q = U.arrows.flat().find((q) => q.visible); if (q) { q.getWorldPosition(v); extra += ' arr0 ' + v.x.toFixed(1) + ',' + v.y.toFixed(1) + ',' + v.z.toFixed(1); } window.__V = null; }
        return 'a=' + (z - X.dist).toFixed(1) + extra;
      }, [code, a]);
      await page.screenshot({ path: `${outDir}/${name}_${a}.png` });
      console.log(name, a, r);
    }
  }
  if (!only || only.includes('tg')) {
    await prep();
    const plan = await page.evaluate(() => { const X = window.__px(), T = X.trap; T.TG.next = 0; X.setSpeed(15); const z0 = X.dist + 2, ok = T.tgPlan(z0, 3000); return { ok, zA: T.TG.zA, zF: T.TG.zF, zB: T.TG.zB, side: T.TG.side, atk: T.TG.atk.map((o) => [o.kind, o.lane, +((o.z1 + o.z2) / 2).toFixed(1)]) }; });
    console.log('tg plan', JSON.stringify(plan));
    const marks = [['intro', plan.zA + 6], ['overtake', plan.zA + 60]];
    for (const [k, l, z] of plan.atk) { if (k === 'tg_rock') { marks.push(['rock_wind_' + Math.round(z), z - 40]); marks.push(['rock_fly_' + Math.round(z), z - 24]); marks.push(['rock_land_' + Math.round(z), z - 10]); } else { marks.push(['wave_jump_' + Math.round(z), z - 30]); marks.push(['wave_' + Math.round(z), z - 12]); } }
    marks.push(['fin_kneel', plan.zF - 38], ['fin_raise', plan.zF - 30], ['fin_strike', plan.zF - 16], ['fin_pass', plan.zF - 4], ['fin_after', plan.zF + 14]);
    marks.sort((a, b) => a[1] - b[1]);
    for (const [nm, zt] of marks) {
      const r = await page.evaluate((zt) => { const X = window.__px(); X.setSpeed(15); let n = 0; while (X.dist < zt && n++ < 20000) X.update(1 / 60); X.render(1 / 60); const T = X.trap.TG; return { d: +X.dist.toFixed(1), on: T.on, vis: T.obj && T.obj.visible, x: T.obj && +T.obj.position.x.toFixed(2), z: T.obj && +T.obj.position.z.toFixed(1), state: X.STATE }; }, zt);
      await page.screenshot({ path: `${outDir}/tg_${nm}.png` });
      console.log('tg', nm, JSON.stringify(r));
    }
  }
  console.log(logs.filter((l) => l.includes('pageerror') || l.includes('[error]')).join('\n'));
  await close();
})();
