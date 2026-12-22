/* ===== V36 · letters. The world stays on its pixel grid; words, plates and icons are drawn at the screen's own resolution over it.
   Two families (art/uifont.py, OFL): Cinzel for names and titles (always capitals), Commissioner for everything read. The size alone picks the face:
   from 20 units up the title face, below it the text face, in capitals a heavier cut with open spacing. y is the top of the line as before.
   ASSET SLOT (letters): UIFD in v36font.js, ufc() sizes and spacing ===== */
const INK = '#070a16', UFT = '"PxT", Georgia, serif', UFB = '"PxB", system-ui, sans-serif', UFS = '"PxS", system-ui, sans-serif', UFWC = new Map(), UFLOW = /[a-zçğıöşüâîûé]/;
const UFLS = typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype;
// [family, size, spacing in em, height of a capital]
const ufc = (str, px) => (px > 19 ? [UFT, px * 0.9, 0.02, 0.7] : UFLOW.test(str) ? [UFB, px * (px < 14 ? 0.98 : 0.95), 0.004, 0.713] : [UFS, px * (px < 14 ? 0.9 : 0.92), /[A-ZÇĞİÖŞÜÂÎÛ]/.test(str) ? 0.045 : 0.01, 0.713]);
const UPTC = new Map(), UPT = (s) => { let q = UPTC.get(s); if (!q) { if (UPTC.size > 300) UPTC.clear(); UPTC.set(s, q = s.toLocaleUpperCase('tr-TR')); } return q; };
function uiFont(px, title) { return px + 'px ' + (title ? UFT : UFB); }
function uiW(str, px) {
  str = String(str); if (!str) return 0; if (px > 19 && UFLOW.test(str)) str = UPT(str); const [f, s, l] = ufc(str, px), k = f[3] + str; let w = UFWC.get(k);
  if (w === undefined) { const o = ctx.font; if (UFLS) ctx.letterSpacing = '0px'; ctx.font = '100px ' + f; w = ctx.measureText(str).width / 100; ctx.font = o; if (UFWC.size > 4000) UFWC.clear(); UFWC.set(k, w); } return (w + (UFLS ? l * (str.length - 1) : 0)) * s;
}
if (typeof document !== 'undefined' && document.fonts) for (const f of ['PxT', 'PxB', 'PxS']) document.fonts.load('20px "' + f + '"', 'AĞİŞığ1').then(() => UFWC.clear()).catch(() => {});
function ut(str, x, y, px, col, al, o, title, g) {
  g = g || ctx; str = String(str); if (!str) return; if (px > 19 && UFLOW.test(str)) str = UPT(str); const [f, s, l, cap] = ufc(str, px), b = y + px * 0.35 + cap * s / 2, c = col || UC.txt; g.font = s + 'px ' + f; if (UFLS) g.letterSpacing = (l * s).toFixed(2) + 'px'; g.textBaseline = 'alphabetic'; g.textAlign = al === 'c' ? 'center' : al === 'r' ? 'right' : 'left'; if (UFLS && al) x += al === 'c' ? l * s / 2 : l * s;
  if (o) { g.lineJoin = 'round'; g.strokeStyle = o === true || o[0] === 'r' ? 'rgba(7,10,22,0.62)' : o; g.lineWidth = Math.max(2, s * 0.17); g.strokeText(str, x, b); }
  if (title && px > 19 && g === ctx) { const q = ctx.createLinearGradient(0, b - s * 0.7, 0, b + s * 0.06); q.addColorStop(0, pxMix(c, '#ffffff', 0.5)); q.addColorStop(0.5, c); q.addColorStop(1, pxMix(c, '#7a4a1c', 0.3)); g.fillStyle = q; } else g.fillStyle = c;
  g.fillText(str, x, b); if (UFLS) g.letterSpacing = '0px';
}
// the largest letters that fit the room (never under 10); what still does not fit ends in dots
function fitPx(str, px, w) { str = String(str); const a = uiW(str, px); if (a <= w) return px; let q = Math.max(px > 19.5 ? 14 : 10.5, Math.floor(px * w / a * 2) / 2); while (q > 10 && uiW(str, q) > w) q -= 0.5; return q; }
function cutPx(str, px, w) { str = String(str); if (uiW(str, px) <= w) return str; let n = str.length; while (n > 1 && uiW(str.slice(0, n) + '…', px) > w) n--; return str.slice(0, n).replace(/[ ,:;.·]+$/, '') + '…'; }
function utf(str, x, y, w, px, col, al, o, title) { const q = fitPx(str, px, w); ut(cutPx(str, q, w), x, y + (px - q) * 0.35, q, col, al, o, title); return q; }
const pst = (px) => (px < 14 ? 14 : px < 19.8 ? 18.5 : px * 1.15);   // from line to line
function wrp(tx, px, w) { const L = []; let l = ''; for (const q of String(tx).split(' ')) { const t = l ? l + ' ' + q : q; if (uiW(t, px) > w && l) { L.push(l); l = q; } else l = t; } if (l) L.push(l); return L; }
function ulines(tx, x, y, w, px, c, n, al) { const L = wrp(tx, px, w), m = n || 9, st = pst(px); if (L.length > m) L[m - 1] = cutPx(L.slice(m - 1).join(' '), px, w); L.slice(0, m).forEach((s, i) => ut(s, x, y + i * st, px, c, al)); return Math.min(L.length, m) * st; }
// ---- the older pages ask by scale (1 = capitals 7 units tall)
const pxS = (scale) => (scale < 1.3 ? 12 : scale < 1.8 ? 16 : scale < 2.6 ? 22 : scale < 3.6 ? 30 : scale < 5 ? 44 : 60);
function textW(str, scale) { return uiW(str, pxS(scale || 1)); }
function fitTxt(s, room) { return cutPx(s, 12, room); }
const UITN = { 0: '#f3eee2', 1: '#e4e2de', 2: '#c6cad8', 3: '#a6aec8', 4: '#98a2c0', 5: '#6e7898', 6: '#3a4260', 7: '#ffffff', 8: '#070a16', 9: '#ffd894', 10: '#f0a860', 11: '#9fd4e4' };
function utn(t, g) { return (g === ctx && UITN[t]) || TONES[t]; }
function drawTextRaw(g, str, x, y, tone, scale) { ut(str, x, y + 3.5 * scale - pxS(scale) * 0.35, pxS(scale), utn(tone, g), 'l', false, false, g); }
function drawText(str, x, y, tone = 5, scale = 1, align = 'left', outline = -1, g = ctx) {
  str = String(str); const px = pxS(scale); ut(str, x, y + 3.5 * scale - px * 0.35, px, utn(tone, g), align === 'center' ? 'c' : align === 'right' ? 'r' : 'l', outline >= 0 ? (outline === 8 ? true : utn(outline, g)) : false, scale >= 2, g); return uiW(str, px);
}
// ---- big words over the scene, on the fine canvas
function pxBig(g, str, x, y, px, cols, rot, al) {   // x, y: the middle, device pixels; px: letter size in units
  const k = fxc.width / W, s = px * k * 0.86, c = Array.isArray(cols) ? cols[1] : cols; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = s + 'px ' + UFT; if (UFLS) g.letterSpacing = (s * 0.04).toFixed(1) + 'px'; g.textAlign = al === 'l' ? 'left' : 'center'; g.textBaseline = 'alphabetic'; const b = s * 0.33; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(6,8,20,0.30)'; g.lineWidth = s * 0.34; g.strokeText(str, 0, b + s * 0.03); g.strokeStyle = 'rgba(6,8,20,0.78)'; g.lineWidth = s * 0.15; g.strokeText(str, 0, b); const q = g.createLinearGradient(0, b - s * 0.7, 0, b + s * 0.05); q.addColorStop(0, pxMix(c, '#ffffff', 0.72)); q.addColorStop(0.55, c); q.addColorStop(1, pxMix(c, '#5a2a10', 0.28)); g.fillStyle = q; g.fillText(str, 0, b); if (UFLS) g.letterSpacing = '0px'; g.restore();
}
function fxText(str, x, y, px, alpha, cols, rot) { if (alpha <= 0) return; const k = fxc.width / W, g = fxg; g.save(); g.globalAlpha = alpha; pxBig(g, String(str), x * k, y * k, px, cols[1], rot); g.restore(); }
