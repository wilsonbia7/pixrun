/* ===== V33 · letters. The 5×7 pixel letters gave way to two real typefaces (both SIL OFL, art/fonts): Barlow Condensed for everything
   read, Alegreya SC for titles and big numbers. drawText keeps its contract: y = top of the capitals, scale 1 = 7 units tall.
   ASSET SLOT (letters): the four subsets embedded by mk_p104.py ===== */
const UIB = '"PxB", "Barlow Condensed", "Arial Narrow", sans-serif', UIT = '"PxT", Georgia, serif';
const TWC = new Map();
function uiFont(px, title) { return (title ? '700 ' : '600 ') + px + 'px ' + (title ? UIT : UIB); }
function uiW(str, px, title) { const k = (title ? 't' : 'b') + str; let w = TWC.get(k); if (w === undefined) { const f = ctx.font; ctx.font = uiFont(100, title); w = ctx.measureText(str).width / 100; ctx.font = f; if (TWC.size > 3000) TWC.clear(); TWC.set(k, w); } return w * px; }
// scale 1: 10 px body letters (capitals 7 tall); from scale 2 on the title face, never wider than the old letters were
function txPx(str, scale) { const t = scale >= 2; let px = (t ? 10.6 : 10) * scale; const m = str.length * 6 * scale; const w = uiW(str, px, t); if (w > m) px *= m / w; return px; }
if (typeof document !== 'undefined' && document.fonts) { for (const f of ['600 20px "PxB"', '700 20px "PxT"']) document.fonts.load(f, 'AĞİŞ').then(() => TWC.clear()).catch(() => {}); }
// any size, anywhere. al: l c r; o outline colour
function ut(str, x, y, px, col, al, o, title, g) {
  g = g || ctx; g.font = uiFont(px, title); g.textAlign = al === 'c' ? 'center' : al === 'r' ? 'right' : 'left'; g.textBaseline = 'alphabetic'; const b = y + px * 0.7;
  if (o) { g.lineJoin = 'round'; g.strokeStyle = o === true ? 'rgba(12,8,18,0.9)' : o; g.lineWidth = Math.max(1.6, px * 0.2); g.strokeText(str, x, b); } g.fillStyle = col || '#f4ead0'; g.fillText(str, x, b);
}
