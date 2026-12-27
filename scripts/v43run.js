/* ===================== V43 · PLAIN HANDS, A QUIET SCREEN =====================
   One touch is one move: the finger goes down, swipes, the hero moves; nothing more happens until it is lifted. The same in a boss fight.
   On the road the screen says four things only: life, gold, how far, how much is left. Everything else speaks through one ribbon under
   that row, one sentence at a time (MSG43), and the first runs are taught gesture by gesture, each until it is done (TUT43).
   ASSET SLOT (road screen): MSG43 (what may speak on the road), TUT43 (the lessons) ===================== */
function runMove(e) {
  const p = ptr; if (p.swiped) return; const dx = e.clientX - p.x0, dy = e.clientY - p.y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < PTRK.q) return;
  p.swiped = true; const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; p.last = dir; if (STATE === 'run') doAction(dir);
}
// ---- the ribbon: what may be said while running, in few words; the rest of the old shouts is silent
const MSG43 = [[/PEŞİNDE!$/, 0, 1], [/^KAÇ!$/, 'Kaç!', 1], [/^TUTUN!$/, 'Tutun!', 1], [/^KAYIT TAŞI$/, 'Kayıt taşı · düşersen buradan'], [/^DURAK TAMAM$/, 'Durak tamam!'], [/^YOLU AŞTIN!$/, 0], [/^YENİ REKOR!$/, 0], [/DİRİLDİN!$/, 'Dirildin!'], [/^ÜÇ TAMGA!$/, 0], [/^SEVİYE \d+!$/, 0], [/^KUT TILSIMI/, 0], [/^YARIŞ/, 0], [/KAZANDI/, 0], [/^RAKİBİ/, 0], [/^HIRSIZI/, 0], [/^ÇOR /, 0], [/^DÜŞMAN KAMPI!$/, 'Düşman kampı: dokun, vur!', 1], [/^KAMP DAĞITILDI!$/, 0], [/ÇEKİLDİ!$/, 0], [/^TEPEGÖZ UYANDI!$/, 0, 1], [/^ZÜMRÜDÜANKA!$/, 0], [/^AT SIRTINDA!$/, 0], [/^GİZLİ MAĞARA$/, 0], [/^SON VURUŞ!$/, 0], [/^SENDELİYOR|BİTİR ONU/, 'Bitir onu!'], [/^YOL AÇILDI!$/, 0], [/^GÜVENLİ YOL$|^TEHLİKELİ YOL$/, 0], [/^GRAFİK|^IŞIK|^CANLANMA/, 0]];
const RIB = { s: '', t: 9, d: 0, bad: 0 };
function ribbon(s, d, bad) { if (!s || (RIB.t < RIB.d && RIB.s === s)) return; Object.assign(RIB, { s, t: 0, d: d || 1.6, bad: bad ? 1 : 0 }); }
const _bigText__v43 = bigText; bigText = function (str, dur) {
  if (FG.on) { if (/EVRE|ZAFER/.test(str)) fgWord(cas(str), '#ffd27a', 1.4, 2); return; } if (STATE === 'menu' || STATE === 'over') return _bigText__v43(str, dur);
  for (const [r, s, b] of MSG43) if (r.test(str)) { ribbon(s || cas(str), Math.max(1.3, dur || 0), b); return; } if (typeof PU_NAME === 'object') for (const k in PU_NAME) if (PU_NAME[k] === str) { ribbon(cas(str), 1.2); return; }
};
function drawRibbon() {
  if (STATE !== 'run' && STATE !== 'count' || FG.on) return; if (FK.box && !RIB.bad) return; /* somebody is talking: the word waits */ RIB.t += frameDt || 1 / 60; if (RIB.t >= RIB.d || TUT43.on) return; const a = clamp(Math.min(RIB.t / 0.12, (RIB.d - RIB.t) / 0.22), 0, 1), px = fitPx(RIB.s, 17, W - 84), w = uiW(RIB.s, px) + 36, x = W / 2 - w / 2, y = (FK.box ? 212 : 74) - (1 - a) * 8; ctx.globalAlpha = a; pnl(x, y, w, 30, RIB.bad ? 'r' : 'a', { cor: false }); ut(RIB.s, W / 2, y + 9.2, px, RIB.bad ? '#ffe2d2' : '#fff0cc', 'c'); ctx.globalAlpha = 1;
}
// ---- the lessons
const TUT43 = { on: false, i: 0, t: 0, ok: 0, L: [['lr', 'Sağa sola kaydır', 'left right'], ['up', 'Yukarı kaydır: zıpla', 'up'], ['dn', 'Aşağı kaydır: kay', 'down'], ['tap', 'Dokun: vur', 'tap']] };
function tut43Do(a) { const T = TUT43; if (T.on && !T.ok && T.t > 0.25 && T.L[T.i][2].includes(a)) { T.ok = 0.01; sfx('page'); } }
const _doAction__v43 = doAction; doAction = function (a) { if (STATE === 'run') tut43Do(a); return _doAction__v43(a); };
const _tap__v43 = tap; tap = function (x, y) { if (STATE === 'run') tut43Do('tap'); return _tap__v43(x, y); };
function swipeHand(k, cx, cy, u) {   // a finger that shows the move: a dot, its trail, an arrow head
  const e = smooth(clamp(u / 0.62, 0, 1)), a = u < 0.12 ? u / 0.12 : u > 0.74 ? clamp((0.95 - u) / 0.21, 0, 1) : 1, D = k === 'l' ? [-1, 0] : k === 'r' ? [1, 0] : k === 'up' ? [0, -1] : k === 'dn' ? [0, 1] : [0, 0], R = 34, o = ctx.globalAlpha;
  if (k === 'tap') { const q = u < 0.5 ? u / 0.5 : 1, r = 11 + (q === 1 ? (u - 0.5) * 34 : 0); ctx.globalAlpha = o * (q === 1 ? clamp(1 - (u - 0.5) * 2, 0, 1) : 0.6); pxArc(cx, cy, r + 7, 2.4, 1, '#ffd88a'); ctx.globalAlpha = o; udisc(cx, cy, 13 - 2 * (q === 1 ? 1 : 0), '#fff4d4', '#d8a45a', '#ffffff'); return; }
  const x0 = cx - D[0] * R, y0 = cy - D[1] * R, x = x0 + D[0] * 2 * R * e, y = y0 + D[1] * 2 * R * e; for (let i = 1; i < 6; i++) { const q = e * i / 6; ctx.globalAlpha = o * a * 0.16 * i; udisc(x0 + D[0] * 2 * R * q, y0 + D[1] * 2 * R * q, 5 + i, '#ffd88a', '#c8863a', '#ffe8b8'); } ctx.globalAlpha = o * a; udisc(x, y, 13, '#fff4d4', '#d8a45a', '#ffffff'); ctx.globalAlpha = o;
}
function tut43Draw() {
  const T = TUT43, dt = frameDt || 1 / 60; if (tutorialT <= 0 || STATE !== 'run' || FG.on || BIO.on) { T.on = false; return; } if (!T.on) Object.assign(T, { on: true, i: 0, t: 0, ok: 0 }); tutorialT = 5; T.t += dt; if (T.ok && (T.ok += dt) > 0.5 || T.t > 5) { T.i++; T.t = 0; T.ok = 0; if (T.i >= T.L.length) { tutorialT = 0; T.on = false; return; } }
  const [k, s] = T.L[T.i], a = clamp(Math.min(T.t / 0.18, T.ok ? (0.5 - T.ok) / 0.2 : 1), 0, 1), px = fitPx(s, 18, W - 80), w = Math.max(190, uiW(s, px) + 40), x = W / 2 - w / 2, y = 76, h = k === 'up' || k === 'dn' ? 142 : 108; ctx.globalAlpha = a; pnl(x, y, w, h, 'a', { cor: false }); const cy = y + (h - 34) / 2 + 4, u = (T.t % 1.15) / 1.15; if (T.ok) pxBit('ok', W / 2 - 6, cy - 5, '#a8f0a8', true); else swipeHand(k === 'lr' ? (Math.floor(T.t / 1.15) % 2 ? 'l' : 'r') : k, W / 2, cy, u); ut(s, W / 2, y + h - 29, px, '#fff0cc', 'c'); ctx.globalAlpha = 1;
}
// ---- the row over the road
function hpHud() {
  hpFlash(); const dt = frameDt || 1 / 60, sx = HPFX.shk > 0 ? Math.sin(time * 70) * 2.4 * HPFX.shk / 0.45 : 0; if (HPFX.shk > 0) HPFX.shk -= dt; if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') return;
  const k = clamp(HP.v / HP.max, 0, 1), low = k < 0.3; HP.lag = Math.max(k, lerp(HP.lag == null ? k : HP.lag, k, Math.min(1, dt * 3))); const wh = HP.hitT > 0 && Math.floor(HP.hitT * 20) % 2, fl = low && Math.floor(time * 5) % 2; barU(52 + sx, 12, clamp(W * 0.32, 92, 130), 12, k, HP.lag, wh ? '#ffffff' : low ? (fl ? '#ffa06a' : '#ff5a3a') : '#f0705a', wh ? '#ffe8d8' : low ? '#b01420' : '#a82c38');
}
const roadLeft = () => stOn() ? (stpOn() && STORY.part < STP_N ? STP.ze - dist : 0) : 0;
function drawHUD__v8h() {
  pxFade(0, 0, W, 78, '#150a0e', 0.6, 0); pauB(8, 8, 34); pxCoin(52, 31, 13); ut(fmtInt(coinsRun), 70, 33, 14, '#ffe2a4', 'l', true);
  const left = roadLeft(), free = !stOn(), s = free ? fmtInt(Math.max(0, Math.floor(dist))) + ' m' : left > 0 ? fmtInt(Math.ceil(left / 10) * 10) + ' m' : ''; if (s) { utf(s, W - 12, 11, W * 0.42, 24, !free && left < 100 ? '#ffd27a' : UC.hi, 'r', true, true); }
  let i = 0; const full = DASH.m >= DASH_MAX && DASH.t <= 0; for (const t of PU_TYPES) { const lf = ACTIVE[t]; if (!(lf > 0)) continue; const f = clamp(lf / PU_DUR[t], 0, 1), c = PUIC[t] || ['star', '#ffe890', '#7a5a1c'], cx = 26, cy = (FK.box ? 160 : 78) + i * 42, warn = f < 0.25 && Math.floor(time * 8) % 2; udisc(cx, cy, 15, pxMix(c[2], '#3e242d', 0.35), '#211217', 'rgba(224,232,255,0.22)'); pxArc(cx, cy, 17, 2.4, f, warn ? '#ff6a4a' : c[1], 'rgba(23,11,15,0.7)'); if (t === 'x2') ut('2×', cx, cy - 6, 17, '#ffe890', 'c', true); else uic(c[0], cx, cy, 8, c[1]); i++; }
  if (full && STATE === 'run' && !TUT43.on) { const cx = 26, cy = (FK.box ? 160 : 78) + i * 42, q = Math.sin(time * 6); pxGlow(cx, cy, 26 + 2 * q, '#8ad8ff', 0.5); udisc(cx, cy, 15, '#4a8ac0', '#1c3a62', '#d8f2ff'); uic('simsek', cx, cy, 8, '#f0fbff'); if ((SAVE.dsh43 | 0) < 3 && runTime - (DASH.fullAt || 0) < 4 && RIB.t >= RIB.d) ribbon('İki kez dokun: hızlan', 2.2); }
  if (GL.t > 0 && STATE === 'run') barU(W / 2 - 60, 66, 120, 4, GL.t / GLITCH_TIME, 0, '#ff8a5a', '#a81c24'); tut43Draw(); drawRibbon();
}
const _tryDash__v43 = tryDash; tryDash = function () { const t = DASH.t; _tryDash__v43(); if (DASH.t > t) { SAVE.dsh43 = (SAVE.dsh43 | 0) + 1; } };
function roadL(k, bz, left, T) {   // the road ahead: one thin thread, the hero on it, at its end a flag or the boss's skull
  const u = hU42(), x = hS42(12), w = hS42(W - 24), y = hS42(54), h = u * 3; ctx.fillStyle = 'rgba(18,7,15,0.78)'; ctx.fillRect(x - u, y - u, w + 2 * u, h + 2 * u); ctx.fillStyle = '#ffd07a'; ctx.fillRect(x, y, hS42(w * k), h); const ex = bz !== null ? x + w * bz : x + w - 6, cy = y + h / 2; if (bz !== null || (stpOn() && STORY.part >= STP_N)) { udisc(ex, cy, 8, '#e8604a', '#64101c', '#ffc09a'); uic('skull', ex, cy, 4.8, '#fff4e0', true); } else { ctx.fillStyle = '#12070f'; ctx.fillRect(hS42(ex - 1) - u, hS42(cy - 9), 3 * u, hS42(14)); ctx.fillStyle = '#f0dcae'; ctx.fillRect(hS42(ex - 1), hS42(cy - 8.5), u, hS42(13)); ctx.fillStyle = '#d8402c'; ctx.fillRect(hS42(ex - 8), hS42(cy - 8.5), hS42(7), hS42(5.5)); }
  const hx = x + w * clamp(k, 0.01, 0.99); dia(hx, cy, 6, '#12070f'); dia(hx, cy, 4.6, '#fff3cf');
}
function stpHud() { if (!stpOn() || !(STATE === 'run' || STATE === 'count' || STATE === 'pause') || FG.on) return; if (STORY.part < STP_N) roadL(clamp((dist - STP.zs) / (STP.ze - STP.zs), 0, 1), null, STP.ze - dist, STP.got); }
function obaHud() { }
function runEvHud() { }
function secSay(n) { RFX.sec = null; }
function drawWorldCard() {   // a new land of the open road says its name once; in the story the card before the run has said it already
  if (BOOK.noteT > 0) BOOK.noteT -= frameDt || 1 / 60; if (STATE !== 'run' || WCARD.th < 0 || dist < WCARD.start) return; if (stOn() || WCARD.t > 2.4) { WCARD.th = -1; return; } if (WCARD.t < 0.1) ribbon(cas(THEME_NAME[WCARD.th] || ''), 2.2);
}
// honours and errands wait until the run is over
const _pgDrawToast__v43 = pgDrawToast; pgDrawToast = function () { if (STATE === 'run' || STATE === 'count') return; _pgDrawToast__v43(); };
const _yqPanel__v43 = yqPanel; yqPanel = function (x, y, w, prog) { if (!prog) { YQ.showT = 0; return 0; } return _yqPanel__v43(x, y, w, prog); };
const _floatText__v43 = floatText; floatText = function (str, x, y, scale, life) { if (STATE === 'run' && !FG.on && /[A-Za-zÇĞİÖŞÜçğıöşü]{3}/.test(str)) return; return _floatText__v43(str, x, y, scale, life); };
// the talk of the one who waits: a face, a name, one line
function fkBox(k, s, n, x, y, w, G) {
  const D = FKW[k], im = FKH[k], L = wrp(s, 15, w - 74), st = pst(15), h = Math.max(62, 32 + L.length * st + (G ? 24 : 0)), px = 15; pnl(x, y, w, h, 'b', { cor: false }); if (im && im.complete && im.naturalWidth) { ctx.fillStyle = '#2a1420'; ctx.fillRect(x + 8, y + 7, 48, 48); bimg(im, x + 8, y + 7, 48, 48); } ut(k === 'h' ? 'Sen' : D.n, x + 64, y + 9, 14, k === 'h' ? '#ffd45a' : D.c, 'l'); let c = Math.floor(n); L.forEach((l, i) => { if (c > 0) ut(l.slice(0, c), x + 64, y + 27 + i * st, px, UC.txt, 'l'); c -= l.length + 1; }); if (G) utf(G.a + (G.b ? ' · ' + G.b : ''), x + 64, y + h - 22, w - 74, 14, '#ffd45a', 'l'); return h;
}
const fkY = () => 72;
