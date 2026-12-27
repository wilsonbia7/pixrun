"""V48 · every piece its own enchantments, one page for all that is worn and carried, the camp at the head of the road."""
import base64, io, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v48'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
def fn(name, *pairs):   # small changes inside the live copy of a page
    a = [m.start() + 1 for m in re.finditer(r'\n(?:function %s\(|const %s = )' % (name, name), p.t)][-1]; l = p.t.index('\n', a); s = p.t[a:l]
    e = l if s.count('{') == s.count('}') else p.t.index('\n}', a) + 2; q = p.t[a:e]
    for x, y in pairs:
        assert x in q, (name, x[:70]); q = q.replace(x, y)
    p.t = p.t[:a] + q + p.t[e:]
# ---- a piece is itself, its picture and its power are its kind's
fn('eqCalc__v18a', ("S.pw.add(it.id)", "S.pw.add(it.b || it.id)"))
fn('esName', ("EX45[it.id] !== undefined ? it.id :", "EX45[it.b || it.id] !== undefined ? (it.b || it.id) :"))
p.t = p.t.replace("BLM['it:' + EQS.wid] ? 'it:' + EQS.wid :", "BLM['it:' + bid48(EQS.wid)] ? 'it:' + bid48(EQS.wid) :")
p.rep("const n = BLM['gy:' + q.id] ? q.id : s + q.r;", "const b_ = q.b || q.id, n = BLM['gy:' + b_] ? b_ : s + q.r;")
p.rep("(d > 0 && !(SAVE.inv[bk] > 0))", "(d > 0 && !own48(bk))"); p.rep("cas(it.n) + (SAVE.inv[it.id] > 0 ? ' (sende var)' : '')", "[it, ITEM[pyId(k)]].map((q) => cas(q.n) + (own48(q.id) ? ' (var)' : '')).join(', ')")
# ---- the sums
fn('itStats', ("Math.max(1, SAVE.inv[it.id] || 1)", "Math.max(1, SAVE.inv[it.id] || it.kt || 1)"))
fn('gsCalc', ("S.atkS += 4 * t('w2') + 6 * (ef.hiz || 0); S.ls += 0.8 * t('w3') + 1.0 * (ef.kan || 0);", "const E8 = efSum(on), af = E8.af; S.atkS += 4 * t('w2') + (af.hiz || 0); S.ls += 0.8 * t('w3') + (af.kan || 0) / 0.6;"),
   ("4 * (ef.direnc || 0)", "(af.direnc || 0)"), ("S.ef = ef;", "S.ef = ef; S.af = af; S.act = E8.act; S.yl = E8.yl;"), ("0.02 * Object.keys(ef).length", "0.034 * E8.w"))
fn('gsFightStart', ("if (S.ef.kalkan) FH.shield = Math.round(FH.max * 0.2 * S.ef.kalkan);", ""))
fn('gsNow', ("const k = SAVE.xp +", "const k = SAVE.xp +"))
fn('realmCoinK__v17c', ("15 * (EQS.ef.altin || 0)", "(EQS.af && EQS.af.altin || 0)"))
p.rep("  fgHurtBoss__v39(m, g, o); if (B.hp >= h0", "  fgHurtBoss__v39(m * afMul(o), g, o); if (B.hp >= h0")
p.rep("function glDelta(it) { const n = SAVE.inv[it.id] | 0, o = SAVE.inv[it.id]; SAVE.inv[it.id] = Math.min(5, n + 1); const p = gsCalc({ [it.slot]: it.id }).pw - GL_.pw0; if (n) SAVE.inv[it.id] = o; else delete SAVE.inv[it.id]; return p; }", "function glDelta(it) { return gsCalc({ [it.slot]: it.id }).pw - GL_.pw0; }")
# ---- what falls is rolled when it falls
fn('chestRoll', ("  return it;\n", "  return inst48(it, { kt: C.gold || it.r > 2 ? 2 : 1 });\n"))
a = p.t.index("function glRoll(kind, L, d) {"); b = p.t.index("\n}", a); q = p.t[a:b]; _x = "const out = [], bk = pgId(kind); if (ITEM[bk] && ((d > 0 && !own48(bk)) || Math.random() < GLB[d])) out.push(ITEM[bk]);"; assert _x in q; q = q.replace(_x, "const out = [], bks = [pgId(kind), pyId(kind)].filter((z) => ITEM[z]), bnew = bks.filter((z) => !own48(z)); if (bks.length && ((d > 0 && bnew.length) || Math.random() < GLB[d] * 1.4)) out.push(ITEM[pick(bnew.length ? bnew : bks)]);"); i = q.rindex("return out"); print(q[i:i + 60]); p.t = p.t[:a] + q[:i] + "return out.map((B) => { const good = up(B); let it = inst48(B, { kt: 1 + (d > 1 ? 1 : 0) }); for (let g = 0; good && g < 6 && !up(it); g++) { delete ITEM[it.id]; it = inst48(B, { kt: 2 }); } return it; })" + q[i + len("return out"):] + p.t[b:]
p.t = p.t.replace("res = chestGive(it); lines.push(", "res = chestGive(it); lines.push(")
# ---- the second line of gear: pictures, things in the hand and on the body, cloth
_R = os.path.dirname(H); _b = lambda f: base64.b64encode(open(_R + '/art/out/' + f, 'rb').read()).decode()
p.rep("for (const b of BLB) blLoad(b);", "for (const b of BLB) blLoad(b);\nblLoad('%s');\nblLoad('%s');" % (_b('el48.bin'), _b('giy48.bin')))
p.add('const E48 = ' + open(_R + '/art/v48/e/esya48.json').read() + ';\nconst PEL48 = ' + open(_R + '/art/v48/e/pel48.json').read() + ';')
fn('esPic', ("+ E45[192][n]", "+ (i >= 1000 ? E48 : E45)[192][n]"), ("const S = esSheet(s); if (!S) return null; const co = E45[s][0]", "const b = i >= 1000, S = esSheet(s, b); if (!S) return null; const j = b ? i - 1000 : i, co = (b ? E48 : E45)[s][0]"), ("(i % co) * s, Math.floor(i / co) * s", "(j % co) * s, Math.floor(j / co) * s"))
lay(p, rd('v48yeni.js') + "\nconst bid48 = (id) => (ITEM[id] && ITEM[id].b) || id;\n" + rd('v48efsun.js'))
# ---- the start page: its new sheets come, the old ones go (a dot each: the first shader is still put together from them, then replaced)
_M = json.load(open(os.path.dirname(H) + '/art/v48/w/menu48.json')); _d = 'UklGRhQAAABXRUJQVlA4TAgAAAAvAUAAEIiICA=='; a = p.t.index('\nconst CLFP = ') + 1; e = p.t.index('};', a) + 2; _O = json.loads(p.t[a + 13:e - 1]); _O = {k: [v[0], v[1], _d] for k, v in _O.items()}; _O.update(_M['P'])
p.t = p.t[:a] + 'const CL48 = ' + json.dumps(_M['at']) + ';\nconst CLFP = ' + json.dumps(_O) + ';' + p.t[e:]
fn('homeBody', ("renderer.render(scene, camera);", "rOnly48(camera);")); fn('dark47', ("dstep47(J, 60)", "dstep47(J, 24)"))
lay(p, rd('v48menu.js'))
# ---- one page for all that is worn and carried; the enchantments on the chest, the spoils and the counter
fn('hubSm', ("['Geliştir', 'Tamga', 'Özellikler']", "['Geliştir', 'Tamga', 'Özellik', 'Efsun']"), ("  } else {\n    const C = subC(it)", "  } else if (v === 3) smEf48(it, y, by, price); else {\n    const C = subC(it)"))
fn('chestScene', (": e ? cas(EFS[e].n) + ': ' + GEF[e] : ''; if (pw)", ": ''; if (it.a) for (const z of listW(efShort(it), px, W - 40)) L.push(z); if (pw)"),
   ("for (const z of statRows(it, 0).slice(0, 2)) L.push('+' + pctS(z[0], z[1]) + ' ' + cas(upc(GSTN[z[0]])));", "L.push(statRows(it, 0).slice(0, 2).map((z) => '+' + pctS(z[0], z[1]) + ' ' + (ST48[z[0]] || cas(upc(GSTN[z[0]])))).join(', '));"), ("H > 700 ? 5 : 4", "H > 600 ? 6 : 5"), ("for (const z of wrp(pw, px, W - 52)) L.push(z);", "{ L.gold = L.length; for (const z of wrp(pw, px, W - 40)) L.push(z); }"), ("i < ns ? UC.txt : '#ffd98a'", "i < ns ? UC.txt : i >= (L.gold || 99) ? '#ffc860' : '#e8dcc8'"))
fn('gsLootDraw', ("statRows(it, itUp(it.id)).slice(0, ch > 104 ? 2 : 1)", "if (it.a) listW(efShort(it), 14, r - tx).slice(0, ch > 112 ? 2 : 1).forEach((l, j) => ut(l, tx, a + 71 + j * 17, 14, '#ffd98a')); statRows(it, itUp(it.id)).slice(0, 1)"),
   ("const on = G.sel >= 0 && !G.done,", "{ const it = G.opts[G.sel], P = it && PW[it.id]; if (P) wrp(cas(P.n) + ': ' + cas(P.d), 14, W - 60).slice(0, 2).forEach((l, i, L) => { if (!i) uic('star', 22, y + 11, 8, '#ffd36a'); ut(l, 38, y + 2 + i * 17, 14, '#ffd98a'); }); }\n  const on = G.sel >= 0 && !G.done,"),
   ("const bot = H - 80, ch = Math.min(132,", "const bot = H - 116, ch = Math.min(132,"))
lay(p, rd('v48canta.js'))
p.rep("hubEq(86); powD(W / 2, 88, 18, 'c'); }", "hubEq(86); if (!HC.sh) powD(W / 2, 88, 18, 'c'); }")
# ---- V49 · the first lesson; Ayarlar opens it again, on its road "Geç" stands where the metres stand
lay(p, rd('v49ogret.js'))
fn('setPage', ("['SAVAŞ', [['KENDİLİĞİNDEN VUR'", "['OYUN', [['ÖĞRETİCİ', 'ogOpen', 'OYNA', 'man'], ['KENDİLİĞİNDEN VUR'"), ("/ 9, 36, 50)", "/ 10, 34, 50)"))
p.rep("const left = roadLeft(), free = !stOn(), s = free ?", "const left = roadLeft(), free = !stOn(), s = OGR.on ? '' : free ?")
p.done()
