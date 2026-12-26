// V33 checks (they take the place of the old arena's v20-v28 suites): node v33test.js <build> <outDir>
// lands of 1.5 km with the boss at the end, one touch one move, breakables, the fight engine (pause, death, revive, end),
// eleven attack sets of their own, the spoils, the smith, the tree, the road's fight missions, a fork on the road.
const { open, errors } = require('./lib'); let pass = 0, fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); c ? pass++ : fail++; if (!c) process.exitCode = 1; };
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, w: 390, h: 844 }); await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s), J = async (s) => JSON.parse(await ev(`JSON.stringify(${s})`));
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); if (i % 3 === 0) window.__ev('if (FG.on) fgView(1/60); RFX.slow = Math.max(0, RFX.slow - 0.05)'); } }, n);
  const until = async (c, n) => { for (let i = 0; i < n; i += 20) { if (await ev(c)) return true; await step(20); } return !!(await ev(c)); };
  // 1. the lands
  await ev('PIXRUN.god(true); startRun(); tutorialT = 0'); ok(await ev('WORLD_LEN') === 1500 && await ev('CAVE_L') === 120, 'the open road: lands of 1500 m');
  const bs = await J('[0,1,2,3,4,5,6,7,8].map((w) => lndBs(w))'); ok(bs.every((b) => b > 800 && b < 1400), 'each land ends with its boss ' + bs.map(Math.round));
  const kinds = await J('[0,1,2,3,4,5,6,7,8].map((w) => lndKind(w))'); ok(new Set(kinds).size >= 8, 'the bosses of nine lands differ ' + kinds);
  ok(await until('AYR.on', 1500), 'the first land lays its fork ' + Math.round(await ev('AYR.on ? AYR.zS : -1')));
  ok(await ev('lndPlanOf(0).tz.length') === 3 && await ev('LND.T.length') > 0, 'three hidden tamgas in the first land');
  // 2. one touch, one move: whatever the finger does after its swipe is not heard until it has lifted
  const sw = await page.evaluate(() => { window.__ev('window.__A = []; window.__da = doAction; doAction = (a) => { window.__A.push(a); }'); const c = document.querySelector('#c'), pn = performance.now; let now = 1000; performance.now = () => now;
    const pe = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: 5, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' }));
    const go = (P) => { window.__A.length = 0; let [x, y] = P[0]; pe('pointerdown', x, y); for (const p of P.slice(1)) { const x0 = x, y0 = y; for (let i = 1; i <= 6; i++) { now += 16; x = x0 + (p[0] - x0) * i / 6; y = y0 + (p[1] - y0) * i / 6; pe('pointermove', x, y); } } const o = window.__A.join(' '); pe('pointerup', x, y); now += 300; return o; };
    const r = [go([[200, 500], [150, 500], [210, 500]]), go([[200, 500], [200, 440], [200, 500], [200, 440]]), go([[200, 500], [250, 500], [250, 440]])]; window.__ev('doAction = window.__da'); performance.now = pn; return r; });
  ok(sw[0] === 'left' && sw[1] === 'up' && sw[2] === 'right', 'one touch is one move: ' + sw.join(' / '));
  // 3. a boss on the road: pause, death, revive, the missions, the spoils
  await ev('startRun(); tutorialT = 0; ENC.auto = false'); await step(60); await ev('PIXRUN.jump(lndBs(0) - 40)'); ok(await until('FG.on && FG.ph === "fight"', 1600), 'the gate brings the fight'); await step(40);
  await ev('PIXRUN.god(false); ARN.auto = false'); const S = 'JSON.stringify([STATE, FH.hp, FB.hp, FH.x, FB.x])';
  await ev('onButton("pause")'); const a = await ev(S); await step(90); ok(a === await ev(S) && a.includes('pause'), 'pause freezes the fight'); await ev('onButton("resume")'); await until('STATE === "run"', 300);
  const y0 = await J('YQ.r'); await ev('FH.st = "move"; ARN.perf += 2; ARN.brN += 1; ARN.skN += 3; ARN.comboMax = 17'); await step(4); const y1 = await J('YQ.r');
  ok(y1.anear === y0.anear + 2 && y1.rock === y0.rock + 1 && y1.crit === y0.crit + 3 && y1.weak >= 17, 'the fight feeds the road missions ' + JSON.stringify(y1));
  await ev('ACTIVE.shield = 1; FH.inv = 0; FH.hp = 1; FH.st = "move"; fgHit(50)'); await step(2); ok(await ev('STATE === "run" && FH.hp > 1 && !hasPU("shield")'), 'a shield brought from the road holds one killing blow');
  await ev('ACTIVE.shield = 0; GFT.nefes = GFT.anka = 0; FH.inv = 0; FH.shield = 0; FH.hp = 1; FH.st = "move"; fgHit(50)'); ok(await until('STATE === "revive"', 400), 'death offers a revive'); await ev('onButton("revive")'); ok(await until('STATE === "run" && FG.on && FG.ph === "fight" && FH.hp > 0', 400), 'KUT IŞIĞI: back inside the same fight');
  await ev('FH.inv = 99; FB.hp = 1; fgHurtBoss(9, 0, {})'); ok(await until('FG.ph === "loot"', 1500), 'the boss falls: the spoils open'); await step(100);
  ok(await ev('YQ.r.boss') === 1, 'the win counts for the missions'); ok(await ev('GL_.opts.length') === 3, 'three spoils to choose from'); const p0 = await ev('gsPow()'); 
  // with a real finger: through the page's own events, at the place where the button is drawn (calling the function hid a backdrop that swallowed every touch)
  const touch = async (id) => { const p = await J(`(() => { window.__px().render(1 / 60); const b = BTNS.filter((b) => b.id === '${id}').pop(), r = cvs.getBoundingClientRect(); return b ? { x: r.left + (b.x + b.w / 2) * r.width / W, y: r.top + (b.y + b.h / 2) * r.height / H } : null; })()`); if (!p) return false; await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up(); return true; };
  await step(60); ok(await touch('glSel1') && await ev('GL_.sel') === 1, 'a finger on the second spoil picks it'); ok(await touch('glSel2') && await ev('GL_.sel') === 2, 'and may change its mind'); ok(await touch('glWear') && await ev('GL_.done'), 'KUŞAN answers the finger'); ok(await until('!FG.on && STATE === "run"', 500), 'the road goes on'); ok(await ev('Object.keys(SAVE.inv).length') > 0 && await ev('gsPow()') > 0, 'the spoil is in the bag, power ' + p0 + ' → ' + await ev('gsPow()'));
  // 4. eleven sets of their own
  const sets = await J('ENC_BOSS.map((k) => [k, BOS[k].atk.map((a) => a.id + "|" + (a.n || "")), [...new Set(BOS[k].atk.map((a) => String(a.f || a.run)))].length])').catch(() => null);
  if (sets) { const all = sets.flatMap((s) => s[1].map((x) => s[0] + ':' + x)), nm = sets.flatMap((s) => s[1].map((x) => x.split('|')[1])).filter(Boolean); console.log('  ' + sets.map((s) => s[0] + ' ' + s[1].length).join(', '), all.length); ok(sets.length === 11 && sets.every((s) => s[1].length >= 5 && s[2] === s[1].length), 'eleven bosses, each move of a set is its own code'); ok(new Set(nm).size === nm.length, 'no two moves share a name (' + nm.length + ')'); const src = await J('ENC_BOSS.flatMap((k) => BOS[k].atk.map((a) => String(a.f || a.run)))'); ok(new Set(src).size === src.length, 'no two moves of any two bosses are the same code (' + src.length + ')'); } else ok(false, 'the attack sets could not be read');
  // 5. Meydan: a loss shows who won and what helps
  await ev('toMenu()'); await step(20); await ev('meyStart(["albasti"], 0)'); ok(await until('FG.on && FG.ph === "fight"', 1600), 'Meydan opens'); await ev('ARN.auto = false; FH.inv = 0; FH.hp = 1; fgHit(50)'); await until('STATE === "revive" || MEY.res', 600); if (await ev('STATE === "revive"')) await ev('onButton("giveup")'); ok(await until('MEY.res && !MEY.res.win', 600), 'the loss is written'); await page.evaluate(() => window.__px().render(1 / 60)); ok(!!(await ev('MEY.res.loss && MEY.res.loss.kind')), 'the result page knows the boss');
  await ev('toMenu()'); await step(30); ok(await ev('STATE') === 'menu' && !(await ev('FG.on || MEY.on')), 'back in the menu, nothing left on');
  // 6. growth: the smith never breaks, the tree and the attributes move the numbers
  const g = await J(`(() => { SAVE.inv = { kilic0: 1 }; SAVE.eq = { silah: 'kilic0' }; SAVE.mat = [999, 999, 999]; SAVE.coins = 1e7; SAVE.xp = 1e5; GSC = null; gs(); const o = [gsPow()]; const it = eqItem('silah'); let lv = [itUp(it.id)]; for (let i = 0; i < 80 && itUp(it.id) < 15; i++) { SAVE.mat = [999, 999, 999]; smithUp(it); lv.push(itUp(it.id)); } GSC = null; o.push(gsPow()); atAuto(); GSC = null; o.push(gsPow()); const t = treeBuy('w1'); GSC = null; o.push(gsPow()); return { o, lv, t }; })()`);
  ok(g.lv[g.lv.length - 1] === 15 && g.lv.every((v, i) => !i || v >= g.lv[i - 1]), 'the smith reaches +15 and never goes back (' + (g.lv.length - 1) + ' tries)'); ok(g.o[1] > g.o[0] && g.o[2] > g.o[1] && g.o[3] > g.o[2], 'smith, attributes and tree each raise the power ' + g.o);
  // 7. the story keeps its 3 km lands
  for (const ch of [1, 5, 8]) { await ev(`toMenu(); stPartBegin(${ch}, 0)`); await step(5); const s = await J('[WORLD_LEN, curTheme, stTheme(STORY.ch), dist, STORY.z0]'); ok(s[0] === 3000 && s[1] === s[2], 'story chapter ' + (ch + 1) + ' opens in its own land ' + JSON.stringify(s)); }
  await ev('toMenu(); startRun()'); ok(await ev('WORLD_LEN') === 1500, 'the open road is short again');
  // 8. the chaser: every land sends its own beast, and nothing of it ever fills the screen (up to V33 one look at the Shadow turned every other land's chaser into huge balls)
  const cz = await J(`(() => { const X = window.__px(), o = [], m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); PIXRUN.god(true); for (const l of [0, 1, 2, 3, 4, 5, 6, 7, 8]) { PIXRUN.jump(l * 1500 + 640); GL.t = 5; for (let i = 0; i < 46; i++) { X.update(1 / 60); X.render(1 / 60); } let big = 0; if (glMesh.visible) { glMesh.geometry.computeBoundingSphere(); for (let i = 0; i < glMesh.count; i++) { glMesh.getMatrixAt(i, m); m.decompose(p, q, s); big = Math.max(big, s.x * glMesh.geometry.boundingSphere.radius / Math.max(0.1, camera.position.z - p.z)); } } o.push([curTheme, chaserV(), Object.keys(CHB).filter((k) => CHB[k].root.visible).join(), +big.toFixed(2)]); } return o; })()`);
  ok(cz.length === 9 && cz.every((c) => String(c[1]) === c[2]), 'each land sends its own chaser ' + JSON.stringify(cz)); ok(cz.every((c) => c[3] < 0.2), 'its smoke stays small on the screen');
  const e = errors(logs); ok(e.length === 0, 'no page errors ' + JSON.stringify(e.slice(0, 3)).slice(0, 600)); console.log(`v33test: ${pass} passed, ${fail} failed`); await close();
})().catch((e) => { console.log('FAIL ' + e.message.slice(0, 900)); process.exit(1); });
