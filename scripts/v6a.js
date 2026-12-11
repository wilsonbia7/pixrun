/* ===== V6-A · the screen's own frame rate (120 fps on 120 Hz phones) and a HUD where nothing overlaps
   The loop used to drop every other frame on fast screens (a hard 60 fps cap). Now it runs at the screen rate unless the player picks
   the 60 fps cap in the pause menu. Auto quality aims at that rate: the screen rate is the fastest steady frame interval seen (sticky,
   so a slow stretch is not mistaken for a 60 Hz screen). Effects spawned as "a chance per frame" are scaled by FR, the frame ratio to
   60 fps, so 120 fps does not double the dust, sparks and drips. */
let FR = 1;
const HZ = { d: [], hz: 60, n: 0 };
function hzSample(d) { if (d > 3 && d < 40) { HZ.d.push(d); if (HZ.d.length > 120) HZ.d.shift(); } }
function hzEstimate() {
  if (HZ.d.length >= 40) {
    const s = HZ.d.slice().sort((a, b) => a - b), raw = 1000 / s[Math.floor(s.length * 0.12)];
    let best = 60; for (const r of [60, 72, 90, 120, 144]) if (Math.abs(r - raw) < Math.abs(best - raw)) best = r;
    if (best > HZ.hz) HZ.hz = best;
  }
  return HZ.hz;
}
function fpsTarget() { const hz = hzEstimate(); return SAVE.fpsCap === 60 ? Math.min(60, hz) : hz; }
function autoQuality() {
  if (SAVE.quality !== 'auto' || !(STATE === 'run' || (STATE === 'menu' && !IDLEQ.length))) { qSlow = 0; qFast = 0; return; }
  const tg = fpsTarget();
  if (fps < tg * 0.8) { qSlow++; qFast = 0; } else if (fps >= tg * 0.94) { qFast++; qSlow = Math.max(0, qSlow - 1); } else { qSlow = Math.max(0, qSlow - 1); qFast = 0; }
  const now = performance.now();
  if (qSlow >= 2 && QUAL.idx < QLAD.length - 1) {
    if (now - qLastUp < 20000) qBlockUntil = now + 120000;
    setQuality(QUAL.idx + 1, true); qSlow = 0; qFast = 0;
  } else if (qFast >= 12 && QUAL.idx > 0 && now > qBlockUntil) { qLastUp = now; setQuality(QUAL.idx - 1, true); qFast = 0; }
}
function drawFps() {
  const f = Math.round(fps), tg = fpsTarget(), t = f >= tg * 0.9 ? 13 : f >= tg * 0.66 ? 9 : 12;
  drawText(f + '/' + tg + ' FPS  K' + QUAL.idx, 4, H - 10, t, 1, 'left', 8);
}

/* ---- HUD: three columns that never meet. Left: coins (big), under them the Kut talismans and star shards side by side, then the
   power-up timers. Centre: the dash gauge, the Shadow warning below its label. Right: score and distance. ---- */
function drawShardHud(x, y) {
  x = x == null ? 33 : x; y = y == null ? 26 : y;
  R(ctx, x + 2, y, 4, 1, 8); R(ctx, x + 1, y + 1, 6, 5, 8); R(ctx, x + 2, y + 6, 4, 1, 8); R(ctx, x + 3, y + 7, 2, 1, 8);
  R(ctx, x + 2, y + 1, 4, 5, 16); R(ctx, x + 3, y + 2, 1, 3, 11); R(ctx, x + 3, y + 6, 2, 1, 16);
  drawText(fmtInt(NEB.shardsRun), x + 12, y, 16, 1, 'left', 8);
}
function drawHUD() {
  const pb = { x: 6, y: 6, w: 20, h: 20 };
  R(ctx, pb.x, pb.y, pb.w, pb.h, 8); R(ctx, pb.x + 1, pb.y + 1, pb.w - 2, pb.h - 2, 14); R(ctx, pb.x + 6, pb.y + 5, 3, 10, 15); R(ctx, pb.x + 11, pb.y + 5, 3, 10, 15);
  BTNS.push({ x: 0, y: 0, w: 34, h: 34, id: 'pause' });
  ctx.drawImage(SPR.coin[Math.floor(time * 8) & 3], 32, 10);
  const half = W / 2 - 50, cs = fmtInt(coinsRun), ss = fmtInt(score);   // long numbers drop to the small font instead of reaching the gauge
  drawText(cs, 46, cs.length && 46 + textW(cs, 2) > half + 6 ? 12 : 9, 9, 46 + textW(cs, 2) > half + 6 ? 1 : 2, 'left', 8);
  let x2 = 32;
  drawKut(x2 + 1, 28, 1); drawText(String(SAVE.kut || 0), x2 + 12, 29, 11, 1, 'left', 8);
  x2 += 12 + textW(String(SAVE.kut || 0), 1) + 10;
  if (NEB.shardsRun > 0 || curTheme === 3) drawShardHud(x2, 29);
  { const big = textW(ss, 2) <= half; drawText(ss, W - 6, big ? 7 : 11, 7, big ? 2 : 1, 'right', 8); }
  drawText(fmtKm(dist), W - 6, 26, 11, 1, 'right', 8);
  let y = 44;
  for (const t of PU_TYPES) {
    const left = ACTIVE[t];
    if (!(left > 0)) continue;
    const frac = clamp(left / PU_DUR[t], 0, 1);
    R(ctx, 6, y, 16, 16, 8); R(ctx, 7, y + 1, 14, 14, 14); if (SPR.puIcon[t]) ctx.drawImage(SPR.puIcon[t], 8, y + 2);
    R(ctx, 25, y + 5, 38, 7, 8); R(ctx, 26, y + 6, 36, 5, 14); R(ctx, 26, y + 6, Math.max(1, Math.round(36 * frac)), 5, frac < 0.25 && Math.floor(time * 8) % 2 ? 7 : (PU_TONE[t] || 11));
    y += 19;
  }
  if (GL.t > 0 && STATE === 'run') {
    const bars = Math.ceil((GL.t / GLITCH_TIME) * 4), bx = Math.round(W / 2 - 10);
    for (let i = 0; i < 4; i++) { const h = 3 + i * 3; R(ctx, bx + i * 5 - 1, 53 - h, 6, h + 2, 8); R(ctx, bx + i * 5, 54 - h, 4, h, i < bars ? 12 : 18); }
    if (Math.floor(time * 3) % 2 === 0) drawText('GÖLGE YAKIN', W / 2, 58, 12, 1, 'center', 8);
  }
  if (tutorialT > 0 && STATE === 'run') {
    const a = tutorialT > 0.6 || Math.floor(time * 10) % 2;
    if (a) {
      const y0 = Math.round(H * 0.13), w = 180, x0 = Math.round(W / 2 - w / 2);
      panel(x0, y0, w, 60);
      drawText('← →  ŞERİT DEĞİŞTİR', W / 2, y0 + 9, 15, 1, 'center');
      drawText('↑ ZIPLA      ↓ KAY', W / 2, y0 + 23, 9, 1, 'center');
      drawText('HAVADA ↓ = HIZLI İNİŞ', W / 2, y0 + 37, 11, 1, 'center');
    }
  }
}
/* ---- big centre texts: placed in the first free band (never on the tutorial panel, the world card or the countdown) ---- */
function uiBusyBands() {
  const busy = [[0, 66]];
  if (tutorialT > 0 && STATE === 'run') { const y0 = Math.round(H * 0.13); busy.push([y0 - 4, y0 + 64]); }
  if (WCARD.th >= 0 && STATE === 'run' && dist >= WCARD.start && WCARD.t <= 3.4) { const y = H * 0.29; busy.push([y - 48, y + 26]); }
  if (STATE === 'count') { const y = Math.round(H * 0.3); busy.push([y - 6, y + 50]); }
  return busy;
}
function bigSlotY(hh) {
  const busy = uiBusyBands();
  for (const c of [H * 0.2, H * 0.38, H * 0.46, H * 0.54]) { const a = c - hh, b = c + hh; if (!busy.some(([u, v]) => b > u && a < v)) return c; }
  return H * 0.54;
}
function drawBig() {
  if (!BIGQ.length || STATE === 'pause' || STATE === 'revive' || STATE === 'over' || STATE === 'menu') return;
  const b = BIGQ[0];
  const out = b.dur - b.t < 0.22;
  if (out && Math.floor(b.t * 24) % 2) return;
  const pop = b.t < 0.18 ? 1.35 - (b.t / 0.18) * 0.35 + Math.sin(b.t / 0.18 * PI) * 0.12 : 1, fade = clamp((b.dur - b.t) / 0.25, 0, 1);
  const px = Math.min(30, (W - 20) / Math.max(4, b.str.length * 0.62));   // long texts shrink to fit the screen
  const hh = px * 0.75;
  if (b.y == null || uiBusyBands().some(([u, v]) => b.y + hh > u && b.y - hh < v)) b.y = bigSlotY(hh);
  fxText(b.str, W / 2, b.y, px * pop, fade, ['#fff6c8', '#ffd23a', '#ff8a1e'], Math.sin(b.t * 9) * 0.02);
}
/* ---- floating texts (near misses, crate bonuses, combo): a new one never lands on another, it is lifted above it ---- */
function floatText(str, x, y, scale, life) {
  const h = 15 * (scale || 1);
  for (let it = 0; it < 6; it++) {
    const hit = FTXT.find((f) => Math.abs(f.y - y) < h && Math.abs(f.x - x) < 90);
    if (!hit) break;
    y = hit.y - h;
  }
  y = Math.max(74, y);
  FTXT.push({ str, x, y, scale: scale || 1, life: life || 1, max: life || 1 });
}

/* floating texts live on the effects layer above the panels: hide them while a panel is up */
function drawFloats() {
  if (STATE === 'pause' || STATE === 'over' || STATE === 'revive' || STATE === 'menu') return;
  drawFloats__v5();
}
