/* ===================== V48 · TEK EKRAN =====================
   KAHRAMAN → TEÇHİZAT is one page: he stands in the middle with what he wears on both sides, under him what it comes to, under that everything he
   carries. A piece touched opens a sheet with what would change, green and red. SÜZ narrows the bag, AT breaks what is weaker than what is worn
   (never a locked, worn, boss or better piece) and the last break can be taken back.
   ASSET SLOT (interface): YIC48 = the sign of each way */
UII.kar = (g) => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); g.rect(-0.1, -0.95, 0.2, 0.95); g.moveTo(-0.38, -0.74); g.lineTo(-0.26, -0.88); g.lineTo(0, -0.62); g.lineTo(0.26, -0.88); g.lineTo(0.38, -0.74); g.lineTo(0, -0.38); g.closePath(); g.restore(); } };
const YIC48 = { ates: 'fire', buz: 'kar', yld: 'bolt', zhr: 'skull', kan: 'drop', kos: 'wing', kale: 'shield' };
const HC = { f: -1, r: 0, o: 0, pg: 0, sh: '', a: 0, scr: null, ef: 0, Lk: '', L: [], dk: '', dm: {}, ft: 9, fs: 0, w: 1 };
const RNS48 = ['Sıradan', 'Nadir', 'Efsanevi', 'İlahi'], SNM48 = { silah: 'Silah', migfer: 'Miğfer', zirh: 'Zırh', eldiven: 'Kolçak', bot: 'Çizme', pelerin: 'Örtü', tilsim: 'Tılsım' };
const listW = (A, px, w) => { const L = []; let c = ''; A.forEach((t, i) => { const q = t + (i < A.length - 1 ? ',' : ''), n = c ? c + ' ' + q : q; if (c && uiW(n, px) > w) { L.push(c); c = q; } else c = n; }); if (c) L.push(c); return L; };   // a list over lines, no entry torn in two
const efShort = (it) => (it.a || []).map((z) => EFN[z[0]].n + (EFN[z[0]].v[0] === EFN[z[0]].v[1] ? '' : ' ' + efNum(z[0], efV(z[0], z[1], it.r))));
{ const f = own48in; own48in = function (it) { f(it); (SAVE.nw = SAVE.nw || {})[it.id] = 1; }; }
{ const f = invFix; invFix = function () { f(); if (!SAVE.nw || typeof SAVE.nw !== 'object' || Array.isArray(SAVE.nw)) SAVE.nw = {}; for (const u in SAVE.nw) if (!SAVE.inv[u]) delete SAVE.nw[u]; }; }
// ---- everything carried, with what it would add to the power
function hubKey() { return JSON.stringify(SAVE.inv) + JSON.stringify(SAVE.eq) + JSON.stringify(gs().up) + JSON.stringify(gs().tm) + JSON.stringify(gs().at) + JSON.stringify(SAVE.efs || 0) + Object.keys(gs().sb || {}).length + gsLv() + (itAll() ? 1 : 0); }
function bagD48() {
  const k = hubKey(); if (HC.dk !== k) { HC.dk = k; HC.dm = {}; const p0 = gsPow(); for (const u of itAll() ? [...new Set([...Object.keys(SAVE.inv), ...ITEMS.map((i) => i.id)])] : Object.keys(SAVE.inv)) { const it = ITEM[u]; if (it && SLC48[it.slot]) HC.dm[u] = SAVE.eq[it.slot] === u ? 0 : gsCalc({ [it.slot]: u }).pw - p0; } } return HC.dm;
}
function bagL48() {
  const D = bagD48(), k = HC.dk + HC.f + '|' + HC.r + '|' + HC.o + '|' + (HC.scr ? 1 + HC.ns : 0); if (HC.Lk !== k) {
    HC.Lk = k; const N = Object.keys(D), sl = HC.f >= 0 ? SLOTS[HC.f].k : ''; HC.L = N.map((u, i) => ({ it: ITEM[u], d: D[u], w: SAVE.eq[ITEM[u].slot] === u, i })).filter((q) => (!sl || q.it.slot === sl) && q.it.r >= HC.r && !(q.w && (!sl || HC.scr)))
      
      .sort((a, b) => (HC.scr ? !!HC.s0[b.it.id] - !!HC.s0[a.it.id] || a.it.r - b.it.r || a.d - b.d : 0) || b.w - a.w || (HC.o === 1 ? b.it.r - a.it.r : HC.o === 2 ? b.i - a.i : 0) || b.d - a.d || b.it.r - a.it.r); HC.n = N.length; } return HC.L;
}
function hubList() { const D = bagD48(), sl = SLOTS[EQUI.slot].k; return Object.keys(D).filter((u) => ITEM[u].slot === sl).map((u) => ({ it: ITEM[u], d: D[u], w: SAVE.eq[sl] === u })).sort((a, b) => b.w - a.w || b.d - a.d); }
// the measure of the page: rows of the bag, the height of the hero's part
function eqL48() {
  const h = H - (EQUI.dr ? 0 : NAVH), y0 = 86, gp = 6, cols = 6, s = (W - 20 - gp * (cols - 1)) / cols, av = h - y0 - 46 - 34 - 12, rows = clamp(Math.floor((av - 4 * 56) / (s + gp)), 3, 6), hh = Math.min(av - rows * (s + gp), 4 * 74), pt = hh / 4, cs = Math.min(60, pt - 6);
  return { y0, gp, cols, s, rows, hh, pt, cs, ty: y0 + hh, by: y0 + hh + 46, gy: y0 + hh + 80, foot: h };
}
{ const f = heroWin; heroWin = function () { if (STATE === 'menu' && !CHO.on && !DEVI.open && EQUI.open && HUB.tab === 'eq') { const L = eqL48(); return [108, L.ty - 22]; } return f(); }; }
const openS48 = (n) => { HC.sh = n; HC.a = 0; };
function wayD48(x, y, it, r) { (it.a || []).forEach((z, i) => dia(x + i * (r * 2 + 1.5), y, r, YOL48[EFN[z[0]].y].c)); }
function chip48(t, x, y, w, h, id, on, c) { fl47(x, y, w, h, 4, on ? '#5b4326' : '#271d2e'); if (upK(id) > 0) fl47(x, y, w, h, 4, 'rgba(255,220,160,0.18)'); ut(t, x + w / 2, y + h / 2 - 6, fitPx(t, 15, w - 8), on ? '#ffe2a4' : c || '#cdbfc4', 'c'); BTNS.push({ x: x - 1, y: y - 3, w: w + 2, h: h + 6, id }); }
// ---- the page
function hubEq(y0) {
  EQUI.dr = 1; const L = eqL48(); EQUI.dr = 0; const { cs, pt, s, gp, cols, rows, ty, by, gy } = L, dt = frameDt || 1 / 60, S = gsNow(); HC.ft += dt;
  pxFade(0, ty - 44, W, 44, '#16101b', 0, 1); ctx.fillStyle = '#16101b'; ctx.fillRect(0, ty, W, H - ty);
  // what he wears
  const put = (i, x, y) => {
    const it = eqItem(SLOTS[i].k), k = HC.fs === i ? Math.max(0, 1 - HC.ft / 0.5) : 0; if (k > 0) pxGlow(x + cs / 2, y + cs / 2, cs * (0.7 + 0.5 * (1 - k)), it ? RLN[it.r] : '#ffb050', 0.8 * k); ucell(it, x, y, cs, { sel: HC.f === i, g: SLG[SLOTS[i].k] }); if (it) wayD48(x + 7, y + cs - 8, it, 2.2); BTNS.push({ x: x - 6, y: y - 3, w: cs + 12, h: pt, id: 'eqSlot' + i });
  };
  for (let i = 0; i < 4; i++) put(i, 12, y0 + i * pt); for (let i = 4; i < 7; i++) put(i, W - 12 - cs, y0 + (i - 4) * pt);
  { const x = W - 12 - cs, y = y0 + 3 * pt; ubx(x, y, cs, cs, 5, '#231a29', '#1a131f', null); const p = SAVE.pet && PET[SAVE.pet]; if (p) petIcon(p, x + cs * 0.14, y + cs * 0.12, cs * 0.72 / 16); else uic('paw', x + cs / 2, y + cs / 2, cs * 0.24, '#57495a', false); BTNS.push({ x: x - 6, y: y - 3, w: cs + 12, h: pt, id: 'ptOpen' }); }
  { const Y = Object.keys(S.yl || {}).sort((a, b) => S.yl[b] - S.yl[a]); let x = W / 2 - Y.length * 14 + 14; for (const k of Y) { const on = k === 'kale' || S.act[k], q = YOL48[k], g = ctx.globalAlpha; if (on) pxGlow(x, ty - 12, 15, q.c, 0.34 + 0.08 * Math.sin(time * 2 + x)); ctx.globalAlpha = g * (on ? 1 : 0.4); uic(YIC48[k], x, ty - 13, 7, q.c); ctx.globalAlpha = g; x += 28; } if (Y.length) BTNS.push({ x: W / 2 - Y.length * 14 - 4, y: ty - 28, w: Y.length * 28 + 8, h: 30, id: 'hcTot' }); }
  // what it comes to, or what the break would give
  const U = UND48; if (U && (U.t -= dt) <= 0) UND48 = null;
  if (HC.scr) { const N = Object.keys(HC.scr), m = [0, 0, 0]; for (const u of N) if (ITEM[u] && SAVE.inv[u]) scrM48(ITEM[u]).forEach((n, i) => { m[i] += n; }); ubt('VAZGEÇ', 12, ty + 4, 78, 36, 'hcNo', 's', { px: 14 }); ubt('PARÇALA', W - 122, ty + 4, 110, 36, N.length ? 'hcGo' : 'hcNil', N.length ? 'r' : 'x', { px: 17 }); let x = 100; if (N.length) m.forEach((n, i) => { if (n) x += matC(i, x, ty + 12, n) + 2; }); else ut('Atacağını seç', 100, ty + 15, 15, UC.mut); }
  else if (UND48) { ut(UND48.K.length + ' eşya parçalandı', 14, ty + 15, 16, UC.txt); ubt('GERİ AL', W - 112, ty + 4, 100, 36, 'hcUn', 's', { px: 15 }); fl47(W - 112, ty + 43, 100 * UND48.t / 8, 2, 0, '#d8973a'); }
  else { const G = [['Can', fmtInt(S.hp)], ['Saldırı', fmtInt(S.atk)], ['Savunma', fmtInt(S.def)], ['Kritik', pctS('crit', S.crit)]], w = (W - 34) / 4; G.forEach(([a, b], i) => { const x = 8 + w * (i + 0.5), p = Math.max(0, 1 - HC.ft / 0.6), z = 18; ut(b, x, ty + 5 - p * 4, z, p > 0.3 ? (HC.w ? '#c8f0a8' : '#ffb09a') : '#ffeccb', 'c'); ut(a, x, ty + 26, 13, UC.mut, 'c'); }); pxBit('r', W - 20, ty + 16, '#a08c80'); BTNS.push({ x: 4, y: ty, w: W - 8, h: 42, id: 'hcTot' }); }
  // the bag
  const B = bagL48(), per = cols * rows, pn = Math.max(1, Math.ceil(B.length / per)); HC.pg = clamp(HC.pg, 0, pn - 1); rule47(by - 2, 12, W - 24);
  if (HC.scr) { const cw = (W - 24 - 78 - 12) / 3; ut(Object.keys(HC.scr).length + ' seçili', 12, by + 10, 16, '#ffeccb'); [['hcQ0', 'Sıradan'], ['hcQ1', 'Nadir'], ['hcQ2', 'Zayıflar']].forEach(([id, t], i) => chip48(t, 90 + i * (cw + 6), by + 4, cw, 26, id, HC.q === i)); }
  else {
    const t = HC.f >= 0 ? SNM48[SLOTS[HC.f].k] : 'Çanta', n = HC.f >= 0 || HC.r ? String(B.length) : (HC.n || 0) + '/140'; ut(t, 12, by + 9, 18, '#ffeccb'); const x = 12 + uiW(t, 18) + 7; ut(n, x, by + 11, 14, UC.mut); if (HC.f >= 0 || HC.r) { const X = x + uiW(n, 14) + 8; pxBit('x', X, by + 11, '#e8a06a', true); BTNS.push({ x: 4, y: by, w: X + 18, h: 34, id: 'hcAll' }); }
    if (pn > 1) { const m = W - 170; ut(HC.pg + 1 + '/' + pn, m, by + 11, 14, UC.mut, 'c'); for (const d of [-1, 1]) { pxBit(d < 0 ? 'l' : 'r', m + d * 24 - 4, by + 11, HC.pg + d < 0 || HC.pg + d >= pn ? '#4a3d4c' : '#ffdf94', true); BTNS.push({ x: m + (d < 0 ? -40 : 10), y: by, w: 30, h: 34, id: 'hcP' + (d < 0 ? 'p' : 'n') }); } }
    chip48('Süz', W - 126, by + 4, 54, 26, 'hcSuz', HC.r > 0 || HC.f >= 0 || HC.o > 0); chip48('At', W - 66, by + 4, 54, 26, 'hcAt', false, '#ff9a80');
  }
  B.slice(HC.pg * per, (HC.pg + 1) * per).forEach((q, i) => {
    const it = q.it, x = 10 + (i % cols) * (s + gp), y = gy + Math.floor(i / cols) * (s + gp), on = HC.scr && HC.scr[it.id], g = ctx.globalAlpha, no = HC.scr && (SAVE.lock[it.id] || !SAVE.inv[it.id]), e = clamp((time - (HC.pt || 0)) * 7 - i * 0.05, 0, 1); ctx.globalAlpha = g * (no ? 0.35 : 1) * e;
    ucell(it, x, y, s, { sel: HC.sh === 'it' && HUB.it === it.id, worn: q.w, d: HC.scr || q.w || Math.abs(q.d) < 2 ? 0 : q.d }); wayD48(x + 7, y + s - 8, it, 2.2); if (SAVE.lock[it.id]) pxBit('lock', x + 4, y + 4, '#ffd98a', true); else if (SAVE.nw && SAVE.nw[it.id]) { pxGlow(x + 8, y + 8, 9, '#ffb050', 0.5); dia(x + 8, y + 8, 3.4, '#ffc860'); }
    if (on) { ctx.fillStyle = 'rgba(150,24,30,0.42)'; ctx.fillRect(hS42(x), hS42(y), hS42(s), hS42(s)); ubx(x, y, s, s, 5, null, null, '#ff6a50', 1.4); pxBit('x', x + s - 14, y + 5, '#ffd0c0', true); } ctx.globalAlpha = g; BTNS.push({ x: x - 3, y: y - 3, w: s + 6, h: s + 6, id: 'hbI' + it.id });
  });
  if (!B.length) { ut(HC.scr ? 'Atılacak eşya yok.' : HC.r || HC.f >= 0 ? 'Bu süzgeçte eşya yok.' : 'Çantan boş.', W / 2, gy + 24, 17, UC.txt, 'c'); ut('Patron yen ya da sandık aç.', W / 2, gy + 50, 14, UC.mut, 'c'); }
  if (HC.sh) sheet48(dt);
}
// ---- the sheet that comes up from the foot
function sheet48(dt) {
  HC.a = Math.min(1, HC.a + dt * 5.2); const e = 1 - Math.pow(1 - HC.a, 3), it = HC.sh === 'it' ? hubItem() : null; if (HC.sh === 'it' && !it) { HC.sh = ''; return; }
  const f = HC.sh === 'it' ? (dry, y) => itS48(it, y, dry) : HC.sh === 'tot' ? totS48 : suzS48, g = ctx.globalAlpha, bn = BTNS.length, h = Math.min(H - 52, f(true, 0)), y = H - h * e;
  ctx.fillStyle = 'rgba(9,6,12,' + 0.62 * e + ')'; ctx.fillRect(0, 0, W, y + 8); BTNS.length = bn; BTNS.push({ x: 0, y: 40, w: W, h: H - 40, id: 'hcX' }, { x: 0, y, w: W, h, id: 'hcNil' }); fl47(-6, y - 2, W + 12, h + 12, 8, '#5d4630'); fl47(-6, y, W + 12, h + 12, 8, '#1f1725'); pxFade(0, y + 4, W, 60, '#3a2a3c', 0.55, 0); fl47(W / 2 - 18, y + 6, 36, 3, 1, '#5b4a58'); f(false, y); ctx.globalAlpha = g;
}
// one enchantment: its sign, its name, what it does. Asleep: grey, and what would wake it. → height
function efRow48(it, z, x, y, w, S, dry, one) {
  const E_ = EFN[z[0]], q = YOL48[E_.y], live = efLive(z[0], S), t = live ? efTxt(z[0], z[1], it.r) : 'Uyuyor. Uyanması için ' + q.n.toLocaleLowerCase('tr') + ' başlatan bir efsun gerek.', L = wrp(t, 14, w - 26).slice(0, 2), h = one ? 21 : 19 + L.length * 16 + 3; if (dry) return h;
  if (live) pxGlow(x + 8, y + 11, 13, q.c, 0.28); uic(YIC48[E_.y], x + 8, y + 11, 7, live ? q.c : '#6b5d6c'); ut(E_.n, x + 24, y + 2, 16, live ? q.c : '#9a8a98'); if (one) { ut(E_.v[0] === E_.v[1] ? '' : efNum(z[0], efV(z[0], z[1], it.r)), x + w, y + 2, 16, live ? '#ffeccb' : '#9a8a98', 'r'); return h; } L.forEach((l, i) => ut(l, x + 24, y + 19 + i * 16, 14, live ? '#dccfc4' : '#8a7c88')); return h;
}
const PCT48 = (k, v) => pctS(k, Math.abs(v));
// the sums with this piece on: which of its links would wake
function with48(it) { const k = HC.dk + it.id; if (HC.wk !== k) { HC.wk = k; HC.ws = SAVE.eq[it.slot] === it.id ? gsNow() : gsCalc({ [it.slot]: it.id }); } return HC.ws; }
// all of it, and where a short phone has no room: first what goes, then a smaller picture and closer rows, then the enchantments as names and numbers. The buttons are always there
function itS48(it, y, dry) { let q = 0; while (q < 3 && itB48(it, 0, true, q) > H - 52) q++; return itB48(it, y, dry, q); }
function itB48(it, y, dry, tg) {
  const up = itUp(it.id), W0 = eqItem(it.slot), worn = W0 === it, c = RLN[it.r], X = 16, w = W - 32, S = with48(it), s = tg > 1 ? 66 : 86, nx = X + s + 14, d = bagD48()[it.id] || 0, own = !!SAVE.inv[it.id]; let a = y + 20;
  if (!dry) {
    delete SAVE.nw[it.id]; pxGlow(X + s / 2, a + s / 2, s * 0.85, c, 0.22 + 0.06 * it.r); itImg(it, X - 3, a - 4 + Math.sin(time * 1.6) * 1.5, s + 6); const nm = cas(it.n) + (worn && up ? ' +' + up : ''), big = uiW(nm, 21) <= W - 14 - nx, L = big ? [nm] : wrp(nm, 19, W - 14 - nx).slice(0, 2); let b = a + (tg > 1 ? -4 : L.length > 1 ? 0 : 6); L.forEach((l) => { ut(l, nx, b, big ? 21 : 19, c, 'l', false, true); b += 22; });
    ut(RNS48[it.r] + ' ' + (it.slot === 'silah' ? cas(WFAM[it.fam].n) : SNM48[it.slot]).toLocaleLowerCase('tr'), nx, b + 1, 15, '#cdbfc4'); b += 22; const kt = SAVE.inv[it.id] || it.kt || 1; for (let i = 0; i < 5; i++) dia(nx + 5 + i * 13, b + 7, 4.4, i < kt ? '#ffc860' : '#3d3040'); ut(KTN[Math.min(5, kt)] + ' yapım', nx + 74, b + 1, 14, UC.mut);
    if (!worn) { const t = (d >= 0 ? '+' : '-') + fmtInt(Math.abs(d)); ut('güç', W - 16, b + 1, 14, UC.mut, 'r'); ut(t, W - 20 - uiW('güç', 14), b - 3, 20, d >= 0 ? UC.ok : UC.bad, 'r'); } else ut('Üstünde', W - 16, b + 1, 14, UC.ok, 'r');
  } a += s + 8;
  // its numbers beside those of the worn one
  { const A = itStats(it, up), B = worn || !W0 ? {} : itStats(W0, itUp(W0.id)), K = Object.keys(GSTN).filter((k) => Math.abs(+A[k] || 0) > 0.01 || Math.abs(+B[k] || 0) > 0.01).slice(0, 10), cw = (w - 16) / 2; if (!dry) rule47(a - 4, X, w);
    K.forEach((k, i) => { if (dry) return; const x = X + (i % 2) * (cw + 16), q = a + 4 + (i >> 1) * 21, v = pctS(k, A[k] || 0), f = (A[k] || 0) - (B[k] || 0), same = worn || !W0 || pctS(k, Math.abs(f)) === pctS(k, 0), t = same ? '' : pctS(k, Math.abs(f)), r = x + cw; let e = r; if (t) { ut(t, r, q + 1, 13, f > 0 ? UC.ok : UC.bad, 'r'); e = r - uiW(t, 13) - 10; pxBit(f > 0 ? 'up' : 'dn', e, q + 3, f > 0 ? UC.ok : UC.bad); e -= 5; } ut(v, e, q, 15, '#ffeccb', 'r'); utf(ST48[k] || cas(upc(GSTN[k])), x, q, e - uiW(v, 15) - x - 5, 15, UC.mut); }); a += Math.ceil(K.length / 2) * 21 + 8; }
  // its enchantments, then the power of its own
  if (!dry) rule47(a - 3, X, w); a += 3; for (const z of it.a || []) a += efRow48(it, z, X, a, w, S, dry, tg > 2); const P = PW[it.id]; if (P) { const L = wrp(cas(P.d), 14, w - 26).slice(0, 2); if (!dry) { pxGlow(X + 8, a + 11, 13, '#ffc860', 0.4); uic('star', X + 8, a + 11, 7.5, '#ffd36a'); ut(cas(P.n), X + 24, a + 2, 16, '#ffd98a'); L.forEach((l, i) => ut(l, X + 24, a + 19 + i * 16, 14, '#f2e2c0')); } a += 22 + L.length * 16; }
  if (!worn && W0 && !tg) { const L = wrp('Yerine gider: ' + cas(W0.n) + (W0.a && W0.a.length ? ' (' + efShort(W0).join(', ') + ')' : ''), 13.5, w).slice(0, 2); if (!dry) L.forEach((l, i) => ut(l, X, a + 3 + i * 16, 13.5, '#a08c90')); a += L.length * 16 + 4; }
  a += 8; if (!dry) { const lk = SAVE.lock[it.id], b1 = Math.round((w - 60) * 0.56), b2 = w - 60 - b1; if (worn) { ubt('GELİŞTİR', X, a, b1, 48, 'hbSm', 'p', { px: 20 }); ubt('ÇIKAR', X + b1 + 6, a, b2, 48, 'hbOff', 's', { px: 16 }); } else { ubt('KUŞAN', X, a, b1, 48, 'hbOn', 'p', { px: 22 }); if (own) ubt('PARÇALA', X + b1 + 6, a, b2, 48, lk ? 'hcNil' : 'hcOne', lk ? 'x' : 's', { px: 16 }); } if (own) { ubt('', X + w - 48, a, 48, 48, 'hcLock', 's'); pxIcon('kl48' + (lk ? 1 : 0), (g) => { g.beginPath(); g.rect(-0.7, -0.1, 1.4, 1); g.fill(); g.lineWidth = 0.26; g.beginPath(); if (lk) { g.moveTo(-0.42, 0); g.lineTo(-0.42, -0.45); g.arc(0, -0.45, 0.42, PI, 0); g.lineTo(0.42, 0); } else { g.moveTo(-0.42, 0); g.lineTo(-0.42, -0.6); g.arc(0, -0.6, 0.42, PI, -0.3); } g.stroke(); }, X + w - 24, a + 22, 10, lk ? '#ffd36a' : '#b8a8b0', false); } }
  return a + 60 - y;
}
const ST48 = { atk: 'Saldırı', hp: 'Can', def: 'Savunma', crit: 'Kritik', critD: 'Krt. hasar', atkS: 'Vuruş hızı', spd: 'Yürüyüş', sk: 'Yetenek', cdr: 'Bekleme', ls: 'Can çekme', stg: 'Sersem', rage: 'Öfke', atkP: 'Ek saldırı', hpP: 'Ek can', defP: 'Ek sav.', dr: 'Korunma' };
// ---- everything together
// all of it on one sheet; where it would run off the screen, the values and the enchantments take turns
function totS48(dry, y) {
  if (totB48(true, 0, 0) <= H - 52) return totB48(dry, y, 0); const h = Math.max(totB48(true, 0, 1), totB48(true, 0, 2)); if (!dry) totB48(false, y, HC.tt ? 2 : 1); return h;
}
function totB48(dry, y, pt) {
  const S = gsNow(), X = 16, w = W - 32; let a = y + 20; if (!dry) { ut('Üzerindekilerin toplamı', X, a, 20, '#ffeccb', 'l', false, true); powD(W - 16, a + 1, 16, 'r'); } a += 32; if (pt) { const c = (w - 6) / 2; if (!dry) ['Değerler', 'Efsunlar'].forEach((t, i) => chip48(t, X + i * (c + 6), a, c, 30, 'hcP' + i, pt === i + 1)); a += 40; }
  if (pt < 2) { const K = ['hp', 'atk', 'def', 'crit', 'critD', 'atkS', 'spd', 'sk', 'cdr', 'ls', 'stg', 'rage', 'dr'].filter((k) => S[k] > 0.05), cw = (w - 18) / 2; K.forEach((k, i) => { if (dry) return; const x = X + (i % 2) * (cw + 18), q = a + (i >> 1) * 21, v = k === 'hp' || k === 'atk' || k === 'def' ? fmtInt(S[k]) : pctS(k, S[k]); ut(ST48[k], x, q, 15, UC.mut); ut(v, x + cw, q, 15, '#ffeccb', 'r'); }); a += Math.ceil(K.length / 2) * 21 + 6;
  const T = Object.keys(S.set || {}).filter((k) => S.set[k] >= 2 && TMG[k]); for (const k of T) { if (!dry) { tamD(k, X + 8, a + 8, 6); ut(cas(TMG[k].n) + ' ' + Math.min(4, S.set[k]) + '/4', X + 24, a + 1, 15, TMG[k].c); utf(S.set[k] >= 4 ? TMG[k].d4 : TMG[k].d2, X + 110, a + 2, w - 110, 13.5, '#cdbfc4'); } a += 22; } if (pt) return a + 12 - y; }
  if (!pt) { if (!dry) rule47(a, X, w); a += 8; } const by = {}; for (const s of SLOTS) { const it = eqItem(s.k); for (const z of (it && it.a) || []) (by[EFN[z[0]].y] = by[EFN[z[0]].y] || {})[z[0]] = 1; }
  for (const k in YOL48) { if (!by[k]) continue; const q = YOL48[k], on = k === 'kale' || S.act[k], N = Object.keys(by[k]), L = [...listW(N.map((n) => EFN[n].n + (EFN[n].v[0] === EFN[n].v[1] ? '' : ' ' + efNum(n, Math.round(S.af[n] * 10) / 10))), 14, w - 26), ...(on ? [] : wrp('Uyuyor: ' + EFN[q.st].n + ' gibi başlatan bir efsun gerek.', 14, w - 26))].slice(0, 3); if (!dry) { if (on) pxGlow(X + 8, a + 11, 14, q.c, 0.3); uic(YIC48[k], X + 8, a + 11, 7.5, on ? q.c : '#6b5d6c'); ut((k === 'kos' ? 'Koşu' : q.n) + ' yolu', X + 24, a + 2, 16, on ? q.c : '#9a8a98'); ut(N.length + ' efsun', W - 16, a + 3, 13, UC.mut, 'r'); L.forEach((l, i) => ut(l, X + 24, a + 22 + i * 16, 14, on ? '#dccfc4' : '#8a7c88')); } a += 26 + L.length * 16; }
  return a + 12 - y;
}
function suzS48(dry, y) {
  const X = 16, w = W - 32, cw = (w - 18) / 4; let a = y + 20; if (dry) return 300; ut('Tür', X, a, 16, UC.mut); a += 22; ['Hepsi', ...SLOTS.map((s) => SNM48[s.k])].forEach((t, i) => chip48(t, X + (i % 4) * (cw + 6), a + (i >> 2) * 38, cw, 32, 'hcF' + (i - 1), HC.f === i - 1)); a += 84; ut('En az', X, a, 16, UC.mut); a += 22; ['Hepsi', 'Nadir', 'Efsanevi', 'İlahi'].forEach((t, i) => chip48(t, X + i * (cw + 6), a, cw, 32, 'hcR' + i, HC.r === i, i ? RLN[i] : 0)); a += 46; ut('Sırala', X, a, 16, UC.mut); a += 22; const c3 = (w - 12) / 3; ['Güce göre', 'Nadirliğe göre', 'Yeni gelen'].forEach((t, i) => chip48(t, X + i * (c3 + 6), a, c3, 32, 'hcO' + i, HC.o === i)); return 300;
}
// ---- touches
const boom48 = (ids) => { const L = eqL48(), per = L.cols * L.rows; bagL48().slice(HC.pg * per, (HC.pg + 1) * per).forEach((q, i) => { if (ids.includes(q.it.id)) spark47(10 + (i % L.cols) * (L.s + L.gp) + L.s / 2, L.gy + Math.floor(i / L.cols) * (L.s + L.gp) + L.s / 2, RLN[q.it.r], 9, 34); }); };
function pick48(r) { HC.q = r; HC.scr = {}; for (const u of junk48(r === 2 ? 3 : r)) if (r === 2 || ITEM[u].r <= r) HC.scr[u] = 1; HC.s0 = Object.assign({}, HC.scr); HC.ns = (HC.ns || 0) + 1; }   // what is chosen lies first
const bagPg48 = (d) => { const L = eqL48(), pn = Math.max(1, Math.ceil(bagL48().length / (L.cols * L.rows))), n = clamp(HC.pg + d, 0, pn - 1); if (n === HC.pg) { sfx('deny'); return; } HC.pg = n; HC.pt = time; sfx('tab'); };
{ const f = hubButton; hubButton = function (id) {
  if (EQUI.open && !DEVI.open && HUB.tab === 'eq') {
    if (HC.sh && (id === 'eqClose' || id === 'hcX')) { HC.sh = ''; sfx('click'); return true; }
    if (id.startsWith('eqSlot')) { const i = +id.slice(6), it = eqItem(SLOTS[i].k); if (HC.scr) return true; EQUI.slot = i; if (HC.f === i && it || it && Object.keys(bagD48()).every((u) => ITEM[u].slot !== SLOTS[i].k || u === it.id)) { HUB.it = it.id; openS48('it'); } HC.f = i; HC.pg = 0; HC.pt = time; sfx('tab'); return true; }
    if (id.startsWith('hbI')) { const a = id.slice(3), it = ITEM[a]; if (!it) return true; if (HC.scr) { if (SAVE.lock[a] || !SAVE.inv[a]) { sfx('deny'); hubMsg('Kilitli eşya atılmaz', true); } else { if (HC.scr[a]) delete HC.scr[a]; else HC.scr[a] = 1; HC.q = -1; sfx('click'); } return true; } HUB.it = a; EQUI.slot = SLOTS.findIndex((s) => s.k === it.slot); openS48('it'); sfx('click'); return true; }
    if (id === 'hbOn' || id === 'hbOff') { const p = gsPow(), it = hubItem(); f(id); HC.sh = ''; HC.ft = 0; HC.fs = it ? SLOTS.findIndex((s) => s.k === it.slot) : 0; HC.w = gsPow() >= p; if (it && id === 'hbOn') { const L = eqL48(), i = HC.fs; spark47(i < 4 ? 12 + L.cs / 2 : W - 12 - L.cs / 2, L.y0 + (i % 4) * L.pt + L.cs / 2, RLN[it.r], 16, 44); } return true; }
    if (id === 'hbSm') HC.sh = '';
  }
  if (!id.startsWith('hc') || !EQUI.open) { if (/^hbT|^eqClose|^nv/.test(id)) { HC.sh = ''; HC.scr = null; } if (/^hbE\d$/.test(id)) { HC.ef = +id[3]; sfx('click'); return true; } if (id === 'hbEf') { const it = hubItem(), z = it && it.a[HC.ef]; if (z && efForge(it, HC.ef)) { HUB.fx = { t: 0, ok: true }; sfx('gong'); buzz([15, 20, 40]); hubMsg('Yeni efsun: ' + EFN[it.a[HC.ef][0]].n); eqRebuild(); } else { sfx('deny'); hubMsg('Malzeme ya da altın yetmiyor', true); } return true; } return f(id); }
  const k = id[2], n = id.slice(3); switch (id) {
    case 'hcNil': return true; case 'hcX': HC.sh = ''; return true; case 'hcP0': case 'hcP1': HC.tt = id === 'hcP1'; sfx('tab'); return true; case 'hcTot': HC.tt = false; openS48('tot'); sfx('tab'); return true; case 'hcSuz': openS48('suz'); sfx('tab'); return true; case 'hcAll': HC.f = -1; HC.r = 0; HC.pg = 0; HC.pt = time; sfx('click'); return true;
    case 'hcPp': bagPg48(-1); return true; case 'hcPn': bagPg48(1); return true;
    case 'hcAt': pick48(1); HC.pg = 0; HC.pt = time; UND48 = null; sfx('tab'); return true; case 'hcNo': HC.scr = null; HC.pt = time; sfx('click'); return true;
    case 'hcGo': { const L = Object.keys(HC.scr || {}); if (!L.length) return true; boom48(L); HC.scr = null; scrap48(L); HC.pt = time + 0.2; return true; }
    case 'hcOne': { const it = hubItem(); if (!it || SAVE.lock[it.id]) return true; boom48([it.id]); HC.sh = ''; scrap48([it.id]); return true; }
    case 'hcUn': if (undo48()) { hubMsg('Eşyalar geri geldi'); HC.pt = time; } else { sfx('deny'); hubMsg('Malzemeyi harcadın, geri alınamaz', true); } return true;
    case 'hcLock': { const it = hubItem(); if (it) { if (SAVE.lock[it.id]) delete SAVE.lock[it.id]; else SAVE.lock[it.id] = 1; writeSave(); sfx('equip'); buzz(12); } return true; }
  }
  if (k === 'F') { HC.f = +n; HC.pg = 0; HC.pt = time; sfx('click'); } else if (k === 'R') { HC.r = +n; HC.pg = 0; HC.pt = time; sfx('click'); } else if (k === 'O') { HC.o = +n; HC.pg = 0; HC.pt = time; sfx('click'); } else if (k === 'Q') { pick48(+n); HC.pg = 0; sfx('click'); } return true;
}; }
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (EQUI.open && HC.sh) { HC.sh = ''; return true; } if (EQUI.open && HC.scr) { HC.scr = null; return true; } return mb(); }; }
{ const f = hubOpen; hubOpen = function (t) { f(t); Object.assign(HC, { f: -1, r: 0, o: 0, pg: 0, sh: '', scr: null, pt: time }); }; }
{   // a sideways swipe turns the page of the bag; a downward one closes the sheet
  let sw = null; const on = () => STATE === 'menu' && EQUI.open && HUB.tab === 'eq' && !CHO.on && !DEVI.open;
  cvs.addEventListener('pointerdown', (e) => { sw = on() ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null; });
  cvs.addEventListener('pointermove', (e) => { if (!sw || e.pointerId !== sw.id || !on()) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y, m = cvs.getBoundingClientRect().width * 0.12; if (HC.sh) { if (dy > m && dy > Math.abs(dx) * 1.4) { sw = null; if (ptr) ptr.swiped = true; HC.sh = ''; } } else if (Math.abs(dx) > m && Math.abs(dx) > Math.abs(dy) * 1.4) { sw = null; if (ptr) ptr.swiped = true; bagPg48(dx < 0 ? 1 : -1); } });
  cvs.addEventListener('pointerup', () => { sw = null; });
}
// ---- DEMİRCİ → Efsun: choose one, it is forged into another
function smEf48(it, y, by, price) {
  const L = it.a || [], S = gsNow(), rh = Math.min(33, (by - 34 - y - 6) / Math.max(1, L.length)); if (!L.length) { ut('Bu eşyada efsun yok.', W / 2, y + 60, 17, UC.txt, 'c'); return; } HC.ef = Math.min(HC.ef, L.length - 1);
  L.forEach((z, i) => { const a = y + 4 + i * rh, on = i === HC.ef, E_ = EFN[z[0]], q = YOL48[E_.y], lv = efLive(z[0], S), v = E_.v[0] === E_.v[1] ? '' : efNum(z[0], efV(z[0], z[1], it.r)); if (on) ubx(14, a, W - 28, rh - 3, 5, '#3b2a38', '#2a1e2d', G47, 1.2); uic(YIC48[E_.y], 32, a + rh / 2 - 1, 7, lv ? q.c : '#6b5d6c'); ut(E_.n, 48, a + rh / 2 - 8, 16, lv ? q.c : '#9a8a98'); ut(v, W - 26, a + rh / 2 - 8, 16, '#ffeccb', 'r'); BTNS.push({ x: 10, y: a - 1, w: W - 20, h: rh, id: 'hbE' + i }); });
  const C = efC48(it), ok = canPay(C); price(C, by - 28); ubt('EFSUNU DEĞİŞTİR', 18, by, W - 36, 50, 'hbEf', ok ? 'p' : 'x', { px: 20 });
}
