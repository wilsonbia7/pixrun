/* ===================== V43 · THE FIGHT, ONE THUMB =====================
   Swipe = one dash that way (never used up; nothing hurts him while it lasts). Tap = the hero closes in by himself and gives
   his whole combo; the next swipe breaks it off. No stick, nothing to hold. Four seals at the bottom: three skills and the wrath.
   The screen: his name and life on top, one line of words under it (fgWord), your life over the seals.
   ASSET SLOT (fight screen): FGB (the seals' places), WRD43 (which words matter) ===================== */
const HND = { go: 0, n: 0, idle: 0, want: 0 };
const FGB = () => { const g = Math.min(70, (W - 40) / 4), y = H - 42, x0 = W / 2 - g * 1.5, L = []; ['sk0', 'sk1', 'sk2', 'ult'].forEach((id, i) => L.push({ id, x: x0 + g * i, y, r: 25 })); return L; };
function fgDownEv__v35c(e) {
  if (!FG.on || STATE !== 'run') return false; const p = toCanvas(e); audioInit();
  for (let i = BTNS.length - 1; i >= 0; i--) { const b = BTNS[i]; if (b.fg && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { onButton(b.id); return true; } }
  if (FG.ph === 'in') { FG.skip = true; return true; } if (FG.ph !== 'fight') return true;
  let q = ''; for (const b of FGB()) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 7) q = b.id; FGI.p[e.pointerId] = { role: q, x0: p.x, y0: p.y, t: performance.now(), done: false }; if (q) FGI.press[q] = 1; return true;
}
function fgMoveEv(e) {
  const f = FGI.p[e.pointerId]; if (!f) return false; if (f.done) return true; const p = toCanvas(e), dx = p.x - f.x0, dy = p.y - f.y0; if (Math.hypot(dx, dy) < 20) return true;
  f.done = true; const I = FG.inp; I.buf = 'roll'; I.bufT = 0.34; I.fl = [dx, dy, 0.36]; HND.go = 0; HND.n = 0; HND.sw = (HND.sw | 0) + 1; return true;
}
function fgUpEv(e) {
  const f = FGI.p[e.pointerId]; if (!f) return false; delete FGI.p[e.pointerId]; if (f.done || e.type === 'pointercancel' || FG.ph !== 'fight') return true; const I = FG.inp;
  if (f.role) { if (f.role === 'ult' && FH.rage < 100) { sfx('deny'); return true; } I.buf = f.role; I.bufT = 0.34; buzz(8); } else { I.buf = 'atk'; I.bufT = 0.3; fgGo(); } return true;
}
function fgGo() { const h = FH, n = h.wp.st.length; HND.tp = (HND.tp | 0) + 1; HND.go = 2.4; HND.n = h.st === 'atk' ? Math.max(HND.n, 1) + (h.step >= n - 2 ? n : 0) : Math.max(HND.n, n); }   // a tap in the last strokes asks for one more round
const _fgInput__v43 = fgInput; fgInput = function (dt) {
  const h = FH, I = FG.inp; h.rollN = Math.max(h.rollN, 1); _fgInput__v43(dt); if (ARN.auto || window.__fgBot !== undefined || FG.ph !== 'fight') return; I.atk = false; if (h.dead || h.st === 'hurt') { HND.go = 0; HND.n = 0; return; }
  if (I.auto && h.st === 'move' && HND.go <= 0) { HND.go = 0.9; HND.n = 1; }   // the setting: he strikes by himself, you only slip away
  if (HND.go > 0 && HND.n > 0) { HND.go -= dt; const t = fgTarget(h.wp.r); if (!t) { HND.go = 0; return; } const d = D2(h.x, h.z, t.x, t.z) - (t.r || 0.5), R = h.wp.far ? 11 : h.wp.r * 0.95; if (h.st === 'move') { if (d > R) { fgSteer(t.x - h.x, t.z - h.z, 1); I.buf = ''; } else { I.buf = 'atk'; I.bufT = 0.2; I.prS = 1; HND.n--; HND.go = Math.max(HND.go, 0.9); } } }
};
const _fgRoll__v43 = fgRoll; fgRoll = function () { _fgRoll__v43(); FH.rollN = 2; HND.n = 0; FH.inv = Math.max(FH.inv, 0.47); };   // the whole dash is safe: a swipe in time always saves you
const _fgClear__v43 = fgClear; fgClear = function () { _fgClear__v43(); HND.go = HND.n = 0; };
// ---- words: one place, one at a time. 2 = must be read (what to do), 1 = what just happened, short
const WRD43 = [[/GİR!|ARKASINA|YAKLAŞ!|UZAKLAŞ|KAÇ!|KIR!|KIR, ÇIK|KAL!|BASMA|ÇIKTIN|BURADAYIM|BAKMA/, 2, 1.7], [/KUSURSUZ|KARŞILADIN|KIRILDI|SAPLANDI|ÇARPTI|BULDUN|DÜŞTÜ|BOZDUN|GERİ YOLLADIN|HAVADA|SON BİR KEZ|ÜÇ TAMGA/, 1, 0.9]];
function fgWord(s, c, d, k) { const w = FG.wd; if (w && w.t < w.d && w.k > k) return; FG.wd = { s, c, d, k, t: 0 }; }
function fgNum(x, y, z, s, c, k) {
  s = String(s); if (/[A-ZÇĞİÖŞÜa-zçğıöşü]{2}/.test(s)) { for (const [r, q, d] of WRD43) if (r.test(s)) { fgWord(cas(s), c, d, q); return; } return; }
  const L = FG.num, l = L[L.length - 1], v = parseInt(s.replace(/\./g, ''), 10); if (l && l.v && v && l.t < 0.3 && Math.hypot(l.x - x, l.z - z) < 5) { l.v += v; l.s = fmtInt(l.v); l.t = Math.min(l.t, 0.04); l.k = Math.min(1.35, Math.max(l.k, k || 1) + 0.06); l.c = c; return; }
  while (L.length > 2) L.shift(); L.push({ x, y, z, s, v: v || 0, c, k: (k || 1) * 0.9, t: 0, T: 0.8, vx: rnd(-0.8, 0.8) });
}
function bark(k, force) { const L = (BRK[ARN.kind] || {})[k], S = BRK_ST; if (!L || ARN.auto || FG.ph !== 'fight' || FG.tk || FG.cue || !'olwk'.includes(k) || (!force && S.t > 0)) return false; let s = L[Math.floor(Math.random() * L.length)]; if (s === S.last) s = L[(L.indexOf(s) + 1) % L.length]; S.last = s; S.t = 14; FG.bk = { s, t: 0 }; return true; }
// ---- the screen
function fgLine(dt) {   // the one line under his life: the act of the moment, else a word, else what he says
  const C = FG.cue, w = FG.wd, y = 46; let s = '', c = '#fff0cc', a = 1, bar = -1; if (w && (w.t += dt) > w.d) FG.wd = null; if (FG.note && (FG.note.t += dt) > 2) FG.note = null; if (FG.tk && (FG.tk.t += dt) > 2.4) FG.tk = null;
  if (C) { s = cas(C.t); c = C.c || '#ffe08a'; bar = C.k; } else if (FG.wd) { s = w.s; c = w.c || c; a = clamp(Math.min(w.t / 0.08, (w.d - w.t) / 0.18), 0, 1); } else if (FG.note) { s = FG.note.s; c = '#ffdf8a'; } else if (FB.brk > 0) { s = 'Sersemledi: vur!'; c = '#ffe08a'; } else if (FG.tk) s = FG.tk.s; else if (FG.bk) { s = FG.bk.s; a = clamp(Math.min(FG.bk.t / 0.14, (2.6 - FG.bk.t) / 0.3), 0, 1); }
  if (!s) return; const L = wrp(s, 16, W - 60).slice(0, 2), wd = Math.max(...L.map((q) => uiW(q, 16))) + 30, h = 12 + L.length * 19; ctx.globalAlpha = a; ctx.fillStyle = 'rgba(19,9,12,0.8)'; pxPath(ctx, W / 2 - wd / 2, y, wd, h, 5); ctx.fill(); L.forEach((q, i) => ut(q, W / 2, y + 8 + i * 19, 16, c, 'c')); if (bar >= 0) barU(W / 2 - 60, y + h + 5, 120, 5, clamp(bar, 0, 1), 0, c, '#c8862a'); ctx.globalAlpha = 1;
}
function fgHint(dt) {   // the first fights teach the two moves, until each is done
  const S = SAVE.ft43 | 0; if (S >= 2 || ARN.auto || FG.ph !== 'fight') return; HND.idle += dt; const k = (HND.sw | 0) < 2 ? 'dn' : (HND.tp | 0) < 2 ? 'tap' : ''; if (!k) { SAVE.ft43 = S + 1; writeSave(); HND.sw = HND.tp = 0; if (SAVE.ft43 === 1) SAVE.ft43 = 2; return; }
  const u = (HND.idle % 1.15) / 1.15, s = k === 'tap' ? 'Dokun: vur' : 'Kaydır: kaç', w = uiW(s, 17) + 34, y = H - 226, q = Math.floor(HND.idle / 1.15) % 3; const X = 10 + w / 2; pnl(10, y, w, 104, 'a', { cor: false }); swipeHand(k === 'tap' ? 'tap' : ['l', 'r', 'dn'][q], X, y + 40, u); ut(s, X, y + 79, 17, '#fff0cc', 'c');   /* beside the hero, never over him */
}
fgHead = function (dt) {
  if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') return true; const h = FH, B = FB, D = B.D, low = h.hp < h.max * 0.3 && FG.ph === 'fight' ? 0.3 + 0.2 * Math.sin(time * 5) : 0; fgVign(Math.max(low, FG.flashT > 0 ? Math.min(1, FG.flashT * 2) : 0)); if (FG.ph === 'in') { fgIntroHud(); return true; }
  fgNums(); if (FG.ph === 'loot') { gsLootDraw(dt); return true; } if (FG.ph === 'down') { fgFnHud(dt); return true; } if (FG.ph !== 'fight') return true; if (STATE === 'run') barkTick(dt); fgHud2(dt); pxFade(0, 0, W, 60, '#150a0e', 0.62, 0);
  const x = 14, w = W - 66, y = 25; ut(cas(D.n), x, 7, 16, '#ffedc6', 'l', true); barU(x, y, w, 11, B.hp / B.max, B.lag / B.max, B.guard > 0 ? '#d8d8e8' : '#f2645a', B.guard > 0 ? '#7a7a92' : '#981c30'); ctx.fillStyle = 'rgba(19,9,12,0.85)'; for (const k of [0.33, 0.66]) ctx.fillRect(x + w * k, y, 1.4, 11);
  if (B.bar !== null && B.bar !== undefined && !FG.cue) barU(W / 2 - 60, 88, 120, 5, B.bar, 0, '#ffe08a', '#e8761a'); fgLine(dt); fgHint(dt);
  const b = FGB(), x0 = b[0].x - 25, hw = b[3].x + 25 - x0, hy = H - 88; barU(x0, hy, hw, 10, h.hp / h.max, h.lag / h.max, low ? '#ff7a4a' : '#a4e6a0', low ? '#b01c1c' : '#3c8a54'); if (h.shield > 0) { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(x0, hy, hw * clamp(h.shield / h.max, 0, 1), 3); } pauB(W - 40, 8, 32, { fg: true }); return false;
};
function fgHud(dt) {
  if (fgHead(dt)) return; const h = FH;
  for (const b of FGB()) {
    const p = FGI.press[b.id] || 0, r = b.r * (1 - 0.1 * p), y = b.y + 2 * p; ctx.fillStyle = 'rgba(14,7,9,0.5)'; ctx.beginPath(); ctx.arc(b.x, b.y + 2.5, b.r + 0.6, 0, 7); ctx.fill();
    if (b.id === 'ult') { const k = clamp(h.rage / 100, 0, 1), f = k >= 1, q = Math.sin(time * 9); if (f) pxGlow(b.x, y, r * (1.7 + 0.12 * q), '#ffb030', 0.8); udisc(b.x, y, f ? r + q : r, f ? '#ffe49a' : '#4b333b', f ? '#c46a1c' : '#2a181e', f ? '#fff4d0' : '#876f5b'); skIcon('ult', b.x, y, r * 0.62, f ? '#fffbe8' : '#957e6b'); if (!f) pxArc(b.x, y, r, 3, k, '#ffb84a', '#3e242d'); continue; }
    const i = +b.id[2], id = skSlots()[i]; if (!id) { ctx.globalAlpha = 0.5; udisc(b.x, y, r, '#4b333b', '#2a181e', '#876f5b'); pxBit('lock', b.x - 3.5, y - 4, '#b09d8e'); ctx.globalAlpha = 1; continue; }
    const S = SKD[id], cd = h.cd[i], k = cd > 0 ? clamp(cd / h.cdM[i], 0, 1) : 0; udisc(b.x, y, r, k ? '#4b333b' : pxMix(S.c[1], S.c[0], 0.12), k ? '#2a181e' : pxMix(S.c[1], '#1a0e12', 0.75), k ? '#876f5b' : pxMix(S.c[0], '#fff0cc', 0.4)); skIcon(id, b.x, y, r * 0.56, k ? '#957e6b' : S.c[0]); if (k) pxArc(b.x, y, r, 3, 1 - k, S.c[0], '#3e242d');
  }
}
function fgHud2(dt) {   // where to go, when the place lies outside the picture
  const M = FG.mk; if (!M || M.h) return false; const s = toScreen(M.x, 1, M.z); let x = s[0], y = s[1]; const bk = s[2] > 1; if (bk) { x = W - x; y = H; } if (!(bk || x < 14 || x > W - 14 || y > H - 150)) return false; let dx = x - W / 2, dy = y - H * 0.5; const k = Math.min((W / 2 - 24) / Math.max(1, Math.abs(dx)), H * 0.2 / Math.max(1, Math.abs(dy))); x = W / 2 + dx * k; y = H * 0.5 + dy * k; const a = Math.atan2(dy, dx), p = 2 * Math.sin(time * 9); ctx.save(); ctx.translate(x + Math.cos(a) * p, y + Math.sin(a) * p); ctx.rotate(a); for (const [q, c] of [[12, 'rgba(8,11,26,0.85)'], [9, '#ffd84a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(-q * 0.7, -q * 0.85); ctx.lineTo(-q * 0.35, 0); ctx.lineTo(-q * 0.7, q * 0.85); ctx.fill(); } ctx.restore(); return false;
}
// ---- the camera steps back until the whole giant and the hero stand in the picture, and higher the farther it goes
function lvbPull(dt) { const V = LVB; if (FG.ph === 'in') V.pull = Math.max(V.pull, clamp((FB.D.h - 3.4) * 1.1, 0, 5)); else if (FG.ph === 'fight' && FB.vis) V.pull = clamp(V.pull + clamp((V.need - 63) * 0.7, -0.8, 7) * dt, 0, 8.5); return V.pull; }
