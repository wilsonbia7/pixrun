/* ===== V11-B · KOŞARKEN VURUŞ, SAVUŞTURMA, DARBE EFEKTLERİ: a tap strikes with the hero's own weapon (the class of the final
   strike: blade / mug / seal swing in reach, about 5.5 m; bow and gun shoot along the lane, about 15 m; drum a 6.5 m shock). It breaks
   what is breakable in the hero's lane: the small and low pieces of each land (logs, crates, crystals, bones, jars, drifts...) and
   the small enemies (toad, sentinel, spider). Traps, walls, trains, pits and the chasers' attacks are not breakable. Recovery 0.85 s.
   A strike in the last ~0.13 s before the hit is KUSURSUZ (a parry): a short slow-motion, a gold edge glow, +3 health and a little dash. The nearest
   breakable piece in reach shows a gold ring while the strike is ready. Hits: a red edge glow, a short freeze on a crash, the damage
   in red beside the bar, the bar shakes. The bot does not tap: the course stays fair without strikes. ===== */
const STK = { cd: 0, st: -1, side: 1, cls: 'blade', slow: 0, combo: 0, comboT: 0, pend: [], mark: null, hits: 0, perf: 0 };
const STK_CD = 0.85;
const STK_DENY = new Set(['spiketrap', 'beartrap', 'ck_sweep', 'tg_rock', 'ch_rock', 'tg_fist', 'lasergate', 'pendulum', 'stakepit']);
function stkCls() { return FIN_CLS[(CHARS[SAVE.char || 0] || CHARS[0]).id] || 'blade'; }
function stkRange(c) { return c === 'bow' || c === 'gun' ? 15 : c === 'drum' ? 6.5 : 5.5; }
function stkCan(o) {
  if (o.gone || !o.obj || o.type === 'deco') return false;
  if (/^mn_/.test(o.kind)) return true;
  return (o.type === 'small' || o.type === 'low') && !o.step && !TRAP_NONE.has(o.kind) && !STK_DENY.has(o.kind);
}
function stkTarget(R) {
  let best = null, bz = 1e9;
  for (const o of OBS) { if (o.lane !== PL.lane || !stkCan(o)) continue; const a = o.z1 - dist; if (a < -0.3 || a > R || a >= bz) continue; bz = a; best = o; }
  return best;
}
// the swing itself: pose, slash or shot, sound (also played by the counter strike on a thrown rock)
function stkAnim(o) {
  STK.cls = stkCls(); STK.st = 0; STK.side = -STK.side;
  const c = FIN_COL[STK.cls] || FIN_COL.blade, ranged = STK.cls === 'bow' || STK.cls === 'gun';
  if (ranged) {
    const tz = o ? (o.z1 + o.z2) / 2 : dist + stkRange(STK.cls), n = 10;
    for (let i = 0; i < n; i++) { const k = i / n; addPart(PL.x, PL.y + 1.25, dist + 0.6 + (tz - dist - 0.6) * k, 0, 0, 0, 0.12 + k * 0.08, c[i % 3], 0.05, 0, true, k * 0.08); }
    if (STK.cls === 'gun') { sparks(PL.x + 0.2, PL.y + 1.25, dist + 0.6, 8, [0xffffff, 0xffe080], 3, 0.18, 0.06); sfx('crack'); } else sfx('whoosh');
  } else {
    const R = STK.cls === 'drum' ? 1.6 : 1.1;
    for (let i = 0; i < 12; i++) { const q = (i / 11 - 0.5) * 2.4 * STK.side; addPart(PL.x + Math.sin(q) * R, PL.y + 1.0 + Math.cos(q) * 0.35, dist + 0.9 + Math.cos(q) * 0.5, Math.sin(q) * 2, 0, 3, 0.16, c[i % 3], 0.07, 0, true, i * 0.006); }
    sfx('swing');
  }
}
function strike() {
  if (STK.cd > 0 || PL.dead || STATE !== 'run' || FIN.ph === 'win' || FIN.ph === 'strike') return false;
  STK.cd = STK_CD;
  const R = stkRange(stkCls()), o = stkTarget(R);
  stkAnim(o);
  if (o) { const a = Math.max(0, o.z1 - dist), ranged = STK.cls === 'bow' || STK.cls === 'gun'; STK.pend.push({ o, t: ranged ? 0.05 + a / 60 : 0.06, perf: a / Math.max(8, speed || 14) < 0.13 }); }
  return true;
}
function stkHit(o, perf) {
  if (o.gone) return;
  const x = laneX(o.lane), wz = (o.z1 + o.z2) / 2, foe = /^mn_/.test(o.kind);
  o.gone = true; o.used = true;
  sparks(x, 1.0, wz, 20, [0xffd23a, 0xffffff, 0xff9a3a], 6, 0.5, 0.09, 1);
  burst(o);
  sfx(foe ? 'thud' : 'boulder'); buzz(25); addShake(foe ? 4 : 2.5);
  STK.combo = STK.comboT > 0 ? STK.combo + 1 : 1; STK.comboT = 2.6; STK.hits++;
  let pts = (foe ? 150 : 40) * mult();
  if (perf) {
    pts *= 2; STK.perf++; STK.slow = 0.28; HP.v = Math.min(HP.max, HP.v + 3); DASH.m = Math.min(DASH_MAX, DASH.m + 5);
    HPFX.g = 1; sfx('power');
  }
  score += pts;
  floatText((perf ? 'KUSURSUZ! ' : foe ? 'DÜŞMAN YENİLDİ ' : '') + '+' + pts + (STK.combo > 1 ? '  x' + STK.combo : ''), W / 2, H * 0.36, perf ? 1.1 : 0.9, 0.9);
}
function stkTick(dt) {
  if (STK.cd > 0) STK.cd -= dt;
  if (STK.st >= 0) { STK.st += dt; if (STK.st > 0.4) STK.st = -1; }
  if (STK.slow > 0) STK.slow -= dt;
  if (STK.comboT > 0) STK.comboT -= dt;
  for (let i = STK.pend.length - 1; i >= 0; i--) { const p = STK.pend[i]; p.t -= dt; if (p.t <= 0) { STK.pend.splice(i, 1); stkHit(p.o, p.perf); } }
  // the gold ring over the piece the next strike would break
  if (!STK.mark) { STK.mark = glowObj('v11:aim', (m) => { m.glow(G.ring, 0xffd890, 0, 0, 0, 0.62, 0.62, 0.5); for (let k = 0; k < 4; k++) { const a = (k / 4) * PI * 2 + PI / 4; m.gbox(0xfff0c0, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0, 0.22, 0.06, 0.02, 0, 0, a); } }); scene.add(STK.mark); }
  const t = STATE === 'run' && STK.cd <= 0 && !PL.dead ? stkTarget(stkRange(stkCls())) : null;
  STK.mark.visible = !!t;
  if (t) { const p = 1 + 0.12 * Math.sin(time * 10); STK.mark.position.set(laneX(t.lane), Math.max(0.9, (t.h1 || 0.8) * 0.6 + 0.5), zOf(t.z1 - 0.2)); STK.mark.scale.set(p, p, 1); STK.mark.rotation.z = time * 1.2; }
}
function stkPose(P) {
  if (STK.st < 0) return;
  const u = clamp(STK.st / 0.32, 0, 1), w = Math.sin(u * PI), s = STK.side, c = STK.cls, T = (n, x) => { P[n] = lerp(P[n], x, w); };
  if (c === 'blade' || c === 'mug' || c === 'seal') { T('torsoY', s * 0.6); T('torsoX', -0.25); T('sR', 1.5); T('sRz', -0.2 - 1.1 * (1 - u)); T('eR', 0.15); T('neckY', s * 0.3); }
  else if (c === 'bow' || c === 'mime') { T('torsoY', 0.5); T('neckY', 0.3); T('sL', 1.5); T('sLz', 0.1); T('eL', 0.05); T('sR', 1.45); T('eR', 2.0); T('sRz', -0.2); }
  else if (c === 'gun') { T('torsoY', 0.4); T('sR', 1.55); T('eR', 0.05); T('sL', 1.35); T('eL', 0.5); }
  else { T('sR', 2.4 - 1.3 * u); T('sL', 2.4 - 1.3 * u); T('eR', 0.4); T('eL', 0.4); T('torsoX', -0.2 + 0.4 * u); }
}
function moveLayer(dt, P, menu) { P = moveLayer__v11b(dt, P, menu); if (!menu) stkPose(P); return P; }
function timeScale() { return Math.min(timeScale__v11b(), STK.slow > 0 ? 0.45 : 1); }
function tap(x, y) {
  if (STATE === 'run' && y > 40 && FIN.ph !== 'win') { if (chCounter()) { stkAnim(null); return; } strike(); tap__v11(x, y); return; }
  tap__v11b(x, y);
}
// ---- hits: red edge glow, a short freeze on a crash, the damage beside the bar, the bar shakes ----
const HPFX = { a: 0, shk: 0, g: 0 };
function hpDamage(n) {
  const r = hpDamage__v11b(n);
  HPFX.a = n >= 30 ? 1 : 0.6; HPFX.shk = n >= 30 ? 0.45 : 0.3;
  if (n >= 30) hitStop = Math.max(hitStop, 0.07);
  floatText('-' + n, 52, 82, n >= 30 ? 1.1 : 0.85, 0.9);
  return r;
}
function hpHud() {
  const dt = frameDt || 1 / 60;
  if (HPFX.a > 0) {
    HPFX.a -= dt * 1.8;
    if (STATE === 'run' || STATE === 'count') for (let i = 0; i < 4; i++) {
      const t = 6 + i * 6, a = (0.4 - i * 0.09) * Math.max(0, HPFX.a); if (a <= 0) continue;
      ctx.fillStyle = `rgba(210,30,24,${a.toFixed(3)})`;
      ctx.fillRect(0, i * 6, W, 6); ctx.fillRect(0, H - t, W, 6); ctx.fillRect(i * 6, 0, 6, H); ctx.fillRect(W - t, 0, 6, H);
    }
  }
  if (HPFX.g > 0) {
    HPFX.g -= dt * 2.2;
    if (STATE === 'run') for (let i = 0; i < 3; i++) {
      const t = 6 + i * 6, a = (0.3 - i * 0.09) * Math.max(0, HPFX.g); if (a <= 0) continue;
      ctx.fillStyle = `rgba(255,214,110,${a.toFixed(3)})`;
      ctx.fillRect(0, i * 6, W, 6); ctx.fillRect(0, H - t, W, 6); ctx.fillRect(i * 6, 0, 6, H); ctx.fillRect(W - t, 0, 6, H);
    }
  }
  const sx = HPFX.shk > 0 ? Math.round(Math.sin(time * 70) * 3 * HPFX.shk / 0.45) : 0; if (HPFX.shk > 0) HPFX.shk -= dt;
  ctx.save(); ctx.translate(sx, 0); hpHud__v11b(); ctx.restore();
  if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') return;
  // the strike's recovery: a thin gold line under the health text, full when ready
  const k = clamp(1 - STK.cd / STK_CD, 0, 1);
  ctx.fillStyle = 'rgba(16,10,14,0.85)'; ctx.fillRect(7, 65, 68, 4);
  ctx.fillStyle = k >= 1 ? '#ffe08a' : '#8a6a30'; ctx.fillRect(8, 66, Math.round(66 * k), 2);
}
function milestones() { milestones__v11b(); stkTick(frameDt || 1 / 60); }
function resetRun() { resetRun__v11b(); STK.cd = 0; STK.st = -1; STK.slow = 0; STK.combo = 0; STK.comboT = 0; STK.pend.length = 0; HPFX.a = HPFX.shk = HPFX.g = 0; if (STK.mark) STK.mark.visible = false; }
