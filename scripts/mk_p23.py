# v6-D · the worlds: Harabe Ormanı (kept), Zehirli Bataklık (replaces the canyon), Saat Kulesi Harabeleri (replaces the moon colony),
# Kristal Çekirdek (the nebula, renamed, with the canyon's crystals). Each world has its own road, tiles, props, obstacles, pits, blocks,
# movers, ramps, sky, light, fog and palette
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def retire(name):
    rep("function " + name + "(", "function " + name + "__v5(")
for f in ['buildTile', 'buildBlock', 'buildRamp', 'makeProp', 'propFor', 'nebAnimProp']: retire(f)
js = '\n'.join(open('scripts/v6d_' + k + '.js').read() for k in 'abcd')
rep("/* v3 · obstacle fit:", js + "\n/* v3 · obstacle fit:")

# palette LUT: the swamp and the clock ruins get their own ramps
a = s.index("    // 1 · canyon at sunset"); b = s.index("    // 3 · nebula relic world")
assert s.count("    // 1 · canyon at sunset") == 1 and a < b
s = s[:a] + """    // 1 · poisoned swamp: murky teal water, moss and reed greens, wet wood and mud browns, toxic lime glow, violet fungi, bone, a rose dusk
    () => [...ramp(6, 0.12, 0.62, 230, 175, 0.03, 0.06, 0.05), ...ramp(6, 0.22, 0.78, 150, 112, 0.06, 0.12, 0.1), ...ramp(6, 0.2, 0.72, 40, 72, 0.04, 0.07, 0.05),
      ...ramp(3, 0.62, 0.94, 128, 112, 0.16, 0.2, 0.14), ...ramp(3, 0.3, 0.66, 305, 330, 0.08, 0.13, 0.11), ...ramp(3, 0.62, 0.9, 95, 85, 0.02, 0.035, 0.03), ...ramp(3, 0.45, 0.78, 20, 50, 0.07, 0.1, 0.08)],
    // 2 · clock-tower ruins: cool violet-grey stone, sandstone, brass and bronze, verdigris, ivy, deep red, a twilight sky, sunset orange, moonlight
    () => [...ramp(7, 0.14, 0.86, 285, 255, 0.015, 0.03, 0.02), ...ramp(4, 0.45, 0.82, 55, 75, 0.03, 0.05, 0.04), ...ramp(5, 0.32, 0.86, 45, 88, 0.06, 0.12, 0.1),
      ...ramp(3, 0.4, 0.72, 185, 170, 0.05, 0.07, 0.06), ...ramp(3, 0.3, 0.6, 140, 125, 0.05, 0.08, 0.07), ...ramp(2, 0.32, 0.5, 20, 25, 0.08, 0.1, 0.1),
      ...ramp(4, 0.2, 0.62, 290, 270, 0.05, 0.1, 0.08), ...ramp(3, 0.55, 0.86, 40, 65, 0.1, 0.13, 0.08), ...ramp(2, 0.5, 0.75, 250, 240, 0.06, 0.07, 0.06)],
""" + s[b:]

# textures: roads, grounds and horizon silhouettes of the two new worlds
rep("TEX.road = [tex(jungleRoadCanvas(), 0, 0, true), tex(canyonTrackCanvas(), 0, 0, true), tex(colonyDeckCanvas(false), 0, 0, true)];",
    "TEX.road = [tex(jungleRoadCanvas(), 0, 0, true), tex(swampRoadCanvas(), 0, 0, true), tex(clockRoadCanvas(false), 0, 0, true)];")
rep("TEX.roadE = tex(colonyDeckCanvas(true), 0, 0, true);", "TEX.roadE = tex(clockRoadCanvas(true), 0, 0, true);")
rep("TEX.ground = [tex(jungleGroundCanvas(), 12, 2, true), tex(canyonGroundCanvas(), 12, 2, true), tex(regolithCanvas(), 12, 2, true)];",
    "TEX.ground = [tex(jungleGroundCanvas(), 12, 2, true), tex(swampGroundCanvas(), 12, 2, true), tex(clockGroundCanvas(), 12, 2, true)];")
rep("[tex(ridgeCanvas(85, 1024, 100, 'mesa'), 0, 0, true), tex(ridgeCanvas(86, 1024, 130, 'mesa'), 0, 0, true)],",
    "[tex(swampRidge(85, 1024, 100, false), 0, 0, true), tex(swampRidge(86, 1024, 130, true), 0, 0, true)],")
rep("[tex(ridgeCanvas(87, 1024, 80, 'crag'), 0, 0, true), tex(ridgeCanvas(88, 1024, 120, 'crag'), 0, 0, true)],",
    "[tex(clockSkyline(87, 1024, 80, false), 0, 0, true), tex(clockSkyline(88, 1024, 120, true), 0, 0, true)],")

# light: no airless moon any more; the swamp lies under a low mist, the ruins under a clear sky; the road's amber cogs glow at night
rep("const p = dayPhase, T = THEMES[th], moon = th === 2;", "const p = dayPhase, T = THEMES[th], moon = false;")
rep("else { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.78 : Math.max(0.42 * elev, 0.14 + 0.26 * N); hemiI = lerp(0.5, 0.46, N); fogN = lerp(24, 16, N); fogF = lerp(185, 150, N); }",
    """else if (th === 1) { sunI = p < 0.5 ? (0.3 + 0.6 * elev) * 0.74 : Math.max(0.38 * elev, 0.14 + 0.24 * N); hemiI = lerp(0.52, 0.48, N); fogN = lerp(12, 9, N); fogF = lerp(118, 96, N); }
  else if (th === 2) { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.74 : Math.max(0.42 * elev, 0.14 + 0.26 * N); hemiI = lerp(0.48, 0.46, N); fogN = lerp(18, 13, N); fogF = lerp(165, 130, N); }
  else { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.78 : Math.max(0.42 * elev, 0.14 + 0.26 * N); hemiI = lerp(0.5, 0.46, N); fogN = lerp(24, 16, N); fogF = lerp(185, 150, N); }""")
rep("if (MAT_ROAD) MAT_ROAD[2].emissiveIntensity = 0.55 + N * 0.45;", "if (MAT_ROAD) MAT_ROAD[2].emissiveIntensity = 0.15 + N * 0.85;")
# sky objects: no Earth; the big moon hangs over the swamp, the ruins and the crystal core; clouds everywhere but the forest canopy
# the big moon rises only at night over the swamp and the ruins (no daytime eclipse, no second moon); the shader moon stays in the forest and the core
rep("BIGMOON.visible = th === 1 || nb;", "const bmA = th === 3 ? 1 : th >= 1 ? clamp((N - 0.2) / 0.35, 0, 1) : 0; BIGMOON.visible = bmA > 0.01; BIGMOON.material.opacity = bmA;")
rep("if (!moon && p >= 0.5) { const s = dirToScreen(SD, 9);", "if (!moon && p >= 0.5 && (th === 0 || th === 3)) { const s = dirToScreen(SD, 9);")
rep("if (EARTH) { const al = skyAlpha(2, a, b, k); EARTH.visible = al > 0.01; EARTH.material.transparent = al < 0.99; EARTH.material.opacity = al; }", "if (EARTH) EARTH.visible = false;")
rep("const a1 = skyAlpha(1, a, b, k), a3 = skyAlpha(3, a, b, k), nb = a3 > a1; BIGMOON.visible = a1 + a3 > 0.01; BIGMOON.material.opacity = a1 + a3;",
    "const a1 = (skyAlpha(1, a, b, k) + skyAlpha(2, a, b, k)) * clamp((nightF - 0.2) / 0.35, 0, 1), a3 = skyAlpha(3, a, b, k), nb = a3 > a1; BIGMOON.visible = a1 + a3 > 0.01; BIGMOON.material.opacity = a1 + a3;")
rep("{ const al = skyAlpha(1, a, b, k) + skyAlpha(3, a, b, k); for (const c of CLOUDS) c.visible = al > 0.01;",
    "{ const al = skyAlpha(1, a, b, k) + skyAlpha(2, a, b, k) + skyAlpha(3, a, b, k); for (const c of CLOUDS) c.visible = al > 0.01;")

# scenery layers behind the verge: stilt huts and cypresses / clock towers, walls and columns
rep("else if (th === 1) { addProp({ n: 'cliff', x: side * rnd(11.5, 13.5), mir: side > 0, ry: rnd(-0.08, 0.08) }, z, side); PC[bk] += rnd(6.5, 8.5); }",
    "else if (th === 1 || th === 2) PC[bk] += v6Back(th, z, side);")
a = s.index("      else if (th === 2) { const big = Math.random(); if (big < 0.35) addProp({ n: 'dome'")
b = s.index("\n", a)
s = s[:a] + "      else if (false) {}" + s[b:]
rep("else if (th === 1) { addProp({ n: 'hoodoo', x: side * rnd(18, 30), ry: rnd(0, 6.28) }, z, side, rnd(1.2, 2.2)); PC[fk] += rnd(18, 34); }",
    "else if (th === 1 || th === 2) PC[fk] += v6Far(th, z, side);")
rep("else { addProp({ n: 'moonrockP', x: side * rnd(24, 45), ry: rnd(0, 6.28) }, z, side, rnd(2, 4)); PC[fk] += rnd(20, 40); }",
    "else { PC[fk] += rnd(20, 40); }")

# signs: wooden boards in the forest and the swamp, brass plaques on iron posts in the ruins, metal plates in the crystal core
rep("metal: ['#1b1427', '#7d8bb0', '#aebbd8', 8],", "metal: ['#1b1427', '#7d8bb0', '#aebbd8', 8], brass: ['#2a1c10', '#9e7834', '#d0a650', 15],")
rep("style === 'wood' ? 8 : -1, g));", "style === 'wood' || style === 'brass' ? 8 : -1, g));")
rep("boardCanvas([SIGN_TXT[th][i]], th >= 2 ? 'metal' : 'wood');", "boardCanvas([SIGN_TXT[th][i]], th === 3 ? 'metal' : th === 2 ? 'brass' : 'wood');")
rep("const post = isBill ? 'billframe' : th >= 2 ? 'signpostm' : 'signpost';", "const post = isBill ? 'billframe' : th === 3 ? 'signpostm' : th === 2 ? 'signpostc' : 'signpost';")
rep("    case 'signpostm':", "    case 'signpostc': m.cyl(8, 0x3a3844, 0, 1.15, 0, 0.055, 2.3).cyl(8, 0x56525e, 0, 0.08, 0, 0.16, 0.16).cyl(8, 0x56525e, 0, 0.5, 0, 0.08, 0.1).sph(0xd0a650, 0, 2.36, 0, 0.08, 0.08, 0.08).box(0x3a3844, 0, 2.08, 0, 0.4, 0.04, 0.04); break;\n    case 'signpostm':")

# half-height steps: mossy stone in the swamp, pale ruin stone with a brass coping in the clock world
rep("[0x7a5636, 0x5e4028, 0x9a7a4a], [0x5c5866, 0x47434f, 0x8a8698]", "[0x6a5640, 0x54442f, 0x5a7a3a], [0x8e8898, 0x726c7c, 0xc8a050]")
rep("    if (th === 0) { m.sph(hash(i * 7) > 0.5 ? C.moss : C.moss2,", "    if (th === 2) m.box(pal[2], 0, H + 0.012, zc, 2.38, 0.03, 0.05);\n    if (th <= 1) { m.sph(hash(i * 7) > 0.5 ? C.moss : C.moss2,")

# pits of the new worlds
rep("kind === 'voidpit' ? buildVoidPit :", "kind === 'voidpit' ? buildVoidPit : kind === 'sw_mudpit' || kind === 'ck_crack' ? buildV6Pit :")

# sky and roadside events by world: no comets in daylight over the ruins; balbals stand in the forest and the ruins, not in the swamp
rep("{ w: 4, c: () => !NIGHT && curTheme <= 1, f: () => { const dir", "{ w: 4, c: () => !NIGHT && curTheme <= 2, f: () => { const dir")
rep("{ w: 4, c: () => NIGHT && curTheme !== 2, f: () => { const dir", "{ w: 4, c: () => NIGHT && curTheme <= 2, f: () => { const dir")
rep("{ w: 2.5, c: () => !NIGHT && curTheme <= 1, f: () => sky({ k: 'eagle'", "{ w: 2.5, c: () => !NIGHT && (curTheme === 0 || curTheme === 2), f: () => sky({ k: 'eagle'")
rep("{ w: 1, c: () => NIGHT || curTheme >= 2, f: () => sky({ k: 'comet'", "{ w: 1, c: () => NIGHT || curTheme === 3, f: () => sky({ k: 'comet'")
rep("{ w: 1.5, c: () => NIGHT || curTheme >= 2, f: () => { for (let i = 0; i < 9; i++) shootingStar", "{ w: 1.5, c: () => NIGHT || curTheme === 3, f: () => { for (let i = 0; i < 9; i++) shootingStar")
rep("if ((NIGHT || curTheme >= 2) && starTimer <= 0)", "if ((NIGHT || curTheme === 3) && starTimer <= 0)")
rep("{ w: 3, c: () => NIGHT && curTheme <= 1, f: () => addRoad('wolf'", "{ w: 3, c: () => NIGHT && curTheme <= 2, f: () => addRoad('wolf'")
rep("{ w: 3, c: () => curTheme <= 1, f: () => addRoad('balbal'", "{ w: 3, c: () => curTheme === 0 || curTheme === 2, f: () => addRoad('balbal'")
rep("{ w: 3, c: () => curTheme <= 1, f: () => addRoad('roost'", "{ w: 3, c: () => curTheme <= 2, f: () => addRoad('roost'")
# the grade's S-curve went negative above a luminance of 1.5 (lum * lum * (3 - 2 * lum)), so a very bright spot (a mover's headlight pool
# at night, a hot glow) came out black: curve only the 0..1 part and keep the rest linear
rep("float l2 = mix(lum, lum * lum * (3.0 - 2.0 * lum), gradeK * smoothstep(0.1, 0.34, lum));",
    "float lc = min(lum, 1.0); float l2 = mix(lum, lc * lc * (3.0 - 2.0 * lc) + (lum - lc), gradeK * smoothstep(0.1, 0.34, lum));")
# light pools of lamps and mover headlights: softer outside the forest (additive pools with bloom went white at night)
rep("MAT.pool.opacity = th === 0 ? 0.2 + N * 0.45 : N * 0.6;", "MAT.pool.opacity = th === 0 ? 0.2 + N * 0.45 : 0.05 + N * 0.34;")
open(p, 'w').write(s)
print('mk_p23 ok')
