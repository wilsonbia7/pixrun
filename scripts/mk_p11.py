# v2 · forest of the ruins, dramatic: golden-hour / moonlit light, low side sun, amber haze, slate road, deep foliage,
# muted mushroom caps with bioluminescent gills, braziers and broken pillars along the road; the cartoon planet and clouds go
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:80]); s = s.replace(a, b)

# --- light, sky, fog ---
rep("  { sky: [[0x3aa8ff, 0xc4f1ff], [0x5a3fa0, 0xffa36a], [0x0a0f2e, 0x24386a]], glow: 0xff8a5a, hemi: [[0xd8f4ff, 0x5f8f58], [0x4a5a98, 0x1a2a30]], sun: [0xfff4dc, 0xffb070, 0x9ab8ff], far: [[0x34a88c, 0x8f80e6], [0x123e3c, 0x272654]], neb: [0, 0.25], clouds: [0xffffff, 0x44507a] },",
    "  { sky: [[0x24405e, 0xe8a468], [0x2e2350, 0xff7848], [0x060a18, 0x173048]], glow: 0xff6a3a, hemi: [[0x8aa6c4, 0x2a3328], [0x3a5684, 0x0c1418]], sun: [0xffd6b0, 0xff9a5a, 0x9ab6ee], far: [[0x2c4652, 0x4c5a6e], [0x0a1820, 0x14203a]], neb: [0, 0.2], clouds: [0xd8a07a, 0x283450] },")
# the sun (and the moon) never climb high: a low key light from the side and a little ahead, long shadows, rim light
rep("  else SUN_DIR.set(-Math.cos(PI * t) * 0.85, elev * 0.9 + 0.12, 0.32).normalize();",
    "  else if (th === 0) SUN_DIR.set(-Math.cos(PI * t) * 0.95, 0.34 + 0.14 * elev, -0.3 * elev + 0.08).normalize();\n"
    "  else SUN_DIR.set(-Math.cos(PI * t) * 0.85, elev * 0.9 + 0.12, 0.32).normalize();")
rep("  else { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.78 : 0.42 * elev; hemiI = lerp(0.5, 0.32, N); fogN = lerp(24, 16, N); fogF = lerp(185, 150, N); }",
    "  else if (th === 0) { sunI = p < 0.5 ? 0.52 + 0.24 * elev : 0.44 + 0.12 * elev; hemiI = lerp(0.4, 0.34, N); fogN = lerp(14, 10, N); fogF = lerp(135, 110, N); }\n"
    "  else { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.78 : 0.42 * elev; hemiI = lerp(0.5, 0.32, N); fogN = lerp(24, 16, N); fogF = lerp(185, 150, N); }")
rep("  MAT.pool.opacity = N * 0.6;", "  MAT.pool.opacity = th === 0 ? 0.2 + N * 0.45 : N * 0.6;")
rep("    if (u.pool) u.pool.visible = nightF > 0.05;", "    if (u.pool) u.pool.visible = nightF > 0.05 || curTheme === 0;\n"
    "    if (u.fire) { const f = 0.86 + Math.sin(time * 13 + p.z) * 0.08 + Math.sin(time * 29 + p.z * 1.7) * 0.06; u.fire.scale.set(2 - f, f, 2 - f); u.fire.rotation.y = time * 0.7 + p.z; }")
rep("PLANET.visible = th === 0 || nb;", "PLANET.visible = nb;")
rep("  for (const c of CLOUDS) c.visible = !moon;", "  for (const c of CLOUDS) c.visible = !moon && th !== 0;")

# --- palette: olive moss, and a dusk ramp (blue → violet → rose → amber) so the sky gradient bands nicely ---
rep("...ramp(3, 0.5, 0.86, 140, 108, 0.12, 0.13, 0.1),", "...ramp(3, 0.42, 0.74, 132, 100, 0.08, 0.1, 0.09), ...ramp(4, 0.3, 0.7, 258, 42, 0.06, 0.1, 0.12), ...ramp(3, 0.5, 0.84, 75, 62, 0.018, 0.03, 0.028),")

# --- shared nature colours: deeper, cooler, less candy ---
rep("bark: 0x8b5a3c, bark2: 0x6a4029, moss: 0x6fcf4a, moss2: 0x4fae3a, leaf: 0x3fbf6f, leaf2: 0x2e9a5a, stem: 0xcdb48e, rock: 0x8f8ca8, rock2: 0x76728f,",
    "bark: 0x5e4638, bark2: 0x45322a, moss: 0x5a7e3e, moss2: 0x41643a, leaf: 0x37705a, leaf2: 0x285446, stem: 0xa8987e, rock: 0x7a808c, rock2: 0x5c6270,")

# --- forest tiles ---
rep("cc = [C.purple, C.pink, 0xff8a3d][i % 3], gc = i & 1 ? C.cyan : 0x9effc8;", "cc = [0x3a4470, 0x5a3450, 0x2c5a5c][i % 3], gc = i & 1 ? 0x5ce8f0 : 0x8ef0c0;")
rep("B.box(0x2a86c0, sd * 5.45", "B.box(0x1f4656, sd * 5.45")
rep("m.box(0x8fdcff, sd * (5.0", "m.box(0x6aaab8, sd * (5.0")
rep("r() < 0.5 ? 0x4fbf5a : 0x3fa64e", "r() < 0.5 ? 0x3e6a44 : 0x32583a")
rep("m.sph(0xff8ad8, lx", "m.sph(0xc884b0, lx")
rep("[0x2f8040, 0x3f9a46, 0x2a7038, 0x4fae4e]", "[0x22463a, 0x2c5644, 0x1e3e34, 0x36604a]")
rep("[0x3f9a46, 0x4fb04e, 0x2f8040, 0x5cbf5a]", "[0x2c5644, 0x34624a, 0x22463a, 0x3e6c50]")
rep("[0xff7ab8, 0xffe45c, 0x9be3ff, 0xffffff][i & 3]", "[0xb87898, 0xe8c27a, 0x8ac8d8, 0xd8d2c4][i & 3]")
rep(".sph(0xffd23a, x, 0.275, z", ".sph(0xd8a840, x, 0.275, z")
rep(".cyl(12, 0xe8c99a, x + Math.sin(a)", ".cyl(12, 0xb09a78, x + Math.sin(a)")

# --- mushrooms: no toy spots, dark gills, cyan bioluminescence ---
rep("m.sph(0xfff0f6, x + Math.cos(a) * rr", "m.sph(shade(capC, 1.3), x + Math.cos(a) * rr")
rep("m.cyl(12, 0xf3d9c8, x, y + 0.55 * s, z, 0.26 * s, 0.02 * s).cyl(8, 0xe8c6b0,", "m.cyl(12, 0x7e7068, x, y + 0.55 * s, z, 0.26 * s, 0.02 * s).cyl(8, 0x8e7c6c,")
rep("capC = [C.purple, C.pink, 0xff8a3d, 0x4fd0ff, 0xffd23a][Math.floor(r() * 5)];", "capC = [0x3a4470, 0x58344e, 0x2c5a5c, 0x46406a, 0x6a4a3a][Math.floor(r() * 5)];")
rep("m.cyl(12, 0xe0d0b4, lean", "m.cyl(12, 0xa0927a, lean")
rep("m.gsph(shade(capC, 1.25) | 0x303030, cx", "m.gsph(k & 1 ? 0x6af0e0 : 0x9ef6c8, cx")
rep("k & 1 ? 0xb89c74 : 0xd8c29e", "k & 1 ? 0x8a7a62 : 0xa8987e")
rep("m.sph(0xfff0f6, cx + Math.cos(a) * cr * d", "m.sph(shade(capC, 1.28), cx + Math.cos(a) * cr * d")
# --- palms: darker trunks, warm seed-lamps ---
rep("i & 1 ? C.bark : 0x9a6a42", "i & 1 ? C.bark : 0x6a5040")
rep("m.gsph(0xffe45c, x + (r() - 0.5) * 0.4, y - 0.3", "m.gsph(0xffb050, x + (r() - 0.5) * 0.4, y - 0.3")
# --- forest props ---
i0 = s.index("    case 'spiky':"); i1 = s.index("\n", i0)
line = s[i0:i1].replace("0x2fa88a", "0x24584c").replace("0x5fd0a0", "0x33705e").replace("m.gsph(0xff6fae, 0, 3.3", "m.gsph(0xffa050, 0, 3.3")
s = s[:i0] + line + s[i1:]
rep("m.sphR(C.pink, Math.cos(a) * 0.32, 1.85", "m.sphR(0x9a4a68, Math.cos(a) * 0.32, 1.85")
rep("m.gsph(0xffe45c, 0, 1.88, 0, 0.14)", "m.gsph(0xffb860, 0, 1.88, 0, 0.14)")
# braziers (stone post, iron bowl, a flickering flame that throws a warm pool on the road) and broken ruin pillars
rep("    case 'fern':",
    "    case 'brazier': m.box(0x4a4e58, 0, 0.14, 0, 0.8, 0.28, 0.8, 0, 0, 0, 0.04).cyl(8, 0x646a74, 0, 0.82, 0, 0.18, 1.1).cyl(8, 0x4a4e58, 0, 0.32, 0, 0.26, 0.1).cyl(8, 0x4a4e58, 0, 1.36, 0, 0.22, 0.08);\n"
    "      m.cone(8, 0x2e2a30, 0, 1.52, 0, 0.44, 0.3, PI, 0, 0).cyl(12, 0x3a343a, 0, 1.67, 0, 0.46, 0.06).cyl(12, C.moss2, 0, 0.3, 0, 0.3, 0.04); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.4; m.box(0x2e2a30, Math.cos(a) * 0.42, 1.55, Math.sin(a) * 0.42, 0.06, 0.26, 0.06, 0, -a, 0); }\n"
    "      m.gsph(0xff8a3a, 0, 1.68, 0, 0.3); break;\n"
    "    case 'brazierFire': m.glow(G.cone6, 0xff6a2a, 0, 0.32, 0, 0.36, 0.62, 0.36).glow(G.cone6, 0xffb048, 0.05, 0.28, 0.03, 0.24, 0.48, 0.24, 0, 0.5, 0).glow(G.cone5, 0xfff0b0, -0.03, 0.2, -0.02, 0.12, 0.3, 0.12, 0, 1.1, 0); break;\n"
    "    case 'pillar': { const r = mulberry32(260), h = 2.6 + r() * 1.6; m.box(0x535862, 0, 0.2, 0, 1.2, 0.4, 1.2, 0, 0, 0, 0.05).box(0x5e646e, 0, 0.5, 0, 1.0, 0.2, 1.0);\n"
    "      m.cyl(8, 0x6e747e, 0, 0.6 + h / 2, 0, 0.38, h, 0, 0, 0, 0.08); for (let y = 1.0; y < h; y += 0.9) m.cyl(8, 0x5e646e, 0, y, 0, 0.41, 0.07);\n"
    "      m.box(0x6e747e, 0.25, 0.75 + h, 0.05, 0.62, 0.42, 0.6, 0.18, 0.3, 0.42).rock(261, 0x5e646e, 0.9, 0.0, 0.6, 0.5, 0.35, 0.45).rock(262, 0x535862, -0.7, 0.0, -0.5, 0.35, 0.25, 0.3);\n"
    "      m.gbox(0x5cffd0, 0, 1.6, 0.39, 0.1, 0.34, 0.02).gbox(0x5cffd0, 0, 2.15, 0.39, 0.18, 0.05, 0.02); m.sph(C.moss, 0, 0.62 + h, 0, 0.4, 0.08, 0.36);\n"
    "      for (let k = 0; k < 7; k++) { const a = k * 0.9, l = 0.5 + (k % 3) * 0.45; m.cyl(5, k & 1 ? C.moss2 : C.leaf2, Math.cos(a) * 0.4, 0.6 + h - l / 2, Math.sin(a) * 0.4, 0.025, l); } break; }\n"
    "    case 'fern':")
rep("  if (name === 'lantern' || name === 'lightpole') {",
    "  if (name === 'brazier') { const f = makeModel(cached('prop:brazierFire', () => buildProp('brazierFire')), false); f.position.y = 1.62; grp.add(f); grp.userData.fire = f;\n"
    "    const pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 7).rotateX(-PI / 2), MAT.pool); pool.position.set(0, 0.06, 0); grp.add(pool); grp.userData.pool = pool; }\n"
    "  if (name === 'lantern' || name === 'lightpole') {")
# forest roadside mix: the cute critters leave, braziers and pillars give the road a rhythm
i0 = s.index("    if (r < 0.03) return { n: 'cr:wheel', x: s * 5.45")
i1 = s.index("    if (r < 0.26) return { n: 'mush' + rndi(1, 6)")
s = s[:i0] + ("    if (r < 0.08) return { n: 'brazier', x: s * (H0 + rnd(2.2, 2.8)), gap: rnd(8, 13), ry: rnd(0, 6.28) };\n"
    "    if (r < 0.12) return { n: 'pillar', x: s * (H0 + rnd(2.0, 4.0)), gap: rnd(6, 11), ry: rnd(0, 6.28) };\n"
    "    if (r < 0.15) return { n: 'ruin', x: s * (H0 + rnd(2.5, 8)), gap: rnd(9, 15), ry: rnd(-0.5, 0.5) };\n"
    "    if (r < 0.19) return { n: pick(['chest', 'dlantern', 'dlantern', 'dsign']), x: s * (H0 + rnd(2.2, 4.5)), gap: rnd(5, 10), ry: s > 0 ? -1.2 : 1.2 };\n") + s[i1:]
rep("const PROP_NAMES = ['dlantern',", "const PROP_NAMES = ['brazier', 'brazierFire', 'pillar', 'dlantern',")

# --- road and ground textures: slate stones, dark moss, muted flowers ---
i0 = s.index("function jungleRoadCanvas() {"); i1 = s.index("function canyonTrackCanvas() {")
f = s[i0:i1]
for a, b in [("'#5c4630'", "'#34302e'"), ("[[110, 84, 56], [80, 62, 42]]", "[[66, 60, 56], [48, 44, 42]]"),
             ("gr.addColorStop(0, '#3f8f3e'); gr.addColorStop(0.5, '#58b04e'); gr.addColorStop(1, '#3f8f3e');", "gr.addColorStop(0, '#22382c'); gr.addColorStop(0.5, '#2e4a38'); gr.addColorStop(1, '#22382c');"),
             ("'#4a4034'", "'#2a2c32'"), ("[128, 122, 112]", "[92, 96, 102]"),
             ("[[70, 150, 60], [96, 186, 76], [126, 206, 92], [52, 122, 52]]", "[[40, 68, 48], [54, 86, 58], [72, 102, 64], [32, 54, 42]]"),
             ("[[206, 192, 160], [188, 178, 150], [174, 168, 150], [198, 186, 158], [164, 156, 136]]", "[[150, 152, 150], [136, 140, 142], [124, 128, 134], [146, 144, 138], [114, 118, 124]]"),
             ("'rgba(70,50,32,0.55)'", "'rgba(24,22,28,0.6)'"), ("'rgba(90,150,60,0.55)'", "'rgba(60,96,56,0.6)'")]:
    assert f.count(a) == 1, a; f = f.replace(a, b)
s = s[:i0] + f + s[i1:]
i0 = s.index("function jungleGroundCanvas() {"); i1 = s.index("function canyonGroundCanvas() {")
f = s[i0:i1]
for a, b in [("'#4fae55'", "'#2a4232'"), ("[[110, 200, 96], [60, 146, 70], [146, 204, 90], [70, 160, 84]]", "[[50, 80, 56], [34, 60, 46], [62, 90, 58], [40, 68, 50]]"),
             ("[[120, 96, 62]]", "[[70, 60, 48]]"), ("[[66, 150, 64], [96, 188, 80], [130, 214, 96], [48, 120, 54], [160, 222, 110]]", "[[38, 66, 48], [52, 84, 56], [68, 100, 62], [28, 52, 40], [86, 114, 68]]"),
             ("for (let i = 0; i < 160; i++) { const x = r() * GS, y = r() * GS, col = [[255, 255, 255], [255, 228, 92], [255, 138, 196], [160, 210, 255]][i & 3];",
              "for (let i = 0; i < 70; i++) { const x = r() * GS, y = r() * GS, col = [[196, 192, 178], [214, 176, 108], [160, 112, 140], [124, 172, 192]][i & 3];")]:
    assert f.count(a) == 1, a; f = f.replace(a, b)
s = s[:i0] + f + s[i1:]

# coins: deeper gold, less self-glow (they washed out to cream blobs under the warm light and bloom)
rep("  coin: toon({ vertexColors: true, emissive: 0x5a3c00 }, { NO_AO: '', GLOW_A: '0.3' })", "  coin: toon({ vertexColors: true, emissive: 0x3a2200 }, { NO_AO: '', GLOW_A: '0.16' })")
rep("m.cylZ(24, 0xd99a1e, 0, 0, 0, 0.42, 0.1).cylZ(24, 0xffd23a, 0, 0, 0, 0.33, 0.13);", "m.cylZ(24, 0xb8761a, 0, 0, 0, 0.42, 0.1).cylZ(24, 0xeab034, 0, 0, 0, 0.33, 0.13);")
# menu: the key light swings round to the front so the wanderer isn't a black silhouette on the title screen
rep("  sunL.target.position.set(PL.x * 0.5, 0, -11);",
    "  if (menuK > 0 && !moon) SUN_DIR.lerp(_tmp.set(0.55, 0.5, -0.68).normalize(), smooth(clamp(menuK, 0, 1))).normalize();\n  sunL.target.position.set(PL.x * 0.5, 0, -11);")

# page metadata follows the new look
s, nm = re.subn(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="Pixrun is a portrait 3D endless runner for phones drawn as true low-resolution pixel art with dramatic light: a hooded wanderer with a long crimson scarf and a small lantern runs three lanes through a ruined forest at golden hour and under moonlight, a crystal canyon, a moon colony and a glowing nebula relic world. Swipe to change lanes, jump, slide and fast-fall past logs, collapsing bridges, laser bars and pits, smash crates for coins and star shards, glide and flip. Braziers, fog, palette dithering, power-ups and a glitch monster chasing behind, in the spirit of lane runners.">', s); assert nm == 1
rep("/* VOICE: loud, cheerful arcade. IDEA: a pocket arcade cabinet showing a cartoon space adventure.", "/* VOICE: quiet, dramatic arcade. IDEA: a pocket arcade cabinet showing a lone wanderer's run through dusk-lit worlds.")
open(p, 'w').write(s)
print('p11 ok')
