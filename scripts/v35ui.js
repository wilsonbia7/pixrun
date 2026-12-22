/* ===== V35 · the interface's bricks, all on the art-pixel grid (one canvas pixel = one art pixel = SCALE device pixels).
   Night-plum leather, bronze edges, gold light, ink around everything. No soft corner, no blurred shadow: steps, bands and dither.
   pxC/pxMix colours · ubx box · pnl framed plate · pxFade/pxGlow dithered light · pxIcon drawings cut to pixels · pxPic pictures cut to pixels
   ASSET SLOT (interface): UC, RBG/RLN, PXB hand bitmaps, UBT buttons ===== */
const PXCC = new Map(), PXMC = new Map();
function pxC(c) { let q = PXCC.get(c); if (q) return q; if (c[0] === '#') { const h = c.length < 6 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1); q = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); q.push(h.length > 6 ? parseInt(h.substr(6, 2), 16) / 255 : 1); } else { q = c.slice(c.indexOf('(') + 1).split(',').map(parseFloat); if (q.length < 4) q.push(1); } if (PXCC.size > 900) PXCC.clear(); PXCC.set(c, q); return q; }
function pxMix(a, b, t) { const k = a + b + t; let s = PXMC.get(k); if (s) return s; const p = pxC(a), q = pxC(b), m = (i) => p[i] + (q[i] - p[i]) * t, al = m(3); s = al > 0.995 ? 'rgb(' + Math.round(m(0)) + ',' + Math.round(m(1)) + ',' + Math.round(m(2)) + ')' : 'rgba(' + Math.round(m(0)) + ',' + Math.round(m(1)) + ',' + Math.round(m(2)) + ',' + al.toFixed(3) + ')'; if (PXMC.size > 1500) PXMC.clear(); PXMC.set(k, s); return s; }
const PXIN = [[], [1], [2, 1], [3, 1, 1]], pxIns = (r, w, h) => (r < 1.5 || w < 3 || h < 3 ? PXIN[0] : r < 4.5 || w < 8 || h < 8 ? PXIN[1] : r < 9.5 || h < 14 ? PXIN[2] : PXIN[3]);
function pxRing(x, y, w, h, q, c) {
  const n = q.length, g = ctx; g.fillStyle = c; if (!n) { g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y + 1, 1, h - 2); g.fillRect(x + w - 1, y + 1, 1, h - 2); return; }
  g.fillRect(x + q[0], y, w - 2 * q[0], 1); g.fillRect(x + q[0], y + h - 1, w - 2 * q[0], 1); for (let i = 1; i < n; i++) { const a = q[i], l = Math.max(1, q[i - 1] - a); g.fillRect(x + a, y + i, l, 1); g.fillRect(x + w - a - l, y + i, l, 1); g.fillRect(x + a, y + h - 1 - i, l, 1); g.fillRect(x + w - a - l, y + h - 1 - i, l, 1); } g.fillRect(x, y + n, 1, h - 2 * n); g.fillRect(x + w - 1, y + n, 1, h - 2 * n);
}
function pxFill(x, y, w, h, q, a, b) {
  const g = ctx, n = q.length, N = b && b !== a ? clamp(Math.round(h / 8), 2, 6) : 1; for (let i = 0; i < N; i++) { const ya = Math.round(h * i / N), yb = Math.round(h * (i + 1) / N); g.fillStyle = N > 1 ? pxMix(a, b, i / (N - 1)) : a; let p = Math.max(ya, n), e = Math.min(yb, h - n); if (e > p) g.fillRect(x, y + p, w, e - p); for (let j = ya; j < yb; j++) { const k = j < n ? q[j] : j >= h - n ? q[h - 1 - j] : 0; if (k) g.fillRect(x + k, y + j, w - 2 * k, 1); } }
}
function ubx(x, y, w, h, r, a, b, line, lw) {
  if (!(w > 0) || !(h > 0)) return; const x1 = Math.round(x + w), y1 = Math.round(y + h); x = Math.round(x); y = Math.round(y); w = x1 - x; h = y1 - y; if (w < 1 || h < 1) return; const q = pxIns(r, w, h);
  if (a && a !== 'rgba(0,0,0,0)') pxFill(x, y, w, h, q, a, b); if (line && w > 2 && h > 2) { pxRing(x, y, w, h, q, line); if (lw > 1.9 && w > 6 && h > 6) pxRing(x + 1, y + 1, w - 2, h - 2, q, line); }
}
// ---- light that falls off in dither: a fade over a height, a round glow
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], PXFD_ = new Map();
function pxLvl(a, x, y, n) { const v = a * n + (BAY4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; return clamp(Math.round(v), 0, n) / n; }
function pxCv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
function pxKeep(M, k, c, n) { M.set(k, c); if (M.size > n) M.delete(M.keys().next().value); return c; }
function pxFade(x, y, w, h, col, a0, a1, mid) {   // alpha a0 at the top, a1 at the foot
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 1 || h < 1) return; const k = 'f' + h + col + a0 + '|' + a1 + '|' + (mid || ''); let c = PXFD_.get(k);
  if (!c) { c = pxCv(8, h); const g = c.getContext('2d'), I = g.createImageData(8, h), q = pxC(col); for (let j = 0; j < h; j++) { let u = h > 1 ? j / (h - 1) : 0; if (mid) u = Math.pow(u, mid); const a = lerp(a0, a1, u); for (let i = 0; i < 8; i++) { const o = (j * 8 + i) * 4; I.data[o] = q[0]; I.data[o + 1] = q[1]; I.data[o + 2] = q[2]; I.data[o + 3] = Math.round(255 * pxLvl(a, i, j, 10)); } } g.putImageData(I, 0, 0); pxKeep(PXFD_, k, c, 80); }
  const p = c.__p || (c.__p = ctx.createPattern(c, 'repeat')); ctx.save(); ctx.translate(x, y); ctx.fillStyle = p; ctx.fillRect(0, 0, w, h); ctx.restore();
}
function pxGlow(x, y, r, col, a, sy) {
  r = Math.max(2, Math.round(r)); const ry = Math.max(2, Math.round(r * (sy || 1))), k = 'g' + r + '|' + ry + col; let c = PXFD_.get(k);
  if (!c) { c = pxCv(r * 2, ry * 2); const g = c.getContext('2d'), I = g.createImageData(r * 2, ry * 2), q = pxC(col); for (let j = 0; j < ry * 2; j++) for (let i = 0; i < r * 2; i++) { const d = Math.hypot((i + 0.5 - r) / r, (j + 0.5 - ry) / ry), v = d < 1 ? Math.pow(1 - d, 1.5) : 0, o = (j * r * 2 + i) * 4; I.data[o] = q[0]; I.data[o + 1] = q[1]; I.data[o + 2] = q[2]; I.data[o + 3] = Math.round(255 * pxLvl(v, i, j, 9)); } g.putImageData(I, 0, 0); pxKeep(PXFD_, k, c, 80); }
  const o = ctx.globalAlpha; ctx.globalAlpha = o * a; ctx.drawImage(c, Math.round(x) - r, Math.round(y) - ry); ctx.globalAlpha = o;
}
// ---- drawings (paths in a −1..1 box) cut to pixels: three tones and an ink edge
const PXIC = new Map();
function pxCut(paint, D) { const S = 5, c = pxCv(D * S, D * S), g = c.getContext('2d', { willReadFrequently: true }); g.translate(D * S / 2, D * S / 2); g.scale(D * S / 2, D * S / 2); g.fillStyle = g.strokeStyle = '#fff'; paint(g); const d = g.getImageData(0, 0, D * S, D * S).data, m = new Uint8Array(D * D); for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { let a = 0; for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) a += d[(((j * S + v) * D * S) + i * S + u) * 4 + 3]; m[j * D + i] = a > 255 * S * S * 0.44 ? 1 : 0; } return m; }
function pxTone(m, w, h, c, ink) {   // a mask → light on the upper left edge, shade on the lower right
  const o = pxCv(w + 2, h + 2), g = o.getContext('2d'), I = g.createImageData(w + 2, h + 2), at = (i, j) => (i >= 0 && j >= 0 && i < w && j < h ? m[j * w + i] : 0), A = pxC(c), L = pxC(pxMix(c, '#fff8e0', 0.45)), D = pxC(pxMix(c, '#2a0c2c', 0.38)), K = pxC(INK);
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const p = ((j + 1) * (w + 2) + i + 1) * 4; let q = null, al = A[3]; if (at(i, j)) { const u = !at(i, j - 1) || !at(i - 1, j), d = !at(i, j + 1) || !at(i + 1, j); q = u && !d ? L : d && !u ? D : A; } else if (ink && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1) || at(i - 1, j - 1) || at(i + 1, j - 1) || at(i - 1, j + 1) || at(i + 1, j + 1))) { q = K; al = 1; } if (q) { I.data[p] = q[0]; I.data[p + 1] = q[1]; I.data[p + 2] = q[2]; I.data[p + 3] = Math.round(255 * al); } }
  g.putImageData(I, 0, 0); return o;
}
function pxIcon(key, paint, x, y, r, c, ink) { const D = Math.max(5, Math.round(r * 2)), k = key + '|' + D + c + (ink ? 1 : 0); let q = PXIC.get(k); if (!q) q = pxKeep(PXIC, k, pxTone(pxCut(paint, D), D, D, c, ink), 500); ctx.drawImage(q, Math.round(x - D / 2) - 1, Math.round(y - D / 2) - 1); }
function uic(k, x, y, r, c, sh) { const f = UII[k] || SKI[k]; if (f) pxIcon('u' + k, (g) => { g.beginPath(); f(g); g.fill('evenodd'); }, x, y, r, c, sh !== false); }
function skIcon(id, x, y, r, c, sh) { pxIcon('s' + id, (g) => { g.beginPath(); SKI[id](g); g.fill('evenodd'); }, x, y, r, c, sh !== false); }
function tamD(k, x, y, r, c, w) { pxIcon('t' + k + (w || ''), (g) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(w || 0.24, 1.1 / r); g.scale(0.86, 0.86); for (const L of TMI[k]) { g.beginPath(); for (let i = 0; i < L.length; i += 2) g[i ? 'lineTo' : 'moveTo'](L[i], L[i + 1]); g.stroke(); } }, x, y, Math.max(3.5, r * 1.1), c || TMG[k].c, true); }
// ---- small hand bitmaps
const PXB = {
  l: ['...#', '..##', '.###', '####', '.###', '..##', '...#'], r: ['#...', '##..', '###.', '####', '###.', '##..', '#...'],
  back: ['...##...', '..###...', '.######.', '########', '.######.', '..###...', '...##...'], ok: ['.......#', '......##', '#....##.', '##..##..', '.####...', '..##....'], x: ['##...##', '.##.##.', '..###..', '..###..', '.##.##.', '##...##'],
  lock: ['..###..', '.#...#.', '.#...#.', '#######', '###.###', '###.###', '#######'], up: ['..#..', '.###.', '#####', '.###.', '.###.'], dn: ['.###.', '.###.', '#####', '.###.', '..#..'],
  dia: ['...#...', '..###..', '.##.##.', '##...##', '.##.##.', '..###..', '...#...'], dot: ['.#.', '###', '.#.'], pause: ['###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###', '###..###'],
  horn: ['.###...........###.', '#...#.........#...#', '#.#..#...#...#..#.#', '#.##.#..###..#.##.#', '.#...#.##.##.#...#.', '..####..###..####..', '.........#.........'],
  cor: ['.#######', '##......', '#..####.', '#.#.....', '#.#.##..', '#.#.##..', '#.......', '#.......']
};
function pxBit(n, x, y, c, ink, fx, fy) {   // x, y: upper left corner. fx/fy: mirrored
  const k = 'b' + n + c + (ink ? 1 : 0) + (fx ? 'x' : '') + (fy ? 'y' : ''); let q = PXIC.get(k); if (!q) { const B = PXB[n], h = B.length, w = B[0].length, m = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = B[fy ? h - 1 - j : j][fx ? w - 1 - i : i] === '#' ? 1 : 0; q = pxKeep(PXIC, k, pxTone(m, w, h, c, ink), 500); } ctx.drawImage(q, Math.round(x) - 1, Math.round(y) - 1);
}
const pxBw = (n) => PXB[n][0].length, pxBh = (n) => PXB[n].length;
// ---- a disc lit from the upper left; a ring that fills
const PXDC = new Map();
function udisc(x, y, r, c0, c1, rim) {
  const D = Math.max(5, Math.round(r * 2)), k = 'd' + D + c0 + c1 + (rim || ''); let q = PXDC.get(k);
  if (!q) { q = pxCv(D + 2, D + 2); const g = q.getContext('2d'), I = g.createImageData(D + 2, D + 2), R_ = D / 2, K = pxC(INK), rm = pxC(rim || '#b98242'), rl = pxC(pxMix(rim || '#b98242', '#fff4d0', 0.4)), T = [0, 0.34, 0.68, 1].map((t) => pxC(pxMix(c0, c1, t))), tk = D > 40 ? 2 : 1; for (let j = 0; j < D + 2; j++) for (let i = 0; i < D + 2; i++) { const dx = i - R_ - 0.5, dy = j - R_ - 0.5, d = Math.hypot(dx, dy); let c = null; if (d < R_ - tk - 1) { const t = Math.hypot(dx + R_ * 0.35, dy + R_ * 0.42) / (R_ * 1.35); c = T[clamp(Math.floor(t * 4 + (BAY4[(j & 3) * 4 + (i & 3)] / 16 - 0.5) * 0.35), 0, 3)]; } else if (d < R_ - tk) c = K; else if (d < R_) c = dx + dy < 0 ? rl : rm; else if (d < R_ + 1) c = K; if (c) { const p = (j * (D + 2) + i) * 4; I.data[p] = c[0]; I.data[p + 1] = c[1]; I.data[p + 2] = c[2]; I.data[p + 3] = Math.round(255 * c[3]); } } g.putImageData(I, 0, 0); pxKeep(PXDC, k, q, 160); }
  ctx.drawImage(q, Math.round(x - D / 2) - 1, Math.round(y - D / 2) - 1);
}
function pxArc(x, y, r, th, k, col, bg) {
  const D = Math.round(r * 2), n = Math.round(clamp(k, 0, 1) * 40), key = 'a' + D + '|' + th + '|' + n + col + (bg || ''); let q = PXDC.get(key);
  if (!q) { q = pxCv(D + 2, D + 2); const g = q.getContext('2d'), I = g.createImageData(D + 2, D + 2), R_ = D / 2, A = pxC(col), B = bg ? pxC(bg) : null; for (let j = 0; j < D + 2; j++) for (let i = 0; i < D + 2; i++) { const dx = i - R_ - 0.5, dy = j - R_ - 0.5, d = Math.hypot(dx, dy); if (d >= R_ || d < R_ - th) continue; let a = Math.atan2(dx, -dy) / (PI * 2); if (a < 0) a += 1; const c = a < n / 40 ? A : B; if (c) { const p = (j * (D + 2) + i) * 4; I.data[p] = c[0]; I.data[p + 1] = c[1]; I.data[p + 2] = c[2]; I.data[p + 3] = Math.round(255 * c[3]); } } g.putImageData(I, 0, 0); pxKeep(PXDC, key, q, 160); }
  ctx.drawImage(q, Math.round(x - D / 2) - 1, Math.round(y - D / 2) - 1);
}
// ---- pictures cut to pixels: shrunk, light in eight steps, ink around the figure
const PXPC = new Map(); let pxPn = 0;
function pxPic(src, w, h, o) {
  if (!src) return null; w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h)); o = o || {}; const id = src.__pk || (src.__pk = ++pxPn), k = id + '|' + w + '|' + h + (o.k || ''); let c = PXPC.get(k); if (c) { return c; }
  const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height; if (!sw) return null; let s = src, cw = sw, ch = sh; while (cw > w * 2.2 && ch > h * 2.2) { const t = pxCv(cw >> 1, ch >> 1), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, cw, ch, 0, 0, cw >> 1, ch >> 1); s = t; cw >>= 1; ch >>= 1; }
  c = pxCv(w + 2, h + 2); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, cw, ch, 1, 1, w, h); const I = g.getImageData(0, 0, w + 2, h + 2), d = I.data, W2 = w + 2, H2 = h + 2, m = new Uint8Array(W2 * H2), N = o.n || 9, sat = o.sat || 1.14;
  for (let j = 0, p = 0; j < H2; j++) for (let i = 0; i < W2; i++, p += 4) { if (d[p + 3] < (o.cut || 120)) { d[p + 3] = 0; continue; } m[j * W2 + i] = 1; d[p + 3] = 255; let r = d[p], G = d[p + 1], b = d[p + 2]; const L = r * 0.3 + G * 0.59 + b * 0.11 + 0.01, u = L / 255, v = (Math.floor(clamp(u * 1.06, 0, 0.999) * N + (BAY4[(j & 3) * 4 + (i & 3)] / 16 - 0.47) * 0.3) + 0.62) / N, f = clamp(v / u, 0.4, 2.2); r = L + (r - L) * sat; G = L + (G - L) * sat; b = L + (b - L) * sat; d[p] = clamp(r * f, 0, 255); d[p + 1] = clamp(G * f, 0, 255); d[p + 2] = clamp(b * f, 0, 255); }
  if (o.out !== false) { const K = pxC(o.ink || INK); for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const q = j * W2 + i; if (m[q]) continue; if ((i > 0 && m[q - 1]) || (i < W2 - 1 && m[q + 1]) || (j > 0 && m[q - W2]) || (j < H2 - 1 && m[q + W2])) { d[q * 4] = K[0]; d[q * 4 + 1] = K[1]; d[q * 4 + 2] = K[2]; d[q * 4 + 3] = 255; } } }
  g.putImageData(I, 0, 0); return pxKeep(PXPC, k, c, 320);
}
function pxImg(src, x, y, w, h, o) { const c = pxPic(src, w, h, o); if (c) ctx.drawImage(c, Math.round(x) - 1, Math.round(y) - 1); return !!c; }
function bimg(i, x, y, w, h) { pxImg(i, x, y, w, h, { n: 11 }); }
// ---- plates, frames, heads
const PN = { a: ['#2a2140', '#171226'], b: ['#221a34', '#120e1e'], c: ['#38283e', '#1c1428'], r: ['#4a2030', '#1e101c'], g: ['#4a3420', '#21161a'] };
function pnl(x, y, w, h, k, o) {   // a plate of night leather in a bronze edge. o.cor: carpet corners; o.line: another edge
  o = o || {}; const x1 = Math.round(x + w), y1 = Math.round(y + h); x = Math.round(x); y = Math.round(y); w = x1 - x; h = y1 - y; const q = PN[k || 'a'], l = o.line || '#8a5c34';
  ubx(x - 1, y - 1, w + 2, h + 2, 10, INK); ubx(x, y, w, h, 7, q[0], q[1], l); ctx.fillStyle = pxMix(l, '#ffe8b0', 0.55); ctx.fillRect(x + 2, y, w - 4, 1); ubx(x + 1, y + 1, w - 2, h - 2, 7, null, null, 'rgba(8,4,16,0.65)'); if (w > 20) { ctx.fillStyle = 'rgba(255,236,200,0.09)'; ctx.fillRect(x + 3, y + 2, w - 6, 1); }
  if (o.cor) { const c = '#e0a850'; for (const [a, b, fx, fy] of [[x + 3, y + 3, 0, 0], [x + w - 11, y + 3, 1, 0], [x + 3, y + h - 11, 0, 1], [x + w - 11, y + h - 11, 1, 1]]) pxBit('cor', a, b, c, false, fx, fy); }
}
function panel(x, y, w, h) { pnl(x, y, w, h, 'a', { cor: h > 44 && w > 60, line: '#b07a42' }); }
function uorn() {}
function dim() { ctx.fillStyle = 'rgba(12,8,22,0.93)'; ctx.fillRect(0, 0, W, H); pxFade(0, 0, W, Math.round(H * 0.34), '#5a2f3c', 0.5, 0); pxFade(0, Math.round(H * 0.7), W, Math.ceil(H * 0.3), '#1e2450', 0, 0.35); }
const UTNP = { 8: ['#0f0a1a', '#0f0a1a'], 14: ['#241b36', '#1a1328'], 18: ['#30254a', '#231a38'], 19: ['#7a5226', '#4e3016'], 9: ['#ffd486', '#cf8c3a'], 10: ['#ee9a40', '#b4541e'], 17: ['#b4541e', '#8a3a18'] };
function R(g, x, y, w, h, t) {
  if (g === ctx) { const x1 = Math.round(x + w), y1 = Math.round(y + h); x = Math.round(x); y = Math.round(y); w = Math.max(1, x1 - x); h = Math.max(1, y1 - y); if (UIX !== undefined && w > 16 && h > 9 && w < W - 2) { const q = UTNP[t]; pxFill(x, y, w, h, pxIns(h > 20 ? 5 : 3, w, h), q ? q[0] : utn(t, g), q ? q[1] : null); return; } }
  g.fillStyle = TONES[t]; g.fillRect(x, y, w, h);
}
// buttons: a body with a lip under it; pressed, the body sinks onto the lip
const UBTP = { p: ['#f8b84e', '#d06c26', '#7c2f16', '#ffe9a8', '#fff6dc'], s: ['#3e3158', '#291f3e', '#120d1e', '#a8763e', '#f4e8cf'], r: ['#cf3f3c', '#8a1c2c', '#480e1e', '#ff9a78', '#fff0dc'], g: ['#7aae4a', '#3e7234', '#1e3a20', '#cdf08a', '#fbfff0'], x: ['#2a2536', '#201c2a', '#120f1a', '#4c4458', '#7d748c'], v: ['#7448b0', '#472878', '#241444', '#c79aff', '#f6ecff'] };
function ubt(label, x, y, w, h, id, k, o) {   // o: sub, px, ic(x, y, r)
  o = o || {}; const q = UBTP[k || 's'], p = upK(id) > 0 ? 1 : 0, x1 = Math.round(x + w), y1 = Math.round(y + h), X = Math.round(x), Y = Math.round(y), w_ = x1 - X, h_ = y1 - Y, lip = h_ > 24 ? 3 : 2, bh = h_ - lip, by = Y + (p ? lip - 1 : 0);
  ubx(X - 1, Y - 1 + (p ? lip - 1 : 0), w_ + 2, h_ + 2 - (p ? lip - 1 : 0), 8, INK); ubx(X, Y + lip, w_, h_ - lip, 6, q[2]); ubx(X, by, w_, bh, 6, q[0], q[1], q[3]); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(X + 3, by + 1, w_ - 6, 1); ctx.fillStyle = 'rgba(20,4,20,0.28)'; ctx.fillRect(X + 3, by + bh - 2, w_ - 6, 1);
  label = String(label); const iw = o.ic ? Math.min(26, bh * 0.62) + 5 : 0, room = w_ - 10 - iw, px = fitPx(label, o.px || clamp(h_ * 0.5, 12, 22), room), t = cutPx(label, px, room), tw = uiW(t, px), cx = Math.round(X + w_ / 2 + iw / 2), cy = by + bh / 2 - (o.sub ? Math.min(7, bh * 0.18) : 0);
  if (o.ic) o.ic(cx - tw / 2 - iw / 2 - 1, by + bh / 2, Math.min(13, bh * 0.31)); ut(t, cx, cy - px * 0.35, px, q[4], 'c', k === 'x' ? false : true, k !== 'x' && k !== 's' && px > 15); if (o.sub) ut(cutPx(o.sub, 12, w_ - 8), X + w_ / 2 + (o.ic ? iw / 2 : 0), cy + (px > 19 ? 9 : px > 13 ? 8 : 7), 12, k === 'x' ? '#7d748c' : k === 's' ? '#c0aec8' : '#ffe6c0', 'c');
  BTNS.push({ x, y, w, h, id });
}
function button(label, x, y, w, h, id, primary) { ubt(label, Math.round(x), Math.round(y), w, h, id, primary ? 'p' : 's', { px: h >= 26 ? 16 : 12 }); }
function chip(x, y, w, h, id, l1, l2, on, tone) {
  ubx(x - 1, y - 1, w + 2, h + 2, 4, INK); ubx(x, y, w, h, 4, on ? '#4a3a68' : '#231b34', on ? '#33264c' : '#191326', on ? '#e0a850' : '#4e4264'); if (l2) { ut(cutPx(l1, 12, w - 4), x + w / 2, y + 2, 12, UC.mut, 'c'); ut(cutPx(l2, 12, w - 4), x + w / 2, y + 11, 12, utn(tone || 9, ctx), 'c'); } else ut(cutPx(l1, 12, w - 4), x + w / 2, y + h / 2 - 4, 12, on ? UC.hi : UC.mut, 'c');
  BTNS.push({ x, y, w, h, id });
}
function rarFrame(x, y, w, h, r, sel) { ubx(x - 1, y - 1, w + 2, h + 2, 5, INK); ubx(x, y, w, h, 4, RBG[r][0], RBG[r][1], sel ? '#fff4c8' : RLN[r], sel ? 2 : 1); }
function ubar(x, y, w, h, k, a, b) { const x1 = Math.round(x + w), y1 = Math.round(y + h); x = Math.round(x); y = Math.round(y); w = x1 - x; h = Math.max(4, y1 - y); ubx(x, y, w, h, 3, '#0b0814', null, '#6d4a30'); const f = Math.round((w - 2) * clamp(k, 0, 1)); if (f > 0) { ctx.fillStyle = a; ctx.fillRect(x + 1, y + 1, f, h - 2); if (h > 4) { ctx.fillStyle = b; ctx.fillRect(x + 1, y + 1 + Math.ceil((h - 2) / 2), f, Math.floor((h - 2) / 2)); } if (h > 6) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x + 1, y + 1, f, 1); } if (f < w - 2) { ctx.fillStyle = 'rgba(255,250,230,0.85)'; ctx.fillRect(x + f, y + 1, 1, h - 2); } } }
const usec = (t, x, y, w) => { pxBit('dot', x, y + 2, UC.gold); ut(t, x + 7, y, 12, UC.gold); const a = uiW(t, 12) + 13; if (w > a + 6) { ctx.fillStyle = '#6d4a30'; ctx.fillRect(Math.round(x + a), Math.round(y + 3), Math.round(w - a), 1); ctx.fillStyle = 'rgba(8,4,16,0.8)'; ctx.fillRect(Math.round(x + a), Math.round(y + 4), Math.round(w - a), 1); } };
function ulines(tx, x, y, w, px, c, n) { const L = []; let l = ''; for (const q of String(tx).split(' ')) { const t = l ? l + ' ' + q : q; if (uiW(t, px) > w && l) { L.push(l); l = q; } else l = t; } if (l) L.push(l); const st = px < 13.6 ? 11 : px < 19.8 ? 15 : 21, m = n || 9; if (L.length > m) L[m - 1] = cutPx(L.slice(m - 1).join(' '), px, w); L.slice(0, m).forEach((s, i) => ut(s, x, y + i * st, px, c)); return Math.min(L.length, m) * st; }
function udot(x, y) { const k = Math.floor(time * 3) % 2; udisc(x, y - k, 4, '#ff6a4a', '#b01a24', '#ffd8b0'); }
function cupIcon(x, y, c) { uic('cup', x + 4, y + 4, 5, ['#5a4a3a', '#d08a4c', '#d8dce4', '#ffd23a'][c] || '#5a4a3a'); }
// ---- an item in its cell
function itImg(it, x, y, s) { const c = BLM[itKey(it.fam, it.r)] ? itPic(it.fam, it.r, s > 90) : null; if (c) pxImg(c, x, y, s, s, { n: 10 }); else itemIcon(it, x + s * 0.1, y + s * 0.1, s * 0.8 / 16); }
function ucell(it, x, y, s, o) {
  o = o || {}; x = Math.round(x); y = Math.round(y); s = Math.round(s); ubx(x - 1, y - 1, s + 2, s + 2, 5, INK); if (!it) { ubx(x, y, s, s, 4, '#1a1428', '#120d1d', o.sel ? '#ffe9a8' : '#43375a', o.sel ? 2 : 1); if (o.g) uic(o.g, x + s / 2, y + s / 2, s * 0.25, '#4a3d62', false); return; }
  ubx(x, y, s, s, 4, RBG[it.r][0], RBG[it.r][1], RLN[it.r]); ctx.fillStyle = 'rgba(8,4,16,0.5)'; ctx.fillRect(x + 1, y + s - 2, s - 2, 1); if (it.r > 0) pxGlow(x + s / 2, y + s / 2, s * 0.5, RLN[it.r], it.r > 1 ? 0.5 : 0.3); itImg(it, x + s * 0.07, y + s * 0.07, s * 0.86);
  if (o.sel) { pxRing(x, y, s, s, PXIN[1], '#fff4c8'); pxRing(x + 1, y + 1, s - 2, s - 2, PXIN[1], '#fff4c8'); pxRing(x + 2, y + 2, s - 4, s - 4, PXIN[1], INK); }
  const u = o.up === undefined ? (SAVE.eq[it.slot] === it.id ? itUp(it.id) : 0) : o.up; if (u > 0) ut('+' + u, x + s - 3, y + s - 11, 12, u >= 10 ? '#ffd45a' : '#fff8ea', 'r', true); if (o.tam !== false && s > 30) tamD(itTam(it), x + 8, y + 8, 4.6);
  if (o.worn) { ubx(x + s - 12, y + 1, 11, 10, 3, '#4a8a3a', '#2c5a2a', '#c8f09a'); pxBit('ok', x + s - 10, y + 3, '#f4ffe0'); } if (o.d) pxBit(o.d > 0 ? 'up' : 'dn', x + 3, y + s - 8, o.d > 0 ? UC.ok : UC.bad, true);
}
function pxCoin(x, y, s) { pxImg(coinPic(), x, y, s || 13, s || 13, { n: 8 }); }
let COINP = null; function coinPic() { if (COINP) return COINP; const c = pxCv(26, 26), g = c.getContext('2d'); const f = (r, q) => { g.fillStyle = q; g.beginPath(); g.arc(13, 13, r, 0, PI * 2); g.fill(); }; f(12.6, '#9a5a16'); f(11, '#ffc83c'); f(8.2, '#d8892a'); f(7, '#ffb52e'); g.fillStyle = '#fff2b0'; g.fillRect(5, 7, 3, 6); g.fillRect(8, 4, 5, 3); g.fillStyle = '#8a4a14'; g.beginPath(); g.moveTo(13, 7); g.lineTo(18, 13); g.lineTo(13, 19); g.lineTo(8, 13); g.fill(); return (COINP = c); }
function matC(i, x, y, n, need) { const c = matPic(i); if (c) pxImg(c, x, y, 20, 20); const bad = need !== undefined && n < need, t = need === undefined ? fmtInt(n) : fmtInt(n) + '/' + need; ut(t, x + 23, y + 6, 12, bad ? UC.bad : UC.txt); return 28 + uiW(t, 12); }
function goldC(x, y, n, bad) { pxCoin(x, y, 13); ut(fmtInt(n), x + 16, y + 2, 12, bad ? UC.bad : '#ffd866'); return 22 + uiW(fmtInt(n), 12); }
function costS(C, cx, y) { const L = []; C.m.forEach((n, i) => { if (n) L.push([i, n]); }); let w = 0; for (const [, n] of L) w += 21 + uiW(String(n), 12); w += 17 + uiW(fmtInt(C.g), 12); let x = cx - w / 2; for (const [i, n] of L) { const c = matPic(i); if (c) pxImg(c, x, y - 4, 15, 15); ut(String(n), x + 16, y, 12, mats()[i] >= n ? UC.txt : UC.bad); x += 21 + uiW(String(n), 12); } pxCoin(x, y - 2, 11); ut(fmtInt(C.g), x + 14, y, 12, SAVE.coins >= C.g ? '#ffd866' : UC.bad); }
function powD(x, y, px, al, v) { const s = fmtInt(v === undefined ? gsPow() : v), q = px > 15 ? 16 : 12, iw = q > 12 ? 15 : 11, w = uiW(s, q) + iw, x0 = Math.round(al === 'c' ? x - w / 2 : al === 'r' ? x - w : x); uic('fire', x0 + iw / 2 - 1, y + q * 0.35, q > 12 ? 7 : 5, '#ff9a3a'); ut(s, x0 + iw, y, q, '#ffe6a8', 'l', true); return w; }
// a page's head: the way back, the name between two ram's horns, the purse
function uhead(t, back, o) {
  o = o || {}; const h = 44; ctx.fillStyle = INK; ctx.fillRect(0, 0, W, h + 2); pxFill(0, 0, W, h - 1, [], '#33264c', '#1b1430'); ctx.fillStyle = '#8a5c34'; ctx.fillRect(0, h - 2, W, 1); ctx.fillStyle = '#e0a850'; ctx.fillRect(0, h - 1, W, 1); for (let x = 3; x < W; x += 12) { ctx.fillStyle = '#e0a850'; ctx.fillRect(x, h - 4, 5, 1); ctx.fillRect(x + 1, h - 5, 3, 1); ctx.fillRect(x + 2, h - 6, 1, 1); }
  const rw = o.gold === false ? 0 : 22 + uiW(fmtInt(SAVE.coins), 12), room = W - 2 * Math.max(50, rw + 10), px = fitPx(t, 22, room); ut(t, W / 2, 17 - px * 0.35, px, '#ffdf94', 'c', true, true); const tw = uiW(t, px); if (tw + 50 < room) { pxBit('horn', W / 2 - tw / 2 - 25, 14, '#b07a42', true); pxBit('horn', W / 2 + tw / 2 + 7, 14, '#b07a42', true); }
  if (rw) goldC(W - rw - 2, 12, SAVE.coins); const p = upK(back) > 0 ? 1 : 0; ubx(6, 6 + p, 36, 27, 6, INK); ubx(7, 7 + p, 34, 25, 5, '#4a3a68', '#2b2042', '#b98242'); pxBit('back', 20, 16 + p, '#ffdf94', true); BTNS.push({ x: 0, y: 0, w: 60, h: 46, id: back });
}
function uarr(x, y, s, d, id) { const p = upK(id) > 0 ? 1 : 0; x = Math.round(x); y = Math.round(y) + p; s = Math.round(s); ubx(x - 1, y - 1, s + 2, s + 2, 6, INK); ubx(x, y, s, s, 5, '#4a3a68', '#2b2042', '#b98242'); pxBit(d < 0 ? 'l' : 'r', x + s / 2 - 2, y + s / 2 - 3.5, '#ffdf94', true); BTNS.push({ x: x - 6, y: y - 4 - p, w: s + 12, h: s + 8, id }); }
