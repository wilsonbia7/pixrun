import re
p = 'work/index.html'
s = open(p, encoding='utf-8').read()
TEXJS = open('scripts/nebula_tex.js', encoding='utf-8').read()
MODJS = open('scripts/nebula_models.js', encoding='utf-8').read()
LOGJS = open('scripts/nebula_logic.js', encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)

def before(anchor, text):
    rep(anchor, text + anchor)

def after(anchor, text):
    rep(anchor, anchor + text)

# ---- new modules
before('function buildSprites() {', TEXJS + '\n')
before('/* ===== Pixrun 3D · player (logic + articulated jelly slime)', MODJS + '\n' + LOGJS + '\n')

# ---- save
rep("quality: 'auto', qAuto: 0, fps: false };", "quality: 'auto', qAuto: 0, fps: false, shards: 0 };")

# ---- sky: richer nebula clouds for world 4
rep('uniform vec4 moonP; uniform float neb;\nvarying vec2 vUv;', 'uniform vec4 moonP; uniform float neb; uniform float nebX;\nvarying vec2 vUv;')
after('      col = mix(col, vec3(0.25, 0.55, 0.95), neb * smoothstep(0.62, 0.98, nb) * 0.25);\n    }\n',
      '    if (nebX > 0.0) {   // v0.12 Nebula world: drifting magenta / teal gas clouds and a gold dust lane\n'
      '      vec2 q = vec2(uv.x * 3.0 + time * 0.004, uv.y * 2.2);\n'
      '      float n1 = sin(q.x * 2.1 + sin(q.y * 3.3 + q.x * 0.7) * 1.7) * 0.5 + 0.5;\n'
      '      float n2 = sin(q.x * 4.7 - q.y * 5.1 + sin(q.x * 1.3) * 2.0) * 0.5 + 0.5;\n'
      '      float cm = smoothstep(0.35, 1.0, n1 * n2 * 1.6) * smoothstep(0.0, 0.35, t);\n'
      '      col = mix(col, mix(vec3(0.95, 0.35, 0.75), vec3(0.25, 0.85, 0.85), n2), cm * nebX * 0.45);\n'
      '      float sw = exp(-pow((uv.y - 0.55 - 0.15 * sin(uv.x * 3.0)) * 9.0, 2.0)) * (0.5 + 0.5 * sin(fp.x * 0.11 + fp.y * 0.05));\n'
      '      col = mix(col, vec3(1.0, 0.82, 0.45), sw * nebX * 0.18);\n'
      '    }\n')
rep('    flash: { value: 0 }, glitch: { value: 0 },', '    nebX: { value: 0 }, flash: { value: 0 }, glitch: { value: 0 },')
rep("'moonP', 'neb']) skyMat.uniforms[k]", "'moonP', 'neb', 'nebX']) skyMat.uniforms[k]")

# ---- textures
rep('  for (const t of [...TEX.road, TEX.roadE, ...TEX.ground]) t.magFilter = THREE.LinearFilter;\n  for (const t of [...TEX.road, TEX.roadE]) t.wrapS = t.wrapT = THREE.RepeatWrapping;',
    '  TEX.road.push(tex(nebulaRoadCanvas(false), 0, 0, true)); TEX.roadNE = tex(nebulaRoadCanvas(true), 0, 0, true); TEX.ground.push(tex(nebulaGroundCanvas(), 12, 2, true));\n'
    '  for (const t of [...TEX.road, TEX.roadE, TEX.roadNE, ...TEX.ground]) t.magFilter = THREE.LinearFilter;\n  for (const t of [...TEX.road, TEX.roadE, TEX.roadNE]) t.wrapS = t.wrapT = THREE.RepeatWrapping;')
rep("    [tex(ridgeCanvas(87, 1024, 80, 'crag'), 0, 0, true), tex(ridgeCanvas(88, 1024, 120, 'crag'), 0, 0, true)]\n  ];",
    "    [tex(ridgeCanvas(87, 1024, 80, 'crag'), 0, 0, true), tex(ridgeCanvas(88, 1024, 120, 'crag'), 0, 0, true)],\n    [tex(farSpireCanvas(89, 1024, 100), 0, 0, true), tex(farSpireCanvas(90, 1024, 130), 0, 0, true)]\n  ];")

# ---- the light-pool falloff texture was built but never bound (pools drew as hard squares)
rep('  TEX.pool = tex(poolCanvas(), 0, 0, true);\n', '  TEX.pool = tex(poolCanvas(), 0, 0, true); MAT.pool.map = TEX.pool; MAT.pool.needsUpdate = true;\n')

# ---- builders dispatch to the world-4 versions
rep("(kind === 'plankgap' || kind === 'spikepit' || kind === 'deeppool' ? buildZonePit : buildPit)(kind)", "(kind === 'voidpit' ? buildVoidPit : kind === 'plankgap' || kind === 'spikepit' || kind === 'deeppool' ? buildZonePit : buildPit)(kind)")
after('function buildBlock(th, mover, L) {\n', '  if (th === 3) return buildNebBlock(mover, L);\n')
after('function buildRamp(th) {\n', '  if (th === 3) return buildNebRamp();\n')
after('function buildTile(th, variant) {\n', '  if (th === 3) return buildNebTile(variant);\n')

# ---- music
rep("  const root = song.bassN[bar];\n  if (song.style === 'space')", "  if (song.style === 'nebula') { nebStep(song, bar, s, t, sd); return; }\n  const root = song.bassN[bar];\n  if (song.style === 'space')")

# ---- 4 worlds, 8 km rotation
rep('function themeAt(wz) { return Math.floor(Math.max(0, wz) / WORLD_LEN) % 3; }', 'function themeAt(wz) { return Math.floor(Math.max(0, wz) / WORLD_LEN) % NTH; }')

# ---- lighting / sky bodies
after('  if (MAT_ROAD) MAT_ROAD[2].emissiveIntensity = 0.55 + N * 0.45;\n', '  if (MAT_ROAD) MAT_ROAD[3].emissiveIntensity = 0.5 + N * 0.5;\n')
rep('u.nightF.value = moon ? 1 : clamp((N - 0.25) / 0.6, 0, 1);', 'u.nightF.value = moon ? 1 : th === 3 ? Math.max(0.6, clamp((N - 0.25) / 0.6, 0, 1)) : clamp((N - 0.25) / 0.6, 0, 1); u.nebX.value = th === 3 ? 1 : 0;')
rep('  for (let i = 0; i < 3; i++) {\n    const f = FAR[i]; if (!f) continue;', '  for (let i = 0; i < NTH; i++) {\n    const f = FAR[i]; if (!f) continue;')
rep('  if (PLANET) { PLANET.visible = th === 0; PLANET.position.set(camera.position.x - 92, camera.position.y + 96, camera.position.z - 480); }',
    '  if (PLANET) { const nb = th === 3; PLANET.visible = th === 0 || nb; PLANET.material.color.setHex(nb ? 0xffc8f0 : 0xffffff); PLANET.scale.set(nb ? 150 : 104, nb ? 94 : 65, 1); PLANET.position.set(camera.position.x + (nb ? 70 : -92), camera.position.y + (nb ? 120 : 96), camera.position.z - 480); }')
rep('  if (BIGMOON) { BIGMOON.visible = th === 1; BIGMOON.position.set(camera.position.x + 96, camera.position.y + 110, camera.position.z - 480); }',
    '  if (BIGMOON) { const nb = th === 3; BIGMOON.visible = th === 1 || nb; BIGMOON.material.color.setHex(nb ? 0xb8e8ff : 0xffffff); BIGMOON.scale.setScalar(nb ? 34 : 52); BIGMOON.position.set(camera.position.x + (nb ? -110 : 96), camera.position.y + (nb ? 80 : 110), camera.position.z - 480); }')
rep('  for (let th = 0; th < 3; th++) if (FAR[th]) for (const b of FAR[th].bands)', '  for (let th = 0; th < NTH; th++) if (FAR[th]) for (const b of FAR[th].bands)')
rep("MAT_ROAD = TEX.road.map((t, i) => toon(i === 2 ? { map: t, vertexColors: true, emissiveMap: TEX.roadE, emissive: 0xffffff, emissiveIntensity: 0.6 } : { map: t, vertexColors: true }, i === 2 ? {",
    "MAT_ROAD = TEX.road.map((t, i) => toon(i >= 2 ? { map: t, vertexColors: true, emissiveMap: i === 3 ? TEX.roadNE : TEX.roadE, emissive: 0xffffff, emissiveIntensity: 0.6 } : { map: t, vertexColors: true }, i >= 2 ? {")

# ---- props
rep("boardCanvas([SIGN_TXT[th][i]], th === 2 ? 'metal' : 'wood')", "boardCanvas([SIGN_TXT[th][i]], th >= 2 ? 'metal' : 'wood')")
rep("const post = isBill ? 'billframe' : th === 2 ? 'signpostm' : 'signpost';", "const post = isBill ? 'billframe' : th >= 2 ? 'signpostm' : 'signpost';")
after('function makeProp(name) {\n', "  if (name.startsWith('neb_')) return makeNebProp(name);\n")
after('function propFor(th, s) {\n', '  if (th === 3) return nebProp(s);\n')
rep('  obj.position.set(p.x, 0, 0); obj.rotation.set(0, p.ry || 0, 0);', '  obj.position.set(p.x, p.y || 0, 0); obj.rotation.set(0, p.ry || 0, 0);')
rep('  PROPS.push({ obj, z, side, n: p.n });', '  PROPS.push({ obj, z, side, n: p.n, x: p.x, y: p.y || 0, ry: p.ry || 0 });')
rep('PC.fl = PC.fr = z0 - 20;', 'PC.fl = PC.fr = z0 - 20; PC.dp = Math.ceil(Math.max(0, z0) / 100) * 100;')
rep("      if (th === 1) { addProp({ n: 'cliff'", "      if (th === 3) PC[bk] += nebBack(z, side);\n      else if (th === 1) { addProp({ n: 'cliff'")
rep("      if (th === 0) { addProp({ n: 'bigm'", "      if (th === 3) PC[fk] += nebFar(z, side);\n      else if (th === 0) { addProp({ n: 'bigm'")
rep('PC[fk] += rnd(20, 40); }\n    }\n  }\n}', 'PC[fk] += rnd(20, 40); }\n    }\n  }\n  nebPosts(lim);\n}')
rep('    if (u.pool) u.pool.visible = nightF > 0.05;\n  }\n}', '    if (u.pool) u.pool.visible = nightF > 0.05;\n    if (u.neb) nebAnimProp(p, u);\n  }\n}')
rep('const FAR = [null, null, null], CLOUDS = [];', 'const FAR = [null, null, null, null], CLOUDS = [];')
after("  FAR[2] = { bands: [mkBand(TEX.far[2][0], 300, 60, -26), mkBand(TEX.far[2][1], 440, 120, -44)] };\n",
      "  FAR[3] = { bands: [mkBand(TEX.far[3][0], 300, 70, -24), mkBand(TEX.far[3][1], 440, 130, -44)] };\n")
rep('  for (let th = 0; th < 3; th++) { const f = FAR[th]; if (!f) continue;', '  for (let th = 0; th < NTH; th++) { const f = FAR[th]; if (!f) continue;')

# ---- spawner
rep('const NOSE_B = [0.05, 0, 0.5], NOSE_M = [0.85, 0.55, 0.5];', 'const NOSE_B = [0.05, 0, 0.5, 0.05], NOSE_M = [0.85, 0.55, 0.5, 0.3];')
rep('function addPU(lane, z) {\n  const type = randomPU();', "function addPU(lane, z) {\n  const type = themeAt(z) === 3 && Math.random() < 0.18 ? 'shield' : randomPU();   // Shield Cube (49): more frequent in the Nebula")
after('function obsObj(kind) {\n', '  const nb = nebObsObj(kind); if (nb) return nb;\n')
rep("plat = !ruin && th !== 2 && Math.random() < 0.45;", "plat = !ruin && th < 2 && Math.random() < 0.45;")
rep("        case 'J': addObs(kAt(kL, 'low', z + RR / 2), lane, z + RR / 2, th); coinArc(lane, z + RR / 2, k); break;",
    "        case 'J': addObs(kAt(kL, 'low', z + RR / 2), lane, z + RR / 2, th); coinArc(lane, z + RR / 2, k); if (th === 3 && Math.random() < 0.3) addRing(lane, z + RR / 2, 2.3); break;")
rep("        case 'K': addObs('crate', lane, z + RR / 2, th); break;", "        case 'K': addObs(th === 3 ? 'corecrate' : 'crate', lane, z + RR / 2, th); break;")
rep("        case 'P': addObs('bounceshroom', lane, z + RR / 2, th);", "        case 'P': addObs(th === 3 ? 'springpad' : 'bounceshroom', lane, z + RR / 2, th);")
rep('  if (chain.length) linkChain(chain, z0 + n * RR - RR / 2);\n}', '  if (chain.length) linkChain(chain, z0 + n * RR - RR / 2);\n  if (th === 3) nebPatternSign(rows, z0, kL);\n}')
after('    const len = rows ? rows.length * ROW * rowScale() : 24;\n',
      '    const wz = nebWarpAt(z0, len);\n    if (wz) { placeWarp(wz); if (wz - 12 - z0 > 6) coinLine(z0 + 2, Math.min(18, wz - 12 - z0)); SP.cursor = wz + 26; continue; }\n')
rep('    SP.cursor = gz + gap;\n  }\n}', '    SP.cursor = Math.max(gz + gap, SP.minNext || 0);\n  }\n}')
rep('SP.colZ = -1; SP.colOk = false;\n}', 'SP.colZ = -1; SP.colOk = false; nebResetSpawner();\n}')

# ---- collisions and interactives
rep("    if (o.kind === 'pendulum' && !pendOn(o)) continue;\n    if (PL.springAir && o.type !== 'pad') continue;",
    "    if (o.kind === 'pendulum' && !pendOn(o)) continue;\n    if (o.kind === 'spiketrap' && !spikesOn(o)) continue;\n    if (PL.springAir && o.type !== 'pad') continue;")
rep("if (o.kind === 'crate' && (PL.roll > 0", "if ((o.kind === 'crate' || o.kind === 'corecrate') && (PL.roll > 0")
rep("if (o.kind === 'crate') crateBreak(o, false); else burst(o);", "if (o.kind === 'crate' || o.kind === 'corecrate') crateBreak(o, false); else burst(o);")
rep('o.obj.position.y = o.theme === 2 ? 0.08', 'o.obj.position.y = o.theme >= 2 ? 0.08')
after('  for (const g of GATES) g.obj.position.set(0, 0, zOf(g.z));\n', '  nebSync();\n')
rep("function padTrigger(o) {\n  if (o.kind === 'bounceshroom') { bounceHop(o); return; }", "function padTrigger(o) {\n  if (o.kind === 'bounceshroom' || o.kind === 'springpad') { bounceHop(o); return; }\n  if (nebPad(o)) return;")
after('function advAfterPattern(gz) {\n', '  if (themeAt(gz) === 3) { nebAfterPattern(gz); return; }\n')
rep('function advUpdate(dt) {\n  advUpdate2(dt);', 'function advUpdate(dt) {\n  advUpdate2(dt); nebUpdate(dt);')
rep("      if (o.kind === 'spikelog') {\n        if (!o.init)", "      if (o.kind === 'spikelog' || o.kind === 'rollog') {\n        if (!o.init)")
rep('pick([0xc08850, 0x7a4a2e, 0xd8a83a, 0xa06a3a])', "pick(o.kind === 'corecrate' ? NEB_CRATE_C : [0xc08850, 0x7a4a2e, 0xd8a83a, 0xa06a3a])")
rep("  score += 30 * mult(); floatText('SANDIK!', W / 2, H * 0.4, 1.1, 0.8);", "  score += 30 * mult(); if (o.kind === 'corecrate') coreShards(o, x, wz); else floatText('SANDIK!', W / 2, H * 0.4, 1.1, 0.8);")

# ---- glide physics (vent): gravity x0.3 while falling, cancelled by landing or a fast-fall
rep('    PL.air = true; PL.vy -= GRAV * dt; PL.y += PL.vy * dt;\n', '    PL.air = true; PL.vy -= GRAV * (PL.glideT > 0 && PL.vy < 0 ? GLIDE_K : 1) * dt; PL.y += PL.vy * dt; if (PL.glideT > 0) PL.glideT -= dt;\n')
rep('function onLand(fallSpeed) {\n  PL.springAir = false; PL.hopTz = null;', 'function onLand(fallSpeed) {\n  PL.springAir = false; PL.hopTz = null; PL.glideT = 0;')
rep('PL.rollQ = true; PL.hopTz = null; if (PL.flip > 0) PL.flipQ = true; return; }', 'PL.rollQ = true; PL.hopTz = null; PL.glideT = 0; if (PL.flip > 0) PL.flipQ = true; return; }')

# ---- run lifecycle, HUD, game over
rep('resetPlayer(); clearPU(); resetSpawner(40);', 'resetPlayer(); nebReset(); clearPU(); resetSpawner(40);')
rep('  SAVE.coins += coinsRun;\n', '  SAVE.coins += coinsRun; SAVE.shards += NEB.shardsRun;\n')
after("  drawText(fmtInt(coinsRun), 46, 9, 9, 2, 'left', 8);\n", '  if (NEB.shardsRun > 0 || curTheme === 3) drawShardHud();\n')
rep('const w = Math.min(W - 24, 220), h = 236,', 'const ex = NEB.shardsRun > 0 ? 20 : 0, w = Math.min(W - 24, 220), h = 236 + ex,')
rep("['JETON', '+' + fmtInt(coinsRun), 9], ['EN İYİ', fmtInt(SAVE.best), 15]];", "['JETON', '+' + fmtInt(coinsRun), 9], ...(ex ? [['YILDIZ', '+' + fmtInt(NEB.shardsRun), 16]] : []), ['EN İYİ', fmtInt(SAVE.best), 15]];")
rep("drawText('YENİ REKOR!', W / 2, y + 134, 9, 2, 'center', 8);", "drawText('YENİ REKOR!', W / 2, y + 134 + ex, 9, 2, 'center', 8);")
rep("button('TEKRAR', x + 14, y + 156,", "button('TEKRAR', x + 14, y + 156 + ex,")
rep("button('MENÜ', x + 14, y + 198,", "button('MENÜ', x + 14, y + 198 + ex,")

# ---- events, ambience
rep('NIGHT || curTheme === 2', 'NIGHT || curTheme >= 2', 5)
rep("{ w: 2.5, c: () => curTheme === 2, f: () => sky({ k: 'whale'", "{ w: 2.5, c: () => curTheme >= 2, f: () => sky({ k: 'whale'")
rep("const vis = curTheme === 0 && STATE !== 'boot';", "const vis = (curTheme === 0 || curTheme === 3) && STATE !== 'boot';")
rep("['mush2', 'crystalB', 'rover'][themeAt(e.z)]", "['mush2', 'crystalB', 'rover', 'neb_column1'][themeAt(e.z)]")
rep('[0x9fe6ff, 0xffffff, 0xb8a0ff, 0x7ff6ff]];', '[0x9fe6ff, 0xffffff, 0xb8a0ff, 0x7ff6ff], [0xff8ad8, 0x9ff6ff, 0xffd27a, 0xb8a0ff]];')

# ---- warm-up of everything world 4 adds
rep('  for (let th = 0; th < 3; th++) for (let v = 0; v < 4; v++) tileGeo(th, v);', '  for (let th = 0; th < NTH; th++) for (let v = 0; v < 4; v++) tileGeo(th, v);')
rep("  for (let th = 0; th < 3; th++) {\n    tmp.push(poolGet('ramp:'", "  for (let th = 0; th < NTH; th++) {\n    tmp.push(poolGet('ramp:'")
after("  for (const n of PROP_NAMES) tmp.push(poolGet('p:' + n, () => makeProp(n)));\n",
      "  for (const n of NEB_PROPS) tmp.push(poolGet('p:' + n, () => makeProp(n)));\n  tmp.push(poolGet('warpgate', makeWarpGate), poolGet('nebring', makeRing));\n")
rep('  for (let th = 0; th < 3; th++) for (let i = 0; i < SIGN_TXT[th].length; i++)', '  for (let th = 0; th < NTH; th++) for (let i = 0; i < SIGN_TXT[th].length; i++)')

# ---- search meta (v0.12)
s, nm = re.subn(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="' + 'Pixrun is a portrait 3D endless runner for phones in chunky, bold-outlined pixel-art style: a colourful jelly slime runs three lanes through an alien mushroom jungle, a crystal canyon, a moon colony and a glowing nebula relic world with warp gates, falling meteors and gravity vents. Swipe to change lanes, jump, roll and fast-fall past logs, collapsing bridges, laser bars and pits, smash crates for coins and star shards, chain bounce mushrooms and glide. It has cel shading, a day and night cycle, power-ups and a glitchy monster chasing from behind, like Subway Surfers style lane runners.' + '">', s)
assert nm == 1, nm

left = [m.start() for m in re.finditer(r'th < 3\b', s)]
print('remaining "th < 3":', len(left))
open(p, 'w', encoding='utf-8').write(s)
print('p7 ok', len(s.splitlines()))
