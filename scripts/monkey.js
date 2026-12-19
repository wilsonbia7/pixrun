// A monkey through the whole game: it taps the buttons on screen, swipes, plays, dies, comes back, and checks that
// nothing throws, nothing turns to NaN, and nothing piles up. node scripts/monkey.js build/<name> [seed] [rounds]
const { open, errors } = require('./lib');
(async () => {
  const seed = +(process.argv[3] || 1), rounds = +(process.argv[4] || 3000);
  const { page, logs, close } = await open(process.argv[2], { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  let rs = seed * 9973 + 7; const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) X.update(1 / 60); X.render(1 / 60); }, n);
  await ev('PIXRUN.god(false)');
  await step(30);
  const bad = [], seen = {}, btnSeen = {};
  let base = null;
  const check = async (r) => {
    const s = JSON.parse(await ev(`JSON.stringify({ st: STATE, x: PL.x, y: PL.y, d: dist, hp: HP.v, g: SAVE.coins, sc: scene.children.filter((o) => o.visible).length, all: scene.children.length, f: FTXT.length, p: (typeof PARTS !== 'undefined' ? PARTS.length : 0), hz: ARN_HAZ.length, arn: ARN.on, ph: ARN.ph, bq: BIGQ.length, hq: HINTQ.length })`));
    seen[s.st] = (seen[s.st] || 0) + 1;
    for (const k of ['x', 'y', 'd', 'hp', 'g']) if (typeof s[k] !== 'number' || !isFinite(s[k])) bad.push(r + ': ' + k + ' = ' + s[k] + ' in ' + s.st);
    if (s.f > 40) bad.push(r + ': ' + s.f + ' floating texts'); if (s.bq > 12) bad.push(r + ': ' + s.bq + ' big texts');
    if (s.hz > 40) bad.push(r + ': ' + s.hz + ' arena hazards'); if (s.hq > 8) bad.push(r + ': hint queue ' + s.hq);
    if (s.st === 'menu') { if (base === null) base = s.sc; else if (s.sc > base + 60) bad.push(r + ': visible scene grew to ' + s.sc + ' (menu base ' + base + ')'); }   // pools keep hidden objects; only what is drawn must not pile up
    if (s.all > 4000) bad.push(r + ': ' + s.all + ' objects in the scene');
    return s;
  };
  for (let r = 0; r < rounds; r++) {
    const st = await ev('STATE');
    const u = rnd();
    if (st === 'run' || st === 'arena') {
      // play: mostly moves, sometimes a tap on the screen (weak points, specials), sometimes the pause button
      if (u < 0.7) await ev(`doAction(${JSON.stringify(['left', 'right', 'up', 'down'][Math.floor(rnd() * 4)])})`);
      else if (u < 0.95) await ev(`tap(${Math.floor(rnd() * 360)}, ${Math.floor(rnd() * 640)})`);
      else await ev('(() => { const b = BTNS.find((b) => b.id === "pause"); if (b) tap(b.x + b.w / 2, b.y + b.h / 2); })()');
      // now and then a fight, a quick death or a long life
      if (rnd() < 0.004 && !(await ev('ARN.on'))) await ev(`meyStart([${JSON.stringify(['tg', 'atesdevi', 'karakus', 'evren', 'albasti', 'yelbegen'][Math.floor(rnd() * 6)])}], ${Math.floor(rnd() * 3)})`);
      if (rnd() < 0.003) await ev('PIXRUN.god(true)'); if (rnd() < 0.003) await ev('PIXRUN.god(false)');
      await step(1 + Math.floor(rnd() * 20));
    } else {
      const btns = JSON.parse(await ev('JSON.stringify(BTNS.map((b) => [b.id, b.x + b.w / 2, b.y + b.h / 2]))'));
      if (btns.length && u < 0.85) {
        const b = btns[Math.floor(rnd() * btns.length)]; btnSeen[b[0]] = (btnSeen[b[0]] || 0) + 1;
        await ev(`tap(${b[1]}, ${b[2]})`);
      } else if (u < 0.95) await ev(`tap(${Math.floor(rnd() * 360)}, ${Math.floor(rnd() * 640)})`);
      else await ev('typeof toMenu === "function" && STATE !== "run" && toMenu()');
      await step(2 + Math.floor(rnd() * 12));
    }
    if (r % 25 === 0) { const s = await check(r); if (r % 250 === 0) console.log(r, s.st, 'scene', s.sc, 'parts', s.p); }
    if (errors(logs).length) break;
  }
  await check(rounds);
  const errs = errors(logs);
  console.log('states', JSON.stringify(seen));
  console.log('buttons pressed', Object.keys(btnSeen).length, Object.keys(btnSeen).sort().join(' '));
  console.log(errs.length ? 'FAIL errors: ' + errs.slice(0, 3).join('\n') : 'PASS no page errors');
  console.log(bad.length ? 'FAIL ' + bad.slice(0, 12).join('\n') : 'PASS no NaN, nothing piled up');
  if (errs.length || bad.length) process.exitCode = 1;
  await close();
})();
