#!/usr/bin/env python3
# V33: the role-playing side: attributes, gear numbers, smith, sets, schools, boss levels, spoils
import os
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, '..', 'work', 'index.html'); s = open(W, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:120]); s = s.replace(a, b)
rep("const LV_CAP = 30;", "const LV_CAP = 60;")
# the tree: three schools; the old passives keep their ids and their work on the road, and now also work in a fight
i = s.index("const TREE = [\n"); j = s.index("];\nconst TNODE", i)
def sk(id, at): return "{ id: 's_%s', sk: '%s', n: SKDN.%s, max: %d, at: %d, d: '', fx() {} }" % (id, id, id, 4 if id in ('gok', 'kasirga', 'sifa') else 5, at)
old = s[i:j]
import re
def node(id, n, d, at):
    m = re.search(r"\{ id: '%s', n: '[^']*', max: (\d), d: '[^']*', (fx: .*?\}) \}" % id, old); assert m, id
    return "{ id: '%s', n: '%s', max: %s, at: %d, d: '%s', %s }" % (id, n, m.group(1), at, d, m.group(2))
T = [('ALP', 12, [sk('gok', 0), node('w1', 'KESKİN GÖZ', 'Saldırı +%3. Yolda vuruş menzili +%5.', 0), node('w2', 'ÇEVİK EL', 'Saldırı hızı +%4. Yolda toparlanma -%5.', 2), sk('kasirga', 4), node('w3', 'KAN BAĞI', 'Can çekme +%0,8. Yolda her kırışta +1 can.', 6), node('w4', 'YILDIRIM DOKUNUŞU', 'Vuruşların yıldırım çağırabilir. Yolda yan şeritlere seker.', 9), sk('kalkan', 11), node('w5', 'ALP ÖFKESİ', 'Öfke %25 hızlı dolar. Yolda vuruş bir parça daha deler.', 15)]),
     ('AVCI', 11, [sk('ok', 0), node('k1', 'SAĞLAM BEDEN', 'Can +%5. Yolda en çok can +10.', 0), node('k2', 'RÜZGÂR', 'Yürüme hızı +%3. Yolda altın +%5.', 2), sk('kurt', 4), node('k3', 'UZUN SOLUK', 'Kritik şansı +%2. Yolda güçlendirme süresi +%5.', 6), node('k4', 'TOPARLANMA', 'Savaşta saniyede canın %0,25 kadarı döner. Yolda yenilenme +%20.', 9), sk('buz', 11), node('k5', 'SON NEFES', 'Öldüren darbede bir kez %25 canla kalırsın.', 15)]),
     ('KAM', 16, [sk('sifa', 0), node('m1', 'KUT IŞIĞI', 'Alınan hasar -%3 (yolda -%4).', 0), node('m2', 'SANDIK AVCISI', 'Patronlardan %15 fazla malzeme. Yolda anahtar şansı artar.', 2), sk('ates', 4), node('m3', 'RUH KALKANI', 'Her savaşta ilk darbeyi savarsın. Yolda çarpmayı iter.', 6), node('m4', 'ATA RUHU', 'Sersemletme +%20. Yolda kovalayanı sersemletir.', 9), sk('simsek', 11), node('m5', 'ALBASTI LANETİ', 'Vuruşların zehirleyebilir. Yolda küçük düşmanlar zehirlenir.', 15)])]
new = "const SKDN = { gok: 'GÖK VURUŞU', kasirga: 'KASIRGA', ok: 'OK YAĞMURU', kurt: 'KURT ATILIŞI', ates: 'ATEŞ ÇEMBERİ', buz: 'BUZ MIZRAĞI', simsek: 'ŞİMŞEK ÇAĞIR', kalkan: 'KUT KALKANI', sifa: \"UMAY'IN ŞİFASI\" };\nconst TREE = [\n" + ",\n".join("  { n: '%s', tone: %d, nodes: [\n    %s\n  ] }" % (n, c, ",\n    ".join(L)) for n, c, L in T) + "\n"
s = s[:i] + new + s[j:]
rep("function treeCan(id) {", "function treeCan__v32(id) {")
rep("function invHas(id) { return !!SAVE.inv[id] || (allOpen() && !!ITEM[id]); }", "const itAll = () => !!(SAVE.fg && SAVE.fg.all);   // the cheat menu's TÜM EŞYALAR\nfunction invHas(id) { return !!SAVE.inv[id] || (itAll() && !!ITEM[id]); }")
rep("function invLv(id) { return SAVE.inv[id] || (allOpen() && ITEM[id] ? 1 : 0); }", "function invLv(id) { return SAVE.inv[id] || (itAll() && ITEM[id] ? 1 : 0); }")
# what an old save wears becomes its own
rep("  for (const s in SAVE.eq) { const it = ITEM[SAVE.eq[s]]; if (!it || it.slot !== s || !invHas(it.id)) delete SAVE.eq[s]; }", "  for (const s in SAVE.eq) { const it = ITEM[SAVE.eq[s]]; if (!it || it.slot !== s) { delete SAVE.eq[s]; continue; } if (!invHas(it.id)) { if (!(SAVE.fg && SAVE.fg.v) && SAVE.testRev) SAVE.inv[it.id] = 1; else delete SAVE.eq[s]; } }")
rep("function loadSave() { loadSave__v24(); yqFix(); }", "function loadSave() { loadSave__v24(); yqFix(); gsFix(); eqCalc(); }")
rep("  chtRow('HER ŞEY AÇIK', x1, y, wf, 'chtAll', !!SAVE.testRev); y += 30;", "  chtRow('HER ŞEY AÇIK', x1, y, wf, 'chtAll', !!SAVE.testRev); y += 30;\n  chtRow('TÜM EŞYALAR', x1, y, w2, 'chtIt', itAll()); button('+MALZEME', x2, y, w2, 24, 'chtMat'); y += 30;")
rep("    case 'chtAll': SAVE.testRev = !SAVE.testRev; break;", "    case 'chtAll': SAVE.testRev = !SAVE.testRev; break;\n    case 'chtIt': gs().all = !itAll(); GSC = null; invFix(); eqRebuild(); break;\n    case 'chtMat': matAdd(0, 200); matAdd(1, 40); matAdd(2, 20); break;")
rep("function canRevive() { if (dayOn('tek')) return false;", "function canRevive() { if (dayOn('tek')) return false; if (FG.on && (GFT.rev | 0) >= 1) return false;   // one rise per fight\n ")
rep("function onButton(id) {\n", "function onButton(id) {\n  if (id.startsWith('gl') && glButton(id)) return;\n")
code = open(os.path.join(HERE, 'v33gear.js'), encoding='utf-8').read(); a = "function calibrateObs() {"; rep(a, code + a)
open(W, 'w', encoding='utf-8').write(s); print('mk_p107 ok')
