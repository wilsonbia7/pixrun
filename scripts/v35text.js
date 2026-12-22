/* ===== V35 · letters on the art-pixel grid. Four bitmap faces (PXFD, baked by art/pxfont.py) at whole multiples: capitals 7, 10, 15, 20,
   30, 40 units tall. ut / drawText / fxText keep their contracts; a letter never lands between two pixels.
   ASSET SLOT (letters): PXFD, pxFace the size steps ===== */
const PXFC = {}, PXTC = new Map(), PXSUB = { '−': '-', '›': '>', '‹': '<', '•': '·', '“': '"', '”': '"', '‘': "'", '’': "'", '≈': '~', '∞': '8', '≤': '<', '≥': '>', '▶': '▸', '–': '-', '—': '-' };
PXFD.f7.g['✦'] = [8, 0, 7, 7, 0]; PXFD.f7.g['✦'].b = '0001000000100000111001111111001110000010000001000';
function pxF(k) {
  let F = PXFC[k]; if (F) return F; const D = PXFD[k]; F = PXFC[k] = { k, cap: D.cap, sp: D.sp, g: new Map() }; let asc = 0, desc = 0; const L = [];
  for (const ch in D.g) { const q = D.g[ch], w = q[3], b = q.b || BigInt('0x' + q[4]).toString(2).slice(1), h = b.length / w; asc = Math.max(asc, q[2]); desc = Math.max(desc, h - q[2]); L.push([ch, q, w, h, b]); }
  const rh = asc + desc + 2, aw = 512; let x = 0, y = 0; for (const e of L) { if (x + e[2] + 2 > aw) { x = 0; y += rh; } e.push(x, y); x += e[2] + 2; }
  F.asc = asc + 1; F.rh = rh; F.h = y + rh; const mk = () => { const c = document.createElement('canvas'); c.width = aw; c.height = F.h; return c; }; F.m = mk(); F.o = mk(); const g1 = F.m.getContext('2d'), g2 = F.o.getContext('2d'), I1 = g1.createImageData(aw, F.h), I2 = g2.createImageData(aw, F.h), S = (I, X, Y) => { const i = (Y * aw + X) * 4; I.data[i] = I.data[i + 1] = I.data[i + 2] = I.data[i + 3] = 255; };
  for (const [ch, q, w, h, b, X, Y] of L) { const oy = Y + F.asc - q[2]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (b[j * w + i] === '1') { S(I1, X + 1 + i, oy + j); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) S(I2, X + 1 + i + u, oy + j + v); } F.g.set(ch, [q[0], q[1], X, Y, w + 2]); }
  g1.putImageData(I1, 0, 0); g2.putImageData(I2, 0, 0); return F;
}
// a face's sheet in one colour. out: the ink around the letters; band: lit from above, for titles
function pxTint(F, col, out, band) {
  const k = F.k + (out ? 'o' : 'm') + (band ? 'b' : '') + col; let c = PXTC.get(k); if (c) { PXTC.delete(k); PXTC.set(k, c); return c; }
  c = document.createElement('canvas'); c.width = 512; c.height = F.h; const g = c.getContext('2d'); g.drawImage(out ? F.o : F.m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 512, F.h);
  if (band) { g.globalCompositeOperation = 'source-atop'; const a = Math.round(F.cap * 0.4), b = Math.max(1, Math.round(F.cap * 0.27)); for (let y = 0; y < F.h; y += F.rh) { g.fillStyle = 'rgba(255,255,255,0.38)'; g.fillRect(0, y, 512, F.asc - F.cap + a); g.fillStyle = 'rgba(70,10,50,0.26)'; g.fillRect(0, y + F.asc - b, 512, F.rh - F.asc + b); } }
  PXTC.set(k, c); if (PXTC.size > 90) PXTC.delete(PXTC.keys().next().value); return c;
}
const pxFace = (e) => (e < 13.6 ? ['f7', 1] : e < 19.8 ? ['f10', 1] : e < 26.5 ? ['f14', 1] : e < 37 ? ['f19', 1] : e < 52 ? ['f14', 2] : e < 66 ? ['f19', 2] : ['f19', 3]);
// [the face that holds it, its glyph, enlargement]
const PXGC = new Map();
function pxG(F, ch) {
  const k = F.k + ch; let q = PXGC.get(k); if (q) return q; let g = F.g.get(ch), f = F, m = 1; if (!g) { const s = PXSUB[ch]; if (s) g = F.g.get(s); } if (!g) { const f7 = pxF('f7'); g = f7.g.get(ch) || f7.g.get(PXSUB[ch]); if (g) { f = f7; m = F.k === 'f19' ? 3 : F.k === 'f14' ? 2 : 1; } } if (!g) { const s = ch.normalize('NFD')[0]; g = F.g.get(s) || F.g.get(s.toUpperCase()); }
  if (!g) g = F.g.get('?'); q = [f, g, m]; PXGC.set(k, q); return q;
}
function pxW(F, str) { let w = 0, l = 0; for (const ch of str) { if (ch === ' ') { w += F.sp; l = 0; continue; } const [f, g, m] = pxG(F, ch); w += g[0] * m; l = 1; } return Math.max(0, w - (l ? 1 : 0)); }
function pxRun(g, F, m, str, X, Y, col, out, band) {   // whole device pixels, no transform
  let last = null, at = null; for (const ch of str) { if (ch === ' ') { X += F.sp * m; continue; } const [f, q, k] = pxG(F, ch), n = k * m; if (f !== last) { at = pxTint(f, col, out, band); last = f; } g.drawImage(at, q[2], q[3], q[4], f.rh, X + (q[1] - 1) * n, Y - f.asc * n, q[4] * n, f.rh * n); X += q[0] * n; }
}
const INK = '#0b0814';
function uiFont(px, title) { return (title ? '700 ' : '600 ') + px + 'px ' + (title ? UIT : UIB); }
function uiW(str, px) { const [k, m] = pxFace(px); return pxW(pxF(k), String(str)) * m; }
function ut(str, x, y, px, col, al, o, title, g) {
  g = g || ctx; str = String(str); if (!str) return; const M = g.getTransform(), e = px * M.a, [k, m] = pxFace(e), F = pxF(k), w = pxW(F, str) * m; let X = M.a * x + M.e, Y = M.d * y + M.f + e * 0.35 + F.cap * m / 2; X = Math.round(al === 'c' ? X - w / 2 : al === 'r' ? X - w : X); Y = Math.round(Y);
  const sm = g.imageSmoothingEnabled; if (sm) g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0);
  if (o) pxRun(g, F, m, str, X, Y, o === true || o[0] === 'r' ? INK : o, true); pxRun(g, F, m, str, X, Y, col || '#f4e8cf', false, title && F.cap * m > 9); g.setTransform(M); if (sm) g.imageSmoothingEnabled = true;
}
// the largest letters that fit the room; what never fits ends in dots
const PXSTEP = [60, 44, 30, 22, 16, 12];
function fitPx(str, px, w) { str = String(str); if (uiW(str, px) <= w) return px; for (const q of PXSTEP) if (q < px && uiW(str, q) <= w) return q; return 12; }
function cutPx(str, px, w) { str = String(str); if (uiW(str, px) <= w) return str; let n = str.length; while (n > 1 && uiW(str.slice(0, n) + '...', px) > w) n--; return str.slice(0, n).replace(/[ ,:;.·]+$/, '') + '...'; }
function utf(str, x, y, w, px, col, al, o, title) { const q = fitPx(str, px, w); ut(cutPx(str, q, w), x, y + (px - q) * 0.35, q, col, al, o, title); return q; }
const pxS = (scale) => (scale < 1.3 ? 12 : scale < 1.8 ? 16 : scale < 2.6 ? 22 : scale < 3.6 ? 30 : scale < 5 ? 44 : 60);
function textW(str, scale) { return uiW(str, pxS(scale || 1)); }
function fitTxt(s, room) { return cutPx(s, 12, room); }
// the old tones, in the new light
const UITN = { 0: '#f4e8cf', 1: '#e6d8c4', 2: '#cbbcb4', 3: '#a99cab', 4: '#9c8fa6', 5: '#6d6178', 6: '#3a3048', 7: '#fff8ea', 8: '#0b0814', 9: '#ffcf78', 10: '#f29a3e', 11: '#9fdcd8' };
function utn(t, g) { return (g === ctx && UITN[t]) || TONES[t]; }
function drawTextRaw(g, str, x, y, tone, scale) { ut(str, x, y + 3.5 * scale - pxS(scale) * 0.35, pxS(scale), utn(tone, g), 'l', false, false, g); }
function drawText(str, x, y, tone = 5, scale = 1, align = 'left', outline = -1, g = ctx) {
  str = String(str); const px = pxS(scale); ut(str, x, y + 3.5 * scale - px * 0.35, px, utn(tone, g), align === 'center' ? 'c' : align === 'right' ? 'r' : 'l', outline >= 0 ? (outline === 8 ? true : utn(outline, g)) : false, scale >= 2, g); return uiW(str, px);
}
// big words over the scene, on the fine canvas: the same letters, one art pixel = SCALE device pixels, grown in whole device steps
function pxBig(g, str, x, y, px, cols, rot, al) {   // x, y: the middle, device pixels; px: letter size in units
  const k = fxc.width / W, e = px, [f] = pxFace(Math.min(36, e)), F = pxF(f), m = Math.max(1, Math.round(k * e / (F.cap / 0.7))), w = pxW(F, str) * m; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot); const X = Math.round(al === 'l' ? 0 : -w / 2), Y = Math.round(F.cap * m / 2);
  pxRun(g, F, m, str, X + m, Y + m, INK, true); pxRun(g, F, m, str, X, Y, INK, true); pxRun(g, F, m, str, X, Y, cols, false, true); g.restore();
}
function fxText(str, x, y, px, alpha, cols, rot) { if (alpha <= 0) return; const k = fxc.width / W, g = fxg; g.save(); g.globalAlpha = alpha; pxBig(g, String(str), x * k, y * k, px, cols[1], rot); g.restore(); }
