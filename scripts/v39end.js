/* ===================== V39 · WHAT THE ROAD GAVE =====================
   The end of a run: where on the road you fell and how far his gate was, everything you brought home, the level filling up, and the nearest thing
   worth doing next (one tap away). */
const GN = { xp0: 0, best0: 0, bd0: 0, pw0: 0, it: [], m: [0, 0, 0], k: 0, snd: -1, G: null, gt: -1 };
function gnStart() { Object.assign(GN, { xp0: SAVE.xp || 0, best0: SAVE.best || 0, bd0: SAVE.bestDist || 0, it: [], m: mats().slice(0, 3), snd: -1, G: null, gt: -1, k: 1 }); }
const _chestGive__v39 = chestGive;
chestGive = (it) => { const r = _chestGive__v39(it); if (GN.k && it && GN.it.length < 12) GN.it.push([it, r.kind]); return r; };
const gnMat = () => mats().slice(0, 3).map((v, i) => Math.max(0, v - (GN.m[i] || 0)));
// ---- what is near: { k: how near (1 = now), ic, t: title, d: what it takes, id: button, b: its word }
function goals39() {
  const G = [], M = mats(), v = lvOf(SAVE.xp), w = Math.max(0, Math.floor(dist / WORLD_LEN)), into = dist - w * WORLD_LEN, gate = lndBs(w);
  if (atFree() > 0) G.push({ k: 1, p: 5, ic: 'man', t: atFree() + ' nitelik puanın boşta', d: 'Dağıt, hemen güçlen', id: 'uiAt' });
  if (treePts() > 0) G.push({ k: 1, p: 4, ic: 'star', t: treePts() + ' yetenek puanın boşta', d: 'Yeni bir yetenek aç', id: 'uiSk' });
  if (hubBetter()) G.push({ k: 1, p: 6, ic: 'shirt', t: 'Çantanda daha iyisi var', d: 'Kuşan, gücün artsın', id: 'uiEq' });
  { let b = null; for (const s of SLOTS) { const it = eqItem(s.k), u = it && itUp(it.id); if (!it || u >= 15) continue; const C = SMITH.cost(it, u); let q = 1, miss = ''; C.m.forEach((n, i) => { if (n && M[i] < n) { const r = M[i] / n; if (r < q) { q = r; miss = fmtInt(n - M[i]) + ' ' + cas(MAT_N[i]).toLocaleLowerCase('tr-TR') + ' daha'; } } }); if (C.g > SAVE.coins) { const r = SAVE.coins / C.g; if (r < q) { q = r; miss = fmtInt(C.g - SAVE.coins) + ' altın daha'; } } const sc = q * 10 - u * 0.12; if (!b || sc > b.sc) b = { sc, q, miss, it, u }; }
    if (b) G.push({ k: b.q, p: 3, ic: 'anvil', im: b.it, t: cas(b.it.n) + ' +' + (b.u + 1), d: b.q >= 1 ? 'Malzemen tamam, demirci bekliyor' : b.miss, id: b.q >= 1 ? 'uiSm' : '' }); }
  if (v.need) G.push({ k: v.x / v.need, p: 2, ic: 'cup', t: 'Seviye ' + (v.L + 1), d: fmtInt(v.need - v.x) + ' deneyim daha', id: '' });
  if (SAVE.yq && YQ.r) for (let i = 0; i < 3; i++) if (!SAVE.yq.dn[i]) { const g = yqGoal(i), q = Math.min(g, Math.floor(yqVal(SAVE.yq.ids[i]))); if (q > 0 && q < g) G.push({ k: q / g * 0.9, p: 1, ic: 'scroll', t: cas(yqText(i)), d: fmtInt(q) + ' / ' + fmtInt(g), id: '' }); }
  void into; void gate; return G.sort((a, b) => (b.k >= 1) - (a.k >= 1) || (a.k >= 1 ? b.p - a.p : b.k - a.k)).slice(0, 4);
}
const ease3 = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
function gnRoad(y, h) {   // the land as a line: the start, the best so far, the place of the fall, the gate
  const w = Math.max(0, Math.floor(dist / WORLD_LEN)), into = dist - w * WORLD_LEN, gate = lndBs(w), x0 = 24, x1 = W - 58, k = ease3((overT - 0.25) / 1.1), u = Math.min(1, into / gate), x = x0 + (x1 - x0) * u * k, ly = y + h - 21, left = Math.max(0, Math.round(gate - into)), bk = lndKind(w), im = bossImg(bk), bn = typeof BOS[bk] === 'object' ? cas(BOS[bk].n) : 'Patron';
  crd(y, h, 'a'); ut(kmS(dist), 22, y + 9, 20, '#c4e8f6', 'l', true, true); const t = left > 0 ? (W < 350 ? 'Kapıya ' : bn + ' kapısına ') + left + ' m' : bn + ' kapısındaydın'; utf(t, x1 - 6, y + 13, x1 - 40 - uiW(kmS(dist), 20), 14, u > 0.8 ? '#ffd86a' : UC.txt, 'r');
  ctx.fillStyle = 'rgba(12,6,8,0.75)'; ctx.fillRect(x0 - 2, ly - 3, x1 - x0 + 4, 7); for (let i = 0; i * 9 < x1 - x0; i++) { ctx.fillStyle = 'rgba(236,206,146,0.3)'; ctx.fillRect(x0 + i * 9, ly, 5, 1); } ctx.fillStyle = '#c8782a'; ctx.fillRect(x0, ly - 1, x - x0, 3); ctx.fillStyle = '#ffd486'; ctx.fillRect(x0, ly - 1, x - x0, 1);
  if (GN.bd0 > w * WORLD_LEN && GN.bd0 < w * WORLD_LEN + gate && Math.abs(GN.bd0 - dist) > 20) { const b = Math.round(x0 + (x1 - x0) * (GN.bd0 - w * WORLD_LEN) / gate); ctx.fillStyle = '#e3d5c9'; ctx.fillRect(b, ly - 12, 1, 14); ctx.fillStyle = '#8fd0f0'; ctx.fillRect(b + 1, ly - 12, 7, 5); }
  { const s = 38, bx = x1 + 1, by = ly - 25; ubx(bx, by, s, s, 5, '#5a2430', '#2a1016', u > 0.8 ? '#ffd86a' : 'rgba(236,206,146,0.5)', 1.4); if (im) bimg(im, bx + 2, by + 2, s - 4, s - 4); }
  { const a = Math.round(x), j = k < 1 ? Math.abs(Math.sin(overT * 14)) * 3 : 0; ctx.fillStyle = 'rgba(12,6,8,0.8)'; ctx.fillRect(a - 5, ly - 14 - j, 11, 13); ctx.fillStyle = '#d8382c'; ctx.fillRect(a - 4, ly - 7 - j, 9, 6); ctx.fillStyle = '#f0c8a0'; ctx.fillRect(a - 2, ly - 11 - j, 5, 4); ctx.fillStyle = '#d8dce8'; ctx.fillRect(a - 3, ly - 13 - j, 7, 3); }
  return y + h + 6;
}
function gnTiles(y, h) {   // what he brought home, one after another
  const M = gnMat(), L = [{ c: '#ffe2a4', v: coinsRun, n: 'altın', f: (x, a, s) => pxCoin(x - s / 2, a - s / 2, s) }, { c: '#ffd86a', v: XPR.run, n: 'deneyim', f: (x, a, s) => uic('star', x, a, s * 0.46, '#ffd86a') }];
  if (NEB.shardsRun > 0) L.push({ c: '#e4c8ff', v: NEB.shardsRun, n: 'yıldız tozu', f: (x, a, s) => dia(x, a, s * 0.36, '#c89aff') }); M.forEach((v, i) => { if (v > 0) L.push({ c: MAT_C[i], v, n: cas(MAT_N[i]).toLocaleLowerCase('tr-TR'), f: (x, a, s) => { const c = matPic(i); if (c) pxImg(c, x - s * 0.62, a - s * 0.62, s * 1.24, s * 1.24); } }); });
  GN.it.slice(-3).forEach(([it, kd]) => L.push({ it, kd })); const n = Math.min(L.length, 5), g = 5, cw = (W - 16 - (n - 1) * g) / n;
  for (let i = 0; i < n; i++) { const t0 = 0.7 + i * 0.2, u = clamp((overT - t0) / 0.22, 0, 1), x = 8 + i * (cw + g), q = L[i]; skn('b', x, y, cw, h); if (u <= 0) continue; if (GN.snd < i) { GN.snd = i; sfx(q.it ? 'equip' : 'coin'); } const b = 1 + 0.35 * Math.sin(u * PI) * (1 - u), s = Math.min(24, h - 32) * b;
    if (q.it) { const c = Math.min(h - 22, cw - 10); pxGlow(x + cw / 2, y + c / 2 + 4, c * 0.8, RLN[q.it.r], 0.5); ucell(q.it, x + cw / 2 - c / 2, y + 4, c, { up: 0, tam: false }); ut(q.kd === 'new' ? 'yeni' : 'güçlendi', x + cw / 2, y + h - 15, 12, UC.ok, 'c'); continue; }
    pxGlow(x + cw / 2, y + h * 0.3, 26, q.c, 0.3 * u); q.f(x + cw / 2, y + 6 + Math.min(24, h - 32) / 2, s); const v = Math.round(q.v * ease3((overT - t0) / 0.7)); ut('+' + fmtInt(v), x + cw / 2, y + h - 30, fitPx('+' + fmtInt(q.v), 16, cw - 8), q.c, 'c', true); ut(q.n, x + cw / 2, y + h - 14.5, fitPx(q.n, 12, cw - 5), UC.mut, 'c'); }
  return y + h + 7;
}
function gnXp(y) {   // the level fills up from where it was
  const k = ease3((overT - 1.2) / 1.2), xp = GN.xp0 + (Math.max(SAVE.xp, GN.xp0) - GN.xp0) * k, v = lvOf(xp), L0 = lvOf(GN.xp0).L, up = v.L > L0, s = 'Seviye ' + v.L; if (up && GN.k < 2) { GN.k = 2; sfx('record'); } ut(s, 14, y, 15, up ? '#ffe9a8' : UC.gold, 'l', true); const a = uiW(s, 15) + 24, t = up ? 'Seviye atladın!' : v.need ? '+' + fmtInt(XPR.run) : 'En üst', b = uiW(t, 13) + 10; ubar(a, y + 2, W - a - b - 14, 9, v.need ? v.x / v.need : 1, up ? '#fff0b0' : '#ffd486', '#c8782a'); ut(t, W - 14, y + 1, 13, up ? UC.ok : UC.mut, 'r'); return y + 24;
}
function gnGoals(y, room, max) {   // the nearest things to do; the whole row is the button when it can be done now
  if (!GN.G || GN.gt !== STATE + SAVE.xp) { GN.gt = STATE + SAVE.xp; GN.G = goals39(); } const rh = 46, n = Math.min(GN.G.length, max || 3, Math.floor((room - 20) / (rh + 5))); if (n < 1) return y; ut('Sırada ne var?', 14, y, 14, UC.gold, 'l', true); y += 20;
  for (let i = 0; i < n; i++) { const g = GN.G[i], now = g.k >= 1 && g.id, u = ease3((overT - 1.5 - i * 0.14) / 0.3), x = 8 + (1 - u) * 40, w = W - 16; if (u <= 0) { y += rh + 5; continue; } ctx.globalAlpha = u; skn(now ? 'g' : 'b', x, y, w, rh); if (g.im) itImg(g.im, x + 7, y + 5, 36); else uic(g.ic, x + 25, y + rh / 2, 13, now ? '#eaffdc' : '#e8cfa4'); const aw = now ? 62 : uiW('%' + Math.floor(g.k * 100), 16) + 12;
    utf(g.t, x + 50, y + 8, w - 60 - aw, 15, now ? '#f4ffe8' : UC.txt, 'l', true); if (now) utf(g.d, x + 50, y + 27, w - 60 - aw, 13, '#d4f0c0'); else { utf(g.d, x + 50, y + 24, w - 60 - aw, 13, UC.mut); ubar(x + 50, y + 38, w - 64 - aw + 4, 3.6, g.k * ease3((overT - 1.7) / 0.6), '#ffd486', '#c8782a'); }
    if (now) { const p = 1 + 0.06 * Math.sin(time * 5); ubx(x + w - 62, y + 9, 52, rh - 18, 5, '#ffd27a', '#c87a2a', '#fff2cc', p); ut('GİT', x + w - 36, y + rh / 2 - 7, 15, '#3a1c0c', 'c'); BTNS.push({ x: 8, y, w, h: rh, id: g.id }); } else ut('%' + Math.floor(g.k * 100), x + w - 12, y + rh / 2 - 8, 16, g.k > 0.75 ? '#ffd86a' : UC.mut, 'r', true); ctx.globalAlpha = 1; y += rh + 5; }
  return y;
}
const _drawFrOver__v39 = drawFrOver;
drawFrOver = () => {
  const live = LIVE.st === 'done' && LIVE.ids.length; if (live || RACE.res || !GN.k) return _drawFrOver__v39(); dim(); block();
  const th = themeAt(Math.max(0, dist)), loss = !!FG.loss, xs = (GATE.on && GATE.res) || (WK.on && WK.res) || (DAY.on && DAY.res) ? 56 : 0, bot = H - 120, low = H < 720, rh = low ? 62 : 70, tl = low ? 60 : 70, base = 61 + rh + 6 + tl + 7 + 24 + xs + (loss ? 210 : 71), sp = bot - base, y0 = Math.round(clamp(loss ? sp : sp - (low ? 51 : 102), 84, loss ? 220 : H * 0.36)); let y = y0;
  bkd('d' + th, 0, y, { ay: 0.55 }); { const im = scn('d' + th); if (im) { const z = Math.max(2, Math.ceil(W / 220)), s = Math.ceil(y / z); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 0, clamp(70 - s / 2, 0, 130 - s), 220, s, Math.round(W / 2 - 110 * z), 0, 220 * z, s * z); } } pxFade(0, 0, W, y, '#1a0e12', 0.1, 0.96, 1.4); kilim(y, true);
  { const px = fitPx('YOLCULUK BİTTİ', 32, W - 40); ut('YOLCULUK BİTTİ', W / 2, y - 56, px, UC.hi, 'c', true, true); utf(tcs(dthTxt()).replace(/ [A-ZÇĞİÖŞÜ]/g, (m) => m.toLocaleLowerCase('tr-TR')) + ' · ' + tcs(THEME_NAME[th]), W / 2, y - 23, W - 30, 14, '#ffc2a0', 'c', true); } y += 20;
  const s = fmtInt(Math.floor(score * ease3(overT / 0.9))), rec = newRecord && overT > 0.8; if (rec) pxGlow(W / 2, y + 16, 130, '#ecb95c', 0.4 + 0.12 * Math.sin(time * 4), 0.4); { const f = fmtInt(score), px = fitPx(f, 34, W * 0.5); ut(s, 14, y + (34 - px) / 2, px, UC.hi, 'l', true, true); } if (rec) { const w = 118; ubx(W - 14 - w, y + 5, w, 24, 5, '#ffe2a0', '#d99a48', '#fff6dc', 1.2); ut('YENİ REKOR!', W - 14 - w / 2, y + 10.5, 14, '#3a1c0c', 'c'); } else { ut('En iyi puan', W - 14, y + 1, 12.5, UC.mut, 'r'); ut(fmtInt(Math.max(GN.best0, SAVE.best)), W - 14, y + 15, 17, UC.txt, 'r', true); } y += 41;
  y = gnRoad(y, rh); y = gnTiles(y, tl); y = gnXp(y); if (xs) y = frStrip(y);
  if (loss && bot - y > 150) { const h = Math.min(214, bot - y - 4); lossCard(FG.loss, 8, y, W - 16, h, h > 200); } else gnGoals(y, bot - y, 4);
  ubt('TEKRAR KOŞ', 8, H - 114, W - 16, 56, 'retry', 'p', { px: 26 }); twoB(H - 50, 40, [['ANA MENÜ', 'menu'], ['PAYLAŞ', 'ghShareLast']]);
};
