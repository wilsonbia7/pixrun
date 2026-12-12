# V8-D · eight worlds and Kül Dağı (v8d.js: the loop of eight lands, their order, palettes, light, sky, the land kits, the big event, Kaf
# Dağı; v8d_kul.js: Kül Dağı itself). The first loop keeps the story's order; later loops shuffle; the forest's Tepegöz follows the forest
p = 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
for f in ['buildTile(th, variant)', 'propFor(th, s)', 'v6Back(th, z, side)', 'v6Far(th, z, side)', 'buildBlock(th, mover, L)', 'buildRamp(th)', 'buildStep(th, L)',
          'tgNext(z)', 'lightFor(th)', 'fadeSky(a, b, k)', 'mnAdd(lane, zc, th, side)', 'v6Trap(ch, lane, zc, th, side)', 'trapRow(zc, th, high)', 'bigPlan(z0, nb)',
          'resetRun()', 'crUpdate(dt)', 'crReset()', 'updateLighting()', 'realmPlan(z0, nb, w, free)']:
    name, args = f.split('(', 1)
    rep('function ' + f + ' {', 'function ' + name + '__v8d(' + args + ' {')
rep("function makeProp(name) { return name.startsWith('sec:')", "function makeProp__v8d(name) { return name.startsWith('sec:')")
rep("const d = cached('pit:' + kind, () => (kind === 'voidpit' ? buildVoidPit :", "const d = cached('pit:' + kind, () => (K8_PIT[kind] ? K8_PIT[kind] : kind === 'voidpit' ? buildVoidPit :")
# eight lands; a world's land comes from the loop's order
rep("const NTH = 4;", "const NTH = 8;")
rep("function themeAt(wz) { return Math.floor(Math.max(0, wz) / WORLD_LEN) % NTH; }", "function themeAt(wz) { return worldTheme(Math.floor(Math.max(0, wz) / WORLD_LEN)); }")
rep("return { a: w % NTH, b: (w + 1) % NTH, k:", "return { a: worldTheme(w), b: worldTheme(w + 1), k:")
rep("if (Math.random() < k * k * 0.75) return (w + 1) % NTH; }", "if (Math.random() < k * k * 0.75) return worldTheme(w + 1); }")
rep("return (w - 1 + NTH) % NTH;\n  return w % NTH;\n}", "return worldTheme(w - 1);\n  return worldTheme(w);\n}")
rep("u.lutA.value = a; u.lutB.value = b; u.lutMix.value = k;", "u.lutA.value = palOf(a); u.lutB.value = palOf(b); u.lutMix.value = k;")
# the four new palettes (LUT 6-9; 4 and 5 stay the gold and shadow realms)
rep("""...ramp(3, 0.3, 0.6, 280, 300, 0.08, 0.13, 0.1)]
  ];""", """...ramp(3, 0.3, 0.6, 280, 300, 0.08, 0.13, 0.1)],
    // 6 · Kül Dağı: basalt black to ash, deep red to orange to yellow lava, ember, smoke violet, sulfur, cold steel
    () => [...ramp(9, 0.1, 0.84, 40, 60, 0.006, 0.016, 0.012), ...ramp(6, 0.35, 0.92, 25, 95, 0.14, 0.2, 0.14), ...ramp(3, 0.24, 0.44, 22, 30, 0.11, 0.14, 0.13),
      ...ramp(3, 0.28, 0.62, 300, 280, 0.02, 0.04, 0.03), ...ramp(2, 0.6, 0.8, 85, 95, 0.08, 0.1, 0.08), ...ramp(3, 0.25, 0.6, 250, 235, 0.03, 0.05, 0.04)],
    // 7 · Erlik'in Yeraltı: blue-black and violet stone, bone, sulfur-yellow acid, ember red, a cold ghost grey, rust
    () => [...ramp(7, 0.07, 0.62, 285, 300, 0.02, 0.05, 0.04), ...ramp(4, 0.55, 0.9, 80, 90, 0.015, 0.03, 0.02), ...ramp(4, 0.55, 0.95, 92, 100, 0.12, 0.17, 0.12),
      ...ramp(3, 0.25, 0.55, 20, 30, 0.08, 0.14, 0.12), ...ramp(2, 0.6, 0.85, 200, 190, 0.03, 0.05, 0.04), ...ramp(2, 0.3, 0.45, 45, 55, 0.04, 0.06, 0.05)],
    // 8 · Ak Buzul: deep blue shadow to snow white, ice cyan, slate, a rose-peach dusk, navy night, aurora teal-violet, sled wood
    () => [...ramp(7, 0.3, 0.98, 255, 230, 0.06, 0.05, 0.01), ...ramp(4, 0.5, 0.9, 210, 200, 0.06, 0.09, 0.05), ...ramp(4, 0.2, 0.6, 260, 250, 0.015, 0.03, 0.02),
      ...ramp(3, 0.6, 0.88, 10, 50, 0.06, 0.08, 0.05), ...ramp(2, 0.12, 0.25, 265, 270, 0.04, 0.06, 0.05), ...ramp(2, 0.55, 0.75, 185, 300, 0.1, 0.12, 0.1), ...ramp(2, 0.32, 0.5, 50, 60, 0.05, 0.07, 0.06)],
    // 9 · Taklamakan: sand pale to deep, mud brick, a turquoise sky, rose-orange dusk, dark shadow, dry khaki, violet night shade
    () => [...ramp(7, 0.3, 0.95, 55, 85, 0.05, 0.1, 0.05), ...ramp(4, 0.35, 0.7, 35, 45, 0.07, 0.11, 0.09), ...ramp(4, 0.45, 0.88, 240, 215, 0.08, 0.1, 0.05),
      ...ramp(3, 0.5, 0.82, 15, 55, 0.08, 0.12, 0.08), ...ramp(3, 0.12, 0.3, 40, 300, 0.03, 0.04, 0.04), ...ramp(2, 0.42, 0.62, 62, 72, 0.05, 0.07, 0.06),
      ...ramp(3, 0.22, 0.46, 285, 270, 0.035, 0.055, 0.045)]
  ];""")
# props, tiles, textures, far bands of the new lands
rep("else if (th === 1 || th === 2) PC[bk] += v6Back(th, z, side);", "else if (th === 1 || th === 2 || th >= 4) PC[bk] += v6Back(th, z, side);")
rep("else if (th === 1 || th === 2) PC[fk] += v6Far(th, z, side);", "else if (th === 1 || th === 2 || th >= 4) PC[fk] += v6Far(th, z, side);")
rep("TEX.ground.push(tex(nebulaGroundCanvas(), 12, 2, true));", "TEX.ground.push(tex(nebulaGroundCanvas(), 12, 2, true)); buildTex8();")
rep("  for (const row of TEX.far) for (const t of row) t.wrapS = THREE.RepeatWrapping;", "  far8Tex();\n  for (const row of TEX.far) for (const t of row) t.wrapS = THREE.RepeatWrapping;")
rep("MAT_ROAD = TEX.road.map((t, i) => toon(i >= 2 ?", "MAT_ROAD = TEX.road.map((t, i) => i >= 4 ? roadMat8(i, t) : toon(i >= 2 ?")
rep("FAR[3] = { bands: [mkBand(TEX.far[3][0], 300, 70, -24), mkBand(TEX.far[3][1], 440, 130, -44)] };", "FAR[3] = { bands: [mkBand(TEX.far[3][0], 300, 70, -24), mkBand(TEX.far[3][1], 440, 130, -44)] }; far8Bands(mkBand);")
rep("boardCanvas([SIGN_TXT[th][i]], th === 3 ? 'metal' : th === 2 ? 'brass' : 'wood')", "boardCanvas([SIGN_TXT[th][i]], signStyle(th))")
rep("const post = isBill ? 'billframe' : th === 3 ? 'signpostm' : th === 2 ? 'signpostc' : 'signpost';", "const post = isBill ? 'billframe' : signPost(th);")
rep("const post = th === 3 ? 'signpostm' : th === 2 ? 'signpostc' : 'signpost';", "const post = signPost(th);")
rep("boardCanvas([SEC_NAME[t][th]], th === 3 ? 'metal' : th === 2 ? 'brass' : 'wood')", "boardCanvas([SEC_NAME[t][th]], signStyle(th))")
rep("for (let th = 0; th < 4; th++) for (const t of SEC_TYPES) PROP_NAMES.push('sec:' + th + ':' + t);", "for (let th = 0; th < NTH; th++) for (const t of SEC_TYPES) PROP_NAMES.push('sec:' + th + ':' + t);")
# roof obstacles and springs in the new lands (no mushrooms on lava, ice or sand)
rep("if (th < 3) addObs(pick(ROOF_KINDS", "if (th !== 3) addObs(pick(ROOF_KINDS")
rep("addObs(th === 3 ? 'springpad' : 'bounceshroom'", "addObs(th >= 3 ? 'springpad' : 'bounceshroom'")
rep("addObs(Math.random() < 0.55 ? 'boostpad' : 'springshroom', pick(lanes), z, themeAt(z));", "addObs(Math.random() < 0.55 ? 'boostpad' : themeAt(z) >= 4 ? 'springpad' : 'springshroom', pick(lanes), z, themeAt(z));")
# no shooting stars under the ground
rep("if ((NIGHT || curTheme === 3) && starTimer <= 0)", "if (((NIGHT && curTheme !== 5) || curTheme === 3) && starTimer <= 0)")
rep("/* v3 · obstacle fit:", open('scripts/v8d.js').read() + "\n" + open('scripts/v8d_kul.js').read() + "\n/* v3 · obstacle fit:")
open(p, 'w').write(s)
print('mk_p35 ok')
