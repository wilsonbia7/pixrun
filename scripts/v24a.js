/* ===== v24a · DÖVÜŞ DERİNLİĞİ. The arena gets four new tools and a last stage:
   1. ÖFKE: a bar under the boss's bar. Close calls (+22), parries (+30), perfect dodges (+20) and hits (+8) fill it; a blow taken
      empties a fifth of it. Full, a button lights up at the bottom (or the E key): the ÖFKE VURUŞU.
   2. ÖFKE VURUŞU: each weapon family has its own special strike (a rain of arrows, a spear from the sky, a ground-splitter, a
      dance of knives, a lash that binds...). It breaks off the boss's attack, does about a third of a stage, and some families stun.
   3. KAÇIŞ YUVARLANMASI: in the arena a slide is also a dodge roll. Its first moment is untouchable: a blow that lands then is
      a KUSURSUZ KAÇIŞ (no damage, rage, combo). It needs a breath (1.1 s) before it works again.
   4. KOMBO: hits, close calls, parries and perfect dodges chain up until a blow lands on the hero. The chain multiplies the
      points of every hit (up to ×3), makes the special strike stronger (up to +40 %) and every fifth link pours rage in.
   5. IV. EVRE · CAN HAVLİ: below 12 % the boss rises once more, red and faster; at zero he spends his last breath on a fall of
      fire on every lane, one after another (step into a lane already struck), and only then goes down.
   Normal strike damage is unchanged (the old tests and the balance hold). ===== */
const ARN_SP = {
  arrow: { n: 6, gap: 0.07, dmg: 5, name: 'OK YAĞMURU', spread: 1.6 },
  stone: { n: 5, gap: 0.09, dmg: 6, name: 'TAŞ SAĞANAĞI', spread: 1.4, stun: 0.8, st: 'SERSEMLEDİ!' },
  spear: { n: 1, gap: 0, dmg: 30, name: 'GÖK MIZRAĞI', sc: 4.2 },
  rang: { n: 4, gap: 0.12, dmg: 7, name: 'ÇİFT BUMERANG', spread: 2.4 },
  knife: { n: 8, gap: 0.05, dmg: 4, name: 'BIÇAK DANSI', spread: 1.8 },
  slash: { n: 3, gap: 0.14, dmg: 10, name: 'KILIÇ FIRTINASI', sc: 3.2 },
  quake: { n: 1, gap: 0, dmg: 24, name: 'YER YARAN', sc: 3.6, stun: 1.2, st: 'YERE ÇAKILDI!' },
  lash: { n: 2, gap: 0.16, dmg: 10, name: 'KAMÇI DOLAMASI', stun: 1.5, st: 'BAĞLANDI!' },
  orb: { n: 5, gap: 0.08, dmg: 6, name: 'KUT IŞINI', spread: 1.0 },
  bolt: { n: 3, gap: 0.12, dmg: 9, name: 'KUT YUMRUĞU', sc: 2.6 }
};
const ARN_RAGE = { near: 22, parry: 30, perf: 20, hit: 8, pet: 4, hurt: -20 };
ARN_STAGE_TEMPO.push(1.24);
// the fourth stage: the third, faster, one more attack before he tires, a shorter opening
for (const k in ARN_DEF) { const L = ARN_DEF[k].st; if (L.length === 3) L.push(Object.assign({}, L[2], { n: 4, tw: L[2].tw * 0.9, tr: L[2].tr * 0.92, wv: L[2].wv + 2, tl: L[2].tl * 0.92, gap: 0.38, open: 1.45, last: true })); }
Object.assign(ARN, { rage: 0, rageV: 0, combo: 0, comboMax: 0, comboT: 0, iT: 0, iUsed: false, rollCd: 0, wasRoll: false, perf: 0, sp: null, spB: [], spN: 0, gasp: false, gaspL: false, fT: 0, lastDmg: 0 });
Object.assign(ARN_HINT, { lastgasp: 'SON NEFES! VURULAN ŞERİDE GEÇ!' });
// hooks that the difficulty and the bosses' own items (v24b) redeclare
function arnDmgK() { return 1; }
function arnRageK() { return 1; }
function arnIWin() { return 0.3; }
function arnSpBonus() { return 1; }
function arnComboBonus() { return 1; }
function arnComboSave() { return false; }
function arnOnPerfect() {}
function arnComboK() { return (1 + Math.min(20, ARN.combo) * 0.1) * arnComboBonus(); }
function arnSpK() { return (1 + Math.min(10, ARN.combo) * 0.04) * arnSpBonus(); }
function arnRageAdd(n) {
  if (!ARN.on || ARN.gasp) return;
  const was = ARN.rage;
  ARN.rage = clamp(ARN.rage + (n > 0 ? n * arnRageK() : n), 0, 100);
  if (was < 100 && ARN.rage >= 100 && ARN.ph === 'fight') {
    sfx('roar'); buzz([20, 20, 20]); flash = Math.max(flash, 0.05);
    const s = toScreen(PL.x, PL.y + 2.6, 0); floatText('ÖFKE DOLDU!', s[0], s[1], 1.1, 1.1);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; addPart(PL.x + Math.cos(a) * 0.7, PL.y + 1.1, dist + Math.sin(a) * 0.7, Math.cos(a) * 2, rnd(2, 4), Math.sin(a) * 2, 0.6, pick([0xff6a2a, 0xffd23a, 0xff3a2a]), 0.09, -1, true); }
  }
}
function arnCombo(n) {
  if (!ARN.on) return;
  ARN.combo += n; ARN.comboT = 1; ARN.comboMax = Math.max(ARN.comboMax, ARN.combo);
  if (ARN.combo > 0 && ARN.combo % 5 === 0) { arnRageAdd(15); floatText('KOMBO ' + ARN.combo + '!  ÖFKE +15', W / 2, H * 0.27, 1.0, 1.0); arnDrum('T', 0.7); }
}
function arnComboBreak() { if (ARN.combo >= 3 && !ARN.auto) floatText('KOMBO KIRILDI', W / 2, H * 0.27, 0.8, 0.8); ARN.combo = 0; }

/* ---- hits: the old rules, plus the combo, the difficulty, the fourth stage and the last breath ---- */
function arnHit(dmg, how) {
  if (ARN.gasp) return;   // nothing hurts him while he spends his last breath
  if (how === 'sp' && ARN.roarT > 0) dmg *= 0.5;   // a special that runs on through a roar does not skip a stage
  dmg = Math.max(1, Math.round(dmg * arnDmgK()));
  ARN.hits++; ARN.hitT = 0.45; ARN.stag = 1; ARN.eyeT = 0.5; ARN.lagT = 0.5; ARN.lastDmg = dmg;
  if (arnWeakPos(_arW)) arnHitFx(_arW, dmg);
  ARN.hp = Math.max(0, ARN.hp - dmg);
  if (how !== 'pet') arnCombo(1);
  if (how !== 'sp') arnRageAdd(how === 'pet' ? ARN_RAGE.pet : ARN_RAGE.hit);
  const pts = Math.round((how === 'rock' ? 500 : how === 'sp' ? 400 : 800) * mult() * arnComboK()); score += pts;
  if (how !== 'sp') floatText(arnHitTxt(how) + '  +' + pts, W / 2, H * 0.34, 1.0, 1.0);
  if (ARN.hp <= 0 && ARN.st < 4) { ARN.hp = Math.max(ARN.hp, 6); arnRage(); return; }   // he always rises once more
  if (ARN.hp <= 0) { arnGasp(); return; }
  if ((ARN.st === 1 && ARN.hp <= 66) || (ARN.st === 2 && ARN.hp <= 33) || (ARN.st === 3 && ARN.hp <= 12)) { arnRage(); return; }
  if (how === 'rock') arnStun(null, 1);
}
function arnRage() {
  ARN.st++; ARN.bag = []; arnClearHaz(); ARN.cur = null; ARN.open = 0; ARN.rec = 0; ARN.n = 0; ARN.roarT = 1.5;
  const nm = ARN_DEF[ARN.kind].name;
  if (ARN.st >= 4) { bigText(nm + ' CAN HAVLİNDE!', 1.6); bigText('IV. EVRE · SON', 1.2); dangerPulse(1); flash = Math.max(flash, 0.12); }
  else { bigText(nm + ' ÖFKELENDİ!', 1.6); bigText(ARN.st === 2 ? 'II. EVRE' : 'III. EVRE', 1.2); }
  sfx('roar'); sfx('rumble'); addShake(ARN.st >= 4 ? 14 : 10); dangerPulse(1); buzz([60, 40, 60]); ARN.gap = 0.8;
  for (let i = 0; i < 40; i++) addPart(rnd(-8, 8), rnd(6, 11), dist - rnd(-13, 3), 0, 0, 0, 1.6, pick(ARN.st >= 4 ? [0x8a2a1a, 0xc84a2a, 0x5a4a3a] : [0x8a7a64, 0x6a5a48, 0x5a4a3a]), rnd(0.06, 0.13), 9, false, rnd(0, 0.8));
}
// the last breath: fire falls on every lane one beat after another; then he goes down
function arnGasp() {
  ARN.gasp = true; ARN.gaspL = false; ARN.hp = 0; arnClearHaz(); arnTbDrop(); ARN.cur = null; ARN.open = 0; ARN.rec = 0; ARN.gap = 99; ARN.roarT = 1.1;
  if (ARN.sp) ARN.sp.q = 0;
  bigText('SON NEFES!', 1.3); sfx('roar'); sfx('rumble'); addShake(12); dangerPulse(1); buzz([80, 40, 80]); flash = Math.max(flash, 0.15);
}
function arnPlan(k) {
  if (k === 'lastgasp') {
    const b = arnBeatLen(), L = arnShuf([-1, 0, 1]), S = arnStage();
    return L.map((l, i) => ({ k: 'strike', v: 'fall', lanes: [l], d: i * b, tw: Math.max(S.tw, 2 * b), tf: 0.6, dmg: 24, txt: 'SON NEFES!', hint: i ? null : 'lastgasp' }));
  }
  return arnPlan__v32(k);
}
function arnStun(txt, k) {
  arnStun__v32(txt, k);
  if (txt === 'SAVUŞTURDUN!') { arnRageAdd(ARN_RAGE.parry); arnCombo(1); }
}
function arnNear(h) {
  arnNear__v32(h);
  arnRageAdd(ARN_RAGE.near); arnCombo(1);
}
// a blow during the roll's first moment does nothing: a perfect dodge
function arnHurt(n, what) {
  if (ARN.on && ARN.iT > 0 && !ARN.auto && !PL.dead) {
    if (!ARN.iUsed) {
      ARN.iUsed = true; ARN.perf++;
      arnRageAdd(ARN_RAGE.perf); arnCombo(1);
      hitStop = Math.max(hitStop, 0.07); flash = Math.max(flash, 0.05); sfx('whoosh'); arnDrum('T', 0.8); buzz(15);
      arnGhost(0xffffff, 0.45);
      sparks(PL.x, PL.y + 0.8, dist, 18, [0xffffff, 0xfff0c0, 0xffd23a], 5, 0.5, 0.08, 1);
      const s = toScreen(PL.x, PL.y + 2.4, 0); floatText('KUSURSUZ KAÇIŞ!', s[0], s[1], 1.0, 0.9);
      arnOnPerfect();
    }
    PL.inv = Math.max(PL.inv || 0, 0.12);
    return;
  }
  const t0 = ARN.taken;
  arnHurt__v32(n, what);
  if (ARN.on && ARN.taken > t0) { if (!arnComboSave()) arnComboBreak(); ARN.rage = Math.max(0, ARN.rage + ARN_RAGE.hurt); }
}

/* ---- the special strike ---- */
// the strike of the weapon in hand; with none, the hero's own (an archer's arrows, a swordsman's blades, a drummer's quake)
const ARN_SP_CLS = { bow: 'arrow', blade: 'slash', gun: 'bolt', drum: 'quake', mug: 'stone', mime: 'orb' };
function arnSpStyle() { return EQS.fam ? arnShotStyle() : ARN_SP_CLS[stkCls()] || 'bolt'; }
function arnSpReady() { return ARN.on && STATE === 'run' && ARN.ph === 'fight' && ARN.rage >= 100 && !ARN.sp && !ARN.gasp && FIN.ph === 'off'; }
function arnSpecial() {
  if (!arnSpReady()) return false;
  const sty = arnSpStyle(), S = ARN_SP[sty] || ARN_SP.bolt, c = arnShotCol();
  ARN.rage = 0; ARN.spN++;
  arnClearHaz(); ARN.cur = null; ARN.pendK = null; ARN.n = 0; ARN.open = 0; ARN.rec = 0; ARN.gap = 99;
  const wk = ARN.wk && ARN.wk.fam ? 1.5 : 1;
  ARN.sp = { sty, S, c, q: S.n, t: 0, next: 0.32, k: arnSpK() * wk, first: true };
  bigText(S.name + '!', 1.2); floatText('ÖFKE VURUŞU', W / 2, H * 0.42, 0.9, 1.0);
  hitStop = Math.max(hitStop, 0.12); flash = Math.max(flash, 0.14); addShake(5); buzz([40, 30, 80]); sfx('swing'); sfx('whoosh'); camKick = Math.max(camKick, 0.6);
  ARN.swT = 0.4; stkAnim(null);
  arnGhost(0xffd23a, 0.55); arnGhost(0xff6a2a, 0.35);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; addPart(PL.x + Math.cos(a) * 0.5, PL.y + 1.2, dist + Math.sin(a) * 0.5, Math.cos(a) * 6, rnd(0, 2), Math.sin(a) * 6, 0.45, pick([0xfff0c0, c[0], 0xff6a2a]), 0.1, 0, true); }
  if (sty === 'quake') { arnDust(PL.x, 0.2, 0, 26, 6, 0xd8c8a8); addShake(8); sfx('boulder'); }
  return true;
}
function arnSpTick(dt) {
  const P = ARN.sp;
  if (P) {
    P.t += dt;
    while (P.q > 0 && P.t >= P.next) {
      P.q--; P.next += P.S.gap;
      const K = ARN_SHOT_K[P.sty] || ARN_SHOT_K.bolt, sp = P.S.spread || 0, o = arnShotObj(P.sty, P.c);
      const b = { obj: o, t: 0, tf: K.tf * 1.7 + 0.08, x0: PL.x + rnd(-0.5, 0.5) * sp, y0: PL.y + 1.3 + (sp ? rnd(0, 1.4) : 0), z0: -0.6, sty: P.sty, arc: K.arc + (sp ? rnd(0.6, 2.2) : 0.4),
        side: sp ? rnd(-1, 1) * sp : (K.side || 0) * (PL.lane > 0 ? -1 : 1), dmg: P.S.dmg * P.k, sc: P.S.sc || 2.2, c: P.c, first: P.first };
      P.first = false;
      o.scale.setScalar(b.sc); ARN.spB.push(b);
      sparks(PL.x, PL.y + 1.3, dist + 0.7, 5, [0xffffff, P.c[0]], 3, 0.18, 0.06);
      if (P.sty === 'slash' || P.sty === 'knife') { const a = arnArcObj(); a.position.set(PL.x, PL.y + 1.2, -0.9); a.rotation.set(0, 0, (P.q % 2 ? 1 : -1) * 0.6); arnFxAdd(a, 'arc', 0.16); }
      sfx(P.sty === 'lash' ? 'crack' : 'whoosh');
    }
  }
  for (let i = ARN.spB.length - 1; i >= 0; i--) {
    const b = ARN.spB[i]; b.t += dt;
    const u = clamp(b.t / b.tf, 0, 1), ok = arnWeakPos(_arV), o = b.obj;
    if (ok) {
      if (b.sty === 'lash') {
        o.position.set(b.x0, b.y0, b.z0); o.lookAt(_arV.x, _arV.y, _arV.z);
        const len = Math.hypot(_arV.x - b.x0, _arV.y - b.y0, _arV.z - b.z0) * smooth(u); o.scale.set(b.sc * 0.8, b.sc * 0.8, Math.max(0.05, len));
      } else {
        let x = lerp(b.x0, _arV.x, u) + b.side * Math.sin(u * PI), y = lerp(b.y0, _arV.y, u) + b.arc * Math.sin(u * PI), z = lerp(b.z0, _arV.z, u);
        if (b.sty === 'quake') { const g = u < 0.7 ? 0 : (u - 0.7) / 0.3; y = lerp(0.05, _arV.y, g * g); for (let j = 0; j < 4; j++) addPart(x + rnd(-0.8, 0.8), 0.1, dist - z + rnd(-0.4, 0.4), rnd(-1.5, 1.5), rnd(3, 7), 0, 0.6, pick([0x8a7a64, 0xd8c8a8, b.c[0]]), rnd(0.08, 0.14), 12); }
        if (b.sty === 'spear' && u < 0.5) y += (0.5 - u) * 8;   // it falls from above
        o.position.set(x, y, z);
        if (b.sty === 'rang' || b.sty === 'knife') o.rotation.set(0, b.t * 40, 0);
        else if (b.sty === 'slash') { o.rotation.set(0, 0, 0); o.scale.setScalar(b.sc * (1 + 0.6 * u)); }
        else if (b.sty === 'stone') o.rotation.x += dt * 20;
        else o.lookAt(_arV.x, _arV.y, _arV.z);
        for (let j = 0; j < 2; j++) addPart(x + rnd(-0.15, 0.15), y + rnd(-0.15, 0.15), dist - z, 0, 0, 0, 0.3, pick([0xfff0c0, b.c[0], 0xff6a2a]), 0.08, 0, true);
      }
    }
    if (u >= 1 || !ok) {
      o.visible = false; o.scale.setScalar(1); ARN.spB.splice(i, 1);
      if (ok && ARN.on && ARN.ph === 'fight') { arnImpact(_arV, { sty: b.sty, big: true }); arnHit(b.dmg, 'sp'); }
    }
  }
  if (P && P.q <= 0 && !ARN.spB.length) {
    ARN.sp = null;
    if (ARN.on && ARN.ph === 'fight' && !ARN.gasp) {
      if (P.S.stun && ARN.roarT <= 0) arnStun(P.S.st, P.S.stun);
      else if (ARN.gap > 50) ARN.gap = 0.9;
    }
  }
}
function arnSpClear() { ARN.sp = null; for (const b of ARN.spB) { b.obj.visible = false; b.obj.scale.setScalar(1); } ARN.spB.length = 0; }

/* ---- the fight's wiring ---- */
function arnStart(who) {
  const ok = arnStart__v32(who); if (!ok) return ok;
  arnSpClear();
  Object.assign(ARN, { rage: 0, rageV: 0, combo: 0, comboMax: 0, comboT: 0, iT: 0, iUsed: false, rollCd: 0, wasRoll: (PL.roll || 0) > 0, perf: 0, spN: 0, gasp: false, gaspL: false, fT: 0, lastDmg: 0 });
  return ok;
}
function arnEnd(hard) { arnSpClear(); ARN.gasp = false; ARN.iT = 0; arnEnd__v32(hard); }
function arnV24Tick() {
  if (!ARN.on) return;
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  ARN.rageV = lerp(ARN.rageV, ARN.rage, Math.min(1, rdt * 10)); ARN.comboT = Math.max(0, ARN.comboT - rdt * 4);
  if (STATE !== 'run' || PL.dead) return;
  if (ARN.ph === 'fight') ARN.fT += rdt;
  // the dodge roll: the first moment of a slide is untouchable, then a breath
  const roll = (PL.roll || 0) > 0;
  ARN.rollCd = Math.max(0, ARN.rollCd - rdt); ARN.iT = Math.max(0, ARN.iT - rdt);
  if (roll && !ARN.wasRoll && ARN.ph === 'fight' && ARN.rollCd <= 0) { ARN.iT = arnIWin(); ARN.iUsed = false; ARN.rollCd = 1.1; arnGhost(0xfff0c0, 0.3); }
  ARN.wasRoll = roll;
  arnSpTick(rdt);
  // the last breath: after the roar, the fire; when it has fallen, he goes down
  if (ARN.gasp && ARN.ph === 'fight') {
    if (!ARN.gaspL && ARN.roarT <= 0 && !ARN.cur) { ARN.gaspL = true; ARN.gap = 99; arnLaunch('lastgasp'); }
    else if (ARN.gaspL && !ARN.cur && !ARN_HAZ.length) { ARN.gasp = false; ARN.ph = 'down'; ARN.t = 0; ARN.open = 0; arnClearHaz(); arnTbDrop(); bigText('SENDELİYOR · BİTİR ONU!', 1.4); }
    else if (ARN.gaspL && ARN.cur && !ARN.cur.wait && ARN.cur.t >= ARN.cur.end && !ARN_HAZ.length) ARN.cur = null;
  }
  // the fourth stage burns
  if (ARN.st >= 4 && ARN.ph === 'fight' && arnWeakPos(_arW) && Math.random() < 0.5) addPart(_arW.x + rnd(-1.4, 1.4), _arW.y + rnd(-2, 0.4), dist - _arW.z + rnd(-0.5, 0.5), rnd(-0.4, 0.4), rnd(1.5, 3.5), 0, 0.8, pick([0xff3a2a, 0xff8a2a, 0xffd060]), rnd(0.07, 0.12), -1.2, true);
  if (ARN.auto && arnSpReady() && ARN.roarT <= 0 && !ARN_HAZ.length) arnSpecial();
  // the first fights teach the new tools
  if (ARN.ph === 'fight' && !ARN.hint.v24 && !ARN.auto && ARN.fT > 0.6) {
    ARN.hint.v24 = true;
    if ((SAVE.v24h || 0) < 3) { SAVE.v24h = (SAVE.v24h || 0) + 1; floatText('AŞAĞI KAYDIR: KAÇIŞ YUVARLANMASI', W / 2, H * 0.62, 0.9, 2.4); floatText('KIL PAYLARI ÖFKEYİ DOLDURUR', W / 2, H * 0.66, 0.9, 2.4); }
  }
}
function arnSpRect() { const w = Math.min(176, W - 40), h = 28; return { x: Math.round(W / 2 - w / 2), y: Math.round(H * 0.74), w, h }; }
function arnHud() {
  arnHud__v32();
  if (!ARN.on || STATE !== 'run' || (ARN.ph !== 'fight' && ARN.ph !== 'in')) return;
  const bw = Math.min(220, W - 100), bx = Math.round(W / 2 - bw / 2), y = 128 + 8 + 17;
  // the fourth stage: the edges glow red on the beat
  if (ARN.st >= 4) { const a = 0.1 + 0.14 * ARN.pulse; ctx.fillStyle = 'rgba(200,40,30,' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, W, 6); ctx.fillRect(0, H - 6, W, 6); ctx.fillRect(0, 0, 6, H); ctx.fillRect(W - 6, 0, 6, H); }
  // the rage bar
  const rw = Math.round(bw * 0.5), rx = bx, full = ARN.rage >= 100;
  drawText('ÖFKE', rx, y - 1, full ? 7 : 6, 1, 'left', 8);
  const gx = rx + 30, gw = rw - 30;
  ctx.fillStyle = 'rgba(16,10,14,0.9)'; ctx.fillRect(gx - 1, y - 1, gw + 2, 7);
  ctx.fillStyle = '#3a1a12'; ctx.fillRect(gx, y, gw, 5);
  ctx.fillStyle = full ? (Math.floor(time * 10) % 2 ? '#ffffff' : '#ffd23a') : ARN.rageV > 66 ? '#ff6a2a' : '#d0502a';
  ctx.fillRect(gx, y, Math.round(gw * clamp(ARN.rageV / 100, 0, 1)), 5);
  // the dodge roll is ready: a small white pip
  const rd = ARN.rollCd <= 0;
  ctx.fillStyle = rd ? '#f0e0c0' : 'rgba(240,224,192,0.25)'; ctx.fillRect(gx + gw + 5, y, 5, 5);
  // the combo
  if (ARN.combo >= 2) { const sc = ARN.comboT > 0.5 ? 2 : 1; drawText('KOMBO X' + ARN.combo, bx + bw, y - (sc - 1) * 3, ARN.combo >= 10 ? 7 : 15, sc, 'right', 8); }
  // the special strike's button
  if (full && ARN.ph === 'fight' && !ARN.sp && !ARN.gasp) {
    const r = arnSpRect(), S = ARN_SP[arnSpStyle()] || ARN_SP.bolt, p = Math.floor(time * 6) % 2;
    ctx.fillStyle = 'rgba(16,10,14,0.85)'; ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.fillStyle = p ? '#c8402a' : '#e8602a'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = 'rgba(255,240,192,0.35)'; ctx.fillRect(r.x, r.y, r.w, 2);
    drawText(S.name, W / 2, r.y + 5, 9, 1, 'center', 8);
    drawText('ÖFKE VURUŞU · DOKUN', W / 2, r.y + 16, 15, 1, 'center', 8);
  }
}
function tap(x, y) {
  if (STATE === 'run' && ARN.on && FIN.ph === 'off' && arnSpReady()) {
    const r = arnSpRect();
    if (x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y - 6 && y <= r.y + r.h + 6) { arnSpecial(); return; }
  }
  tap__v32(x, y);
}
window.addEventListener('keydown', (e) => {
  if (STATE !== 'run' || !ARN.on || e.repeat) return;
  if (e.key === 'e' || e.key === 'E' || e.key === 'q' || e.key === 'Q') { if (arnSpecial()) { e.preventDefault(); e.stopImmediatePropagation(); } }
}, true);
function update(dt) { update__v32(dt); arnV24Tick(); }
