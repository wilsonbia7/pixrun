/* ===================== V45 · GEAR AND CHESTS DRAWN BY HAND =====================
   Every thing is one picture on the run's own grid (art/v45): 72, 96, 144 and 192 art pixels, laid down pixel for pixel, never stretched.
   ASSET SLOT (gear pictures): E45 (sheets), S45 (chests), SEAM45 (where the lid meets the body, for the light that leaks) ===== */
const EX45 = {}; E45.n.forEach((n, i) => { EX45[n] = i; });
const EC45 = {}, ES45 = {};
function esSheet(s) { let i = ES45[s]; if (!i) { i = ES45[s] = new Image(); i.src = 'data:image/webp;base64,' + E45[s][1]; } return i.complete && i.naturalWidth ? i : null; }
function esPic(n, s) {   // one thing at one size, or null while it is being opened
  const i = EX45[n], k = n + s; if (i === undefined) return null; if (EC45[k]) return EC45[k];
  if (s === 192) { let m = ES45[k]; if (!m) { m = ES45[k] = new Image(); m.src = 'data:image/webp;base64,' + E45[192][n]; } return m.complete && m.naturalWidth ? (EC45[k] = m) : null; }
  const S = esSheet(s); if (!S) return null; const co = E45[s][0], c = pxCv(s, s); c.getContext('2d').drawImage(S, (i % co) * s, Math.floor(i / co) * s, s, s, 0, 0, s, s); return (EC45[k] = c);
}
const esName = (it) => (EX45[it.id] !== undefined ? it.id : it.fam + it.r), artU = () => APX() / uK();   // an art pixel in units
function esDraw(n, cx, cy, max) {   // the largest size that fits, on whole pixels; under the smallest it is brought down softly
  const a = artU(); let s = [192, 144, 96, 72].find((q) => q * a <= max + 1.5), c = s ? esPic(n, s) : null; if (s === 192 && !c) c = esPic(n, s = 144);
  if (!s) { c = esPic(n, 72); return c ? pxImg(c, cx - max / 2, cy - max / 2, max, max) : false; } if (!c) return false;
  const w = s * a, K = uK(), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round((cx - w / 2) * K) / K, Math.round((cy - w / 2) * K) / K, w, w); ctx.imageSmoothingEnabled = sm; return true;
}
function itPic(fam, r, big) { return esPic(fam + r, big ? 144 : 72); }
function matPic(i) { return esPic('mt' + i, 72); }
function hdIcon(it) { return it ? esPic(esName(it), 72) : null; }
function itImg(it, x, y, s) { esDraw(esName(it), x + s / 2, y + s / 2, s * 1.03); }
function itemIcon(it, x, y, sc) { const d = 16 * (sc || 1); if (it) esDraw(esName(it), x + d / 2, y + d / 2, d * 1.05); }
function ucell(it, x, y, s, o) {   // a thing on dark cloth, the rank only in the light under it and in the rim
  o = o || {}; if (!it) { ubx(x, y, s, s, 5, 'rgba(33,19,23,0.62)', 'rgba(23,11,15,0.7)', o.sel ? UK_.on : 'rgba(212,188,168,0.20)', o.sel ? 2 : 1); if (o.g) uic(o.g, x + s / 2, y + s / 2, s * 0.24, 'rgba(204,178,156,0.45)', false); return; }
  const c = RLN[it.r]; ubx(x, y, s, s, 5, pxMix(c, '#150c12', [0.88, 0.74, 0.70, 0.66][it.r]), '#140a10', null); pxGlow(x + s / 2, y + s * 0.56, s * 0.60, c, [0.10, 0.34, 0.42, 0.50][it.r]); itImg(it, x + s * 0.03, y + s * 0.03, s * 0.94); ubx(x, y, s, s, 5, null, null, pxA(c, it.r ? 0.85 : 0.45), it.r > 1 ? 1.4 : 1);
  if (o.sel) ubx(x - 1.6, y - 1.6, s + 3.2, s + 3.2, 6, null, null, '#fff2cc', 2);
  const u = o.up === undefined ? (SAVE.eq[it.slot] === it.id ? itUp(it.id) : 0) : o.up; if (u > 0) ut('+' + u, x + s - 3.5, y + s - 12.5, 12, u >= 10 ? '#ffd98a' : '#ffffff', 'r', true); if (o.tam && s > 30) tamD(itTam(it), x + 7.5, y + 7.5, 4.4);
  if (o.worn) { dia(x + s - 7.5, y + 7.5, 5.6, 'rgba(24,12,16,0.85)'); pxBit('ok', x + s - 11, y + 4.8, UC.ok); } if (o.d) pxBit(o.d > 0 ? 'up' : 'dn', x + 4, y + s - 9.5, o.d > 0 ? UC.ok : UC.bad, true);
}
// ---- chests: 300 x 270 art pixels, small ones 75 x 67
Object.assign(SCNB, S45); for (const k in S45) delete SCI[k];
const SEAM45 = { keskin: [13, 113, 55, 146, 288, 107], agir: [30, 123, 60, 160, 263, 133], okcu: [9, 135, 75, 153, 290, 117], zirh: [15, 105, 85, 140, 290, 105], tilsim: [12, 135, 75, 170, 145, 177, 225, 165, 280, 125], altin: [13, 107, 80, 127, 275, 95], tengri: [23, 135, 87, 160, 275, 125], kozmetik: [13, 118, 65, 140, 287, 113] };
function chestArt(k, op, cx, foot, z) { const im = scn('s_' + k + (op ? 1 : 0)), a = artU() * (z || 1), w = 300 * a, h = 270 * a, K = uK(), x = Math.round((cx - w / 2) * K) / K, y = Math.round((foot - h) * K) / K; if (im) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = !!z && z < 1; ctx.drawImage(im, x, y, w, h); ctx.imageSmoothingEnabled = sm; } return { x, y, a, im }; }
function seamAt(k, t) { const P = SEAM45[k] || SEAM45.keskin, n = P.length / 2 - 1; let L = 0; const D = []; for (let i = 0; i < n; i++) { const d = Math.hypot(P[i * 2 + 2] - P[i * 2], P[i * 2 + 3] - P[i * 2 + 1]); D.push(d); L += d; } let q = t * L; for (let i = 0; i < n; i++) { if (q <= D[i] || i === n - 1) { const f = Math.min(1, q / D[i]); return [P[i * 2] + (P[i * 2 + 2] - P[i * 2]) * f, P[i * 2 + 1] + (P[i * 2 + 3] - P[i * 2 + 1]) * f]; } q -= D[i]; } return [150, 130]; }
const leakH = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
function leakBeams(k, A, n, c, u) {   // light standing out of the seam: broad blades, brighter with every touch
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4 + n * 5; i++) { const [sx, sy] = seamAt(k, leakH(i, 1)), x = A.x + sx * A.a, y = A.y + sy * A.a, an = (-90 + (leakH(i, 2) - 0.5) * 128 + (sx - 150) * 0.20) * PI / 180, L = (80 + 88 * n) * (0.65 + 0.5 * leakH(i, 3)) * (0.86 + 0.14 * Math.sin(time * (3 + leakH(i, 4) * 4) + i)) * u, w = 0.05 + 0.09 * leakH(i, 5), g = ctx.createLinearGradient(x, y, x + Math.cos(an) * L, y + Math.sin(an) * L), q = i % 4 === 0 ? '#fff6d8' : c;
    g.addColorStop(0, pxA(q, 0.62)); g.addColorStop(0.3, pxA(q, 0.32)); g.addColorStop(1, pxA(q, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an - w) * L, y + Math.sin(an - w) * L); ctx.lineTo(x + Math.cos(an + w) * L, y + Math.sin(an + w) * L); ctx.fill(); }
  ctx.restore();
}
function leakSeam(k, A, n, c, u) {   // the seam itself and the cracks that run down from it, set pixel by pixel
  const a = A.a, px = (x, y, w, h, q) => { ctx.fillStyle = q; ctx.fillRect(A.x + Math.round(x) * a, A.y + Math.round(y) * a, w * a * 1.02, h * a * 1.02); }, T = 2 + n * 2;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const [x, y] = seamAt(k, (i + 0.5) / 9); pxGlow(A.x + x * a, A.y + y * a, (16 + 12 * n) * u, c, 0.20 + 0.12 * n); } ctx.restore();
  for (let i = 0; i <= 260; i++) { const t = i / 260, [x, y] = seamAt(k, t), f = Math.sin(i * 0.31 + time * 5) + Math.sin(i * 0.083 - time * 3) + n * 1.3 - 0.9; if (f < 0) continue; const h = f > 1.2 ? T : T - 2; px(x, y - h / 2, 2, h, c); if (h > 2) px(x, y - h / 2 + 1, 2, h - 2, '#fffdf0'); }
  for (let j = 0; j < 1 + n * 4; j++) { let [x, y] = seamAt(k, 0.24 + 0.72 * leakH(j, 7)); const N = Math.round((6 + 7 * n * leakH(j, 8)) * u); let d = leakH(j, 9) < 0.5 ? -1 : 1; for (let i = 0; i < N; i++) { const m = 2 + Math.floor(leakH(j * 31 + i, 10) * 4), v = leakH(j * 17 + i, 11) < 0.45, w = i < N * 0.5 ? 2 : 1; for (let q = 0; q < m; q++) { px(x - w, y, w * 2 + 2, 1, c); px(x, y, w, 1, '#fffbe0'); y += 1; if (!v) x += d; } if (leakH(j * 13 + i, 12) < 0.4) d = -d; } }
}
const CHH45 = { at: 0 }; addEventListener('pointerdown', () => { CHH45.at = performance.now(); }, true); for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, () => { CHH45.at = 0; }, true);
function chestBuy(i, useKey) {
  pityFix(); PITY.on = CHEST[i]; PITY.hit = false;
  let ok; try { ok = chestBuy__v17c(i, useKey); } finally { PITY.on = null; }
  if (ok) { CHO.pity = PITY.hit; CHO.n = 0; CHO.hit = 9; CHH45.at = 0; writeSave(); }
  return ok;
}
function choTap() {   // three touches: the lid shakes, the light grows, the third one breaks it
  if (CHO.ph === 'shake') { CHO.n = (CHO.n || 0) + 1; CHO.hit = 0; if (CHO.n >= 3) { choBurst(); return; } sfx(CHO.n > 1 ? 'crack' : 'thunk'); buzz(CHO.n > 1 ? [20, 30, 30] : 20); const c = RLN[Math.min(CHO.it.r, CHO.n)]; for (let k = 0; k < 10 + CHO.n * 8; k++) CHO.parts.push({ x: W / 2 + rnd(-80, 80), y: H * 0.6 - rnd(40, 90), vx: rnd(-110, 110), vy: rnd(-190, -40), t: 0, c: k % 3 ? c : '#fff6d8' }); return; }
  if (CHO.t < 0.35) return; if (CHO.t < 1.1) { CHO.t = 1.1; return; } if (CHO.t < 1.3) return; CHO.on = false;
}
function choBurst() {
  const r = CHO.it.r, c = RLN[r], cx = W / 2, cy = Math.round(H * 0.6) - 60; CHO.ph = 'open'; CHO.t = 0; sfx('crack'); sfx(r >= 3 ? 'record' : r >= 2 ? 'power' : 'buy'); buzz(r >= 2 ? [30, 40, 60] : 30);
  for (let i = 0; i < 46 + r * 26; i++) CHO.parts.push({ x: cx + rnd(-60, 60), y: cy, vx: rnd(-210, 210), vy: rnd(-430, -90), t: 0, k: i % 4 === 0 ? 'c' : '', c: i % 3 ? c : '#fff6d8' });
}
function choParts(dt) { const u = artU(); for (let i = CHO.parts.length - 1; i >= 0; i--) { const p = CHO.parts[i]; p.t += dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 1.2) { CHO.parts.splice(i, 1); continue; } ctx.globalAlpha = p.t > 0.8 ? (1.2 - p.t) / 0.4 : 1; if (p.k) { const w = [6, 4, 2, 4][Math.floor(p.t * 14) % 4]; ctx.fillStyle = '#7a3a1c'; ctx.fillRect(p.x - (w / 2 + 1) * u, p.y - 4 * u, (w + 2) * u, 8 * u); ctx.fillStyle = '#ffc23a'; ctx.fillRect(p.x - w / 2 * u, p.y - 3 * u, w * u, 6 * u); ctx.fillStyle = '#fff2b0'; ctx.fillRect(p.x - w / 2 * u, p.y - 3 * u, Math.max(1, w / 3) * u, 4 * u); } else { ctx.fillStyle = p.c; const s = (p.t < 0.5 ? 3 : 2) * u; ctx.fillRect(p.x, p.y, s, s); } } ctx.globalAlpha = 1; }
function chestScene() {
  const dt = frameDt || 1 / 60, r = CHO.it.r, k = CHO.C.k, cx = W / 2, op = CHO.ph !== 'shake', foot = Math.round(H * 0.6) + 26, n = CHO.n || 0; CHO.t += dt; CHO.hit = (CHO.hit === undefined ? 9 : CHO.hit) + dt;
  pbg('magara', 'cho'); RM.y.cho = foot - 12; BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'choTap' }); pxFade(0, 0, W, 90, '#120a1c', 0.6, 0);
  if (!op) {
    if (CHH45.at && performance.now() - CHH45.at > 480 && CHO.t > 0.5) { CHO.n = 3; CHH45.at = 0; choBurst(); }
    const c = RLN[Math.min(r, n)], hit = CHO.hit, q = Math.max(0, 1 - hit / 0.42), idle = n && hit > 0.6 ? Math.max(0, Math.sin(time * 9)) * (Math.sin(time * 1.7) > 0.55 ? 1 : 0) * n * 0.7 : 0, sx = Math.sin(hit * 62) * 6 * q + Math.sin(time * 70) * idle, up = 11 * Math.sin(Math.min(1, hit / 0.24) * PI) * (n ? 1 : 0), gr = n ? smooth(clamp(hit / 0.35, 0, 1)) : 0;
    ctx.globalAlpha = 1; pxGlow(cx, foot - 84, 120 + 30 * n, n ? c : '#ffcf80', n ? 0.30 + 0.16 * n : 0.22); const A0 = { x: cx - 150 * artU() + sx, y: foot - 270 * artU() - up, a: artU() }; if (n) leakBeams(k, A0, n, c, 0.7 + 0.3 * gr);
    const A = chestArt(k, 0, cx + sx, foot - up); if (n) leakSeam(k, A, n, c, gr); if (n && Math.random() < 0.12 * n) CHO.parts.push({ x: cx + rnd(-80, 80), y: foot - 90, vx: rnd(-20, 20), vy: rnd(-150, -60), t: 0.2, c }); choParts(dt);
    ut(CHO.C.n, cx, Math.round(H * 0.07), fitPx(CHO.C.n, 26, W - 40), '#ffe9bf', 'c', true, true); const y = foot + 34; for (let i = 0; i < 3; i++) { const on = i < n; if (on) pxGlow(cx + (i - 1) * 30, y, 16, c, 0.7); dia(cx + (i - 1) * 30, y, 9, '#1a0c12'); dia(cx + (i - 1) * 30, y, 6.6, on ? c : '#4a3038'); }
    ctx.globalAlpha = 0.72 + 0.28 * Math.sin(time * 4); ut(['Sandığa dokun', 'Bir daha', 'Son dokunuş'][n] || '', cx, y + 26, 20, '#ffe9bf', 'c', true); ctx.globalAlpha = 1; ut('Basılı tut, hemen açılsın', cx, H - 32, 13, UC.mut, 'c', true); return;
  }
  const c = RLN[r], u = smooth(clamp(CHO.t / 0.3, 0, 1)), top = Math.round(H * 0.07) + 34, is = 192 * artU(), it = CHO.it, rs = CHO.res, px = 16, st = 22, L = []; for (const z of statRows(it, 0).slice(0, 2)) L.push('+' + pctS(z[0], z[1]) + ' ' + cas(upc(GSTN[z[0]]))); const ns = L.length; { const P = PW[it.id], e = (it.ef || []).find((q) => EFS[q]), pw = P ? cas(P.n) + ': ' + cas(P.d) : e ? cas(EFS[e].n) + ': ' + GEF[e] : ''; if (pw) for (const z of wrp(pw, px, W - 52)) L.push(z); }
  const m = Math.min(L.length, H > 700 ? 5 : 4), ph = 84 + m * st, py = Math.min(H - ph - 40, foot + 6), zc = clamp((py - top - is - 6) / 150, 0.62, 1), f2 = Math.min(foot, py - 4), iy0 = f2 - 120, end = top + is / 2 + 2, v = smooth(clamp((CHO.t - 0.12) / 0.55, 0, 1)), iy = iy0 + (end - iy0) * v;
  pxGlow(cx, iy, 190, c, 0.55 * u); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const N = 10 + r * 2; for (let i = 0; i < N; i++) { const a = i / N * PI * 2 + time * 0.25, R_ = (120 + 60 * leakH(i, 3)) * u, w = 0.07 + 0.05 * leakH(i, 4), g = ctx.createRadialGradient(cx, iy, 8, cx, iy, R_); g.addColorStop(0, pxA(c, 0.34)); g.addColorStop(1, pxA(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, iy); ctx.lineTo(cx + Math.cos(a - w) * R_, iy + Math.sin(a - w) * R_); ctx.lineTo(cx + Math.cos(a + w) * R_, iy + Math.sin(a + w) * R_); ctx.fill(); } ctx.restore();
  chestArt(k, 1, cx, f2 + 8 * Math.max(0, 1 - CHO.t * 6), zc < 1 ? zc : 0); choParts(dt); if (v > 0) esDraw(esName(it), cx, iy + Math.sin(time * 2) * 2 * v, v < 0.35 ? 98 : is); if (r >= 2) for (let i = 0; i < 6 + r * 3; i++) { const a = i * 2.4 + time * 0.6, q = 62 + leakH(i, 6) * 46; dia(cx + Math.cos(a) * q, iy + Math.sin(a) * q * 0.9, 1.2 + (Math.sin(time * 6 + i) > 0.4 ? 1.2 : 0), i % 2 ? '#fff0c0' : c); }
  if (CHO.t < 0.16) { ctx.globalAlpha = 1 - CHO.t / 0.16; ctx.fillStyle = '#fffbe8'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } if (CHO.pity && CHO.t > 0.7) ut('GARANTİ!', cx, top - 16, 13, '#ffe2a4', 'c', true);
  if (CHO.t > 0.7) { const sub = rs.kind === 'new' ? 'Yeni ' + cas(it.slot === 'silah' ? WFAM[it.fam].n : SLOTS.find((q) => q.k === it.slot).n).toLocaleLowerCase('tr') : rs.kind === 'up' ? rs.lv + '. kat oldu' : 'En üst katta: +' + DUP_GOLD + ' altın'; pnl(8, py, W - 16, ph, 'b', { cor: true, line: c }); ut(it.n, cx, py + 14, fitPx(it.n, 24, W - 50), c, 'c', false, true); ut(cas(Q45(r)) + ' · ' + sub, cx, py + 44, 14, rs.kind === 'new' ? UC.ok : UC.gold, 'c'); L.slice(0, m).forEach((z, i) => ut(z, cx, py + 72 + i * st, px, i < ns ? UC.txt : '#ffd98a', 'c')); if (CHO.t > 1.2) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 3.4); ut('Devam etmek için dokun', cx, H - 28, 13, UC.txt, 'c', true); ctx.globalAlpha = 1; } }
}
const Q45 = (r) => RAR[r].n;
function shChest(y, bot) {   // the chest, what sleeps in it, the price. Nothing else
  const n = CHEST.length; CHUI.sel = clamp(CHUI.sel, 0, n - 1); const C = CHEST[CHUI.sel], bh = 54, by = bot - bh - 8, ch = 48, cols = 4, gp = 8, s = Math.min(74, (W - 40 - gp * (cols - 1)) / cols), info = 12 + s + 42, q = by - info - 8, cq = q - ch - 8, sh = cq - y, a = artU(), z = Math.min(1, (sh - 34) / (270 * a)), foot = cq - 8; bkd('magara', y, sh - 4);
  if (CHUI.k !== CHUI.sel) { CHUI.k = CHUI.sel; CHUI.a = 0; } CHUI.a = Math.min(1, (CHUI.a || 0) + (frameDt || 1 / 60) * 4); pxGlow(W / 2, foot - 84 * z, 130, C.gold ? '#ffd060' : '#c89aff', 0.42); chestArt(C.k, 0, W / 2, foot - Math.sin(CHUI.a * PI) * 10, z < 0.97 ? z : 0); pxFade(0, y, W, 54, '#1a0e12', 0.8, 0); ut(C.n, W / 2, y + 12, fitPx(C.n, 24, W - 40), '#ffe9bf', 'c', true, true);
  uarr(10, y + sh / 2 - 6, 38, -1, 'chSel' + (CHUI.sel + n - 1) % n); uarr(W - 48, y + sh / 2 - 6, 38, 1, 'chSel' + (CHUI.sel + 1) % n); const cw = (W - 16) / n, tw = 75 * a, K = uK();
  for (let i = 0; i < n; i++) { const x = 8 + i * cw, on = i === CHUI.sel, m = scn('h_' + CHEST[i].k); selBox(x + 1.5, cq, cw - 3, ch, on, 5); if (m) { ctx.save(); pxPath(ctx, x + 2.5, cq + 1, cw - 5, ch - 2, 3); ctx.clip(); ctx.globalAlpha *= on ? 1 : 0.62; ctx.imageSmoothingEnabled = false; ctx.drawImage(m, Math.round((x + cw / 2 - tw / 2) * K) / K, Math.round((cq + ch / 2 - 33.5 * a) * K) / K, tw, 67 * a); ctx.restore(); } BTNS.push({ x, y: cq, w: cw, h: ch, id: 'chSel' + i }); }
  crd(q, info, 'a'); const x0 = (W - cols * s - gp * (cols - 1)) / 2, R = [0, 1, 2, 3].filter((r) => C.odds[r]), Pk = chShow(CHUI.sel); Pk.slice(0, cols).forEach((it, i) => { const x = x0 + i * (s + gp); ucell(it, x, q + 12, s, { up: 0, worn: invHas(it.id) }); BTNS.push({ x: x - 1, y: q + 11, w: s + 2, h: s + 2, id: 'chPk' + it.id }); });
  const yy = q + 12 + s + 13, e = (W - 32) / R.length, lb = (r) => cas(RAR[r].n) + ' %' + C.odds[r], p = Math.min(15, ...R.map((r) => fitPx(lb(r), 15, e - 16))); R.forEach((r, i) => { const t = lb(r), w = uiW(t, p) + 12, x = 16 + e * (i + 0.5) - w / 2; dia(x + 3, yy + 5, 3.4, RLN[r]); ut(t, x + 12, yy, p, RLN[r]); });
  if (C.pity) { const t = pityLeft(C) + ' açılışta kesin ' + cas(RAR[C.pity.r].n).toLocaleLowerCase('tr'); ut(t, W / 2, y + 42, 13, RLN[C.pity.r], 'c', true); }
  const hw = (W - 24) / 2; priceB('ALTINLA AÇ', C.cost, 8, by, C.gold ? W - 16 : hw, bh, 'chBuy', SAVE.coins >= C.cost); if (!C.gold) priceB('ANAHTARLA AÇ', SAVE.keys > 0 ? SAVE.keys + ' anahtarın var' : 'Anahtarın yok', 16 + hw, by, hw, bh, 'chKey', SAVE.keys > 0);
}
const CHS45 = []; function chShow(i) { if (!CHS45[i]) { const P = chPool(i), F = new Set(); CHS45[i] = [...P.filter((q) => !F.has(q.fam) && F.add(q.fam)), ...P]; } return CHS45[i]; }   // one of each kind first
function itCard(it, x, y, w, h, q) {   // the thing large, its numbers beside it, one line of what it does, two buttons
  ubx(x, y, w, h, 10, UK_.a0, UK_.a1, RLN[it.r], 1.2); const up = itUp(it.id), worn = SAVE.eq[it.slot] === it.id, bh = Math.min(46, h * 0.2), yb = y + h - bh - 9, s = clamp(yb - y - 58, 66, 118), nx = x + s + 22, W2 = w - s - 34; ucell(it, x + 10, y + 10, s, { worn });
  const n = cas(it.n) + (up ? ' +' + up : ''), kat = SAVE.inv[it.id] > 1 ? ', ' + SAVE.inv[it.id] + '. kat' : ''; ut(n, nx, y + 13, fitPx(n, 19, W2), RLN[it.r], 'l', true); ut(cutPx(cas(RAR[it.r].n) + ' ' + cas(it.slot === 'silah' ? WFAM[it.fam].n : SLOTS.find((z) => z.k === it.slot).n).toLocaleLowerCase('tr') + kat, 13.5, W2 - (!worn && q ? 58 : 0)), nx, y + 36, 13.5, UC.mut);
  if (!worn && q) { const a = q.d >= 0; ut((a ? '+' : '-') + fmtInt(Math.abs(q.d)) + ' güç', x + w - 12, y + 36, 13.5, a ? UC.ok : UC.bad, 'r'); }
  const R = statRows(it, up).slice(0, Math.max(2, Math.floor((s - 46) / 20))); R.forEach((r, i) => { const cy = y + 59 + i * 20, v = '+' + pctS(r[0], r[1]); utf(cas(upc(GSTN[r[0]])), nx, cy, W2 - 8 - uiW(v, 15), 15, UC.txt); ut(v, x + w - 12, cy, 15, '#ffe6a8', 'r'); });
  const P = PW[it.id], e = (it.ef || []).find((k) => EFS[k]), pw = P ? cas(P.n) + ': ' + cas(P.d) : e ? cas(EFS[e].n) + ': ' + GEF[e] : '', yy = y + s + 19; if (pw && yb - yy > 16) ulines(pw, x + 12, yy, w - 24, 13.5, '#ffd98a', yb - yy > 34 ? 2 : 1);
  const bw = (w - 26) / 2; ubt(worn ? 'ÇIKAR' : 'KUŞAN', x + 9, yb, bw, bh, worn ? 'hbOff' : 'hbOn', worn ? 's' : 'p', { px: 17 }); ubt('GELİŞTİR', x + 17 + bw, yb, bw, bh, 'hbSm', 's', { px: 17 });
}
setTimeout(() => { for (const s of [72, 96, 144]) esSheet(s); }, 600);
