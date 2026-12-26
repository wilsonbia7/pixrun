"""V47 · the quiet interface: plain surfaces, one gold button to a page, calm places, the sky of skills."""
import io, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v47 ui'); H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: io.open(os.path.join(H, f), encoding='utf-8').read()
def fn(name, *pairs):   # small changes inside the live copy of a page
    a = [m.start() + 1 for m in re.finditer(r'\n(?:function %s\(|const %s = )' % (name, name), p.t)][-1]; l = p.t.index('\n', a); s = p.t[a:l]
    e = l if s.count('{') == s.count('}') else p.t.index('\n}', a) + 2; q = p.t[a:e]
    for x, y in pairs:
        assert x in q, (name, x[:70]); q = q.replace(x, y)
    p.t = p.t[:a] + q + p.t[e:]
fn('drawUpPage', ("ut('Her kademe yoldaki gücün süresini uzatır', W / 2, y - 22, 14, '#ffe9bf', 'c', true);", ""), ("SAVE.coins >= UPG_COST[lv]); }", "SAVE.coins >= UPG_COST[lv], null, 's'); }"), ("utf(PU_NAME[u.t], tx, m - 27, tw, 15, UC.txt);", "utf(cas(PU_NAME[u.t]), tx, m - 31, tw, 18, '#ffeccb');"), ("tw, 13, UC.mut);", "tw, 14, UC.mut);"),
   ("pxPath(ctx, tx + k * 15, m + 8, 12.5, 4.5, 1.4); ctx.fillStyle = on ? '#f6cf7e' : 'rgba(219,198,181,0.22)'; ctx.fill();", "dia(tx + 4 + k * 13, m + 15, 4, on ? '#f0b24e' : '#3d3248');"), ("tx, m + 18, 12.5, full ? UC.hi : UC.ok)", "tx + UPG_MAX * 13 + 8, m + 10, 14, full ? UC.hi : '#e7c98c')"), ("ut('EN ÜST', bx + bw / 2, m - 5, 14, UC.gold, 'c')", "ut('En üst', bx + bw / 2, m - 5, 15, UC.gold, 'c')"))
fn('drawProfPage', ("const x = 8 + (i % 3) * cw, q = y + Math.floor(i / 3) * (rh + 6), w = cw - 6; pnl(x, q, w, rh, 'b'); utf(a, x + w / 2, q + 12, w - 10, 12, UC.mut, 'c'); utf(b, x + w / 2, q + 29, w - 10, 17, UC.hi, 'c');", "if (!i) stat47(y + 6, L, 3, rh + 6);"), ("uart('ring', cx - 40, cy - 40, 80); pxArc(cx, cy, 29.4, 3,", "udisc(cx, cy, 31, '#6a5078', '', '#7a5c3a'); pxArc(cx, cy, 31, 3,"))
fn('drawMisTab', ("ut('Bugünün üç görevi', W / 2, top + sh - 30, 21, '#ffe9bf', 'c', true, true);", ""), ("for (let k = 0; k <= i; k++) dia(24 + k * 9, a + 4.2, 3, C[i]); ut(['KOLAY', 'ORTA', 'ZOR'][i], 34 + i * 9, a, 12, C[i]);", "ut(['Kolay', 'Orta', 'Zor'][i], 20, a - 1, 14, C[i]);"), ("'TAMAM'", "'Tamam'"), ("tw, 7, p / n", "tw, 5, p / n"))
fn('drawAchTab', ("ut(a.t, tx, m - 22, px,", "ut(cas(a.t), tx, m - 23, px,"), ("fitPx(a.t, 14, tw)", "fitPx(cas(a.t), 16, tw)"), ("'KAZANILDI', tx, by, 12", "'Kazanıldı', tx, by, 13"))
fn('landBan', ("ubx(x, y, w, h, 9, null, null, 'rgba(236,206,146,0.46)');", ""), ("'#150a0e', 0, 0.95", "'#130d17', 0, 0.97"))
fn('landCell', ("sel ? '#ffe2a4' : 'rgba(210,220,250,0.26)', sel ? 2 : 1)", "sel ? G47 : null, 2)"), ("if (sel) pxGlow(x + w / 2, y + h, w * 0.5, '#f0b858', 0.3, 0.4);", ""))
fn('setPage', ("pnl(8, y, W - 16, h, 'a');", ""), ("ut(n, 50, m - 5, 14, UC.txt);", "ut(cas(n), 50, m - 6, 16.5, '#ffeccb');"), ("ut(v, W - 36, m - 4.4, 12.5, '#ffe2a4', 'r')", "ut(cas(v), W - 38, m - 5.4, 15, UC.mut, 'r')"), ("pxBit('r', W - 28, m - 3.5, '#f0d29a')", "pxBit('r', W - 28, m - 3.5, '#7a6b78')"), ("uic(ic, 30, m, 8.5, '#f0d29a')", "uic(ic, 30, m, 9, '#e0b06a', false)"))
_a = p.t.index("const x = W - 64; pxPath(ctx, x, m - 9.5, 42, 19, 5);"); _b = p.t.index("} else { pxBit('r', W - 28", _a); p.t = p.t[:_a] + "swi(W - 62, m, on); " + p.t[_b:]
fn('drawBookPage', ("ubx(x + 3, y + 4, w - 2, h, 5, 'rgba(13,7,9,0.5)');", ""), ("o ? '#efdfba' : '#5f434c', o ? '#cdb182' : '#432c34', o ? '#fff2cf' : '#957e6b'", "'#211925', '#1a131f', null"), ("o ? '#fff8dc' : '#927760', 0.4)", "'#6a4a5c', 0.14)"), ("pxFade(x + 1, bot - 70, w - 2, 69, '#8a6434', 0, 0.22); ubx(x + 6, y + 6, w - 12, h - 12, 4, null, null, 'rgba(110,70,30,0.35)');", ""), ("o ? '#35210f' : '#dfd1c6'", "o ? '#eadfce' : '#a5969c'"), ("o ? '#8a5a2c' : '#b39e8d'", "o ? '#e0b06a' : '#8d8290'"), (", 1, null, null, '#7a5228', 2)", ", 1, null, null, null, 2)"), ("ut(p.t, W / 2, yy, px, ink, 'c')", "ut(p.t, W / 2, yy, px, o ? '#ffeccb' : ink, 'c')"))
fn('hubEq', ("ubx(x, y, cs, cs, 7, UK_.a0, UK_.a1, UK_.gl); const p", "ubx(x, y, cs, cs, 5, '#231a29', '#1a131f', null); const p"), ("ut('YOLDAŞ', x + cs / 2, y + cs - 12, 9.5, UC.txt, 'c', true)", "ut('Yoldaş', x + cs / 2, y + cs - 13, 12, '#cfc2cc', 'c')"), ("t = TMG[k].n + ' '", "t = cas(TMG[k].n) + ' '"), ("ubx(W / 2 - w / 2, y, w, 16, 8, 'rgba(23,11,15,0.82)', null, TMG[k].c, 0.8);", ""), ("y + 4, 12, TMG[k].c, 'c')", "y + 3, 14, TMG[k].c, 'c', '#130d17')"), ("ubx(x, y - 5, 24, 21, 6, UK_.a0, UK_.a1, UK_.gl);", ""))
fn('shTrail', ("let q = y + 2;", "let q = y + 2; wall47(y - 6, 0);"))
fn('drawStoryMap', ("ubx(-4, cy - 1, W + 8, ch + 12, 0, INK); pxFill(0, cy, W, ch, [], 'rgba(64,38,47,0.80)', '#1a0e12'); kilim(cy + 1, true);", "wall47(cy, 40);"), ("ubx(9, cy + 11, ps + 2, ps + 2, 5, INK); ubx(10, cy + 12, ps, ps, 4, '#5a2a38', '#1e101c', stBeat(s) ? '#ffdc8c' : '#8a4a4a');", "ubx(10, cy + 12, ps, ps, 5, '#241a2a', '#1a131f', null);"))
fn('drawCrePage', ("ubx(bx, b, 26, s, 4, 'rgba(84,52,63,0.84)', 'rgba(50,28,35,0.86)', 'rgba(236,206,146,0.32)');", ""), ("if (i % 2 === 0) { ctx.fillStyle = 'rgba(192,157,128,0.10)'; ctx.fillRect(8, a, W - 16, Math.round(rh)); }", "rule47(a + rh, 16, W - 32);"), ("'#160b0f', null, 'rgba(236,206,146,0.32)')", "'#241b2b', null, null)"), ("ut(lab, 16, tc, 12, UC.txt)", "ut(cas(lab), 16, tc - 1, 14, UC.mut)"))
fn('star3', ("pnl(8, y, W - 16, 58, 'g');", ""))
fn('drawPetPage', ("pnl(x, a, bw, bh, 'b', it ? { line: RLN[it.r] } : null);", ""), ("ut('GÜCÜ', 22, y + 11, 12, UC.gold)", "ut('Gücü', 22, y + 10, 14, UC.gold)"), ("ut(p.k, W - 22, y + 11, 12, UC.mut, 'r')", "ut(cas(p.k), W - 22, y + 10, 14, UC.mut, 'r')"))
fn('drawEncPage', ("pnl(x, a, w, rh, t > 0 ? 'g' : 'b');", ""))
fn('drawGhPage', ("'Serbest koşuda bir kez koş, hayaletin burada belirsin.'", "'Önce bir kez serbest koş.'"), ("'Arkadaşından gelen kodu ya da bağlantıyı yapıştır.'", "'Arkadaşının kodunu yapıştır.'"), ("SAVE.ghBest ? 86 : 62", "SAVE.ghBest ? 90 : 66"))
fn('gsLootDraw', ("skn('T', (W - w) / 2 - 4, y - 5, w + 8, 30);", ""), ("const bot = H - 80,", "wall47(y - 6, 70); const bot = H - 80,"), ("if (sel) pxGlow(xx + w / 2, y + ch / 2, w * 0.58, '#ffdf9a', 0.34, ch / w * 1.1); ubx(xx, y, w, ch, 8, sel ? UK_.sel0 : pxMix(RBG[it.r][0], '#40262f', 0.7), sel ? UK_.sel1 : 'rgba(32,17,22,0.94)', sel ? '#fff0c8' : pxA(RLN[it.r], 0.85), sel ? 2.4 : 1);", "if (sel) ubx(xx, y, w, ch, 6, UK_.sel0, UK_.sel1, G47, 1.2); else if (i < 2 && G.sel !== i + 1) rule47(y + ch + 3, xx + 14, w - 28);"), ("ut('ZAFER!', W / 2, 40 - px * 0.35, px, UC.hi, 'c', true, true)", "ut('ZAFER!', W / 2, 40 - px * 0.35, px, '#ffeccb', 'c', '#130d17', true)"))
fn('chestScene', ("pnl(8, py, W - 16, ph, 'b', { cor: true, line: c });", "pxFade(0, py - 26, W, 40, WALL47, 0, 0.9); ctx.fillStyle = pxA(WALL47, 0.9); ctx.fillRect(0, py + 14, W, H - py - 14);"))
fn('fkRow', ("ctx.strokeStyle = n ? '#c08a44' : 'rgba(212,188,168,0.3)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, s, s);", ""))
fn('shWear35', ("n = q.name.split(' ')[0];", "n = cas(q.name.split(' ')[0]);"))
p.t = p.t.replace("'#1a0e12'", "'#16101b'").replace("'#180d10'", "'#16101b'")
p.rep("const navNew = (k) =>", "let navNew = (k) =>")
for f in ('v47ui.js', 'v47sayfa.js', 'v47liste.js', 'v47menu.js'): lay(p, rd(f))
p.done()
