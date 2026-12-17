/* ===== V11-C · PATRON KESME: the final strike's window becomes a slicing duel. When the boss is pulled to the roadside in slow
   motion, three bright weak points appear around its weak spot; a line drawn across the screen cuts them (one straight stroke).
   Cut all three and a second set comes in a bent row (a V: a stroke that turns, or two strokes). Both sets cut: PARÇALANDI, the
   strike lands at double reward. Some cut when time runs out: the strike still lands, +300 a point. Nothing cut and no tap: the
   boss gets away as before. A tap still strikes at once, and a key does (keyboards have no line to draw). While the window is open
   a swipe draws instead of changing lanes. The window is 2.6 s, +1.4 s for the second set. ===== */
const SLC = { on: false, stage: 0, marks: [], cut: [], path: [], down: false, lim: 2.6, all: false, n: 0, c: [0, 0], seen: 0 };
const SLC_R = 24;
function slcLayout(stage) {
  if (stage === 1) { const a = rnd(-0.55, 0.55), R = 48; return [-1, 0, 1].map((k) => [Math.cos(a) * R * k, Math.sin(a) * R * k]); }
  const f = chance(0.5) ? 1 : -1; return [[-48, -30 * f], [0, 30 * f], [48, -30 * f]];
}
function slcCentre() {
  const s = toScreen(FIN.wp.x, FIN.wp.y, FIN.wp.z);
  SLC.c[0] = clamp(s[0], 70, W - 70); SLC.c[1] = clamp(s[1], 110, H * 0.62);
  return SLC.c;
}
function slcBegin() { Object.assign(SLC, { on: true, stage: 1, path: [], down: false, lim: 2.6, all: false, n: 0 }); SLC.marks = slcLayout(1); SLC.cut = [false, false, false]; SLC.seen++; }
function slcEnd() { SLC.on = false; SLC.down = false; SLC.path.length = 0; }
function slcPt(i) { return [SLC.c[0] + SLC.marks[i][0], SLC.c[1] + SLC.marks[i][1]]; }
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function slcDown(x, y) { if (!SLC.on) return; SLC.down = true; SLC.path.push({ x, y, t: time, br: true }); }
function slcMove(x, y) {
  if (!SLC.on || !SLC.down) return;
  const q = SLC.path[SLC.path.length - 1]; SLC.path.push({ x, y, t: time });
  if (!q) return;
  slcCentre();
  for (let i = 0; i < 3 && SLC.down; i++) {
    if (SLC.cut[i]) continue;
    const [mx, my] = slcPt(i);
    if (segDist(mx, my, q.x, q.y, x, y) < SLC_R) slcCut(i);
  }
}
function slcUp() { SLC.down = false; if (SLC.path.length) SLC.path[SLC.path.length - 1].end = true; }
function slcCut(i) {
  SLC.cut[i] = true; SLC.n++;
  const wz = dist - FIN.wp.z;
  sparks(FIN.wp.x + rnd(-0.5, 0.5), FIN.wp.y + rnd(-0.4, 0.4), wz, 16, [0xffffff, 0xffe080, 0xff8a3a], 6, 0.45, 0.09, 1);
  sfx('swing'); buzz(15); addShake(2); hitStop = Math.max(hitStop, 0.03);
  if (SLC.cut.every(Boolean)) {
    if (SLC.stage === 1) { SLC.stage = 2; SLC.marks = slcLayout(2); SLC.cut = [false, false, false]; SLC.lim += 1.4; slcUp(); sfx('crack');   // (the set-1 stroke ends here: set 2 needs its own)
      floatText('BİR DAHA!', W / 2, H * 0.3, 1.0, 0.7); }
    else { SLC.all = true; finAct(); }
  }
}
function finWinT() { return SLC.on ? SLC.lim : 1.7; }
function slcTimeout() { if (SLC.on && SLC.n > 0) finAct(); else finMiss(); }
function finStep() {
  if (FIN.ph === 'win' && !SLC.on && STATE === 'run') slcBegin();
  finStep__v11c();
  if (SLC.on && FIN.ph !== 'win') slcEnd();
}
function finImpact() {
  const n = SLC.n, all = SLC.all;
  finImpact__v11c();
  if (all) {
    const pts = 3000 * mult(); score += pts; coinsRun += 25;
    finSay('PARÇALANDI!', 1.8); floatText('KESİK USTASI +' + pts + '  +25 ALTIN', W / 2, H * 0.5, 1.0, 1.6);
    sparks(FIN.wp.x, FIN.wp.y, dist - FIN.wp.z, 40, [0xffffff, 0xffd23a, 0xff6a2a], 9, 0.8, 0.12, 1); addShake(6);
  } else if (n > 0) { const pts = 300 * n * mult(); score += pts; floatText('KESİK x' + n + ' +' + pts, W / 2, H * 0.5, 0.9, 1.3); }
  SLC.n = 0; SLC.all = false;
}
function finAbort() { finAbort__v11c(); slcEnd(); }
// while the window is open a swipe draws; a key (no pointer down) strikes
function doAction(a) { if (SLC.on && FIN.ph === 'win') { if (!SLC.down) finAct(); return; } doAction__v11c(a); }
cvs.addEventListener('pointerdown', (e) => { if (SLC.on) { const p = toCanvas(e); slcDown(p.x, p.y); } });
cvs.addEventListener('pointermove', (e) => { if (SLC.on && SLC.down) { const p = toCanvas(e); slcMove(p.x, p.y); } });
cvs.addEventListener('pointerup', () => slcUp());
cvs.addEventListener('pointercancel', () => slcUp());
function slcHud() {
  if (!SLC.on || STATE !== 'run') return;
  slcCentre();
  // the time left: a thin bar over the points
  const left = clamp(1 - FIN.t / SLC.lim, 0, 1), bw = 120, bx = Math.round(SLC.c[0] - bw / 2), by = Math.round(SLC.c[1] - 72);
  ctx.fillStyle = 'rgba(16,10,14,0.8)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5); ctx.fillStyle = left < 0.3 ? '#ff5a3a' : '#ffe08a'; ctx.fillRect(bx, by, Math.round(bw * left), 3);
  for (let i = 0; i < 3; i++) {
    const [x, y] = slcPt(i), X = Math.round(x), Y = Math.round(y);
    if (SLC.cut[i]) { ctx.fillStyle = 'rgba(120,110,100,0.6)'; ctx.fillRect(X - 9, Y - 2, 7, 3); ctx.fillRect(X + 2, Y - 1, 7, 3); continue; }
    const r = Math.round(9 + 2 * Math.sin(time * 12 + i));
    ctx.fillStyle = 'rgba(16,10,14,0.85)'; ctx.fillRect(X - r - 2, Y - 2, 2 * r + 4, 4); ctx.fillRect(X - 2, Y - r - 2, 4, 2 * r + 4);
    ctx.strokeStyle = '#1a0e10'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X, Y, r, 0, PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, r, 0, PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23a'; ctx.fillRect(X - 2, Y - 2, 4, 4);
  }
  // the drawn line, fading
  ctx.lineCap = 'square'; ctx.lineWidth = 3;
  for (let i = 1; i < SLC.path.length; i++) {
    const a = SLC.path[i - 1], b = SLC.path[i]; if (b.br) continue;
    const k = clamp(1 - (time - b.t) / 0.35, 0, 1); if (k <= 0) continue;
    ctx.strokeStyle = `rgba(255,246,216,${k.toFixed(2)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  while (SLC.path.length > 2 && time - SLC.path[0].t > 0.5) SLC.path.shift();
  if (Math.floor(time * 6) % 3) drawText(SLC.stage === 1 ? (SLC.seen <= 3 ? 'ÇİZGİ ÇEK: NOKTALARI KES!' : 'ÇİZ VE KES!') : 'BİR DAHA KES!', W / 2, Math.round(H * 0.64), 9, W >= 300 ? 2 : 1, 'center', 8);
}
function drawHUD() { drawHUD__v11c(); slcHud(); }
