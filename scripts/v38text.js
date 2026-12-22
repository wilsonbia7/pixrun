/* ===== V38 · letters on a grid. Every font pixel is a whole number of screen pixels and stands on a whole one, so nothing is ever blurred.
   px picks the face as before (over 19: Press Start 2P, the arcade's own; below: Jersey 10) and the nearest whole step of its size.
   Each part below takes the place of the page's function of that name (scripts/mk_p132.py). */
// @ufc
// [family, size in units, spacing, height of a capital (part of the size), foot under the capital (part of the size), one font pixel in units]
const ufc = (str, px) => { const K = cvs.width / W || 3; if (px > 19) { const n = Math.max(1, Math.round(px * K * 0.078)); return [UFT, n * 8 / K, 0, 0.875, 0.125, n / K]; } const n = Math.max(1, Math.ceil(K * 0.66), Math.round(px * K * 0.0735)); return [UFB, n * 56 / 3 / K, 0, 15 / 28, 0, n / K]; };
// @uiW
function uiW(str, px) {
  str = String(str); if (!str) return 0; if (px > 19 && UFLOW.test(str)) str = UPT(str); const f = ufc(str, px), k = (px > 19 ? 'T' : 'B') + str; let w = UFWC.get(k);
  if (w === undefined) { const o = ctx.font; if (UFLS) ctx.letterSpacing = '0px'; ctx.font = '280px ' + f[0]; w = ctx.measureText(str).width / 280; ctx.font = o; if (UFWC.size > 4000) UFWC.clear(); UFWC.set(k, w); } return w * f[1] - f[5];
}
// @ut
function ut(str, x, y, px, col, al, o, title, g) {
  g = g || ctx; str = String(str); if (!str) return; if (px > 19 && UFLOW.test(str)) str = UPT(str); const f = ufc(str, px), s = f[1], q = f[5], c = col || UC.txt, K = g === ctx ? cvs.width / W : 0, w = al === 'c' || al === 'r' ? uiW(str, px) : 0; if (w) x -= al === 'c' ? w / 2 : w; let b = y + px * 0.35 + f[3] * s / 2;
  if (K) { x = Math.round(x * K) / K; b = Math.round(b * K) / K; } const B = b + f[4] * s; g.font = s + 'px ' + f[0]; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (o) { g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = o === true || o[0] === 'r' ? '#1a0c1c' : o; g.lineWidth = q * 2; g.strokeText(str, x, B); if (px > 19) g.strokeText(str, x, B + q); }
  if (title && px > 19 && g === ctx) { const h = f[3] * s, z = ctx.createLinearGradient(0, b - h, 0, b), a = pxMix(c, '#ffffff', 0.55), m = pxMix(c, '#ffb050', 0.22), d = pxMix(c, '#c85a1c', 0.5); z.addColorStop(0, a); z.addColorStop(0.42, a); z.addColorStop(0.43, m); z.addColorStop(0.71, m); z.addColorStop(0.72, d); z.addColorStop(1, d); if (!o) { g.fillStyle = 'rgba(26,12,28,0.85)'; g.fillText(str, x, B + q); } g.fillStyle = z; } else g.fillStyle = c;
  g.fillText(str, x, B);
}
// @pst
const pst = (px) => { const a = ufc('a', px); return px > 19 ? a[1] * 1.45 : a[5] * 14; };   // from line to line
// @pxBig
function pxBig(g, str, x, y, px, cols, rot, al) {   // x, y: the middle, device pixels; px: letter size in units
  const k = fxc.width / W, n = Math.max(1, Math.round(px * k * 0.074)), s = n * 8, c = Array.isArray(cols) ? cols[1] : cols; g.save(); g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot); g.font = s + 'px ' + UFT; if (UFLS) g.letterSpacing = '0px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = g.measureText(str).width - n, X = al === 'l' ? 0 : -Math.round(w / 2), b = Math.round(3.5 * n), B = b + n; g.lineJoin = 'miter'; g.miterLimit = 3;
  g.strokeStyle = '#1a0a18'; g.lineWidth = n * 2.4; g.strokeText(str, X, B); g.strokeText(str, X, B + n * 1.2); const z = g.createLinearGradient(0, b - 7 * n, 0, b), hi = pxMix(c, '#ffffff', 0.7), lo = pxMix(c, '#7a2410', 0.34); z.addColorStop(0, hi); z.addColorStop(0.42, hi); z.addColorStop(0.43, c); z.addColorStop(0.71, c); z.addColorStop(0.72, lo); z.addColorStop(1, lo); g.fillStyle = z; g.fillText(str, X, B); g.restore();
}
