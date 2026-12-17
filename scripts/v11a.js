/* ===== V11-A · CAN BARI VE KOVALAYANIN SALDIRILARI: the two-stumble rule is gone; the hero has health (HP 0-100).
   A scrape (small obstacle, side bump) costs 10; a crash (any obstacle head on) costs 34 and gives a short guard in which the hero
   passes through, as the shield does; a fall into a pit costs 34 and throws the hero back out. Five seconds without a hit and the
   health refills slowly. At 0 the chaser catches the hero (death, revive as before: Kut, shield and the horse still save first).
   Each time the health falls under 85, 70, 50, 30 and 15 the chaser of the land attacks, harder every time and never the same
   way twice in a row: rocks thrown over the hero's head into a lane (change lane or jump), a ground wave across the road (jump),
   rocks into two lanes at once (the third is the way), and their combinations. An attack takes the stretch of road right after
   the part already built (as the giant's attacks do), so nothing else is placed there; it is announced as it nears. A tap while a rock is
   in the air strikes it back (KARŞI VURUŞ). Rising 10 above a threshold arms it again. No attacks under bosses, the Anka flight,
   the horse ride or the realm. ===== */
const HP = { v: 100, max: 100, calm: 0, show: 0, hitT: 0, armed: [true, true, true, true, true], pend: 0, last: -1, lastKind: '', ann: 0, annLv: 0 };
const HP_TH = [85, 70, 50, 30, 15];
function hpReset() { HP.v = HP.max; HP.calm = 0; HP.hitT = 0; HP.armed = HP_TH.map(() => true); HP.pend = 0; HP.last = -1; HP.ann = 0; }
function hpDamage(n) {
  HP.v = Math.max(0, HP.v - n); HP.calm = 0; HP.hitT = 0.6; HP.show = 1;
  for (let i = 0; i < HP_TH.length; i++) if (HP.armed[i] && HP.v < HP_TH[i] && HP.v > 0) { HP.armed[i] = false; HP.pend = Math.max(HP.pend, i + 1); }
  return HP.v > 0;
}
// a scrape: the old stumble's look and feel, then damage; the chaser shows itself behind (GL) but no longer catches on a second one
function stumble() {
  sfx('stumble'); buzz(45); addShake(5); jellyKick(2.5);
  PL.stumbleT = 0.45; PL.slow = 0.6;
  if (PG.r) PG.r.cleanFrom = dist;
  if (!hpDamage(10)) {
    if (hasPU('shield')) { usePU('shield'); HP.v = 10; PL.inv = 1.0; return; }
    if (horseSave('caught')) { HP.v = 10; return; }
    die('caught'); return;
  }
  if (GL.t <= 0) bigText(chaserName() + ' PEŞİNDE!', 1.0);
  GL.t = GLITCH_TIME;
}
// a crash or a fall that the shield and the horse did not take: true if the hero lives through it
function hpCrash(hit, o) {
  if (PG.r) PG.r.cleanFrom = dist;   // (a crash breaks a clean run too)
  if (!hpDamage(34)) return false;
  sfx('crash'); buzz([60, 30, 60]); addShake(8); jellyKick(3); PL.slow = 0.5; PL.stumbleT = 0.5;
  PL.inv = Math.max(PL.inv, 1.3);
  if (hit === 'fall') { PL.vy = 11; PL.air = true; }
  else if (o && (o.type === 'low' || o.type === 'high' || o.type === 'small')) { o.gone = true; if (o.obj) burst(o); }
  sparks(PL.x, PL.y + 1.0, dist - 0.3, 18, [0xff5a3a, 0xffd23a, 0xffffff], 5, 0.5, 0.09, 1);
  if (GL.t <= 0) bigText(chaserName() + ' PEŞİNDE!', 1.0);
  GL.t = GLITCH_TIME;
  return true;
}
// ---- the chaser's attacks: copies of the giant's arrival-locked traps, thrown from behind the hero ----
Object.assign(OBK, { ch_rock: OBK.tg_rock, ch_wave: OBK.tg_wave, ch_wavevis: OBK.tg_wavevis });
TRAP_NONE.add('ch_wave');
TRAP_OBJ.ch_rock = TRAP_OBJ.tg_rock; TRAP_OBJ.ch_wavevis = TRAP_OBJ.tg_wavevis;
TRAP_AN.ch_rock = (o, a, dt) => { if (!o.tr.p0 && a <= o.tr.aR + 1) o.tr.p0 = { x: (GL.x || 0) * 0.5, y: 4.2, wz: dist - 5 }; TRAP_AN.tg_rock(o, a, dt); };
TRAP_AN.ch_wavevis = TRAP_AN.tg_wavevis;
TRAP_HINT.ch_rock = '↔ KAYADAN KAÇ · ↑ ATLA · DOKUN: KARŞI VUR'; TRAP_HINT.ch_wave = TRAP_HINT.tg_wave;
// the attacks by level (1-5); each entry is a list of steps [kind, metres-unit offset, lanes]
const CH_ATK = [
  [[['rock', 0, 'r1']], [['wave', 0]]],
  [[['rock', 0, 'r1'], ['rock', 3, 'r1']], [['wave', 0], ['rock', 3.5, 'r1']]],
  [[['rock2', 0]], [['wave', 0], ['rock', 3, 'r1'], ['rock', 6, 'r1']], [['rock', 0, 'r1'], ['wave', 3.5]]],
  [[['rock2', 0], ['wave', 3.5]], [['wave', 0], ['rock2', 3.5]], [['rock', 0, 'r1'], ['rock', 2.6, 'r1'], ['rock', 5.2, 'r1']]],
  [[['wave', 0], ['rock2', 3.2], ['wave', 6.4]], [['rock2', 0], ['rock2', 3.2], ['rock', 6.4, 'r1']], [['rock2', 0], ['wave', 3.2], ['rock2', 6.4]]]
];
function chBusy() { return TG.on || CR.on || BIO.on || ANKA.ph !== 'off' || HORSE.ph !== 'off' || REALM.ph !== 'off' || REALM.on || FIN.ph !== 'off' || PL.dead; }
// where the attack goes: at the end of the road already built (like the giant's attacks), so nothing built is touched and the
// spawner carries on after it; it comes ~150 m later, and the chaser shows itself as the first rock or wave nears
function chPlace(level) {
  const L = CH_ATK[level - 1], opts = L.map((_, i) => i).filter((i) => (level + ':' + i) !== HP.lastKind);
  const pk = opts[rndi(0, opts.length - 1)], steps = L[pk];
  const U = Math.max(15, (speed || 14) * 1.0), span = Math.max(...steps.map((q) => q[1])) * U;
  const zA = Math.max(SP.cursor, dist + 60) + 1.2 * U, zEnd = zA + span + 2.4 * U;
  const nb = Math.ceil((SP.cursor - 1) / WORLD_LEN) * WORLD_LEN;
  if (zEnd > nb - 70 || gateNear(zA) || gateNear(zEnd)) return false;   // not across a world gate: after it
  HP.lastKind = level + ':' + pk;
  const th = themeAt(zA);
  let lastLane = PL.lane | 0;
  for (const [k, u] of steps) {
    const zt = zA + u * U;
    if (k === 'rock') {
      const lane = [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)]; lastLane = lane;
      const o = trapAdd('ch_rock', lane, zt, th); o.tr = { aL: 15, aR: 15 + Math.max(17, U * 0.9), p0: null, ch: true };
      const cl = [-1, 0, 1].filter((l) => l !== lane)[rndi(0, 1)];
      for (let i = 0; i < 5; i++) addCoin(cl, zt - 1.6 * U + i * 1.5, 0.7);
    } else if (k === 'rock2') {
      const free = rndi(-1, 1);
      for (const l of [-1, 0, 1]) if (l !== free) { const o = trapAdd('ch_rock', l, zt, th); o.tr = { aL: 15, aR: 15 + Math.max(17, U * 0.9), p0: null, ch: true }; }
      lastLane = free;
      for (let i = 0; i < 5; i++) addCoin(free, zt - 1.6 * U + i * 1.5, 0.7);
    } else {
      const v = trapAdd('ch_wavevis', 0, zt, th); v.tr = { aS: 22, q: 0.35 };
      for (const l of [-1, 0, 1]) trapAdd('ch_wave', l, zt, th, { vis: v });
    }
  }
  for (const s of [-1, 1]) clearProps(s, zA - 10, zEnd, 7.5);
  SP.cursor = zEnd;
  HP.ann = zA; HP.annLv = level;
  return true;
}
function chAnnounce() {
  if (!HP.ann || HP.ann - dist > 50) return;
  HP.ann = 0;
  bigText(HP.annLv >= 4 ? chaserName() + ' ÖFKELENDİ!' : chaserName() + ' SALDIRIYOR!', 1.3);
  sfx('stomp'); buzz([40, 30, 40]); addShake(3); GL.t = Math.max(GL.t, GLITCH_TIME);
}
function chTick() { if (STATE !== 'run') return; chAnnounce(); if (HP.pend && !chBusy() && !GOD && chPlace(HP.pend)) HP.pend = 0; }
// counter strike: a tap while a thrown rock flies
function chCounter() {
  for (const o of OBS) {
    if (o.gone || o.kind !== 'ch_rock') continue;
    const a = (o.z1 + o.z2) / 2 - dist;
    if (a < o.tr.aR && a > o.tr.aL - 2) {   // only while it flies (and the moment it lands)
      o.gone = true; if (o.obj) o.obj.visible = false;
      const x = laneX(o.lane), wz = (o.z1 + o.z2) / 2;
      sparks(x, 1.4, wz, 26, [0xffd23a, 0xffffff, 0xff7a2a], 7, 0.6, 0.1, 1); sfx('boulder'); buzz(30); addShake(4);
      const pts = 250 * mult(); score += pts; floatText('KARŞI VURUŞ! +' + pts, W / 2, H * 0.34, 1.2, 0.9);
      PL.stretch = 1.15; jellyKick(1.5);
      return true;
    }
  }
  return false;
}
function tap(x, y) { if (STATE === 'run' && y > 40 && chCounter()) return; tap__v11(x, y); }   // (the top row holds the pause and sound buttons)
function hpTick(dt) {
  if (STATE !== 'run' || PL.dead) return;
  HP.calm += dt; if (HP.hitT > 0) HP.hitT -= dt;
  if (HP.calm > 5 && HP.v < HP.max) HP.v = Math.min(HP.max, HP.v + dt * 4);
  for (let i = 0; i < HP_TH.length; i++) if (!HP.armed[i] && HP.v > HP_TH[i] + 10) HP.armed[i] = true;
}
function milestones() { milestones__v11(); hpTick(frameDt || 1 / 60); chTick(); }
function resetRun() { resetRun__v11(); hpReset(); }
function doRevive() { doRevive__v11(); HP.v = 60; HP.calm = 0; HP.armed = HP_TH.map((t) => t < 60); }
// HUD: a segmented bar under the speed bar, threshold notches, red flash on a hit, pulses when low
function hpHud() {
  if (!(STATE === 'run' || STATE === 'count' || STATE === 'pause')) return;
  const w = 66, h = 7, x = 8, y = 44;   // top left, under the gold and gem counts (the toasts start further right)
  const k = HP.v / HP.max, low = HP.v < 30, pulse = low ? 0.5 + 0.5 * Math.sin(time * 9) : 0;
  ctx.fillStyle = 'rgba(16,10,14,0.85)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#3a1a1e'; ctx.fillRect(x, y, w, h);
  const fw = Math.round(w * k);
  ctx.fillStyle = HP.hitT > 0 && Math.floor(HP.hitT * 20) % 2 ? '#ffffff' : low ? `rgb(${200 + 55 * pulse | 0},40,40)` : k < 0.55 ? '#e0602a' : '#d8a83a';
  ctx.fillRect(x, y, fw, h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, fw, 2);
  ctx.fillStyle = 'rgba(16,10,14,0.9)';
  for (let i = 1; i < 5; i++) ctx.fillRect(x + Math.round((w * i) / 5), y, 1, h);
  ctx.fillStyle = '#ff4a3a'; for (const t of HP_TH) ctx.fillRect(x + Math.round((w * t) / 100) - 1, y + h + 1, 2, 2);
  drawText('CAN ' + Math.ceil(HP.v), x, y + h + 5, low ? 8 : 7, 1, 'left');
}
function drawHUD() { drawHUD__v11(); hpHud(); }
