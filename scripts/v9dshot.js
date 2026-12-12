// V9-D checks: node v9dshot.js <root>
// every sound the game calls exists and plays (offline: no NaN, no clipping), each world's ambience (bed and events) sits under
// the music, every footstep kind, then live: the menu and run ambience, a world change crossfading it, footsteps on the hero's
// stride with the right surface (forest stone, Ak Buzul snow, a platform), a landing, the music ducked by a crash, the compressor
const { open } = require('./lib');
const fs = require('fs');
(async () => {
  const [root] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const evA = (s) => page.evaluate(async (s) => await window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const wait = (ms) => page.waitForTimeout(ms);

  // ---- 1. every sound the game asks for exists
  const src = fs.readFileSync(root + '/index.html', 'utf8');
  const called = [...new Set([...src.matchAll(/sfx\('([a-zA-Z0-9_]+)'\)/g)].map((m) => m[1]).concat([...src.matchAll(/snd: '([a-z]+)'/g)].map((m) => m[1]), ['gong', 'tick']))];
  const keys = await ev('Object.keys(SFX)');
  const miss = called.filter((n) => !keys.includes(n));
  ok(miss.length === 0, `all ${called.length} sounds the game calls exist` + (miss.length ? ' (missing: ' + miss + ')' : ''));
  // ---- 2. every sound plays
  const bad = [];
  for (const k of keys) {
    const r = await evA(`auOffline(2.6, () => SFX[${JSON.stringify(k)}]())`).catch((e) => ({ err: String(e) }));
    if (r.err || r.nan || r.peak >= 0.98 || r.peak < 0.002) bad.push(k + ':' + (r.err || r.peak.toFixed(3)));
  }
  ok(bad.length === 0, `all ${keys.length} sounds render (no NaN, not clipping, not silent)` + (bad.length ? ' ' + bad.join(' ') : ''));
  // ---- 3. the ambience of each world sits well under the music (the music: about 0.0095 above 200 Hz, through its 0.3 gain)
  const amb = [];
  for (let th = 0; th < 8; th++) {
    const r = await evA(`ambOffline(${th}, 9)`);
    amb.push(r.hp);
    ok(!r.nan && r.peak < 0.5 && r.hp > 0.0015 && r.hp < 0.0035, `world ${th} ambience: above 200 Hz ${r.hp.toFixed(4)}, rms ${r.rms.toFixed(4)}, peak ${r.peak.toFixed(2)}`);
  }
  // ---- 4. footsteps
  const kinds = await ev('Object.keys(STEPS)');
  const sp = [];
  for (const k of kinds) { const r = await evA(`stepOffline(${JSON.stringify(k)}, 6)`); sp.push(r.peak); ok(!r.nan && r.peak > 0.008 && r.peak < 0.12, `footstep ${k}: peak ${r.peak.toFixed(3)}, above 200 Hz ${r.hp.toFixed(4)}`); }
  ok(Math.max(...sp) / Math.min(...sp) < 4, 'no footstep kind is far louder than another');

  // ---- 5. live
  await page.keyboard.press('Shift'); await wait(500);
  ok(await ev('AU._duck && AU._comp instanceof DynamicsCompressorNode'), 'the ducking gain and the compressor are in the chain');
  ok(await ev('AMS.A && AMS.cur === 0 && Math.abs(AMS.lvl - 0.55) < 0.01'), 'the menu hears the forest softly');
  await ev('PIXRUN.god(true); PIXRUN.start()'); await wait(200); await step(5); await wait(100);
  ok(await ev('AMS.cur === 0 && AMS.lvl === 1'), 'the run hears it fully');
  const s0 = await ev('STEP.n'); await step(150);
  const s1 = await ev('STEP.n'), sec = 150 / 60;
  ok((s1 - s0) / sec > 2.5 && (s1 - s0) / sec < 6, `footsteps on the stride: ${((s1 - s0) / sec).toFixed(1)} a second`);
  ok(await ev("['stone', 'wood', 'water', 'roof'].includes(STEP.last)"), 'forest ground: ' + (await ev('STEP.last')));
  // Ak Buzul
  const dB = await ev('(() => { for (let d = 3000; d < 30000; d += 3000) if (themeAt(d + 400) === 6) return d + 400; return -1; })()');
  ok(dB > 0, 'found Ak Buzul at ' + dB);
  await ev(`PIXRUN.jump(${dB})`); await step(3); await wait(150);
  ok(await ev('curTheme === 6 && AMS.cur === 6'), 'the ambience follows the world (Ak Buzul)');
  const n0 = await ev('STEP.n'); await step(90);
  ok((await ev('STEP.n')) > n0 && (await ev('STEP.last')) === 'snow', 'snow underfoot in Ak Buzul');
  ok(await ev("(() => { const g = PL.ground; PL.ground = 1; const s = surfaceAt(); PL.ground = g; return s === 'roof'; })()"), 'a platform or a roof sounds hollow');
  ok(await ev("(() => { const r = REALM.on; REALM.on = true; const w = ambWant(); REALM.on = r; return w < 0.5; })()"), 'a realm halves the world\'s ambience');
  // no steps in the air
  await ev("PL.air = true"); const a0 = await ev('STEP.n'); await page.evaluate(() => { const X = window.__px(); for (let i = 0; i < 30; i++) { window.__ev('PL.air = true; PL.y = PL.ground + 1'); X.update(1 / 60); } });
  ok((await ev('STEP.n')) === a0, 'no footsteps in the air');
  await step(60);
  // ducking
  await ev("sfx('crash')"); await wait(150);
  ok((await ev('AU._duck.gain.value')) < 0.7, 'a crash ducks the music (' + (await ev('AU._duck.gain.value')).toFixed(2) + ')');
  await wait(2200);
  ok((await ev('AU._duck.gain.value')) > 0.9, 'and lets it back up');
  // death fades the ambience out, the menu brings the forest back
  await ev("GOD = false; die('crash')"); await wait(150);
  ok(await ev('AMS.lvl === 0'), 'death fades the ambience out');
  await ev("if (STATE === 'revive') finishRun(); toMenu()"); await wait(200);
  ok(await ev('AMS.cur === 0 && AMS.lvl > 0.5'), 'the menu brings the forest back');
  await ev('SAVE.sfx = false'); await wait(100);
  ok(await ev('AMS.lvl === 0'), 'sounds off: no ambience');
  await ev('SAVE.sfx = true');

  const errs = logs.filter((l) => /error|Uncaught/i.test(l));
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
