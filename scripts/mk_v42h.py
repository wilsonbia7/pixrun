"""V46 · the run: a crash is a crash, the weapon on the back, everything stands on something."""
import io, os, sys, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v46 run'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
# ---- set pieces of the road (art/v46/engel46.py)
import re as _re
for b_ in ('engel46', 'hayvan46', 'yetenek46'): i = p.t.index("for (const b of BLB) blLoad(b);"); j = p.t.index("\n", i); p.t = p.t[:j + 1] + "blLoad('%s');\n" % base64.b64encode(open(os.path.join(H, '../art/out/%s.bin' % b_), 'rb').read()).decode() + p.t[j + 1:]
# ---- crash
p.rep("    if (hasPU('shield')) { usePU('shield'); PL.inv = 1.3; addShake(6);", "    KZ46.o = hit === 'crash' ? o : null;\n    if (hasPU('shield')) { usePU('shield'); PL.inv = 1.3; addShake(6);")
a = p.t.index("    const t = clamp(PL.deadT / 0.25, 0, 1);\n    bodyX = 0.55 * t;"); b = p.t.index("  } else if (PL.dead && deathReason === 'fall') {", a)
V = "hipsY, torsoX, torsoY, torsoZ, bodyX, bodyY, hL, hR, kL, kR, sL, sR, eL, eR, sLz, sRz, neckX, neckY, flare, flut"
p.t = p.t[:a] + "    ({ %s } = kzPose46({ %s }, HB));\n" % (V, V) + p.t[b:]
p.add(rd('v46kaza.js'))
p.rep("hit = o.z1 >= prevDist - 0.08 && lat < o.hw ? 'crash' : 'side';", "hit = (o.kind === 'kaya46' || o.z1 >= prevDist - 0.08) && lat < o.hw ? 'crash' : 'side';")
# ---- weapon
lay(p, rd('v46silah.js'))
p.rep("'flames', 'eqW', 'eqW2', 'bow']) keep(R[k]);", "'flames', 'eqW', 'eqW2', 'eqB', 'bow']) keep(R[k]);")
p.rep("'bow', 'eqW', 'eqW2']) if (R[k]) R[k].visible = false;", "'bow', 'eqW', 'eqW2', 'eqB']) if (R[k]) R[k].visible = false;")
# ---- the land
a = p.t.index("  if (r() < 0.36) { const s = r() < 0.5 ? -1 : 1, n = r() < 0.5 ? 'f1' : 'f2'"); b = p.t.index("\n", a); p.t = p.t[:a] + "  if (r() < 0.42) bough46(th, r() < 0.5 ? -1 : 1, z0 + 20 * r(), r);" + p.t[b:]
p.rep("if (b) { if (k !== 't') continue; x += 6; y = -7.5 - 5 * r(); } else y = hill38(x);", "if (b) { if (k !== 't') continue; x += 5; y = -16.4; } else y = hill38(x);")
p.rep("fldPut(th, id, s * x, y, z, b ? sc * 1.5 : sc, mir);", "fldPut(th, id, s * x, y, z, b ? (15 + 5 * u) / (q[3] / 72) : sc, mir);")
p.rep("varying float vH38;\\n' + sh.vertexShader\n", "varying float vH38;\\nvarying float vM46;\\n' + sh.vertexShader\n")
p.rep("vH38 = position.y * iS.y;", "vH38 = position.y * iS.y; vM46 = iP.y < -5.0 ? smoothstep(0.5, 9.5, vH38) : 1.0;")
p.rep("sh.fragmentShader = 'uniform vec3 uLit38;\\nvarying float vH38;", "sh.uniforms.uMA = { value: SKYH }; sh.uniforms.uMB = { value: SKYT }; sh.fragmentShader = 'uniform vec3 uLit38, uMA, uMB;\\nvarying float vM46;\\nvarying float vH38;")
p.rep("vec3(1.15), self38);'); };", "vec3(1.15), self38); diffuseColor.rgb = mix(mix(uMA, uMB, 0.78) * 0.74, diffuseColor.rgb, floor(vM46 * 6.0 + 0.5) / 6.0);'); };")
p.add(rd('v46cevre.js'))
# mist: the colour of the evening, not of sand; the cliff goes down into it
p.rep("diffuseColor.rgb = mix(mix(uMA, uMB, 0.62) * 0.72, mix(uMA, uML, 0.35), smoothstep(0.25, 0.75, v));", "diffuseColor.rgb = mix(mix(uMA, uMB, 0.78) * 0.74, mix(uMA, uMB, 0.5) * 0.98, smoothstep(0.25, 0.8, v));")
p.rep("const w = new THREE.Mesh(g, gmat38(0, 'g')); w.frustumCulled = false; w.visible = false;", "const w = new THREE.Mesh(g, cliff46(0)); w.frustumCulled = false; w.visible = false;")
p.rep("const th = themeAt(near * 100 + 50), g = gmat38(th, 'g'); MST.wall[0].position.z", "const th = themeAt(near * 100 + 50), g = cliff46(th); MST.wall[0].position.z")
p.add("""const CLF46 = {};
function cliff46(th) {   // the ground's own picture, going down into the mist
  if (CLF46[th]) return CLF46[th]; const m = gmat38(th, 'g').clone(), o = gmat38(th, 'g').onBeforeCompile; m.defines = Object.assign({}, gmat38(th, 'g').defines); m.customProgramCacheKey = () => 'clf46' + th;
  m.onBeforeCompile = (sh) => { o(sh); Object.assign(sh.uniforms, { uMA: { value: SKYH }, uMB: { value: SKYT } }); sh.vertexShader = 'varying float vC46;\\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\nvC46 = position.y;'); sh.fragmentShader = 'varying float vC46; uniform vec3 uMA, uMB;\\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(mix(uMA, uMB, 0.78) * 0.74, outgoingLight, floor(smoothstep(-13.0, -0.5, vC46) * 7.0 + 0.5) / 7.0);\\n#include <opaque_fragment>'); };
  return (CLF46[th] = m);
}""")
# giants of the horizon: whole-pixel steps, the large picture from early on, lands change behind haze
p.rep("v.set(LM40.s0 * n * L.k * smooth(clamp(t / 0.05, 0, 1) * 0.5 + 0.5) * S, x * S, L.mir + 2 * L.pic, t);", "v.set(Math.round(LM40.s0 * n * L.k * S * 96) / 96, Math.round(x * S), L.mir + 2 * L.pic, t);")
p.rep('if (OBS[i].z2 < lim) { poolPut', 'if (OBS[i].z2 < lim && (!OBS[i].ky || OBS[i].free46)) { poolPut')   # the boulder comes from behind: it is not litter
p.add(rd('v46engel.js'))
p.add(rd('v46yol.js'))
p.add(rd('v46hayvan.js'))
# ---- the fight: a fourth skill, links, the second tap
p.rep("const FGB = () => { const g = Math.min(70", "let FGB = () => { const g = Math.min(70")
p.rep("for (let i = 0; i < 3; i++) h.cd[i] = Math.max(0,", "for (let i = 0; i < 4; i++) h.cd[i] = Math.max(0,")
p.rep("else for (let i = 0; i < 3; i++) if (h.cd[i] <= 0 && skSlots()[i] && d < 6", "else for (let i = 3; i >= 0; i--) if (h.cd[i] <= 0 && skSlots()[i] && d < 6")
p.rep("B.run = fgStun(0.95);", "B.run = fgStun(B.stn || 0.95); B.stn = 0;")
p.rep("hw = b[3].x + 25 - x0, hy = H - 88;", "hw = b[b.length - 1].x + 25 - x0, hy = H - 88;")
p.rep("id: 'hbS' + i }); } y += 70;", "id: 'hbS' + i }); } skIm46(y); y += 70;")
p.rep("sel = n.id === q.id, ic", "sel = n.id === q.id && !HUB.im, ic")
p.rep("  y = H - dh; const r = treeRank(n.id), base = n.sk", "  if (HUB.im) { skImCard46(dh, w); return; } y = H - dh; const r = treeRank(n.id), base = n.sk")
p.add(rd('v46yetenek.js'))
# ---- the run: the ground answers (v46etki.js); the loose squares of the old slime days go
p.rep("else if (!PL.air && PL.roll > 0 && PL.slideK > 0.6) {", "else if (PL.slime46) {")
p.rep("else if (!PL.air && PL.roll <= 0 && Math.random() < (0.25 + speed * 0.01) * FR) dust32(", "else if (PL.slime46) dust32(")
p.rep("    PL.step = step; const fx = PL.x + (step % 2 ? 0.1 : -0.1);\n    dust32(fx,", "    PL.step = step; const fx = PL.x; if (QUAL.idx > 3) dust32(fx,")
p.rep("sparks(PL.x, PL.y + 1.0, dist, 14, [0x7ff6ff, 0xffffff, 0xff8ad8], 4, 0.4, 0.07);", "sparks(PL.x, PL.y + 1.0, dist, 12, [0xfff3cf, 0xffd27a, 0xffffff], 4, 0.4, 0.06);")
p.rep("if (!(PL.ground < 0.05 && zoneAt(dist) === Z_FORD)) rfx('wave',", "if (QUAL.idx > 3) rfx('wave',")
p.add(rd('v46etkiart.js'))
p.add(rd('v46etki.js'))
p.rep("m.box(0x6a4a2a, 0, -0.5, 0, 0.06, 1, 0.06); return m.done(); }), false);", "for (let i = 0; i < 12; i++) m.box(i % 2 ? 0xf2d79a : 0xc89a5c, 0, -(i + 0.5) / 12, 0, 0.075, 1 / 12, 0.075); return m.done(); }), false);")
p.rep("m.geo(G.cyl12, 0x5a4a3a, 0, 0, 0, 0.2, 0.12, 0.2, 0, 0, PI / 2).box(0x8a8a92, 0, -0.18, 0, 0.06, 0.32, 0.24).box(0x3a2e24, 0, -0.36, 0, 0.5, 0.08, 0.08);", "m.geo(G.cyl12, 0xe0a85c, 0, 0, 0, 0.17, 0.12, 0.17, 0, 0, PI / 2).box(0xfff0c8, 0, -0.17, 0, 0.07, 0.3, 0.2).box(0xf0b878, 0, -0.36, 0, 0.5, 0.09, 0.09);")
p.rep("    _pp.set(p.x, p.y, p.sky ? p.z : zOf(p.z));\n    if (p.glow) {", "    _pp.set(p.x, p.y, p.sky ? p.z : zOf(p.z)); { const d = _pp.distanceTo(camera.position); if (d < 4) { if (d < 1.8) continue; s *= (d - 1.8) / 2.2; } }   // nothing loose grows huge in front of the eye\n    if (p.glow) {")
p.rep("const k = p.life / p.max, s = p.s * (p.glow ? 0.35", "const k = p.life / p.max; let s = p.s * (p.glow ? 0.35")
p.done()
