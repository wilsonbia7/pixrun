/* ===== V7-A · power-ups that really come round, and YETENEKLER (skills): gold buys longer power-ups, five levels each =====
   Frequency: the V6 spawner only dropped a power-up into the gap after an ordinary pattern, so yards, rhythm roads, creature
   encounters and warp stretches never got one, and every Kut talisman took a power-up's place: measured 6 power-ups in 466 s
   (one every ~78 s). Now every stretch the spawner lays down is searched afterwards for a clear spot (an empty lane on the
   ground, or the roof of a train car that covers it), one power-up every 20-26 s of running, and the Kut talisman comes on top
   on its own clock. A spot is clear only if nothing that collides sits in that lane within 3.5 m, no charging boar or moving
   block is near (they change lanes / drive in) and no other pickup is within 12 m; coins under it are lifted out.
   Skills: SAVE.upMag / upShd / upJet / upSj (0-5). Each level adds a fixed time to that power-up; prices rise per level. */
const UPG = [
  { t: 'magnet', key: 'upMag', step: 2.5, desc: 'ALTINLARI ÇEKER' },
  { t: 'shield', key: 'upShd', step: 6, desc: 'BİR ÇARPMAYI KARŞILAR' },
  { t: 'jetpack', key: 'upJet', step: 1.2, desc: 'YOLUN ÜSTÜNDE TAŞIR' },
  { t: 'sjump', key: 'upSj', step: 2.5, desc: 'SÜPER ZIPLAMA' }
];
const UPG_COST = [400, 1200, 2800, 5500, 9500];
const UPG_MAX = 5;
const PU_BASE = { magnet: PU_DUR.magnet, shield: PU_DUR.shield, jetpack: PU_DUR.jetpack, sjump: PU_DUR.sjump };
Object.assign(SAVE, { upMag: 0, upShd: 0, upJet: 0, upSj: 0 });
const upLv = (u) => clamp(Math.floor(SAVE[u.key] || 0), 0, UPG_MAX);
const upDur = (u, lv) => PU_BASE[u.t] + u.step * lv;
function applyUpgrades() { for (const u of UPG) PU_DUR[u.t] = upDur(u, upLv(u)); }
function activatePU(t, p) { applyUpgrades(); activatePU__v7(t, p); }

/* ---- placement ---- */
function addPU(lane, z, y) {
  if (z - (SP.lastPU ?? -1e9) < speedFor(z) * 16) { for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, (y || 0) + 0.7); return; }   // too soon: coins instead
  SP.lastPU = z;
  puPush(lane, z, y || 0, randomPU());
  SP.nextPU = z + speedFor(z) * rnd(20, 26);
}
function puPush(lane, z, y, type) {
  for (let i = COINS.length - 1; i >= 0; i--) { const c = COINS[i]; if (!c.taken && c.lane === lane && Math.abs(c.z - z) < 1.8 && Math.abs(c.y - (y + 0.7)) < 1.2) COINS.splice(i, 1); }   // nothing sits inside the pickup
  PUS.push({ lane, z, y, type, taken: false, obj: poolGet('pu:' + type, () => (type === 'kut' ? kutModel() : puModel(type))) });
}
// the height a pickup can float at in (lane, z): 0 on clear road, the roof on a car that covers the spot, null if the spot is not clear
function puSpotY(l, z) {
  for (const p of PUS) if (!p.taken && Math.abs(p.z - z) < 12) return null;
  let roof = null;
  for (const o of OBS) {
    if (o.gone || o.type === 'deco' || o.z2 < z - 40 || o.z1 > z + 40) continue;
    if (o.type === 'moving' || o.kind === 'boar') { if (Math.abs(o.lane - l) <= 1) return null; continue; }
    if (o.lane !== l || o.z2 < z - 3.5 || o.z1 > z + 3.5) continue;
    if (o.type === 'block' && roof == null && o.z1 < z - 4 && o.z2 > z + 4 && !(o.base > 0)) { roof = o.h || BLOCK_H; continue; }
    return null;
  }
  if (roof != null) for (const o of OBS) if (!o.gone && o.lane === l && o.base > 0 && o.z2 > z - 3.5 && o.z1 < z + 3.5) return null;   // something stands on that roof
  return roof == null ? 0 : roof;
}
function puSpot(zA, zB) {
  for (let z = zA; z < zB; z += 2) {
    const L = [-1, 0, 1]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    for (const l of L) { const y = puSpotY(l, z); if (y != null) return [l, z, y]; }
  }
  return null;
}
function spawnAll() {
  const c0 = SP.cursor;
  spawnAll__v7();
  const c1 = SP.cursor - 6;
  if (c1 <= c0) return;
  if (SP.nextPU < c1) {   // overdue: the spawner's own gap placement found no room in this stretch
    const s = puSpot(Math.max(c0, SP.nextPU, (SP.lastPU ?? -1e9) + speedFor(SP.nextPU) * 16), c1);   // a rest section pulls nextPU in, never closer than 16 s
    if (s) { SP.lastPU = s[1]; puPush(s[0], s[1], s[2], randomPU()); SP.nextPU = s[1] + speedFor(s[1]) * rnd(20, 26); }
  }
  if ((SP.nextKut ?? 1e9) < c1) {
    const s = puSpot(Math.max(c0, SP.nextKut), c1);
    if (s) { puPush(s[0], s[1], s[2], 'kut'); SP.nextKut = s[1] + 900 + Math.random() * 500; }
  }
}

/* ---- YETENEKLER: the skills page, opened from the menu ---- */
const UPUI = { open: false, flash: -1, flashT: 0, msg: '', msgT: 0 };
function drawUpBtn() {
  const w = 104, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 118;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  stamp(ctx, PU_ICONS.sjump, x + 5, y + 5, PU_MAP.sjump);
  drawText('YETENEKLER', x + 20, y + 8, 9, 1, 'left');
  if (UPG.some((u) => upLv(u) < UPG_MAX && SAVE.coins >= UPG_COST[upLv(u)]) && Math.floor(time * 2) % 2 === 0) R(ctx, x + w - 7, y + 3, 4, 4, 9);   // something is affordable
  BTNS.push({ x, y, w, h, id: 'upOpen' });
}
function drawUpPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'upNone' });   // taps outside the panel do nothing (no accidental run start)
  const w = Math.min(W - 12, 236), rh = 46, h = 58 + UPG.length * rh + 36, x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('YETENEKLER', W / 2, y + 8, 9, 2, 'center', 8);
  ctx.drawImage(SPR.coin[0], Math.round(W / 2 - 22), y + 27); drawText(fmtInt(SAVE.coins), W / 2 - 8, y + 28, 9, 1, 'left', 8);
  drawText('HER SEVİYE SÜREYİ UZATIR', W / 2, y + 40, 15, 1, 'center');
  for (let i = 0; i < UPG.length; i++) {
    const u = UPG[i], lv = upLv(u), ry = y + 54 + i * rh, flash = UPUI.flash === i && UPUI.flashT > 0;
    R(ctx, x + 5, ry, w - 10, rh - 4, flash ? 17 : 18); R(ctx, x + 5, ry, w - 10, 1, 8);
    R(ctx, x + 9, ry + 5, 16, 16, 8); R(ctx, x + 10, ry + 6, 14, 14, 14); ctx.drawImage(SPR.puIcon[u.t], x + 11, ry + 7);
    drawText(PU_NAME[u.t], x + 30, ry + 5, 7, 1, 'left');
    drawText(u.desc, x + 30, ry + 14, 15, 1, 'left');
    for (let k = 0; k < UPG_MAX; k++) { R(ctx, x + 30 + k * 11, ry + 25, 9, 6, 8); R(ctx, x + 31 + k * 11, ry + 26, 7, 4, k < lv ? 9 : 14); }
    const d = upDur(u, lv), sec = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
    drawText(sec(d) + ' SN' + (lv < UPG_MAX ? '  +' + sec(u.step) : ''), x + 30, ry + 33, lv < UPG_MAX ? 11 : 9, 1, 'left');
    const bw = 58, bx = x + w - 10 - bw, by = ry + 9, bh = 24;
    if (lv >= UPG_MAX) { R(ctx, bx, by, bw, bh, 8); R(ctx, bx + 1, by + 1, bw - 2, bh - 2, 14); drawText('TAM', bx + bw / 2, by + 9, 9, 1, 'center'); continue; }
    const cost = UPG_COST[lv], ok = SAVE.coins >= cost;
    R(ctx, bx + 2, by + 2, bw, bh, 8); R(ctx, bx, by, bw, bh, 8); R(ctx, bx + 1, by + 1, bw - 2, bh - 2, ok ? 10 : 18); R(ctx, bx + 1, by + bh - 3, bw - 2, 2, ok ? 17 : 14);
    drawText('GELİŞTİR', bx + bw / 2, by + 4, ok ? 7 : 4, 1, 'center');
    ctx.drawImage(SPR.coin[0], bx + 6, by + 12); drawText(fmtInt(cost), bx + 18, by + 13, ok ? 7 : 4, 1, 'left', ok ? 8 : -1);
    BTNS.push({ x: bx, y: by, w: bw, h: bh, id: 'up' + i });
  }
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'upClose', false);
  if (UPUI.msgT > 0) drawText(UPUI.msg, W / 2, y + h + 8, 12, 1, 'center', 8);
}
function buyUpgrade(i) {
  const u = UPG[i], lv = upLv(u); if (lv >= UPG_MAX) return;
  const cost = UPG_COST[lv];
  if (SAVE.coins < cost) { UPUI.msg = 'ALTIN YETMİYOR: ' + fmtInt(cost - SAVE.coins) + ' DAHA'; UPUI.msgT = 1.6; sfx('lane'); buzz(30); return; }
  SAVE.coins -= cost; SAVE[u.key] = lv + 1; writeSave(); applyUpgrades();
  UPUI.flash = i; UPUI.flashT = 0.35; UPUI.msgT = 0;
  sfx('power'); buzz([20, 30, 20]);
}
function drawMenu() {
  if (UPUI.open) { UPUI.flashT -= frameDt || 1 / 60; UPUI.msgT -= frameDt || 1 / 60; drawUpPage(); return; }
  drawMenu__v7(); drawUpBtn();
}
function onButton(id) {
  if (id === 'upNone') return;
  if (id === 'upOpen') { sfx('click'); UPUI.open = true; UPUI.msgT = 0; return; }
  if (id === 'upClose') { sfx('click'); UPUI.open = false; return; }
  if (id.startsWith('up') && id.length === 3) { buyUpgrade(+id[2]); return; }
  onButton__v7(id);
}
// back (Android shell) and Esc close the page; Enter / space do not start a run underneath it
window.__pxMenuBack = () => { if (UPUI.open) { UPUI.open = false; return true; } return false; };
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !UPUI.open) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.key === 'Escape' || e.key === 'Backspace') UPUI.open = false;
}, true);
