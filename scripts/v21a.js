/* ===== V21-A · THE FIGHT HAS A PULSE. Three things that make the arena a skill and not a wait:
   1. Rhythm: the arena keeps its own beat (the world's tempo, faster in each stage). A davul sounds on the beat over the muffled
      music, the braziers and the danger marks swell with it, and every attack is launched on a beat and lands on a beat: the
      last beat before a blow is a sharp 'tek'. Learn the song and you dodge on the beat (II and III: faster, and the rain falls
      on the half beats).
   2. A close call (KIL PAYI): leave the lane, jump the wave or slide the log in the last moment and the boss's attack is wasted:
      gold sparks, a short freeze, points, and he tires half an attack sooner. Three in a row fill the hero's nerve: the next
      strike hits twice as hard.
   3. A weakness: every boss fears some weapons and some companions (ARN_WEAK). With such a weapon the strike does ×1.5; with
      such a companion it strikes the weak point by itself once in every opening. The fight tells you at the start.
   The game clock keeps the beat (the tests run without sound); the drum is played on the sound bus, unmuffled. ===== */
const ARN_WEAK = {
  tg: { fam: ['yay', 'arbalet', 'sapan'], pet: ['togrul', 'erten'], t: 'OK VE SAPAN GÖZÜNÜ KORKUTUR' },
  evren: { fam: ['balta', 'tirpan'], pet: ['togrul', 'baykus'], t: 'BALTA VE TIRPAN PULLARINI KESER' },
  albasti: { fam: ['asa', 'kamci'], pet: ['kugu', 'kamana'], t: 'UMAY KUĞUSU VE KAM ONU KOVAR' },
  karakus: { fam: ['yay', 'arbalet', 'bumerang'], pet: ['erten', 'aybike'], t: 'OK VE BUMERANG KANADINI DELER' },
  yelbegen: { fam: ['balyoz', 'balta'], pet: ['bars', 'ceri'], t: 'BALYOZ VE BALTA BAŞLARINI EZER' },
  atesdevi: { fam: ['mizrak', 'topuz'], pet: ['kugu', 'bars'], t: 'MIZRAK KÜL KABUĞUNU DELER' },
  elci: { fam: ['asa', 'topuz'], pet: ['kut', 'kamana'], t: 'KUT IŞIĞI VE ASA KARANLIĞINI YAKAR' },
  buzcan: { fam: ['asa', 'balyoz'], pet: ['ayi', 'toygar'], t: 'ATEŞ ASASI VE BALYOZ BUZUNU KIRAR' },
  kumcin: { fam: ['bumerang', 'kamci'], pet: ['tilki', 'kuzgun'], t: 'BUMERANG VE KAMÇI RÜZGÂRINI KESER' },
  golge: { fam: ['hancer', 'cift'], pet: ['kut', 'geyik'], t: 'HIZLI BIÇAKLAR VE IŞIK ONU DAĞITIR' },
  kokboz: { fam: ['kamci', 'mizrak'], pet: ['tay', 'bori'], t: 'KAMÇI VE MIZRAK ONU YAVAŞLATIR' }
};
Object.assign(ARN, { bt: 0, bi: 0, pulse: 0, pendK: null, clk: 0, leftT: {}, jT: -9, rT: -9, prevLane: 0, prevAir: false, prevRoll: false, nerve: 0, crit: false, near: 0, wk: null, wkHit: false, petDone: false, lastTek: -1 });
const ARN_STAGE_TEMPO = [1, 1.08, 1.16];
function arnBpm() { const d = ARN_DEF[ARN.kind], b = (d && d.bpm) || (TRACKS.w[curTheme] && TRACKS.w[curTheme].bpm) || 120; return b * ARN_STAGE_TEMPO[ARN.st - 1]; }
function arnBeatLen() { return 60 / arnBpm(); }
function arnDrum(c, v) { if (!AU.ac || !SAVE.sfx || AU.ac.state !== 'running') return; mzDrum(c, AU.ac.currentTime + 0.005, v, AU.sfx); }
function arnBeat() {
  ARN.bi++; ARN.pulse = 1;
  const bar = ARN.bi % 4 === 0;
  arnDrum(bar ? 'B' : 'D', bar ? 0.55 : 0.4);
  if (ARN.st >= 2) arnDrum('K', 0.25);
  if (bar && ARN.g) { addShake(0.5); for (const f of ARN.g.userData.fires) addPart(f.position.x, 1.7, dist - (ARN.g.position.z + f.position.z), rnd(-0.4, 0.4), rnd(2, 3.5), 0, 0.5, pick([0xffb040, 0xffd060]), 0.07, -1, true); }
  // the last beat before a blow: a sharp 'tek' and the mark flashes
  const bl = arnBeatLen();
  for (const h of ARN_HAZ) {
    if (h.done || h.t < -0.01) continue;
    const left = h.tw + h.tf - h.t;
    if (left > bl * 0.5 && left < bl * 1.5 && h.tek !== ARN.bi) { h.tek = ARN.bi; h.flash = 1; if (ARN.lastTek !== ARN.bi) { ARN.lastTek = ARN.bi; arnDrum('T', 0.6); } }
  }
}
// every attack lands on a beat: the wind-up is stretched (never shortened) to the next whole beat, half beats in the last stage
function arnQuant(from) {
  const bl = arnBeatLen(), q = ARN.st >= 3 ? bl / 2 : bl;
  let sh = 0;
  for (let i = from; i < ARN_HAZ.length; i++) {
    const h = ARN_HAZ[i];
    if (h.t < 0) { const d = -h.t, dq = Math.ceil(d / q - 1e-6) * q; h.t = -dq; }
    const I = -h.t + h.tw + h.tf, Iq = Math.max(2 * bl, Math.ceil(I / bl - 1e-6) * bl);
    h.tw += Iq - I; sh = Math.max(sh, Iq - I);
  }
  if (ARN.cur) ARN.cur.end += sh;
}
function arnLaunch(k) {
  if (!ARN.onBeat) { ARN.pendK = k; ARN.cur = { k, t: 0, end: 1e9, wait: true }; return; }   // wait for the beat
  const n0 = ARN_HAZ.length;
  arnLaunch__v21(k);
  arnQuant(n0);
}
function arnBeatTick(dt) {
  ARN.onBeat = false;
  ARN.pulse = Math.max(0, ARN.pulse - dt * 4);
  for (const h of ARN_HAZ) if (h.flash) h.flash = Math.max(0, h.flash - dt * 3);
  if (ARN.ph !== 'fight' || STATE !== 'run' || PL.dead) return;
  ARN.bt += dt / arnBeatLen();
  if (ARN.bt >= 1) {
    ARN.bt -= Math.floor(ARN.bt); ARN.onBeat = true; arnBeat();
    if (ARN.cur && ARN.cur.wait && ARN.pendK) { const k = ARN.pendK; ARN.pendK = null; ARN.cur = null; arnLaunch(k); }
  }
}

/* ---- close calls ---- */
function arnNear(h) {
  ARN.near++; ARN.nerve = Math.min(3, ARN.nerve + 1);
  const S = arnStage(); ARN.n = Math.min(S.n, ARN.n + 0.5);
  const pts = Math.round(300 * mult()); score += pts;
  hitStop = Math.max(hitStop, 0.05); flash = Math.max(flash, 0.04);
  sparks(PL.x, PL.y + 1.0, dist, 22, [0xffd23a, 0xfff0c0, 0xffffff], 6, 0.6, 0.09, 1);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; addPart(PL.x + Math.cos(a) * 0.9, PL.y + 1.0 + Math.sin(a) * 0.9, dist, Math.cos(a) * 3, Math.sin(a) * 3, 0, 0.35, 0xffe080, 0.08, 0, true); }
  sfx('whoosh'); arnDrum('T', 0.8); buzz(15);
  const s = toScreen(PL.x, PL.y + 2.4, 0);
  floatText(ARN.nerve >= 3 && !ARN.crit ? 'KIL PAYI!  CESARET DOLDU: SONRAKİ VURUŞ ×2' : 'KIL PAYI!  +' + pts, s[0], s[1], 1.0, 0.9);
  if (ARN.nerve >= 3) ARN.crit = true;
}
function arnNearCheck(pre, taken0) {
  if (ARN.auto || PL.dead || ARN.taken !== taken0) return;
  const W0 = 0.42;
  for (const h of pre) {
    if (!h.done) continue;
    let L = null;
    if (h.k === 'rock' || h.k === 'charge') L = h.lane;
    else if (h.k === 'grab') L = clamp(Math.round(h.mx / 2.6), -1, 1);
    if (L !== null) { if (PL.lane !== L && ARN.leftT[L] !== undefined && ARN.clk - ARN.leftT[L] < W0) { arnNear(h); return; } continue; }
    if (h.k === 'wave' && ARN.clk - ARN.jT < W0 + 0.05) { arnNear(h); return; }
    if (h.k === 'log' && ARN.clk - ARN.rT < W0 + 0.1) { arnNear(h); return; }
  }
}
function arnTrack(dt) {
  ARN.clk += dt;
  if (PL.lane !== ARN.prevLane) { ARN.leftT[ARN.prevLane] = ARN.clk; ARN.prevLane = PL.lane; }
  const air = !!PL.air, roll = PL.roll > 0;
  if (air && !ARN.prevAir) ARN.jT = ARN.clk;
  if (roll && !ARN.prevRoll) ARN.rT = ARN.clk;
  ARN.prevAir = air; ARN.prevRoll = roll;
}

/* ---- weakness ---- */
function arnPetName() { const p = PETS.find((q) => q.id === SAVE.pet); return p ? p.n : ''; }
function arnWkInfo() {
  const W = ARN_WEAK[ARN.kind]; if (!W) return { fam: false, pet: false, W: null };
  return { fam: !!(EQS.fam && W.fam.includes(EQS.fam)), pet: !!(SAVE.pet && W.pet.includes(SAVE.pet) && petOn(SAVE.pet)), W };
}
function arnStart(who) {
  const ok = arnStart__v21(who); if (!ok) return ok;
  Object.assign(ARN, { bt: 0, bi: 0, pulse: 0, pendK: null, clk: 0, leftT: {}, jT: -9, rT: -9, prevLane: PL.lane, prevAir: false, prevRoll: false, nerve: 0, crit: false, near: 0, wkHit: false, petDone: false, lastTek: -1, onBeat: false });
  ARN.wk = arnWkInfo();
  const W = ARN.wk.W;
  if (W && !ARN.auto) {
    if (ARN.wk.fam) floatText('SİLAHIN ONUN ZAYIFLIĞI!  VURUŞ ×1.5', W / 2, H * 0.47, 0.9, 2.2);
    if (ARN.wk.pet) floatText(arnPetName() + ' ONA KARŞI SAVAŞACAK!', W / 2, H * 0.5, 0.9, 2.2);
    if (!ARN.wk.fam && !ARN.wk.pet) floatText('ZAYIFLIĞI: ' + W.t, W / 2, H * 0.47, 0.8, 2.4);
  }
  musicMuffle(true);
  return ok;
}
function arnEnd(hard) { const was = ARN.on; arnEnd__v21(hard); if (was || hard) musicMuffle(false); ARN.pendK = null; ARN.crit = false; }
function arnShoot() {
  arnShoot__v21();
  const b = ARN.bolts[ARN.bolts.length - 1]; if (!b) return;
  ARN.wkHit = false;
  if (ARN.wk && ARN.wk.fam) { b.dmg = Math.round(b.dmg * 1.5); ARN.wkHit = true; }
  if (ARN.crit) { b.dmg *= 2; ARN.crit = false; ARN.nerve = 0; b.obj.scale.setScalar(1.8); b.big = true; ARN.critHit = true; }
}
function arnHitTxt(how) {
  if (how === 'rock') return 'KAYA GÖZÜNE! SERSEMLEDİ';
  if (how === 'pet') return arnPetName() + ' SALDIRDI!';
  let t = ARN_DEF[ARN.kind].hit;
  if (ARN.critHit) { t = 'CESUR VURUŞ ×2!'; ARN.critHit = false; }
  else if (ARN.wkHit) { t = 'ZAYIF YERİNE! ×1.5'; ARN.wkHit = false; }
  return t;
}
// the companion that the boss fears strikes once in each opening
function arnPetTick() {
  if (ARN.open <= 0) { ARN.petDone = false; return; }
  if (!ARN.wk || !ARN.wk.pet || ARN.petDone || ARN.ph !== 'fight') return;
  const S = arnStage();
  if (S.open - ARN.open < 0.7) return;
  ARN.petDone = true;
  if (!arnWeakPos(_arV)) return;
  const x0 = PL.x + 1.2, y0 = 1.0;
  for (let i = 0; i < 24; i++) { const k = i / 23; addPart(lerp(x0, _arV.x, k), lerp(y0, _arV.y, k) + 1.2 * Math.sin(k * PI), dist - lerp(0, _arV.z, k), 0, 0, 0, 0.4, pick([0xfff0c0, 0xffd23a]), 0.08, 0, true, k * 0.18); }
  sfx('whoosh'); arnHit(8, 'pet');
}

/* ---- the fight's wiring ---- */
function update(dt) {
  const pre = ARN.on && ARN.ph === 'fight' ? ARN_HAZ.filter((h) => !h.done) : null, taken0 = ARN.taken;
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  if (ARN.on && STATE === 'run' && !PL.dead) { arnTrack(rdt); arnBeatTick(rdt); }
  update__v21(dt);
  if (pre && ARN.on) arnNearCheck(pre, taken0);
  if (ARN.on && STATE === 'run' && ARN.ph === 'fight') arnPetTick();
  // the pulse: braziers and the danger marks swell on the beat; a mark flashes on the last beat
  if (ARN.on && ARN.g && ARN.pulse > 0) for (const f of ARN.g.userData.fires) f.scale.multiplyScalar(1 + 0.6 * ARN.pulse);
  if (ARN.on) for (const h of ARN_HAZ) if (h.mark && h.mark.visible) { const k = 1 + 0.18 * ARN.pulse + 0.35 * (h.flash || 0); h.mark.scale.x *= k; h.mark.scale.z *= k; }
}
function arnHud() {
  arnHud__v21();
  if (!ARN.on || STATE !== 'run' || ARN.ph !== 'fight') return;
  const bw = Math.min(220, W - 100), bx = Math.round(W / 2 - bw / 2), by = 128 + 8 + 9;
  // the beat: four dots under the bar, the current one lit
  for (let i = 0; i < 4; i++) {
    const on = (ARN.bi % 4) === i, r = on ? 2 + Math.round(2 * ARN.pulse) : 1;
    ctx.fillStyle = on ? (i === 0 ? '#ffd23a' : '#f0e0c0') : 'rgba(240,224,192,0.35)';
    ctx.fillRect(Math.round(W / 2 - 18 + i * 12 - r), by - r, r * 2 + 1, r * 2 + 1);
  }
  // the nerve: three pips at the bar's left end
  for (let i = 0; i < 3; i++) {
    const on = i < ARN.nerve;
    ctx.fillStyle = on ? (ARN.crit && Math.floor(time * 8) % 2 ? '#ffffff' : '#ffd23a') : 'rgba(255,210,58,0.25)';
    ctx.fillRect(bx + i * 7, by - 2, 5, 5);
  }
  if (ARN.wk && (ARN.wk.fam || ARN.wk.pet)) drawText('ZAYIFLIK', bx + bw, by - 3, 6, 1, 'right', 8);
}
