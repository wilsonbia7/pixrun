"""V43 · letters measured by us (v43text.js), plain swipes and a quiet road screen (v43run.js), the one-thumb fight (v43fight.js)."""
import base64, io, os, re, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page
from v43lib import lay
p = Page('v43 text'); rd = lambda f: io.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f), encoding='utf-8').read()
p.rep("function uiFont(px, title) {", rd('v43text.js').rstrip('\n') + "\nfunction uiFont(px, title) {")
p.rep("if (w === undefined) { const o = ctx.font; if (UFLS) ctx.letterSpacing = '0px'; ctx.font = '280px ' + f[0]; w = ctx.measureText(str).width / 280; ctx.font = o; if (UFWC.size > 4000) UFWC.clear(); UFWC.set(k, w); }", "if (w === undefined) { w = uiEm(str, px > 19); if (UFWC.size > 4000) UFWC.clear(); UFWC.set(k, w); }")
p.rep("const w = g.measureText(str).width - n, X = al", "const w = uiEm(str, true) * s - n, X = al")
p.rep("g.font = s + 'px ' + f[0]; g.textBaseline = 'alphabetic'; g.textAlign = 'left';\n", "g.font = s + 'px ' + f[0]; if (UFLS) g.letterSpacing = '0px'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';\n")
assert 'measureText' not in re.sub(r'/\*.*?\*/', '', p.t, flags=re.S), 'a line is still measured by the phone'
try:   # the table must be the embedded face's own
    from fontTools.ttLib import TTFont
    T = {}
    for k, s in re.findall(r'"(\d+)": "((?:[^"\\]|\\.)*)"', re.search(r'const UFAD = (\{.*?\});', p.t).group(1)):
        for c in s.replace('\\"', '"').replace('\\\\', '\\'): T[c] = int(k)
    for n in ('PxT', 'PxB'):
        d = base64.b64decode(re.search(r"font-family:'%s';font-display:block;src:url\(data:font/woff2;base64,([^)]*)\)" % n, p.t).group(1)); f = TTFont(io.BytesIO(d)); u = f['head'].unitsPerEm
        for c, g in f.getBestCmap().items(): w = f['hmtx'][g][0] / u; assert abs(w - (1 if n == 'PxT' else T[chr(c)] * 75 / 1400)) < 1e-6, (n, chr(c), w)
except ImportError: print('  (fonttools missing: widths not checked)')
B = lambda n: base64.b64encode(open('art/out/%s.bin' % n, 'rb').read()).decode()
for f in ('v43run.js', 'v43fight.js', 'v43obs.js', 'v43look.js', 'v43pages.js', 'v43fx.js', 'v44dark.js'): lay(p, rd(f).replace('@SIM43@', B('simple43')))
W = 'art/v42/w/'; q = lambda f: base64.b64encode(open(W + f, 'rb').read()).decode()
for t in range(9):   # the calm roads and rings
    for k in 'rba': p.t, c = re.subn(r"(\bG%d%s'?: ')[^']*'" % (t, k), lambda m: m.group(1) + q('Y%d%s.webp' % (t, k)) + "'", p.t); assert c >= 1, (t, k, c)
i = p.t.rindex('Object.assign(HT3, {"kipcak":"') + len('Object.assign(HT3, {"kipcak":"'); p.t = p.t[:i] + q('kipcak43.webp') + p.t[p.t.index('"', i):]   # a sun on his cape
# the fight: solid little clusters instead of soft white fog, thin in front of the hero, a camera that keeps up with the giant
p.rep("if (ty < 0.5) a = exp(-r * r * 4.0) * 0.85;", "if (ty < 0.5) a = r < 0.5 ? 0.85 : r < 0.8 ? 0.22 : 0.0;"); p.rep("a = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.9); }", "a = floor(smoothstep(1.0, 0.35, r + (n - 0.5) * 0.9) * 2.0 + 0.5) / 2.0; }")
p.rep("const u = p.t / p.T, a = p.al * (p.ty === 1", "const u = p.t / p.T, a = p.al * fxClr(p.x, p.y, p.z, p.s0 + (p.s1 - p.s0) * u) * (p.ty === 1")
p.rep("q.position.set(x, y + (o.up ? h * 0.46 : 0), z); q.quaternion.copy(camera.quaternion);", "q.position.set(x, y + (o.up ? h * 0.46 : 0), z); u.uA.value *= fxClr(x, y + (o.up ? h * 0.46 : 0), z, Math.min(w, h) * 0.42); q.quaternion.copy(camera.quaternion);")
p.rep("rt = clamp((d - 1.6) / 4, 0.12, 1) * 4.2; c.a += angD(w, c.a) * damp(rt, dt);", "da = angD(w, c.a), rt = clamp((d - 1.6) / 4, 0.3, 1) * 4.6 * (1 + 2.4 * Math.max(0, Math.abs(da) - 0.3)); c.a += da * damp(rt, dt);")
for a in ('mix(uC, uD, clamp(a * 1.3', 'mix(uC, uD, clamp(pow(f, 4.0)', 'mix(uC, uD, clamp(n * 1.5', 'mix(uC, uD, clamp(n * 1.4'):   # breath, flames, shafts: three flat tones of their colour
    i = p.t.index('gl_FragColor = vec4(' + a); assert p.t.count('gl_FragColor = vec4(' + a) == 1, a; p.t = p.t[:i] + 'a = floor(clamp(a, 0.0, 1.0) * 3.0 + 0.5) / 3.0; ' + p.t[i:]
p.rep("fxMat(ty, ty === 'decal')", "fxMat(ty, ty !== 'slash')"); p.rep("blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,\n", "blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,\n")
p.rep("x: s * (ROAD_HALF + 0.75) }); clearProps(s, z - 16, z + 18, 7.8);", "x: s * (ROAD_HALF + 1.75) }); clearProps(s, z - 16, z + 18, 8.6);")   # whoever waits by the road stands beside it, not on the last lane
p.rep("const S_ = B.ph === 1 ? [0.75, 0.75, 0.4, 0.4] : B.ph === 2 ? [0.7, 0.35, 0.35, 0.7, 0.35] : [0.6, 0.3, 0.3, 0.6, 0.3, 0.3];", "const S_ = B.ph === 1 ? [0.95, 0.95, 0.75] : B.ph === 2 ? [0.9, 0.7, 0.7, 0.9] : [0.85, 0.65, 0.65, 0.85, 0.65];")   # a thumb needs its time: one swipe a ring
p.rep("return fgHaz({ ring: true, tick(h, dt) {\n    const r0 = r; r += o.v * dt;", "return fgHaz({ ring: true, x, z, r, tick(h, dt) {\n    const r0 = r; r += o.v * dt; this.r = r;")
p.rep("SAVAŞTA {n} KEZ ANINDA YUVARLAN", "SAVAŞTA {n} KEZ SON ANDA KAÇ"); p.rep("NAL SESİNİ DİNLE, RİTMİNE YUVARLAN", "HALKA SANA GELİNCE KAYDIR"); p.rep("Saldırısını bekle, yuvarlan, açığında vur", "Kızıl yerden kaydırıp kaç, sonra vur")
p.rep("['KARE SAYACI', 'fps', !!SAVE.fps, 'aim']]]", "['KARE HIZI', 'fpscap', SAVE.fpsCap === 60 ? '60' : 'EKRAN', 'aim'], ['KARE SAYACI', 'fps', !!SAVE.fps, 'aim']]]"); p.rep("rh = clamp((H - y - 3 * 30 - 62) / 8, 36, 50);", "rh = clamp((H - y - 3 * 30 - 62) / 9, 36, 50);")
# the boss page without his list of blows, the picture larger; one plain line for the settings
p.rep("rows = clamp(Math.floor(fr / sp), 0, na);", "rows = 0;"); p.rep("sh = clamp((bot - 40 - bb) * 0.38, 118, 250)", "sh = clamp((bot - 40 - bb) * 0.47, 118, 290)")
p.rep("'TEK PARMAKLA SAVAŞ'", "'KENDİLİĞİNDEN VUR'"); p.rep("Tek parmakla savaş açıkken parmağını gezdirmen yeter: kahraman yakındaki düşmana kendiliğinden vurur, hızlı dokunuş yuvarlanmadır.", "Açıkken kahraman patrona kendiliğinden vurur, sen yalnız kaydırıp kaçarsın.")
p.rep("ut(cutPx('PATRON: ' + (ST_BOSS_NAME[bk] || ''), 12, tw - 90), tx, cy + 32, 12, '#ff9a7a');", "ut(cutPx(cas(ST_BOSS_NAME[bk] || ''), 14, tw - 90), tx, cy + 34, 14, '#ff9a7a');"); p.rep("nm = q >= STP_N ? 'Patron: ' + stgName(s, q) :", "nm = q >= STP_N ? 'Patron savaşı' :"); p.rep("' · ' + R_.d, W / 2, cy + 143", "': ' + R_.d, W / 2, cy + 143")
# the dark road: mist, ash, blizzard and sand take the land's own evening instead of white daylight
p.rep("_rc.setHex(0xc6cad0).lerp(_c3.setHex(0x323842), N);", "hue42(_rc, worldBlend(dist).a, 'hor').lerp(hue42(_c3, worldBlend(dist).a, 'fog'), 0.55);")
p.rep("_rc.setHex(0xa89a8c).lerp(_c3.setHex(0x3a322e), N);", "_rc.setHex(0x74483c).lerp(_c3.setHex(0x2e201e), N);")
p.rep("SKYT.lerp(_c3.setHex(0xb8c4d8), 0.75 * k); SKYH.lerp(_c3.setHex(0xe4eaf4), 0.75 * k);", "SKYT.lerp(_c3.setHex(0x30446c), 0.75 * k); SKYH.lerp(_c3.setHex(0x7c9cc4), 0.75 * k);")
p.rep("SKYT.lerp(_c3.setHex(0x8a5a30), 0.7 * k); SKYH.lerp(_c3.setHex(0xd09a58), 0.7 * k);", "SKYT.lerp(_c3.setHex(0x4c2a24), 0.7 * k); SKYH.lerp(_c3.setHex(0xb06a3c), 0.7 * k);")
p.done()
