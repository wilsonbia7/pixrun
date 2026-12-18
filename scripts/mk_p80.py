# V22-C: spelling. Turkish rules the old texts missed: an apostrophe before a suffix on a number, an abbreviation or a proper name
# (12 SN'DE, 30'UN, KAF DAĞI'NIN, TAKLAMAKAN'IN), the circumflex where it changes the word (hâlâ, not hala 'aunt'; rüzgâr,
# hizmetkâr, âlem) and the decimal comma (×1,5, like the other multipliers). Runs last, over every text the patches put in.
p = 'work/index.html'
s = open(p).read()
FIX = [("gözü hala en", "gözü hâlâ en"), ("çarkları hala döner", "çarkları hâlâ döner"), ("bardaklar hala elindeydi", "bardaklar hâlâ elindeydi"),
       ("ta ki rüzgarı", "ta ki rüzgârı"), ("hizmetkarı Kormos", "hizmetkârı Kormos"),
       ("SN DE BİR", "SN'DE BİR"), ("12 M DE KIRILABİLİR", "12 M'DE KIRILABİLİR"), ("CAN 30 UN ALTINA", "CAN 30'UN ALTINA"),
       ("KAF DAĞININ", "KAF DAĞI'NIN"), ("KAF DAĞINA", "KAF DAĞI'NA"), ("KÜL DAĞININ", "KÜL DAĞI'NIN"), ("TAKLAMAKANIN", "TAKLAMAKAN'IN"),
       ("SAAT KULESİNİN", "SAAT KULESİ'NİN"), ("AK BUZULUN DONMUŞ", "AK BUZUL'UN DONMUŞ"), ("KRİSTAL ÇEKİRDEĞİN DEVİ", "KRİSTAL ÇEKİRDEK'İN DEVİ"),
       ("'GÖLGE ALEMİ'", "'GÖLGE ÂLEMİ'"), ("'GÖLGE ALEMİNE GİR'", "'GÖLGE ÂLEMİNE GİR'"), ("'ALTIN ALEM'", "'ALTIN ÂLEM'"), ("'ALTIN ALEME GİR'", "'ALTIN ÂLEME GİR'"),
       ("RÜZGAR KALDIRIR", "RÜZGÂR KALDIRIR"), ("VURUŞ ×1.5'", "VURUŞ ×1,5'"), ("'ZAYIF YERİNE! ×1.5'", "'ZAYIF YERİNE! ×1,5'"),
       ("drawText('HİKAYE'", "drawText('HİKÂYE'"), ("ESKİ BİR HİKAYE SAKLI", "ESKİ BİR HİKÂYE SAKLI")]
n = 0
def quote_at(s, i):   # which quote the JS string around s[i] uses (scan from the line start)
    q = None; j = s.rfind('\n', 0, i) + 1
    while j < i:
        ch = s[j]
        if q:
            if ch == '\\': j += 1
            elif ch == q: q = None
        elif ch in '\'"`': q = ch
        j += 1
    return q
for a, b in FIX:
    c = s.count(a); assert c >= 1, a; n += c
    out = []; k = 0
    while True:
        i = s.find(a, k)
        if i < 0: break
        bb = b
        if "'" in b and "'" not in a and quote_at(s, i) == "'": bb = b.replace("'", "\\'")
        out.append(s[k:i]); out.append(bb); k = i + len(a)
    out.append(s[k:]); s = ''.join(out)
open(p, 'w').write(s)
print('mk_p80 ok', n)
