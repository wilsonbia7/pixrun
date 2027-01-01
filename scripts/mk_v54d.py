"""V54-4 · progress: fast at first, then slower; a run is paid for its own metres; the end of a stop shows what he brought home and what makes him stronger now"""
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v38lib import Page; from v43lib import lay
p = Page('v54d'); H = os.path.dirname(os.path.abspath(__file__))
p.rep("need = 14 + (won ? 58 : 76) + (stpOn() ? 66 : 0) + L.length * 27 + 16 + (won && STP.newStars ? 22 : 0) +", "gn = won && sub && GN.k, need = 14 + (won ? 58 : 76) + (stpOn() ? 66 : 0) + (gn ? 66 + 30 + 71 + (H > 700 ? 51 : 0) : L.length * 27 + 16) + (won && STP.newStars && !gn ? 22 : 0) +")
p.rep("['Bitir', 'Tamga', 'Hasarsız']); y = numPl(y, L); if (won && STP.newStars) {", "['Bitir', sub ? 'Tamga ' + STP.got.filter(Boolean).length + '/3' : 'Tamga', 'Hasarsız']); if (gn) { y = gnTiles(y, 60); y = gnXp(y) + 4; if (H - 114 - y > 70) gnGoals(y, H - 118 - y, 3); } else y = numPl(y, L); if (won && STP.newStars && !gn) {")
p.rep("L = [{ c: '#ffe2a4', v: coinsRun, n: 'altın',", "L = [{ c: '#ffe2a4', v: coinsRun + (STATE === 'over' && stpOn() && STORY.won ? STP.starGold || 0 : 0), n: 'altın',")
# the start page's old one-dot stand-ins raced the real pictures; when those came out of the browser's memory first, a stand-in lay on top and the camp was black
p.rep("for (const k in CLFP) { HOME.n++; homeTexOf(CLFP[k][2], (t) => { HOME.T[k] = t; HOME.ok++;", "for (const k in CLFP) { if (MN50.sz[k]) continue; homeTexOf(CLFP[k][2], (t) => { HOME.T[k] = t;")
lay(p, io.open(os.path.join(H, 'v54gelisim.js'), encoding='utf-8').read())
p.done()
