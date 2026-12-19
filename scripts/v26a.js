
/* ===== v26a · EŞYALAR ANLAM KAZANIR, MEYDANDA YENİ SEÇENEKLER
   1. The weapon in hand now counts in the arena. Its rarity and level make every blow to the weak point stronger
      (MEYDAN GÜCÜ = (1 + 0,10 × rarity) × (1 + 0,06 × (level − 1)): a plain iron sword lv 1 is ×1,00, a divine one at lv 5 ×1,61).
      The same power scales the rage strike. A melee weapon (or a hero with no weapon who fights close) hits ×1,25 while the weak
      point is open: the opening is a blade's time.
   2. The enchantments work in the arena too, each with its own little sign:
      YAKMA burns the boss after a blow (3 × 2), ZEHİR poisons him (5 × 1, slower), KAN ÇEKME heals +3 a blow, YILDIRIM jumps on
      for 4 more, SERSEMLETME may stun him (20 % a blow: his weak point opens again), ALTIN BULMA pays 3 gold a blow, HIZ fills the
      rage faster (+15 %), DONDURMA widens the dodge's untouchable moment (+30 %), GERİ İTME turns away the first blow of every
      fight. Burns and poison never take him past a stage on their own: a stage is crossed only by a real blow.
   3. KARŞI VURUŞ: a perfect dodge (a roll or a dash through a blow) or a narrow escape opens a 1,2 s window in which the weak
      point can be struck even while it is closed (×0,8). A gold ring over him and the words KARŞI VUR! show it.
   4. UZAK ATIŞ: a ranged weapon (bow, crossbow, sling, staff, boomerang; or an archer with none) can chip the closed weak
      point: a tap on it lets fly a small shot (4 × power), once every 2,2 s. A melee fighter has the ×1,25 instead.
   5. TEÇHİZAT tells it: every weapon shows its arena power and what its enchantments do in the arena; the arena shows the weapon,
      its power and its enchantments when the fight begins. ===== */

const V26A = { dots: [], ctrT: 0, ctrN: 0, chipCd: 0, chipN: 0, chips: [], blk: false, csx: -1, csy: -1 };
const EFS_ARN = {
  yakma: 'YANIK 3×2', zehir: 'ZEHİR 5×1', kan: 'VURUŞ +3 CAN', yildirim: 'ZİNCİR +4', sersem: '%20 SERSEMLETİR', altin: 'VURUŞ +3 ALTIN',
  hiz: 'ÖFKE +%15', donma: 'KAÇIŞ ANI +%30', itme: 'İLK DARBEYİ SAVAR', direnc: 'HASAR -%10', nefes: 'CAN BİTİNCE 25 CANLA KALKAR', kalkan: 'KALKANLA BAŞLAR'
};
// the power of a weapon in the arena (an item, or the one in hand)
function v26PowOf(it) { if (!it) return 1; return Math.round((1 + 0.1 * it.r) * (1 + 0.06 * (Math.max(1, invLv(it.id)) - 1)) * 100) / 100; }
function v26Pow() { return EQS.wid && ITEM[EQS.wid] ? v26PowOf(ITEM[EQS.wid]) : 1; }
function v26Ranged() { return EQS.fam ? WFAM[EQS.fam].kind === 'ranged' : STK_RANGED.has(stkCls()); }
function v26Fmt(k) { return k.toFixed(2).replace('.', ','); }

/* ---- 1. the blow ---- */
function arnShoot() {
  const ctr = !!V26A.ctrShot;
  arnShoot__v36();
  const b = ARN.bolts[ARN.bolts.length - 1]; if (!b) return;
  let k = v26Pow() * obaK('boss');
  if (ctr) k *= 0.8;
  else if (!v26Ranged()) k *= 1.25;
  b.dmg = Math.max(1, Math.round(b.dmg * k)); b.v26 = true;
}
function arnSpecial() {
  const ok = arnSpecial__v36();
  if (ok && ARN.sp) ARN.sp.k *= v26Pow() * obaK('boss');
  return ok;
}

/* ---- 2. the enchantments at work ---- */
function v26Floor() { return ARN.st === 1 ? 67 : ARN.st === 2 ? 34 : ARN.st === 3 ? 13 : 1; }
// a small hurt that never crosses a stage by itself
function v26Chip(n, col) {
  if (!ARN.on || ARN.ph !== 'fight' || ARN.gasp || n <= 0) return 0;
  n = Math.max(1, Math.round(n * arnDmgK()));
  const d = Math.min(n, Math.floor(ARN.hp - v26Floor())); if (d <= 0) return 0;
  ARN.hp -= d; ARN.lagT = 0.5;
  if (arnWeakPos(_arW)) {
    const s = toScreen(_arW.x, _arW.y, _arW.z);
    if (!ARN.auto) floatText('-' + d, s[0] + rnd(-24, 24), s[1] - 8, 1.0, 0.7);
    sparks(_arW.x, _arW.y, dist - _arW.z, 10, col || [0xffd23a, 0xffffff], 4, 0.4, 0.07, 1);
  }
  return d;
}
function arnHit(dmg, how) {
  const st0 = ARN.st, ph0 = ARN.ph;
  arnHit__v36(dmg, how);
  if (how !== 'eye' || ph0 !== 'fight') return;
  const E = EQS.ef, tx = [];
  if (E.yakma) { V26A.dots.push({ t: 0, n: 3, ev: 0.5, d: 2 * E.yakma, col: [0xff6a2a, 0xffd23a, 0xff3a2a] }); tx.push('YANIYOR'); }
  if (E.zehir) { V26A.dots.push({ t: 0, n: 5, ev: 1.0, d: E.zehir, col: [0x8ad04a, 0xc8f070, 0x4a8a2a] }); tx.push('ZEHİRLENDİ'); }
  if (E.kan) { const h = 3 * E.kan; HP.v = Math.min(HP.max, HP.v + h); HPFX.g = Math.max(HPFX.g, 0.3); tx.push('+' + h + ' CAN'); }
  if (E.altin) { const g = 3 * E.altin; coinsRun += g; tx.push('+' + g + ' ALTIN'); }
  if (E.yildirim) { if (v26Chip(4 * E.yildirim, [0xfff0a0, 0xffffff, 0x9ad8ff]) > 0) tx.push('ZİNCİR'); }
  if (E.sersem && ARN.st === st0 && ARN.ph === 'fight' && !ARN.gasp && ARN.roarT <= 0 && Math.random() < 0.2 * E.sersem) { arnStun('SERSEMLEDİ!', 0.8); tx.push('SERSEM'); }
  if (tx.length && !ARN.auto) floatText(tx.join(' · '), W / 2, H * 0.39, 0.75, 1.0);
}
function arnRageK() { return arnRageK__v36() * (1 + 0.15 * (EQS.ef.hiz || 0)); }
function arnIWin() { return arnIWin__v36() * (1 + 0.3 * (EQS.ef.donma || 0)); }
function arnHurt(n, what) {
  if (ARN.on && EQS.ef.itme && !V26A.blk && n > 0 && !PL.dead) {
    V26A.blk = true; PL.inv = Math.max(PL.inv || 0, 0.35);
    sfx('crack'); buzz([20, 20, 20]); flash = Math.max(flash, 0.06);
    sparks(PL.x, PL.y + 1.2, dist - 0.6, 24, [0xffffff, 0xa8d8ff, 0xffd23a], 6, 0.5, 0.09, 1);
    if (!ARN.auto) { const s = toScreen(PL.x, PL.y + 2.6, 0); floatText('GERİ İTME: DARBE SAVUŞTURULDU', s[0], s[1], 0.9, 1.0); }
    return;
  }
  arnHurt__v36(n, what);
}

/* ---- 3. KARŞI VURUŞ ---- */
function v26CtrOpen(t) { if (!ARN.on || ARN.ph !== 'fight' || ARN.gasp) return; V26A.ctrT = Math.max(V26A.ctrT, t); }
function arnOnPerfect() { arnOnPerfect__v36(); v26CtrOpen(1.2); }
function arnNear(h) { arnNear__v36(h); v26CtrOpen(1.2); }
function v26Counter() {
  if (!ARN.on || ARN.ph !== 'fight' || ARN.open > 0 || V26A.ctrT <= 0 || ARN.bolts.length || ARN.gasp) return false;
  const o = ARN.open, r = ARN.rec;
  V26A.ctrShot = true;
  try { arnShoot(); } finally { V26A.ctrShot = false; }
  ARN.open = o; ARN.rec = r; V26A.ctrT = 0; V26A.ctrN++;
  sfx('crack'); hitStop = Math.max(hitStop, 0.05); camKick = Math.max(camKick, 0.3);
  if (!ARN.auto) floatText('KARŞI VURUŞ!', W / 2, H * 0.42, 1.0, 0.8);
  return true;
}

/* ---- 4. UZAK ATIŞ ---- */
function v26ChipShot() {
  if (!ARN.on || ARN.ph !== 'fight' || ARN.open > 0 || V26A.chipCd > 0 || !v26Ranged() || ARN.gasp) return false;
  if (!arnWeakPos(_arV)) return false;
  const sty = arnShotStyle(), c = arnShotCol(), o = arnShotObj(sty, c);
  o.scale.setScalar(1.2);
  V26A.chips.push({ o, t: 0, tf: 0.22, x0: PL.x, y0: PL.y + 1.3, z0: -0.6, d: 4 * v26Pow() });
  V26A.chipCd = 2.2; V26A.chipN++;
  ARN.swT = 0.25; stkAnim(null); sfx('whoosh');
  return true;
}
function v26ChipTick(dt) {
  for (let i = V26A.chips.length - 1; i >= 0; i--) {
    const b = V26A.chips[i]; b.t += dt;
    const u = clamp(b.t / b.tf, 0, 1), ok = arnWeakPos(_arV);
    if (ok) { b.o.position.set(lerp(b.x0, _arV.x, u), lerp(b.y0, _arV.y, u) + 0.6 * Math.sin(u * PI), lerp(b.z0, _arV.z, u)); b.o.lookAt(_arV.x, _arV.y, _arV.z); }
    if (u >= 1 || !ok) {
      b.o.visible = false; b.o.scale.setScalar(1); V26A.chips.splice(i, 1);
      if (ok && ARN.on && ARN.ph === 'fight') { arnImpact(_arV, { sty: arnShotStyle() }); if (v26Chip(b.d, [0xfff0c0, 0xffd23a]) > 0) arnRageAdd(3); }
    }
  }
}

/* ---- the tap: the old order, then the counter and the ranged chip on the closed weak point ---- */
function arnTap(x, y) {
  if (arnTap__v36(x, y)) return true;
  if (ARN.ph !== 'fight' || ARN.open > 0 || V26A.csx < 0) return false;
  if (Math.hypot(x - V26A.csx, y - V26A.csy) > Math.max(56, Math.min(W, H) * 0.16)) return false;
  if (V26A.ctrT > 0 && v26Counter()) return true;
  return v26ChipShot();
}

/* ---- the fight's wiring and the tick ---- */
function arnStart(who) {
  const ok = arnStart__v36(who); if (!ok) return ok;
  Object.assign(V26A, { dots: [], ctrT: 0, ctrN: 0, chipCd: 0, chipN: 0, blk: false, csx: -1, csy: -1 });
  for (const b of V26A.chips) b.o.visible = false; V26A.chips.length = 0;
  if (!ARN.auto) {
    const it = EQS.wid ? ITEM[EQS.wid] : null, ef = Object.keys(EQS.ef).filter((e) => EFS_ARN[e] && e !== 'kalkan' && e !== 'nefes' && e !== 'direnc');
    const line = (it ? it.n + ' · GÜÇ ×' + v26Fmt(v26Pow()) : 'SİLAHSIZ') + (ef.length ? ' · ' + ef.map((e) => EFS[e].n).join(' ') : '');
    floatText(line, W / 2, H * 0.58, 0.75, 2.4);
    floatText(v26Ranged() ? 'UZAK ATIŞ: KAPALI GÖZE DOKUN' : 'YAKIN DÖVÜŞ: AÇIKKEN VURUŞ ×1,25', W / 2, H * 0.61, 0.7, 2.4);
  }
  return ok;
}
function arnEnd(hard) {
  for (const b of V26A.chips) { b.o.visible = false; b.o.scale.setScalar(1); }
  V26A.chips.length = 0; V26A.dots.length = 0; V26A.ctrT = 0; V26A.csx = -1;
  arnEnd__v36(hard);
}
function v26aTick() {
  if (!ARN.on) return;
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  if (STATE !== 'run' || PL.dead) return;
  V26A.ctrT = Math.max(0, V26A.ctrT - rdt); V26A.chipCd = Math.max(0, V26A.chipCd - rdt);
  for (let i = V26A.dots.length - 1; i >= 0; i--) {
    const D = V26A.dots[i]; D.t += rdt;
    while (D.t >= D.ev && D.n > 0) { D.t -= D.ev; D.n--; v26Chip(D.d, D.col); }
    if (D.n <= 0 || ARN.ph !== 'fight') V26A.dots.splice(i, 1);
  }
  v26ChipTick(rdt);
  // where the closed weak point is on the screen, for the counter and the chip
  V26A.csx = -1;
  if (ARN.ph === 'fight' && ARN.open <= 0 && (V26A.ctrT > 0 || v26Ranged()) && arnWeakPos(_arV)) { const s = toScreen(_arV.x, _arV.y, _arV.z); V26A.csx = s[0]; V26A.csy = s[1]; }
  // the bot uses its counter as soon as it has one (the tests watch it)
  if (ARN.auto && V26A.ctrT > 0 && V26A.ctrT < 1.0) v26Counter();
}
function arnHud() {
  arnHud__v36();
  if (!ARN.on || STATE !== 'run' || ARN.ph !== 'fight' || V26A.csx < 0) return;
  const x = V26A.csx, y = V26A.csy;
  if (V26A.ctrT > 0) {
    const p = 0.5 + 0.5 * Math.sin(time * 18), r = 18 + 4 * p;
    ctx.globalAlpha = 0.85; ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r + 5, -PI / 2, -PI / 2 + PI * 2 * (V26A.ctrT / 1.2)); ctx.stroke(); ctx.globalAlpha = 1;
    drawText('KARŞI VUR!', x, y - r - 16, 9, 1, 'center', 8);
  } else if (v26Ranged()) {
    const k = 1 - V26A.chipCd / 2.2;
    ctx.globalAlpha = V26A.chipCd > 0 ? 0.35 : 0.7; ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 14, -PI / 2, -PI / 2 + PI * 2 * k); ctx.stroke();
    ctx.fillStyle = '#fff0c0'; for (const [dx, dy] of [[-18, 0], [18, 0], [0, -18], [0, 18]]) ctx.fillRect(x + dx - (dx ? 3 : 0), y + dy - (dy ? 3 : 0), dx ? 6 : 1, dy ? 6 : 1);
    ctx.globalAlpha = 1;
  }
}

/* ---- 5. TEÇHİZAT says it ---- */
function itemLines(it) {
  const L = itemLines__v36(it);
  if (!it || (typeof PITEM_DEF !== 'undefined' && PITEM_DEF[it.fam])) return L;
  const parts = [];
  if (it.slot === 'silah') parts.push('GÜÇ ×' + v26Fmt(v26PowOf(it)) + (WFAM[it.fam].kind === 'ranged' ? ' · UZAK ATIŞ' : ' · AÇIKKEN ×1,25'));
  for (const e of it.ef) if (EFS_ARN[e]) parts.push(EFS[e].n + ': ' + EFS_ARN[e]);
  if (parts.length) L.push('MEYDANDA: ' + parts.join(' · '));
  return L;
}
