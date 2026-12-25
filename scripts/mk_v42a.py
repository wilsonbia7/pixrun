# V42 sample: Harabe Ormanı at the best quality. PAGE=<copy of work/index.html> python3 scripts/mk_v42a.py. Not part of the released chain.
import sys, os, re, json, base64; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_v42a', dead=True); W = 'art/v42/w/'; b = lambda f: base64.b64encode(open(W + f, 'rb').read()).decode()
# ---- the grid: the world on 540 columns; plates and letters keep their own (270)
p.rep("const WAY_FS = `", "let WAY_FS = `")
p.rep("function APX() { return Math.max(1, Math.min(Math.round(cvs.width / 270), Math.floor(cvs.height / 505))); }", "function UPX() { return Math.max(1, Math.min(Math.round(cvs.width / 270), Math.floor(cvs.height / 505))); }   // an art pixel of plates and letters\nfunction APX() { return Math.max(1, Math.min(Math.round(cvs.width / 580), Math.round(cvs.height / 1180))); }")
L = p.t.split('\n'); keep = ('{ const q = APX(); AW =', 'function onResizedGL()', 'glc.width !== AW *', 'function APX()'); n = 0
for i, l in enumerate(L):
    if 'APX()' in l and len(l) < 20000 and not any(k in l for k in keep): L[i] = l.replace('APX()', 'UPX()').replace('aw = AW, ah = AH', 'aw = Math.ceil(cvs.width / UPX()), ah = Math.ceil(cvs.height / UPX())'); n += 1
p.t = '\n'.join(L); print('plates', n)
p.rep("const A = UPX(), n = A * Math.max(1, Math.round(px * K * 0.078 / A - 0.12));", "const A = UPX(), Q = 2 * APX(), v = px * K * 0.078, n0 = A * Math.max(1, Math.round(v / A - 0.12)), n1 = Q * Math.max(1, Math.round(v / Q - 0.12)), n = Math.abs(n1 - v) < Math.abs(n0 - v) ? n1 : n0;")   # titles keep their size on narrow screens
p.rep("const gfRes = (i) => Math.max(1, Math.min(SCALE,", "const gfRes = (i) => Math.max(1, Math.min(APX() === 1 && AW > 600 ? 1 : SCALE,")   # where an art pixel is a screen pixel the scene is drawn once, not twice as wide
p.rep("homeUp.uniforms.a.value.set(glc.width / AW, glc.height, HV.w, HV.h)", "homeUp.uniforms.a.value.set(UPX() / 2 / APX() * glc.width / AW, glc.height, HOME.R.width, HOME.R.height)")
p.rep("vec2 p = floor(vec2(gl_FragCoord.x, a.y - gl_FragCoord.y) / a.x) + 0.5;", "vec2 c = vec2(gl_FragCoord.x, a.y - gl_FragCoord.y) / a.x, f = fract(c), p = floor(c) + clamp(f * a.x, 0.0, 0.5) + clamp((f - 1.0) * a.x + 0.5, 0.0, 0.5);")   # sharp also where an art pixel is one and a half screen pixels
# ---- the pictures: the forest twice as fine, every land borrows it in this sample
def cut(name, js, stop='\nconst '):
    a = p.t.index('\nconst ' + name + ' = ') + 1; e = p.t.index(stop, a); p.t = p.t[:a] + 'const ' + name + ' = ' + js + ';' + p.t[e:]
def lst(pat, enc=b):   # a land whose pictures are not drawn yet borrows the forest's (only while working)
    L = []
    for t in range(9):
        q = pat % t; q = q if os.path.exists(W + q) else pat % 0
        if t and q == pat % 0: print('!! borrowed', pat % t)
        L.append(q)
    U = sorted(set(L)); return '(() => { const q = [' + ', '.join(enc(u) for u in U) + ']; return [' + ', '.join('q[%d]' % U.index(l) for l in L) + ']; })()'
if any(not os.path.exists(W + '%s%d.webp' % (k, t)) for t in range(9) for k in 'SP'): print('!! lands missing')
q_ = lambda f: "'%s'" % b(f)
def pair(t): return os.path.exists(W + 'S%d.webp' % t) and os.path.exists(W + '%d.json' % t)
cut('LSP', lst('S%d.webp', q_)); cut('LPN', lst('P%d.webp', q_)); cut('LSM', lst('%d.json', lambda f: json.dumps(json.load(open(W + f)), separators=(',', ':'))), '\n')
cut('LCLD', "'%s'" % b('cloud.webp'), '\n')
a = p.t.index('\nconst LGR = '); e = p.t.index('\n}', a); G = p.t[a:e]
for t in range(9):
    for k in 'rbg': G, c = re.subn(r"(\bG%d%s'?: ')[^']*'" % (t, k), lambda m: m.group(1) + b('G%d%s.webp' % (t, k)) + "'", G); assert c == 1, (t, k, c)
for t in range(9):   # the fighting rings
    if os.path.exists(W + 'G%da.webp' % t): G, c = re.subn(r"(\bG%da'?: ')[^']*'" % t, lambda m: m.group(1) + b('G%da.webp' % t) + "'", G); assert c == 1, t
    else: print('!! ring of', t, 'missing')
p.t = p.t[:a] + G + p.t[e:]; p.rep(" if (th === 4) fl.material.color.set(0xb8603c);", "")
# ---- blows: twelve frames of lit smoke, they go out by themselves (no sprinkled fade)
a = p.t.index('\nconst FXB38 = ') + 1; e = p.t.index('};', a) + 2; p.t = p.t[:a] + 'const FXB38 = ' + open(W + 'fxbook.json').read() + ';' + p.t[e:]; p.rep("vec3 c = s < 1.5 ? c1 * 0.62 :", "vec3 c = s < 1.5 ? mix(c1, vec3(0.16, 0.05, 0.17), 0.62) :"); p.rep("(vU.x + uF) / 8.0", "(vU.x + uF) / 12.0"); p.t = p.t.replace("Math.min(7, Math.floor(n * 8))", "Math.min(11, Math.floor(n * 12))"); p.rep(" gl_FragColor = vec4(c, s > 3.5 ? uG : 0.0); }`", " float k = s > 3.5 ? smoothstep(2.0, 5.0, uF) : smoothstep(-1.0, 2.5, uF); c = mix(c, mix(vec3(0.25, 0.16, 0.25), vec3(0.84, 0.72, 0.68), (s - 1.0) / 3.5), k * 0.85); gl_FragColor = vec4(c, s > 3.5 ? uG * (1.0 - k) : 0.0); }`")   # fire first, then grey smoke: never the yellow of coins
p.rep("Math.min(1, 0.8 * hh / h, 1.9 * hh * W / H / w)", "Math.min(1, 0.56 * hh / h, 1.6 * hh * W / H / w)");
p.rep(": Math.max(s[1], 72)) * k, px, n.c);", ": Math.max(s[1], 74 + px)) * k, px, n.c);")   # clear of the name of the blow
p.rep(" if (uA < 0.99 && by(gl_FragCoord.xy / 2.0) * 0.98 + 0.01 > uA) discard;", "")
p.rep("q[2] / 36 * sc", "q[2] / 72 * sc"); p.rep("q[3] / 36 * sc", "q[3] / 72 * sc"); p.rep("K[n][2] > 580", "K[n][2] > 1160")
# ---- what the road wears, at the road's own pixels and without specks
p.t = p.t.replace("[8.8, 12.5], null, null, 0.5), ground: planeXZ(170", "[8.8, 25], null, null, 0.5), ground: planeXZ(170")   # the road picture is 25 m long
p.rep("floor(w * 26.0) / 26.0; float st", "floor(w * 72.0) / 72.0; float st"); p.rep("* step(0.12, hw39(floor(w * 26.0) + 5.0))", ""); p.rep("+ 0.12 * hw39(floor(w * 13.0))", "")
p.rep("if (z > 9 || z < -165) continue;\n    const mg = c.mag > 0;", "const mg = c.mag > 0; if (z > (mg ? 9 : 1.4) || z < -165) continue;")   # a coin that was missed does not stand between the eye and the hero
p.add(open(W + 'hero42.js').read())
p.add(open('scripts/v42look.js', encoding='utf-8').read())
p.add("const YUZ42 = '%s';\n" % b('yuzey.webp') + open('scripts/v42surf.js', encoding='utf-8').read())
p.rep("u.expo.value = ex * 1.12 * (1 - 0.72 * FG.dark);", "u.expo.value = ex * 1.12 * (1 - 0.42 * FG.dark);")   # the fight dims for a great blow, but both stay in plain sight
# short words where the long ones were cut
p.rep("Her seviye 3 nitelik, 1 yetenek puanı verir.", "Her seviye: 3 nitelik, 1 yetenek"); p.rep("['Sersemletme', '+'", "['Sersemlik', '+'"); p.rep("MEY_RUSH.length + ' patron art arda'", "MEY_RUSH.length + ' patron'")
p.rep('  PG.on = true; PG.t = 0; PG.lastD = 0;', '  PG.on = true; PG.d0 = null; PG.t = 0; PG.lastD = 0;')
p.rep('  const dd = Math.max(0, dist - PG.lastD), dc', '  if (PG.d0 == null) { PG.d0 = PG.lastD = r.cleanFrom = !stOn() && dist < 60 ? 0 : dist; r.seen = 1 << curTheme; }   // a chapter starts far down the road: what counts is the way run, not the place\n  const dd = Math.max(0, dist - PG.lastD), dc')
p.rep('  r.dist = dist; r.coins = coinsRun;', '  const run_ = dist - PG.d0; r.dist = run_; r.coins = coinsRun;')
p.rep('if (!r.coinT) r.nocoin = dist;', 'if (!r.coinT) r.nocoin = run_;')
p.rep('r.cdist = misToday().c === r.ch ? dist : 0;', 'r.cdist = misToday().c === r.ch ? run_ : 0;')
p.rep('if (dist > st.best) st.best = dist;', 'if (run_ > st.best) st.best = run_;')
p.rep('if (dist >= 1000) st.chars |= 1 <<', 'if (run_ >= 1000) st.chars |= 1 <<')
p.rep("case 'dist': return dist;\n    default: return r[id]", "case 'dist': return p.dist;\n    default: return r[id]")
p.rep('(tx_ ? clamp(s[1], 84 + 26', '(tx_ ? clamp(hup42(s, w), 84 + 26'); p.rep("ut(E.name, W / 2, 80, 13.5, c, 'c', true);", "ut(E.name, W / 2, 85, 13.5, c, 'c', true);"); p.rep("ubt(bw > 150 ? 'DEMİRCİYE GÖTÜR' : 'DEMİRCİ', x + 17 + bw", "ubt(bw > 190 ? 'DEMİRCİYE GÖTÜR' : 'DEMİRCİ', x + 17 + bw"); p.rep("L = wrp(it ? it.n : sl.n, 12, w).slice(0, 2), q0 = a + bh / 2 - (L.length * 13 + 13) / 2 + 1; L.forEach((l, k) => utf(l, tx, q0 + k * 13, w, 12,", "L = wrp(it ? it.n : sl.n, 10, w).slice(0, 2), q0 = a + bh / 2 - (L.length * 13 + 13) / 2 + 1; L.forEach((l, k) => utf(l, tx, q0 + k * 13, w, 10,")
p.t = p.t.replace("'SERSEMLETME'", "'SERSEMLİK'")
p.rep("utf(RAR[r].n, x + 10, yy, bw / 4 - 13, 12, on", "utf(RAR[r].n, x + 10, yy, bw / 4 - 11, 10.5, on")
# ---- the painted pictures of the pages on the fine grid (art/v42/sahne42.py): a picture pixel is a pixel of the run's grid, so every source rect grows by the picture's own measure
if os.path.exists('art/v42/w/scn42.json'):
    SC = json.load(open('art/v42/w/scn42.json'))
    p.t = p.t.replace("ctx.drawImage(im, 0, clamp(70 - s / 2, 0, 130 - s), 220, s, Math.round(W / 2 - 110 * z)", "simg42(im, 220, 0, clamp(70 - s / 2, 0, 130 - s), 220, s, Math.round(W / 2 - 110 * z)")
    p.rep("ctx.drawImage(im, (220 - iw / z) /", "simg42(im, 220, (220 - iw / z) /"); p.rep("ctx.drawImage(im, (220 - sw) / 2,", "simg42(im, 220, (220 - sw) / 2,"); p.rep("ctx.drawImage(im, Math.round(110 - sw / 2),", "simg42(im, 220, Math.round(110 - sw / 2),")
    p.rep("if (im) ctx.drawImage(im, sx, sy, W, Math.min(vh, 680), 0, top,", "if (im) simg42(im, 400, sx, sy, W, Math.min(vh, 680), 0, top,")
    p.rep("z = sh > 240 ? 2.4 : sh > 170 ? 2 : 1.3, cy = y + sh - 20;", "z = sh > 170 ? 2 : 1.3, cy = y + sh - 5;"); p.rep("Math.round((cy - q * 0.93 - hop) * K) / K, w, q); } pxFade(0, y, W, 60", "Math.round((cy - q * 0.845 - hop) * K) / K, w, q); } pxFade(0, y, W, 60")   # one art pixel to one screen pixel, standing on the counter in front of the merchant
    p.rep("w = Math.round(im.naturalWidth * z * K) / K, q = Math.round(im.naturalHeight * z * K) / K;", "w = Math.round(100 * z * K) / K, q = Math.round(84 * z * K) / K;")
    p.add("function simg42(im, w0, sx, sy, sw, sh, x, y, w, h) { const k = im.naturalWidth / w0; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, sx * k, sy * k, sw * k, sh * k, x, y, w, h); }\nObject.assign(SCNB, " + json.dumps({k: v for k, v in SC.items() if k[:2] != 'b_'}) + ");\n{ const B = " + json.dumps({k[2:]: v for k, v in SC.items() if k[:2] == 'b_'}) + "; for (const k in B) if (BPIC[k]) { BPIC[k] = 'data:image/webp;base64,' + B[k]; delete BIM[k]; } }")
# the glass pillar and the glass wall of a blow are gone: the drawn smoke says it, and the hero stays in sight
p.rep("o.u.uA.value = (1 - u) * (r > 2.5 ? 0.42 : 0.6);", "o.u.uA.value = 0; o.visible = false;"); p.rep("w.u.uA.value = (1 - u) * 0.75;", "w.u.uA.value = 0; w.visible = false;"); p.rep("fxBook('burst', x + _bv.x, 0, z + _bv.z, k * 2.5, k * 2.5, 0.5 + 0.09 * r", "fxBook('burst', x + _bv.x, 0, z + _bv.z, k * 2.1, k * 2.1, 0.62 + 0.09 * r")
p.rep("_bv.set(camera.position.x - x, 0, camera.position.z - z).setLength(Math.min(0.8, r * 0.2));", "_bv.set(x - camera.position.x, 0, z - camera.position.z).setLength(Math.min(1.1, r * 0.3));")   # behind whoever stands on the spot
# ---- the start page and the inner places on the fine grid
if os.path.exists(W + 'menu42.json') and os.path.exists(W + 'mh_kipcak.webp'):
    M = json.load(open(W + 'menu42.json')); a = p.t.index('\nconst CLFP = ') + 1; e = p.t.index('};', a) + 2; p.t = p.t[:a] + 'const CLFP = ' + json.dumps(M['P']) + ';' + p.t[e:]
    p.t, c = re.subn(r"(const CLF = \{[^\n]*?at: )\{[^}]*\}", lambda m: m.group(1) + json.dumps(M['at']), p.t, count=1); assert c == 1
    ids = 'kipcak hun alpkiz kam kaan bedevi ingiliz viking hashashi korsan cin agojie firavun alman mim can'.split(); miss = [i for i in ids if not os.path.exists(W + 'mh_%s.webp' % i)]; print('!! menu heroes missing', miss) if miss else None
    a = p.t.index('\nconst HSHB = ') + 1; e = p.t.index('};', a); H = p.t[a:e]
    for i in ids: H, c = re.subn(r"(\b%s: ')[^']*'" % i, lambda m: m.group(1) + b('mh_%s.webp' % (i if i not in miss else 'kipcak')) + "'", H); assert c == 1, i
    p.t = p.t[:a] + H + p.t[e:]
    import numpy as np; from PIL import Image; top, cx = [], []
    for t in range(9):   # where in its cell every giant stands
        A = np.asarray(Image.open(W + ('P%d.webp' % t if os.path.exists(W + 'P%d.webp' % t) else 'P0.webp')).convert('RGBA'))[..., 3] > 40; r, x = [], []
        for i in range(6): q = A[i // 3 * 936:i // 3 * 936 + 936, i % 3 * 1152:i % 3 * 1152 + 1152]; ys = np.where(q.sum(1) > 3)[0]; r.append(int(ys[0]) // 2 if len(ys) else 0); xs = np.where(q)[1]; x.append(int(np.median(xs)) // 2 if len(xs) else 288)
        top.append(r); cx.append(x)
    p.t, c = re.subn(r"(const HG41 = \{.*?top: )\[\[.*?\]\](,\s*cx: )\[\[.*?\]\]", lambda m: m.group(1) + json.dumps(top) + m.group(2) + json.dumps(cx), p.t, count=1, flags=re.S); assert c == 1
    p.t = p.t.replace("if (L.length > 4) { L.sort((a, b) => HOME.H[a].at - HOME.H[b].at); for (const n of L.slice(0, L.length - 4))", "if (L.length > 2) { L.sort((a, b) => HOME.H[a].at - HOME.H[b].at); for (const n of L.slice(0, L.length - 2))")
    p.rep("function homeHero() { if (!homePlain() || meOn()) return null;", "function homeHero() { if (!(homePlain() || heroWin()) || meOn()) return null;"); p.rep("const body = !sh && (heroWin() !== null),", "heroPut42(sh); const body = !sh && !heroSoon42() && (heroWin() !== null),")
    p.swap('homeSize', ''); p.add(open('scripts/v42home.js', encoding='utf-8').read())
    print('menu ok')
R42 = {}
for n, P in dict(demir=dict(usta=(28, 128, 112, 158, 4), ates=(178, 150, 122, 130, 4)), yurt=dict(ates=(84, 236, 132, 118, 4)), oba=dict(ates=(10, 236, 112, 112, 4)), pazar=dict(tuccar=(92, 128, 116, 150, 2)), meydan=dict(mesA=(8, 118, 62, 92, 4), mesB=(230, 118, 62, 92, 4)), cadir={}, magara={}, masa={}, ata={}).items():
    if os.path.exists(W + 'room_%s.webp' % n): R42[n] = dict(i=b('room_%s.webp' % n), p={k: [*v, b('room_%s_%s.webp' % (n, k))] for k, v in P.items()})
if len(R42) == 9:
    a = p.t.index('\nconst ROOMS = ') + 1; q = p.t.index('};', a) + 2; p.t = p.t[:a] + 'const ROOMS = ' + json.dumps(R42) + ';' + p.t[q:]
    p.rep("const iw = im.naturalWidth, ih = im.naturalHeight;", "const iw = im.naturalWidth / 2, ih = im.naturalHeight / 2;"); p.rep("ctx.drawImage(im, 0, ih - m, iw, m, X, -m * u, iw * u, m * u)", "ctx.drawImage(im, 0, (ih - m) * 2, iw * 2, m * 2, X, -m * u, iw * u, m * u)"); p.rep("ctx.drawImage(im, 0, 0, iw, oy + 1, X, 0,", "ctx.drawImage(im, 0, 0, iw * 2, (oy + 1) * 2, X, 0,")
    p.rep("ctx.drawImage(q, roomFrame(D.m[k], c) * w, 0, w, h, snp", "ctx.drawImage(q, roomFrame(D.m[k], c) * w * 2, 0, w * 2, h * 2, snp"); p.rep("ctx.fillRect(snp(X + Math.round(x) * u), snp(Y + Math.round(y) * u), u, u); }", "ctx.fillRect(snp(X + Math.round(x) * u), snp(Y + Math.round(y) * u), i % 4 ? u * 0.5 : u, i % 4 ? u * 0.5 : u); }"); print('rooms ok')
# ---- plates, signs and letters on the same grid
UIJ = open('scripts/v42ui.js', encoding='utf-8').read()
for n in re.findall(r'^function (\w+)\(', UIJ, re.M):
    if '\nfunction ' + n + '(' in p.t: p.swap(n, '')   # the coarse one goes
p.add("const UI42 = " + open(W + 'ui42.json').read() + ";\n" + UIJ)
for f in ('PxT', 'PxB'): p.t, c = re.subn(r"(font-family:'%s';[^}]*?base64,)[^)]*\)" % f, lambda m: m.group(1) + b(f + '.woff2') + ')', p.t, count=1); assert c == 1, f
p.rep("if (o) { g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = o === true || o[0] === 'r' ? '#1a0c1c' : o; g.lineWidth = q * 2;", "if (o) { g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = o === true || o[0] === 'r' ? '#1a0c1c' : o; g.lineWidth = q * 1.5;")
p.rep("h = l2 ? 60 : 44, px = fitPx(T.l1, 16, W - 90)", "h = l2 ? 70 : 52, px = fitPx(T.l1, 16, W - 90)"); p.rep("ut(T.l0, x + 54, y + 8, 12.5, UC.gold); ut(cutPx(T.l1, px, w - 62), x + 54, y + 23, px, UC.txt); if (l2) ut(l2, x + 54, y + 42, 13.5, '#ffdc8c');", "ut(T.l0, x + 54, y + 11, 12.5, UC.gold); ut(cutPx(T.l1, px, w - 62), x + 54, y + 29, px, UC.txt); if (l2) ut(l2, x + 54, y + 48, 13.5, '#ffdc8c');")
p.rep("w > 150 ? Math.round(UPX() * 0.7) : Math.round(UPX() * 0.62)", "APX()")
p.done()
