# v3 · worlds are 3 km long and flow into each other: over the last 300 m the sky, light, fog, grade and palette LUT blend toward
# the next world and its far landscape fades in; the next world's decor starts to appear among the old one (pioneers), the old
# lingers a little past the border; at the border the road runs through a long stone gallery (dim, braziers, a narrower view, the
# music muffled) and a world card greets the runner as the gallery opens onto the new world
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'work/index.html'
s = open(p).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90]); s = s.replace(a, b)

rep("const WORLD_LEN = 2000, DAY_LEN = 1400, DAY_OFFSET = 84;", "const WORLD_LEN = 3000, DAY_LEN = 1400, DAY_OFFSET = 84, WBLEND = 300;")
rep("const THEME_NAME = ['UZAYLI ORMANI', 'KRİSTAL KANYON', 'AY KOLONİSİ'];", "const THEME_NAME = ['HARABE ORMANI', 'KRİSTAL KANYON', 'AY KOLONİSİ'];")

# ---------- lighting: per-world light, then blended ----------
rep("""function updateLighting() {
  const p = dayPhase, th = curTheme, T = THEMES[th], moon = th === 2;""",
"""function lightFor(th) {
  const p = dayPhase, T = THEMES[th], moon = th === 2;""")
rep("""  { const nx = themeAt(dist + 40), G = GRADE[th]; u.lutA.value = th; u.lutB.value = nx; u.lutMix.value = nx !== th ? clamp(((dist % WORLD_LEN) - (WORLD_LEN - 40)) / 40, 0, 1) : 0;
    u.shTint.value.set(G[0], G[1], G[2]); u.liTint.value.set(G[3], G[4], G[5]); }""",
"""  { const G = GRADE[th]; u.shTint.value.set(G[0], G[1], G[2]); u.liTint.value.set(G[3], G[4], G[5]); }""")
rep("""  for (const c of CLOUDS) c.visible = !moon && th !== 0;
}""",
"""  for (const c of CLOUDS) c.visible = !moon && th !== 0;
}
// the world blend: k goes 0 → 1 over the last WBLEND metres of a world (curTheme switches at the border, where k is 1)
function worldBlend(d) { const w = Math.floor(Math.max(0, d) / WORLD_LEN), into = Math.max(0, d) - w * WORLD_LEN; return { a: w % NTH, b: (w + 1) % NTH, k: smooth(clamp((into - (WORLD_LEN - WBLEND)) / WBLEND, 0, 1)) }; }
const LS = {};
function keep(key, v) { if (!LS[key]) LS[key] = v.clone(); LS[key].copy(v); }
function saveLight() {
  const u = postMat.uniforms;
  keep('skyT', SKYT); keep('skyH', SKYH); keep('rim', U.uRim.value); keep('sunC', sunL.color); keep('hemiC', hemi.color); keep('hemiG', hemi.groundColor); keep('dir', SUN_DIR); keep('cloudE', MAT.cloud.emissive);
  keep('sh', u.shTint.value); keep('li', u.liTint.value); keep('glowC', u.glowCol.value); keep('sunP', u.sunP.value); keep('moonP', u.moonP.value);
  LS.sunI = sunL.intensity; LS.hemiI = hemi.intensity; LS.fogN = scene.fog.near; LS.fogF = scene.fog.far; LS.win = MAT.win.emissiveIntensity; LS.pool = MAT.pool.opacity;
  LS.glow = u.glow.value; LS.nf = u.nightF.value; LS.nebX = u.nebX.value; LS.neb = u.neb.value; LS.N = nightF;
}
function mixLight(k) {
  const u = postMat.uniforms;
  SKYT.lerp(LS.skyT, k); SKYH.lerp(LS.skyH, k); U.uRim.value.lerp(LS.rim, k);
  sunL.intensity = lerp(sunL.intensity, LS.sunI, k); hemi.intensity = lerp(hemi.intensity, LS.hemiI, k);
  sunL.color.lerp(LS.sunC, k); hemi.color.lerp(LS.hemiC, k); hemi.groundColor.lerp(LS.hemiG, k);
  SUN_DIR.lerp(LS.dir, k).normalize(); sunL.position.copy(sunL.target.position).addScaledVector(SUN_DIR, 60); stabiliseShadow();
  scene.fog.color.copy(SKYH); scene.fog.near = lerp(scene.fog.near, LS.fogN, k); scene.fog.far = lerp(scene.fog.far, LS.fogF, k);
  MAT.win.emissiveIntensity = lerp(MAT.win.emissiveIntensity, LS.win, k); MAT.pool.opacity = lerp(MAT.pool.opacity, LS.pool, k); MAT.cloud.emissive.lerp(LS.cloudE, k);
  u.shTint.value.lerp(LS.sh, k); u.liTint.value.lerp(LS.li, k); u.glowCol.value.lerp(LS.glowC, k); u.glow.value = lerp(u.glow.value, LS.glow, k);
  u.nightF.value = lerp(u.nightF.value, LS.nf, k); u.nebX.value = lerp(u.nebX.value, LS.nebX, k); u.neb.value = lerp(u.neb.value, LS.neb, k);
  u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); nightF = lerp(nightF, LS.N, k);
  // sun and moon discs: the outgoing one sets, the incoming one rises
  if (k < 0.5) { u.sunP.value.z *= 1 - 2 * k; u.moonP.value.z *= 1 - 2 * k; }
  else { u.sunP.value.copy(LS.sunP); u.moonP.value.copy(LS.moonP); u.sunP.value.z *= 2 * k - 1; u.moonP.value.z *= 2 * k - 1; }
}
const skyAlpha = (i, a, b, k) => (i === a ? (a === b ? 1 : 1 - k) : i === b ? k : 0);
function fadeSky(a, b, k) {
  for (let i = 0; i < NTH; i++) {
    const f = FAR[i]; if (!f) continue; const al = skyAlpha(i, a, b, k);
    for (const bd of f.bands) { bd.visible = al > 0.01; bd.material.transparent = al < 0.99; bd.material.opacity = al; bd.material.depthWrite = al >= 0.99; }
  }
  if (EARTH) { const al = skyAlpha(2, a, b, k); EARTH.visible = al > 0.01; EARTH.material.transparent = al < 0.99; EARTH.material.opacity = al; }
  if (PLANET) { const al = skyAlpha(3, a, b, k); PLANET.visible = al > 0.01; PLANET.material.opacity = al; PLANET.material.color.setHex(0xffc8f0); PLANET.scale.set(150, 94, 1); PLANET.position.set(camera.position.x + 70, camera.position.y + 120, camera.position.z - 480); }
  if (BIGMOON) {
    const a1 = skyAlpha(1, a, b, k), a3 = skyAlpha(3, a, b, k), nb = a3 > a1; BIGMOON.visible = a1 + a3 > 0.01; BIGMOON.material.opacity = a1 + a3;
    BIGMOON.material.color.setHex(nb ? 0xb8e8ff : 0xffffff); BIGMOON.scale.setScalar(nb ? 34 : 52); BIGMOON.position.set(camera.position.x + (nb ? -110 : 96), camera.position.y + (nb ? 80 : 110), camera.position.z - 480);
  }
  { const al = skyAlpha(1, a, b, k) + skyAlpha(3, a, b, k); for (const c of CLOUDS) c.visible = al > 0.01; MAT.cloud.transparent = al < 0.99; MAT.cloud.opacity = al; }
}
// inside the gallery at the border: dimmer light, a narrower view, the music muffled
const TUN = { k: 0, inside: false };
function tunnelK() { const nb = Math.round(dist / WORLD_LEN) * WORLD_LEN; if (nb <= 0 || STATE === 'menu') return 0; return 1 - smooth(clamp((Math.abs(dist - nb) - 15) / 9, 0, 1)); }
function tunnelLight() {
  const k = tunnelK(); TUN.k = k;
  if (k > 0.001) { sunL.intensity *= 1 - 0.62 * k; hemi.intensity *= 1 - 0.42 * k; MAT.pool.opacity = lerp(MAT.pool.opacity, 0.65, k); }
  const ins = k > 0.5 && STATE === 'run'; if (ins !== TUN.inside) { TUN.inside = ins; musicMuffle(ins); }
}
function updateLighting() {
  const wb = worldBlend(dist), a = curTheme, u = postMat.uniforms;
  const b = wb.a === a ? wb.b : a, k = wb.a === a && STATE !== 'menu' ? wb.k : 0;
  if (k > 0.001) { lightFor(b); saveLight(); }
  lightFor(a);
  if (k > 0.001) mixLight(k);
  u.lutA.value = a; u.lutB.value = b; u.lutMix.value = k;
  fadeSky(a, b, k);
  tunnelLight();
}""")
rep("const fv = BASE_FOV + (DASH.t > 0 ? 14 : BOOST.t > 0 ? 7 : 0) + camKick * 8;", "const fv = BASE_FOV + (DASH.t > 0 ? 14 : BOOST.t > 0 ? 7 : 0) + camKick * 8 - TUN.k * 7;")

# ---------- the gallery at the border (replaces the neon gate) ----------
rep("""function makeGate(th) {
  const grp = makeModel(cached('gate', buildGate));
  if (!GATE_MATS[th]) GATE_MATS[th] = curveMat(new THREE.MeshBasicMaterial({ map: tex(gateCanvas(THEME_NAME[th])) }), { GLOW_A: '0.5' });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10.92, 2.1), GATE_MATS[th]); sign.position.set(0, 13.25, 0.11); grp.add(sign);
  return grp;
}""",
"""// ASSET SLOT (border gallery): a 44 m stone gallery centred on the border (local z +22 near end … -22 far end): twelve arches on
// pillars, walls with broken windows, a vault over every other bay (light falls through the open ones), braziers, glowing keystone
// runes in the next world's colour, a portal with the next world's name; arch radius 5.6 m above 8 m (13.6 m clear at the crown: the jetpack camera passes)
const TUN_STYLE = [[0x8a8274, 0x6e6658, 0xffa040, 0x5a7a34], [0x76806a, 0x5c6652, 0x7dffa0, 0x4a6a3a], [0x6e6878, 0x56505e, 0xc89bff, 0x4a4458], [0x4c4668, 0x3a3452, 0x6ff2ff, 0x3a3060]];
// a carved stone plaque over the gallery's mouth: the next world's name in gold, rune studs in the world's colour
const PLAQUE_RUNE = ['#ffa040', '#7dffa0', '#c89bff', '#6ff2ff'];
function plaqueCanvas(name, th) {
  const w = 208, h = 40, [c, g] = makeCanvas(w, h), rc = PLAQUE_RUNE[th] || PLAQUE_RUNE[0];
  g.fillStyle = '#1e1814'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a6c5a'; g.fillRect(1, 1, w - 2, h - 2);
  g.fillStyle = '#5a4e40'; g.fillRect(3, 3, w - 5, h - 5);
  g.fillStyle = '#2c241e'; g.fillRect(5, 5, w - 10, h - 10);
  for (let x = 6; x < w - 6; x += 7) for (let y = 6; y < h - 6; y += 5) if (hash(x * 13 + y * 7) < 0.18) { g.fillStyle = '#352c25'; g.fillRect(x, y, 2, 1); }
  for (const x of [11, w - 12]) { g.fillStyle = '#1e1814'; g.fillRect(x - 3, h / 2 - 3, 7, 7); g.fillStyle = rc; g.fillRect(x - 2, h / 2 - 1, 5, 3); g.fillRect(x - 1, h / 2 - 2, 3, 5); g.fillStyle = '#ffffff'; g.fillRect(x, h / 2, 1, 1); }
  drawText(name, w / 2, 9, 9, 2, 'center', 8, g);
  g.fillStyle = rc; for (let x = w / 2 - 40; x <= w / 2 + 40; x += 8) g.fillRect(x, 30, 2, 2);
  return c;
}
function buildTunnel(th) {
  const m = new MB(), [st, st2, acc, moss] = TUN_STYLE[th] || TUN_STYLE[0], HL = 22, X = 5.75, R = 5.6, SP = 8, WX = X + 0.4;
  for (let i = 0; i <= 11; i++) {
    const z = HL - i * 4;
    for (const s of [-1, 1]) {
      m.box(st2, (X + 0.05) * s, 0.45, z, 1.7, 0.9, 1.5).box(i & 1 ? st : st2, X * s, SP / 2, z, 1.25, SP, 1.15, 0, 0, 0, 0.04).box(st2, X * s, SP + 0.15, z, 1.5, 0.3, 1.35);
      if (i < 11) {
        const wz = z - 2, broken = hash(th * 31 + i * 7 + (s > 0 ? 3 : 0)) < 0.38;
        if (!broken) m.box(i & 1 ? st2 : st, WX * s, SP / 2, wz, 0.5, SP, 2.9, 0, 0, 0, 0.05);
        else { m.box(st, WX * s, 1.3, wz, 0.5, 2.6, 2.9).box(st, WX * s, SP - 0.9, wz, 0.5, 1.8, 2.9); m.rock(400 + i * 3 + (s > 0 ? 1 : 0), st2, (X - 0.2) * s, 0.1, wz + 0.5, 0.45, 0.3, 0.4); }
      }
      if (i % 2 === 0) { const bx = (X - 0.8) * s; m.box(0x3a302a, bx, 2.7, z, 0.32, 0.1, 0.32).cone(6, 0x3a302a, bx, 2.9, z, 0.3, 0.32, PI, 0, 0); m.glow(G.cone8, acc, bx, 3.28, z, 0.17, 0.5, 0.17).gsph(0xfff0c0, bx, 3.12, z, 0.09); }
    }
    const N = 12;
    for (let k = 0; k < N; k++) { const a0 = PI * (k + 0.5) / N; m.box((k + i) & 1 ? st : st2, Math.cos(a0) * R, SP + Math.sin(a0) * R, z, 1.6, 1.15, 1.15, 0, 0, a0 - PI / 2); }
    m.box(st2, 0, SP + R + 0.35, z, 1.0, 0.95, 1.25).gbox(acc, 0, SP + R + 0.35, z + 0.64, 0.34, 0.46, 0.02);
    if (i < 11 && i % 2 === 0) for (let k = 0; k < 9; k++) { const a0 = PI * (k + 0.5) / 9; m.box(st2, Math.cos(a0) * (R + 0.42), SP + Math.sin(a0) * (R + 0.42), z - 2, 2.2, 0.5, 2.9, 0, 0, a0 - PI / 2); }
    if (th !== 3 && i % 3 === 1) for (let k = 0; k < 5; k++) m.cyl(5, moss, (k - 2) * 1.5, SP + R - 0.9 - (k % 2) * 0.6, z, 0.03, 1.4 + (k % 3) * 0.6);
  }
  for (const s of [-1, 1]) m.box(st2, (X + 0.5) * s, 7.6, HL + 0.7, 2.4, 15.2, 1.8, 0, 0, 0, 0.04);
  m.box(st2, 0, SP + R + 1.6, HL + 0.7, 15, 2.6, 1.8).box(st, 0, SP + R + 3.1, HL + 0.7, 10.4, 0.5, 1.4);
  return m.done();
}
function makeGate(th) {
  const grp = makeModel(cached('tunnel:' + th, () => buildTunnel(th)));
  if (!GATE_MATS['t' + th]) GATE_MATS['t' + th] = curveMat(new THREE.MeshBasicMaterial({ map: tex(plaqueCanvas(THEME_NAME[th], th)) }), { GLOW_A: '0.35' });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10.92, 2.1), GATE_MATS['t' + th]); sign.position.set(0, 8 + 5.6 + 1.6, 22 + 1.62); grp.add(sign);
  return grp;
}""")
rep("  for (let i = GATES.length - 1; i >= 0; i--) if (GATES[i].z < dist - 20) {", "  for (let i = GATES.length - 1; i >= 0; i--) if (GATES[i].z < dist - 42) {")
# a line of coins through the gallery
rep("""    if (z0 + len > nb - 30) { placeGate(nb); if (nb - 24 - z0 > 6) coinLine(z0 + 2, Math.min(18, nb - 26 - z0)); SP.cursor = nb + 36; continue; }""",
"""    if (z0 + len > nb - 30) { placeGate(nb); if (nb - 24 - z0 > 6) coinLine(z0 + 2, Math.min(18, nb - 26 - z0)); for (let z = nb - 16; z < nb + 18; z += 1.6) addCoin(0, z, 0.7 + Math.max(0, Math.sin((z - nb + 16) / 34 * PI * 3)) * 0.9); SP.cursor = nb + 36; continue; }""")

# ---------- decor: the next world's props start to appear in the last stretch, the old ones linger past the border ----------
rep("""function spawnProps(ahead) {""",
"""function propTheme(z) {
  const w = Math.floor(Math.max(0, z) / WORLD_LEN), into = Math.max(0, z) - w * WORLD_LEN;
  if (into > WORLD_LEN - WBLEND) { const k = (into - (WORLD_LEN - WBLEND)) / WBLEND; if (Math.random() < k * k * 0.75) return (w + 1) % NTH; }
  else if (w > 0 && into < 70 && Math.random() < (1 - into / 70) * 0.35) return (w - 1 + NTH) % NTH;
  return w % NTH;
}
function gateNear(z) { const nb = Math.round(z / WORLD_LEN) * WORLD_LEN; return nb > 0 && Math.abs(z - nb) < 26; }
function spawnProps(ahead) {""")
rep("    while (PC[key] < lim) { const z = PC[key], p = propFor(themeAt(z), side); addProp(p, z, side); PC[key] += p.gap; }",
    "    while (PC[key] < lim) { const z = PC[key]; if (gateNear(z)) { PC[key] += 3; continue; } const p = propFor(propTheme(z), side); addProp(p, z, side); PC[key] += p.gap; }")
rep("""      const z = PC[bk], th = themeAt(z);""", """      const z = PC[bk], th = propTheme(z);""")
rep("""      const z = PC[fk], th = themeAt(z);""", """      const z = PC[fk], th = propTheme(z);""")

# ---------- the world card, music handover ----------
rep("""  if (th !== curTheme) { curTheme = th; worldFx = 0.7; sfx('glitch'); musicSwitch(th); bigText(THEME_NAME[th], 2.0); }""",
"""  if (th !== curTheme) { curTheme = th; musicSwitch(th); worldCard(th, Math.floor(dist / WORLD_LEN) + 1, Math.round(dist / WORLD_LEN) * WORLD_LEN + 20); }""")
rep("""function drawWorldFx() {""",
"""const WCARD = { th: -1, n: 1, start: 0, t: 0 };
function worldCard(th, n, start) { WCARD.th = th; WCARD.n = n; WCARD.start = start; WCARD.t = 0; }
const WCARD_COL = [['#fff2d8', '#e8c890', '#b8884a'], ['#f2fff0', '#b8f0c0', '#5ab878'], ['#f6f0ff', '#d0c0f0', '#9a80d0'], ['#f0fcff', '#a8ecff', '#50b8e0']];
function drawWorldCard() {
  if (WCARD.th < 0 || STATE !== 'run' || dist < WCARD.start) return;
  const t = WCARD.t, D = 3.4;
  if (t > D) { WCARD.th = -1; return; }
  const a = clamp(Math.min(t / 0.5, (D - t) / 0.7), 0, 1), y = H * 0.29 - (1 - a) * 6, cols = WCARD_COL[WCARD.th] || WCARD_COL[0];
  fxText('BÖLGE ' + WCARD.n, W / 2, y - 24, 12, a * 0.9, cols, 0);
  fxText(THEME_NAME[WCARD.th], W / 2, y, 25, a, cols, 0);
  const k = fxc.width / W, w = Math.min(1, t / 0.9) * 150;
  fxg.save(); fxg.globalAlpha = a * 0.8; fxg.fillStyle = cols[1]; fxg.fillRect((W / 2 - w / 2) * k, (y + 18) * k, w * k, Math.max(1, k)); fxg.fillRect((W / 2 - w / 2) * k, (y - 39) * k, w * k, Math.max(1, k)); fxg.restore();
}
function drawWorldFx() {""")
rep("  if (worldFx > 0) drawWorldFx();", "  if (worldFx > 0) drawWorldFx();\n  drawWorldCard();")
rep("function update(dt) {\n  time += dt;", "function update(dt) {\n  time += dt;\n  if (WCARD.th >= 0 && STATE === 'run' && dist >= WCARD.start) WCARD.t += dt;")
# at a world border the world card speaks instead of the km banner
rep("fireworks(3); bigText(km + ' KM!', 1.5); }", "fireworks(3); if ((km * 1000) % WORLD_LEN) bigText(km + ' KM!', 1.5); }")
rep("  curTheme = 0; lastKm = 0; newRecord = false; recordShown = false;", "  curTheme = 0; lastKm = 0; newRecord = false; recordShown = false; worldCard(0, 1, 18);")

open(p, 'w').write(s)
print('p14 ok')
