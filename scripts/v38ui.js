/* ===== V38 · the interface's bricks in hide, wood and cloth, drawn pixel by pixel on the art grid (one art pixel = APX() screen pixels, 270
   to 300 of them across). Same names and arguments as before, so every page takes them on at once (scripts/mk_p133.py puts each in its place).
   ASSET SLOT (interface): TX38 (stuffs), SKN38 (how a plate is put together), UK_/UC (colours), UI38 (modelled pieces) ===== */
// @@add
const APX = () => Math.max(1, Math.round(cvs.width / 270)), auU = () => APX() / uK();   // an art pixel in screen pixels, in units
const snp = (v) => Math.round(v * uK()) / uK();   // onto a whole screen pixel
const UI3I = {}; for (const n in UI38) { UI3I[n] = new Image(); UI3I[n].src = 'data:image/webp;base64,' + UI38[n][2]; }
function ui3(n, x, y, k) { const i = UI3I[n]; if (!i || !i.complete || !i.naturalWidth) return false; const u = auU() * (k || 1); ctx.imageSmoothingEnabled = false; ctx.drawImage(i, snp(x), snp(y), i.naturalWidth * u, i.naturalHeight * u); return true; }   // a modelled piece, its upper left corner
// four tones from deep to light; how the grain lies: h hide, w wood, f felt
const TX38 = { hide: ['h', '#24161c', '#2b1a1e', '#321f21', '#3b2624'], hide2: ['h', '#1a1018', '#20131b', '#26181e', '#2d1d21'], lea: ['h', '#4c2e22', '#583628', '#643f2e', '#724a36'], wood: ['w', '#5c3620', '#754728', '#8d5832', '#aa7040'], red: ['f', '#8c1f1e', '#9e2621', '#b02e26', '#c43a2e'], war: ['f', '#5e1220', '#701826', '#841f2c', '#982a34'], green: ['f', '#1e4a3c', '#265846', '#2f6852', '#3c7a60'], violet: ['f', '#34205c', '#40296e', '#4e3482', '#5e4298'], dull: ['h', '#2c2630', '#332c36', '#3a333c', '#433b44'], gold: ['f', '#8a5a22', '#a06c2a', '#b88034', '#d09a44'], parch: ['h', '#5a4430', '#66503a', '#725a42', '#7e664c'] };
const TX38C = {}, SKC = new Map();
function texOf(n) {   // 64 x 64, meets itself at the edges
  if (TX38C[n]) return TX38C[n]; const N = 64, T = TX38[n], c = pxCv(N, N), g = c.getContext('2d'), R = []; let s = 7 + n.length * 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = T[0] === 'w' ? [[4, 32], [2, 32], [8, 64]] : T[0] === 'f' ? [[8, 8], [32, 32]] : [[6, 6], [12, 12], [24, 24]], G = L.map(([a, b]) => ({ a, b, v: Array.from({ length: a * b }, r) })), sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0, w = 0; G.forEach(({ a, b, v: V }, i) => { const fx = x / N * a, fy = y / N * b, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0), q = (i_, j) => V[(j % b) * a + (i_ % a)], k = T[0] === 'f' && i ? 0.35 : 1 / (1 + i * 0.6); v += k * ((q(x0, y0) * (1 - tx) + q(x0 + 1, y0) * tx) * (1 - ty) + (q(x0, y0 + 1) * (1 - tx) + q(x0 + 1, y0 + 1) * tx) * ty); w += k; }); R.push(v / w); }
  const S = [...R].sort((a, b) => a - b), Q = [0.22, 0.6, 0.9].map((t) => S[Math.floor(t * S.length)]); R.forEach((v, i) => { g.fillStyle = T[1 + (v > Q[0]) + (v > Q[1]) + (v > Q[2])]; g.fillRect(i % N, Math.floor(i / N), 1, 1); }); return (TX38C[n] = c);
}
// a plate w x h art pixels. st: stuff, fr: 'wood' board | 'edge' cut hide, ln: edge colour, sti: stitches, cor: gold fittings
const SKN38 = { a: { st: 'hide', ln: '#8a5e3c', sti: '#8a6644' }, b: { st: 'hide2', ln: '#5e4030' }, c: { st: 'lea', ln: '#b07c4a', sti: '#d8b078' }, r: { st: 'war', ln: '#d87058', sti: '#e8a078' }, g: { st: 'parch', ln: '#e0b060', sti: '#f0d090' }, B: { st: 'red', fr: 'wood', sti: '#f4d890', cor: 1 }, R: { st: 'war', fr: 'wood', sti: '#f0b080', cor: 1 }, G: { st: 'green', fr: 'wood', sti: '#d8e8a8', cor: 1 }, V: { st: 'violet', fr: 'wood', sti: '#e0c8ff', cor: 1 }, T: { st: 'lea', ln: '#a8744a', sti: '#ecd09a' }, X: { st: 'dull', ln: '#5c5260', sti: '#6e6470' }, W: { st: 'wood', ln: '#c88a50' }, D: { st: 'gold', ln: '#ffe4a0', sti: '#fff0c0' } };
function skin(k, w, h, ln) {
  w = Math.max(4, w); h = Math.max(4, h); const key = k + w + 'x' + h + (ln || ''); let c = SKC.get(key); if (c) return c; const S = SKN38[k], g = (c = pxCv(w, h)).getContext('2d'), F = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x, y, a, b); }, stf = (n, x, y, a, b) => { g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); for (let j = y - (y % 64); j < y + b; j += 64) for (let i = x - (x % 64); i < x + a; i += 64) g.drawImage(texOf(n), i, j); g.restore(); };
  const ct = Math.min(3, Math.floor(Math.min(w, h) / 5)), CUT = [[], [1], [2, 1], [3, 1, 1]][ct], ink = '#150a12', sm = h < 15 || w < 15; let e = 1, big = h > 21 && w > 34; stf(S.fr ? 'wood' : S.st, 0, 0, w, h);
  if (S.fr) {   // a wooden board, cloth let into it
    const q = h > 34 ? 5 : h > 22 ? 4 : 2; F(1, 1, w - 2, 1, '#d89a5c'); F(1, 1, 1, h - 2, '#b87c48'); F(w - 2, 1, 1, h - 2, '#54301c'); F(1, h - 2, w - 2, 1, '#43240f'); stf(S.st, q + 1, q + 1, w - 2 * q - 2, h - 2 * q - 2); F(q, q, w - 2 * q, 1, ink); F(q, q, 1, h - 2 * q, ink); F(q, h - q - 1, w - 2 * q, 1, '#e0a464'); F(w - q - 1, q, 1, h - 2 * q, '#c08850'); F(q + 1, q + 1, w - 2 * q - 2, 1, 'rgba(20,6,14,0.45)'); e = q + 2;
    if (S.cor && h > 22) for (const [X, Y, a, b] of [[0, 0, 1, 1], [w - 1, 0, -1, 1], [0, h - 1, 1, -1], [w - 1, h - 1, -1, -1]]) { const n = h > 34 ? 9 : 7; for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) F(X + a * i, Y + b * j, 1, 1, i + j === n - 1 ? '#6a3a14' : i + j > n - 3 ? '#b0722c' : (i === 1 || j === 1) && b > 0 ? '#ffe09a' : '#dca048'); F(X + a * 3, Y + b * 3, 1, 1, '#fff4cc'); F(X + a * 4, Y + b * 3, 1, 1, '#7a4418'); F(X + a * 3, Y + b * 4, 1, 1, '#7a4418'); }
  } else { const L = ln || S.ln; F(1, 1, w - 2, 1, L); F(1, 1, 1, h - 2, pxMix(L, '#1a0c14', 0.3)); F(w - 2, 1, 1, h - 2, pxMix(L, '#1a0c14', 0.5)); F(1, h - 2, w - 2, 1, pxMix(L, '#1a0c14', 0.64)); if (big) F(2, h - 3, w - 4, 1, 'rgba(0,0,0,0.22)'); e = 3; }
  if (S.sti && !sm && h > 16) { const d = 'rgba(12,4,10,0.45)', X1 = w - 1 - e, Y1 = h - 1 - e, nx = Math.max(1, Math.round((X1 - e - 3) / 5)), ny = Math.max(1, Math.round((Y1 - e - 3) / 5)); for (let i = 0; i < nx; i++) { const x = e + 2 + Math.round((i + 0.5) * (X1 - e - 3) / nx - 1); for (const y of [e, Y1]) { F(x, y, 3, 1, S.sti); F(x, y + 1, 3, 1, d); } } if (h > 24) for (let i = 0; i < ny; i++) { const y = e + 2 + Math.round((i + 0.5) * (Y1 - e - 3) / ny - 1); for (const x of [e, X1]) { F(x, y, 1, 3, S.sti); F(x + 1, y, 1, 3, d); } } }
  F(0, 0, w, 1, ink); F(0, h - 1, w, 1, ink); F(0, 0, 1, h, ink); F(w - 1, 0, 1, h, ink); CUT.forEach((n, j) => { for (const Y of [j, h - 1 - j]) { g.clearRect(0, Y, n, 1); g.clearRect(w - n, Y, n, 1); F(n, Y, 1, 1, ink); F(w - n - 1, Y, 1, 1, ink); } }); return pxKeep(SKC, key, c, 160);
}
function skn(k, x, y, w, h, ln) { const u = auU(), a = Math.max(4, Math.round(w / u)), b = Math.max(4, Math.round(h / u)); ctx.imageSmoothingEnabled = false; ctx.drawImage(skin(k, a, b, ln), snp(x + (w - a * u) / 2), snp(y + (h - b * u) / 2), a * u, b * u); }
// how light or dark, warm or cold a colour asked for by a page is: which stuff stands for it
const stuffOf = (a) => { const q = pxC(a), l = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11; return q; };
// @UK_
const UK_ = { bg0: '#2a1a26', bg1: '#140b14', a0: 'rgba(52,32,34,0.90)', a1: 'rgba(32,20,26,0.94)', sel0: 'rgba(168,60,40,0.92)', sel1: 'rgba(112,30,32,0.94)', ln: 'rgba(150,104,68,0.75)', gl: 'rgba(240,196,120,0.55)', on: '#ffd98c', tr: 'rgba(14,6,12,0.82)' };
// @UC
const UC = { gold: '#f0b860', hi: '#fff0c8', txt: '#f4e4c8', mut: '#c0a48c', bad: '#ff8a6a', ok: '#a8dc8c', ink: '#150a12', cy: '#a8d8dc' };
// @RBG
const RBG = [['#5a4a48', '#2c2226'], ['#2a5a66', '#142a34'], ['#5a3a88', '#2a1a44'], ['#a0662a', '#42240f']], RLN = ['#c4b4a4', '#6cd0d8', '#c498ff', '#ffc850'];
// @pxPath
function pxPath(g, x, y, w, h, c) {   // a box whose corners are bitten out in steps of whole art pixels
  const K = g === ctx ? uK() : 1, u = g === ctx ? APX() / K : 1, r = (v) => Math.round(v * K) / K, X = r(x), Y = r(y), X1 = r(x + w), Y1 = r(y + h), n = Math.min(3, Math.round(c / u), Math.floor(Math.min(X1 - X, Y1 - Y) / u / 3)); g.beginPath(); if (n < 1) { g.rect(X, Y, X1 - X, Y1 - Y); return; } const S = [[0, 0], [[1, 0], [0, 1]], [[2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], [[3, 0], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [0, 3]]][n].concat(n === 1 ? [] : []);
  const P = n === 1 ? [[1, 0], [1, 1], [0, 1]] : S; let f = 1; const L = (a, b) => { if (f) g.moveTo(a, b); else g.lineTo(a, b); f = 0; }; for (const [a, b] of P.slice().reverse()) L(X + a * u, Y + b * u); for (const [a, b] of P) L(X1 - a * u, Y + b * u); for (const [a, b] of P.slice().reverse()) L(X1 - a * u, Y1 - b * u); for (const [a, b] of P) L(X + a * u, Y1 - b * u); g.closePath();
}
// @ubx
function ubx(x, y, w, h, r, a, b, line, lw) {   // a cell: two flat tones, a thread round it
  if (!(w > 0) || !(h > 0) || (a === INK && !line && !b)) return; const u = auU(), c = r < 1.5 ? 0 : r < 5 ? u : Math.min(2, Math.round(r / 3)) * u; x = snp(x); y = snp(y); w = snp(w); h = snp(h);
  if (a && a !== 'rgba(0,0,0,0)') { pxPath(ctx, x, y, w, h, c); ctx.fillStyle = a; ctx.fill(); if (b && b !== a && h > 5) { ctx.save(); ctx.clip(); const m = pxMix(a, b, 0.5), h1 = snp(h * 0.3), h2 = snp(h * 0.66); if (pxC(a)[3] > 0.99) { ctx.fillStyle = m; ctx.fillRect(x, y + h1, w, h); ctx.fillStyle = b; ctx.fillRect(x, y + h2, w, h); } else { ctx.fillStyle = pxA(b, 0.45); ctx.fillRect(x, y + h1, w, h); ctx.fillRect(x, y + h2, w, h); } ctx.restore(); } }
  if (line && w > 3 && h > 3) { const l = lw > 1.9 ? u * 2 : u; pxPath(ctx, x, y, w, h, c); ctx.save(); ctx.clip(); ctx.strokeStyle = line; ctx.lineWidth = l * 2; ctx.lineJoin = 'miter'; ctx.stroke(); ctx.restore(); }
}
// @hline
function hline(x, y, w, c, al) {   // a stitched thread that thins out at its ends
  const u = auU(), n = Math.floor(w / (u * 5)), t = u, X = snp(x + (w - n * u * 5 + u * 2) / 2), Y = snp(y - u / 2), o = ctx.globalAlpha; ctx.fillStyle = c; for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, k = al === 'l' ? 1 - p : al === 'r' ? p : Math.min(1, Math.min(p, 1 - p) * 4.5); if (k < 0.08) continue; ctx.globalAlpha = o * (k > 0.7 ? 1 : k > 0.4 ? 0.6 : 0.3); ctx.fillRect(X + i * u * 5, Y, u * 3, t); } ctx.globalAlpha = o;
}
// @dia
function dia(x, y, r, c) { const u = auU() * (r < 3 ? 0.75 : 1), n = Math.max(1, Math.round(r / u)); ctx.fillStyle = c; x = snp(x - u / 2); y = snp(y - u / 2); for (let j = -n; j <= n; j++) { const k = n - Math.abs(j); ctx.fillRect(x - k * u, y + j * u, (2 * k + 1) * u, u); } }
// @pxIcon
function pxIcon(key, paint, x, y, r, c, ink) {   // a sign on a small grid: three tones, a dark line round it
  const K = uK(), q_ = Math.max(1, r * K > 34 ? APX() : Math.round(APX() * 0.62)), D = Math.max(7, Math.round(r * 2 * K / q_)), k = key + '|' + D + '/' + q_ + c + (ink ? 1 : 0); let q = PXIC.get(k);
  if (!q) {
    const S = 4, m = pxCv(D * S, D * S), g = m.getContext('2d'); g.translate(D * S / 2, D * S / 2); g.scale(D * S / 2, D * S / 2); g.fillStyle = g.strokeStyle = '#fff'; paint(g); const A = g.getImageData(0, 0, D * S, D * S).data, P = 1, N = D + P * 2, on = new Uint8Array(N * N); for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { let s = 0; for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) s += A[((j * S + b) * D * S + i * S + a) * 4 + 3]; if (s > 255 * S * S * 0.44) on[(j + P) * N + i + P] = 1; }
    q = pxCv(N, N); const h = q.getContext('2d'), hi = pxMix(c, '#ffffff', 0.42), lo = pxMix(c, '#3a1020', 0.36), at = (i, j) => i >= 0 && j >= 0 && i < N && j < N && on[j * N + i]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (at(i, j)) { h.fillStyle = !at(i, j - 1) ? hi : !at(i, j + 1) || !at(i + 1, j) ? lo : c; h.fillRect(i, j, 1, 1); } else if (ink && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) { h.fillStyle = '#1a0c16'; h.fillRect(i, j, 1, 1); } } q.__s = q_; pxKeep(PXIC, k, q, 500);
  }
  const u = q.__s / K; ctx.imageSmoothingEnabled = false; ctx.drawImage(q, snp(x - q.width * u / 2), snp(y - q.height * u / 2), q.width * u, q.height * u);
}
// @pxBit
function pxBit(n, x, y, c, ink, fx, fy) {
  const B = PXB[n]; pxIcon('b' + n + (fx ? 'x' : '') + (fy ? 'y' : ''), (g) => { const s = 2 / Math.max(B[0], B[1] + 1); g.scale(s * (fx ? -1 : 1), s * (fy ? -1 : 1)); g.translate(-B[0] / 2, -B[1] / 2); B[2](g); }, x + B[0] / 2, y + B[1] / 2, Math.max(B[0], B[1] + 1) / 2 + 0.3, c, ink);
}
// @udisc
function udisc(x, y, r, c0, c1, rim) { const u = auU(), n = Math.round(r / u), key = 'dsc' + n + c0 + c1 + (rim || ''); let c = SKC.get(key); if (!c) { c = pxCv(n * 2 + 1, n * 2 + 1); const g = c.getContext('2d'); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i, j); if (d > n + 0.3) continue; g.fillStyle = d > n - 0.7 ? '#150a12' : rim && d > n - 1.7 ? rim : i + j < -n * 0.4 ? c0 : pxMix(c0, c1, i + j > n * 0.5 ? 1 : 0.5); g.fillRect(i + n, j + n, 1, 1); } pxKeep(SKC, key, c, 160); } ctx.imageSmoothingEnabled = false; ctx.drawImage(c, snp(x - c.width * u / 2), snp(y - c.height * u / 2), c.width * u, c.height * u); }
// @pxPic
function pxPic(src, w, h, o) {   // a picture brought down to a small grid: averaged, its edges made hard, a dark line where it ends
  if (!src) return null; const K = uK(); o = o || {}; const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height; if (!sw) return null; const s_ = Math.max(1, Math.min(w, h) * K / sw > 1.01 && o.pix ? 1 : w > 150 ? Math.round(APX() * 0.7) : Math.round(APX() * 0.62)), W_ = Math.max(4, Math.round(w * K / s_)), H_ = Math.max(4, Math.round(h * K / s_)), id = src.__pk || (src.__pk = ++pxPn), k = id + '|' + W_ + '|' + H_ + '/' + s_ + (o.k || ''); let c = PXPC.get(k); if (c) return c;
  let s = src, cw = sw, ch = sh; while (cw > W_ * 2.2 && ch > H_ * 2.2) { const t = pxCv(cw >> 1, ch >> 1), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, cw, ch, 0, 0, cw >> 1, ch >> 1); s = t; cw >>= 1; ch >>= 1; }
  c = pxCv(W_, H_); const g = c.getContext('2d'); g.imageSmoothingEnabled = !(o.pix || sw < W_ * 0.55); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, cw, ch, 0, 0, W_, H_);
  if (!o.pix) { const I = g.getImageData(0, 0, W_, H_), A = I.data, B = new Uint8ClampedArray(A), n = W_ * H_, q = (i) => i >= 0 && i < n && B[i * 4 + 3] > 118; for (let i = 0; i < n; i++) { const p = i * 4, x = i % W_; if (q(i)) { const L = [i - 1, i + 1, i - W_, i + W_].filter((j) => j >= 0 && j < n && B[j * 4 + 3] > 118); for (let e = 0; e < 3; e++) { let m = 0; for (const j of L) m += B[j * 4 + e]; m = L.length ? m / L.length : B[p + e]; const v = B[p + e] + (B[p + e] - m) * 0.55; A[p + e] = Math.round((v - 128) * 1.08 / 12) * 12 + 128; } A[p + 3] = 255; } else if ((x > 0 && q(i - 1)) || (x < W_ - 1 && q(i + 1)) || q(i - W_) || q(i + W_)) { A[p] = 24; A[p + 1] = 12; A[p + 2] = 22; A[p + 3] = 255; } else A[p + 3] = 0; } g.putImageData(I, 0, 0); }
  return pxKeep(PXPC, k, c, 260);
}
// @pxImg
function pxImg(src, x, y, w, h, o) { const c = pxPic(src, w, h, o); if (c) { ctx.imageSmoothingEnabled = false; ctx.drawImage(c, snp(x), snp(y), w, h); } return !!c; }
// @pnl
function pnl(x, y, w, h, k, o) { o = o || {}; k = k || 'a'; const sm = h < 20; skn(k === 'a' && sm ? 'b' : k, x, y, w, h, o.line ? pxMix(o.line, '#4a2a1c', 0.18) : ''); if (o.cor && h > 60 && w > 90) { const u = auU(), n = 5; for (const [X, a] of [[x + 6 * u, 1], [x + w - 7 * u, -1]]) for (const [Y, b] of [[y + 6 * u, 1], [y + h - 7 * u, -1]]) { ctx.fillStyle = '#e0ac5c'; ctx.fillRect(snp(X), snp(Y), a > 0 ? n * u : -n * u + u, u); ctx.fillRect(snp(X), snp(Y), u, b > 0 ? n * u : -n * u + u); } } }
// @dim
function dim() { ctx.fillStyle = 'rgba(20,10,20,0.92)'; ctx.fillRect(0, 0, W, H); pxGlow(W / 2, H * 0.12, W * 0.9, '#a04a3a', 0.3, 0.6); }
// @plate
function plate(n, x, y, w, h, orn, tk) { skn(n === 'gold' ? 'B' : n === 'red' ? 'R' : tk === 'g' ? 'G' : tk === 'v' ? 'V' : tk === 'x' ? 'X' : 'T', x, y, w, h); return true; }
// @ubt
function ubt(label, x, y, w, h, id, k, o) {   // p: the one thing to press, red cloth in a wooden frame · s: a leather tag · r: battle · g: go on · v: spirit · x: not now. o: sub, px, ic(x, y, r), orn: ram's horns
  o = o || {}; k = k || 's'; const u = auU(), p = upK(id) > 0, Y = y + (p ? u : 0), hot = k !== 's' && k !== 'x'; ctx.fillStyle = 'rgba(10,4,10,0.42)'; ctx.fillRect(snp(x + u * 2), snp(y + h - u), w - u * 4, u * 2); plate(UBTA[k], x, Y, w, h, o.orn, k);
  if (hot && o.orn && w > 150 && h > 36) for (const s of [-1, 1]) { const X = s < 0 ? x + 12 * u : x + w - 12 * u; ui3h(X, Y + h / 2, s); }
  label = String(label); const ih = o.pic ? h * 0.34 : Math.min(12, h * 0.3), iw = o.ic ? ih * 2 + 6 : 0, room = w - (o.orn ? h * 1.2 : 22) - iw, sz = o.px || clamp(h * 0.46, 12, 22), px = fitPx(label, sz, room), t = cutPx(label, px, room), spx = o.spx || 11.5, sb = o.sub ? cutPx(o.sub, fitPx(o.sub, spx, room), room) : '', tw = Math.max(uiW(t, px), sb && iw ? uiW(sb, spx) : 0), cx = x + w / 2 + iw / 2, big = px > 24, cy = Y + h / 2 - (sb ? Math.min(big ? 10 : 8.5, h * 0.2) : 0);
  if (o.ic) o.ic(cx - tw / 2 - ih - 4, Y + h / 2, ih); const col = p ? '#ffffff' : k === 'x' ? '#8c8088' : hot ? '#fff2cc' : '#fbe6bc'; ut(t, cx, cy - px * 0.35, px, col, 'c', k === 'x' ? false : '#1c0a12', hot && px > 19); if (sb) ut(sb, cx, cy + px * 0.36 + (big ? 7.5 : 4.5), spx, k === 'x' ? '#7c727a' : hot ? '#ffd9a0' : '#d8b890', 'c', hot); if (p) { ctx.fillStyle = 'rgba(255,236,190,0.12)'; ctx.fillRect(snp(x + u), snp(Y + u), w - 2 * u, h - 2 * u); }
  BTNS.push({ x, y, w, h, id });
}
// @ubar
function ubar(x, y, w, h, k, a, b) { const u = Math.min(auU(), h / 4), f = snp((w - 2 * u) * clamp(k, 0, 1)); x = snp(x); y = snp(y); ctx.fillStyle = '#150a12'; ctx.fillRect(x + u, y, w - 2 * u, h); ctx.fillRect(x, y + u, w, h - 2 * u); ctx.fillStyle = '#3a2428'; ctx.fillRect(x + u, y + u, w - 2 * u, h - 2 * u); if (f > 0.4) { ctx.fillStyle = a; ctx.fillRect(x + u, y + u, f, h - 2 * u); ctx.fillStyle = pxMix(a, '#ffffff', 0.45); ctx.fillRect(x + u, y + u, f, u); ctx.fillStyle = b; ctx.fillRect(x + u, y + h - u - Math.max(u, (h - 2 * u) * 0.35), f, Math.max(u, (h - 2 * u) * 0.35)); } }
// @udot
function udot(x, y) { const k = Math.floor(time * 3) % 2, u = auU(); pxGlow(x, y, 9, '#ff6a50', 0.35 + 0.25 * k); dia(x, y, u * 3, '#1a0a12'); dia(x, y, u * 2, k ? '#ff7a4c' : '#e84a34'); ctx.fillStyle = '#ffd8b0'; ctx.fillRect(snp(x - u * 1.5), snp(y - u * 1.5), u, u); }
// @COINP
let COINP = null;
function coinPic() {
  if (COINP) return COINP; const R = ['...oooooo...', '..oyyyyyyo..', '.oyhhyyyydo.', 'oyhyyddyyydo', 'oyhyddddyydo', 'oyyddeeddydo', 'oyyddeeddydo', 'oyyyddddyydo', 'oyyyyddyyydo', '.oyyyyyyddo.', '..oddddddo..', '...oooooo...'], C = { o: '#4a2414', y: '#f0b040', h: '#fff0b0', d: '#b8741e', e: '#fbe090' }, c = pxCv(12, 12), g = c.getContext('2d'); R.forEach((r, j) => [...r].forEach((q, i) => { if (C[q]) { g.fillStyle = C[q]; g.fillRect(i, j, 1, 1); } })); return (COINP = c);
}
// @pxCoin
function pxCoin(x, y, s) { const K = uK(), n = Math.max(1, Math.round((s || 13) * K / 12)), d = n * 12 / K; s = s || 13; ctx.imageSmoothingEnabled = false; ctx.drawImage(coinPic(), snp(x + (s - d) / 2), snp(y + (s - d) / 2), d, d); }
// @uhead
function uhead(t, back, o) {   // a page's head: a strip of hide with a woven hem, the way back, the name, the purse
  o = o || {}; hemBar(0, 46, false); const rw = o.gold === false ? 0 : 22 + uiW(fmtInt(SAVE.coins), 12), room = W - 2 * Math.max(48, rw + 10); let px = fitPx(t, 21, room); ut(t, W / 2, 18 - px * 0.35, px, '#ffe9bf', 'c', '#1c0a12', true);
  if (rw) goldC(W - rw - 6, o.sh ? 4 : 11.5, SAVE.coins); if (o.sh) { const t = fmtInt(SAVE.shards), a = W - 7 - uiW(t, 12); ut(t, a, 21, 12, '#e4d0ff'); shardIco(a - 13, 21); } const p = upK(back) > 0; skn(p ? 'B' : 'T', 5, 3, 33, 31); pxBit('back', 17.5, 15, p ? '#fff' : '#ffe9bf', true); BTNS.push({ x: 0, y: 0, w: 60, h: 46, id: back });
}
// @uarr
function uarr(x, y, s, d, id) { const p = upK(id) > 0, r = s / 2; if (p) pxGlow(x + r, y + r, s, '#ffcf80', 0.6); skn(p ? 'B' : 'T', x, y, s, s); pxBit(d < 0 ? 'l' : 'r', x + r - 2 - (d < 0 ? 0.6 : -0.6), y + r - 3.5, '#ffe9bf', true); BTNS.push({ x: x - 6, y: y - 4, w: s + 12, h: s + 8, id }); }
// @kilim
function kilim(y, dn) { const im = UI3I.bar, u = auU(); if (im && im.complete && im.naturalWidth) { ctx.imageSmoothingEnabled = false; for (let x = 0; x < W; x += 253 * u) ctx.drawImage(im, 9, 0, 253, 13, snp(x), snp(y - 6 * u), 253 * u, 13 * u); } }
// @pbg
function pbg() {   // the ground of every page: a tent wall at dusk, light from above
  const u = auU(), k = 'pbg' + Math.ceil(W / u) + 'x' + Math.ceil(H / u); let c = SKC.get(k); if (!c) { const w = Math.ceil(W / u), h = Math.ceil(H / u); c = pxCv(w, h); const g = c.getContext('2d'); for (let j = 0; j < h; j += 64) for (let i = 0; i < w; i += 64) g.drawImage(texOf('hide2'), i, j); g.fillStyle = 'rgba(16,7,16,0.30)'; for (let j = 0; j < h; j += 20) for (let i = (j / 20 % 2) * 14 - 14; i < w; i += 28) for (let q = -3; q <= 3; q++) { const m = 3 - Math.abs(q); g.fillRect(i + 7 - m, j + 10 + q, 1, 1); g.fillRect(i + 7 + m, j + 10 + q, 1, 1); } pxKeep(SKC, k, c, 160); }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, c.width * u, c.height * u); pxGlow(W * 0.5, 0, W * 0.95, '#d8603c', 0.26, 0.75); pxFade(0, H * 0.55, W, H * 0.45, '#0c050c', 0, 0.55);
}
// @pbgC
const pbgC = (y) => pxMix('#251520', '#150b14', clamp(y / H, 0, 1));
// @utabs
function utabs(y, h, L, x, w) {   // tags on a cord, the open one of red cloth
  x = x === undefined ? 6 : x; w = w || W - 12; const n = L.length, g = 3, tw = (w - g * (n - 1)) / n, px = Math.min(14, ...L.map(([, t]) => fitPx(t, 14, tw - 14)));
  L.forEach(([id, t, on, dot], i) => { const a = x + i * (tw + g), m = a + tw / 2, s = cutPx(t, px, tw - 8), q = uiW(s, px); skn(on ? 'r' : 'b', a, y, tw, h, on ? '#ffc878' : ''); ut(s, m, y + h / 2 - px * 0.36, px, on ? '#fff0cc' : upK(id) > 0 ? '#ffffff' : UC.mut, 'c', on); if (dot) udot(Math.min(a + tw - 5, m + q / 2 + 6), y + 5); BTNS.push({ x: a, y: y - 3, w: tw + g, h: h + 5, id }); }); return y + h;
}
// @navBar
function navBar(cur) {   // the foot: a strip of hide under a woven hem, five things that stand on it
  const y = H - NAVH, cw = W / 5, u = auU(); hemBar(y - 4 * u, NAVH + 4 * u, true); BTNS.push({ x: 0, y, w: W, h: NAVH, id: 'uiNone' });
  [['p', 'shOpen', 'Pazar', 'pazar'], ['k', 'uiEq', 'Kahraman', 'kahraman'], ['r', 'nvHome', 'Oba', 'oba'], ['m', 'meyOpen', 'Patron', 'patron'], ['y', 'nvYurt', 'Yurt', 'yurt']].forEach(([k, id, t, ic], i) => {
    const on = cur === k, m = (i + 0.5) * cw, p = upK(id) > 0, d = UI38['n_' + ic]; if (on) pxGlow(m, y + 18, cw * 0.62, '#ffb050', 0.55, 0.8); ui3('n_' + ic, m - d[0] * u / 2, H - 16 - d[1] * u + (p ? u : on ? -u : 0)); ut(t, m, H - 13.5, 12.5, on ? '#ffe08a' : '#eed8b8', 'c', '#1c0a12'); if (navNew(k)) udot(m + 17, y + 11); BTNS.push({ x: i * cw, y: y - 2, w: cw, h: NAVH + 2, id });
  });
}
// @@add2
function hemBar(y, h, foot) {   // hide with the kilim hem: at the foot the hem is above, at the head below
  const u = auU(), im = UI3I.bar; ctx.fillStyle = '#3a2018'; ctx.fillRect(0, y, W, h); if (!im || !im.complete || !im.naturalWidth) return; ctx.imageSmoothingEnabled = false; const T = 253, n = Math.ceil(W / u), hh = Math.ceil(h / u); for (let x = 0; x < n; x += T) { if (foot) ctx.drawImage(im, 9, 0, T, Math.min(54, hh), snp(x * u), snp(y), T * u, Math.min(54, hh) * u); else { const b = hh - 13; ctx.drawImage(im, 9, 20, T, b, snp(x * u), snp(y), T * u, b * u); ctx.drawImage(im, 9, 0, T, 13, snp(x * u), snp(y + b * u), T * u, 13 * u); } } if (!foot) { ctx.fillStyle = 'rgba(12,4,12,0.45)'; ctx.fillRect(0, snp(y + hh * u), W, u * 2); } else pxFade(0, y - 14, W, 14, '#0c040c', 0, 0.5);
}
function ui3h(x, y, s) {   // ram's horns in gold thread
  const u = auU(), P = ['.ooo......', 'o...o.....', 'o.o..o....', '.oo..o....', '......oooo', '......oooo', '.oo..o....', 'o.o..o....', 'o...o.....', '.ooo......']; x = snp(x); y = snp(y - 5 * u); P.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'o') { ctx.fillStyle = j < 5 ? '#ffdf94' : '#d89a48'; ctx.fillRect(x + s * -1 * (i - 5) * u, y + j * u, u, u); } }));
}
