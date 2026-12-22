"""python3 art/v38/uifont.py → art/v38/ui_fonts.json: the arcade letters. PxT = Press Start 2P (names, buttons, numbers), PxB = Jersey 10
(what is read). Both OFL. The two files each family comes in are joined, and the signs they lack are drawn here on the same grid."""
import os, io, json, base64
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.fontBuilder import FontBuilder
H = os.path.dirname(os.path.abspath(__file__))
CH = ''.join(chr(c) for c in range(32, 127)) + 'ĞğÇçÖöÜüÂâÎîÛûıİŞşéÉ·×→↑↓↔←–—…▲▼▸◂▶◆★✦♥°±•’‘“”‹›−≈≤≥∞π'
S = {   # on a grid of 7 x 7, the foot of the letters below
 '→': ['...#...', '...##..', '######.', '#######', '######.', '...##..', '...#...'], '↑': ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..'],
 '↔': ['..#.#..', '.##.##.', '#######', '#######', '.##.##.', '..#.#..', '.......'], '▲': ['.......', '...#...', '...#...', '..###..', '.#####.', '#######', '.......'],
 '▶': ['#......', '###....', '#####..', '######.', '#####..', '###....', '#......'], '▸': ['.......', '##.....', '####...', '#####..', '####...', '##.....', '.......'],
 '◆': ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'], '★': ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
 '✦': ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'], '♥': ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
 '−': ['.......', '.......', '.......', '.#####.', '.......', '.......', '.......'], '≈': ['.......', '.##..#.', '#..##..', '.......', '.##..#.', '#..##..', '.......'],
 '≤': ['....##.', '..##...', '##.....', '..##...', '....##.', '.......', '######.'], '≥': ['.##....', '...##..', '.....##', '...##..', '.##....', '.......', '.######'],
 '∞': ['.......', '.##.##.', '#..#..#', '#..#..#', '.##.##.', '.......', '.......'], 'π': ['.......', '.......', '#######', '.#...#.', '.#...#.', '.#...#.', '.......'],
 '•': ['.......', '.......', '..###..', '..###..', '..###..', '.......', '.......'], '‹': ['.......', '...#...', '..#....', '.#.....', '..#....', '...#...', '.......'], '°': ['.##....', '#..#...', '#..#...', '.##....', '.......', '.......', '.......'], '±': ['...#...', '...#...', '.#####.', '...#...', '...#...', '.......', '.#####.']}
S['←'] = [r[::-1] for r in S['→']]; S['↓'] = S['↑'][::-1]; S['▼'] = S['▲'][::-1]; S['◂'] = [r[::-1] for r in S['▸']]; S['›'] = [r[::-1] for r in S['‹']]
UP = {'İ': ('I', [(2, 9, 4)]), 'Ö': ('O', [(1, 9, 3), (4, 9, 6)]), 'Ü': ('U', [(1, 9, 3), (4, 9, 6)]), 'Ğ': ('G', [(1, 10, 2), (5, 10, 6), (2, 9, 5)]), 'Â': ('A', [(2, 10, 5), (1, 9, 2), (5, 9, 6)]), 'Î': ('I', [(2, 10, 4), (1, 9, 2), (4, 9, 5)]), 'Û': ('U', [(2, 10, 5), (1, 9, 2), (5, 9, 6)])}
def make(n, fam):
    F = [TTFont(f'{H}/font/{n}/package/files/{n}-{s}-400-normal.woff2') for s in ('latin', 'latin-ext')]; up = F[0]['head'].unitsPerEm; g = 125 if up == 1000 else 75; cap = F[0]['OS/2'].sCapHeight; GL, M, C, left = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (up // 2, 0)}, {}, []
    for ch in CH:
        nm = 'u%04X' % ord(ch); pen = TTGlyphPen(None)
        for f in F:
            cm = f.getBestCmap()
            if ord(ch) in cm: gs = f.getGlyphSet(); r = DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(r); r.replay(pen); w = gs[cm[ord(ch)]].width; break
        else:
            if ch not in S: left.append(ch); continue
            y0 = round((cap / g - 7) / 2) if cap / g > 8 else 1; w = 8 * g
            for j, row in enumerate(S[ch]):
                i = 0
                while i < 7:
                    if row[i] == '#':
                        k = i
                        while k < 7 and row[k] == '#': k += 1
                        x, X, y = i * g, k * g, (y0 + 6 - j) * g; pen.moveTo((x, y)); [pen.lineTo(p) for p in ((x, y + g), (X, y + g), (X, y))]; pen.closePath(); i = k
                    else: i += 1
        if fam == 'PxT' and ch in UP:   # capitals keep their full height, the mark stands above them (the font squeezes them into small letters)
            pen = TTGlyphPen(None); f = F[0]; gs = f.getGlyphSet(); r = DecomposingRecordingPen(gs); gs[f.getBestCmap()[ord(UP[ch][0])]].draw(r); r.replay(pen)
            for i, j, k in UP[ch][1]: pen.moveTo((i * g, j * g)); [pen.lineTo(q) for q in ((i * g, (j + 1) * g), (k * g, (j + 1) * g), (k * g, j * g))]; pen.closePath()
        GL[nm] = pen.glyph(); C[ord(ch)] = nm; M[nm] = (w, 0)
    # figures share one width, or counters shake
    D = ['u%04X' % c for c in range(48, 58)]; W = max(M[d][0] for d in D)
    b = FontBuilder(up, isTTF=True); b.setupGlyphOrder(list(GL)); b.setupCharacterMap(C); b.setupGlyf(GL)
    for d in D:
        k = (W - M[d][0]) // 2 // g * g
        if k: q = b.font['glyf'][d]; q.coordinates.translate((k, 0)); q.recalcBounds(b.font['glyf'])
        M[d] = (W, 0)
    b.setupHorizontalMetrics({k: (w, getattr(b.font['glyf'][k], 'xMin', 0) or 0) for k, (w, _) in M.items()}); b.setupHorizontalHeader(ascent=up, descent=-g * 3); b.setupNameTable(dict(familyName=fam, styleName='Regular')); b.setupOS2(sTypoAscender=up, sTypoDescender=-g * 3, usWinAscent=up, usWinDescent=g * 3, sCapHeight=cap); b.setupPost()
    b.font.flavor = 'woff2'; o = io.BytesIO(); b.font.save(o); print(fam, len(GL), 'glyphs', len(o.getvalue()), 'bytes', 'missing', left); return base64.b64encode(o.getvalue()).decode()
json.dump({'T': make('press-start-2p', 'PxT'), 'B': make('jersey-10', 'PxB')}, open(H + '/ui_fonts.json', 'w'))
