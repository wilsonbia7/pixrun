# V38-F · fights with giants (scripts/v38boss.js; rings from art/v38/arena.py, drawn blows v38fxart.js)
import sys; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p139'); rd = lambda f: open('scripts/' + f, encoding='utf-8').read()
for n in ('fxBoom', 'fxDust', 'fgLight', 'fgHurtBoss', 'fgView', 'fgSee'): p.old(n, 'v38')
for n in ('fgArena', 'fgCamera__v35c', 'fgParts'): a, e = p.span(n); p.t = p.t[:a] + p.t[e:].lstrip('\n')
a, e = p.span('fgHud'); L = p.t[a:e]; i = L.index('  const J = FGI.joy'); p.t = p.t[:a] + 'function fgHud(dt) {\n  if (fgHead(dt)) return; const h = FH, B = FB;\n' + L[i:] + p.t[e:]
p.add(rd('v38fxart.js') + rd('v38boss.js'))
# words of the scene move up: the top is free now
p.rep("utf(FG.note.s, W / 2, 150, W - 28, 17,", "utf(FG.note.s, W / 2, 80, W - 28, 17,")
p.rep("ut(C.t, W / 2, 144, px,", "ut(C.t, W / 2, 56, px,"); p.rep("barU(W / 2 - 60, 175, 120, 5, clamp(C.k, 0, 1)", "barU(W / 2 - 60, 87, 120, 5, clamp(C.k, 0, 1)")
p.rep("(W - w) / 2, 156, w, 2)", "(W - w) / 2, 104, w, 2)"); p.rep("if (x > 6 && x < W - 6 && y > 78) pxBit('dn'", "if (x > 6 && x < W - 6 && y > 60) pxBit('dn'")
p.rep("fxRing(B.x, 3, B.z, 1, 12, 0.7, 0xffe0c0); fxRing(B.x, 3, B.z, 1, 9, 0.6, 0xffc080);", "fxRing(B.x, B.D.h * 0.72, B.z, 1, 7, 0.7, 0x8a6a48); fxRing(B.x, B.D.h * 0.72, B.z, 1, 4.5, 0.5, 0x7a4a24);")
p.rep("if (E.p && B.D.el !== 'soul') fxRise(E.p, B.x + Math.sin(a) * 4.4,", "if (E.p && B.D.el !== 'soul' && Math.cos(a) < 0.3) fxRise(E.p, B.x + Math.sin(a) * 4.4,")
p.rep("pxBig(fxg, n.s, clamp(s[0], w, W - w) * k, s[1] * k, px, n.c); }", "const tx_ = /[A-ZÇĞİÖŞÜ]{4}/.test(n.s); pxBig(fxg, n.s, clamp(s[0], w, W - w) * k, (tx_ ? clamp(s[1], 84 + 26 * (LN38 = (LN38 + 1) % 3), H * 0.6) : Math.max(s[1], 72)) * k, px, n.c); }")
p.rep("=== 'over') return; const k = fxc.width / W; for (const n of FG.num) {", "=== 'over') return; const k = fxc.width / W; LN38 = 2; for (const n of FG.num) {")
p.rep("a = k * (0.2 + 0.9 * pow(vU.y, 2.5)); gl_FragColor = vec4(mix(uC, uD, k * vU.y), a * uA); }' });\n  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 6; FG.g.add(me); FG.tr", "a = floor(k * 1.05 * pow(vU.y, 1.7) * 4.0 + 0.45) / 4.0; if (a < 0.1) discard; gl_FragColor = vec4(mix(uC, uD, floor(k * vU.y * 3.0) / 3.0), a * uA); }' });\n  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 6; FG.g.add(me); FG.tr")
# the ribbon is there only while the blade is fast; the numbers of a blow are big
p.rep("  T.me.visible = T.pts.length > 1; if (!T.me.visible) return;\n", "  let len_ = 0; for (let i = 1; i < T.pts.length; i++) len_ += T.pts[i].b.distanceTo(T.pts[i - 1].b); T.me.material.uniforms.uA.value = clamp((len_ - 0.9) / 1.4, 0, 1); T.me.visible = T.pts.length > 1 && len_ > 0.95; if (!T.me.visible) return;\n")
p.rep("px = clamp(17 * n.k, 15, 46) * (n.t < 0.07 ? 1.35 : 1)", "px = clamp((/^[-0-9]/.test(n.s) ? 25 : 17) * n.k, 16, 50) * (n.t < 0.07 ? 1.35 : 1)")
# the last blow: the giants are twice as large now, so the camera steps back, takes a wider lens and stands more behind the hero
p.rep("a = f.a + f.sd * (1.15 + 0.22 * f.t), mx = lerp(B.x, h.x, 0.35), mz = lerp(B.z, h.z, 0.35), R_ = 7.4 + (B.D.cam || 0) * 1.1 + clamp(D2(B.x, B.z, h.x, h.z) - 5, 0, 5) * 0.7 - (s > 0.8 ? 0.8 * Math.min(1, (s - 0.8) * 3) : 0);", "a = f.a + f.sd * (0.62 + 0.13 * f.t), mx = lerp(B.x, h.x, 0.25), mz = lerp(B.z, h.z, 0.25), R_ = Math.max(9, B.D.h * 1.12 + B.D.r * 1.2) - (s > 0.8 ? 0.8 * Math.min(1, (s - 0.8) * 3) : 0);")
p.rep("py = 1.5 + Math.max(0, r - 13.6) * 0.8; if (r > 13.6) { px *= 13.6 / r; pz *= 13.6 / r; }", "py = 1.5 + clamp(r - 15, 0, 5) * 0.5; if (r > 15) { px *= 15 / r; pz *= 15 / r; }")
p.rep("CINL.set(mx, 1.7 + (B.D.cam || 0) * 0.5 + 0.38 * Math.max(0, h.y - 1), mz); camera.position.lerp(CINV, k); _look.lerp(CINL, k); camera.lookAt(_look);", "CINL.set(mx, B.D.h * 0.36 + 0.2 * Math.max(0, h.y - 1), mz); camera.position.lerp(CINV, k); _look.lerp(CINL, k); camera.lookAt(_look); camera.fov = lerp(camera.fov, 78, k); camera.updateProjectionMatrix();")
p.done()
