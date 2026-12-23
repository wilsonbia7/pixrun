# V39: small page faults: a plate behind the power on the bag page, tall screens filled, the friends of the road on the KÜNYE page
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p152')
p.rep("if (eq) { hubEq(82); powD(W / 2, 84, 16, 'c'); }", "if (eq) { hubEq(82); pnl(W / 2 - 46, 80, 92, 25, 'b'); powD(W / 2, 84, 16, 'c'); }")
p.rep("need = 3 * (rh + 6) + 24 + cs + 12 + 62, sh = clamp(H - 40 - need, 100, 360);", "fr = H - 40 - (3 * (rh + 6) + 98 + cs) >= 200 ? 96 : 0, need = 3 * (rh + 6) + 24 + cs + 12 + 62 + fr, sh = clamp(H - 40 - need, 100, 460);")
p.rep("((W - 16) / 7 - cs) / 2, y, cs, { g: SLG[s.k] }); });\n", "((W - 16) / 7 - cs) / 2, y, cs, { g: SLG[s.k] }); }); if (fr) fkRow(y + cs + 11);\n")
p.rep("sh = clamp(gy - 40 - gh - h - 14, 128, 340);\n  pbg('oba', 'pt')", "sh = clamp(gy - 40 - gh - h - 14, 128, 460);\n  pbg('oba', 'pt')")
p.rep("ut(upc(GSTN[r[0]]), cx + (sub ? 10 : 0), cy, 11.5, sub ? '#e1d2c6' : UC.txt); const v = '+' + pctS(r[0], r[1]);", "const v = '+' + pctS(r[0], r[1]); utf(W < 350 && r[0] === 'stg' ? 'SERSEM' : upc(GSTN[r[0]]), cx + (sub ? 10 : 0), cy, c2 - 30 - (sub ? 10 : 0) - (C && !sub ? 11 : 0) - uiW(v, 12), 11.5, sub ? '#e1d2c6' : UC.txt);")
p.rep("ubt('KAHRAMANI DÜZENLE', 8, by, bw", "ubt(W < 350 ? 'DÜZENLE' : 'KAHRAMANI DÜZENLE', 8, by, bw")
p.add("""// the friends of the road: who has been met, and how many times
function fkRow(y) {
  usec('YOL DOSTLARI', 12, y, W - 24); y += 16; const K = 'aocdeg', cw = (W - 16) / 6, s = Math.min(48, cw - 8); for (let i = 0; i < 6; i++) { const k = K[i], n = fkN(k), x = 8 + i * cw + (cw - s) / 2, im = FKH[k]; ctx.fillStyle = '#2a1420'; ctx.fillRect(x, y, s, s); ctx.globalAlpha = n ? 1 : 0.22; if (im && im.complete && im.naturalWidth) bimg(im, x, y, s, s); ctx.globalAlpha = 1; ctx.strokeStyle = n ? '#c08a44' : 'rgba(212,188,168,0.3)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, s, s); utf(n ? FKW[k].n : '?', x + s / 2, y + s + 4, cw - 2, 12.5, n ? FKW[k].c : UC.mut, 'c'); if (n > 1) ut('×' + n, x + s - 3, y + s - 14, 12.5, '#fff4da', 'r', true); }
}
""")
p.done()
