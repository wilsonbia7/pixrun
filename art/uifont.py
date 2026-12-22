"""python3 art/uifont.py → art/out/ui_fonts.json: the interface's letters, cut down to what the game writes.
Titles: Cinzel (OFL), weight 780, always in capitals. Text: Commissioner (OFL), flared ends, weights 500 and 660. Digits share one width, so counters do not shake.
Signs the fonts lack (arrows, stars, triangles) are drawn here from polygons."""
import os, io, json, base64, math
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
H = os.path.dirname(os.path.abspath(__file__))
CH = ''.join(chr(c) for c in range(32, 127)) + 'ĞğÇçÖöÜüÂâÎîÛûıİŞşéÉ·×→↑↓↔←–—…▲▼▸◂▶◆★✦♥°±•’‘“”‹›−≈≤≥∞π'
def poly(*P): return P
def signs(c, w):   # shapes in a box 0..600 wide, capitals 0..c high; w: stroke
    m = c / 2; r = lambda n, R, q, x=300, a0=math.pi / 2: [(x + (R if i % 2 == 0 else q) * math.cos(a0 - i * math.pi / n), m + (R if i % 2 == 0 else q) * math.sin(a0 - i * math.pi / n)) for i in range(n * 2)]
    ar = [(60, m + w / 2), (60, m - w / 2), (400, m - w / 2), (400, m - 150), (560, m), (400, m + 150), (400, m + w / 2)]; rot = lambda P, k: [((x - 300) * math.cos(k) - (y - m) * math.sin(k) + 300, (x - 300) * math.sin(k) + (y - m) * math.cos(k) + m) for x, y in P]
    ht = [(300 + 17 * 16 * math.sin(t) ** 3, m + 17 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + 20) for t in [i / 28 * 2 * math.pi for i in range(28)]]
    return {'→': [ar], '←': [rot(ar, math.pi)], '↑': [rot(ar, math.pi / 2)], '↓': [rot(ar, -math.pi / 2)], '↔': [[(40, m), (190, m + 150), (190, m + w / 2), (410, m + w / 2), (410, m + 150), (560, m), (410, m - 150), (410, m - w / 2), (190, m - w / 2), (190, m - 150)]],
            '▲': [[(60, m - 190), (300, m + 230), (540, m - 190)]], '▼': [[(60, m + 190), (540, m + 190), (300, m - 230)]], '▸': [[(150, m - 210), (150, m + 210), (480, m)]], '▶': [[(110, m - 260), (110, m + 260), (520, m)]], '◂': [[(450, m - 210), (120, m), (450, m + 210)]],
            '◆': [[(300, m + 250), (520, m), (300, m - 250), (80, m)]], '★': [r(5, 300, 125)], '✦': [r(4, 300, 95)], '♥': [ht]}
def make(src, axes, name, flar=None):
    f = TTFont(os.path.join(H, 'fonts', src)); f = instancer.instantiateVariableFont(f, axes); o = subset.Options(); o.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'locl']; o.name_IDs = [1, 2]; o.hinting = False; o.notdef_outline = True; o.glyph_names = False
    s = subset.Subsetter(o); s.populate(text=CH); s.subset(f); cm = f.getBestCmap(); gs = f.getGlyphSet(); up = f['head'].unitsPerEm
    for i, r in f['name'].names and [(0, 0)]: pass
    for n in f['name'].names: n.string = name if n.nameID == 1 else 'Regular'
    H_ = f['glyf'][cm[ord('H')]].yMax; k = up / 1000
    D = [cm[c] for c in range(48, 58)]; W = max(f['hmtx'][g][0] for g in D if g != cm[ord('1')])
    for g in D:
        a, l = f['hmtx'][g]; d = (W - a) // 2; gl = f['glyf'][g]
        if d: gl.coordinates.translate((d, 0)); gl.recalcBounds(f['glyf']); f['hmtx'][g] = (W, l + d)
    miss = [c for c in CH if ord(c) not in cm]; S = signs(H_ / k, 84); add = [c for c in S]; order = f.getGlyphOrder()[:]
    for c in add:
        n = 'sg%04x' % ord(c); p = TTGlyphPen(None)
        for P in S[c]:
            A = sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))); P = P if A < 0 else P[::-1]; p.moveTo((round(P[0][0] * k), round(P[0][1] * k))); [p.lineTo((round(x * k), round(y * k))) for x, y in P[1:]]; p.closePath()
        g = p.glyph(); order.append(n); f.setGlyphOrder(order); f['glyf'][n] = g; g.recalcBounds(f['glyf']); f['hmtx'][n] = (round(600 * k), g.xMin)
        for t in f['cmap'].tables:
            if t.isUnicode(): t.cmap[ord(c)] = n
    f['maxp'].numGlyphs = len(order); left = [c for c in miss if c not in S]; f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); print(name, axes, len(order), 'glyphs', len(b.getvalue()), 'bytes; cap', H_ / up, 'digit', W / up, 'missing', left); return base64.b64encode(b.getvalue()).decode(), H_ / up
R = {}
R['T'], ct = make('Cinzel-wght.ttf', {'wght': 780}, 'PxT')
R['B'], cb = make('Commissioner-var.ttf', {'wght': 520, 'FLAR': 60, 'VOLM': 0, 'slnt': 0}, 'PxB')
R['S'], cs = make('Commissioner-var.ttf', {'wght': 680, 'FLAR': 60, 'VOLM': 0, 'slnt': 0}, 'PxS')
R['cap'] = [round(ct, 3), round(cb, 3)]; json.dump(R, open(H + '/out/ui_fonts.json', 'w')); print(sum(len(R[k]) for k in 'TBS') // 1024, 'KB as text')
