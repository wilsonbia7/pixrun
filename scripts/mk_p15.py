# v4-1 · clean-up and visibility: no rope railings on the elevated plank paths, nothing sinks into black (lifted shadows, moonlight
# at night, a softer vignette, a soft shoulder on whites, a brightness setting), every joke/"signal" leftover replaced by lines of
# a story and by dark-fantasy ambience (crows, bats, an eagle, a sky serpent, a howling wolf, a pale stag, spirit lights, stone
# guardians whose eyes kindle, a dead tree full of crows), the static-noise chaser becomes the Shadow, fewer and rarer power-ups
# (about one every 45-60 s; 2x and ghost retired), coins on the ground fly to the runner during flight, and the forest loses its
# construction barriers, laser gates and the giant caterpillar (a runaway log wagon takes its place)
import sys, re
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100]); s = s.replace(a, b)
def cut(a, b, new):
    """replace from marker a (inclusive) up to marker b (exclusive)"""
    global s
    assert s.count(a) == 1, ('cut start', a[:80])
    i = s.index(a); j = s.index(b, i)
    s = s[:i] + new + s[j:]
def drop_line(sub):
    global s
    lines = s.split('\n'); hits = [k for k, l in enumerate(lines) if sub in l]
    assert len(hits) == 1, ('drop', sub[:80], len(hits))
    del lines[hits[0]]; s = '\n'.join(lines)

# ---------- 1. elevated plank paths: no posts, ropes or lamps along their edges (they read as fences between the roofs) ----------
drop_line("m.cyl(8, C.bark2, s * 1.1, 3.7, z, 0.06, 0.8)")
drop_line("m.cyl(5, 0xc9a86a, s * 1.1, 3.95, zc - 0.2, 0.025, l, PI / 2, 0, 0)")

# ---------- 2. light: moonlight at night, more sky light in the shadows, lifted blacks, a soft shoulder, brightness setting ----------
rep("else if (th === 0) { sunI = p < 0.5 ? 0.52 + 0.24 * elev : 0.44 + 0.12 * elev; hemiI = lerp(0.4, 0.34, N);",
    "else if (th === 0) { sunI = p < 0.5 ? 0.52 + 0.24 * elev : 0.44 + 0.12 * elev; hemiI = lerp(0.42, 0.46, N);")
rep("else { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.78 : 0.42 * elev; hemiI = lerp(0.5, 0.32, N);",
    "else { sunI = p < 0.5 ? (0.3 + 0.7 * elev) * 0.78 : Math.max(0.42 * elev, 0.14 + 0.26 * N); hemiI = lerp(0.5, 0.46, N);")
rep("if (moon) { sunI = NIGHT ? 0.42 : 0.95; hemiI = NIGHT ? 0.32 : 0.36;", "if (moon) { sunI = NIGHT ? 0.46 : 0.86; hemiI = NIGHT ? 0.42 : 0.36;")
rep("shTint: { value: new THREE.Vector3(0.82, 0.93, 1.12) }, liTint: { value: new THREE.Vector3(1.1, 1.0, 0.86) }, vigK: { value: 0.42 }",
    "shTint: { value: new THREE.Vector3(0.82, 0.93, 1.12) }, liTint: { value: new THREE.Vector3(1.1, 1.0, 0.86) }, vigK: { value: 0.3 }, expo: { value: 1 }, liftCol: { value: new THREE.Vector3(0.02, 0.024, 0.036) }")
rep("uniform float satK; uniform vec3 shTint; uniform vec3 liTint; uniform float vigK;",
    "uniform float satK; uniform vec3 shTint; uniform vec3 liTint; uniform float vigK; uniform float expo; uniform vec3 liftCol;")
rep("""  col += bl * bloomK;
  // grade: S-curve on value, cool shadows and warm lights, a touch more saturation
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float l2 = mix(lum, lum * lum * (3.0 - 2.0 * lum), gradeK);""",
"""  col += bl * bloomK;
  // exposure (brightness setting), then lift the deepest shadows a little (cool) so a dark scene never sinks into flat black
  col *= expo;
  float lum0 = dot(col, vec3(0.299, 0.587, 0.114));
  col += liftCol * (1.0 - smoothstep(0.0, 0.24, lum0));
  // grade: S-curve on value (mid-tones and lights only: the darks keep their detail), cool shadows and warm lights
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float l2 = mix(lum, lum * lum * (3.0 - 2.0 * lum), gradeK * smoothstep(0.1, 0.34, lum));""")
rep("""  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, satK);
  vec2 vq = uv - 0.5;""",
"""  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, satK);
  col = mix(col, 0.8 + (col - 0.8) * 0.45, step(0.8, col));   // soft shoulder: bright surfaces keep their texture instead of going white
  vec2 vq = uv - 0.5;""")
rep("  tunnelLight();\n}", """  tunnelLight();
  brightness();
}
const LIT_NAME = ['NORMAL', 'AYDINLIK', 'PARLAK'], LIT_EXPO = [1.0, 1.1, 1.22], LIT_LIFT = [1.0, 1.5, 2.1];
function brightness() {
  const u = postMat.uniforms, L = SAVE.lit || 0, n = clamp(nightF, 0, 1);
  u.expo.value = LIT_EXPO[L];
  u.liftCol.value.set(0.02 + 0.03 * n, 0.024 + 0.036 * n, 0.036 + 0.06 * n).multiplyScalar(LIT_LIFT[L]);
}""")
# the setting: a chip in the menu bar and in the pause panel
rep("const SAVE = { best: 0, bestDist: 0, coins: 0, runs: 0, music: true, sfx: true, vib: true, tutorial: 0, quality: 'auto', qAuto: 0, fps: false, shards: 0 };",
    "const SAVE = { best: 0, bestDist: 0, coins: 0, runs: 0, music: true, sfx: true, vib: true, tutorial: 0, quality: 'auto', qAuto: 0, fps: false, shards: 0, lit: 0 };")
rep("function qualChips(xr, y) { chip(xr - 68, y, 40, 22, 'qual', 'GRAFİK', Q_SHORT[SAVE.quality], true, 9);",
    "function qualChips(xr, y) { chip(xr - 112, y, 42, 22, 'lit', 'IŞIK', LIT_NAME[SAVE.lit || 0].slice(0, 6), true, 9); chip(xr - 68, y, 40, 22, 'qual', 'GRAFİK', Q_SHORT[SAVE.quality], true, 9);")
rep("  const w = 188, h = 184, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.26);\n  panel(x, y, w, h);\n  drawText('DURAKLATILDI'",
    "  const w = 188, h = 212, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.26);\n  panel(x, y, w, h);\n  drawText('DURAKLATILDI'")
rep("  chip(x + w - 14 - 26, y + 150, 26, 22, 'fps', 'FPS', '', SAVE.fps, 11);\n}",
    "  chip(x + w - 14 - 26, y + 150, 26, 22, 'fps', 'FPS', '', SAVE.fps, 11);\n  chip(x + 14, y + 178, w - 28, 22, 'lit', 'IŞIK: ' + LIT_NAME[SAVE.lit || 0], '', true, 9);\n}")
rep("    case 'fps': SAVE.fps = !SAVE.fps; writeSave(); break;",
    "    case 'fps': SAVE.fps = !SAVE.fps; writeSave(); break;\n    case 'lit': SAVE.lit = ((SAVE.lit || 0) + 1) % 3; writeSave(); bigText('IŞIK: ' + LIT_NAME[SAVE.lit], 1.2); break;")

# ---------- 3. words: lines of a story on the signs, no jokes, no "signal" ----------
rep("""  ['DİKKAT: TIRTIL', 'MANTAR YEMEK YASAK', 'SON WİFİ 9999 KM', 'UZAYLI GEÇİDİ', 'SİNYAL? YOK.', 'GLİTCH ARKANDA'],
  ['MADEN 404', 'KRİSTAL ÇIKIŞI', 'TREN GELİYOR', 'BARET TAK!', 'DİNAMİT YOK :('],
  ['AY KOLONİSİ', 'HIZ SINIRI: IŞIK', 'UFO PARK ETMEZ', 'DÜNYA 384.400 KM', 'OKSİJEN: VAR', 'KAFE →']""",
"""  ['BURADA BİR ŞEHİR UYURDU', 'AĞAÇLAR TAŞI YUTTU', 'GÖLGE GECEYİ SEVER', 'SON ATLI DOĞUYA GİTTİ', 'IŞIK TAŞIYAN DURMAZ', 'YOLU KURTLAR BİLİR'],
  ['MADENCİLER DÖNMEDİ', 'KRİSTAL ŞARKI SÖYLER', 'DİNLEME, KOŞ', 'RAYLAR DERİNE İNER', 'TAŞIN KALBİ ATAR'],
  ['GÖKTEN DÜŞEN ŞEHİR', 'BURADA ZAMAN DURDU', 'YILDIZLAR SAYILMAZ', 'AY HER ŞEYİ GÖRÜR', 'SON KULE BATIDA', 'SESSİZLİK KANUNDUR']""")
rep("const BILL_TXT = [['PİKSEL KOLA', 'ŞİMDİ 8 BİT'], ['AY TURU', '%50 İNDİRİM'], ['GEZGİN', 'GÖRDÜN MÜ?'], ['ÇEVRİMDIŞI', 'MODA HOŞ GELDİN'], ['YER ÇEKİMİ', '1/6 FİYATINA'], ['UZAY PİZZA', '30 DK VEYA BEDAVA']];",
    "const BILL_TXT = [['SON KULE', 'BATIDA'], ['GÖLGEYE', 'BAKMA'], ['ATLIYI', 'GÖRDÜN MÜ?'], ['KAPILAR', 'GECE KAPANIR'], ['AY', 'HER ŞEYİ GÖRÜR'], ['IŞIK', 'DOĞUDA']];")
rep("SIGN_TXT.push(['DİKKAT: METEOR', 'YER ÇEKİMİ: AZ', 'WARP 500 M', 'KRİSTALE DOKUNMA', 'KALINTI BÖLGESİ', 'SİNYAL: NEBULA']);",
    "SIGN_TXT.push(['DİKKAT: METEOR', 'GÖK BURADA İNCE', 'GEÇİT 500 M', 'KRİSTALE DOKUNMA', 'KALINTI BÖLGESİ', 'IŞIK BURADA DOĞAR']);")
rep("  drawText('SİNYAL: YOK', w / 2, 27, 11, 1, 'center', -1, g);", "  drawText('· · · · ·', w / 2, 27, 11, 1, 'center', -1, g);")
rep("tex(gateCanvas('WARP KAPISI'))", "tex(gateCanvas('GÖK GEÇİDİ'))")
rep("floatText('WARP KAPISI +250', W / 2, H * 0.3, 1.3, 1.1);", "floatText('GÖK GEÇİDİ +250', W / 2, H * 0.3, 1.3, 1.1);")
rep("const TIPS = ['HAVADA AŞAĞI KAYDIR: HIZLI İNİŞ', 'VAGONLARIN ÜSTÜNDE KOŞABİLİRSİN', 'TIRTILIN SIRTINA ÇIKABİLİRSİN', 'RAMPA = ÇATIYA BİLET', 'GLİTCH TÖKEZLEYENİ SEVER', 'KIL PAYI KAÇIŞ = +50 PUAN', 'HAYALETKEN HER ŞEYDEN GEÇERSİN', 'HER KM BİR KUTLAMA', 'GECE GÖKYÜZÜNE BAK', 'ÇUKURLARIN ÜSTÜNDEN ZIPLA'];",
    "const TIPS = ['HAVADA AŞAĞI KAYDIR: HIZLI İNİŞ', 'VAGONLARIN ÜSTÜNDE KOŞABİLİRSİN', 'RAMPALAR SENİ ÇATILARA TAŞIR', 'BLOĞUN KENARINA TUTUNABİLİRSİN', 'İKİ KEZ SENDELERSEN GÖLGE YAKALAR', 'KALKAN GÖLGEYİ BİR KEZ DURDURUR', 'UÇARKEN YERDEKİ PARALAR SANA GELİR', 'TABELALARDA ESKİ BİR HİKÂYE SAKLI', 'ÇUKURLARIN ÜSTÜNDEN ZIPLA', 'GECE ORMANDA RUH IŞIKLARI DOLAŞIR'];")
rep("  drawText('SİNYAL YOK. KOŞ!', W / 2, ly + 46, 11, 1, 'center', 8);", "  drawText('GÖLGE ÇÖKMEDEN KOŞ', W / 2, ly + 46, 11, 1, 'center', 8);")
rep("  bigText('SİNYAL ZAYIF!', 1.0);", "  bigText('GÖLGE PEŞİNDE!', 1.0);")
rep("    if (Math.floor(time * 4) % 2 === 0) drawText('SİNYAL ZAYIF', W / 2, 50, 12, 1, 'center', 8);", "    if (Math.floor(time * 3) % 2 === 0) drawText('GÖLGE YAKIN', W / 2, 50, 12, 1, 'center', 8);")
rep("  if (dyingT > 0.9) drawText('SİNYAL KAYBI', W / 2, Math.round(H * 0.42), 7, 2, 'center', 8);", "  if (dyingT > 0.9) drawText('DÜŞTÜN', W / 2, Math.round(H * 0.42), 7, 2, 'center', 8);")
rep("  drawText('SİNYAL KAYBI', W / 2, y + 12, 9, 2, 'center', 8);", "  drawText('YOLCULUK BİTTİ', W / 2, y + 12, 9, 2, 'center', 8);")
rep("else if (STATE === 'menu' && chance(dt * 0.4)) logoGlitch = 0.25;", "")
# near miss: the points always, the words only now and then (and smaller)
rep("""  const s = toScreen(PL.x, PL.y + 2.4, 0);
  floatText('KIL PAYI! +' + pts, s[0], s[1], 1, 1.0);""",
"""  if (runTime > (DASH.nearTxt || 0)) { DASH.nearTxt = runTime + 9; const s = toScreen(PL.x, PL.y + 2.4, 0); floatText('KIL PAYI +' + pts, s[0], s[1], 0.85, 0.8); }""")
# the dash meter asks for the double tap for three seconds, then just says it is ready
rep("function dashCoin() { if (DASH.t <= 0 && DASH.m < DASH_MAX) { DASH.m++; if (DASH.m === DASH_MAX) bigText('ÇİFT DOKUN: HIZ!', 1.2); } }",
    "function dashCoin() { if (DASH.t <= 0 && DASH.m < DASH_MAX) { DASH.m++; if (DASH.m === DASH_MAX) { DASH.fullAt = runTime; bigText('ÇİFT DOKUN: HIZ!', 1.2); } } }")
rep("g.fillText(DASH.t > 0 ? 'HIZ PATLAMASI' : full ? 'ÇİFT DOKUN!' : 'HIZ', fxc.width / 2, y + h + 3 * k); g.restore();",
    "g.fillText(DASH.t > 0 ? 'HIZ PATLAMASI' : full ? (runTime - (DASH.fullAt || 0) < 3 ? 'ÇİFT DOKUN!' : 'HAZIR') : 'HIZ', fxc.width / 2, y + h + 3 * k); g.restore();")
# km milestones: embers rise from a far beacon instead of fireworks
cut("function fireworks(n) {", "function updateEvents(", """function fireworks(n) {
  for (let i = 0; i < n; i++) {
    const cx = rnd(-34, 34), cz = rnd(-115, -85), del = i * 0.3;
    for (let k = 0; k < 26; k++) addPart(cx + rnd(-1.2, 1.2), 3, cz + rnd(-1, 1), rnd(-1.6, 1.6), rnd(9, 17), rnd(-1.6, 1.6), 1.7 + del, pick([0xffb347, 0xffd27a, 0xff7a2a, 0xffe9b0]), rnd(0.25, 0.5), -3.5, true, del, true);
  }
}
""")

# ---------- 4. the chaser: a cloud of black smoke with ember eyes (was a static-noise "glitch") ----------
rep("""  for (const s2 of [-1, 1]) { em.gbox(0xffffff, 0.42 * s2, 0.25, 0, 0.42, 0.3, 0.1); em.gbox(0xff2f6a, 0.42 * s2 + 0.08, 0.22, 0.06, 0.15, 0.17, 0.05); em.gbox(0x1b1427, 0.42 * s2 + 0.08, 0.22, 0.09, 0.07, 0.08, 0.02); }
  for (let i = 0; i < 6; i++) em.gbox(i & 1 ? 0xffffff : 0x3ff0ff, -0.4 + i * 0.16, -0.32 + (i & 1) * 0.08, 0, 0.12, 0.08, 0.08);""",
"""  for (const s2 of [-1, 1]) { em.gbox(0xff7a2a, 0.36 * s2, 0.25, 0, 0.36, 0.08, 0.06, 0, 0, -0.32 * s2); em.gbox(0xffd27a, 0.36 * s2, 0.25, 0.03, 0.16, 0.04, 0.03, 0, 0, -0.32 * s2); }""")
rep("""    if (hh < 0.12) _gc.setRGB(1, 1, 1); else if (hh < 0.24) _gc.setRGB(0.25, 0.94, 1); else if (hh < 0.34) _gc.setRGB(1, 0.3, 0.85); else _gc.setRGB(0.1 + q * 0.18, 0.07 + q * 0.12, 0.2 + q * 0.25);""",
"""    if (hh < 0.05) _gc.setRGB(1, 0.42, 0.12); else _gc.setRGB(0.03 + q * 0.07, 0.02 + q * 0.05, 0.05 + q * 0.09);""")
rep("    const jit = hash2(i, tt) < 0.12 ? 0.25 : 0;", "    const jit = 0;")
rep("  if (STATE === 'run') staticLevel(GL.vis * 0.045);", "  if (STATE === 'run') staticLevel(0);")
rep("/* ---------- Glitch (the chaser): a cloud of static voxels with eyes ---------- */", "/* ---------- the Shadow (the chaser): a cloud of black smoke with ember eyes ---------- */")

# ---------- 5. power-ups: four of them, about one every 45-60 s; flight pulls the coins on the ground up to the runner ----------
rep("const PU_W = [3, 2, 2, 2, 3, 1.5];", "const PU_W = [3, 2.2, 2, 2, 0, 0];   // v4: 2x and ghost retired")
rep("SP.cursor = z0; SP.nextPU = z0 + 200;", "SP.cursor = z0; SP.nextPU = z0 + 380; SP.lastPU = -1e9;")
rep("      SP.nextPU = gz + rnd(230, 390);", "      SP.nextPU = gz + speedFor(gz) * rnd(45, 60);")
rep("""function addPU(lane, z, y) {
""", """function addPU(lane, z, y) {
  if (z - (SP.lastPU ?? -1e9) < speedFor(z) * 38) { for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, (y || 0) + 0.7); return; }   // too soon after the last one: coins instead
  SP.lastPU = z;
""")
rep("  const pz = dist, mag = hasPU('magnet'), pyc = PL.y + 0.85;", "  const pz = dist, mag = hasPU('magnet'), jet = hasPU('jetpack'), pyc = PL.y + 0.85;")
rep("    if (mag && dz < 24 && dz > -0.6 && Math.abs(c.y - pyc) < 4.5) {", "    if ((mag && dz < 24 && dz > -0.6 && Math.abs(c.y - pyc) < 4.5) || (jet && dz < 26 && dz > -0.6)) {")

# ---------- 6. the forest loses its construction barriers and laser gates; the shifter is a log sled; the caterpillar is a runaway log wagon ----------
rep("OB_KINDS.low[0].push('spikelog', 'barrier'); OB_KINDS.low[1].push('crystalspikes', 'barrier');", "OB_KINDS.low[0].push('spikelog'); OB_KINDS.low[1].push('crystalspikes');")
rep("OB_KINDS.high[0].push('rootarch', 'lasergate');", "OB_KINDS.high[0].push('rootarch');")
rep("NEW_OB.shifter = () => { const d = NEW_OB.barrier(); return d; };",
"""// ASSET SLOT (shifter): a log sled that slides across between lanes; low obstacle 1.05 m, 2.3 m wide
NEW_OB.shifter = () => {
  const m = new MB();
  for (const s of [-1, 1]) m.box(C.bark2, s * 0.85, 0.09, 0, 0.12, 0.12, 1.3).box(C.bark2, s * 0.85, 0.16, 0.66, 0.12, 0.1, 0.22, -0.6, 0, 0);
  for (const [x, y] of [[-0.55, 0.38], [0, 0.38], [0.55, 0.38], [-0.28, 0.76], [0.28, 0.76]]) { m.geo(G.cyl16, x === 0 ? C.bark : 0x7a4a2c, x, y, 0, 0.28, 1.25, 0.28, PI / 2, 0, 0, 0, true); m.geo(G.cyl16, 0xd8b88a, x, y, 0.63, 0.22, 0.02, 0.22, PI / 2, 0, 0, 0, true); }
  for (const z of [-0.35, 0.35]) m.geo(G.ring, 0xc9a86a, 0, 0.55, z, 0.9, 0.55, 0.3, 0, 0, 0, 0, true);
  return m.done();
};""")
cut("  } else if (th === 0) {\n    // giant alien caterpillar crawling toward the runner (head at the near end)", "  } else if (th === 1) {",
"""  } else if (th === 0) {
    // ASSET SLOT (forest mover): a runaway log wagon rolling toward the runner: solid wooden wheels, a heavy deck, logs stacked to the
    // roof (walkable at BLOCK_H), a broken yoke at the near end, a swinging lantern
    segs(L - 0.5, 3.4, (zc, l, i) => {
      const z = zc - 0.25, wl = l - 0.25;
      m.box(0x5a3a24, 0, 0.95, z, 2.3, 0.22, wl).box(0x4a2e1c, 0, 0.78, z, 2.0, 0.14, wl - 0.2);
      for (const s of [-1, 1]) for (const dz of [-wl * 0.3, wl * 0.3]) { m.geo(G.cyl16, 0x6a4428, 1.12 * s, 0.62, z + dz, 0.62, 0.16, 0.62, 0, 0, PI / 2, 0, true).geo(G.cyl16, 0x3a2416, 1.21 * s, 0.62, z + dz, 0.16, 0.06, 0.16, 0, 0, PI / 2, 0, true); for (let k = 0; k < 3; k++) m.box(0x4a2e1c, 1.2 * s, 0.62, z + dz, 0.03, 1.1, 0.07, k * PI / 3, 0, 0); }
      for (const [x, y] of [[-0.75, 1.42], [0, 1.42], [0.75, 1.42], [-0.38, 2.12], [0.38, 2.12], [-0.75, 2.8], [0, 2.8], [0.75, 2.8]]) { m.geo(G.cyl16, (i + Math.round(x * 4)) & 1 ? C.bark : 0x7a4a2c, x, y, z, 0.38, wl - 0.1, 0.38, PI / 2, 0, 0, 0.04, true); m.geo(G.cyl16, 0xd8b88a, x, y, z + (wl - 0.1) / 2, 0.3, 0.02, 0.3, PI / 2, 0, 0, 0, true); }
      m.box(0x6a4a30, 0, 3.24, z, 2.2, 0.1, wl - 0.3);
      for (const dz of [-wl * 0.32, wl * 0.32]) { m.geo(G.ring, 0xc9a86a, 0, 2.1, z + dz, 1.1, 1.05, 0.4, 0, 0, 0, 0, true); for (const s of [-1, 1]) m.box(0x4a2e1c, 1.18 * s, 2.1, z + dz, 0.12, 2.4, 0.14); }
    });
    m.box(0x5a3a24, 0, 0.9, 0.9, 0.18, 0.14, 1.8, 0.12, 0, 0).box(0x5a3a24, 0, 0.98, 1.7, 1.6, 0.14, 0.14).box(0x4a2e1c, -0.55, 0.9, 1.75, 0.12, 0.12, 0.5, 0, 0.4, 0);
    m.cyl(6, C.ink, 0.9, 3.0, 0.05, 0.04, 0.5).box(0x3a2a20, 0.9, 2.62, 0.05, 0.22, 0.3, 0.22).gsph(0xffc062, 0.9, 2.62, 0.05, 0.1);
""")
rep("OB_KINDS.high[0].push('pendulum'); OB_KINDS.high[1].push('pendulum'); OB_KINDS.low[0].push('shifter'); OB_KINDS.low[2].push('shifter');",
    "OB_KINDS.high[0].push('pendulum'); OB_KINDS.high[1].push('pendulum'); OB_KINDS.low[0].push('shifter');")

# ---------- 7. ambience: dark-fantasy sky and roadside events instead of the jokes ----------
rep("const BANNERS = ['SİNYAL YOK, KEYİF ÇOK', 'WİFİ ŞİFRESİ: KOŞ', 'PİNG: 9999 MS', 'BAĞLANTI KOPTU, SEN KOPMA', 'GLİTCH ARKANDA!', 'BU REKLAM ÇEVRİMDIŞI', 'GEZGİN ARANIYOR'];\nconst STAR_WORDS = ['MERHABA', 'KOŞ!', 'SELAM', 'BURADAYIZ', 'PIXRUN'];\n", "")
rep("/* ===== Pixrun 3D · living world: sky events, roadside jokes, fireworks ===== */", "/* ===== Pixrun 3D · living world: sky and roadside ambience (crows, bats, an eagle, a sky serpent, a wolf, a pale stag, spirit lights, stone guardians) ===== */")
cut("function evModel(name) {", "const BANNER_MATS = {};", r"""// ASSET SLOT (ambience): sky and roadside creatures; bodies face +x, wings reach along +z (the right wing is the same mesh turned)
function evModel(name) {
  const m = new MB();
  switch (name) {
    case 'crow': m.sph(0x16141c, 0, 0, 0, 0.26, 0.12, 0.12, true).sph(0x1d1a24, 0.24, 0.05, 0, 0.1, 0.09, 0.09, true).cone(5, 0x4a4450, 0.36, 0.04, 0, 0.03, 0.11, 0, 0, -PI / 2).box(0x16141c, -0.3, 0.02, 0, 0.18, 0.02, 0.12).gsph(0xffcf6a, 0.29, 0.08, 0.06, 0.012).gsph(0xffcf6a, 0.29, 0.08, -0.06, 0.012); break;
    case 'cwing': m.box(0x1d1a24, 0, 0, 0.3, 0.22, 0.02, 0.6).box(0x26222e, -0.05, 0, 0.62, 0.13, 0.02, 0.12); break;
    case 'bat': m.sph(0x1a1418, 0, 0, 0, 0.12, 0.08, 0.08, true).sph(0x1a1418, 0.1, 0.03, 0, 0.06, 0.06, 0.06, true).cone(5, 0x1a1418, 0.1, 0.1, 0.03, 0.02, 0.06).cone(5, 0x1a1418, 0.1, 0.1, -0.03, 0.02, 0.06).gsph(0xff5a3a, 0.15, 0.04, 0.025, 0.012).gsph(0xff5a3a, 0.15, 0.04, -0.025, 0.012); break;
    case 'bwing': m.box(0x241a22, 0, 0, 0.14, 0.14, 0.012, 0.28).box(0x241a22, -0.04, 0, 0.3, 0.09, 0.012, 0.1, 0, 0.6, 0); break;
    case 'eagle': m.sph(0x4a3626, 0, 0, 0, 0.6, 0.2, 0.22, true).sph(0xe8e0d0, 0.56, 0.08, 0, 0.17, 0.15, 0.15, true).cone(5, 0xd8a030, 0.74, 0.04, 0, 0.05, 0.14, 0, 0, -PI / 2).box(0x3a2a1e, -0.64, 0, 0, 0.34, 0.03, 0.36); break;
    case 'ewing': m.box(0x4a3626, 0, 0, 0.72, 0.42, 0.03, 1.44).box(0x2e2218, -0.08, 0, 1.5, 0.28, 0.03, 0.32).box(0x2e2218, 0.12, 0, 1.2, 0.16, 0.03, 0.5); break;
    case 'shead':
      m.sph(0x56687a, 0, 0, 0, 2.2, 0.95, 1.05, true).sph(0x4a5a6c, 1.7, -0.25, 0, 1.2, 0.5, 0.75, true).sph(0xc8d8d0, 1.5, -0.55, 0, 1.0, 0.18, 0.55, true);
      for (const s of [-1, 1]) m.cone(5, 0xd8e4dc, -0.6, 0.75, 0.45 * s, 0.12, 1.6, 0.5 * s, 0, 0.5).gsph(0xffb040, 1.2, 0.3, 0.62 * s, 0.16);
      m.gsph(0xbff4ff, -0.4, 0.95, 0, 0.16);
      break;
    case 'sseg': m.sph(0x56687a, 0, 0, 0, 1.7, 0.9, 0.9, true).sph(0xc8d8d0, 0, -0.42, 0, 1.4, 0.4, 0.62, true).cone(5, 0xd8e4dc, 0, 0.85, 0, 0.16, 0.8).gsph(0xbff4ff, 0, 0.95, 0, 0.13); break;
    case 'wolf':
      m.rock(910, 0x5a564e, 0, 1.0, 0, 1.0, 1.35, 0.9, false, 0.4, C.moss).rock(911, 0x4e4a44, 0.5, 0.4, 0.4, 0.9, 0.7, 0.8, false, 0.4, C.moss);
      { const b = 1.45; m.sph(0xd0dcec, 0, 1.38 + b, 0, 0.62, 0.3, 0.26, true).sph(0xb4c4d8, -0.1, 1.52 + b, 0, 0.42, 0.22, 0.24, true);   // the sky wolf: pale, faintly shining
        for (const [x, z] of [[0.38, 0.12], [0.38, -0.12], [-0.4, 0.12], [-0.4, -0.12]]) m.cyl(5, 0xb4c4d8, x, 1.06 + b, z, 0.05, 0.56);
        m.cyl(5, 0xd0dcec, -0.72, 1.36 + b, 0, 0.07, 0.6, 0, 0, 1.0);
        for (let k = 0; k < 7; k++) m.gsph(0xbfe8ff, (hash(k + 20) - 0.5) * 1.6, 2.4 + hash(k + 23) * 1.0 + b * 0.3, (hash(k + 27) - 0.5) * 0.6, 0.03); }
      break;
    case 'whead':
      m.sph(0xd0dcec, 0.12, 0, 0, 0.2, 0.17, 0.16, true).box(0xb4c4d8, 0.34, -0.04, 0, 0.26, 0.1, 0.12).box(0x2a2624, 0.48, -0.02, 0, 0.04, 0.05, 0.06);
      for (const s of [-1, 1]) m.cone(5, 0xb4c4d8, 0.04, 0.17, 0.08 * s, 0.05, 0.14).gsph(0x9ff0ff, 0.26, 0.04, 0.07 * s, 0.03);
      break;
    case 'stag':
      m.sph(0xd8e4f0, 0, 1.25, 0, 0.62, 0.3, 0.26, true);
      for (const [x, z] of [[0.42, 0.12], [0.42, -0.12], [-0.42, 0.12], [-0.42, -0.12]]) m.cyl(5, 0xc8d6e6, x, 0.6, z, 0.045, 1.2);
      m.cyl(6, 0xd8e4f0, 0.55, 1.62, 0, 0.1, 0.62, 0, 0, -0.6).sph(0xe8f0f8, 0.82, 1.92, 0, 0.22, 0.14, 0.13, true);
      for (const s of [-1, 1]) { m.cyl(5, 0xf0e8d0, 0.74, 2.3, 0.1 * s, 0.025, 0.6, 0.35 * s, 0, 0.2).cyl(5, 0xf0e8d0, 0.66, 2.48, 0.24 * s, 0.02, 0.34, 0.9 * s, 0, -0.3).cyl(5, 0xf0e8d0, 0.84, 2.52, 0.2 * s, 0.02, 0.3, 0.5 * s, 0, 0.7); m.gsph(0xbfe8ff, 0.94, 1.95, 0.08 * s, 0.02); }
      for (let k = 0; k < 6; k++) m.gsph(0xbfe8ff, (hash(k) - 0.5) * 1.2, 0.9 + hash(k + 3) * 1.4, (hash(k + 7) - 0.5) * 0.6, 0.03);
      break;
    case 'wisp': m.gsph(0xeafff6, 0, 0, 0, 0.16).gsph(0x7affc8, 0, 0, 0, 0.3).gsph(0x7affc8, -0.3, -0.08, 0, 0.12).gsph(0x7affc8, -0.52, -0.14, 0, 0.07); break;
    case 'balbal':
      m.box(0x9a958a, 0, 0.75, 0, 0.56, 1.5, 0.34, 0, 0, 0, 0.1).sph(0xa8a296, 0, 1.72, 0, 0.27, 0.32, 0.22, true);
      m.box(0x4a4640, 0, 1.78, 0.2, 0.26, 0.03, 0.03).box(0x4a4640, 0, 1.64, 0.21, 0.04, 0.12, 0.03).box(0x4a4640, 0, 1.54, 0.2, 0.16, 0.025, 0.03);
      m.box(0x5a564e, 0, 1.0, 0.18, 0.36, 0.05, 0.03).box(0x7a766c, 0.06, 1.08, 0.2, 0.14, 0.18, 0.06).rock(920, 0x6a665c, 0, 0, 0, 0.55, 0.15, 0.4, false, 0.3, C.moss);
      break;
    case 'beyes': m.gbox(0xff8a3a, -0.08, 0, 0, 0.1, 0.04, 0.02).gbox(0xff8a3a, 0.08, 0, 0, 0.1, 0.04, 0.02); break;
    case 'deadtree':
      m.tcyl(8, 0x2e2420, 0, 1.8, 0, 0.18, 3.6).cyl(6, 0x2e2420, 0.5, 3.0, 0, 0.07, 1.4, 0, 0, -0.9).cyl(6, 0x2e2420, -0.45, 3.4, 0.1, 0.06, 1.2, 0.2, 0, 0.8).cyl(5, 0x2e2420, 0.1, 3.9, -0.2, 0.05, 1.0, -0.3, 0, -0.3).cyl(5, 0x2e2420, 0.95, 3.45, 0, 0.04, 0.6, 0, 0, -0.2);
      m.rock(930, 0x3a3430, 0, 0, 0, 0.5, 0.2, 0.5, false, 0.3, C.moss);
      break;
    case 'comet': m.gsph(0xffffff, 0, 0, 0, 1.4); for (let i = 1; i < 14; i++) m.gbox(i < 5 ? 0x9effff : i < 10 ? 0x6fb6ff : 0xb07aff, i * 1.6, (hash(i) - 0.5) * 0.8, (hash(i + 4) - 0.5) * 0.8, 1.2, 1.2 - i * 0.07, 1.2 - i * 0.07); break;
    case 'star': m.gbox(0xfff6c8, 0, 0, 0, 6, 0.25, 0.25); break;
    default: m.box(0xff00ff, 0, 0, 0, 1, 1, 1);
  }
  return m.done();
}
const EV_WING = { crow: ['cwing', 0.05], bat: ['bwing', 0.03], eagle: ['ewing', 0.05] };
const EV_SCALE = { crow: 1.8, bat: 2.2, eagle: 2.0, wolf: 2.0, stag: 1.5, balbal: 2.2, deadtree: 1.4, sseg: 0.75, shead: 0.75 };
function evPrep(o) { o.visible = true; o.scale.setScalar(o.userData.bs || 1); o.rotation.set(0, 0, 0); return o; }
function evObj(name) {
  return poolGet('ev:' + name, () => {
    const g = makeModel(cached('ev:' + name, () => evModel(name)));
    const wd = EV_WING[name];
    if (wd) {
      const wl = makeModel(cached('ev:' + wd[0], () => evModel(wd[0]))), wr = makeModel(cached('ev:' + wd[0], () => evModel(wd[0])));
      wl.position.set(0, wd[1], 0); wr.position.copy(wl.position); wr.rotation.y = PI; g.add(wl, wr); g.userData.wings = [wl, wr];
    }
    if (name === 'wolf') { const h = makeModel(cached('ev:whead', () => evModel('whead'))); h.position.set(0.5, 3.07, 0); g.add(h); g.userData.head = h; }
    if (name === 'balbal') { const e = makeModel(cached('ev:beyes', () => evModel('beyes'))); e.position.set(0, 1.74, 0.2); g.add(e); g.userData.eyes = e; }
    shadowAll(g, name !== 'comet' && name !== 'star' && name !== 'wisp');
    g.userData.bs = EV_SCALE[name] || 1;
    return g;
  });
}
""")
cut("const EV_LIST = [", "function shootingStar(", """const EV_LIST = [
  { w: 4, c: () => !NIGHT && curTheme <= 1, f: () => { const dir = chance(0.5) ? 1 : -1; sky({ k: 'crows', t: 0, dur: 16, dir, x: -dir * 38, y: rnd(9, 13), z: rnd(-36, -27) }, ['crow', 'crow', 'crow', 'crow', 'crow', 'crow', 'crow']); } },
  { w: 4, c: () => NIGHT && curTheme !== 2, f: () => { const dir = chance(0.5) ? 1 : -1; sky({ k: 'bats', t: 0, dur: 10, dir, x: -dir * 28, y: rnd(6, 9), z: rnd(-24, -16) }, ['bat', 'bat', 'bat', 'bat', 'bat', 'bat', 'bat', 'bat', 'bat']); } },
  { w: 2.5, c: () => !NIGHT && curTheme <= 1, f: () => sky({ k: 'eagle', t: 0, dur: 24, cx: rnd(-10, 10), y: rnd(19, 25), z: rnd(-68, -55), r: rnd(9, 13), a0: rnd(0, 6) }, ['eagle']) },
  { w: 2, c: () => curTheme === 1 || curTheme === 3 || (NIGHT && curTheme === 0), f: () => { const dir = chance(0.5) ? 1 : -1; sky({ k: 'serpent', t: 0, dur: 42, dir, x: -dir * 72, y: rnd(24, 31), z: rnd(-95, -80) }, ['shead', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg', 'sseg']); } },
  { w: 1, c: () => NIGHT || curTheme >= 2, f: () => sky({ k: 'comet', t: 0, dur: 18, x: 160, y: rnd(90, 120), z: -300 }, ['comet']) },
  { w: 1.5, c: () => NIGHT || curTheme >= 2, f: () => { for (let i = 0; i < 9; i++) shootingStar(-i * 0.3); } },
  { w: 3, c: () => NIGHT && curTheme <= 1, f: () => addRoad('wolf', ['wolf']), r: true },
  { w: 2.5, c: () => curTheme === 0 && nightF > 0.3, f: () => addRoad('stag', ['stag']), r: true },
  { w: 3, c: () => (curTheme === 0 || curTheme === 3) && nightF > 0.4, f: () => addRoad('wisps', ['wisp', 'wisp', 'wisp', 'wisp', 'wisp']), r: true },
  { w: 3, c: () => curTheme <= 1, f: () => addRoad('balbal', ['balbal', 'balbal', 'balbal']), r: true },
  { w: 3, c: () => curTheme <= 1, f: () => addRoad('roost', ['deadtree', 'crow', 'crow', 'crow', 'crow']), r: true }
];
""")
rep("const EV_NAMES = ['ufo', 'cow', 'plane', 'bird', 'balloon', 'sat', 'whale', 'duck', 'alien', 'snail', 'speedcam', 'pigeon', 'tumble', 'golfer', 'router', 'cat', 'comet', 'star'];",
    "const EV_NAMES = ['crow', 'bat', 'eagle', 'shead', 'sseg', 'wolf', 'stag', 'wisp', 'balbal', 'deadtree', 'comet', 'star'];")
cut("function updateEvents(dt, active, skyOnly) {", "function bubble(", r"""function updateEvents(dt, active, skyOnly) {
  if (active) {
    evtTimer -= dt; starTimer -= dt;
    if (evtTimer <= 0) { spawnEvent(skyOnly); evtTimer = rnd(5, 9.5); }
    if ((NIGHT || curTheme >= 2) && starTimer <= 0) { shootingStar(0); starTimer = rnd(2.5, 6); }
  }
  if (moonWink > 0) moonWink -= dt;
  if (flash > 0) flash -= dt;
  for (let i = EVT.length - 1; i >= 0; i--) {
    const e = EVT[i];
    e.t += dt;
    if (e.t >= e.dur) { releaseEvent(e); EVT.splice(i, 1); continue; }
    if (e.t < 0) continue;
    const o = e.objs ? e.objs[0] : null;
    switch (e.k) {
      case 'crows':
        e.x += e.dir * 6.5 * dt;
        e.objs.forEach((b, j) => { const ox = Math.abs(j - 3) * 2.6 * -e.dir, oy = Math.abs(j - 3) * 0.7; b.position.set(e.x + ox, e.y + oy + Math.sin(time * 1.6 + j) * 0.4, e.z + (j - 3) * 0.9); b.rotation.y = e.dir > 0 ? 0 : PI; const f = Math.sin(time * 9 + j * 0.7) * 0.75; b.userData.wings[0].rotation.x = f; b.userData.wings[1].rotation.x = -f; });
        if (Math.abs(e.x) > 50) e.dur = 0;
        break;
      case 'bats':
        e.x += e.dir * 9 * dt;
        e.objs.forEach((b, j) => { b.position.set(e.x + (j - 4) * 1.6 * -e.dir + Math.sin(time * 6 + j * 1.7) * 1.1, e.y + Math.sin(time * 8.3 + j * 2.1) * 0.9 + (j % 3) * 0.6, e.z + (j - 4) * 0.7); b.rotation.set(0, e.dir > 0 ? 0 : PI, Math.sin(time * 5 + j) * 0.3); const f = Math.sin(time * 34 + j * 1.3) * 0.9; b.userData.wings[0].rotation.x = f; b.userData.wings[1].rotation.x = -f; });
        if (Math.abs(e.x) > 36) e.dur = 0;
        break;
      case 'eagle': {
        const a = e.a0 + e.t * 0.24;
        o.position.set(e.cx + Math.cos(a) * e.r, e.y + Math.sin(e.t * 0.5) * 1.5, e.z + Math.sin(a) * e.r * 0.5);
        o.rotation.set(0, -a - PI / 2, -0.25);
        const f = Math.sin(e.t * 0.7) > 0.8 ? Math.sin(time * 9) * 0.55 : 0.06; o.userData.wings[0].rotation.x = f; o.userData.wings[1].rotation.x = -f;
        break;
      }
      case 'serpent':
        e.x += e.dir * 4.5 * dt;
        e.objs.forEach((b, j) => { const x = e.x - e.dir * j * 2.0, ph = x * 0.09 + time * 1.1; b.position.set(x, e.y + Math.sin(ph) * 2.4, e.z + Math.cos(ph * 0.7) * 1.6); b.rotation.set(0, e.dir > 0 ? 0 : PI, Math.cos(ph) * 0.35 * e.dir); b.scale.setScalar(0.75 * (j === 0 ? 1 : 1 - j * 0.05)); });
        if (Math.abs(e.x) > 100) e.dur = 0;
        break;
      case 'comet': e.x -= 9 * dt; e.y -= 1.5 * dt; o.position.set(e.x, e.y, e.z); o.rotation.z = -0.12; if (e.x < -180) e.dur = 0; break;
      case 'star': e.x += e.vx * dt; e.y += e.vy * dt; o.visible = true; o.position.set(e.x, e.y, e.z); o.rotation.z = Math.atan2(e.vy, e.vx); o.scale.x = 1 - e.t / e.dur; break;
      default: break;
    }
  }
  for (let i = ROADEV.length - 1; i >= 0; i--) {
    const e = ROADEV[i]; e.t += dt;
    if (e.z < dist - 12) { releaseEvent(e); ROADEV.splice(i, 1); continue; }
    syncRoadEvent(e);
  }
}
function syncRoadEvent(e) {
  const z = zOf(e.z), rel = e.z - dist, o = e.objs[0], s = e.side;
  switch (e.k) {
    case 'wolf': {   // on a rock well off the road: it howls at the moon as the runner comes, then lopes away
      if (!e.trig && rel < 52) { e.trig = true; e.ft = e.t; sfx('howl'); }
      const ht = e.trig ? e.t - e.ft : 0, run = e.trig && ht > 2.2 ? ht - 2.2 : 0;
      o.position.set(s * (ROAD_HALF + 2.3 + run * 6), 0, z); o.rotation.set(0, run > 0 ? (s > 0 ? 0 : PI) : (s > 0 ? -PI * 0.75 : -PI * 0.25), 0); o.visible = run < 2.5;
      o.userData.head.rotation.z = e.trig && ht < 2.0 ? Math.min(1, ht * 3) * 0.95 : 0;
      break;
    }
    case 'stag': {   // a pale stag at the forest edge watches the runner, then leaps into the trees
      if (!e.trig && rel < 30) { e.trig = true; e.ft = e.t; }
      const lt = e.trig ? e.t - e.ft : 0;
      o.position.set(s * (ROAD_HALF + 1.0 + lt * 9), Math.max(0, Math.sin(Math.min(lt * 3.2, PI)) * 1.4), z - lt * 2); o.rotation.set(0, s > 0 ? (e.trig ? PI * 0.2 : -PI * 0.8) : (e.trig ? PI * 0.8 : -PI * 0.2), 0);
      o.scale.setScalar(o.userData.bs * Math.max(0.001, 1 - lt * 0.45));
      break;
    }
    case 'wisps': {   // spirit lights drift beside the road, then swirl up and away as the runner passes
      const up = rel < 22 ? (22 - rel) / 22 : 0;
      e.objs.forEach((b, j) => { const a = time * (0.9 + j * 0.13) + j * 1.3; b.position.set(s * (ROAD_HALF + 0.3 + j * 0.4 + Math.cos(a) * 0.4) + s * up * 3, 1.9 + Math.sin(a * 1.3) * 0.35 + j * 0.25 + up * up * 5, z + Math.sin(a) * 0.8 - j * 1.4); });
      break;
    }
    case 'balbal': {   // a stone guardian: its eyes kindle as the runner comes near
      if (!e.trig && rel < 44) { e.trig = true; e.ft = e.t; sfx('ember'); }
      e.objs.forEach((b, j) => {   // a row of three, as they stand on the steppe
        b.position.set(s * (ROAD_HALF + 0.75 + j * 0.2), 0, zOf(e.z + j * 4.4)); b.rotation.set(0, s > 0 ? -PI / 2 + 0.35 : PI / 2 - 0.35, 0);
        const eo = b.userData.eyes, k = e.trig ? e.t - e.ft - j * 0.25 : -1; eo.visible = k > 0; if (k > 0) eo.scale.set(1, Math.min(1, k * 4), 1);
      });
      break;
    }
    case 'roost': {   // crows on a dead tree take off as the runner comes
      const tr = e.objs[0], bx = s * (ROAD_HALF + 1.1);
      tr.position.set(bx, 0, z); tr.rotation.set(0, s > 0 ? 0 : PI, 0);
      if (!e.trig && rel < 36) { e.trig = true; e.ft = e.t; sfx('caw'); }
      const PER = [[0.85, 3.42, 0], [-0.85, 3.85, 0.1], [0.25, 4.38, -0.2], [1.25, 3.72, 0]];
      for (let j = 1; j < e.objs.length; j++) {
        const b = e.objs[j], pp = PER[(j - 1) % 4], ft = e.trig ? e.t - e.ft - j * 0.12 : 0, fl = Math.max(0, ft);
        b.position.set(bx + s * pp[0] * 1.4 + s * fl * (3 + j), pp[1] * 1.4 + 0.1 + fl * (3 + j * 0.7), z + pp[2] - fl * 2);
        b.rotation.set(0, s > 0 ? -PI / 2 + 0.6 : PI / 2 - 0.6, 0); b.scale.setScalar(1.3);
        const f = fl > 0 ? Math.sin(time * 14 + j) * 0.8 : 0.9; b.userData.wings[0].rotation.x = f; b.userData.wings[1].rotation.x = -f;
        b.visible = fl < 5;
      }
      break;
    }
    default: break;
  }
}
""")
cut("function drawEventOverlays() {", "/* ===== Pixrun 3D · game loop", "function drawEventOverlays() { }   // v4: the ambience speaks without speech bubbles or pop-ups\n\n")
# sounds for the ambience
rep("  ufo() { tone(500, 0.9, { type: 'sine', vol: 0.05, slide: 1100 }); },",
"""  howl() { const t = AU.ac.currentTime; tone(300, 0.7, { type: 'sine', vol: 0.05, slide: 560, attack: 0.25 }); tone(560, 1.3, { type: 'sine', vol: 0.05, slide: 380, attack: 0.05, when: t + 0.7 }); tone(600, 0.7, { type: 'triangle', vol: 0.012, slide: 1120, attack: 0.25 }); },
  caw() { const t = AU.ac.currentTime; for (let i = 0; i < 3; i++) { noise(0.09, { type: 'bandpass', freq: 1300, freq2: 900, q: 4, vol: 0.12, when: t + i * 0.16 }); tone(520, 0.08, { type: 'sawtooth', vol: 0.02, slide: 380, when: t + i * 0.16 }); } },
  ember() { tone(70, 0.9, { type: 'sine', vol: 0.09, slide: 52, attack: 0.08 }); noise(0.6, { type: 'lowpass', freq: 400, freq2: 120, vol: 0.08 }); },""")

# leftovers of the joke banners in the prewarm, the old dash sound
cut("const BANNER_MATS = {};", "/* ---------- spawning ---------- */", "")
rep(", ...Object.values(GATE_MATS), bannerMat(BANNERS[0]).mat];", ", ...Object.values(GATE_MATS)];")
rep("  for (const b of BANNERS) IDLEQ.push(() => renderer.initTexture(bannerMat(b).mat.map));\n", "")
rep("bigText('HIZ PATLAMASI!', 1.0); sfx('glitch'); }", "bigText('HIZ PATLAMASI!', 1.0); sfx('near'); }")

# creatures are reset on reuse; the roadside props that would stand in a creature's place step aside
rep("function sky(e, names) { if (STATE === 'menu' && e.z) e.z = -e.z; e.objs = names.map((n) => evObj(n)); EVT.push(e); return e; }",
    "function sky(e, names) { if (STATE === 'menu' && e.z) e.z = -e.z; e.objs = names.map((n) => evPrep(evObj(n))); EVT.push(e); return e; }")
rep("""  const e = Object.assign({ k, z: dist + 140, side, t: 0, trig: false }, extra || {});
  e.objs = names.map((n) => evObj(n));
  ROADEV.push(e);
}""", """  const e = Object.assign({ k, z: dist + 140, side, t: 0, trig: false }, extra || {});
  e.objs = names.map((n) => evPrep(evObj(n)));
  const z0 = e.z - 8, z1 = e.z + 16;
  for (let i = PROPS.length - 1; i >= 0; i--) { const q = PROPS[i]; if (q.side === side && q.z > z0 && q.z < z1 && Math.abs(q.x) < 10.5 && q.n !== 'cliff') { poolPut(q.obj); PROPS.splice(i, 1); } }
  EV_CLEAR.push({ side, z0, z1 });
  ROADEV.push(e);
}
const EV_CLEAR = [];
function evClear(z, side) { for (let i = EV_CLEAR.length - 1; i >= 0; i--) { const c = EV_CLEAR[i]; if (c.z1 < dist - 20) { EV_CLEAR.splice(i, 1); continue; } if (c.side === side && z > c.z0 && z < c.z1) return true; } return false; }""")
rep("const z = PC[key]; if (gateNear(z)) { PC[key] += 3; continue; }", "const z = PC[key]; if (gateNear(z) || evClear(z, side)) { PC[key] += 3; continue; }")
rep("  EVT.length = 0; ROADEV.length = 0; evtTimer = 2.5;", "  EVT.length = 0; ROADEV.length = 0; EV_CLEAR.length = 0; evtTimer = 2.5;")

rep("""function addRoad(k, names, extra) {
  const side = chance(0.5) ? -1 : 1;""", """function sideHidden(side, z) { for (const o of OBS) if ((o.type === 'block' || o.type === 'moving') && o.lane === side && o.h > 2 && o.z2 > z - 48 && o.z1 < z + (o.type === 'moving' ? 70 : 6)) return true; return false; }
function addRoad(k, names, extra) {
  let side = chance(0.5) ? -1 : 1;
  if (sideHidden(side, dist + 140)) { side = -side; if (sideHidden(side, dist + 140)) return; }   // a row of wagons would hide it: another time""")

open(p, 'w').write(s)
print('p15 ok')
