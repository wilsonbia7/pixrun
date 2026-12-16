/* ===== V9-G · HİKAYE MODU (iskelet). The endless run stays as it is; the menu gets a HİKAYE button that opens the continent map:
   nine stops from the coast to Kaf Dağı. A stop is one land (one world, about 3 km): a short opening scene shows the land's boss and
   its legend from the Yol Defteri, then the run; the boss comes near the end (about 1.9 km in) and the chapter ends with the final
   strike (SON VURUŞ). A miss still finishes the chapter, only a hit marks the boss as beaten. Death ends the chapter (revive works as
   in the endless run); TEKRAR starts it again from its beginning. The ninth stop, Yıldız Vadisi, is shown locked ("yakında").
   For testing every chapter is open; the save keeps which ones were finished (stDone) and whose boss was beaten (stBeat).
   Inside a chapter: no realm, horse ride or Zümrüdüanka (they would take the room the boss needs), the bosses move from the start of
   the land to its end, the speed and the obstacle tier grow with the chapter number instead of the absolute distance, and the HUD
   shows the distance inside the chapter. Records (best score, longest run) are not touched by a chapter. ===== */
var STORY = { on: false, ch: 0, z0: 0, ph: 'off', boss: 'tg', beat: false, won: false, hits0: 0, endT: 0, it: 0, typed: 0, km: 0 };
const STMAP = { open: false, sel: 0 };
Object.assign(SAVE, { stDone: 0, stBeat: 0 });
function stOn() { return !!(STORY && STORY.on); }
const ST_N = 9, ST_PLAY = 8;   // nine stops, the first eight playable
const ST_SHORT = ['HARABE ORMANI', 'ZEHİRLİ BATAKLIK', 'SAAT KULESİ', 'KRİSTAL ÇEKİRDEK', 'KÜL DAĞI', "ERLİK'İN YERALTI", 'AK BUZUL', 'TAKLAMAKAN', 'YILDIZ VADİSİ'];
const ST_BOSS_NAME = { tg: 'TEPEGÖZ', evren: 'EVREN', albasti: 'ALBASTI', karakus: 'KARAKUŞ', yelbegen: 'YELBEGEN', atesdevi: 'ATEŞ DEVİ', elci: "ERLİK'İN ELÇİSİ", buzcan: 'BUZ CANAVARI', kumcin: 'KUM CİNİ' };
const ST_BOSS_AT = 1900;   // where the chapter's boss comes, metres into the land
// chapter n is land n (the first loop keeps the story's order: world n is theme n)
function stTheme(ch) { return ch; }
function stBoss(ch) { if (ch === 0) return 'tg'; const L = CR_SLOTS[ch]; return L ? L[L.length - 1][1] : 'tg'; }
const ST_SLOTS = {};
function storySlots(th) {
  if (th === 0 || !CR_SLOTS[th]) return null;
  const kind = stBoss(th), key = th + kind;
  if (!ST_SLOTS[key]) ST_SLOTS[key] = th === 1 ? [[300, 'evren'], [ST_BOSS_AT, kind]] : [[ST_BOSS_AT, kind]];
  return ST_SLOTS[key];
}
function stDone(ch) { return !!(SAVE.stDone & (1 << ch)); }
function stBeat(ch) { return !!(SAVE.stBeat & (1 << ch)); }
function stCount() { let n = 0; for (let i = 0; i < ST_PLAY; i++) if (stDone(i)) n++; return n; }
function stFirstOpen() { for (let i = 0; i < ST_PLAY; i++) if (!stDone(i)) return i; return 0; }
function stLore(ch) { const p = BOOK_STORY.find((b) => b.bit === stTheme(ch)); return p ? p.s.toLocaleUpperCase('tr-TR') : ''; }

/* ---- the run inside a chapter ---- */
function speedFor(d) { return speedFor__v9g(stOn() ? d - STORY.z0 + STORY.ch * 150 : d); }
function tierFor(d) { return tierFor__v9g(stOn() ? d - STORY.z0 + STORY.ch * 700 : d); }
function tgNext(z) {
  if (!stOn()) return tgNext__v9g(z);
  const w0 = Math.max(0, Math.floor(z / WORLD_LEN));
  for (let w = w0; w < w0 + 4 * NTH; w++) if (worldTheme(w) === 0 && w * WORLD_LEN + ST_BOSS_AT > z) return w * WORLD_LEN + ST_BOSS_AT;
  return 1e12;
}
function storyBegin(ch) {
  ch = clamp(ch | 0, 0, ST_PLAY - 1);
  STORY.on = true; STORY.ch = ch; STMAP.open = false; STMAP.sel = ch;
  startRun__v9g();
  const th = stTheme(ch), z = th * WORLD_LEN + 40;
  Object.assign(STORY, { z0: z, ph: 'intro', boss: stBoss(ch), beat: false, won: false, hits0: 0, endT: 0, it: 0, typed: 0, km: 0 });
  BIGQ.length = 0; recordShown = true; RUNEV.k = ''; RUNEV.E = null; RUNEV.on = 0;
  dist = z; resetSpawner(z + 30); resetProps(z - 12); spawnProps(175); lastKm = Math.floor(z / 1000); updateDayNight();
  curTheme = themeAt(z); spawnAll();
  PG.lastD = dist;
  musicSwitch(th); worldCard(th, ch + 1, z + 3);
  STATE = 'story';
}
function startRun() { if (stOn()) { storyBegin(STORY.ch); return; } startRun__v9g(); }
function toMenu() { STORY.on = false; STORY.ph = 'off'; stHideBoss(); toMenu__v9g(); }
function finishRun() { if (!stOn()) { finishRun__v9g(); return; } pgEnd(); storyFinish(STORY.ph === 'end'); }
function storyFinish(won) {
  if (STATE === 'over') return;
  if (won) pgEnd();
  STATE = 'over'; overT = 0; STORY.won = won;
  SAVE.coins += coinsRun; SAVE.shards += NEB.shardsRun;
  if (won) { SAVE.stDone |= 1 << STORY.ch; if (STORY.beat) SAVE.stBeat |= 1 << STORY.ch; STMAP.sel = Math.min(STORY.ch + 1, ST_PLAY - 1); fireworks(4); }
  writeSave();
  sfx(won ? 'record' : 'over');
  staticLevel(0.015);
}
function milestones() {
  if (!stOn()) { milestones__v9g(); return; }
  const km = Math.floor((dist - STORY.z0) / 1000);
  if (km > STORY.km) { STORY.km = km; score += 100 * mult() * runEvScoreK(); sfx('km'); buzz([30, 50, 30]); fireworks(3); bigText(km + ' KM!', 1.5); }
  pgTick(); stepTick(); storyTick();
}
function storyTick() {
  if (STATE !== 'run') return;
  if (STORY.ph === 'run' && FIN.ph !== 'off' && FIN.kind === STORY.boss) { STORY.ph = 'boss'; STORY.hits0 = FIN.hits; }
  if (STORY.ph === 'boss' && (FIN.ph === 'done' || FIN.ph === 'off')) { STORY.ph = 'end'; STORY.beat = FIN.hits > STORY.hits0; STORY.endT = 1.3; }
  if ((STORY.ph === 'run' || STORY.ph === 'boss') && dist > STORY.z0 + WORLD_LEN - 80) { STORY.ph = 'end'; STORY.beat = false; STORY.endT = 0.01; }
  if (STORY.ph === 'end') { STORY.endT -= frameDt || 1 / 60; if (STORY.endT <= 0) storyFinish(true); }
}

/* ---- the opening scene: the boss beside the road ahead, the legend typed on a panel ---- */
function stShowBoss(dt) {
  const k = STORY.boss;
  if (k === 'tg') {
    tgEnsure();
    const R = TG.R, b = Math.sin(STORY.it * 1.6);
    TG.obj.visible = true; TG.obj.position.set(5.6, 0, zOf(dist + 27)); R.root.rotation.set(0, -0.4, 0);
    R.hips.position.y = 3.45 + b * 0.04; R.hips.rotation.set(0, 0, 0);
    R.torso.rotation.set(0.12 + b * 0.03, -0.15, 0); R.head.rotation.set(-0.1, -0.35 + Math.sin(STORY.it * 0.7) * 0.2, 0);
    R.hpL.rotation.set(0, 0, 0.05); R.hpR.rotation.set(0, 0, -0.05); R.knL.rotation.set(0, 0, 0); R.knR.rotation.set(0, 0, 0);
    R.ftL.rotation.set(0, 0, 0); R.ftR.rotation.set(0, 0, 0); R.shL.scale.y = 1; R.shR.scale.y = 1;
    R.shL.rotation.set(0.2, 0, -0.25); R.shR.rotation.set(-0.3 - b * 0.1, 0, 0.3); R.elL.rotation.set(-0.7, 0, 0); R.elR.rotation.set(-1.1, 0, 0);
    R.held.visible = false; R.eye.visible = Math.sin(time * 1.3) > -0.96;
    return;
  }
  const D = CRS[k]; if (!D) return;
  const R = crEnsure(k);
  CR.U = 18; CR.side = 1; CR.atk = [];
  try { D.update(R, dt, 6 * CR.U + STORY.it * 6); } catch (e) { /* a model that needs a live encounter just stands */ }
  R.root.position.x *= 0.78; R.root.position.z = zOf(dist + 28);   // a little inside the frame and further off, so it is seen whole
  R.root.visible = true;
}
function stHideBoss() {
  if (TG.obj && !TG.on) TG.obj.visible = false;
  if (!CR.on) for (const k in CR.M) CR.M[k].root.visible = false;
}
function storyIntroUpdate(dt) {
  STORY.it += dt; STORY.typed += dt * 55;
  camX = lerp(camX, 1.4, damp(1.5, dt));   // the view turns a little toward the boss
  updateEvents(dt, false, true);
  stShowBoss(dt);
}
function storyGo() {
  if (STATE !== 'story') return;
  stHideBoss();
  STORY.ph = 'run'; STATE = 'count'; countdown = 2.4; sfx('count');
}
function storyTap() {
  const n = stLore(STORY.ch).length;
  if (STORY.typed < n) { STORY.typed = n; sfx('click'); } else storyGo();
}
function drawStoryIntro() {
  const ch = STORY.ch, th = stTheme(ch), lore = stLore(ch), w = W - 20, x = 10, sc = 1;
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'stTap' });
  // the boss's name, large over the scene
  const a = clamp((STORY.it - 0.3) / 0.6, 0, 1);
  fxText(ST_BOSS_NAME[STORY.boss] || '', W / 2, H * 0.17, 26, a, ['#fff0e0', '#ff8a6a', '#c0303a'], Math.sin(STORY.it * 2) * 0.015);
  fxText('BU DİYARIN PATRONU', W / 2, H * 0.17 - 26, 10, a * 0.9, ['#ffffff', '#ffe0c0', '#d8a070'], 0);
  const L = wrapText(lore, w - 24, sc), h = 58 + L.length * 11 + 26, y = Math.round(H - h - 14);
  panel(x, y, w, h);
  drawText('BÖLÜM ' + (ch + 1), x + 12, y + 10, 9, 1, 'left', 8);
  drawText(THEME_NAME[th] || ST_SHORT[ch], x + 12, y + 22, 15, 2, 'left', 8);
  drawText('PATRON: ' + (ST_BOSS_NAME[STORY.boss] || ''), x + 12, y + 42, 12, 1, 'left', 8);
  let left = Math.floor(STORY.typed);
  for (let i = 0; i < L.length && left > 0; i++) { const s = L[i].slice(0, left); left -= L[i].length + 1; drawText(s, x + 12, y + 58 + i * 11, 15, sc, 'left'); }
  if (STORY.typed >= lore.length && Math.floor(time * 2.4) % 2 === 0) drawText('BAŞLAMAK İÇİN DOKUN', W / 2, y + h - 16, 9, 1, 'center', 8);
}

/* ---- the chapter's end ---- */
function drawOver() {
  if (!stOn()) { drawOver__v9g(); return; }
  dim();
  const ch = STORY.ch, won = STORY.won, ex = NEB.shardsRun > 0 ? 20 : 0, w = Math.min(W - 24, 230), h = (won ? 214 : 204) + ex, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.17);
  panel(x, y, w, h);
  const bn = ST_BOSS_NAME[STORY.boss] || '';
  if (won) {
    drawText('BÖLÜM TAMAM', W / 2, y + 12, 9, 2, 'center', 8);
    drawText('BÖLÜM ' + (ch + 1) + '  ' + ST_SHORT[ch], W / 2, y + 32, 15, 1, 'center', 8);
    drawText(STORY.beat ? bn + ' YENİLDİ!' : bn + ' KAÇTI', W / 2, y + 46, STORY.beat ? 13 : 4, 1, 'center', 8);
  } else {
    drawText('BÖLÜM ' + (ch + 1) + ' BİTTİ', W / 2, y + 12, 12, 2, 'center', 8);
    drawText(deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN!' : 'ÇARPIŞMA!', W / 2, y + 32, 15, 1, 'center', 8);
  }
  const rows = [['MESAFE', fmtKm(dist - STORY.z0), 11], ['ALTIN', '+' + fmtInt(coinsRun), 9], ...(ex ? [['YILDIZ', '+' + fmtInt(NEB.shardsRun), 16]] : []), ['PUAN', fmtInt(score), 7]];
  const r0 = y + (won ? 64 : 52);
  rows.forEach(([k, v, t], i) => { const ry = r0 + i * 20; drawText(k, x + 14, ry, 15, 1); drawText(v, x + w - 14, ry - 3, t, 2, 'right', 8); R(ctx, x + 12, ry + 13, w - 24, 1, 18); });
  const by = r0 + rows.length * 20 + 10;
  if (won) {
    if (ch < ST_PLAY - 1) button('SONRAKİ BÖLÜM', x + 14, by, w - 28, 36, 'stNext', true);
    else { drawText('YILDIZ VADİSİ YAKINDA', W / 2, by + 12, 9, 1, 'center', 8); }
    button('HARİTA', x + 14, by + 42, w - 28, 26, 'stMap', ch >= ST_PLAY - 1);
  } else {
    button('TEKRAR', x + 14, by, w - 28, 36, 'retry', true);
    button('HARİTA', x + 14, by + 42, (w - 34) / 2, 26, 'stMap', false);
    button('MENÜ', x + 20 + (w - 34) / 2, by + 42, (w - 34) / 2, 26, 'menu', false);
  }
}

/* ---- the HUD: the distance inside the chapter, the chapter number ---- */
function drawHUD() {
  drawHUD__v9g();
  if (stOn() && (STATE === 'run' || STATE === 'count' || STATE === 'pause')) drawText('BÖLÜM ' + (STORY.ch + 1), W - 6, 38, 9, 1, 'right', 8);
}

/* ---- the menu: the HİKAYE button and the map ---- */
function drawStoryBtn() {
  const w = 214, h = 24, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 174;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 10); R(ctx, x + 1, y + h - 4, w - 2, 3, 17); R(ctx, x + 2, y + 2, w - 4, 1, 9);
  bookIcon(x + 7, y + 5);
  drawText('HİKAYE', x + 26, y + 5, 7, 2, 'left', 8);
  drawText(stCount() + '/' + ST_PLAY, x + w - 8, y + 9, 15, 1, 'right', 8);
  BTNS.push({ x, y, w, h, id: 'stOpen' });
}
function stNodes(x0, y0, w, h) {
  const XS = [-0.15, 0.55, -0.6, 0.45, -0.5, 0.6, -0.45, 0.35, 0];
  const top = y0 + 128, bot = y0 + h - 140, out = [];
  for (let i = 0; i < ST_N; i++) out.push([Math.round(W / 2 + XS[i] * (w * 0.33)), Math.round(bot - (i / (ST_N - 1)) * (bot - top))]);
  return out;
}
function drawStoryMap() {
  dim();
  const x0 = 8, y0 = Math.round(H * 0.04), w = W - 16, h = H - y0 - 12;
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'stNone' });
  panel(x0, y0, w, h);
  drawText('SİSLER KITASI', W / 2, y0 + 12, 9, 2, 'center', 8);
  drawText('KIYIDAN KAF DAĞINA', W / 2, y0 + 32, 15, 1, 'center', 8);
  button('X', x0 + w - 30, y0 + 8, 22, 20, 'stClose', false);
  const N = stNodes(x0, y0, w, h);
  // the coast at the bottom, Kaf Dağı behind the last stop
  const sy = N[0][1] + 26;
  for (let r = 0; r < 4; r++) for (let xx = x0 + 6 + ((r & 1) * 6); xx < x0 + w - 10; xx += 12) R(ctx, xx, sy + r * 5, 7, 2, r ? 18 : 11);
  drawText('KIYI', x0 + 14, sy - 12, 11, 1, 'left', 8);
  const [mx, my] = N[ST_N - 1], mh = 46;
  for (let r = 0; r < mh; r++) { const hw = Math.round(r * 1.6); R(ctx, mx - hw, my - 30 + r - mh + 14, hw * 2 + 1, 1, r < 9 ? 0 : r % 7 === 0 ? 4 : 18); }
  drawText('KAF DAĞI', mx, my - 30 - mh + 2, 15, 1, 'center', 8);
  // the path, lit as far as it was walked
  for (let i = 0; i + 1 < ST_N; i++) {
    const [ax, ay] = N[i], [bx, by] = N[i + 1], n = Math.max(4, Math.round(Math.hypot(bx - ax, by - ay) / 7)), lit = stDone(i);
    for (let k = 1; k < n; k++) { const t = k / n; R(ctx, Math.round(ax + (bx - ax) * t) - 1, Math.round(ay + (by - ay) * t) - 1, 3, 3, lit ? 9 : 4); }
  }
  // the stops
  for (let i = 0; i < ST_N; i++) {
    const [nx, ny] = N[i], locked = i >= ST_PLAY, sel = STMAP.sel === i, done = stDone(i);
    if (sel) { const p = Math.floor(time * 3) % 2 ? 7 : 9; R(ctx, nx - 13, ny - 13, 26, 26, p); }
    R(ctx, nx - 11, ny - 11, 22, 22, 8);
    R(ctx, nx - 10, ny - 10, 20, 20, locked ? 18 : done ? 9 : 15);
    R(ctx, nx - 10, ny + 7, 20, 3, locked ? 14 : done ? 19 : 3);
    if (locked) drawText('?', nx, ny - 4, 15, 1, 'center');
    else drawText(String(i + 1), nx, ny - 4, 8, 1, 'center');
    if (stBeat(i)) { R(ctx, nx + 6, ny - 14, 7, 7, 8); R(ctx, nx + 7, ny - 13, 5, 5, 12); }
    if (locked) { const tw = Math.sin(time * 4) > 0 ? 9 : 15; R(ctx, nx - 1, ny - 24, 3, 3, tw); R(ctx, nx - 3, ny - 23, 7, 1, tw); R(ctx, nx, ny - 26, 1, 7, tw); }
    const right = nx <= W / 2;
    drawText(ST_SHORT[i], right ? nx + 16 : nx - 16, ny - 3, locked ? 4 : done ? 9 : 15, 1, right ? 'left' : 'right', 8);
    BTNS.push({ x: nx - 18, y: ny - 16, w: 36, h: 32, id: 'stSel' + i });
  }
  // the card of the chosen stop
  const s = STMAP.sel, cy = y0 + h - 108, cx = x0 + 10, cw = w - 20;
  R(ctx, cx, cy, cw, 96, 8); R(ctx, cx + 1, cy + 1, cw - 2, 94, 18); R(ctx, cx + 3, cy + 3, cw - 6, 90, 14);
  if (s >= ST_PLAY) {
    drawText('BÖLÜM ' + (s + 1) + '  ' + ST_SHORT[s], cx + 10, cy + 10, 9, 1, 'left', 8);
    drawText('GÖKTEN DÜŞEN YILDIZIN VADİSİ.', cx + 10, cy + 26, 15, 1, 'left');
    drawText('YAKINDA AÇILACAK.', cx + 10, cy + 38, 4, 1, 'left');
    button('GERİ', cx + 10, cy + 58, cw - 20, 28, 'stClose', false);
    return;
  }
  const bk = stBoss(s);
  drawText('BÖLÜM ' + (s + 1) + '  ' + ST_SHORT[s], cx + 10, cy + 10, 9, 1, 'left', 8);
  drawText('PATRON: ' + (ST_BOSS_NAME[bk] || ''), cx + 10, cy + 24, 12, 1, 'left', 8);
  drawText(stBeat(s) ? 'PATRON YENİLDİ' : stDone(s) ? 'TAMAMLANDI' : 'YENİ', cx + 10, cy + 38, stDone(s) ? 13 : 15, 1, 'left', 8);
  const bw = Math.round((cw - 26) * 0.62);
  button('BAŞLA', cx + 10, cy + 56, bw, 30, 'stGo', true);
  button('GERİ', cx + 16 + bw, cy + 56, cw - 26 - bw, 30, 'stClose', false);
}
function drawMenu() {
  if (STMAP.open) { drawStoryMap(); return; }
  drawMenu__v9g();
  if (!SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open) drawStoryBtn();
}
function stOpenMap() { STMAP.open = true; STMAP.sel = clamp(STMAP.sel, 0, ST_N - 1); }
function onButton(id) {
  if (id === 'stNone') return;
  if (id === 'stTap') { storyTap(); return; }
  if (id === 'stOpen') { sfx('click'); STMAP.sel = stFirstOpen(); stOpenMap(); return; }
  if (id === 'stClose') { sfx('click'); STMAP.open = false; return; }
  if (id.startsWith('stSel')) { const i = +id.slice(5); if (STMAP.sel !== i) { STMAP.sel = i; sfx('tab'); } return; }
  if (id === 'stGo') { if (STATE === 'menu' && STMAP.sel < ST_PLAY) { sfx('click'); storyBegin(STMAP.sel); } return; }
  if (id === 'stNext') { sfx('click'); storyBegin(Math.min(STORY.ch + 1, ST_PLAY - 1)); return; }
  if (id === 'stMap') { sfx('click'); const s = STMAP.sel; toMenu(); STMAP.sel = s; stOpenMap(); return; }
  onButton__v9g(id);
}
const menuBack__v9g = window.__pxMenuBack;
window.__pxMenuBack = () => { if (STMAP.open) { STMAP.open = false; return true; } return menuBack__v9g(); };
{ const back__v9g = window.__pxBack; if (back__v9g) window.__pxBack = () => { if (STATE === 'story') { toMenu(); stOpenMap(); return true; } return back__v9g(); }; }
window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (STATE === 'story') {
    if (k === 'Enter' || k === ' ') { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) storyTap(); }
    else if (k === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); toMenu(); stOpenMap(); }
    return;
  }
  if (STATE !== 'menu' || !STMAP.open) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  if (k === 'Escape' || k === 'Backspace') STMAP.open = false;
  else if (k === 'ArrowUp' || k === 'ArrowRight') { STMAP.sel = Math.min(ST_N - 1, STMAP.sel + 1); sfx('tab'); }
  else if (k === 'ArrowDown' || k === 'ArrowLeft') { STMAP.sel = Math.max(0, STMAP.sel - 1); sfx('tab'); }
  else if ((k === 'Enter' || k === ' ') && STMAP.sel < ST_PLAY) storyBegin(STMAP.sel);
}, true);
