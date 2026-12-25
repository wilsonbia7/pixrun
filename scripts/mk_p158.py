# V41: the start page (the land reached, the leap onto the road, heroes repainted), one name on the event plate, the small signs of the run
import re, sys, json; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p158', dead=True)
def R(a, b, n=1): p.rep(a, b, n)
# the repainted heroes take the place of the old sheets
s = open('scripts/v41menuhero.js', encoding='utf-8').read(); M = json.loads(s[s.index('{'):s.rindex('}') + 1]); i = p.t.index('\nconst HSHB'); n = 0
for k, b in M.items():
    m = re.compile(r"(\n\s*" + k + r": ')(UklG[^']+)'").search(p.t, i); assert m, k; p.t = p.t[:m.start(2)] + b + p.t[m.end(2):]; n += 1
print('heroes', n)
R("if (!on) postMat.uniforms.expo.value *= 1 - smooth(HOME.out); }", "if (!on) postMat.uniforms.expo.value *= HOME.leap ? 1 + 1.4 * smooth(HOME.out) : 1 - smooth(HOME.out); if (HOME.out <= 0) HOME.leap = false; }")
R("e = Math.pow(1 - Math.min(1, HOME.in * 1.25), 3), a0 = ctx.globalAlpha", "e = Math.max(Math.pow(1 - Math.min(1, HOME.in * 1.25), 3), 1.6 * leapK41(0, 0.24)), a0 = ctx.globalAlpha")
R("'star', 'Serbest', 'frOpen', uiNew('frOpen')); navBar('r');", "'star', 'Sonsuz', 'frOpen', uiNew('frOpen')); { const t = stopLine41(), px = fitPx(t, 14, 164 * u); if (!(HOME.nmT > 0)) ut(t, W / 2, Q.kb + dn - 15 * u + 2, px, '#ffe9bf', 'c', '#1c0a12'); } navBar('r'); if (HM41.go > 0) BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'uiNone' });")
R("if (id === 'uiRun') { sfx('click'); startRun(); return true; }", "if (id === 'uiRun') { sfx('click'); run41(); return true; }")
R("['k', 'uiEq', 'Kahraman', 'kahraman']", "['k', 'uiEq', 'Kadro', 'kahraman']")
p.add(open('scripts/v41home.js', encoding='utf-8').read())
# the run's small signs
R("const act = runEvActive(), c = act ? utn(E.tone, ctx) : UC.mut; ut(E.name, W / 2, 80, 13.5, c, 'c', true); if (act) utf(cas(E.tag), W / 2, 97, W - 110, 13, UC.txt, 'c', true); }",
  "if (BIGQ.length || RFX.sec || tutorialT > 0) return; const act = runEvActive(), c = act ? utn(E.tone, ctx) : UC.mut; ut(E.name, W / 2, 80, 13.5, c, 'c', true); }")
R("ut(fmtInt(a) + ' / ' + fmtInt(b), x + w / 2, 10.8, 12, '#fff6ea', 'c', true);", "ut(fmtInt(a), x + w / 2, 10.8, 12, '#fff6ea', 'c', true);")
R("utf(s, x + 34, yy, w - 52 - (t ? uiW(t, 13) + 8 : 0), 14, dn ? UC.ok : UC.txt);", "{ const m = w - 52 - (t ? uiW(t, 13) + 8 : 0), q = yqFit(s, m); ut(q[0], x + 34, yy + (14 - q[1]) / 2, q[1], dn ? UC.ok : UC.txt); }")
p.add("""// an errand in one line: smaller letters first, then without its brackets
function yqFit(s, w) { let px = 14; while (px > 11 && uiW(s, px) > w) px -= 0.5; if (uiW(s, px) > w) { s = s.replace(/ ?\\([^)]*\\)/, ''); px = 14; while (px > 11 && uiW(s, px) > w) px -= 0.5; } return [uiW(s, px) > w ? cutPx(s, px, w) : s, px]; }
""")
# errands that fit their line on every screen
R("tx: 'ALTINA DOKUNMADAN {n} METRE KOŞ'", "tx: 'ALTINSIZ {n} METRE KOŞ'", 2); R("tx: '{n} PATRONU HİÇ DARBE ALMADAN YEN'", "tx: '{n} PATRONU DARBESİZ YEN'"); R("tx: 'SAVAŞTA {n} KEZ TAM ANINDA YUVARLAN'", "tx: 'SAVAŞTA {n} KEZ ANINDA YUVARLAN'")
# what hangs over the road throws no round patch on it; a rope bridge darkens less than a tunnel
R("float w38 = min(iS.x * 0.42, 1.6) * step(-0.5, iP.y);", "float w38 = min(iS.x * 0.42, 1.6) * step(-0.5, iP.y) * step(0.01, abs(iP.x)) * step(iP.y, 4.0);")
R("const fgShake = (v) => { addShake(v); };", "const fgShake = (v) => { addShake(v < 3 ? 1.5 : v < 7 ? 4.5 : 9); };")   # three sizes of shake in the fights too
# music by layers (v41feel.js: MU41)
R("if (!fill && x != null && x !== HOLD) {", "if (!fill && MU41.lead > 0.04 && x != null && x !== HOLD) {")
R("v = 0.08 * quiet * (1 - 0.45 * L.shadow);", "v = 0.08 * quiet * (1 - 0.45 * L.shadow) * MU41.lead;")
R("if (pass && T.harm) mzLead(T.lead === 'bell' ? 'bell' : 'pulse', mzF(T, x + T.harm, 0), dur, t, v * 0.45);", "if (pass && T.harm && MU41.full > 0.05) mzLead(T.lead === 'bell' ? 'bell' : 'pulse', mzF(T, x + T.harm, 0), dur, t, v * 0.45 * MU41.full);")
R("{ type: 'triangle', vol: 0.2 * quiet, dest: mzOut(), when: t });\n  const pl", "{ type: 'triangle', vol: 0.2 * quiet * (0.5 + 0.5 * MU41.kop), dest: mzOut(), when: t });\n  const pl")
R("if (!fill && pl !== '.' && !(L.horse > 0.5)) mzPluck(mzF(T, bd + (+pl || 0), -1), t, 0.13 * quiet, null, sd * 3);", "if (!fill && MU41.kop > 0.04 && pl !== '.' && !(L.horse > 0.5)) mzPluck(mzF(T, bd + (+pl || 0), -1), t, 0.13 * quiet * MU41.kop, null, sd * 3);")
R("if (!fill && T.arp && (s & 1) === 0) {", "if (MU41.full > 0.6 && STATE === 'run' && (s & 1) === 1 && T.U[bar % T.U.length][s] === '.') mzDrum('h', t, 0.9 * MU41.full);\n  if (!fill && T.arp && MU41.full > 0.05 && (s & 1) === 0) {")
R("{ wave: AU.p12, vol: T.arp, dest: mzOut(), when: t });", "{ wave: AU.p12, vol: T.arp * MU41.full, dest: mzOut(), when: t });")
p.add(open('scripts/v41feel.js', encoding='utf-8').read())
# the start page's leap: the land comes up, the foot slides away, the side words stay on the screen
R("q.rise.value = HOME.rs === false ? 0 : e * e * e;", "q.rise.value = (HOME.rs === false ? 0 : e * e * e) + (HM41.rz || 0);")
R("} navBar('r'); if (HM41.go > 0)", "} ctx.save(); ctx.translate(0, leapK41(0, 0.24) * (NAVH + 12) * 1.3); navBar('r'); ctx.restore(); if (HM41.go > 0)")
R("ut(t, x + s / 2, y + s + 2 * u, 12, '#ffe9bf', 'c', '#1c0a12');", "{ const q = uiW(t, 12) / 2 + 4; ut(t, clamp(x + s / 2, q, W - q), y + s + 2 * u, 12, '#ffe9bf', 'c', '#1c0a12'); }")
R("STORY.part >= 0 ? tcs(RUL41[stgRule()].n) + ': ' + RUL41[stgRule()].d : '')", "STORY.part >= 0 ? RUL41[stgRule()].d : '')")
p.done()
