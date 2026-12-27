"""V52 · the stutter at its root, the sharp picture back, the bag sorted with one touch (scripts/v52kok.js, v52canta.js, v52test.js)"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v52'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
# as many dots as V50 drew; only the three lowest steps draw fewer, and then the last pass makes them large sharply
p.rep('q: [1, 0.9, 0.8, 0.72, 0.64, 0.54], sky: 0.8', 'q: [1, 1, 1, 0.86, 0.76, 0.64], sky: 0.8')
p.rep('renderer.setSize(Math.min(AW, GW), GW < AW ? GH : AH, false);', 'renderer.setSize(AW, AH, false);')
p.rep('glc.width !== Math.min(AW, Math.round(AW * gfRes(idx)))', 'glc.width !== AW || GW !== Math.round(AW * gfRes(idx))')
p.rep('\n  vec3 b = (texture2D(tBloom1, vUv).rgb * 0.55', '''
  if (up52 > 0.5) {   // fewer dots than the screen has: the edges are drawn up again, never past their neighbours
    vec2 e = 1.0 / art; vec3 n = texture2D(tPx, vUv + vec2(0.0, e.y)).rgb, s = texture2D(tPx, vUv - vec2(0.0, e.y)).rgb, l = texture2D(tPx, vUv - vec2(e.x, 0.0)).rgb, r = texture2D(tPx, vUv + vec2(e.x, 0.0)).rgb;
    c = clamp(c + (c * 4.0 - n - s - l - r) * 0.3, min(c, min(min(n, s), min(l, r))), max(c, max(max(n, s), max(l, r))));
  }
  vec3 b = (texture2D(tBloom1, vUv).rgb * 0.55''')
p.rep('uniform vec2 art; uniform float softK; uniform float vigK; uniform float time; varying vec2 vUv;\nfloat h21', 'uniform vec2 art; uniform float softK; uniform float vigK; uniform float up52; uniform float time; varying vec2 vUv;\nfloat h21')
p.rep('art: { value: new THREE.Vector2(360, 780) }, softK', 'art: { value: new THREE.Vector2(360, 780) }, up52: { value: 0 }, softK')
p.rep('finMat.uniforms.art.value.set(w, h);', 'finMat.uniforms.art.value.set(w, h); finMat.uniforms.up52.value = w < AW ? 1 : 0;')
# what is far behind leaves the card after three seconds
p.rep('Math.abs(time - LTX[id].at) > 12)', 'Math.abs(time - LTX[id].at) > 3)'); p.rep('Math.abs(time - q.at) > 12)', 'Math.abs(time - q.at) > 3)')
# the colours a model came with are only remembered while somebody else still holds them
p.rep('if (old && old.src.color === c && only)', 'if (old && old.src.deref() === c && only)'); p.rep('{ src: { color: c }, at:', '{ src: new WeakRef(c), at:')
# a kerb stone of the forest had 1620 triangles, and fifty rows of them stand along the road
p.rep('const g = new THREE.IcosahedronGeometry(1, 8), p = g.attributes.position, n = p.count, rr = rough', 'const big = Math.max(sx, sy, sz), g = new THREE.IcosahedronGeometry(1, big < 0.75 ? 2 : big < 1.1 ? 4 : 8), p = g.attributes.position, n = p.count, rr = rough')
# the bag: SIRALA beside SÜZ and AT, the pages as one touch, pieces that glide
p.rep("if (pn > 1) { const m = W - 170; ut(HC.pg + 1 + '/' + pn, m, by + 11, 14, UC.mut, 'c'); for (const d of [-1, 1]) { pxBit(d < 0 ? 'l' : 'r', m + d * 24 - 4, by + 11, HC.pg + d < 0 || HC.pg + d >= pn ? '#4a3d4c' : '#ffdf94', true); BTNS.push({ x: m + (d < 0 ? -40 : 10), y: by, w: 30, h: 34, id: 'hcP' + (d < 0 ? 'p' : 'n') }); } }", "if (pn > 1) { const m = W - 198; ut(HC.pg + 1 + '/' + pn, m, by + 11, 14, '#ffdf94', 'c'); pxBit('r', m + 15, by + 12, '#ffdf94', true); BTNS.push({ x: m - 16, y: by, w: 44, h: 34, id: 'hcPg' }); }")
p.rep("chip48('Süz', W - 126, by + 4, 54, 26, 'hcSuz', HC.r > 0 || HC.f >= 0 || HC.o > 0); chip48('At', W - 66, by + 4, 54, 26, 'hcAt', false, '#ff9a80');", "chip48('Sırala', W - 162, by + 4, 62, 26, 'hcSrt', false, '#ffe2a4'); chip48('Süz', W - 94, by + 4, 42, 26, 'hcSuz', HC.r > 0 || HC.f >= 0); chip48('At', W - 46, by + 4, 36, 26, 'hcAt', false, '#ff9a80');")
p.rep("const it = q.it, x = 10 + (i % cols) * (s + gp), y = gy + Math.floor(i / cols) * (s + gp), on = HC.scr", "const it = q.it, X0 = 10 + (i % cols) * (s + gp), Y0 = gy + Math.floor(i / cols) * (s + gp), xy = glide52(it.id, X0, Y0, dt), x = xy.x, y = xy.y, on = HC.scr")
p.rep("{ sel: HC.sh === 'it' && HUB.it === it.id, worn: q.w,", "{ sel: HC.sh === 'it' && HUB.it === it.id || !!BG52.tp && BG52.tp.u === it.id, worn: q.w,")
p.rep("BTNS.push({ x: x - 3, y: y - 3, w: s + 6, h: s + 6, id: 'hbI' + it.id });", "BTNS.push({ x: X0 - 3, y: Y0 - 3, w: s + 6, h: s + 6, id: 'hbI' + it.id });")
p.rep("a += 46; ut('Sırala', X, a, 16, UC.mut); a += 22; const c3 = (w - 12) / 3; ['Güce göre', 'Nadirliğe göre', 'Yeni gelen'].forEach((t, i) => chip48(t, X + i * (c3 + 6), a, c3, 32, 'hcO' + i, HC.o === i)); return 300;", "a += 46; return a - y + 14;"); p.rep("let a = y + 20; if (dry) return 300; ut('Tür', X", "let a = y + 20; if (dry) return 232; ut('Tür', X")
p.rep("  if (HC.sh) sheet48(dt);\n", "  tapTick52(); if (HC.sh) sheet48(dt);\n")
lay(p, rd('v52kok.js'))
for f in ('v52canta.js', 'v52test.js'):
    if os.path.exists(os.path.join(H, f)): lay(p, rd(f))
p.done()
