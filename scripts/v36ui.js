/* ===== V37 · the interface's bricks, at the screen's resolution. Dark hide in a bronze rim, one plate of beaten gold for the thing to press.
   Corners are bitten out like the fittings of a chest. What is pressed is a picture modelled in Blender (UIA, art/ui.py), stretched in its
   middle only; what is read lies on a drawn plate with the same outline. plate() pictures · pxC/pxMix colours · ubx box · pnl plate · pxFade/pxGlow light · uic/pxIcon signs · pxImg pictures · ubt buttons
   ASSET SLOT (interface): UC, RBG/RLN, UK_ tokens, PXB small signs, UBTP buttons ===== */
const PXCC = new Map(), PXMC = new Map();
function pxC(c) { let q = PXCC.get(c); if (q) return q; if (c[0] === '#') { const h = c.length < 6 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1); q = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); q.push(h.length > 6 ? parseInt(h.substr(6, 2), 16) / 255 : 1); } else { q = c.slice(c.indexOf('(') + 1).split(',').map(parseFloat); if (q.length < 4) q.push(1); } if (PXCC.size > 900) PXCC.clear(); PXCC.set(c, q); return q; }
const pxS_ = (m) => 'rgba(' + Math.round(m[0]) + ',' + Math.round(m[1]) + ',' + Math.round(m[2]) + ',' + (+m[3].toFixed(3)) + ')';
function pxMix(a, b, t) { const k = a + b + t; let s = PXMC.get(k); if (s) return s; const p = pxC(a), q = pxC(b); s = pxS_([0, 1, 2, 3].map((i) => p[i] + (q[i] - p[i]) * t)); if (PXMC.size > 1500) PXMC.clear(); PXMC.set(k, s); return s; }
const pxA = (c, a) => { const k = c + '@' + a; let s = PXMC.get(k); if (!s) { const q = pxC(c); s = pxS_([q[0], q[1], q[2], q[3] * a]); PXMC.set(k, s); } return s; };
const UK_ = { bg0: '#141b36', bg1: '#090c1a', a0: 'rgba(36,37,74,0.84)', a1: 'rgba(16,16,36,0.90)', sel0: 'rgba(232,194,124,0.30)', sel1: 'rgba(232,194,124,0.07)', ln: 'rgba(196,154,100,0.46)', gl: 'rgba(232,198,134,0.42)', on: '#f3d9a4', tr: 'rgba(4,6,16,0.66)' };
const uK = () => cvs.width / W;
function pxCv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function pxKeep(M, k, c, n) { M.set(k, c); if (M.size > n) M.delete(M.keys().next().value); return c; }
const pxCut_ = (r, w, h) => Math.min(r < 1.5 ? 0 : r < 3.5 ? 2 : r < 6 ? 3.5 : r < 8.5 ? 5 : 7, w * 0.25, h * 0.25);
function pxPath(g, x, y, w, h, c) { g.beginPath(); if (c < 0.3) { g.rect(x, y, w, h); return; } g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.arc(x + w, y, c, PI, PI / 2, true); g.lineTo(x + w, y + h - c); g.arc(x + w, y + h, c, -PI / 2, PI, true); g.lineTo(x + c, y + h); g.arc(x, y + h, c, 0, -PI / 2, true); g.lineTo(x, y + c); g.arc(x, y, c, PI / 2, 0, true); g.closePath(); }
const pxLG = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const PXIN = [[], [1], [2, 1], [3, 1, 1]], pxIns = (r) => PXIN[r < 1.5 ? 0 : r < 4.5 ? 1 : r < 9.5 ? 2 : 3];
function pxRing(x, y, w, h, q, c, lw) { pxPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, q && q.length ? pxCut_(q[0] * 2.4, w, h) : 0); ctx.strokeStyle = c; ctx.lineWidth = lw || 1; ctx.lineJoin = 'miter'; ctx.stroke(); }
function pxFill(x, y, w, h, q, a, b) { pxPath(ctx, x, y, w, h, q && q.length ? pxCut_(q[0] * 2.4, w, h) : 0); ctx.fillStyle = b && b !== a ? pxLG(y, y + h, a, b) : a; ctx.fill(); }
function ubx(x, y, w, h, r, a, b, line, lw) {
  if (!(w > 0) || !(h > 0) || (a === INK && !line && !b)) return;   // the old ink edge behind a box is gone
  const c = pxCut_(r, w, h); if (a && a !== 'rgba(0,0,0,0)') { pxPath(ctx, x, y, w, h, c); ctx.fillStyle = b && b !== a ? pxLG(y, y + h, a, b) : a; ctx.fill(); } if (line && w > 2 && h > 2) { const l = (lw > 1.9 ? 1.6 : 0.8); pxPath(ctx, x + l / 2, y + l / 2, w - l, h - l, c); ctx.strokeStyle = line; ctx.lineWidth = l; ctx.lineJoin = 'miter'; ctx.stroke(); }
}
// ---- light: a fade over a height, a round glow
const PXFD_ = new Map();
function pxFade(x, y, w, h, col, a0, a1, mid) { if (w < 1 || h < 1) return; const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, pxA(col, a0)); if (mid) g.addColorStop(Math.pow(0.5, 1 / mid), pxA(col, (a0 + a1) / 2)); else g.addColorStop(0.5, pxA(col, (a0 + a1) / 2)); g.addColorStop(1, pxA(col, a1)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
function pxGlow(x, y, r, col, a, sy) {
  if (!(a > 0)) return; let c = PXFD_.get('g' + col); if (!c) { c = pxCv(128, 128); const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, v] of [[0, 1], [0.18, 0.72], [0.4, 0.34], [0.65, 0.11], [1, 0]]) q.addColorStop(t, pxA(col, v)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); pxKeep(PXFD_, 'g' + col, c, 60); }
  const o = ctx.globalAlpha, ry = r * (sy || 1); ctx.globalAlpha = o * Math.min(1, a); ctx.drawImage(c, x - r, y - ry, r * 2, ry * 2); ctx.globalAlpha = o;
}
function hline(x, y, w, c, al) {   // a thread that fades at its ends; al: 'l' bright at the left, 'c' in the middle
  const g = ctx.createLinearGradient(x, 0, x + w, 0), z = pxA(c, 0); if (al === 'l') { g.addColorStop(0, c); g.addColorStop(1, z); } else if (al === 'r') { g.addColorStop(0, z); g.addColorStop(1, c); } else { g.addColorStop(0, z); g.addColorStop(0.22, c); g.addColorStop(0.78, c); g.addColorStop(1, z); } ctx.fillStyle = g; ctx.fillRect(x, y - 0.4, w, 0.8);
}
function dia(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.fill(); }
// ---- signs: paths in a −1..1 box, lit from above; kept as small pictures at screen size
const PXIC = new Map();
function pxIcon(key, paint, x, y, r, c, ink) {
  const K = uK(), D = Math.max(6, Math.round(r * 2 * K)), k = key + '|' + D + c + (ink ? 1 : 0), pd = Math.ceil(D * 0.12) + 1; let q = PXIC.get(k);
  if (!q) { const m = pxCv(D, D), g = m.getContext('2d'); g.translate(D / 2, D / 2); g.scale(D / 2, D / 2); g.fillStyle = g.strokeStyle = '#fff'; paint(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; const f = g.createLinearGradient(0, 0, 0, D); f.addColorStop(0, pxMix(c, '#ffffff', 0.28)); f.addColorStop(0.55, c); f.addColorStop(1, pxMix(c, '#1a1430', 0.16)); g.fillStyle = f; g.fillRect(0, 0, D, D); q = pxCv(D + pd * 2, D + pd * 2); const h = q.getContext('2d'); if (ink) { h.shadowColor = 'rgba(5,7,18,0.75)'; h.shadowBlur = D * 0.09; h.shadowOffsetY = D * 0.03; } h.drawImage(m, pd, pd); pxKeep(PXIC, k, q, 500); }
  ctx.drawImage(q, x - r - pd / K, y - r - pd / K, q.width / K, q.height / K);
}
function uic(k, x, y, r, c, sh) { const f = UII[k] || SKI[k]; if (f) pxIcon('u' + k, (g) => { g.beginPath(); f(g); g.fill('evenodd'); }, x, y, r, c, sh !== false); }
function skIcon(id, x, y, r, c, sh) { pxIcon('s' + id, (g) => { g.beginPath(); SKI[id](g); g.fill('evenodd'); }, x, y, r, c, sh !== false); }
function tamD(k, x, y, r, c, w) { pxIcon('t' + k + (w || ''), (g) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w || 0.2; g.scale(0.86, 0.86); for (const L of TMI[k]) { g.beginPath(); for (let i = 0; i < L.length; i += 2) g[i ? 'lineTo' : 'moveTo'](L[i], L[i + 1]); g.stroke(); } }, x, y, Math.max(3.5, r * 1.1), c || TMG[k].c, true); }
// ---- small signs: [width, height, paint(g)] in units, drawn from their upper left corner
const PL_ = (g, P, w) => { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < P.length; i += 2) g[i ? 'lineTo' : 'moveTo'](P[i], P[i + 1]); g.stroke(); }, PF_ = (g, P) => { g.beginPath(); for (let i = 0; i < P.length; i += 2) g[i ? 'lineTo' : 'moveTo'](P[i], P[i + 1]); g.closePath(); g.fill(); };
const PXB = {
  l: [4, 7, (g) => PL_(g, [3.6, 0.2, 0.6, 3.5, 3.6, 6.8], 1.5)], r: [4, 7, (g) => PL_(g, [0.4, 0.2, 3.4, 3.5, 0.4, 6.8], 1.5)], back: [8, 7, (g) => { PL_(g, [3.6, -0.4, -0.2, 3.5, 3.6, 7.4], 1.6); }],
  ok: [8, 6, (g) => PL_(g, [0.8, 3.2, 3, 5.2, 7.2, 0.6], 1.6)], x: [7, 6, (g) => { PL_(g, [0.8, 0, 6.2, 6], 1.5); PL_(g, [6.2, 0, 0.8, 6], 1.5); }],
  lock: [7, 7, (g) => { g.lineWidth = 1.1; g.beginPath(); g.arc(3.5, 2.6, 1.9, PI, 0); g.lineTo(5.4, 3.6); g.moveTo(1.6, 2.6); g.lineTo(1.6, 3.6); g.stroke(); g.fillRect(0.4, 3.3, 6.2, 4.2); }],
  up: [5, 5, (g) => PF_(g, [2.5, 0, 5, 3, 3.4, 3, 3.4, 5.4, 1.6, 5.4, 1.6, 3, 0, 3])], dn: [5, 5, (g) => PF_(g, [2.5, 5.4, 5, 2.4, 3.4, 2.4, 3.4, 0, 1.6, 0, 1.6, 2.4, 0, 2.4])],
  dia: [7, 7, (g) => { g.lineWidth = 1; g.beginPath(); g.moveTo(3.5, 0.2); g.lineTo(6.8, 3.5); g.lineTo(3.5, 6.8); g.lineTo(0.2, 3.5); g.closePath(); g.stroke(); }], dot: [3, 3, (g) => PF_(g, [1.5, -0.4, 3.4, 1.5, 1.5, 3.4, -0.4, 1.5])],
  pause: [9, 9, (g) => { g.fillRect(0.8, 0, 2.6, 9); g.fillRect(5.6, 0, 2.6, 9); }], horn: [19, 7, (g) => PF_(g, [9.5, 1.5, 11.5, 3.5, 9.5, 5.5, 7.5, 3.5])], cor: [8, 8, (g) => { g.lineWidth = 1; g.beginPath(); g.moveTo(0.5, 8); g.lineTo(0.5, 0.5); g.lineTo(8, 0.5); g.stroke(); }]
};
function pxBit(n, x, y, c, ink, fx, fy) {
  const B = PXB[n], K = uK(), k = 'b' + n + c + (ink ? 1 : 0) + (fx ? 'x' : '') + (fy ? 'y' : '') + K, P = 2; let q = PXIC.get(k);
  if (!q) { q = pxCv((B[0] + P * 2) * K, (B[1] + P * 2) * K); const g = q.getContext('2d'); g.scale(K, K); g.translate(P, P); if (fx) { g.translate(B[0], 0); g.scale(-1, 1); } if (fy) { g.translate(0, B[1]); g.scale(1, -1); } g.fillStyle = g.strokeStyle = c; if (ink) { g.shadowColor = 'rgba(5,7,18,0.8)'; g.shadowBlur = 1.6 * K; } B[2](g); pxKeep(PXIC, k, q, 500); } ctx.drawImage(q, x - P, y - P, q.width / K, q.height / K);
}
const pxBw = (n) => PXB[n][0], pxBh = (n) => PXB[n][1];
// ---- a disc of dark glass with a thin rim; a ring that fills
function udisc(x, y, r, c0, c1, rim) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.45, r * 0.1, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fill(); if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = r > 14 ? 1.1 : 0.8; ctx.beginPath(); ctx.arc(x, y, r - ctx.lineWidth / 2, 0, PI * 2); ctx.stroke(); }
}
function pxArc(x, y, r, th, k, col, bg) { ctx.lineCap = 'butt'; ctx.lineWidth = th; if (bg) { ctx.strokeStyle = bg; ctx.beginPath(); ctx.arc(x, y, r - th / 2, 0, PI * 2); ctx.stroke(); } if (k > 0) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r - th / 2, -PI / 2, -PI / 2 + PI * 2 * Math.min(1, k)); ctx.stroke(); } }
// ---- pictures: shrunk in steps to the screen's own pixels, kept
const PXPC = new Map(); let pxPn = 0;
function pxPic(src, w, h, o) {
  if (!src) return null; const K = uK(); w = Math.max(4, Math.round(w * K)); h = Math.max(4, Math.round(h * K)); o = o || {}; const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height; if (!sw) return null; const id = src.__pk || (src.__pk = ++pxPn), k = id + '|' + w + '|' + h + (o.k || ''); let c = PXPC.get(k); if (c) return c;
  let s = src, cw = sw, ch = sh; while (cw > w * 2.2 && ch > h * 2.2) { const t = pxCv(cw >> 1, ch >> 1), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, cw, ch, 0, 0, cw >> 1, ch >> 1); s = t; cw >>= 1; ch >>= 1; }
  c = pxCv(w, h); const g = c.getContext('2d'); g.imageSmoothingEnabled = !(o.pix || sw < w * 0.55); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, cw, ch, 0, 0, w, h); return pxKeep(PXPC, k, c, 260);
}
function pxImg(src, x, y, w, h, o) { const c = pxPic(src, w, h, o); if (c) ctx.drawImage(c, x, y, w, h); return !!c; }
function bimg(i, x, y, w, h) { pxImg(i, x, y, w, h); }
// ---- plates, frames, heads
const PN = { a: [UK_.a0, UK_.a1, UK_.ln], b: ['rgba(22,24,52,0.80)', 'rgba(10,11,28,0.88)', UK_.ln], c: ['rgba(74,56,62,0.88)', 'rgba(30,22,36,0.92)', UK_.ln], r: ['rgba(96,30,46,0.82)', 'rgba(34,12,26,0.88)', 'rgba(255,150,130,0.36)'], g: ['rgba(96,72,34,0.76)', 'rgba(32,24,20,0.86)', UK_.gl] };
function pnl(x, y, w, h, k, o) {   // o.cor: a second thread of gold inside; o.line: another edge
  o = o || {}; const q = PN[k || 'a'], c = pxCut_(9, w, h), e = o.line, big = h > 34 && w > 60; pxPath(ctx, x, y, w, h, c); ctx.fillStyle = pxLG(y, y + h, q[0], q[1]); ctx.fill(); pxPath(ctx, x + 0.8, y + 0.8, w - 1.6, h - 1.6, c); ctx.strokeStyle = e ? pxLG(y, y + h, pxMix(e, '#ffffff', 0.18), pxMix(e, '#1a1024', 0.45)) : pxLG(y, y + h, '#bd9058', '#5c3e26'); ctx.lineWidth = big ? 1.6 : 1.2; ctx.stroke();
  hline(x + c, y + 0.5, w - 2 * c, e || '#f6dca4'); if (big) { pxPath(ctx, x + 3.6, y + 3.6, w - 7.2, h - 7.2, c); ctx.strokeStyle = o.cor ? 'rgba(240,206,144,0.44)' : 'rgba(240,206,144,0.17)'; ctx.lineWidth = 0.7; ctx.stroke(); }
}
function panel(x, y, w, h) { pnl(x, y, w, h, 'a', { cor: h > 44 && w > 60 }); }
function uorn() {}
function dim() { ctx.fillStyle = 'rgba(7,10,24,0.90)'; ctx.fillRect(0, 0, W, H); pxGlow(W / 2, H * 0.12, W * 0.9, '#3a4a86', 0.35, 0.6); }
const UTNP = { 8: ['rgba(5,8,20,0.6)', null], 14: ['rgba(26,33,62,0.85)', 'rgba(15,20,42,0.88)'], 18: ['rgba(40,50,90,0.85)', 'rgba(24,31,62,0.88)'], 19: ['rgba(120,88,42,0.8)', 'rgba(66,46,26,0.85)'], 9: ['#f6d48c', '#cf9848'], 10: ['#eda055', '#b8622a'], 17: ['#a8482a', '#6e2a1e'] };
function R(g, x, y, w, h, t) {
  if (g === ctx) { w = Math.max(1, w); h = Math.max(1, h); if (UIX !== undefined && w > 16 && h > 9 && w < W - 2) { const q = UTNP[t]; pxPath(ctx, x, y, w, h, pxCut_(h > 20 ? 7 : 4, w, h)); ctx.fillStyle = q ? (q[1] ? pxLG(y, y + h, q[0], q[1]) : q[0]) : utn(t, g); ctx.fill(); return; } g.fillStyle = utn(t, g); g.fillRect(x, y, w, h); return; }
  g.fillStyle = TONES[t]; g.fillRect(x, y, w, h);
}
// ---- modelled parts: kept as whole pictures at the size asked for
const UIAI = {}, PL9 = new Map(), PLT = { g: 'rgba(34,122,86,0.62)', v: 'rgba(98,66,188,0.52)' }, UBTA = { p: 'gold', s: 'dark', x: 'dark', g: 'dark', v: 'dark', r: 'red' }; for (const n in UIA) { UIAI[n] = new Image(); UIAI[n].src = 'data:image/webp;base64,' + UIA[n][2]; }
const uiA = (n) => { const i = UIAI[n]; return i && i.complete && i.naturalWidth ? i : null; };
function uart(n, x, y, w) { const i = uiA(n); if (i) pxImg(i, x, y, w, w * UIA[n][1] / UIA[n][0]); return !!i; }
function plate(n, x, y, w, h, orn, tk) {
  const im = uiA(n); if (!im) return false; const K = uK(), a = Math.round(w * K), b = Math.round(h * K), t = PLT[tk], key = n + a + 'x' + b + (orn ? 'o' : '') + (t ? tk : ''); let c = PL9.get(key);
  if (!c) {
    c = pxCv(a, b); const g = c.getContext('2d'), S = 3, au = n === 'gold', m = au ? 4 : 3, pw = au ? 162 : 78, ph = au ? 54 : 58, k = au ? b / ph : clamp(h / 52, 0.42, 1) * K, e = au ? (orn ? 34 : 9.6) : 13.4, q = Math.min(Math.round(e * k), a >> 1), v = au ? 0 : Math.min(q, b >> 1), I = au ? 38 : 16; g.imageSmoothingQuality = 'high';
    const X = [[m, e, 0, q], [m + I, pw - 2 * I, q, a - 2 * q], [m + pw - e, e, a - q, q]], Y = au ? [[m, ph, 0, b]] : [[m, e, 0, v], [m + I, ph - 2 * I, v, b - 2 * v], [m + ph - e, e, b - v, v]]; for (const [sx, sw, dx, dw] of X) for (const [sy, sh, dy, dh] of Y) if (dw > 0 && dh > 0) g.drawImage(im, sx * S, sy * S, sw * S, sh * S, dx, dy, dw, dh);
    if (t) { const i = 5 * k; g.fillStyle = t; pxPath(g, i, i, a - 2 * i, b - 2 * i, 5 * k); g.fill(); } pxKeep(PL9, key, c, 90);
  } ctx.drawImage(c, x, y, w, h); return true;
}
// buttons. p: the one of gold · s: hide · r: battle · g: go on · v: spirit · x: not now
const UBTP = { p: ['#fbe0a0', '#d79a48', '#fff4d4', '#2c1708'], s: ['rgba(44,54,98,0.82)', 'rgba(20,26,54,0.88)', 'rgba(232,206,150,0.50)', '#f3eee2'], r: ['#c8453e', '#7c1c2c', '#ffb49a', '#fff2e4'], g: ['#5fa884', '#2c6450', '#c4f0d4', '#f4fff6'], x: ['rgba(34,40,66,0.62)', 'rgba(20,25,46,0.66)', 'rgba(150,164,204,0.20)', '#75809f'], v: ['#7a5cc4', '#3c2a78', '#d6c4ff', '#f8f4ff'] };
function ubt(label, x, y, w, h, id, k, o) {   // o: sub, px, ic(x, y, r), orn: the ram's horns at the ends of the gold plate
  o = o || {}; k = k || 's'; const q = UBTP[k], p = upK(id) > 0, d = p ? 1.4 : 0, X = x + d, Y = y + d * 0.7, w_ = w - d * 2, h_ = h - d * 1.4, c = pxCut_(h_ > 40 ? 9 : 7, w_, h_), au = k === 'p' || k === 'x' ? 0 : 1; pxPath(ctx, X - 0.5, Y + 2.2, w_ + 1, h_, c); ctx.fillStyle = 'rgba(4,5,14,0.42)'; ctx.fill();
  if (k === 'x') ctx.globalAlpha *= 0.62; const got = plate(UBTA[k], X, Y, w_, h_, o.orn, k); if (k === 'x') ctx.globalAlpha /= 0.62; if (!got) { pxPath(ctx, X, Y, w_, h_, c); ctx.fillStyle = pxLG(Y, Y + h_, q[0], q[1]); ctx.fill(); ctx.strokeStyle = q[2]; ctx.lineWidth = 0.9; ctx.stroke(); } if (p) { pxPath(ctx, X, Y, w_, h_, c); ctx.fillStyle = k === 'p' ? 'rgba(90,40,8,0.26)' : 'rgba(255,214,150,0.16)'; ctx.fill(); }
  label = String(label); const ih = o.pic ? h_ * 0.34 : Math.min(13, h_ * 0.3), iw = o.ic ? ih * 2 + 7 : 0, room = w_ - (o.orn ? h_ * 1.2 : 20) - iw, sz = o.px || clamp(h_ * 0.46, 12, 22), px = fitPx(label, sz, room), t = cutPx(label, px, room), sb = o.sub ? cutPx(o.sub, o.spx || 11.5, room) : '', tw = Math.max(uiW(t, px), sb && iw ? uiW(sb, o.spx || 11.5) : 0), cx = X + w_ / 2 + iw / 2, big = px > 24, cy = Y + h_ / 2 - (sb ? Math.min(big ? 11 : 9, h_ * (big ? 0.185 : 0.16)) : 0);
  if (o.ic) o.ic(cx - tw / 2 - ih - 5, Y + h_ / 2, ih); if (k === 'p' && px > 12) ut(t, cx, cy - px * 0.35 + 0.9, px, 'rgba(255,246,206,0.75)', 'c'); ut(t, cx, cy - px * 0.35, px, q[3], 'c', false); if (sb) ut(sb, cx, cy + px * 0.36 + (big ? 8.5 : 3.5), o.spx || 11.5, k === 'p' ? '#6a3a10' : k === 'x' ? '#7a7c98' : '#cdb48c', 'c');
  BTNS.push({ x, y, w, h, id });
}
function button(label, x, y, w, h, id, primary) { ubt(label, x, y, w, h, id, primary ? 'p' : 's', { px: h >= 26 ? 16 : 12 }); }
function selBox(x, y, w, h, on, r) { ubx(x, y, w, h, r === undefined ? 6 : r, on ? UK_.sel0 : UK_.a0, on ? UK_.sel1 : UK_.a1, on ? UK_.on : UK_.ln, on ? 1.2 : 1); }   // a thing that can be chosen
function chip(x, y, w, h, id, l1, l2, on, tone) {
  selBox(x, y, w, h, on, 4); if (l2) { utf(l1, x + w / 2, y + h / 2 - 11, w - 8, 11.5, UC.mut, 'c'); utf(l2, x + w / 2, y + h / 2 + 2, w - 8, 12, utn(tone || 9, ctx), 'c'); } else utf(l1, x + w / 2, y + h / 2 - 4.2, w - 8, 12, on ? UC.hi : UC.mut, 'c');
  BTNS.push({ x, y, w, h, id });
}
function rarFrame(x, y, w, h, r, sel) { ubx(x, y, w, h, 4, RBG[r][0], RBG[r][1], sel ? '#fff4d4' : RLN[r], sel ? 2 : 1); }
function ubar(x, y, w, h, k, a, b) { const c = Math.min(h / 2, 3); pxPath(ctx, x, y, w, h, c * 0.7); ctx.fillStyle = UK_.tr; ctx.fill(); ctx.strokeStyle = 'rgba(190,204,240,0.26)'; ctx.lineWidth = 0.7; ctx.stroke(); const f = (w - 1.4) * clamp(k, 0, 1); if (f > 0.6) { pxPath(ctx, x + 0.7, y + 0.7, f, h - 1.4, Math.min(c * 0.5, f / 3)); ctx.fillStyle = pxLG(y, y + h, pxMix(a, '#ffffff', 0.18), b); ctx.fill(); if (f < w - 2.4 && h > 4) { ctx.fillStyle = 'rgba(255,252,240,0.85)'; ctx.fillRect(x + f - 0.2, y + 0.9, 0.9, h - 1.8); } } }
const usec = (t, x, y, w) => { dia(x + 3, y + 4.2, 2.6, UC.gold); ut(t, x + 11, y, 12, UC.gold); const a = uiW(t, 12) + 19; if (w > a + 10) hline(x + a, y + 4.4, w - a, 'rgba(232,198,134,0.5)', 'l'); };
function udot(x, y) { const k = 0.5 + 0.5 * Math.sin(time * 4); pxGlow(x, y, 9, '#ff6a50', 0.35 + 0.3 * k); ctx.fillStyle = '#ff7a5c'; ctx.beginPath(); ctx.arc(x, y, 3, 0, PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(9,12,28,0.9)'; ctx.lineWidth = 1; ctx.stroke(); }
function cupIcon(x, y, c) { uic('cup', x + 4, y + 4, 5.5, ['#6a6a7c', '#d08a5c', '#d8dce8', '#f6cf6a'][c] || '#6a6a7c'); }
// ---- an item in its cell
function itImg(it, x, y, s) { const c = BLM[itKey(it.fam, it.r)] ? itPic(it.fam, it.r, s > 60) : null; if (c) pxImg(c, x, y, s, s); else itemIcon(it, x + s * 0.1, y + s * 0.1, s * 0.8 / 16); }
function ucell(it, x, y, s, o) {
  o = o || {}; if (!it) { ubx(x, y, s, s, 5, 'rgba(14,18,38,0.62)', 'rgba(8,11,26,0.7)', o.sel ? UK_.on : 'rgba(160,176,220,0.20)', o.sel ? 2 : 1); if (o.g) uic(o.g, x + s / 2, y + s / 2, s * 0.24, 'rgba(150,166,210,0.45)', false); return; }
  ubx(x, y, s, s, 5, RBG[it.r][1], RBG[it.r][0], null); pxGlow(x + s / 2, y + s * 0.62, s * 0.62, RLN[it.r], [0.12, 0.26, 0.34, 0.42][it.r]); itImg(it, x + s * 0.06, y + s * 0.05, s * 0.88); ubx(x, y, s, s, 5, null, null, pxA(RLN[it.r], it.r ? 0.75 : 0.45)); hline(x + 3, y + s - 1.2, s - 6, RLN[it.r]);
  if (o.sel) { ubx(x - 1.6, y - 1.6, s + 3.2, s + 3.2, 6, null, null, '#fff2cc', 2); }
  const u = o.up === undefined ? (SAVE.eq[it.slot] === it.id ? itUp(it.id) : 0) : o.up; if (u > 0) ut('+' + u, x + s - 3.5, y + s - 12.5, 12, u >= 10 ? '#ffd98a' : '#ffffff', 'r', true); if (o.tam !== false && s > 30) tamD(itTam(it), x + 7.5, y + 7.5, 4.4);
  if (o.worn) { dia(x + s - 7.5, y + 7.5, 5.6, 'rgba(8,12,28,0.85)'); pxBit('ok', x + s - 11, y + 4.8, UC.ok); } if (o.d) pxBit(o.d > 0 ? 'up' : 'dn', x + 4, y + s - 9.5, o.d > 0 ? UC.ok : UC.bad, true);
}
let COINP = null; function coinPic() { if (COINP) return COINP; const c = pxCv(78, 78), g = c.getContext('2d'); g.scale(3, 3); const f = (r, q) => { g.fillStyle = q; g.beginPath(); g.arc(13, 13, r, 0, PI * 2); g.fill(); }, G = (a, b) => { const q = g.createLinearGradient(6, 2, 20, 25); q.addColorStop(0, a); q.addColorStop(1, b); return q; }; f(12.4, '#7a4a18'); f(11.6, G('#fff0b4', '#c8862c')); f(9, '#a8661c'); f(8.3, G('#e8a83c', '#f8d070')); g.fillStyle = '#8a5016'; PF_(g, [13, 6.6, 18.4, 13, 13, 19.4, 7.6, 13]); g.fillStyle = '#ffe9a4'; PF_(g, [13, 8.8, 16.6, 13, 13, 17.2, 9.4, 13]); return (COINP = c); }
function pxCoin(x, y, s) { pxImg(coinPic(), x, y, s || 13, s || 13); }
function matC(i, x, y, n, need) { const c = matPic(i); if (c) pxImg(c, x, y, 20, 20); const bad = need !== undefined && n < need, t = need === undefined ? fmtInt(n) : fmtInt(n) + '/' + need; ut(t, x + 23, y + 5.8, 12, bad ? UC.bad : UC.txt); return 29 + uiW(t, 12); }
function goldC(x, y, n, bad) { pxCoin(x, y, 13); ut(fmtInt(n), x + 17, y + 2.3, 12, bad ? UC.bad : '#ffe2a4'); return 22 + uiW(fmtInt(n), 12); }
function costS(C, cx, y) { const L = []; C.m.forEach((n, i) => { if (n) L.push([i, n]); }); let w = 0; for (const [, n] of L) w += 23 + uiW(String(n), 12); w += 17 + uiW(fmtInt(C.g), 12); let x = cx - w / 2; for (const [i, n] of L) { const c = matPic(i); if (c) pxImg(c, x, y - 4, 16, 16); ut(String(n), x + 17, y, 12, mats()[i] >= n ? UC.txt : UC.bad); x += 23 + uiW(String(n), 12); } pxCoin(x, y - 2, 12); ut(fmtInt(C.g), x + 15, y, 12, SAVE.coins >= C.g ? '#ffe2a4' : UC.bad); }
function powD(x, y, px, al, v) { const s = fmtInt(v === undefined ? gsPow() : v), q = px > 19 ? 20 : px > 15 ? 16 : 12, r = q * 0.44, iw = r * 2 + 3, w = uiW(s, q) + iw, x0 = al === 'c' ? x - w / 2 : al === 'r' ? x - w : x; uic('fire', x0 + r, y + q * 0.35, r, '#f0a24e'); ut(s, x0 + iw, y, q, '#ffe6b4', 'l', true); return w; }
// a page's head: the way back, the name over a thread of gold, the purse
function uhead(t, back, o) {
  o = o || {}; const h = 46; pxFade(0, 0, W, h + 18, '#070a18', 0.92, 0); const rw = o.gold === false ? 0 : 22 + uiW(fmtInt(SAVE.coins), 12), room = W - 2 * Math.max(48, rw + 12), px = fitPx(t, 21, room); ut(t, W / 2, 21 - px * 0.35, px, '#ffe9bf', 'c', false, true); hline(W * 0.12, 38.5, W * 0.76, 'rgba(236,204,142,0.75)'); dia(W / 2, 38.5, 3.4, '#0b1022'); dia(W / 2, 38.5, 2.3, '#f3d9a4');
  if (rw) goldC(W - rw - 6, o.sh ? 7 : 14.5, SAVE.coins); if (o.sh) { const t = fmtInt(SAVE.shards), a = W - 7 - uiW(t, 12); ut(t, a, 24, 12, '#d8ccff'); shardIco(a - 13, 24); } const p = upK(back) > 0; if (p) pxGlow(23, 21, 26, '#ffcf80', 0.6); uart('ring', 6, 4, 34); pxBit('back', 19.4, 17.5, p ? '#fff' : '#ffe9bf', true); BTNS.push({ x: 0, y: 0, w: 60, h: 46, id: back });
}
function uarr(x, y, s, d, id) { const p = upK(id) > 0, r = s / 2; if (p) pxGlow(x + r, y + r, s, '#ffcf80', 0.6); if (!uart('ring', x - s * 0.06, y - s * 0.06, s * 1.12)) udisc(x + r, y + r, r, 'rgba(34,42,80,0.72)', 'rgba(10,14,32,0.72)', 'rgba(232,206,150,0.55)'); pxBit(d < 0 ? 'l' : 'r', x + r - 2 - (d < 0 ? 0.6 : -0.6), y + r - 3.5, '#ffe9bf', true); BTNS.push({ x: x - 6, y: y - 4, w: s + 12, h: s + 8, id }); }
