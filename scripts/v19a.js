/* ===== V19-A · PATRON DÜELLOSU, HEDEFE DOKUNMA, ALTIN DÜZELTMELERİ, HİLE MENÜSÜ
   Boss duel (the ten bosses: TEPEGÖZ and the land bosses of ENC_BOSS): a health bar at the top while it hunts. Now and then its
   weak point glows (a gold ring on the creature): a tap ON the ring hits (25), a rock struck back hits too (15). At 66 % and 33 % it
   enrages (II. / III. EVRE): between its own attacks it pounds the ground (a wave over all lanes: jump), throws two rocks at once
   (one lane free) and in the third phase a rain of rocks (two rocks one after the other); every move is put only on a free stretch
   of road ahead and comes with its warning. At the chase's end: health down to a third → the slicing duel is the final blow;
   more → it gets away wounded (YARALI KAÇTI, a part of the reward by the damage done).
   The final window only strikes with a tap on the weak point or a swipe drawn through it (a tap anywhere else does nothing).
   Coins: a coin's worth is carried as a fraction (the gold multipliers no longer leave 12.45 coins); quitting a run from the
   pause menu keeps the gold, gems and stars taken so far.
   HİLE MENÜSÜ: five taps on the PIXRUN title in the main menu. Gold, Kut, keys, gems, a level; immortality, endless health,
   three-times speed, a start distance, everything open, weak bosses. Kept in SAVE.cheat. (To be removed when the game is done.)
   ASSET SLOT (boss duel): finMarkCanvas() ring, bdHud() bar ===== */
const BD = { on: false, who: '', kind: '', hp: 100, max: 100, ph: 1, cd: 2, win: 0, cyc: 4.2, mark: null, sx: -1, sy: -1, seen: false, mvT: 0, hitT: 0, dealt: 0, esc: false, ended: false };
const BD_NAME = { tg: 'TEPEGÖZ', evren: 'EVREN', albasti: 'ALBASTI', karakus: 'KARAKUŞ', yelbegen: 'YELBEGEN', atesdevi: 'ATEŞ DEVİ', elci: "ERLİK'İN ELÇİSİ", buzcan: 'BUZ CANAVARI', kumcin: 'KUM CİNİ', golge: 'GÖLGEN', kokboz: 'KÖK BOZ AT' };
const BD_WEAK = 25, BD_CTR = 15, BD_FIN = 34;   // a weak-point hit, a counter; the finisher opens at or under BD_FIN health
function cht(k) { return !!(SAVE.cheat && SAVE.cheat[k]); }
function bdHunt() {   // who is hunting now: 'tg', 'cr' (a boss creature) or ''
  if (STATE !== 'run') return '';
  if (TG.on && TG.obj && TG.obj.visible && TG.st && !TG.end) return 'tg';
  if (CR.on && CR.R && CR.R.root.visible && CR.st && !CR.end && BD_NAME[CR.kind]) return 'cr';
  return '';
}
function bdWeakObj() {
  if (BD.who === 'tg') return TG.R && TG.R.eye;
  const R = CR.R; if (!R) return null;
  if (CR.kind === 'yelbegen' && R.heads && R.heads.length) return (R.heads.find((h) => h.ty === 'B') || R.heads[0]).h;
  return R.head || R.root;
}
const _bdV = new THREE.Vector3();
function bdScreen() {   // the weak point on the screen, or null when it is off it (behind the camera, past an edge, under the HUD)
  const w = bdWeakObj(); if (!w) return null;
  w.getWorldPosition(_bdV);
  const s = toScreen(_bdV.x, _bdV.y, _bdV.z);
  if (!(s[2] < 1) || s[0] < 34 || s[0] > W - 34 || s[1] < 76 || s[1] > H * 0.72) return null;
  return s;
}
function bdMark() {
  if (BD.mark) return BD.mark;
  const t = new THREE.CanvasTexture(finMarkCanvas()); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  BD.mark = new THREE.Sprite(keepAlpha(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })));
  BD.mark.renderOrder = 989; BD.mark.visible = false; scene.add(BD.mark);
  return BD.mark;
}
function bdStart(who) {
  const zF = who === 'tg' ? TG.zF : CR.zF, T = Math.max(8, (zF - dist) / Math.max(10, speed || 14));
  Object.assign(BD, { on: true, who, kind: who === 'tg' ? 'tg' : CR.kind, max: 100, hp: cht('boss') ? 30 : 100, ph: cht('boss') ? 3 : 1, win: 0, mvT: 3, hitT: 0, dealt: 0, esc: false, ended: false, sx: -1, sy: -1 });
  BD.cyc = clamp((T - 2.5) / 5, 2.6, 4.6);   // about five glows in any chase, long or short
  BD.cd = Math.min(2.2, BD.cyc * 0.5);
}
function bdEnd() { BD.on = false; BD.win = 0; if (BD.mark) BD.mark.visible = false; }
function bdHit(n, why) {
  if (!BD.on || BD.ended || BD.hp <= 0) return;
  const k = 1 + Math.min(0.5, (EQS.dmg || 0) / 100);   // (the weapon's damage bonus, when the equipment gives one)
  n = Math.round(n * k);
  const h0 = BD.hp; BD.hp = Math.max(0, BD.hp - n); BD.dealt += h0 - BD.hp; BD.hitT = 0.45;
  const nm = BD_NAME[BD.kind] || 'PATRON';
  floatText(why + ' -' + n, W / 2, H * 0.3, 1.1, 1.0);
  const pts = 120 * n * mult(); score += pts;
  sfx('crack'); buzz([25, 20, 25]); addShake(3); hitStop = Math.max(hitStop, 0.05);
  if (BD.ph === 1 && BD.hp <= 66) bdRage(2, nm);
  else if (BD.ph === 2 && BD.hp <= 33) bdRage(3, nm);
  if (BD.hp <= 0) { bigText(nm + ' SENDELİYOR · BİTİR ONU!', 1.6); BD.win = 0; }
}
function bdRage(ph, nm) {
  BD.ph = ph; BD.mvT = 1.8; BD.cyc = Math.max(2.4, BD.cyc * 0.85);
  bigText(nm + ' ÖFKELENDİ!', 1.2); bigText(ph === 2 ? 'II. EVRE' : 'III. EVRE', 1.0);
  if (BD.who === 'tg') sfx('roar'); else if (CR.D && CR.D.cry) CR.D.cry();
  addShake(6); dangerPulse(1); buzz([60, 40, 60]);
}
// a stretch of road with nothing on it (every lane) from z0 to z1, the hero on the ground and not before the chase's end
function bdFree(z0, z1) {
  const zF = BD.who === 'tg' ? TG.zF : CR.zF;
  if (z1 > zF - 6 || gateNear(z0) || gateNear(z1)) return false;
  for (const o of OBS) if (!o.gone && o.z2 > z0 && o.z1 < z1) return false;
  return true;
}
function bdRock(lane, zt, th) { const U = Math.max(15, speed || 14), o = trapAdd('ch_rock', lane, zt, th); o.tr = { aL: 15, aR: 15 + Math.max(17, U * 0.9), p0: null, ch: true, bd: true }; return o; }
function bdMove() {
  if (PL.air || (PL.ground || 0) > 0.1 || hasPU('jetpack') || HORSE.ph !== 'off' || ANKA.ph !== 'off') return false;
  const U = Math.max(15, speed || 14), zt = dist + Math.max(62, U * 3.1), th = themeAt(zt);
  const L = BD.ph >= 3 ? ['pound', 'double', 'rain'] : ['pound', 'double'], k = L[rndi(0, L.length - 1)];
  const span = k === 'rain' ? 2.6 * U : 0;
  if (!bdFree(zt - 1.8 * U, zt + span + 16)) return false;
  const nm = BD_NAME[BD.kind] || 'PATRON';
  if (k === 'pound') {
    const v = trapAdd('ch_wavevis', 0, zt, th); v.tr = { aS: 22, q: 0.35 };
    for (const l of [-1, 0, 1]) trapAdd('ch_wave', l, zt, th, { vis: v });
    floatText(nm + ' YERİ DÖVÜYOR · ZIPLA!', W / 2, H * 0.24, 1.0, 1.4);
  } else if (k === 'double') {
    const free = rndi(-1, 1);
    for (const l of [-1, 0, 1]) if (l !== free) bdRock(l, zt, th);
    for (let i = 0; i < 5; i++) addCoin(free, zt - 1.6 * U + i * 1.5, 0.7);
    floatText('ÇİFTE ATIŞ!', W / 2, H * 0.24, 1.0, 1.2);
  } else {
    const a = rndi(-1, 1), b = pick([-1, 0, 1].filter((l) => l !== a));
    bdRock(a, zt, th); bdRock(b, zt + span, th);
    floatText('KAYA YAĞMURU!', W / 2, H * 0.24, 1.0, 1.2);
  }
  sfx('stomp'); addShake(2);
  return true;
}
function bdTick(dt) {
  const who = bdHunt();
  if (!BD.on) { if (who) bdStart(who); else return; }
  if (!who) { BD.win = 0; if (BD.mark) BD.mark.visible = false; if (BD.ended || STATE !== 'run' || !(BD.who === 'tg' ? TG.on : CR.on)) bdEnd(); return; }
  if (BD.hitT > 0) BD.hitT -= dt;
  // the glowing weak point
  const m = bdMark();
  if (BD.hp > 0) {
    if (BD.win > 0) {
      BD.win -= dt;
      const s = bdScreen();
      if (!s) { BD.win = 0; BD.cd = 0.6; }   // it went off the screen: the glow comes back soon
      else { BD.sx = s[0]; BD.sy = s[1]; }
      if (BD.win <= 0) BD.cd = BD.cyc;
    } else if ((BD.cd -= dt) <= 0) {
      if (bdScreen()) { BD.win = BD.ph >= 3 ? 1.35 : 1.6; if (!BD.seen) { BD.seen = true; floatText('PARLAYAN NOKTAYA DOKUN!', W / 2, H * 0.24, 1.0, 1.6); } sfx('power'); }
      else BD.cd = 0.4;
    }
  } else BD.win = 0;
  m.visible = BD.win > 0;
  if (m.visible) { const w = bdWeakObj(); w.getWorldPosition(_bdV); const p = 1.1 + 0.2 * Math.sin(time * 16); m.position.copy(_bdV); m.scale.set(p, p, 1); m.material.rotation = -time * 2; }
  // the enraged moves
  if (BD.ph >= 2 && (BD.mvT -= dt) <= 0) BD.mvT = bdMove() ? (BD.ph >= 3 ? 2.6 : 3.4) : 0.5;
}
function bdTap(x, y) {
  if (!BD.on || BD.win <= 0 || BD.hp <= 0) return false;
  const r = Math.max(40, Math.min(W, H) * 0.12);
  if (Math.hypot(x - BD.sx, y - BD.sy) > r) return false;
  BD.win = 0; BD.cd = BD.cyc;
  const w = bdWeakObj(); if (w) { w.getWorldPosition(_bdV); sparks(_bdV.x, _bdV.y, dist - _bdV.z, 22, [0xffffff, 0xffd23a, 0xff6a2a], 7, 0.6, 0.1, 1); }
  bdHit(BD_WEAK, 'ZAYIF NOKTA!');
  return true;
}
function bdHud() {
  if (!BD.on || STATE !== 'run' || BD.ended) return;
  const nm = BD_NAME[BD.kind] || 'PATRON', bw = Math.min(200, W - 120), bx = Math.round(W / 2 - bw / 2), by = 108, bh = 7;
  const k = BD.hp / BD.max, sx = BD.hitT > 0 ? Math.round(Math.sin(time * 70) * 2) : 0;
  drawText(nm, W / 2, by - 11, BD.ph >= 3 ? 12 : 9, 1, 'center', 8);
  ctx.fillStyle = 'rgba(16,10,14,0.88)'; ctx.fillRect(bx - 2 + sx, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = '#2a1214'; ctx.fillRect(bx + sx, by, bw, bh);
  ctx.fillStyle = BD.hitT > 0 && Math.floor(BD.hitT * 20) % 2 ? '#ffffff' : BD.ph >= 3 ? '#e8402c' : BD.ph === 2 ? '#e0702a' : '#c83a3a';
  ctx.fillRect(bx + sx, by, Math.round(bw * k), bh);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(bx + sx, by, Math.round(bw * k), 2);
  ctx.fillStyle = '#1a0e10'; for (const t of [0.33, 0.66]) ctx.fillRect(bx + sx + Math.round(bw * t), by - 1, 1, bh + 2);
  ctx.fillStyle = '#ffd23a'; ctx.fillRect(bx + sx + Math.round(bw * BD_FIN / 100) - 1, by + bh + 1, 3, 2);   // under this the final blow opens
  if (BD.win > 0 && Math.floor(time * 8) % 2) {
    const r = Math.round(Math.max(40, Math.min(W, H) * 0.12) * 0.55);
    ctx.strokeStyle = 'rgba(255,224,138,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Math.round(BD.sx), Math.round(BD.sy), r, 0, PI * 2); ctx.stroke();
  }
}
// the rocks thrown in a duel come from the boss's own weak point, not from the shadow behind the hero
{ const an = TRAP_AN.ch_rock; TRAP_AN.ch_rock = (o, a, dt) => { if (o.tr.bd && !o.tr.p0 && a <= o.tr.aR + 1) { const w = bdWeakObj(); if (w) { w.getWorldPosition(_bdV); o.tr.p0 = { x: _bdV.x, y: Math.max(2.5, _bdV.y), wz: dist - _bdV.z }; } } an(o, a, dt); }; }
// a rock struck back: the giant's rocks too, and in a duel it hurts the boss
function chCounter() {
  let r = chCounter__v19a();
  if (!r) for (const o of OBS) {
    if (o.gone || o.kind !== 'tg_rock' || !o.tr || o.tr.aR == null) continue;
    const a = (o.z1 + o.z2) / 2 - dist;
    if (a < o.tr.aR && a > o.tr.aL - 2) {
      o.gone = true; if (o.obj) o.obj.visible = false;
      sparks(laneX(o.lane), 1.4, (o.z1 + o.z2) / 2, 26, [0xffd23a, 0xffffff, 0xff7a2a], 7, 0.6, 0.1, 1); sfx('boulder'); buzz(30); addShake(4);
      const pts = 250 * mult(); score += pts; floatText('KARŞI VURUŞ! +' + pts, W / 2, H * 0.34, 1.2, 0.9);
      PL.stretch = 1.15; jellyKick(1.5); r = true; break;
    }
  }
  if (r && BD.on) bdHit(BD_CTR, 'KAYA GERİ DÖNDÜ!');
  return r;
}
// the final window: the boss's health decides it
function finOpen(who) {
  const duel = BD.on && BD.who === who && !BD.ended;
  if (duel) BD.ended = true;
  finOpen__v19a(who);
  if (duel && BD.hp > BD_FIN && FIN.ph === 'in') {
    const nm = BD_NAME[BD.kind] || 'PATRON', part = Math.round(BD.dealt);
    FIN.ph = 'done'; FIN.k = 0; FIN.slow = 1; if (FIN.mark) FIN.mark.visible = false;
    finSay(nm + ' YARALI KAÇTI!', 1.6);
    const pts = 40 * part * mult(); score += pts; const g = Math.round(part / 5); coinsRun += g;
    if (part > 0) floatText('VERİLEN HASAR ' + part + ' · +' + g + ' ALTIN', W / 2, H * 0.4, 1.0, 1.6);
    if (who === 'tg') sfx('roar'); else if (CR.D && CR.D.cry) CR.D.cry();
  }
  bdEnd();
}
// the final window strikes only on the weak point (a tap there, or a key); a tap anywhere else does nothing
function finTapOk(x, y) {
  const r = Math.max(44, Math.min(W, H) * 0.13);
  if (!FIN.wp) return false;
  const s = toScreen(FIN.wp.x, FIN.wp.y, FIN.wp.z); if (Math.hypot(x - s[0], y - s[1]) <= r) return true;
  if (SLC.on) { slcCentre(); if (Math.hypot(x - SLC.c[0], y - SLC.c[1]) <= r) return true; }
  return false;
}
/* ---- coins: worth carried as a fraction; quitting keeps the run's gold ---- */
let COIN_FR = 0;
function realmCoinK() {
  const k = realmCoinK__v19a() + COIN_FR, n = Math.floor(k + 1e-6);
  COIN_FR = k - n; return n;
}
function toMenu() {
  if ((STATE === 'pause' || STATE === 'run' || STATE === 'count' || STATE === 'revive')) {   // story chapters too: quitting keeps what was picked up, as dying does
    const g = Math.floor(coinsRun), sh = NEB.shardsRun | 0;
    if (g > 0 || sh > 0) { SAVE.coins = Math.floor(SAVE.coins) + g; SAVE.shards += sh; writeSave(); }
  }
  COIN_FR = 0; toMenu__v19a();
}
/* ---- HİLE MENÜSÜ ---- */
const CHT = { open: false, n: 0, t: 0, logo: null, logoT: -1 };
const CHT_KM = [0, 3, 6, 9, 12, 15, 18, 21, 24];
function chtSave() { if (!SAVE.cheat) SAVE.cheat = {}; return SAVE.cheat; }
function drawLogo(cx, y) {
  drawLogo__v19a(cx, y);
  const s = W >= 230 ? 5 : 4, w = textW('PIXRUN', s);
  CHT.logo = { x: cx - w / 2 - 10, y: y - 6, w: w + 20, h: 7 * s + 14 }; CHT.logoT = time;
}
function chtRow(label, x, y, w, id, on) { button(label + (on == null ? '' : on ? ': AÇIK' : ': KAPALI'), x, y, w, 24, id, !!on); }
function drawCheat() {
  BTNS.length = 0;
  ctx.fillStyle = 'rgba(10,6,10,0.92)'; ctx.fillRect(0, 0, W, H);
  const pw = Math.min(W - 16, 300), px = Math.round(W / 2 - pw / 2), ph = 44 + 10 * 30 + 42, py = Math.max(8, Math.round(H / 2 - ph / 2));
  panel(px, py, pw, ph);
  drawText('HİLE MENÜSÜ', W / 2, py + 10, 12, 2, 'center', 8);
  drawText('ALTIN ' + fmtInt(SAVE.coins) + '  KUT ' + (SAVE.kut || 0) + '  ANAHTAR ' + (SAVE.keys || 0), W / 2, py + 30, 9, 1, 'center', 8);
  const c = chtSave(), x1 = px + 10, w2 = Math.floor((pw - 26) / 2), x2 = x1 + w2 + 6, wf = pw - 20;
  let y = py + 44;
  button('+1000 ALTIN', x1, y, w2, 24, 'chtG1'); button('+10000 ALTIN', x2, y, w2, 24, 'chtG2'); y += 30;
  button('+20 KUT', x1, y, w2, 24, 'chtKut'); button('+10 ANAHTAR', x2, y, w2, 24, 'chtKey'); y += 30;
  button('+50 YILDIZ', x1, y, w2, 24, 'chtSh'); button('+1 SEVİYE', x2, y, w2, 24, 'chtLv'); y += 30;
  chtRow('ÖLÜMSÜZLÜK', x1, y, wf, 'chtGod', !!c.god); y += 30;
  chtRow('SINIRSIZ CAN', x1, y, wf, 'chtInf', !!c.inf); y += 30;
  chtRow('HIZLI İLERLEME X3', x1, y, wf, 'chtFast', !!c.fast); y += 30;
  button('BAŞLANGIÇ: ' + (c.km || 0) + ' KM', x1, y, wf, 24, 'chtKm', (c.km || 0) > 0); y += 30;
  chtRow('HER ŞEY AÇIK', x1, y, wf, 'chtAll', !!SAVE.testRev); y += 30;
  chtRow('PATRONLAR ZAYIF', x1, y, wf, 'chtBoss', !!c.boss); y += 30;
  button('KAPAT', x1, y + 6, wf, 26, 'chtClose', true);
}
function chtButton(id) {
  const c = chtSave(); sfx('click');
  switch (id) {
    case 'chtG1': SAVE.coins = Math.floor(SAVE.coins) + 1000; break;
    case 'chtG2': SAVE.coins = Math.floor(SAVE.coins) + 10000; break;
    case 'chtKut': SAVE.kut = (SAVE.kut || 0) + 20; break;
    case 'chtKey': SAVE.keys = (SAVE.keys || 0) + 10; break;
    case 'chtSh': SAVE.shards = (SAVE.shards || 0) + 50; break;
    case 'chtLv': { const L = lvOf(SAVE.xp || 0); if (L.need) SAVE.xp = (SAVE.xp || 0) + (L.need - L.x); break; }
    case 'chtGod': c.god = !c.god; if (!c.god && !c.fast) GOD = false; break;
    case 'chtInf': c.inf = !c.inf; break;
    case 'chtFast': c.fast = !c.fast; if (!c.god && !c.fast) GOD = false; break;
    case 'chtKm': { const i = CHT_KM.indexOf(c.km || 0); c.km = CHT_KM[(i + 1) % CHT_KM.length]; break; }
    case 'chtAll': SAVE.testRev = !SAVE.testRev; break;
    case 'chtBoss': c.boss = !c.boss; break;
    case 'chtClose': CHT.open = false; break;
    default: return false;
  }
  writeSave(); return true;
}
function chtBare() { return !RACE.ui && !ENC.open && !CRE.open && !CHO.on && !TRUI.open && !PRUI.open && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open && !PTUI.open; }
function drawMenu() { drawMenu__v19a(); if (CHT.open) drawCheat(); }
function onButton(id) { if (/^cht/.test(id) && chtButton(id)) return; onButton__v19a(id); }
function tap(x, y) {
  if (STATE === 'menu') {
    if (CHT.open) { for (let i = BTNS.length - 1; i >= 0; i--) { const b = BTNS[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { onButton(b.id); return; } } return; }
    const L = CHT.logo;
    if (L && time - CHT.logoT < 0.5 && chtBare() && x >= L.x && x <= L.x + L.w && y >= L.y && y <= L.y + L.h) {
      CHT.n = time - CHT.t < 1.5 ? CHT.n + 1 : 1; CHT.t = time;
      logoGlitch = 0.15;
      if (CHT.n >= 5) { CHT.n = 0; CHT.open = true; sfx('power'); }
      return;
    }
  }
  if (STATE === 'run' && y > 40 && FIN.ph !== 'win' && bdTap(x, y)) return;
  tap__v19a(x, y);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (CHT.open) { CHT.open = false; return true; } return mb(); }; }
// immortality and the fast run (which is always immortal); endless health keeps the bar full
function hpDamage(n) {
  if (n > 0 && STATE === 'run' && (cht('inf') || cht('god') || cht('fast'))) { HP.hitT = 0.3; HPFX.shk = 0.2; return true; }
  return hpDamage__v19a(n);
}
function dashMul() { return dashMul__v19a() * (STATE === 'run' && cht('fast') ? 3 : 1); }
function startRun() {
  startRun__v19a();
  CHT.km = !stOn() && !RACE.on && (chtSave().km || 0) > 0 ? chtSave().km * 1000 : 0;
  COIN_FR = 0;
}
function update(dt) {
  if (STATE === 'run') {
    if (cht('god') || cht('fast')) GOD = true;
    if (CHT.km) { const d = CHT.km; CHT.km = 0; if (dist < d) { PIXRUN.jump(d); speed = speedFor(d); } }
  }
  update__v19a(dt);
  bdTick(Math.min(0.05, frameDt || 1 / 60));
}
function drawHUD() { drawHUD__v19a(); bdHud(); }
function resetRun() {
  resetRun__v19a(); bdEnd(); COIN_FR = 0;
  // stamps left by the last run: runTime and z start again from 0, so a stamp from far on would mute the near-miss text for
  // minutes, hold back the clock towers in the next clock world, or replay an old special-jump pose on the first jump
  DASH.nearTxt = 0; DASH.fullAt = 0; V6B.towerZ = -1e9; MV.sj = 0; MV.sjAt = -1e9; ROBE.kick = 0; LAN.vx = 0;
}
