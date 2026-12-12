// V8-D…G checks and pictures for one of the new lands: node k8shot.js <root> <outDir> <theme 4..7>
// the land is registered (every obstacle, trap, enemy and event kind has a model; its own textures and far bands), its road by day and
// night, its boss (each attack, the final strike), its big event (each wave, its sky), its traps and small enemy staged on a clear road
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, thS] = process.argv.slice(2);
  const th = +(thS || 4), W0 = th * 3000;   // the first loop keeps the story's order: world th is theme th
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const fastUntil = (cond, max = 12000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);
  const until = async (cond, max = 3000) => { for (let i = 0; i < max; i += 3) { if (await ev(cond)) return true; await step(3); } return false; };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const st = () => ev('JSON.stringify({ d: Math.round(dist), th: curTheme, night: NIGHT, cr: CR.on && CR.kind, bio: BIO.on, bk: +BIO.k.toFixed(2), fin: FIN.ph, obs: OBS.filter((o) => !o.gone && o.z2 > dist - 4 && o.z1 < dist + 60).map((o) => o.kind).join(",") })');
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png') }); console.log('shot', n, await st()); };

  // ---- 1. registered
  const reg = JSON.parse(await ev(`(() => {
    const th = ${th}, K = K8[th]; if (!K) return JSON.stringify({ none: true });
    const kinds = new Set([...K.low, ...K.high, ...K.small, ...K.roofLow, ...K.roofHigh, ...Object.values(K.trap || {}), ...(K.row || []).filter((k) => typeof k === 'string'), K.minion && K.minion[0]].filter(Boolean));
    const miss = [...kinds].filter((k) => !OBK[k] || !(NEW_OB[k] || TRAP_OBJ[k] || TRAP_NONE.has(k) || OBK[k].t === 'pit'));
    const pits = [...kinds].filter((k) => OBK[k] && OBK[k].t === 'pit' && !K8_PIT[k]);
    const props = Object.keys(K.props || {}).filter((n) => !PROP_NAMES.includes(n));
    return JSON.stringify({ name: THEME_NAME[th], miss, pits, props, road: TEX.road[th] !== TEX.road[K8_BASE[th]], ground: TEX.ground[th] !== TEX.ground[K8_BASE[th]], far: FAR[th].bands.length, song: !!SONGS[th].leadP, slot: (CR_SLOTS[th] || [])[0], pal: PAL.NW, lut: palOf(th) });
  })()`));
  console.log('registered', JSON.stringify(reg));
  ok(!reg.none && reg.name === (await ev(`K8[${th}].name`)), 'the land is registered: ' + reg.name);
  ok(reg.miss.length === 0 && reg.pits.length === 0 && reg.props.length === 0, 'every kind has a model ' + JSON.stringify([reg.miss, reg.pits, reg.props]));
  ok(reg.road && reg.ground && reg.far === 2 && reg.song, 'own road, ground, far bands and song');

  // ---- 2. the road, by day and by night (the day turns every 1.4 km)
  await ev('PIXRUN.god(true); PIXRUN.start()');
  const dayAt = (want) => { for (let d = W0 + 700; d < W0 + 2900; d += 50) { const p = (((d + 84) % 1400) + 1400) % 1400 / 1400; if (want === 'day' ? p > 0.18 && p < 0.34 : p > 0.62 && p < 0.8) return d; } return W0 + 900; };
  for (const [d, label] of [[dayAt('day'), 'road_day'], [dayAt('day') + 140, 'road_day2'], [dayAt('night'), 'road_night']]) {
    await ev(`PIXRUN.jump(${d}); BIG.ankaW = BIG.realmW = BIG.horseW = Math.floor(${d} / WORLD_LEN)`); await step(100);
    ok(await ev('curTheme') === th, label + ': in the land (theme ' + await ev('curTheme') + ')');
    await shot(label);
  }

  // ---- 3. the boss: opens the land, each attack, the final strike
  const slot = reg.slot && reg.slot[1];
  if (slot) {
    await ev(`PIXRUN.jump(${W0 + 60})`);
    const got = await fastUntil(`CR.on && CR.kind === '${slot}'`, 30000);
    ok(got, 'the boss ' + slot + ' opens the land at ' + (await ev('Math.round(CR.zA - ' + W0 + ')')) + ' m');
    if (got) {
      await fastUntil('CR.st === 1', 30000); await step(24); await shot('boss_1intro');
      const atk = JSON.parse(await ev('JSON.stringify(CR.atk.map((o) => [o.kind, Math.round((o.z1 + o.z2) / 2)]).sort((a, b) => a[1] - b[1]))'));
      let i = 0;
      for (const [k, z] of atk) { i++; await until(`dist > ${z - 13}`, 4000); await shot('boss_2atk' + i + '_' + k); }
      const opened = await fastUntil("FIN.ph === 'in'", 60000); ok(opened, 'the final strike opens');
      await until("FIN.ph === 'win'"); await step(6); await shot('boss_3window');
      await page.keyboard.press('ArrowLeft'); await until("FIN.ph === 'hit'", 300); await step(4);
      ok(await ev("FIN.ph === 'hit' || FIN.ph === 'done'"), 'the strike hits ' + await ev('FIN.ph'));
      await shot('boss_4hit');
    }
  }

  // ---- 4. the big event: after the realm, each wave, its own sky
  if (await ev(`!!K8[${th}].event`)) {
    await ev(`PIXRUN.jump(${W0 + 1700}); BIG.ankaW = BIG.realmW = Math.floor(${W0 + 1700} / WORLD_LEN)`);
    const got = await fastUntil('BIO.on', 30000);
    ok(got, 'the event is planned at ' + (await ev('Math.round(BIO.zA - ' + W0 + ')')) + ' m');
    if (got) {
      await fastUntil('BIO.st === 1', 30000); await step(30); await shot('event_1intro');
      const atk = JSON.parse(await ev('JSON.stringify(OBS.filter((o) => o.z1 > BIO.zA && o.z2 < BIO.zB && (o.type === "wall" || o.type === "deco") && o.kind !== "cr_markvis").map((o) => [o.kind, Math.round((o.z1 + o.z2) / 2)]).sort((a, b) => a[1] - b[1]))'));
      const seen = new Set(); let i = 0;
      for (const [k, z] of atk) { if (seen.has(k + Math.round(z / 30))) continue; seen.add(k + Math.round(z / 30)); i++; if (i > 6) break; await until(`dist > ${z - 15}`, 4000); await shot('event_2wave' + i + '_' + k); }
      ok(await ev('BIO.k > 0.6'), 'the event sky is up (' + await ev('BIO.k.toFixed(2)') + ')');
    }
  }

  // ---- 5. traps and the small enemy, each alone on a clear road
  const prep = (d) => ev(`(() => { PIXRUN.jump(${d}); const X = window.__px(); X.resetSpawner(${d}); const w = Math.floor(${d} / WORLD_LEN); BIG.ankaW = BIG.realmW = BIG.horseW = w; BIG.lastZ = ${d}; ANKA.ph = 'off'; HORSE.ph = 'off'; if (ANKA.R) ANKA.R.root.visible = false; X.setSpeed(14); for (let i = 0; i < 60; i++) X.update(1 / 60); for (const o of X.OBS) X.poolPut(o.obj); X.OBS.length = 0; X.COINS.length = 0; CR.on = false; BIO.on = false; return dist; })()`);
  const STAGE = [['trapG', "v6Trap('G', 0, z, TH, 1)", [40, 18, 6]], ['trapY', "v6Trap('Y', 0, z, TH, 1)", [40, 14, 6]], ['trapO', "v6Trap('O', 0, z, TH, 1)", [34, 14, 4]],
    ['minion', 'mnAdd(0, z, TH, 1)', [40, 22, 10, 4]], ['rowLow', 'trapRow(z, TH, false)', [16]], ['rowHigh', 'trapRow(z, TH, true)', [16]]];
  for (const [name, code, as] of STAGE) for (const a of as) {
    const d0 = await prep(W0 + 1000);   // past the boss, before the event (and no Zümrüdüanka)
    const r = await ev(`(() => { const z = dist + ${a + 26}, TH = ${th}; try { ${code}; } catch (e) { return 'ERR ' + e.message; } return OBS.map((o) => o.kind).join(','); })()`);
    if (String(r).startsWith('ERR')) { ok(false, name + ' ' + r); break; }
    await until(`dist > ${d0} + 26 - 0.5`, 600); await step(1);
    await shot(name + '_' + a);
  }
  const er = errors(logs);
  ok(er.length === 0, 'errors ' + JSON.stringify(er));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
