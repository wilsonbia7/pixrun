# V41: depth (spans, boughs, the shade on the horizon), five stops and a boss a land, lands of 500 m in the free run
import re, sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p155', dead=True); t = p.t
def R(a, b, n=1): p.rep(a, b, n)
R("const p = clamp(N.p | 0, 0, 2);", "const p = clamp(N.p | 0, 0, STP_N);")
R("whole = p === 2 && stpWhole(ch);", "whole = p === STP_N && stpWhole(ch);")
R("STP.ze = p < 2 ? L + STP_R[p][1] : 0;", "STP.ze = p < STP_N ? L + STP_R[p][1] : 0;")
R("STP.campZ = p < 2 && kmpHas(stTheme(ch)) ? L + STP_CAMP[p] : 0;", "STP.campZ = (p === 1 || p === 4) && kmpHas(stTheme(ch)) && !['at', 'kov', 'pusu', 'suru'].includes(STG41[ch][p][1]) ? L + STP_CAMP[p] : 0;")
R("if (!L || !stpOn() || STORY.part === 2) return L;", "if (!L || !stpOn() || STORY.part === STP_N) return L;")
R("if (p < 2) return t;", "if (p < STP_N) return t;")
R("if (STORY.part < 2 && STATE === 'run' && STORY.ph === 'run' && dist >= STP.ze", "if (STORY.part < STP_N && STATE === 'run' && STORY.ph === 'run' && dist >= STP.ze")
R("bigText(ROMAN[STORY.part] + '. KISIM TAMAM', 1.2);", "bigText('DURAK TAMAM', 1.2);")
R("const i = STORY.ch * 3 + STORY.part, m = 1 |", "const i = STORY.ch * 6 + STORY.part, m = 1 |")
R("SAVE.stS[i] = old | m; SAVE.stW |= 1 << i;", "SAVE.stS[i] = old | m;")
R("if (STORY.part === 2) { storyFinish__v36(won); stpScore(won); writeSave(); return; }", "if (STORY.part === STP_N) { storyFinish__v36(won); stpScore(won); writeSave(); return; }")
R("STORY.pay = won ? 100 + 50 * STORY.part : 0;", "STORY.pay = won ? 80 + 25 * STORY.part : 0;")
R("(STORY.part < 2 || !STORY.won)", "(STORY.part < STP_N || !STORY.won)")
R("Math.min(2, STORY.part + 1)", "Math.min(STP_N, STORY.part + 1)")
R("if (STORY.part > 1 || FK.on || FK.done.has(STORY.ch * 3 + STORY.part)", "if (STORY.part >= STP_N || FK.on || FK.done.has(STORY.ch * 6 + STORY.part)")
R("FK.done.add(STORY.ch * 3 + STORY.part)", "FK.done.add(STORY.ch * 6 + STORY.part)")
R("ut('Bölüm ' + (STORY.ch + 1) + (STORY.part >= 0 ? ' · ' + ROMAN[STORY.part] + '. kısım' : '')", "ut('Bölüm ' + (STORY.ch + 1) + (STORY.part >= 0 ? ' · ' + stgNo(STORY.part) : '')")
# the run's plate, the opening, the end
R("if (STORY.part < 2) { roadL(k, null, STP.ze - dist, STP.got);", "if (STORY.part < STP_N) { roadL(k, null, STP.ze - dist, STP.got);")
R("ut(ROMAN[STORY.part] + '. kısım', W / 2, 66, 13, UC.gold, 'c', true);", "ut(stgNo(STORY.part), W / 2, 66, 13, UC.gold, 'c', true);")
R("ut('Bölüm ' + (ch + 1) + (STORY.part >= 0 ? ' · ' + ROMAN[STORY.part] + '. kısım' : ''), W / 2, y0", "ut((THEME_NAME[stTheme(ch)] || '') + (STORY.part >= 0 ? ' · ' + stgNo(STORY.part) : ''), W / 2, y0")
R("bigT(THEME_NAME[stTheme(ch)] || ST_SHORT[ch], y0 + 22, UC.hi, STORY.part >= 0 ? ['Yola çıkış', 'Derinlere', 'Patronun eşiği'][STORY.part] : '')", "bigT(STORY.part >= 0 ? upc(stgName(ch, STORY.part)) : THEME_NAME[stTheme(ch)] || ST_SHORT[ch], y0 + 22, UC.hi, STORY.part >= 0 ? tcs(RUL41[stgRule()].n) + ': ' + RUL41[stgRule()].d : '')")
R("part = stpOn() ? STORY.part : 2, sub", "part = stpOn() ? STORY.part : STP_N, sub")
R("(stpOn() ? ' · ' + ROMAN[part] + '. kısım' : '')", "(stpOn() ? ' · ' + stgNo(part) : '')")
R("(sub ? ROMAN[part] + '. KISIM TAMAM' : 'BÖLÜM TAMAM')", "(sub ? 'DURAK TAMAM' : 'DİYAR TAMAM')")
R("ubt(ROMAN[part + 1] + '. KISMA GEÇ', 8, b1", "ubt(part + 1 >= STP_N ? 'PATRONA GEÇ' : (part + 2) + '. DURAK', 8, b1")
# the map
R("stpTotal() + '/81'", "stpTotal() + '/' + 27 * (STP_N + 1) * (1 / 1.5 * 1)".replace("27 * (STP_N + 1) * (1 / 1.5 * 1)", "9 * (STP_N + 1) * 3"))
R("sx = Math.round((400 - W) / 2), mx", "sx = Math.round((400 - W) / 2), mx") if False else None
a = p.t.index("ut(stpChStars(s) + '/9 YILDIZ'"); p.t = p.t.replace("ut(stpChStars(s) + '/9 YILDIZ'", "ut(stpChStars(s) + '/18 YILDIZ'")
a = p.t.index("  const pw = (tw - 8) / 3; for (let p = 0; p < 3; p++) { const x = tx + p * (pw + 4), y = cy + 51"); b = p.t.index("\n}", a)
p.t = p.t[:a] + """  stgRow(s, 8, cy + 80, W - 16); const q = STMAP.part, op = stpOpen(s, q), R_ = RUL41[q >= STP_N ? 'boss' : STG41[s][q][1]], nm = q >= STP_N ? 'Patron: ' + stgName(s, q) : (q + 1) + '. ' + stgName(s, q); utf(op ? nm : 'Kilitli: önce ' + stgNo(q - 1), W / 2, cy + 125, W - 24, 15, op ? UC.hi : UC.mut, 'c'); utf(tcs(R_.n) + ' · ' + R_.d, W / 2, cy + 143, W - 24, 13, op ? '#ffdc8c' : UC.mut, 'c');
  ubt(op ? 'BAŞLA' : 'KİLİTLİ', 8, H - 46, W - 16, 40, 'stGo', op ? 'p' : 'x', { px: 20 });""" + p.t[b:]
R("const s = STMAP.sel, ch = 128, top = 44,", "const s = STMAP.sel, ch = 208, top = 44,")
# free run: the next land's pictures come early, whatever its length
R("if (dist % WORLD_LEN > WORLD_LEN - 420) { const n = worldTheme(Math.floor(dist / WORLD_LEN) + 1); landTex('P', n); landTex('S', n); }", "{ const S = segL41(), n = themeAt((Math.floor(Math.max(0, dist) / S) + 1) * S + 1); if (dist % S > S - Math.min(420, S * 0.7)) { landTex('P', n); landTex('S', n); } }")
R("hash(b * 31 + 5) < 0.30 && !brg38(b * 100 - 50);", "hash(b * 31 + 5) < 0.30 && !brg38(b * 100 - 50) && (segL41() !== SEG41 || b % 5 > 0 && b % 5 < 4);")
R("into = b * 100 - w * WORLD_LEN, th = worldTheme(w); let r;", "into = b * 100 - w * WORLD_LEN, th = themeAt(b * 100 + 50); let r;")
R("u.expo.value *= m[0];", "u.expo.value *= m[0] * (1 - 0.30 * (DP41.dark = dark41()));")
p.add(open('scripts/v41stage.js', encoding='utf-8').read())
p.add(open('scripts/v41depth.js', encoding='utf-8').read().replace("  shade41();\n", ""))
R("const _sky38__v40 = sky38;\nsky38 = (a, b, k) => {", "const _sky38__v40 = sky38;\nsky38 = (a, b, k) => { shade41();")
# one name on the plate, and long names stay on the screen
R("  if (stOn() && (STATE === 'run' || STATE === 'count' || STATE === 'pause')) drawText('BÖLÜM ' + (STORY.ch + 1), W - 6, 38, 9, 1, 'right', 8);\n", "")
R("floatText('YENİ DİYAR KAPISI: ' + ST_SHORT[w], W / 2, H * 0.4, 0.85, 1.8);", "floatText('YENİ DİYAR KAPISI', W / 2, H * 0.4, 0.85, 1.8);")
p.done()
