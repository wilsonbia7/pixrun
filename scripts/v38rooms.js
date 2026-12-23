/* ===== V38 · every page is a real place. The pictures come from Blender (art/v38/rooms.py → v38roomart.js), 300 x 650 art pixels, and lie on the
   same grid as everything else. A page says pbg('place'); bkd() on that page then only tells where the place's floor line (the edge of the counter,
   the foot of the fire) comes to lie, the rest of the page stands on what is below it. On entering, the camera goes in; what lives in a room moves:
   the smith strikes, fires burn, the merchant breathes. The hero's own pages (gear, dress, the maker) have the tent behind the 3D body: homeMat.
   ASSET SLOT (places): ROOMS (pictures), RMD (floor line, lights, what moves how) ===== */
// f: floor line (picture row) · g: lights [x, y, r, colour] · s: where sparks rise [x, y, half width] · m: how a moving part runs: [frames, length of each in s] · c: what lies below the picture
const RMD = {
  demir: { f: 241, g: [[240, 214, 58, '#ff7a2a'], [20, 80, 34, '#ffb050'], [156, 205, 26, '#ffc060']], s: [240, 190, 22], m: { usta: [[0, 1, 2, 3, 0], [0.62, 0.07, 0.13, 0.26, 0.20]], ates: 7 }, c: '#1a0c0a' },
  pazar: { f: 241, g: [[70, 50, 38, '#ffb060'], [230, 50, 38, '#ffd060']], m: { tuccar: [[0, 1], [1.7, 1.5]] }, c: '#1c0e0c' },
  cadir: { f: 318, g: [[68, 146, 36, '#ffc060'], [230, 142, 36, '#ffc060']], c: '#3a1820' },
  yurt: { f: 322, g: [[150, 288, 62, '#ff8a34'], [48, 152, 32, '#ffc060'], [272, 150, 32, '#ffc060']], s: [150, 250, 16], m: { ates: 7 }, c: '#3a1820' },
  meydan: { f: 306, g: [[31, 200, 40, '#ff7a2c'], [270, 200, 40, '#ff7a2c'], [150, 240, 66, '#ff3a1a']], s: [31, 188, 10], m: { mesA: 7, mesB: 8 }, c: '#3a1814' },
  magara: { f: 332, g: [[5, 150, 34, '#ffa040'], [294, 150, 34, '#ffa040'], [150, 290, 60, '#ffd070']], c: '#1c0e24' },
  oba: { f: 318, g: [[66, 292, 60, '#ff8a34'], [127, 201, 24, '#ffc060'], [208, 192, 22, '#ffc060'], [66, 250, 40, '#ffa040']], s: [66, 260, 14], m: { ates: 7 }, c: '#12222a' },
  masa: { f: 192, g: [[14, 172, 40, '#ffb050'], [287, 180, 36, '#ffb050']], c: '#2a120c' },
  ata: { f: 312, g: [[150, 158, 44, '#ffc060'], [150, 285, 50, '#ffa850']], c: '#141c30' } };
const RMI = {}, RM = { n: '', t: 1, at: -9, y: {}, k: '', fr: -1 };
function roomImg(n, k) { const q = n + (k || ''); let i = RMI[q]; if (!i) { const R = ROOMS[n]; if (!R) return null; i = RMI[q] = new Image(); i.src = 'data:image/webp;base64,' + (k ? R.p[k][5] : R.i); } return i.complete && i.naturalWidth ? i : null; }
const roomSoon = () => { const L = Object.keys(ROOMS); let i = 0; const go = () => { const n = L[i++]; if (!n) return; roomImg(n); for (const k in ROOMS[n].p || {}) roomImg(n, k); setTimeout(go, 160); }; setTimeout(go, 1500); }; roomSoon();
function roomFrame(m, n) {   // which picture of a moving part is due
  if (typeof m === 'number') { const t = Math.floor(time * m); return (t * 7 + (t >> 2)) % n; } const [F, D] = m; let s = 0; for (const d of D) s += d; let t = time % s; for (let i = 0; i < F.length; i++) { if (t < D[i]) return F[i]; t -= D[i]; } return F[0];
}
function room(n, y1, o) {   // the place n, its floor line at y1 of the page
  o = o || {}; const D = RMD[n], im = roomImg(n), u = auU(), aw = W / u, ah = H / u; ctx.fillStyle = D.c; ctx.fillRect(0, 0, W, H); if (!im) return; const iw = im.naturalWidth, ih = im.naturalHeight;
  const ox = Math.round((aw - iw) / 2), oy = Math.min(70, Math.round(y1 / u) - D.f), X = snp(ox * u), Y = snp(oy * u); ctx.save(); ctx.imageSmoothingEnabled = false;
  if (o.z < 1) { const z = Math.max(o.z, aw / iw, y1 / Math.max(1, y1 - oy * u)); if (z < 1) { ctx.translate(W / 2, y1); ctx.scale(z, z); ctx.translate(-W / 2, -y1); } }
  const put = () => { ctx.drawImage(im, X, Y, iw * u, ih * u); const end = oy + ih; if (end < ah * 1.12) { const m = Math.min(ih - D.f - 4, Math.ceil(ah * 1.12 - end) + 2); ctx.save(); ctx.translate(0, Y + ih * u); ctx.scale(1, -1); ctx.drawImage(im, 0, ih - m, iw, m, X, -m * u, iw * u, m * u); ctx.restore(); } if (oy > 0) { ctx.save(); ctx.translate(0, Y); ctx.scale(1, -1); ctx.drawImage(im, 0, 0, iw, oy + 1, X, 0, iw * u, (oy + 1) * u); ctx.restore(); } };
  put(); if (ox > 0) for (const x of [X, X + iw * u]) { ctx.save(); ctx.beginPath(); ctx.rect(x === X ? 0 : x, 0, W - X - iw * u + u, H); ctx.clip(); ctx.translate(2 * x, 0); ctx.scale(-1, 1); put(); ctx.restore(); }   // wider or taller than the picture: its edges go on, mirrored
  const P = ROOMS[n].p; for (const k in P || {}) { const [x, y, w, h, c] = P[k], q = roomImg(n, k); if (q) ctx.drawImage(q, roomFrame(D.m[k], c) * w, 0, w, h, snp(X + x * u), snp(Y + y * u), w * u, h * u); }
  D.g.forEach(([x, y, r, c], i) => pxGlow(X + x * u, Y + y * u, r * u, c, 0.13 + 0.16 * pbreath(i), 0.9));
  if (D.s) for (let i = 0; i < 11; i++) { const t = (time * (0.16 + 0.04 * (i % 4)) + i * 0.173) % 1, x = D.s[0] + Math.sin(i * 7.3) * D.s[2] + Math.sin(t * 5 + i) * 7 * t, y = D.s[1] - t * (90 + 13 * (i % 5)); ctx.globalAlpha = t > 0.75 ? 0.45 : 1; ctx.fillStyle = i % 3 ? '#ffb050' : '#fff0b0'; ctx.fillRect(snp(X + Math.round(x) * u), snp(Y + Math.round(y) * u), u, u); }
  for (let i = 0; i < 9; i++) { const t = (time * 0.035 * (1 + (i % 3) * 0.4) + i * 0.111) % 1, x = (i * 37.7 + t * 40 + Math.sin(time * 0.4 + i) * 5) % aw, y = (D.f + oy) * (0.25 + 0.75 * ((i * 0.37) % 1)) + Math.sin(time * 0.3 + i * 2) * 9; ctx.globalAlpha = 0.34 * Math.sin(t * PI); ctx.fillStyle = '#ffe0b0'; ctx.fillRect(snp(Math.round(x) * u), snp(Math.round(y) * u), u, u); }   // dust in the light
  ctx.globalAlpha = 1; ctx.restore(); pxFade(0, y1, W, Math.max(1, H - y1), '#0c050c', 0.06, 0.5);
}
function pbg(n, key) {   // the ground of a page
  n = n || 'masa'; const D = RMD[n], k = key || n, dt = Math.min(0.05, frameDt || 1 / 60); if (RM.n !== n || time - RM.at > 0.25 || time < RM.at) { RM.t = 0; RM.n = n; } RM.at = time; RM.k = k; RM.full = true; RM.t = Math.min(1, RM.t + dt / 0.6);
  const e = 1 - Math.pow(1 - RM.t, 3), y = RM.y[k] === undefined ? D.f * auU() - 34 * auU() : RM.y[k]; room(n, y, { z: 0.9 + 0.1 * e }); if (RM.t < 0.6) { ctx.fillStyle = 'rgba(14,6,12,' + (0.85 * Math.pow(1 - RM.t / 0.6, 1.5)).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}
const RMN = { pazar: 'pazar', demirci: 'demir', yurt: 'yurt', oba: 'oba', meydan: 'meydan', magara: 'magara' };
function bkd(n, y, h, o) {   // on a page that is a place: its floor line comes to the foot of this strip. Anywhere else: a window onto the place
  if (!RMN[n]) return bkd__v37(n, y, h, o); if (RM.full && RM.at === time) { RM.y[RM.k] = Math.round(y + h); return null; } const q = RMN[n], H0 = H; ctx.save(); ctx.beginPath(); ctx.rect(0, Math.round(y), W, Math.round(h)); ctx.clip(); H = y + h; try { room(q, y + h * (o && o.foot === 1 ? 0.92 : 0.98)); } finally { H = H0; }
  pxFade(0, y, W, Math.min(60, h * 0.4), '#1d0f13', 0.6, 0); if (!(o && o.foot === 0)) { const f = Math.min(70, h * 0.36); pxFade(0, y + h - f, W, f, (o && o.fc) || '#1a0e12', 0, 1, 0.8); } ctx.restore(); return null;
}
function pxBand(y, h, a) { pxFade(0, y - h, W, h, '#160a10', 0, a); pxFade(0, y, W, h * 0.6, '#160a10', a, 0); }   // a dark breath behind words that stand on a place
// ---- the smithy: the counter carries the chosen blade, large; below it what the next step brings, the seven things he wears, the stamp and the extras
function hubSm(y0) {
  let it = hubItem(); if (!it) { const s = SLOTS.find((q) => eqItem(q.k)); if (s) { it = eqItem(s.k); HUB.it = it.id; } } if (!it) { RM.y.sm = y0 + 220; ut('Önce bir eşya kuşan.', W / 2, y0 + 250, 16, UC.txt, 'c', true); return; }
  const u = itUp(it.id), mx = u >= 15, A = statRows(it, u), B = mx ? A : statRows(it, u + 1), all = H - y0, low = all < 520, tH = low ? 122 : 146, cs = (W - 20 - 6 * 5) / 7, ph = low ? 84 : 124, rh = low ? 15 : 19, rn = low ? 1 : Math.min(A.length, 4), sh_ = 10 + rn * rh + (low ? 86 : 104), sc = clamp(all - tH - cs - ph - sh_ - 26, 26, 250), F = HUB.fx, ft = F ? (F.t += frameDt || 1 / 60) : 9, y1 = y0 + sc; RM.y.sm = Math.round(y1); if (ft > 1.2) HUB.fx = null;
  { let w = 14; const M = mats(); for (let i = 0; i < 3; i++) w += 37 + uiW(fmtInt(M[i]), 12); let x = (W - w) / 2 + 10; skn('T', (W - w) / 2, y0 + 1, w, 25); for (let i = 0; i < 3; i++) x += matC(i, x, y0 + 3.5, M[i]) + 8; }
  // the blade on the counter
  const is = ph + clamp(sc - 40, 0, 46), sh = ft < 0.25 ? Math.sin(ft * 90) * 4 * (1 - ft / 0.25) : 0, ix = 12 + is / 2, iy = y1 + ph - 4 - is / 2, C_ = RLN[it.r], nx = 12 + is + 12, nw = W - nx - 12; skn('r', 6, y1 + ph * 0.42, W - 12, ph * 0.58, '#d8a050'); pxGlow(ix, iy, is * 0.7, C_, 0.72 + 0.1 * Math.sin(time * 2)); itImg(it, ix - is / 2 + sh, iy - is / 2 + (ft < 0.12 ? 3 : 0), is);
  { const px = fitPx(it.n, low ? 16 : 19, nw), a = '+' + u, b = mx ? '' : '+' + (u + 1), yy = y1 + (low ? 4 : 10), q = low ? 22 : 30; pxFade(nx - 14, yy - 10, W - nx + 14, ph * 0.42 - (yy - y1) + 10, '#140a0e', 0.1, 0.6); ut(it.n, nx, yy, px, C_, 'l', true, true); ut(a, nx, yy + (low ? 21 : 28), q, '#fff4d8', 'l', true, true); const o = uiW(a, q, true) + 10; if (b) { uarrS(nx + o + 7, yy + (low ? 21 : 28) + q * 0.36, q * 0.3); ut(b, nx + o + 24, yy + (low ? 21 : 28), q, '#ffd45a', 'l', true, true); }
    const zy = y1 + ph - (low ? 27 : 38); if (mx) ut('Son kademe', nx, zy, 16, '#ffd45a', 'l', true); else if (SAVE.eq[it.slot] === it.id) { const p = gsPow(), d = gsCalc(null, { up: { [it.slot]: u + 1 } }).pw; uic('fire', nx + 7, zy + 5, 7, '#ffb050'); const s = fmtInt(p); ut(s, nx + 18, zy - 1, 15, '#ffe9bf', 'l', true); const o = uiW(s, 15) + 26; uarrS(nx + o + 6, zy + 5, 5); ut(fmtInt(d), nx + o + 18, zy - 1, 15, UC.ok, 'l', true); } else ut('Üstünde değil', nx, zy, 14, '#f0c8a8', 'l', true);
    const nb = [5, 10, 15].find((q) => u < q); if (!low && nb && itSubs(it)[nb / 5 - 1]) ut('+' + nb + ': ek özellik 1,5 kat', nx, zy + 17, 12.5, '#ffd8a8', 'l', true); }
  let y = y1 + ph + 6; SLOTS.forEach((sl, i) => { const q = eqItem(sl.k), x = 10 + i * (cs + 5); ucell(q, x, y, cs, { sel: q && HUB.it === q.id, g: SLG[sl.k], tam: false }); if (q) { const v = itUp(q.id); if (v < 5 && canPay(SMITH.cost(q, v))) udot(x + cs - 5, y + 5); BTNS.push({ x: x - 2, y, w: cs + 4, h: cs, id: 'hbK' + i }); } }); y += cs + 6;
  // what the next step brings, and the blow
  crd(y, sh_, 'a'); let yy = y + 10; A.slice(0, rn).forEach((r, i) => { ut(cas(upc(GSTN[r[0]])), 22, yy, 14, r[2] ? UC.mut : UC.txt); const v = pctS(r[0], r[1]), n = pctS(B[i][0], B[i][1]), ch = v !== n, w = uiW(n, 15); if (ch) { ut(n, W - 22, yy - 0.5, 15, UC.ok, 'r', true); uarrS(W - 22 - w - 12, yy + 5, 4.5); ut(v, W - 22 - w - 24, yy, 14, UC.txt, 'r'); } else ut(v, W - 22, yy, 14, UC.txt, 'r'); yy += rh; });
  if (!mx) { const ch = smCh(it, u), C = SMITH.cost(it, u), ok = canPay(C), c = ch >= 80 ? '#a8e87a' : ch >= 45 ? '#ffd86a' : '#ff9a6a', cy = y + sh_ - (low ? 82 : 98); ut('Başarı', 22, cy + 1, 13, UC.mut); ubar(70, cy + 3, W - 146, 8, ch / 100, c, ch >= 80 ? '#4a9a3a' : ch >= 45 ? '#c8862a' : '#b83a24'); ut('%' + ch, W - 22, cy, 15, c, 'r', true); let x = 20; C.m.forEach((n, i) => { if (n) x += matC(i, x, cy + 17, mats()[i], n) + 10; }); goldC(W - 44 - uiW(fmtInt(C.g), 12.5), cy + 20, C.g, SAVE.coins < C.g); if (!low) utf(u < 5 ? 'Kademe yuvanındır, eşya değişse de kalır.' : 'Tutmazsa bozulmaz, şans 15 artar.', W / 2, cy + 39, W - 44, 12, UC.mut, 'c'); ubt('DÖV', 18, y + sh_ - (low ? 43 : 48), W - 36, low ? 36 : 41, 'hbUp', ok ? 'p' : 'x', { px: 24, ic: (a, b, r) => uic('anvil', a, b, r, ok ? '#fff4d8' : '#8f8798') }); } else ut('Bu yuva en yüksek kademede.', W / 2, y + sh_ - 50, 15, UC.hi, 'c', true);
  if (F && ft < 1.2) smithFx(ix, iy, is, F, ft); y += sh_ + 6;
  // the stamp and the extra properties
  const hw = (W - 24) / 2, hh = H - y - 6, cur = itTam(it), pick_ = HUB.tam || cur, X = 16 + hw, ts = (hw - 20) / 6; skn('a', 8, y, hw, hh); skn('a', X, y, hw, hh); ut('Tamga', 20, y + 9, 13, UC.gold); utf(cas(TMG[pick_].n), 8 + hw - 12, y + 9, hw - 70, 13, TMG[pick_].c, 'r');
  TMK.forEach((k, i) => { const cx = 18 + ts * (i + 0.5), on = k === pick_; ubx(cx - ts / 2 + 1, y + 25, ts - 2, ts - 2, 3, on ? 'rgba(232,194,124,0.34)' : 'rgba(19,9,12,0.6)', null, k === cur ? '#8fe07a' : on ? '#ffe6ac' : UK_.ln, on || k === cur ? 1.6 : 0.8); tamD(k, cx, y + 24 + ts / 2, ts * 0.27); BTNS.push({ x: cx - ts / 2, y: y + 21, w: ts, h: ts + 6, id: 'hbM' + k }); });
  { let q = y + 31 + ts; const room_ = y + hh - 52 - q; if (room_ > 10) q += ulines('2: ' + TMG[pick_].d2, 18, q, hw - 20, 11, UC.txt, 1); if (room_ > 24) ulines('4: ' + TMG[pick_].d4, 18, q, hw - 20, 11, UC.txt, room_ > 38 ? 2 : 1); const ok = pick_ !== cur && canPay(TAMC); ubt(pick_ === cur ? 'TAMGASI BU' : 'TAMGA VUR', 14, y + hh - 33, hw - 12, 27, 'hbTm', ok ? 'g' : 'x', { px: 12.5 }); if (pick_ !== cur) costS(TAMC, 8 + hw / 2, y + hh - 49); }
  ut('Ek özellikler', X + 12, y + 9, 13, UC.gold); itSubs(it).slice(0, low ? 2 : 3).forEach((q, i) => { const Y = y + 28 + i * 16, v = '+' + pctS(q[0], subV(it, q, i, u)); ctx.fillStyle = u >= 5 * (i + 1) ? '#ffd45a' : '#c2a995'; pxDot(X + 14, Y + 4.5); utf(cas(upc(GSTN[q[0]])), X + 21, Y, hw - 36 - uiW(v, 12), 12, UC.txt); ut(v, X + hw - 12, Y, 12, q[1] > 0.85 ? '#ffd45a' : '#f4ead8', 'r'); });
  { const C = subC(it), ok = canPay(C); ubt('YENİDEN DÖV', X + 6, y + hh - 33, hw - 12, 27, 'hbSb', ok ? 'g' : 'x', { px: 12.5 }); costS(C, X + hw / 2, y + hh - 49); }
}
function uarrS(x, y, r) { const u = auU(), n = Math.max(2, Math.round(r / u)); x = snp(x); y = snp(y); ctx.fillStyle = '#1c0a12'; for (let i = -1; i <= n + 1; i++) { const h = n + 1 - i; if (h >= 0) ctx.fillRect(x + (i - n / 2 | 0) * u, y - h * u, u * 1.02, (2 * h + 1) * u); } ctx.fillStyle = '#ffc24a'; for (let i = 0; i <= n; i++) ctx.fillRect(x + (i - n / 2 | 0) * u, y - (n - i) * u, u * 1.02, (2 * (n - i) + 1) * u); }   // now → then
// ---- his own pages: the tent behind the 3D body (homeMat draws it), its lamps on the page
let RMT = null; const RMB = { y: 0, k: '' };
function roomBack(q, e) {   // q: the uniforms of homeMat
  const w = heroWin(), im = !homePlain() && w ? roomImg('cadir') : null; q.rm.value.z = 0; if (!im) return; if (!RMT) { RMT = new THREE.Texture(im); RMT.flipY = false; RMT.generateMipmaps = false; RMT.magFilter = RMT.minFilter = THREE.NearestFilter; RMT.needsUpdate = true; }
  const u = fxc.height / H / HV.u, y = Math.round(w[1] * u); q.tRm.value = RMT; q.dimB.value = 0.3; RMB.y = Math.min(70, y - RMD.cadir.f); q.rm.value.set(Math.round((HV.w - 300) / 2), RMB.y, 1, y - 2);
}
function roomLamps(n) { if (!homeOn()) return; const u = auU(), X = snp(Math.round((W / u - 300) / 2) * u); RMD[n].g.forEach(([x, y, r, c], i) => pxGlow(X + x * u, (y + RMB.y) * u, r * u, c, 0.16 + 0.18 * pbreath(i), 0.9)); }
// ---- the bag: stitched hide under the kilim hem
function hideBox(y) { y = Math.round(y); ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip(); pbg__v37(); ctx.restore(); pxFade(0, y, W, 40, '#0c050c', 0.6, 0); }
